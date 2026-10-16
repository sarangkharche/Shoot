export interface SupabaseEnvironment {
  VITE_SUPABASE_URL?: string
  VITE_SUPABASE_PUBLISHABLE_KEY?: string
  VITE_SUPABASE_ANON_KEY?: string
}

export interface SupabaseConfiguration {
  url: string
  key: string
  hasSupabase: boolean
  configurationError: string
}

export function validateSupabaseConfig(env: SupabaseEnvironment): SupabaseConfiguration
export function supabaseUrlError(value: string): string
