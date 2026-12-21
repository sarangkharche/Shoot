import { supabase } from '@/lib/supabase'
import type { AuthUser } from '@/auth/auth'
import { createDemoAdapter } from './demo-adapter'
import { createSupabaseAdapter } from './supabase-adapter'
import type { DataAdapter } from './types'

/**
 * Picks the adapter. Supabase when keys are set and someone is signed in, the browser demo otherwise.
 * To bring your own backend, return your adapter here.
 */
export function createAdapter(user: AuthUser | null, studioSite = false): DataAdapter {
  const defaults = { displayName: user?.name ?? '', company: '', contactEmail: user?.email ?? '' }
  if (supabase && user) {
    const classic = __SHOOT_LEGACY__ || (__SHOOT_SITE__ && !studioSite)
    return createSupabaseAdapter(supabase, user.id, defaults, classic)
  }
  return createDemoAdapter(defaults, 'demo', studioSite)
}
