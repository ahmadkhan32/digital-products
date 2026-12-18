// Never take an account, merchant ID, amount or callback origin from a browser.
import { check, hash } from './storage.js'
const isLive = () =>
  process.env.PAYMENT_MODE === 'live' && process.env.VERCEL_ENV === 'production'
const paypalRoot = () =>
  isLive() ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com'
function credentials(seller, provider) {
  if (process.env.VERCEL_ENV === 'production' && !isLive()) return null
  if (!seller || !['live', 'test'].includes(process.env.PAYMENT_MODE))
    return null
  if (process.env.PAYMENT_MODE === 'live' && !isLive()) return null
  if (provider === 'stripe') {
    const key = process.env.STRIPE_SECRET_KEY
    if (!key?.startsWith(isLive() ? 'sk_live_' : 'sk_test_')) return null
    let accounts
    try {
      accounts = JSON.parse(process.env.STRIPE_CONNECT_ACCOUNTS || '{}')
    } catch {
      return null
    }
    const account = accounts?.[seller]
    if (
      !account ||
      Object.values(accounts).filter((x) => x === account).length !== 1 ||
      !/^acct_[a-zA-Z0-9]+$/.test(account)
    )
      return null
    return {
      key,
      account,
      tag: hash([seller, account || hash(key), isLive()].join('/')),
    }
  }
  if (provider === 'paypal') {
    let merchant
    try {
      const accounts = JSON.parse(
        process.env.PAYPAL_CONNECTED_MERCHANTS || '{}',
      )
      merchant = accounts?.[seller]
      if (
        !merchant ||
        Object.values(accounts).filter((x) => x === merchant).length !== 1
      )
        return null
    } catch {
      return null
    }
    if (
      !/^[A-Z0-9]{13}$/.test(merchant || '') ||
      !process.env.PAYPAL_PARTNER_ATTRIBUTION_ID
    )
      return null
    const id = process.env.PAYPAL_CLIENT_ID,
      secret = process.env.PAYPAL_CLIENT_SECRET
    if (id && secret)
      return {
        id,
        secret,
        merchant,
        tag: hash([seller, merchant, id, isLive()].join('/')),
      }
  }
  return null
}
export function available(seller) {
  return {
    stripe: !!credentials(seller, 'stripe'),
    paypal: !!credentials(seller, 'paypal'),
    sandbox: !isLive(),
  }
}
export function binding(seller, provider) {
  const info = credentials(seller, provider)
  check(info, 409, 'The seller has not connected this payment method.')
  return info.tag
}
async function request(url, headers, body) {
  const r = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers,
    body,
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(12000),
  })
  const data = await r.json().catch(() => null)
  check(
    r.ok && data,
    502,
    'The provider could not complete this request. Check your order before retrying.',
  )
  return data
}
async function paypal(c) {
  const token = await request(
    paypalRoot() + '/v1/oauth2/token',
    {
      Authorization:
        'Basic ' + Buffer.from(c.id + ':' + c.secret).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    'grant_type=client_credentials',
  )
  check(token.access_token, 502, 'PayPal authentication failed.')
  const part = (x) => Buffer.from(JSON.stringify(x)).toString('base64url')
  const assertion =
    part({ alg: 'none' }) +
    '.' +
    part({ iss: c.id, payer_id: c.merchant }) +
    '.'
  return {
    'PayPal-Auth-Assertion': assertion,
    'PayPal-Partner-Attribution-Id': process.env.PAYPAL_PARTNER_ATTRIBUTION_ID,
    Authorization: 'Bearer ' + token.access_token,
    'Content-Type': 'application/json',
    Prefer: 'return=representation',
  }
}
function stripeHeaders(c) {
  return {
    Authorization: 'Bearer ' + c.key,
    ...(c.account ? { 'Stripe-Account': c.account } : {}),
  }
}
function safeURL(url, provider) {
  let parsed
  try {
    parsed = new URL(url)
  } catch {}
  check(
    parsed &&
      parsed.protocol === 'https:' &&
      !parsed.username &&
      !parsed.password &&
      !parsed.port &&
      (provider === 'stripe'
        ? parsed.hostname === 'checkout.stripe.com'
        : parsed.hostname ===
          (isLive() ? 'www.paypal.com' : 'www.sandbox.paypal.com')),
    502,
    'Provider did not return a checkout URL.',
  )
  return parsed.href
}
function validateBinding(o) {
  const c = credentials(o.seller, o.method)
  check(
    c && o.binding === c.tag && o.currency === 'USD',
    409,
    'Merchant configuration changed. Contact support.',
  )
  return c
}
export async function startPayment(o, site) {
  const c = validateBinding(o)
  if (o.remoteId) return safeURL(o.redirect, o.method)
  const success = site + '/orders?verify=' + o.id + '#' + o.id
  const cancel = site + '/orders#' + o.id
  let url, remoteId
  if (o.method === 'stripe') {
    const body = new URLSearchParams({
      mode: 'payment',
      success_url: success,
      cancel_url: cancel,
      client_reference_id: o.id,
      'metadata[order]': o.id,
      'line_items[0][quantity]': '1',
      'line_items[0][price_data][currency]': 'usd',
      'line_items[0][price_data][product_data][name]': o.title,
      'line_items[0][price_data][unit_amount]': String(o.price * 100),
    })
    const d = await request(
      'https://api.stripe.com/v1/checkout/sessions',
      {
        ...stripeHeaders(c),
        'Idempotency-Key': 'checkout-' + o.id,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body,
    )
    url = d.url
    remoteId = d.id
  } else {
    const d = await request(
      paypalRoot() + '/v2/checkout/orders',
      { ...(await paypal(c)), 'PayPal-Request-Id': o.id },
      JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [
          {
            payee: { merchant_id: c.merchant },
            reference_id: o.id,
            custom_id: o.id,
            amount: { currency_code: 'USD', value: o.price.toFixed(2) },
          },
        ],
        payment_source: {
          paypal: {
            experience_context: {
              shipping_preference: 'NO_SHIPPING',
              user_action: 'PAY_NOW',
              return_url: success,
              cancel_url: cancel,
            },
          },
        },
      }),
    )
    remoteId = d.id
    url = d.links?.find((l) =>
      ['payer-action', 'approve'].includes(l.rel),
    )?.href
  }
  check(
    /^[A-Za-z0-9_-]{5,240}$/.test(remoteId || ''),
    502,
    'Missing provider reference.',
  )
  o.redirect = safeURL(url, o.method)
  o.remoteId = remoteId
  return o.redirect
}
const amountOK = (amt, o) =>
  amt?.currency_code === 'USD' && amt.value === o.price.toFixed(2)
