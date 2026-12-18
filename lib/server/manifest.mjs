// Server only. The anonymous browser client must never receive this key.
export async function manifestRPC(name, args = {}) {
  const url = process.env.UNC_SUPABASE_URL || '',
    key = process.env.UNC_SUPABASE_SERVICE_KEY
  if (
    !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) ||
    !key ||
    !['unc_read', 'unc_write'].includes(name)
  )
    throw new Error('Invalid staging database settings')
  const res = await fetch(url + '/rest/v1/rpc/' + name, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: 'Bearer ' + key,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(12000),
  })
  if (!res.ok) throw new Error('Staging manifest request failed: ' + res.status)
  return res.json()
}
