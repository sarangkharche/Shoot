import { createHash } from 'node:crypto'
import { lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { crc32, deflateRawSync } from 'node:zlib'

const marker = '.shoot-v3-release'
const output = 'public/downloads'
const preset = 'src/theme/studio-preset.json'
const accents = ['neutral', 'violet', 'blue', 'green', 'amber', 'orange', 'coral', 'rose']
const variants = ['geist', 'plex'].flatMap(pairing => accents.map(accent => ({
  pairing,
  accent,
  filename: `shoot-v3${pairing === 'geist' ? '' : '-' + pairing}${accent === 'green' ? '' : '-' + accent}.zip`,
})))
// Hosts may strip .gitignore or normalise vercel.json. CI checks these inputs against Git.
const templates = new Map([
  ['.gitignore', 'release/gitignore.txt'],
  ['vercel.json', 'release/vercel.txt'],
])
const required = [
  'package.json', 'package-lock.json', '.nvmrc', 'index.html', 'tsconfig.json', 'vite.config.ts',
  preset, 'src/main.tsx', 'public/favicon.svg', 'LICENSE', 'README.md', 'THIRD_PARTY_NOTICES.md',
  'scripts/package-v3.mjs', 'supabase/migrations/20260101000000_shoot_starter.sql',
]
const include = new Set([
  ...required, '.env.example', '.vercelignore', '.github/copilot-instructions.md',
  'AGENTS.md', 'CLAUDE.md', 'PRODUCT.md', 'llms.txt', 'playwright.config.ts',
  'supabase/AGENTS.md', 'tests/AGENTS.md', 'src/showcase/dark-editorial-prompt.md',
  ...[
    'ai-components', 'ai-workflow', 'architecture', 'backend-verification', 'component-reference',
    'components', 'craft-audit', 'craft-research', 'design-spec', 'download', 'extending',
    'feedback-and-overlays', 'geist-implementation', 'palette-research', 'palette',
  ].map(name => `docs/${name}.md`),
])
const sourceDirs = /^(?:src(?:\/[\w-]+)*|scripts(?:\/lib)?|tests(?:\/fixtures)?)$/
const sources = [
  /^src\/(?:[\w-]+\/)*(?:AGENTS\.md|[\w-]+(?:\.[\w-]+)*\.(?:ts|tsx|css|mjs|mts|json))$/,
  /^scripts\/(?:lib\/)?[\w-]+\.mjs$/,
  /^tests\/(?:[\w-]+\.(?:spec\.ts|test\.mjs)|fixtures\/[\w-]+\.(?:html|tsx))$/,
]

function fileInfo(name) {
  const stat = lstatSync(name, { throwIfNoEntry: false })
  if (stat?.isSymbolicLink()) throw new Error(`Refusing symlink at ${name}.`)
  return stat
}

// Visit only the source trees and directories that hold approved files.
// Never include generated downloads, working copies of environment files or vendor assets.
function starterFiles() {
  const files = []
  function visit(folder = '') {
    for (const entry of readdirSync(folder || '.', { withFileTypes: true })) {
      const name = folder + entry.name
      if (entry.name === 'node_modules') continue
      const directory = sourceDirs.test(name) || [...include].some(path => path.startsWith(name + '/'))
      const file = include.has(name) || sources.some(pattern => pattern.test(name))
      if (!directory && !file) continue
      if (entry.isSymbolicLink()) throw new Error(`Refusing symlink at ${name}.`)
      if (entry.isDirectory() && directory) visit(name + '/')
      else if (entry.isFile() && file) files.push(name)
    }
  }
  visit()
  for (const name of required) {
    if (!files.includes(name)) throw new Error(`Missing required starter file ${name}.`)
  }
  fileInfo('release')
  for (const [name, source] of templates) {
    if (!fileInfo(source)?.isFile()) throw new Error(`Missing release template ${source}.`)
    files.push(name)
  }
  // The documentation links to these optional asset locations. Do not copy their contents.
  files.push('public/images/', 'public/fonts/reference/')
  return files.sort()
}

function entry(path, data) {
  const folder = path.endsWith('/')
  const compressed = folder ? data : deflateRawSync(data, { level: 9 })
  return { name: Buffer.from('shoot-v3/' + path), folder, compressed, size: data.length, checksum: crc32(data) }
}

function readEntry(path) {
  const data = path.endsWith('/') ? Buffer.alloc(0) : readFileSync(templates.get(path) ?? path)
  if (path === '.env.example' && Object.values(parseEnv(data.toString())).some(Boolean)) {
    throw new Error('Use empty settings in .env.example before packaging.')
  }
  return entry(path, data)
}

// ZIP32, UTF8 names and a fixed DOS date of 1 January 1980. No host timestamps or extra fields.
// Each central directory record reuses its local header fields and points to that header.
function zip(files) {
  const records = []
  const directory = []
  let offset = 0
  for (const { name, folder, compressed, size, checksum } of files) {
    const header = Buffer.alloc(30)
    header.writeUInt32LE(0x04034b50)
    header.writeUInt16LE(20, 4) // ZIP version 2.0
    header.writeUInt16LE(0x0800, 6) // UTF8
    header.writeUInt16LE(folder ? 0 : 8, 8) // stored or DEFLATE
    header.writeUInt16LE(0x0021, 12)
    header.writeUInt32LE(checksum, 14)
    header.writeUInt32LE(compressed.length, 18)
    header.writeUInt32LE(size, 22)
    header.writeUInt16LE(name.length, 26)
    records.push(header, name, compressed)

    const index = Buffer.alloc(46)
    index.writeUInt32LE(0x02014b50)
    index.writeUInt16LE(20, 4)
    header.copy(index, 6, 4)
    index.writeUInt32LE(folder ? 0x10 : 0x20, 38)
    index.writeUInt32LE(offset, 42)
    directory.push(index, name)
    offset += header.length + name.length + compressed.length
  }
  const central = Buffer.concat(directory)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50)
  end.writeUInt16LE(files.length, 8)
  end.writeUInt16LE(files.length, 10)
  end.writeUInt32LE(central.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...records, central, end])
}

function run() {
  const release = fileInfo(marker)
  fileInfo('public')
  fileInfo(output)
  for (const { filename } of variants) {
    if (fileInfo(`${output}/${filename}`) && !release) {
      throw new Error(`Remove the stale ${output}/${filename} before building your app.`)
    }
  }
  if (!release && process.argv[2] === '--if-release') return
  if (!release?.isFile() || release.size) throw new Error(`A release requires an empty ${marker} file.`)
  fileInfo(`${output}/shoot-v3.json`)

  // Compress common files once. Only the preset in each ZIP changes, never the source file.
  const paths = starterFiles()
  const files = paths.map(readEntry)
  const index = paths.indexOf(preset)
  const pairings = { geist: {}, plex: {} }
  mkdirSync(output, { recursive: true })
  for (const { pairing, accent, filename } of variants) {
    files[index] = entry(preset, Buffer.from(JSON.stringify({ accent, pairing }) + '\n'))
    const bytes = zip(files)
    writeFileSync(`${output}/${filename}`, bytes)
    pairings[pairing][accent] = { filename, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') }
  }
  // Keep the original top level default and per colour lookups for existing readers.
  const metadata = { ...pairings.geist.green, presets: pairings.geist, pairings }
  writeFileSync(`${output}/shoot-v3.json`, JSON.stringify(metadata, null, 2) + '\n')
  console.log(`Created ${variants.length} starter ZIPs in ${output}. Default size ${metadata.bytes} bytes.`)
}

try { run() }
catch (error) { console.error(error.message); process.exitCode = 1 }
