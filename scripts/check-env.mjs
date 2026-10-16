import { loadEnv } from 'vite'
import { validateSupabaseConfig } from '../src/lib/supabase-config.mjs'

// Vite loads production files in precedence order and gives process variables priority.
const config = validateSupabaseConfig(loadEnv('production', process.cwd(), 'VITE_'))
if (config.configurationError) {
  console.error(`Supabase configuration error: ${config.configurationError}`)
  process.exitCode = 1
}
