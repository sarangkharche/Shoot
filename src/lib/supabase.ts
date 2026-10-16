import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

/** True when both env vars are set. With neither, Shoot runs on demo data and a local demo sign-in. */
export const hasSupabase = Boolean(url && key)

export const supabase: SupabaseClient | null = hasSupabase ? createClient(url as string, key as string) : null
