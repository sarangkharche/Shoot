import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { parseEnv } from 'node:util'
import { runSetup } from '../scripts/setup.mjs'

const url = 'https://shoot-example.supabase.co'
const key = 'sb_publishable_browser_fixture_1234567890'
const jwt = (role) => `${Buffer.from('{"alg":"HS256"}').toString('base64url')}.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.fixture_signature`

async function fixture(t, { source = '', answers = [], statuses = [] } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'shoot-setup-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const envPath = join(dir, '.env')
  writeFileSync(envPath, source)
  const logs = []
  const calls = []
  const result = await runSetup({
    envPath,
    ask: async (_question, fallback = '') => {
      assert.ok(answers.length > 0, 'the fixture must provide every requested answer')
      return answers.shift() || fallback
    },
    runCommand: (command, args) => {
      calls.push({ command, args })
      assert.ok(statuses.length > 0, 'real CLI commands must never run in fixtures')
      return { status: statuses.shift() }
    },
    log: (message) => logs.push(message),
  })
  return { result, calls, logs: logs.join('\n'), saved: readFileSync(envPath, 'utf8') }
}

test('setup preserves unrelated values and comments while replacing its own settings', async (t) => {
  const source = '# Keep this header\r\nOTHER_TOKEN="unchanged # literal"\r\nexport VITE_SUPABASE_URL="https://old.supabase.co" # project\r\nVITE_SUPABASE_ANON_KEY=old # old key\r\n# Keep this footer\r\n'
  const { saved, result, logs, calls } = await fixture(t, { source, answers: [url, key, 'n'] })
  assert.ok(saved.includes('# Keep this header\r\nOTHER_TOKEN="unchanged # literal"\r\n'))
  assert.ok(saved.includes('# Keep this footer\r\n'))
  assert.ok(saved.includes('# project\r\n'))
  assert.ok(saved.includes('# old key\r\n'))
  assert.equal(parseEnv(saved).VITE_SUPABASE_URL, url)
  assert.equal(parseEnv(saved).VITE_SUPABASE_PUBLISHABLE_KEY, key)
  assert.equal(parseEnv(saved).VITE_SUPABASE_ANON_KEY, '')
  assert.deepEqual(result, { saved: true, schema: 'skipped' })
  assert.deepEqual(calls, [])
  assert.match(logs, /saved/i)
  assert.match(logs, /skipped/i)
  assert.doesNotMatch(logs, /now uses|connected|connection verified/i)
})

test('setup leaves unrelated multiline settings intact and replaces duplicate owned entries', async (t) => {
  const unrelated = 'OTHER_VALUE="first line\nVITE_SUPABASE_URL=inside-another-setting\nlast line"\n'
  const source = `${unrelated}VITE_SUPABASE_URL="old\nmultiline" # keep\nVITE_SUPABASE_URL=duplicate\n`
  const { saved } = await fixture(t, { source, answers: [url, key, 'n'] })
  assert.ok(saved.startsWith(unrelated))
  assert.ok(saved.includes('# keep\n'))
  assert.ok(!saved.includes('duplicate'))
  assert.ok(!saved.includes('multiline'))
  assert.equal(parseEnv(saved).VITE_SUPABASE_URL, url)
})

test('setup refuses server keys and malformed URLs before saving', async (t) => {
  const secret = 'sb_secret_server_fixture_1234567890'
  const { saved, logs } = await fixture(t, { answers: ['http://unsafe.example', url, secret, jwt('service_role'), key, 'n'] })
  assert.equal(parseEnv(saved).VITE_SUPABASE_PUBLISHABLE_KEY, key)
  assert.match(logs, /URL/)
  assert.match(logs, /server|secret|service_role/i)
  assert.ok(!logs.includes(secret))
  assert.ok(!logs.includes(jwt('service_role')))
})

test('setup can keep an existing quoted legacy public key', async (t) => {
  const legacy = jwt('anon')
  const source = `VITE_SUPABASE_URL='${url}'\nVITE_SUPABASE_ANON_KEY="${legacy}"\nUNRELATED=value\n`
  const { saved, logs } = await fixture(t, { source, answers: ['', '', 'n'] })
  assert.equal(parseEnv(saved).VITE_SUPABASE_PUBLISHABLE_KEY, legacy)
  assert.equal(parseEnv(saved).UNRELATED, 'value')
  assert.ok(!logs.includes(legacy))
})

test('setup makes conflicting existing keys explicit and asks for a replacement', async (t) => {
  const source = `VITE_SUPABASE_URL=${url}\nVITE_SUPABASE_PUBLISHABLE_KEY=${key}\nVITE_SUPABASE_ANON_KEY=${jwt('anon')}\n`
  const { saved, logs } = await fixture(t, { source, answers: ['', '', key, 'n'] })
  assert.match(logs, /conflict|different/i)
  assert.equal(parseEnv(saved).VITE_SUPABASE_PUBLISHABLE_KEY, key)
  assert.equal(parseEnv(saved).VITE_SUPABASE_ANON_KEY, '')
})

test('a failed link leaves a truthful failed schema result and never runs push', async (t) => {
  const { result, calls, logs } = await fixture(t, { answers: [url, key, 'y'], statuses: [1] })
  assert.deepEqual(result, { saved: true, schema: 'failed' })
  assert.equal(calls.length, 1)
  assert.deepEqual(calls[0].args, ['supabase', 'link', '--project-ref', 'shoot-example'])
  assert.match(logs, /not applied/i)
  assert.doesNotMatch(logs, /now uses|schema applied|connection verified/i)
})

test('a failed push and successful push have distinct schema outcomes', async (t) => {
  const failed = await fixture(t, { answers: [url, key, 'y'], statuses: [0, 1] })
  assert.deepEqual(failed.result, { saved: true, schema: 'failed' })
  assert.equal(failed.calls.length, 2)
  assert.match(failed.logs, /not applied/i)
  const applied = await fixture(t, { answers: [url, key, 'yes'], statuses: [0, 0] })
  assert.deepEqual(applied.result, { saved: true, schema: 'applied' })
  assert.match(applied.logs, /schema applied/i)
  assert.doesNotMatch(applied.logs, /connected|connection verified/i)
})

test('a CLI launch failure is a failed schema result', async (t) => {
  const { result, calls, logs } = await fixture(t, { answers: [url, key, 'y'], statuses: [null] })
  assert.deepEqual(result, { saved: true, schema: 'failed' })
  assert.equal(calls.length, 1)
  assert.match(logs, /not applied/i)
})

test('custom project URLs save without offering a guessed CLI project reference', async (t) => {
  const { result, calls, logs } = await fixture(t, { answers: ['https://supabase.example.com', key] })
  assert.deepEqual(result, { saved: true, schema: 'skipped' })
  assert.deepEqual(calls, [])
  assert.match(logs, /project reference/i)
})
