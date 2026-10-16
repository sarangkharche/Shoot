import assert from 'node:assert/strict'
import { test } from 'node:test'
import { validateSupabaseConfig } from '../src/lib/supabase-config.mjs'

const url = 'https://shoot-example.supabase.co'
const key = 'sb_publishable_browser_fixture_1234567890'
const jwt = (role) => `${Buffer.from('{"alg":"HS256","typ":"JWT"}').toString('base64url')}.${Buffer.from(JSON.stringify({ role, iss: 'supabase' })).toString('base64url')}.fixture_signature`
const configured = (overrides = {}) => ({ VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key, ...overrides })

test('both empty settings intentionally select demo mode', () => {
  for (const env of [{}, { VITE_SUPABASE_URL: '  ', VITE_SUPABASE_PUBLISHABLE_KEY: '', VITE_SUPABASE_ANON_KEY: '\t' }]) {
    assert.deepEqual(validateSupabaseConfig(env), { url: '', key: '', hasSupabase: false, configurationError: '' })
  }
})

test('public keys and legacy anon JWTs are recognised without a network request', () => {
  for (const env of [configured(), { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: jwt('anon') }, configured({ VITE_SUPABASE_ANON_KEY: key })]) {
    const result = validateSupabaseConfig(env)
    assert.equal(result.hasSupabase, true)
    assert.equal(result.configurationError, '')
  }
  assert.equal(validateSupabaseConfig(configured({ VITE_SUPABASE_URL: `  ${url}/  ` })).url, url)
  assert.equal(validateSupabaseConfig(configured({ VITE_SUPABASE_URL: 'http://127.0.0.1:54321' })).hasSupabase, true)
})

test('a partial configuration is an error rather than demo mode', () => {
  for (const env of [{ VITE_SUPABASE_URL: url }, { VITE_SUPABASE_PUBLISHABLE_KEY: key }, { VITE_SUPABASE_ANON_KEY: jwt('anon') }]) {
    const result = validateSupabaseConfig(env)
    assert.equal(result.hasSupabase, false)
    assert.match(result.configurationError, /missing/i)
  }
})

test('unsafe or malformed project URLs are refused without echoing their values', () => {
  for (const value of ['not a URL', 'http://shoot-example.supabase.co', 'https://user:password@shoot-example.supabase.co', `${url}/rest/v1`, `${url}?secret=private`, `${url}#private`, 'javascript:alert(1)', 'https://shoot example.supabase.co']) {
    const result = validateSupabaseConfig(configured({ VITE_SUPABASE_URL: value }))
    assert.equal(result.hasSupabase, false, value)
    assert.match(result.configurationError, /URL/)
    assert.ok(!result.configurationError.includes(value))
  }
})

test('secret and service role keys are refused in either public variable', () => {
  const secrets = ['sb_secret_server_fixture_1234567890', jwt('service_role')]
  for (const secret of secrets) {
    for (const env of [configured({ VITE_SUPABASE_PUBLISHABLE_KEY: secret }), { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: secret }, configured({ VITE_SUPABASE_ANON_KEY: secret }), { VITE_SUPABASE_PUBLISHABLE_KEY: secret }]) {
      const result = validateSupabaseConfig(env)
      assert.equal(result.hasSupabase, false)
      assert.match(result.configurationError, /server|secret|service_role/i)
      assert.ok(!result.configurationError.includes(secret))
    }
  }
})

test('different values in the two key variables are a visible conflict', () => {
  const result = validateSupabaseConfig(configured({ VITE_SUPABASE_ANON_KEY: jwt('anon') }))
  assert.equal(result.hasSupabase, false)
  assert.match(result.configurationError, /conflict|different/i)
  assert.ok(!result.configurationError.includes(key))
})

test('unrecognised keys and other JWT roles are rejected', () => {
  const invalidHeader = `invalid.${Buffer.from('{"role":"anon"}').toString('base64url')}.signature`
  for (const value of ['a-long-but-unrecognised-key-value', 'sb_publishable_', 'sb_publishable_bad value', 'eyJ.invalid.signature', invalidHeader, jwt('authenticated'), 'service_role']) {
    const result = validateSupabaseConfig(configured({ VITE_SUPABASE_PUBLISHABLE_KEY: value }))
    assert.equal(result.hasSupabase, false, value)
    assert.ok(result.configurationError)
    assert.ok(!result.configurationError.includes(value))
  }
})
