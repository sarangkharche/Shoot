/** Checks public configuration only. This cannot verify a key or a connection with Supabase. */
export function validateSupabaseConfig(env) {
  const read = (name) => typeof env[name] === 'string' ? env[name].trim() : ''
  const url = read('VITE_SUPABASE_URL')
  const publishable = read('VITE_SUPABASE_PUBLISHABLE_KEY')
  const legacy = read('VITE_SUPABASE_ANON_KEY')
  const key = publishable || legacy
  const invalid = (configurationError) => ({ url, key: '', hasSupabase: false, configurationError })

  if (!url && !key) return { url: '', key: '', hasSupabase: false, configurationError: '' }
  if ([publishable, legacy].some(isServerKey)) return invalid('Server keys must never be exposed to the browser. Use a Supabase publishable key or a legacy anon key.')
  if (publishable && legacy && publishable !== legacy) return invalid('The Supabase key settings conflict. Keep one public key in VITE_SUPABASE_PUBLISHABLE_KEY or VITE_SUPABASE_ANON_KEY and clear the other.')
  if (!url) return invalid('The Supabase project URL is missing. Set VITE_SUPABASE_URL or clear the public key settings to use demo mode.')
  const urlError = supabaseUrlError(url)
  if (urlError) return invalid(urlError)
  if (!key) return invalid('The Supabase public key is missing. Set VITE_SUPABASE_PUBLISHABLE_KEY or a legacy VITE_SUPABASE_ANON_KEY or clear VITE_SUPABASE_URL to use demo mode.')
  if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key) && legacyRole(key) !== 'anon') return invalid('The Supabase public key format is not recognised. Use a publishable key or a legacy anon JWT from your project API Keys settings.')
  return { url: new URL(url).origin, key, hasSupabase: true, configurationError: '' }
}

export function supabaseUrlError(value) {
  try {
    const url = new URL(value)
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    if (/\s/.test(value) || (url.protocol !== 'https:' && !(url.protocol === 'http:' && local)) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('Invalid URL')
    return ''
  } catch {
    return 'The Supabase project URL must be an HTTPS origin without credentials, a path, a query or a fragment. HTTP is allowed only for localhost.'
  }
}

function legacyRole(key) {
  if (!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(key)) return undefined
  try {
    const [header, payload] = key.split('.').slice(0, 2).map((part) => JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/'))))
    return header?.alg === 'HS256' ? payload?.role : undefined
  } catch { return undefined }
}

function isServerKey(key) {
  return /^sb_secret_/i.test(key) || legacyRole(key) === 'service_role' || /^service_role$/i.test(key)
}
