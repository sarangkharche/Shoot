import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

// Bounded guidance check, not a full Markdown parser or a scan of every repository file.
// Limits: root AGENTS 100 lines/8 KiB; scoped AGENTS 60/5; adapters 20/1.5; llms 80/6.
export const ENTRYPOINT_LIMITS = {
  root: { lines: 100, bytes: 8192 }, scoped: { lines: 60, bytes: 5120 },
  adapter: { lines: 20, bytes: 1536 }, llms: { lines: 80, bytes: 6144 },
}
const required = ['AGENTS.md', 'CLAUDE.md', 'README.md', 'llms.txt']
const adapters = ['CLAUDE.md', '.github/copilot-instructions.md']
export const DOCS_SCOPE = 'Checks bounded guidance files, local inline and reference Markdown links, ATX/Setext heading fragments and npm script references. Fenced link examples and external URLs are skipped. No full Markdown parsing, network requests or env file content reads.'

function inside(root, file) {
  const path = relative(root, file)
  return path !== '..' && !path.startsWith(`..${sep}`) && !isAbsolute(path)
}

function walk(directory, accept) {
  if (!existsSync(directory)) return []
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = join(directory, entry.name)
    return entry.isDirectory() ? walk(file, accept) : entry.isFile() && accept(file) ? [file] : []
  })
}

export function withoutFences(source) {
  let fence = null
  return source.split('\n').map((line) => {
    const match = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/)
    if (!fence && match) { fence = match[1]; return '' }
    if (!fence) return line
    if (match && match[1][0] === fence[0] && match[1].length >= fence.length && !match[2].trim()) fence = null
    return ''
  }).join('\n')
}

/** GitHub style subset: ATX/Setext headings, rendered text and duplicate suffixes. */
export function headingFragments(source) {
  const used = new Set()
  const lines = withoutFences(source).split('\n')
  for (let index = 0; index < lines.length; index++) {
    const atx = lines[index].match(/^ {0,3}#{1,6}\s+(.+?)\s*#*\s*$/)
    const setext = index > 0 && /^ {0,3}(?:=+|-+)\s*$/.test(lines[index]) && lines[index - 1].trim() ? lines[index - 1].trim() : ''
    if (!atx && !setext) continue
    const text = (atx?.[1] ?? setext).replace(/<[^>]*>/g, '').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*~]/g, '')
    const base = text.toLowerCase().replace(/[^\p{L}\p{N}\p{M}_\-\s]/gu, '').trim().replace(/\s/g, '-')
    let slug = base
    for (let suffix = 1; used.has(slug); suffix++) slug = `${base}-${suffix}`
    used.add(slug)
  }
  return used
}

function markdownLinks(source) {
  const text = withoutFences(source).replace(/(`+)[^`\n]*?\1/g, (value) => ' '.repeat(value.length))
  const lineAt = (index) => text.slice(0, index).split('\n').length
  const links = []
  const references = new Map()
  for (const match of text.matchAll(/^ {0,3}\[([^\]]+)\]:\s*(?:<([^>]+)>|(\S+))/gm)) {
    references.set(match[1].trim().toLowerCase(), match[2] ?? match[3])
    links.push({ target: match[2] ?? match[3], line: lineAt(match.index) })
  }
  for (const match of text.matchAll(/!?\[[^\]\n]*\]\(\s*(?:<([^>\n]+)>|([^\s)\n]+))/g)) links.push({ target: match[1] ?? match[2], line: lineAt(match.index) })
  for (const match of text.matchAll(/!?\[([^\]\n]+)\]\[([^\]\n]*)\]/g)) {
    const name = (match[2] || match[1]).trim().toLowerCase()
    if (!references.has(name)) links.push({ missingReference: name, line: lineAt(match.index) })
  }
  return links
}

