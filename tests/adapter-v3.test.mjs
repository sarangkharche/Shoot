import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createClient } from '@supabase/supabase-js'
import { createServer } from 'vite'

async function loadAdapter(legacy = false) {
  const server = await createServer({
    configFile: false, envFile: false, logLevel: 'silent',
    server: { middlewareMode: true, watch: null },
    define: legacy ? { __SHOOT_LEGACY__: 'true' } : {},
  })
  try {
    return (await server.ssrLoadModule('/src/data/supabase-adapter.ts')).createSupabaseAdapter
  } finally {
    await server.close()
  }
}

const createAdapter = await loadAdapter()
const row = id => ({ id, name: id, owner: 'Owner', status: 'active', revenue: '5', visits: 1, created_at: '2026-04-02T00:00:00Z' })

// Use the installed SDK to build requests and decode responses. No request leaves this process.
function fixture(reply, create = createAdapter) {
  const client = createClient('https://shoot.invalid', 'fixture', {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: async (url, options) => reply(new URL(url).searchParams, options) },
  })
  return create(client, 'fixture', { displayName: '', company: '', contactEmail: '' })
}

test('connected projects continue past a smaller server cap and break timestamp ties by id', async () => {
  const rows = ['e', 'd', 'c', 'b', 'a'].map(row)
  const offsets = []
  const adapter = fixture((query, options) => {
    assert.equal(query.get('order'), 'created_at.desc,id.desc')
    assert.ok(Number(query.get('limit')) > 2)
    const offset = Number(query.get('offset'))
    offsets.push(offset)
    const page = rows.slice(offset, offset + 2)
    const total = options.headers.get('Prefer')?.includes('count=exact') ? rows.length : '*'
    return Response.json(page, { headers: { 'Content-Range': `${offset}-${offset + page.length - 1}/${total}` } })
  })
  const projects = await adapter.listProjects()
  assert.deepEqual(projects.map(project => project.id), ['e', 'd', 'c', 'b', 'a'])
  assert.deepEqual(offsets, [0, 2, 4])
  assert.equal(projects[0].revenue, 5)
  assert.equal(projects[0].createdAt, rows[0].created_at)
})

test('a later page failure does not turn a partial project list into a successful read', async () => {
  const adapter = fixture(query => Number(query.get('offset')) === 0
    ? Response.json([row('b')], { headers: { 'Content-Range': '0-0/2' } })
    : Response.json({ message: 'Page unavailable' }, { status: 400 }))
  await assert.rejects(adapter.listProjects(), /Page unavailable/)
})

test('a missing total falls back to reading until an empty page', async () => {
  const pages = [[row('b')], [row('a')], []]
  const adapter = fixture(query => Response.json(pages[Number(query.get('offset'))]))
  assert.deepEqual((await adapter.listProjects()).map(project => project.id), ['b', 'a'])
})

test('empty and incomplete result sets are distinct', async () => {
  const empty = fixture(() => Response.json([], { headers: { 'Content-Range': '*/0' } }))
  assert.deepEqual(await empty.listProjects(), [])
  for (const second of [[], [row('a')]]) {
    const changing = fixture(query => Number(query.get('offset')) === 0
      ? Response.json([row('a')], { headers: { 'Content-Range': '0-0/2' } })
      : Response.json(second))
    await assert.rejects(changing.listProjects(), /try again/i)
  }
})

test('a connected delete rejects zero or mismatched affected rows', async () => {
  for (const response of [[], [{ id: 'b' }], [{ id: 'a' }, { id: 'b' }]]) {
    await assert.rejects(fixture(() => Response.json(response)).removeProject('a'), /refresh/i)
  }
})

test('a connected delete succeeds with the requested project id', async () => {
  const adapter = fixture((query, options) => {
    assert.equal(options.method, 'DELETE')
    assert.equal(query.get('id'), 'eq.a')
    assert.equal(query.get('select'), 'id')
    return Response.json([{ id: 'a' }])
  })
  assert.equal(await adapter.removeProject('a'), undefined)
})

test('legacy fixtures preserve their original read and delete requests', async () => {
  const adapter = fixture((query, options) => {
    if (options.method === 'DELETE') {
      assert.equal(query.has('select'), false)
      return new Response(null, { status: 204 })
    }
    assert.equal(query.get('order'), 'created_at.desc')
    assert.equal(query.has('offset'), false)
    return Response.json([row('a')])
  }, await loadAdapter(true))
  assert.equal((await adapter.listProjects()).length, 1)
  await adapter.removeProject('a')
})
