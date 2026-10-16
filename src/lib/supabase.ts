import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { validateSupabaseConfig } from './supabase-config.mjs'

const config = validateSupabaseConfig({
  VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
  VITE_SUPABASE_PUBLISHABLE_KEY: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  VITE_SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY,
})
let client: SupabaseClient | null = null
let error = config.configurationError

if (config.hasSupabase) {
  try {
    client = createClient(config.url, config.key)
  } catch {
    error = 'Supabase could not initialise. Check the project URL and public key settings then restart the app.'
  }
}

/** Both empty settings intentionally select demo mode. Invalid settings have a configurationError. */
export const hasSupabase: boolean = client !== null
export const supabase: SupabaseClient | null = client
export const configurationError: string = error
