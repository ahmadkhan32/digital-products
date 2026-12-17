'use client'
import { createClient } from '@supabase/supabase-js'
import { useState, useEffect } from 'react'
import { money } from '../../components/catalog'
export default function Account() {
  const [output, setOutput] = useState('')
  const [client, setClient] = useState(null),
    [session, setSession] = useState(null),
    [message, notice] = useState(''),
    [busy, lock] = useState(false),
    [data, load] = useState(null),
    [detail, setDetail] = useState(null)
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  useEffect(() => {
    if (!url || !key) return
    const c = createClient(url, key)
    setClient(c)
    const {
      data: { subscription },
    } = c.auth.onAuthStateChange((event, s) => {
      setSession(s)
      if (!s) {
        setOutput('')
        load(null)
        setDetail(null)
      }
    })
    return () => subscription.unsubscribe()
  }, [url, key])
  async function api(path, body) {
    const fd = body instanceof FormData
    const r = await fetch('/api/hub/' + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        Authorization: 'Bearer ' + session.access_token,
        ...(fd ? {} : { 'Content-Type': 'application/json' }),
      },
      body: fd ? body : JSON.stringify(body),
      cache: 'no-store',
    })
    const d = await r.json()
    if (!r.ok) throw Error(d.error || 'Request failed')
    return d
  }
  async function refresh() {
    const { role } = await api('me')
    const [orders, credits, products, queue] = await Promise.all([
      api('orders'),
      api('credits'),
      api('products'),
      role === 'admin'
        ? api('admin/receipts')
        : role === 'seller'
          ? api('seller/orders')
          : [],
    ])
    load({ orders, credits, products, queue, role })
  }
  async function run(fn) {
    if (busy) return
    lock(true)
    notice('')
    try {
      await fn()
    } catch (e) {
      notice(e.message)
    } finally {
      lock(false)
    }
  }
  useEffect(() => {
    if (session) run(refresh)
  }, [session?.access_token])
  async function auth(method, params) {
    const r = await client.auth[method](params)
    if (r.error) throw r.error
    if (method === 'signUp') notice('Check your email to confirm your account.')
  }
  const btn = (text, fn) => (
    <button disabled={busy} className="outline" onClick={() => run(fn)}>
      {text}
    </button>
  )
  const order = (o) => (
    <article className="panel" key={o.id}>
      <h3>
        {o.product_title} · {money(o.amount_minor / 100)}
      </h3>
      <p>
        {o.id} · {o.state}
      </p>
      {btn('Order details', async () => setDetail(await api('orders/' + o.id)))}
    </article>
  )
  return (
    <div id="waris41">
      <div className="wrap vsection">
        <a className="link" href="/">
          ← Return to interactive demo
        </a>
        <h2>Staging account</h2>
        <p>Use test data only. Offline demo orders and credits are separate.</p>
        {!url || !key ? (
          <div className="panel">
            Supabase is not configured. Follow the staging guide in
            docs/DEPLOY.md.
          </div>
        ) : !session ? (
          <form
            className="panel form"
            onSubmit={(e) => {
              e.preventDefault()
              let v = Object.fromEntries(new FormData(e.target))
              run(() => auth(e.nativeEvent.submitter.value, v))
            }}
          >
            <label>
              Email
              <input required type="email" name="email" />
            </label>
            <label>
              Password
              <input required minLength={8} name="password" type="password" />
            </label>
            <div className="row wraprow">
              <button
                className="primary"
                disabled={busy}
                value="signInWithPassword"
              >
                Sign in
              </button>
              <button className="outline" disabled={busy} value="signUp">
                Create account
              </button>
              <button
                type="button"
                className="outline"
                disabled={!client || busy}
                onClick={() =>
                  run(() =>
                    auth('signInWithOAuth', {
                      provider: 'google',
                      options: { redirectTo: location.origin + '/account' },
                    }),
                  )
                }
              >
                Continue with Google
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="row wraprow">
              {btn('Sign out', () => auth('signOut'))}
              {btn('Refresh', refresh)}
              {busy ? 'Loading…' : data?.role}
            </div>
            {!data && (
              <form
                className="form"
                onSubmit={(e) => {
                  e.preventDefault()
                  let code = e.target.elements.code.value
                  run(async () => {
                    const factors = await client.auth.mfa.listFactors()
                    const f = factors.data?.totp?.[0]
                    if (!f)
                      throw Error(
                        'No enrolled authenticator. Ask your administrator to check enrollment.',
                      )
                    const result = await client.auth.mfa.challengeAndVerify({
                      factorId: f.id,
                      code,
                    })
                    if (result.error) throw result.error
                    setSession(result.data)
                  })
                }}
              >
                <label>
                  Admin authenticator code
                  <input required name="code" pattern="[0-9]{6}" />
                </label>
                <button className="primary" disabled={busy}>
                  Verify
                </button>
              </form>
            )}
          </>
        )}
        <p role="status">{message}</p>
        {data && (
          <div className="split">
            <div>
              {data.role === 'admin' && (
                <>
                  <h3>Receipt review</h3>
                  {data.queue.map((r) => (
                    <form
                      className="panel"
                      key={r.id}
                      onSubmit={(e) => {
                        e.preventDefault()
                        const values = Object.fromEntries(
                          new FormData(e.target),
                        )
                        const decision = e.nativeEvent.submitter.value
                        run(async () => {
                          await api(
                            'admin/orders/' + r.order_id + '/receipt-review',
                            { ...values, receipt_id: r.id, decision },
                          )
                          await refresh()
                        })
                      }}
                    >
                      <p>
                        {r.orders.product_title} ·{' '}
                        {money(r.orders.amount_minor / 100)} ·{' '}
                        {r.orders.payee_label} · {r.reference}
                      </p>
                      {r.clean ? (
                        <button
                          type="button"
                          className="link"
                          onClick={() =>
                            run(async () => {
                              location.assign(
                                (
                                  await api(
                                    'admin/receipts/' + r.id + '/link',
                                    {},
                                  )
                                ).url,
                              )
                            })
                          }
                        >
                          View scanned evidence
                        </button>
                      ) : (
                        <small>In quarantine</small>
                      )}
                      <label>
                        Bank transaction ID
                        <input name="transaction" />
                      </label>
                      <label>
                        Decision reason
                        <input name="note" required minLength={3} />
                      </label>
                      <button
                        className="primary"
                        disabled={busy || !r.clean}
                        value="approve"
                      >
                        Match cleared deposit
                      </button>{' '}
                      <button
                        className="outline"
                        disabled={busy}
                        value="reject"
                      >
                        Return proof
                      </button>
                    </form>
                  ))}
                </>
              )}
              {data.role === 'seller' && (
                <>
                  <h3>Seller orders</h3>
                  {data.queue.map((o) => (
                    <p key={o.id}>
                      {o.product_title} · {money(o.amount_minor / 100)} ·{' '}
                      {o.state}
                    </p>
                  ))}
                </>
              )}
              <h2>My orders</h2>
              {data.orders.map(order)}
              <h2>Staging catalog</h2>
              {data.products.map((p) => (
                <div className="panel" key={p.id}>
                  <h3>
                    {p.title} · {money(p.price_minor / 100)}
                  </h3>
                  <p>{p.description}</p>
                  {['bank', 'gateway']
                    .filter((m) =>
                      m === 'bank' ? p.manual_enabled : p.gateway_enabled,
                    )
                    .map((m) => (
                      <span key={m}>
                        {btn(
                          m === 'bank' ? 'Test bank order' : 'Sandbox checkout',
                          async () => {
                            const k =
                              'waris:' + session.user.id + ':' + p.id + ':' + m
                            const attempt =
                              sessionStorage.getItem(k) || crypto.randomUUID()
                            sessionStorage.setItem(k, attempt)
                            const o = await api('orders', {
                              method: m,
                              attempt,
                              product_id: p.id,
                            })
                            sessionStorage.removeItem(k)
                            await refresh()
                            setDetail(await api('orders/' + o.id))
                          },
                        )}{' '}
                      </span>
                    ))}
                </div>
              ))}
            </div>
            <div>
              {detail && (
                <div className="panel">
                  <h3>{detail.product_title}</h3>
                  <p>
                    {detail.id} · {detail.state} ·{' '}
                    {money(detail.amount_minor / 100)}
                  </p>
                  <p>{detail.test_instructions}</p>
                  {detail.receipts.map((r, i) => (
                    <p key={i}>
                      {r.status} · {r.reason}
                    </p>
                  ))}
                  {detail.state === 'bank_pending' && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        const fd = new FormData(e.target)
                        run(async () => {
                          await api('orders/' + detail.id + '/receipt', fd)
                          setDetail(null)
                          await refresh()
                        })
                      }}
                    >
                      <label>
                        Transfer reference
                        <input name="reference" required minLength={4} />
                      </label>
                      <label>
                        Test evidence
                        <input
                          name="receipt"
                          required
                          type="file"
                          accept="image/png,image/jpeg,application/pdf"
                        />
                      </label>
                      <button className="primary" disabled={busy}>
                        Submit for review
                      </button>
                    </form>
                  )}
                  {detail.state === 'gateway_pending' &&
                    btn('Continue to Safepay sandbox', async () =>
                      location.assign(
                        (await api('orders/' + detail.id + '/checkout', {}))
                          .url,
                      ),
                    )}
                  {detail.state === 'paid' &&
                    !detail.quantity &&
                    btn('Download purchased version', async () =>
                      location.assign(
                        (await api('orders/' + detail.id + '/download', {}))
                          .url,
                      ),
                    )}
                </div>
              )}
              <div className="panel">
                <h3>Credit balances</h3>
                {data.credits.balances.map((t) => (
                  <p key={t.tool_id}>
                    {data.products.find((p) => p.id === t.tool_id)?.title ||
                      t.tool_id}{' '}
                    · {t.balance}
                  </p>
                ))}
                {data.credits.balances.some((t) => t.balance > 0) && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      const form = new FormData(e.target)
                      run(async () => {
                        const r = await api(
                          'ai-tools/' + form.get('id') + '/run',
                          {
                            brief: form.get('brief'),
                            attempt: crypto.randomUUID(),
                          },
                        )
                        setOutput(r.output)
                        await refresh()
                      })
                    }}
                  >
                    <label>
                      Test template
                      <select name="id">
                        {data.credits.balances
                          .filter((t) => t.balance > 0)
                          .map((t) => (
                            <option key={t.tool_id} value={t.tool_id}>
                              {data.products.find((p) => p.id === t.tool_id)
                                ?.title || t.tool_id}
                            </option>
                          ))}
                      </select>
                    </label>
                    <label>
                      Fictional brief
                      <textarea
                        name="brief"
                        minLength={5}
                        maxLength={600}
                        required
                      />
                    </label>
                    <button disabled={busy} className="soft">
                      Spend 1 test credit
                    </button>
                  </form>
                )}
                {output && <p className="output">{output}</p>}
                <h3>History</h3>
                {data.credits.history.map((e) => (
                  <p key={e.event_key}>
                    {e.event_key} · {e.delta}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
