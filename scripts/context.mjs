import { existsSync, lstatSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const CONTEXT_ENTRYPOINTS = [
  'AGENTS.md', 'docs/architecture.md', 'docs/ai-workflow.md', 'docs/design-spec.md',
  'docs/extending.md', 'docs/components.md', 'docs/backend-verification.md',
]

/** Reads only package metadata and the runtime marker. It never loads env or backend configuration. */
export function contextReport(directory = process.cwd()) {
  const root = resolve(directory)
  const packageFile = join(root, 'package.json')
  let pkg
  try {
    if (!lstatSync(packageFile).isFile()) throw new Error('Not a regular file')
    pkg = JSON.parse(readFileSync(packageFile, 'utf8'))
    if (!pkg || typeof pkg !== 'object' || Array.isArray(pkg)) throw new Error('Not a package object')
  } catch { throw new Error('Run context from the Shoot project root with package.json or pass that root as an argument.') }
  const marker = join(root, '.nvmrc')
  let requested = 'not present'
  if (existsSync(marker)) {
    if (!lstatSync(marker).isFile()) requested = 'not a regular runtime marker'
    else {
      const value = readFileSync(marker, 'utf8').trim()
      requested = /^(?:v?\d+(?:\.\d+){0,2}|lts\/[\w*-]+|node|stable|system)$/.test(value) ? value : 'unrecognised runtime marker; inspect .nvmrc'
    }
  }
  const available = pkg.scripts && typeof pkg.scripts === 'object' && !Array.isArray(pkg.scripts) ? pkg.scripts : {}
  const scripts = Object.keys(available).filter((name) => typeof available[name] === 'string').sort()
  return [
    `${typeof pkg.name === 'string' ? pkg.name : '(package name missing)'} ${typeof pkg.version === 'string' ? pkg.version : '(version missing)'}`,
    `Runtime Node: ${process.version}`,
    `.nvmrc: ${requested}`,
    '',
    'Supported package scripts:',
    ...scripts.map((name) => `  ${name === 'test' ? 'npm test' : `npm run ${name}`}`),
    '',
    'Context entrypoints relative to the project root:',
    ...CONTEXT_ENTRYPOINTS.map((file) => `  ${file}${existsSync(join(root, file)) ? '' : ' (missing)'}`),
    '',
    'This report reads no env files, backend services or Git diff content. It does not verify hosted behaviour.',
  ].join('\n')
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (process.argv[2] === '--help') console.log('Usage: node scripts/context.mjs [project-root]')
  else {
    try { console.log(contextReport(process.argv[2])) }
    catch (error) { console.error(error.message); process.exitCode = 1 }
  }
}