export async function verifyPayment(o) {
  const c = validateBinding(o)
  check(o.remoteId, 409, 'Start checkout before checking payment.')
  const id = encodeURIComponent(o.remoteId)
  if (o.method === 'stripe') {
    const d = await request(
      'https://api.stripe.com/v1/checkout/sessions/' + id,
      stripeHeaders(c),
    )
    check(
      d.id === o.remoteId &&
        d.client_reference_id === o.id &&
        d.metadata?.order === o.id &&
        d.livemode === isLive() &&
        d.mode === 'payment' &&
        d.status === 'complete' &&
        d.payment_status === 'paid' &&
        d.currency === 'usd' &&
        d.amount_total === o.price * 100 &&
        d.payment_intent,
      409,
      'Stripe has not confirmed a matching paid checkout.',
    )
    return d.payment_intent
  }
  const headers = await paypal(c),
    url = paypalRoot() + '/v2/checkout/orders/' + id
  const checkOrder = (d) =>
    check(
      d.id === o.remoteId &&
        d.intent === 'CAPTURE' &&
        d.purchase_units?.length === 1 &&
        d.purchase_units[0].payee?.merchant_id === c.merchant &&
        d.purchase_units[0].reference_id === o.id &&
        d.purchase_units[0].custom_id === o.id &&
        amountOK(d.purchase_units[0].amount, o),
      409,
      'PayPal order details do not match.',
    )
  let d = await request(url, headers)
  checkOrder(d)
  if (d.status === 'APPROVED') {
    await request(
      url + '/capture',
      { ...headers, 'PayPal-Request-Id': 'capture-' + o.id },
      '{}',
    )
    d = await request(url, headers)
    checkOrder(d)
  }
  const captures = d.purchase_units[0].payments?.captures
  check(
    d.status === 'COMPLETED' &&
      captures?.length === 1 &&
      captures[0].id &&
      captures[0].status === 'COMPLETED' &&
      amountOK(captures[0].amount, o),
    409,
    'PayPal has not confirmed a matching completed payment.',
  )
  return captures[0].id
}
export async function processOnline(db, user, input, origin) {
  const o = db.orders.find((x) => x.id === input.id && x.buyer === user.id)
  check(o?.binding, 403, 'Only the buyer can access this checkout.')
  if (o.status === 'Paid') return null
  check(o.status === 'Awaiting payment', 409, 'This order is not open.')
  if (input.action === 'start-payment') return startPayment(o, origin)
  check(input.action === 'verify-payment', 400, 'Choose a payment action.')
  const reference = await verifyPayment(o)
  check(
    !db.orders.some((x) => x !== o && x.providerReference === reference),
    409,
    'Payment already applied.',
  )
  o.reference = o.providerReference = reference
  o.status = 'Paid'
  o.confirmed = Date.now()
  delete o.redirect
  return null
}
