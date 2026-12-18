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
export async function getState() {
  const state = await rpc('uc_read', {})
  if (!Number.isSafeInteger(state?.version) || state.version < 0 ||
    !['users', 'userProfessionalRoles', 'products', 'orders', 'requests', 'buyerRequests', 'reports']
      .every((field) => Array.isArray(state.data?.[field]))) {
    throw Error('Unexpected marketplace database snapshot.')
  }
  return state
}

export async function commitState(expected, body) {
  const revision = await rpc('uc_write', { expected, body })
  if (revision !== -1 && revision !== expected + 1)
    throw Error('Unexpected marketplace database revision.')
  return revision
}
