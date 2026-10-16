// npm run setup saves public configuration and can apply the fresh starter schema.
import { createInterface } from 'node:readline/promises'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { stdin as input, stdout as output } from 'node:process'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseEnv } from 'node:util'
import { supabaseUrlError, validateSupabaseConfig } from '../src/lib/supabase-config.mjs'

/** The injected prompt and command runner keep setup fixtures away from real projects. */
export async function runSetup({ envPath = new URL('../.env', import.meta.url), ask, runCommand = spawnSync, log = console.log }) {
  const current = existsSync(envPath) ? readFileSync(envPath, 'utf8') : ''
  const existing = parseEnv(current)
  const publishable = existing.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? ''
  const legacy = existing.VITE_SUPABASE_ANON_KEY?.trim() ?? ''
  const conflicting = publishable && legacy && publishable !== legacy
  log('\nShoot setup. Find your project URL and public key in the Supabase Connect dialog or Project Settings, API Keys. Values are checked locally.\n')
  if (conflicting) log('The existing public key settings conflict. Paste one public key to replace them.')

  let url = await ask('Project URL', existing.VITE_SUPABASE_URL?.trim() ?? '')
  while (supabaseUrlError(url)) {
    log(supabaseUrlError(url))
    url = await ask('Project URL')
  }

  let key = await ask('Publishable key (legacy anon keys also work)', conflicting ? '' : publishable || legacy)
  let config = validateSupabaseConfig({ VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key })
  while (config.configurationError) {
    log(config.configurationError)
    key = await ask('Public key')
    config = validateSupabaseConfig({ VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key })
  }

  writeFileSync(envPath, updateEnvironment(current, config.url, config.key), { mode: 0o600 })
  log('\nSaved public Supabase settings in .env. No connection has been verified.')

  const ref = new URL(config.url).hostname.match(/^([a-z0-9-]+)\.supabase\.co$/)?.[1]
  const instructions = `npx supabase link --project-ref ${ref ?? '<your-project-ref>'}\n  npx supabase db push`
  if (!ref) {
    log(`Schema skipped. This URL needs its project reference supplied manually. For a fresh project:\n  ${instructions}`)
    return { saved: true, schema: 'skipped' }
  }

  log('The starter migration needs unused profiles and projects table names and no custom signup hooks. Existing installations need a reviewed upgrade.')
  const apply = /^y(?:es)?$/i.test(await ask('Apply the starter schema to this fresh project now? (y/N)'))
  if (!apply) {
    log(`Schema skipped. To apply it later to a fresh project:\n  ${instructions}`)
    return { saved: true, schema: 'skipped' }
  }

  log('\nLinking the project. Supabase may ask you to log in or for the database password.\n')
  const link = runCommand('npx', ['supabase', 'link', '--project-ref', ref], { stdio: 'inherit' })
  const push = link.status === 0 ? runCommand('npx', ['supabase', 'db', 'push'], { stdio: 'inherit' }) : link
  if (push.status !== 0) {
    log(`\nSchema not applied. The public settings were saved. Check the CLI error before retrying:\n  ${instructions}`)
    return { saved: true, schema: 'failed' }
  }
  log('\nSchema applied. Restart npm run dev then sign up to verify your project.')
  return { saved: true, schema: 'applied' }
}

function updateEnvironment(current, url, key) {
  const updates = { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key, VITE_SUPABASE_ANON_KEY: '' }
  const seen = new Set()
  // Match whole quoted values too so replacing an old multiline value leaves no fragments.
  const entry = /^([ \t]*(?:export[ \t]+)?)([A-Za-z_][A-Za-z0-9_]*)[ \t]*=[ \t]*("(?:[^"\\]|\\.)*"|'[^']*'|`[^`]*`|[^\r\n#]*)([ \t]*(?:#[^\r\n]*)?)/gm
  let next = current.replace(entry, (match, prefix, name, value, suffix) => {
    if (!Object.hasOwn(updates, name)) return match
    seen.add(name)
    const comment = suffix ? (value.match(/[ \t]*$/)?.[0] ?? '') + suffix : ''
    return `${prefix}${name}=${updates[name]}${comment}`
  })
  const eol = current.includes('\r\n') ? '\r\n' : '\n'
  for (const name of ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY']) {
    if (seen.has(name)) continue
    if (next && !next.endsWith('\n')) next += eol
    next += `${name}=${updates[name]}${eol}`
  }
  return next
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const rl = createInterface({ input })
  const lines = rl[Symbol.asyncIterator]()
  const ask = async (question, fallback = '') => {
    output.write(`${question}${fallback ? ' (press Enter to keep the current value)' : ''} `)
    const next = await lines.next()
    if (next.done) throw new Error('Setup needs an answer and the input ended.')
    return next.value.trim() || fallback
  }
  try {
    const result = await runSetup({ ask })
    if (result.schema === 'failed') process.exitCode = 1
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Setup failed.')
    process.exitCode = 1
  } finally {
    rl.close()
  }
}
