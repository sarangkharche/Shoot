import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { checkDocumentation } from '../scripts/check-docs.mjs'
import { contextReport } from '../scripts/context.mjs'

const contextScript = fileURLToPath(new URL('../scripts/context.mjs', import.meta.url))

function fixture(t, files = {}, scripts = { build: 'vite build', test: 'node --test' }) {
  const root = mkdtempSync(join(tmpdir(), 'shoot-guidance-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const defaults = {
    'package.json': JSON.stringify({ name: 'shoot', version: '0.2.0', scripts }),
    '.nvmrc': '24\n',
    'AGENTS.md': '# Shoot guidance\n',
    'CLAUDE.md': '@AGENTS.md\n',
    'README.md': '# Shoot\n',
    'llms.txt': '# Shoot context\n',
  }
  for (const [file, source] of Object.entries({ ...defaults, ...files })) {
    mkdirSync(dirname(join(root, file)), { recursive: true })
    writeFileSync(join(root, file), source)
  }
  return root
}

test('guidance checks local files, heading fragments and duplicate GitHub style anchors', (t) => {
  const root = fixture(t, {
    'README.md': '[first](docs/topic.md#hello-world)\n[duplicate](docs/topic.md#hello-world-1)\n[setext](docs/topic.md#another-heading)\n[space](<docs/with space.md>)\n[reference][topic]\n\n[topic]: docs/topic.md#hello-world\n',
    'docs/topic.md': '# Hello, world!\n# Hello, world!\nAnother heading\n---------------\n',
    'docs/with space.md': '# A topic\n',
  })
  assert.deepEqual(checkDocumentation(root).errors, [])
})

test('missing files, missing headings and undefined reference links are actionable failures', (t) => {
  const root = fixture(t, { 'README.md': '[missing](docs/missing.md)\n[heading](AGENTS.md#absent)\n[ref][unknown]\n' })
  const { errors } = checkDocumentation(root)
  assert.ok(errors.some((error) => error.includes('README.md:1') && error.includes('missing.md')))
  assert.ok(errors.some((error) => error.includes('README.md:2') && error.includes('absent')))
  assert.ok(errors.some((error) => error.includes('unknown') && error.includes('reference')))
})

test('links in fenced examples are skipped while real guidance outside them is checked', (t) => {
  const root = fixture(t, { 'README.md': '```md\n[example](not-a-real-file.md)\n# Pretend heading\n```\n~~~md\n[another](also-missing.md)\n~~~\n[real](AGENTS.md#shoot-guidance)\n' })
  assert.deepEqual(checkDocumentation(root).errors, [])
})

test('local references cannot escape through traversal, encoded traversal or a symlink', (t) => {
  const root = fixture(t, { 'README.md': '[escape](../outside.md)\n[encoded](%2e%2e/outside.md)\n[absolute](/tmp/outside.md)\n[symlink](docs/outside.md)\n' })
  const outside = mkdtempSync(join(tmpdir(), 'shoot-outside-'))
  t.after(() => rmSync(outside, { recursive: true, force: true }))
  writeFileSync(join(outside, 'outside.md'), '# Outside\n')
  mkdirSync(join(root, 'docs'))
  symlinkSync(join(outside, 'outside.md'), join(root, 'docs/outside.md'))
  const { errors } = checkDocumentation(root)
  assert.equal(errors.filter((error) => /escape|outside|absolute|portable/i.test(error)).length, 4)
})

test('guidance checks actual npm scripts while accepting npm builtins', (t) => {
  const root = fixture(t, { 'README.md': 'Use `npm ci`, `npm install` and `npm test`. Run npm run build.\n```sh\nnpm run build\nnpm run missing-check\n```\n' })
  const { errors } = checkDocumentation(root)
  assert.equal(errors.length, 1)
  assert.match(errors[0], /missing-check/)
})

test('entrypoint caps apply to scoped rules and adapters while regular docs can be longer', (t) => {
  const root = fixture(t, {
    'AGENTS.md': 'root\n'.repeat(101),
    'src/auth/AGENTS.md': 'scope\n'.repeat(61),
    'CLAUDE.md': '@AGENTS.md\n' + 'adapter\n'.repeat(20),
    '.github/copilot-instructions.md': 'a'.repeat(1537),
    'llms.txt': 'context\n'.repeat(81),
    'docs/long.md': 'documentation\n'.repeat(140),
  })
  const { errors } = checkDocumentation(root)
  assert.equal(errors.filter((error) => /limit/i.test(error)).length, 5)
  assert.ok(!errors.some((error) => error.includes('docs/long.md')))
})

test('the Claude adapter needs a real root guidance import outside fenced examples', (t) => {
  const root = fixture(t, { 'CLAUDE.md': '```\n@AGENTS.md\n```\n' })
  assert.ok(checkDocumentation(root).errors.some((error) => error.includes('@AGENTS.md')))
})

test('the bounded inventory scans scoped rules without scanning unrelated Markdown', (t) => {
  const root = fixture(t, {
    'src/auth/AGENTS.md': '[missing](missing.ts)\n',
    'tests/AGENTS.md': '[missing](missing.spec.ts)\n',
    'supabase/AGENTS.md': '[missing](missing.sql)\n',
    'src/not-guidance.md': '[ignored](missing.md)\n',
    'unrelated.md': '[ignored](missing.md)\n',
  })
  const { errors } = checkDocumentation(root)
  assert.equal(errors.length, 3)
  assert.ok(errors.every((error) => error.includes('AGENTS.md')))
})

test('a guidance symlink cannot cause the checker to read an env file', (t) => {
  const root = fixture(t, { '.env': 'PRIVATE_SENTINEL=never-print-this\n' })
  rmSync(join(root, 'AGENTS.md'))
  symlinkSync(join(root, '.env'), join(root, 'AGENTS.md'))
  const { errors } = checkDocumentation(root)
  assert.ok(errors.some((error) => error.includes('AGENTS.md')))
  assert.ok(errors.every((error) => !error.includes('never-print-this')))
})

test('context reports portable entrypoints and actual scripts without env values or writes', (t) => {
  const root = fixture(t, { '.env': 'PRIVATE_SENTINEL=never-print-this\n', 'docs/architecture.md': '# Architecture\n' }, { context: 'node scripts/context.mjs', build: 'vite build', custom: 'echo hidden-command-body' })
  const before = readFileSync(join(root, 'package.json'), 'utf8')
  const report = contextReport(root)
  assert.match(report, /0\.2\.0/)
  assert.ok(report.includes(process.version))
  assert.match(report, /\.nvmrc: 24/)
  assert.match(report, /npm run custom/)
  assert.match(report, /docs\/architecture\.md/)
  assert.match(report, /docs\/backend-verification\.md/)
  assert.doesNotMatch(report, /never-print-this|hidden-command-body/)
  assert.equal(readFileSync(join(root, 'package.json'), 'utf8'), before)
})

test('context gives helpful failure outside the project and does not echo malformed runtime values', (t) => {
  const root = fixture(t, { '.nvmrc': 'PRIVATE_SENTINEL=never-print-this\n' })
  assert.doesNotMatch(contextReport(root), /never-print-this/)
  const outside = mkdtempSync(join(tmpdir(), 'shoot-no-project-'))
  t.after(() => rmSync(outside, { recursive: true, force: true }))
  const result = spawnSync(process.execPath, [contextScript], { cwd: outside, encoding: 'utf8' })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /project root|package\.json/i)
  assert.doesNotMatch(result.stderr, /at Module|ENOENT/)
})

test('context stays useful after a product renames its package', (t) => {
  const root = fixture(t, {
    'package.json': JSON.stringify({ name: 'my-new-product', version: '2.4.0', scripts: { dev: 'vite', verify: 'node verify.mjs' } }),
    '.env': 'PRIVATE_SENTINEL=never-print-this\n',
  })
  const report = contextReport(root)
  assert.match(report, /my-new-product 2\.4\.0/)
  assert.match(report, /npm run verify/)
  assert.doesNotMatch(report, /never-print-this|Shoot 0\.2\.0/)
})