export function checkDocumentation(directory = process.cwd()) {
  const root = resolve(directory)
  const errors = []
  if (!existsSync(join(root, 'package.json'))) return { files: [], errors: ['Run check:docs from the Shoot project root with package.json or pass that root as an argument.'] }
  const canonicalRoot = realpathSync(root)
  const read = (file) => {
    const actual = realpathSync(file)
    if (!inside(canonicalRoot, actual) || /^\.env(?:\.|$)/.test(basename(actual))) throw new Error('reference cannot be read as repository guidance')
    return readFileSync(actual, 'utf8')
  }
  let scripts = {}
  try { scripts = JSON.parse(read(join(root, 'package.json'))).scripts ?? {} }
  catch { return { files: [], errors: ['package.json could not be read as a repository package.'] } }
  for (const file of required) if (!existsSync(join(root, file))) errors.push(`${file}: required guidance file is missing`)
  const files = [...new Set([
    ...[...required, '.github/copilot-instructions.md', 'tests/AGENTS.md', 'supabase/AGENTS.md'].map((file) => join(root, file)).filter(existsSync),
    ...walk(join(root, 'docs'), (file) => extname(file) === '.md'),
    ...walk(join(root, 'src'), (file) => file.endsWith(`${sep}AGENTS.md`)),
  ])].sort()
  const fragments = new Map()

  function checkTarget(file, target) {
    if (/^(?:file:|[A-Za-z]:[\\/])/i.test(target) || target.startsWith('/')) {
      if (target.startsWith('//')) return ''
      return 'absolute local links are not portable; use a path inside the repository'
    }
    if (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(target)) return ''
    const [location, rawFragment = ''] = target.split('#')
    let decoded, fragment
    try { decoded = decodeURIComponent(location.split('?')[0]); fragment = decodeURIComponent(rawFragment) }
    catch { return 'link contains malformed percent encoding' }
    const destination = decoded ? resolve(dirname(file), decoded) : file
    if (!inside(root, destination)) return 'local reference escapes the repository'
    if (!existsSync(destination)) return `local target is missing: ${location}`
    if (!inside(canonicalRoot, realpathSync(destination))) return 'local reference escapes the repository through a symlink'
    if (!fragment) return ''
    if (extname(destination) !== '.md' && !destination.endsWith(`${sep}llms.txt`)) return 'heading fragments are supported only for Markdown guidance files'
    if (!statSync(destination).isFile()) return 'heading fragment needs a Markdown file'
    if (!fragments.has(destination)) {
      try { fragments.set(destination, headingFragments(read(destination))) }
      catch { return 'heading target cannot be read as repository Markdown guidance' }
    }
    return fragments.get(destination).has(fragment) ? '' : `heading fragment is missing: #${fragment}`
  }

  for (const file of files) {
    const name = relative(root, file).split(sep).join('/')
    let source
    try { source = read(file) } catch { errors.push(`${name}: guidance file cannot be read inside the repository`); continue }
    const limit = name === 'AGENTS.md' ? ENTRYPOINT_LIMITS.root : adapters.includes(name) ? ENTRYPOINT_LIMITS.adapter : name === 'llms.txt' ? ENTRYPOINT_LIMITS.llms : name.endsWith('/AGENTS.md') ? ENTRYPOINT_LIMITS.scoped : null
    const lineCount = source ? source.split('\n').length - Number(source.endsWith('\n')) : 0
    if (limit && (lineCount > limit.lines || Buffer.byteLength(source) > limit.bytes)) errors.push(`${name}: entrypoint limit is ${limit.lines} lines and ${limit.bytes} bytes`)
    if (name === 'CLAUDE.md' && !/^@AGENTS\.md\s*$/m.test(withoutFences(source))) errors.push(`${name}: include the root guidance with an @AGENTS.md import outside a code fence`)
    for (const link of markdownLinks(source)) {
      const failure = link.missingReference ? `Markdown reference is undefined: ${link.missingReference}` : checkTarget(file, link.target)
      if (failure) errors.push(`${name}:${link.line}: ${failure}`)
    }
    for (const match of source.matchAll(/\bnpm\s+(?:run(?:-script)?\s+([A-Za-z0-9_:.-]+)|(test)\b)/g)) {
      const token = match[1] ?? match[2]
      const script = typeof scripts[token] === 'string' ? token : token.replace(/\.+$/, '')
      if (typeof scripts[script] !== 'string') errors.push(`${name}:${source.slice(0, match.index).split('\n').length}: npm script is missing from package.json: ${script}`)
    }
  }
  return { files: files.map((file) => relative(root, file).split(sep).join('/')), errors }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (process.argv[2] === '--help') {
    console.log('Usage: node scripts/check-docs.mjs [project-root]\n' + DOCS_SCOPE)
  } else {
    try {
      const result = checkDocumentation(process.argv[2])
      for (const error of result.errors) console.error(error)
      console.log(`${result.errors.length ? 'Docs check failed' : 'Docs check passed'}: ${result.files.length} guidance files.\n${DOCS_SCOPE}\nLimits in lines/bytes: root 100/8192; scoped 60/5120; adapters 20/1536; llms 80/6144.`)
      if (result.errors.length) process.exitCode = 1
    } catch {
      console.error('Docs check could not read the project. Run from the Shoot project root or pass its path.'); process.exitCode = 1
    }
  }
}
