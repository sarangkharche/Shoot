import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const publicKey = 'sb_publishable_browser_fixture_1234567890'

test('runtime imports stay safe for demo, valid and invalid configuration', async (t) => {
  const inherited = Object.entries(process.env).filter(([name]) => name.startsWith('VITE_'))
  for (const [name] of inherited) delete process.env[name]
  t.after(() => { for (const [name, value] of inherited) process.env[name] = value })
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('Runtime configuration checks must not contact a project') })
  for (const [source, expected] of [
    ['', 'demo'],
    [`VITE_SUPABASE_URL=https://shoot-example.supabase.co\nVITE_SUPABASE_PUBLISHABLE_KEY=${publicKey}\n`, 'valid'],
    ['VITE_SUPABASE_URL=malformed\nVITE_SUPABASE_PUBLISHABLE_KEY=sb_secret_server_fixture\n', 'invalid'],
    ['VITE_SUPABASE_URL=https://shoot-example.supabase.co\n', 'invalid'],
    [`VITE_SUPABASE_URL=not-a-url\nVITE_SUPABASE_PUBLISHABLE_KEY=${publicKey}\n`, 'invalid'],
  ]) {
    const envDir = mkdtempSync(join(tmpdir(), 'shoot-runtime-'))
    writeFileSync(join(envDir, '.env'), source)
    const server = await createServer({ root, configFile: false, envDir, appType: 'custom', logLevel: 'silent', server: { middlewareMode: true } })
    try {
      const runtime = await server.ssrLoadModule('/src/lib/supabase.ts')
      assert.equal(typeof runtime.hasSupabase, 'boolean')
      assert.equal(typeof runtime.configurationError, 'string')
      assert.equal(runtime.hasSupabase, expected === 'valid')
      assert.equal(runtime.supabase !== null, expected === 'valid')
      assert.equal(Boolean(runtime.configurationError), expected === 'invalid')
      assert.ok(!runtime.configurationError.includes('sb_secret_server_fixture'))
    } finally {
      await server.close()
      rmSync(envDir, { recursive: true, force: true })
    }
  }
  assert.equal(fetch.mock.callCount(), 0)
})
