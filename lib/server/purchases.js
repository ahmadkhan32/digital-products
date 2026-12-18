import { binding, available } from './gateways.mjs'
import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import { check, fileKey, hash, read, remove, upload } from './storage.js'
import { parseImage, textField } from './market-helpers.js'

export function validateDemo(url) {
  let link
  try {
    link = new URL(url)
  } catch {}
  check(
    link?.protocol === 'https:' &&
      !link.username &&
      !link.password &&
      !/\.(zip|rar|7z)(\/|$)/i.test(link.pathname),
    422,
    'Provide an HTTPS demo page without a project download.',
  )
}
export function setup(form, product, seller) {
  validateDemo(product.liveDemoUrl)
  const val = (key) => String(form.get(key) || '').trim()
  const account = val('account').replace(/\s/g, '').toUpperCase()
  const bank =
    account || val('bank') || val('holder')
      ? {
          account,
          bank: textField(val('bank'), 2, 80, 'bank'),
          holder: textField(val('holder'), 2, 100, 'account title'),
        }
      : null
  check(
    !bank || /^[A-Z0-9]{6,34}$/.test(account),
    422,
    'Check the account number or IBAN.',
  )
  const gateway = val('gateway')
  check(
    !gateway ||
      /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9_-]{6,180}$/.test(gateway),
    422,
    'Use a Stripe Payment Link for this exact price or select bank transfer only.',
  )
  const currency = val('currency') || 'PKR'
  check(['PKR', 'USD'].includes(currency), 422, 'Choose the listing currency.')
  const paypalLink = val('paypalLink')
  check(
    !paypalLink ||
      (currency === 'USD' &&
        /^https:\/\/www\.paypal\.com\/ncp\/payment\/[A-Z0-9]{8,30}$/.test(
          paypalLink,
        )),
    422,
    'Enter a PayPal hosted payment link for a USD listing.',
  )
  check(
    !(process.env.VERCEL_ENV === 'production' && gateway.includes('/test_')),
    422,
    'Use a live Stripe link.',
  )
  const methods = available(seller)
  const stripe = val('stripe') === 'on' && currency === 'USD' && methods.stripe
  const paypal = val('paypal') === 'on' && currency === 'USD' && methods.paypal
  const number = val('productWhatsapp')
    .replace(/^[+]/, '')
    .replace(/[ ()-]/g, '')
  check(
    !number ||
      (/^[1-9][0-9]{7,14}$/.test(number) && val('publishContact') === 'on'),
    422,
    'Confirm permission to share a valid international WhatsApp number.',
  )
  check(
    bank || gateway || paypalLink || stripe || paypal,
    422,
    'Provide a bank account or enable a payment method.',
  )
  const plus = Number(val('plus'))
  check(
    !val('plus') ||
      (bank &&
        Number.isInteger(plus) &&
        plus > product.price &&
        plus <= 500000),
    422,
    'The setup plan needs a bank account and a higher total price, up to PKR 500,000.',
  )
  check(
    Number.isInteger(product.price) && product.price > 0,
    422,
    'Enter a positive price.',
  )
  return { bank, gateway, plus, paypalLink, stripe, paypal, currency, number }
}
export function ordersFor(db, u) {
  return db.orders
    .filter((o) => o.buyer === u.id || o.seller === u.id)
    .map((o) => {
      const {
        id,
        product,
        title,
        plan,
        price,
        method,
        created,
        status,
        reference,
        name,
        email,
        note,
        license,
      } = o
      const selling = o.seller === u.id
      return {
        currency: o.currency || 'PKR',
        online: !!o.binding,
        started: !!o.remoteId,
        sandbox: o.sandbox,
        id,
        product,
        title,
        plan,
        price,
        method,
        created,
        status,
        reference,
        name,
        email,
        note,
        license,
        selling,
        partner: db.users.find((x) => x.id === (selling ? o.buyer : o.seller))
          ?.name,
        payment:
          !o.binding &&
          !selling &&
          ['Awaiting payment', 'Correction requested'].includes(status)
            ? o.payment
            : undefined,
      }
    })
}
export function orderAction(db, u, input) {
  const { action, id, method, plan } = input
  if (action === 'checkout') {
    const p = db.products.find(
      (x) => x.id === id && x.status === 'Approved' && x.ext === 'zip',
    )
    check(
      p?.payments && p.price > 0 && p.owner !== u.id,
      403,
      'This listing is unavailable for checkout.',
    )
    check(
      plan === 'Project ZIP' ||
        (plan === 'ZIP + setup' &&
          p.payments.plus > p.price &&
          method === 'bank'),
      422,
      'Select a valid plan.',
    )
    const name = textField(input.customerName, 2, 80, 'customer name')
    const email = textField(input.email, 5, 150, 'contact email')
    check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 422, 'Enter a valid email.')
    const online = ['stripe', 'paypal'].includes(method)
    check(
      ['bank', 'gateway', 'paypalLink', 'stripe', 'paypal'].includes(method) &&
        p.payments[method],
      422,
      'Select an available payment method.',
    )
    check(
      !db.orders.some((o) => o.buyer === u.id && o.product === p.id),
      409,
      'You already have an order for this project. Open My orders.',
    )
    check(
      db.orders.length < 2000 &&
        db.orders.filter((o) => o.buyer === u.id && o.status !== 'Paid')
          .length < 10,
      409,
      'Resolve an open order before starting another.',
    )
    db.orders.unshift({
      id: randomUUID(),
      product: id,
      sha: p.sha,
      seller: p.owner,
      buyer: u.id,
      title: p.title,
      name,
      email,
      currency: p.payments.currency || 'PKR',
      binding: online ? binding(p.owner, method) : undefined,
      sandbox: online && available(p.owner).sandbox,
      license: p.license,
      plan,
      price: plan === 'Project ZIP' ? p.price : p.payments.plus,
      method,
      payment: p.payments[method],
      created: Date.now(),
      status: 'Awaiting payment',
    })
    return
  }
  const o = db.orders.find((x) => x.id === id)
  if (action === 'cancel-order') {
    check(
      o && o.buyer === u.id && !o.remoteId && o.status === 'Awaiting payment',
      403,
      'Only an order without a receipt can be cancelled.',
    )
    db.orders = db.orders.filter((x) => x !== o)
    return
  }
  check(
    o &&
      !o.binding &&
      o.seller === u.id &&
      o.status === 'Under review' &&
      o.proof,
    403,
    'Only the seller may review a submitted payment.',
  )
  if (action === 'confirm-payment') {
    check(
      input.settled === true,
      422,
      'Confirm the full amount in your own account first.',
    )
    o.status = 'Paid'
    o.confirmed = Date.now()
    o.note = ''
  } else {
    check(action === 'correct-payment', 400, 'Unknown decision.')
    o.status = 'Correction requested'
    o.note = textField(input.note, 5, 200, 'reason for correction')
  }
  const old = o.proof
  delete o.proof
  delete o.proofHash
  if (o.status === 'Paid') delete o.payment
  return old
}
export async function proof(db, save, u, form) {
  const o = db.orders.find((x) => x.id === form.get('id'))
  check(
    o &&
      !o.binding &&
      o.buyer === u.id &&
      ['Awaiting payment', 'Correction requested'].includes(o.status),
    403,
    'Order unavailable for upload.',
  )
  const name = textField(form.get('name'), 2, 80, 'payer name')
  const email = textField(form.get('email'), 5, 150, 'contact email')
  check(
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    422,
    'Enter a valid email address.',
  )
  const reference = textField(
    form.get('reference'),
    4,
    80,
    'transaction reference',
  )
    .trim()
    .toUpperCase()
  check(
    !db.orders.some(
      (x) =>
        x !== o &&
        x.seller === o.seller &&
        x.reference === reference &&
        ['Paid', 'Under review'].includes(x.status),
    ),
    409,
    'Reference already submitted to this seller.',
  )
  const { bytes } = await parseImage(
    form.get('receipt'),
    'receipt',
    2 * 1024 ** 2,
  )
  const clean = await sharp(bytes, { limitInputPixels: 16000000 })
    .rotate()
    .resize({
      width: 2000,
      height: 2000,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .jpeg({ quality: 90 })
    .toBuffer()
    .catch(() => null)
  check(clean, 422, 'Upload a readable image of at most 16 megapixels.')
  const key = 'receipt-' + randomUUID()
  await upload(key, clean)
  Object.assign(o, {
    status: 'Under review',
    name,
    email,
    reference,
    proof: key,
    proofHash: hash(clean),
    note: '',
    submitted: Date.now(),
  })
  try {
    await save()
  } catch (e) {
    if (e.status === 409) await remove(key).catch(() => {})
    throw e
  }
}
export async function privateFile(params, db, u, headers) {
  const image = params.has('receipt')
  const o = db.orders.find(
    (x) => x.id === params.get(image ? 'receipt' : 'download'),
  )
  check(
    o &&
      (image
        ? o.seller === u.id && o.status === 'Under review' && o.proof
        : o.buyer === u.id && o.status === 'Paid'),
    403,
    'File access denied.',
  )
  const file = await read(fileKey(image ? o.proof : o.product))
  check(
    file && hash(file.data) === (image ? o.proofHash : o.sha),
    404,
    'File unavailable.',
  )
  return new Response(file.data, {
    headers: {
      ...headers,
      'Content-Type': image ? 'image/jpeg' : 'application/zip',
      'Content-Disposition': image
        ? 'inline; filename="receipt.jpg"'
        : 'attachment; filename="project-' + o.id + '.zip"',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  })
}
