// npm run setup
// Connects Shoot to your Supabase project: asks for the URL and the anon key, checks them, writes .env,
// and can apply the database schema. Run it again any time to change the project.
import { createInterface } from 'node:readline/promises'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { stdin as input, stdout as output } from 'node:process'

const envPath = new URL('../.env', import.meta.url)
const current = existsSync(envPath) ? readFileSync(envPath, 'utf8') : ''
const existing = (name) => current.match(new RegExp(`^${name}=(.*)$`, 'm'))?.[1]?.trim() ?? ''

const rl = createInterface({ input })
const lines = rl[Symbol.asyncIterator]()
/** Prints the question and reads the next line. Works typed in a terminal and piped in from a file. */
const ask = async (question, fallback = '') => {
  output.write(fallback ? `${question} (${fallback}) ` : `${question} `)
  const next = await lines.next()
  if (next.done) { output.write('\n'); throw new Error('Setup needs an answer, and the input ended.') }
  return next.value.trim() || fallback
}

/** Reads the role out of a JWT key, so a service role key can be refused before it reaches the browser. */
function jwtRole(key) {
  try { return JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role } catch { return undefined }
}

console.log('\nShoot setup. Find both values in Supabase under Project Settings, API.\n')

let url = await ask('Project URL', existing('VITE_SUPABASE_URL'))
while (!/^https:\/\/[^\s/]+$/.test(url.replace(/\/$/, ''))) url = await ask('That is not a project URL. It looks like https://your-project.supabase.co:')
url = url.replace(/\/$/, '')

let key = await ask('Anon key', existing('VITE_SUPABASE_ANON_KEY') ? 'keep the current one' : '')
if (key === 'keep the current one') key = existing('VITE_SUPABASE_ANON_KEY')
for (;;) {
  if (jwtRole(key) === 'service_role' || /service_role/i.test(key)) key = await ask('That is a service role key. It must never go in the browser. Paste the anon (public) key:')
  else if (key.length < 20) key = await ask('That key looks too short. Paste the anon (public) key:')
  else break
}

writeFileSync(envPath, `VITE_SUPABASE_URL=${url}\nVITE_SUPABASE_ANON_KEY=${key}\n`)
console.log('\nWrote .env.')

const ref = url.match(/^https:\/\/([a-z0-9]+)\.supabase\.co$/)?.[1]
const apply = ref ? (await ask('Apply the database schema now? (y/N)')).toLowerCase().startsWith('y') : false
rl.close()

if (apply) {
  console.log('\nLinking the project. Supabase may ask you to log in or for the database password.\n')
  const link = spawnSync('npx', ['supabase', 'link', '--project-ref', ref], { stdio: 'inherit' })
  const push = link.status === 0 ? spawnSync('npx', ['supabase', 'db', 'push'], { stdio: 'inherit' }) : link
  if (push.status !== 0) {
    console.log('\nThe schema was not applied. You can run it yourself:\n  npx supabase link --project-ref ' + ref + '\n  npx supabase db push\n')
    process.exitCode = 1
  }
} else {
  console.log('\nTo apply the schema later:\n  npx supabase link --project-ref ' + (ref ?? '<your-project-ref>') + '\n  npx supabase db push\n')
}
console.log('Restart `npm run dev` and sign up. Shoot now uses your project.')
