import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { crc32, inflateRawSync } from 'node:zlib'

const script = fileURLToPath(new URL('../scripts/package-v3.mjs', import.meta.url))
const archive = 'public/downloads/shoot-v3.zip'
const presetFile = 'src/theme/studio-preset.json'
const included = [
  '.gitignore', 'vercel.json', 'package.json', 'package-lock.json', 'index.html', 'LICENSE', 'README.md',
  'THIRD_PARTY_NOTICES.md', '.nvmrc', 'tsconfig.json', 'vite.config.ts',
  'src/main.tsx', 'src/app/style.css', 'src/AGENTS.md', 'public/favicon.svg',
  'src/vite-env.d.ts', 'src/data/messages.json', 'tests/fixtures/controls.html',
  'scripts/package-v3.mjs', 'tests/package-v3.test.mjs', 'docs/components.md',
  'supabase/migrations/20260101000000_shoot_starter.sql',
]

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'shoot-v3-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  function put(name, content = name) {
    const file = join(root, name)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, content)
  }
  function run(...args) {
    return spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8' })
  }
  function release() {
    for (const file of included) put(file)
    put('release/gitignore.txt', '.gitignore')
    put('release/vercel.txt', 'vercel.json')
    put('.env.example', 'VITE_SUPABASE_URL=\n')
    put('.shoot-v3-release', '')
    put(presetFile, '{"accent":"green","pairing":"geist"}\n')
  }
  return { root, put, run, release }
}

// Read by central directory to catch incorrect offsets, sizes and checksums.
function extract(buffer) {
  const end = buffer.length - 22
  assert.equal(buffer.readUInt32LE(end), 0x06054b50)
  let offset = buffer.readUInt32LE(end + 16)
  assert.equal(offset + buffer.readUInt32LE(end + 12), end)
  const files = new Map()
  while (offset < end) {
    assert.equal(buffer.readUInt32LE(offset), 0x02014b50)
    const pathSize = buffer.readUInt16LE(offset + 28)
    const name = buffer.toString('utf8', offset + 46, offset + 46 + pathSize)
    const local = buffer.readUInt32LE(offset + 42)
    assert.equal(buffer.readUInt32LE(local), 0x04034b50)
    assert.equal(buffer.toString('utf8', local + 30, local + 30 + pathSize), name)
    assert.ok(name.startsWith('shoot-v3/') && !name.includes('..') && !name.includes('\\'), name)
    assert.ok(!files.has(name), name)
    const start = local + 30 + pathSize + buffer.readUInt16LE(local + 28)
    const data = buffer.subarray(start, start + buffer.readUInt32LE(offset + 20))
    const raw = name.endsWith('/') ? data : inflateRawSync(data)
    assert.equal(raw.length, buffer.readUInt32LE(offset + 24))
    assert.equal(crc32(raw), buffer.readUInt32LE(offset + 16))
    files.set(name, raw.toString())
    offset += 46 + pathSize + buffer.readUInt16LE(offset + 30) + buffer.readUInt16LE(offset + 32)
  }
  assert.equal(files.size, buffer.readUInt16LE(end + 10))
  return files
}

test('ordinary builds cannot publish customised source or leave a stale release available', (t) => {
  const { root, put, run } = fixture(t)
  put('src/main.tsx')
  const skipped = run('--if-release')
  assert.equal(skipped.status, 0, skipped.stderr)
  assert.equal(existsSync(join(root, 'public/downloads')), false)
  put(archive, 'old')
  const refused = run('--if-release')
  assert.equal(refused.status, 1)
  assert.match(refused.stderr, /shoot-v3\.zip/)
  assert.equal(readFileSync(join(root, archive), 'utf8'), 'old')
})

