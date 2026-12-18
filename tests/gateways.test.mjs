import test from 'node:test'
import assert from 'node:assert/strict'
import { available, processOnline } from '../lib/server/gateways.mjs'
import { setup, orderAction, ordersFor } from '../lib/server/purchases.js'
const merchant = 'MERCHANT01234'
const sid = 'seller1'
const product = {
  id: 'product',
  status: 'Approved',
  price: 25,
  ext: 'zip',
  sha: 'release',
  owner: sid,
  liveDemoUrl: 'https://example.org/demo',
  title: 'Script',
  license: 'Personal use',
}
const fields = {
  action: 'checkout',
  id: 'product',
  plan: 'Project ZIP',
  customerName: 'Test',
  email: 'test@example.org',
  price: 1,
}
const buyer = { id: 'buyer' },
  site = 'https://example.org'
function setupMock() {
  Object.assign(process.env, {
    VERCEL_ENV: 'preview',
    STRIPE_SECRET_KEY: 'sk_test_mock',
    PAYMENT_MODE: 'test',
    STRIPE_CONNECT_ACCOUNTS: JSON.stringify({ seller1: 'acct_example' }),
    PAYPAL_CLIENT_ID: 'mock',
    PAYPAL_CLIENT_SECRET: 'mock',
    PAYPAL_CONNECTED_MERCHANTS: JSON.stringify({ seller1: merchant }),
    PAYPAL_PARTNER_ATTRIBUTION_ID: 'mock',
  })
}
function fixture(method) {
  setupMock()
  const f = new FormData()
  f.set('currency', 'USD')
  f.set(method, 'on')
  const payments = setup(f, product, sid)
  const db = {
    orders: [],
    products: [{ ...product, payments }],
    users: [buyer],
  }
  orderAction(db, buyer, { ...fields, method })
  const o = db.orders[0]
  assert.equal(o.price, 25)
  assert(!JSON.stringify(ordersFor(db, buyer)).includes('acct_'))
  return {
    db,
    o,
    start: { action: 'start-payment', id: o.id },
    verify: { action: 'verify-payment', id: o.id },
  }
}
test('Only seller-specific bindings work. No production checkout on test credentials.', () => {
  setupMock()
  assert(available(sid).stripe && available(sid).paypal)
  assert(!available('other').stripe && !available('other').paypal)
  process.env.VERCEL_ENV = 'production'
  assert(!available(sid).stripe && !available(sid).paypal)
})
test('Stripe direct charge for correct seller, buyer, reference, amount and currency. Replay is safe.', async (t) => {
  const { db, o, start, verify } = fixture('stripe')
  const reply = {
    id: 'cs_test_xyz',
    mode: 'payment',
    livemode: false,
    metadata: { order: o.id },
    client_reference_id: o.id,
    status: 'complete',
    payment_status: 'paid',
    currency: 'usd',
    amount_total: 2500,
    payment_intent: 'pi_mock',
  }
  let patch = {}
  const f = t.mock.method(global, 'fetch', async (url, opts) => {
    assert.equal(opts.headers['Stripe-Account'], 'acct_example')
    if (opts.method === 'POST') {
      assert.equal(
        opts.body.get('line_items[0][price_data][unit_amount]'),
        '2500',
      )
      return Response.json({
        id: reply.id,
        url: 'https://checkout.stripe.com/c/pay/test',
      })
    }
    return Response.json({ ...reply, ...patch })
  })
  await assert.rejects(processOnline(db, { id: 'other' }, start, site))
  assert.match(
    await processOnline(db, buyer, start, site),
    /checkout\.stripe\.com/,
  )
  for (patch of [
    { amount_total: 1 },
    { currency: 'eur' },
    { payment_status: 'unpaid' },
    { client_reference_id: 'wrong' },
    { livemode: true },
  ]) {
    await assert.rejects(processOnline(db, buyer, verify, site))
    assert.equal(o.status, 'Awaiting payment')
  }
  patch = {}
  await processOnline(db, buyer, verify, site)
  assert.equal(o.status, 'Paid')
  const count = f.mock.callCount()
  await processOnline(db, buyer, verify, site)
  assert.equal(f.mock.callCount(), count)
})
test('PayPal checks mapped payee before capture and a completed capture before release', async (t) => {
  const { db, o, start, verify } = fixture('paypal')
  let captured = false,
    owner = 'WRONG',
    final = 'PENDING'
  const amount = { currency_code: 'USD', value: '25.00' }
  t.mock.method(global, 'fetch', async (url, opts) => {
    if (url.endsWith('/token')) return Response.json({ access_token: 'mock' })
    assert.match(url, /api-m\.sandbox\.paypal\.com/)
    assert.equal(
      JSON.parse(
        Buffer.from(
          opts.headers['PayPal-Auth-Assertion'].split('.')[1],
          'base64url',
        ),
      ).payer_id,
      merchant,
    )
    if (url.endsWith('/orders')) {
      assert.equal(
        JSON.parse(opts.body).purchase_units[0].payee.merchant_id,
        merchant,
      )
      return Response.json({
        id: 'TESTORDER',
        links: [
          {
            rel: 'payer-action',
            href: 'https://www.sandbox.paypal.com/checkoutnow?token=TESTORDER',
          },
        ],
      })
    }
    if (url.endsWith('/capture')) {
      captured = true
      return Response.json({})
    }
    return Response.json({
      id: 'TESTORDER',
      intent: 'CAPTURE',
      status: captured ? 'COMPLETED' : 'APPROVED',
      purchase_units: [
        {
          reference_id: o.id,
          custom_id: o.id,
          payee: { merchant_id: owner },
          amount,
          payments: { captures: [{ id: 'paid', status: final, amount }] },
        },
      ],
    })
  })
  await processOnline(db, buyer, start, site)
  await assert.rejects(processOnline(db, buyer, verify, site))
  assert(!captured)
  owner = merchant
  await assert.rejects(processOnline(db, buyer, verify, site))
  assert(captured && o.status !== 'Paid')
  final = 'COMPLETED'
  await processOnline(db, buyer, verify, site)
  assert.equal(o.status, 'Paid')
})
test('An edited payout map blocks a started payment. Links and consent are validated.', async () => {
  const { db, o, start } = fixture('stripe')
  process.env.STRIPE_CONNECT_ACCOUNTS = '{"seller1":"acct_another"}'
  await assert.rejects(processOnline(db, buyer, start, site))
  assert.throws(() =>
    orderAction(db, buyer, {
      ...fields,
      id: o.id,
      action: 'confirm-payment',
      settled: true,
    }),
  )
  const f = new FormData()
  f.set('currency', 'USD')
  f.set('paypalLink', 'https://www.paypal.com.evil.example/abc')
  assert.throws(() => setup(f, product, sid))
  f.set('paypalLink', 'https://www.paypal.com/ncp/payment/SELLERTEST001')
  f.set('productWhatsapp', '12025550199')
  assert.throws(() => setup(f, product, sid))
  f.set('publishContact', 'on')
  assert.equal(setup(f, product, sid).number, '12025550199')
})
