export async function market(payload, query = '') {
  const form = payload instanceof FormData
  const r = await fetch(
    '/api/market' + query,
    payload
      ? {
          method: 'POST',
          headers: {
            'X-Waris': '1',
            ...(form ? {} : { 'Content-Type': 'application/json' }),
          },
          body: form ? payload : JSON.stringify(payload),
        }
      : { cache: 'no-store' },
  )
  const result = await r
    .json()
    .catch(() => ({ error: 'Please retry in a moment.' }))
  if (!r.ok || result.error) throw Error(result.error || 'Please try again.')
  if (r.headers.get('X-Verification-Delivery') === 'failed')
    result.mailFailed = true
  return result
}
