import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { checkBoundaries } from '../scripts/check-boundaries.mjs'

function fixture(t, files) {
  const root = mkdtempSync(join(tmpdir(), 'shoot-boundaries-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  for (const [file, source] of Object.entries({
    'src/lib/supabase.ts': 'export const supabase = null; export const hasSupabase = false; export const configurationError = "";',
    'src/components/arc/foundation.css': ':root {}',
    ...files,
  })) {
    mkdirSync(dirname(join(root, file)), { recursive: true })
    writeFileSync(join(root, file), source)
  }
  return root
}

test('the explicit SDK and client consumers pass with allowed type and metadata imports', (t) => {
  const root = fixture(t, {
    'src/lib/supabase.ts': "import { createClient, type SupabaseClient } from '@supabase/supabase-js'; export const supabase = createClient('url', 'key');",
    'src/auth/auth.tsx': "import { type Session as AuthSession } from '@supabase/supabase-js'; import { supabase } from '../lib/supabase';",
    'src/data/supabase-adapter.ts': "import type { SupabaseClient } from '@supabase/supabase-js';",
    'src/data/create-adapter.ts': "import { supabase } from '@/lib/supabase';",
    'src/dashboard/section.tsx': "import { hasSupabase as connected, configurationError } from '@/lib/supabase'; import type { supabase } from '../lib/supabase';",
  })
  assert.deepEqual(checkBoundaries(root).errors, [])
})

test('SDK value imports and extra SDK types are refused outside the client module', (t) => {
  const root = fixture(t, {
    'src/dashboard/a.tsx': "import { createClient as makeClient } from '@supabase/supabase-js';",
    'src/auth/auth.tsx': "import { Session } from '@supabase/supabase-js'; import type { User } from '@supabase/supabase-js'; import type { Session } from '@supabase/auth-js';",
    'src/data/supabase-adapter.ts': "import type * as Supabase from '@supabase/supabase-js';",
    'src/lib/other.mts': "import type { Session } from '@supabase/auth-js';",
  })
  const { errors } = checkBoundaries(root)
  assert.equal(errors.length, 6)
  assert.ok(errors.every((error) => /SDK/.test(error)))
})

test('relative spellings, side effects, defaults and namespaces cannot bypass the client boundary', (t) => {
  const root = fixture(t, {
    'src/dashboard/a.ts': "import { supabase as client } from '../lib/./supabase';",
    'src/dashboard/b.ts': "import '../lib/supabase.ts';",
    'src/dashboard/c.ts': "import client from '../lib/supabase.js';",
    'src/dashboard/d.ts': "import * as client from '@/lib/supabase';",
  })
  const { errors } = checkBoundaries(root)
  assert.equal(errors.length, 4)
  assert.ok(errors.every((error) => /client boundary/i.test(error)))
})

test('static reexports and literal dynamic imports are checked with type distinctions', (t) => {
  const root = fixture(t, {
    'src/dashboard/a.ts': "export { supabase } from '../lib/supabase'; export * from '@/lib/supabase';",
    'src/dashboard/b.mjs': "const client = await import('@/lib/supabase'); const sdk = await import('@supabase/supabase-js');",
    'src/dashboard/types.ts': "export type { supabase } from '@/lib/supabase';",
    'src/auth/auth.tsx': "export type { Session } from '@supabase/supabase-js';",
  })
  assert.equal(checkBoundaries(root).errors.length, 4)
})

test('allowed client consumers can use the client but cannot reexport it', (t) => {
  const root = fixture(t, {
    'src/auth/auth.tsx': "import { supabase as client } from '@/lib/supabase'; export { client };",
    'src/data/create-adapter.ts': "export { supabase } from '@/lib/supabase'; export * from '@/lib/supabase'; export type { supabase } from '@/lib/supabase'; export { hasSupabase } from '@/lib/supabase';",
  })
  const { errors } = checkBoundaries(root)
  assert.equal(errors.length, 3)
  assert.ok(errors.every((error) => /reexport/i.test(error)))
})

test('SDK construction is caught at its import without blocking unrelated functions or classes', (t) => {
  const root = fixture(t, {
    'src/dashboard/ordinary.ts': 'const createClient = () => ({}); class SupabaseClient {} createClient(); new SupabaseClient();',
    'src/dashboard/sdk.ts': "import { createClient as makeAccountClient } from '@supabase/supabase-js'; makeAccountClient('url', 'key');",
  })
  const { errors } = checkBoundaries(root)
  assert.equal(errors.length, 1)
  assert.match(errors[0], /sdk\.ts.*SDK/)
})

test('foundation CSS cannot load through TS imports or CSS imports', (t) => {
  const root = fixture(t, {
    'src/main.tsx': "import '@/components/arc/foundation.css';",
    'src/theme/test.css': "/* @import '../components/arc/foundation.css'; */\n@import url('../components/arc/foundation.css');",
    'src/dashboard/test.mjs': "await import('../components/arc/foundation.css?inline');",
    'src/theme/alias.css': "@import '@/components/arc/foundation.css';",
    'src/theme/extensionless.css': "@import '../components/arc/foundation';",
  })
  const { errors } = checkBoundaries(root)
  assert.equal(errors.length, 5)
  assert.ok(errors.every((error) => /foundation\.css/.test(error)))
})

test('comments, ordinary strings and nonliteral dynamic imports are outside static import scope', (t) => {
  const root = fixture(t, {
    'src/dashboard/example.ts': "// import { supabase } from '@/lib/supabase'\nconst example = \"import { createClient } from '@supabase/supabase-js'\"; const target = '@/lib/supabase'; import(target);",
  })
  const result = checkBoundaries(root)
  assert.deepEqual(result.errors, [])
  assert.match(result.limitations, /nonliteral dynamic imports/i)
  assert.match(result.limitations, /security/i)
})
