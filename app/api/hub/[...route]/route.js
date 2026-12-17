export const dynamic = 'force-dynamic'
async function forward(req, { params }) {
  const base = process.env.WARIS_DASHBOARD_URL
  if (!base || !/^https:\/\/[^/]+$|^http:\/\/127\.0\.0\.1:\d+$/.test(base))
    return Response.json(
      { error: 'Staging dashboard is not configured' },
      { status: 503 },
    )
  const { route } = await params
  if (route.some((s) => !/^[a-z0-9-]+$/.test(s)))
    return new Response(null, { status: 404 })
  const headers = {
    'content-type': req.headers.get('content-type') || 'application/json',
    authorization: req.headers.get('authorization') || '',
  }
  if (Number(req.headers.get('content-length')) > 6291456)
    return new Response(null, { status: 413 })
  try {
    const resp = await fetch(base + '/api/hub/' + route.join('/'), {
      method: req.method,
      headers,
      body: req.method === 'POST' ? req.body : undefined,
      duplex: 'half',
      signal: AbortSignal.timeout(20000),
      redirect: 'error',
      cache: 'no-store',
    })
    return Response.json(await resp.json(), {
      status: resp.status,
      headers: { 'Cache-Control': 'private,no-store' },
    })
  } catch {
    return Response.json({ error: 'Dashboard unavailable' }, { status: 502 })
  }
}
export { forward as GET, forward as POST }