test('the 16 starter ZIPs contain the selected colour and font pairing and match the manifest', (t) => {
  const { root, put, run, release } = fixture(t)
  release()
  for (const file of [
    '.git/config', 'tasks/todo.md', '.env', '.env.production', '.npmrc', '.claude/settings.json',
    'dist/index.html', 'src/.env.local', 'src/node_modules/bad/index.ts', 'docs/notes.md',
    'public/images/dashboard.png', 'public/fonts/reference/xvf.woff2', 'docs/images/screen.png',
    'public/design-system-kits/example.zip', 'scripts/.cache/temp.mjs', 'supabase/.temp/secret',
  ]) put(file)
  const first = run('--if-release')
  assert.equal(first.status, 0, first.stderr)
  const bytes = readFileSync(join(root, archive))
  const files = extract(bytes)
  assert.deepEqual([...files.keys()].filter(name => !name.endsWith('/')),
    [...included, presetFile, '.env.example'].map(name => 'shoot-v3/' + name).sort())
  for (const file of included) assert.equal(files.get('shoot-v3/' + file), file)
  const output = join(root, 'public/downloads')
  const manifest = readFileSync(join(output, 'shoot-v3.json'), 'utf8')
  const { presets, pairings, ...standard } = JSON.parse(manifest)
  assert.deepEqual(standard, presets.green)
  assert.deepEqual(Object.keys(pairings).sort(), ['geist', 'plex'])
  assert.deepEqual(presets, pairings.geist)
  const accents = ['neutral', 'violet', 'blue', 'green', 'amber', 'orange', 'coral', 'rose']
  const downloads = ['shoot-v3.json']
  for (const [pairing, variants] of Object.entries(pairings)) {
    assert.deepEqual(Object.keys(variants).sort(), accents.toSorted())
    const prefix = pairing === 'geist' ? 'shoot-v3' : 'shoot-v3-plex'
    for (const accent of accents) {
      const filename = accent === 'green' ? prefix + '.zip' : prefix + '-' + accent + '.zip'
      downloads.push(filename)
      const content = readFileSync(join(output, filename))
      assert.deepEqual(variants[accent], {
        filename, bytes: content.length, sha256: createHash('sha256').update(content).digest('hex'),
      })
      const expected = new Map(files)
      expected.set('shoot-v3/' + presetFile, JSON.stringify({ accent, pairing }) + '\n')
      assert.deepEqual(extract(content), expected)
    }
  }
  assert.deepEqual(readdirSync(output).sort(), downloads.sort())
  assert.equal(readFileSync(join(root, presetFile), 'utf8'), '{"accent":"green","pairing":"geist"}\n')
  // Reproduce a hosted build that omits .gitignore and injects deployment metadata.
  rmSync(join(root, '.gitignore'))
  put('vercel.json', '{"version":2,"name":"hosted"}')
  const second = run()
  assert.equal(second.status, 0, second.stderr)
  assert.deepEqual(readFileSync(join(root, archive)), bytes)
  assert.equal(readFileSync(join(output, 'shoot-v3.json'), 'utf8'), manifest)
})

test('a missing release template stops packaging before writing downloads', (t) => {
  const { root, run, release } = fixture(t)
  release()
  rmSync(join(root, 'release/gitignore.txt'))
  const result = run()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /gitignore\.txt/)
  assert.equal(existsSync(join(root, archive)), false)
})

test('a release template cannot point to a local environment file', (t) => {
  const { root, put, run, release } = fixture(t)
  release()
  put('.env')
  const file = join(root, 'release/vercel.txt')
  rmSync(file)
  try { symlinkSync(join(root, '.env'), file) }
  catch (error) { if (error.code === 'EPERM') return t.skip('Symlink creation is unavailable'); throw error }
  const result = run()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /symlink/i)
  assert.equal(existsSync(join(root, archive)), false)
})

test('packaging rejects a link instead of copying its target into the release', (t) => {
  const { root, put, run } = fixture(t)
  put('.shoot-v3-release', '')
  put('.env')
  try { symlinkSync(join(root, '.env'), join(root, 'README.md')) }
  catch (error) { if (error.code === 'EPERM') return t.skip('Symlink creation is unavailable'); throw error }
  const result = run()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /symlink/i)
  assert.equal(existsSync(join(root, archive)), false)
})

for (const filename of ['shoot-v3-rose.zip', 'shoot-v3-plex.zip', 'shoot-v3-plex-blue.zip']) {
  test('an unmarked build rejects a stale ' + filename, (t) => {
    const { put, run } = fixture(t)
    put('public/downloads/' + filename)
    const refused = run('--if-release')
    assert.equal(refused.status, 1)
    assert.ok(refused.stderr.includes(filename))
  })
}

test('packaging refuses configured environment samples without printing their values', (t) => {
  const { root, put, run, release } = fixture(t)
  release()
  put('.env.example', 'VITE_SUPABASE_URL=fixture_only\n')
  const refused = run()
  assert.equal(refused.status, 1)
  assert.match(refused.stderr, /\.env\.example/)
  assert.doesNotMatch(refused.stderr, /fixture_only/)
  assert.equal(existsSync(join(root, archive)), false)
})
