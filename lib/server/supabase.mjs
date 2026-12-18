import { createClient } from '@supabase/supabase-js'
let client
function backend() {
  if (client) return client
  const url = process.env.SUPABASE_URL
  const key =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key || !url || !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url))
    throw Error('Missing Supabase configuration')
  client = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (url, opts) =>
        fetch(url, {
          ...opts,
          cache: 'no-store',
          redirect: 'error',
          signal: AbortSignal.timeout(15000),
        }),
    },
  })
  return client
}
async function rpc(name, args) {
  const { data, error } = await backend().rpc(name, args)
  if (error || data === null)
    throw Error('Database operation failed: ' + (error?.code || 'unavailable'))
  return data
}
export const getState = () => rpc('uc_read', {})
export const commitState = (expected, body) =>
  rpc('uc_write', { expected, body })
