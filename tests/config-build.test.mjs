import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const script = fileURLToPath(new URL('../scripts/check-env.mjs', import.meta.url))
const key = 'sb_publishable_browser_fixture_1234567890'
const url = 'https://shoot-example.supabase.co'
const serverJwt = `${Buffer.from('{"alg":"HS256"}').toString('base64url')}.${Buffer.from('{"role":"service_role"}').toString('base64url')}.fixture_signature`

function check(t, files = {}, overrides = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'shoot-env-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  for (const [name, source] of Object.entries(files)) writeFileSync(join(dir, name), source)
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('VITE_')))
  return spawnSync(process.execPath, [script], { cwd: dir, env: { ...env, ...overrides }, encoding: 'utf8' })
}

test('the build checker permits intentional demo and public production configuration', (t) => {
  assert.equal(check(t).status, 0)
  assert.equal(check(t, { '.env.production': `VITE_SUPABASE_URL=${url}\nVITE_SUPABASE_PUBLISHABLE_KEY=${key}\n` }).status, 0)
})

test('the build checker uses production local files and process overrides', (t) => {
  const files = { '.env': `VITE_SUPABASE_URL=${url}\nVITE_SUPABASE_PUBLISHABLE_KEY=${key}\n`, '.env.production.local': 'VITE_SUPABASE_PUBLISHABLE_KEY=sb_secret_never_ship_this_fixture\n' }
  const refused = check(t, files)
  assert.equal(refused.status, 1)
  assert.match(refused.stderr, /secret|server/i)
  assert.ok(!refused.stderr.includes('sb_secret_never_ship_this_fixture'))
  assert.equal(check(t, files, { VITE_SUPABASE_PUBLISHABLE_KEY: key }).status, 0)
})

test('production checks refuse service role keys and partial configuration', (t) => {
  for (const source of [`VITE_SUPABASE_URL=${url}\nVITE_SUPABASE_ANON_KEY=${serverJwt}\n`, `VITE_SUPABASE_URL=${url}\n`]) {
    const refused = check(t, { '.env.production': source })
    assert.equal(refused.status, 1)
    assert.ok(!refused.stderr.includes(serverJwt))
    assert.ok(!refused.stderr.includes(url))
  }
})
