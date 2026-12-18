import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { readFile, unlink } from 'node:fs/promises'

const base = process.argv[2] || 'http://127.0.0.1:3000'
const endpoint = base + '/api/market'
const name = 'test_' + randomBytes(6).toString('hex')
const password = randomBytes(18).toString('hex') + 'A!z1'
assert.equal(
  new URL(base).hostname,
  '127.0.0.1',
  'Only use a disposable local store',
)
async function register(call, username, type) {
  const fields = {
    name: username,
    action: 'signup',
    displayName: 'QA name',
    accountType: type,
    email: username + '@example.test',
    password,
    confirmPassword: password,
    accepted: true,
    professionalRoleIds: type === 'buyer' ? [] : [6, 20, 23],
  }
  const { user } = await call(fields)
  assert(!user.emailVerifiedAt && !user.canSell)
  await call(form(), 403)
  await call(
    { ...fields, email: fields.email.toUpperCase(), name: username + 'x' },
    409,
  )
  const path = '.waris-dev/mail/' + user.id
  const code = await readFile(path, 'utf8')
  await unlink(path)
  await call({ action: 'verify-email', code: '00000000' }, 422)
  const res = await call({ action: 'verify-email', code })
  await call({ action: 'verify-email', code }, 422)
  assert.ok(res.user.emailVerifiedAt)
  if (type === 'buyer') {
    await call(form(), 403)
    await call({ action: 'propose' }, 403)
    await call({ action: 'profile' }, 403)
    await call({ action: 'review' }, 403)
  } else {
    assert.equal(res.user.canSell, true)
    assert.deepEqual(res.user.professionalRoleIds, [6, 20, 23])
    const changed = await call({
      ...fields,
      action: 'identity',
      professionalRoleIds: [6, 35],
      otherRole: 'Cloud Architect',
    })
    assert.deepEqual(changed.user.professionalRoleIds, [6, 35])
    await call({ ...fields, action: 'identity', admin: true }, 403)
    const pub = await call(null, 200, '?seller=' + username)
    assert.deepEqual(pub.seller.roles, ['React Developer', 'Cloud Architect'])
    assert(!JSON.stringify(pub).includes(user.email))
  }
  return res.user
}

const client = (initial = '') => {
  let cookie = initial
  return async (data, status = 200, query = '') => {
    const form = data instanceof FormData
    const r = await fetch(endpoint + query, {
      method: data ? 'POST' : 'GET',
      headers: {
        cookie,
        Origin: base,
        'X-Waris': '1',
        ...(form ? {} : { 'Content-Type': 'application/json' }),
      },
      body: form ? data : data ? JSON.stringify(data) : undefined,
    })
    if (r.status !== status)
      throw Error(
        (data?.action || query || 'upload') +
          ' expected ' +
          status +
          ' got ' +
          r.status +
          ' ' +
          (await r.text()).slice(0, 180),
      )
    if (r.headers.has('set-cookie'))
      cookie = r.headers.get('set-cookie').split(';')[0]
    if (
      (query.startsWith('?file=') || query.startsWith('?media=')) &&
      status === 200
    )
      return Buffer.from(await r.arrayBuffer())
    return await r.json()
  }
}

const a = client()
const b = client()
const anon = client()

const data = Buffer.from(
  'UEsDBBQAAAAAAHMXkl0i7NMcCQAAAAkAAAALAAAAZXhhbXBsZS50eHRUZXN0IG9ubHlQSwECFAMUAAAAAABzF5JdIuzTHAkAAAAJAAAACwAAAAAAAAAAAAAAgAEAAAAAZXhhbXBsZS50eHRQSwUGAAAAAAEAAQA5AAAAMgAAAAAA',
  'base64',
)
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
)

function form(valid = true, shotsCount = 3) {
  const f = new FormData()
  for (const [k, v] of Object.entries({
    title: 'QA spreadsheet utility',
    category: 'Software',
    subcategory: 'Utilities & Calculators',
    bank: 'Test Bank',
    holder: 'Test Seller',
    account: '123456789',
    price: '499',
    license: 'Commercial (single project)',
    techStack: 'HTML, JavaScript',
    problemSolved:
      'Helps solo freelancers calculate accurate project quotes offline.',
    installNotes: 'Unzip and open quote.html in any modern browser.',
    liveDemoUrl: 'https://digital-products-website-teal.vercel.app',
    description:
      'Test listing for a private upload and screenshot gallery check. Remove after testing.',
    rights: 'on',
  }))
    f.set(k, v)
  f.set('file', new Blob([valid ? data : 'oops']), 'demo.zip')
  f.set('cover', new Blob([png], { type: 'image/png' }), 'cover.png')
  for (let i = 0; i < shotsCount; i++) {
    f.append(
      'screenshots',
      new Blob([png], { type: 'image/png' }),
      `screen${i + 1}.png`,
    )
    f.append('captions', `UI Screen ${i + 1}`)
  }
  return f
}

assert.equal((await anon()).ready, true)
await anon(form(), 401)
let user, second, id, brId

try {
  user = await register(a, name, 'both')
  assert(!user.admin)
  assert.equal((await a()).user.name, name)
  await a({
    action: 'profile',
    headline: 'QA creator studio',
    skills: 'PHP, Next.js',
    bio: 'Automated marketplace test profile',
  })
  console.log('PASS sign-up, seller profile and anonymous upload gate')

  await a(form(false, 3), 422)
  await a(form(true, 1), 422)

  const p = (await a(form(true, 3))).products[0]
  id = p.id
  await a(form(true, 3), 409)
  assert.equal(p.status, 'Pending')
  assert.equal(p.screenshots.length, 3)
  assert.deepEqual(await a(null, 200, '?file=' + id), data)
  const coverId = p.coverUrl.split('=')[1]
  assert.deepEqual(await a(null, 200, '?media=' + coverId), png)
  await anon(null, 403, '?media=' + coverId)
  assert(!(await anon(null, 200, '?catalog=1')).items.some((x) => x.id === id))
  await a(
    { action: 'review', id, status: 'Approved', note: 'Self approval' },
    403,
  )
  await a({
    action: 'update',
    id,
    title: 'QA spreadsheet utility v2',
    price: 599,
    version: '1.1.0',
  })
  console.log(
    'PASS ZIP + cover + 3 screenshots validation, edit/resubmit, media gating and admin gate',
  )

  await a({ action: 'logout' })
  assert.equal((await a()).user, null)
  const signed = await a({ action: 'login', name: user.email, password })
  assert.deepEqual(signed.user.professionalRoleIds, [6, 35])
  assert.equal(signed.user.otherRole, 'Cloud Architect')
  await anon({ action: 'forgot-password', email: user.email })
  const recoveryPath = '.waris-dev/mail/' + user.id + '.reset'
  const recoveryCode = await readFile(recoveryPath, 'utf8')
  await unlink(recoveryPath)
  const reset = { action: 'reset-password', email: user.email, code: recoveryCode, password: password + '2', confirmPassword: password + '2' }
  await anon({ ...reset, code: 'bad-code' }, 422)
  await anon(reset)
  await anon(reset, 422)
  assert.equal((await a()).user, null)
  await a({ action: 'login', name: user.email, password }, 401)
  await a({ action: 'login', name: user.email, password: reset.password })
  console.log('PASS password recovery, expired code and session invalidation')

  if (base.startsWith('http://127.0.0.1') && process.env.LOCAL_TEST_ADMIN) {
    const admin = client('waris=' + process.env.LOCAL_TEST_ADMIN)
    second = await register(b, name + 'b', 'buyer')
    await b(null, 403, '?file=' + id)
    await admin({
      action: 'review',
      id,
      status: 'Approved',
      note: 'Passed screenshot and archive check',
    })
    assert((await anon(null, 200, '?catalog=1')).items.some((x) => x.id === id))
    assert.deepEqual(await anon(null, 200, '?media=' + coverId), png)
    const detail = await anon(null, 200, '?product=' + id)
    assert.equal(detail.product.screenshots.length, 3)
    const storefront = await anon(null, 200, '?seller=' + name)
    assert.equal(storefront.products.length, 1)

    const req = (
      await b({ action: 'request', id, body: 'Does this work offline?' })
    ).requests[0]
    await a({ action: 'respond', id: req.id, answer: 'Works offline.' })
    assert.equal((await b()).requests[0].answer, 'Works offline.')
    await b({ action: 'close', id: req.id })

    const brState = await b({
      action: 'buyer-request',
      title: 'Need offline PHP invoice app',
      category: 'Software',
      budget: 5000,
      timeline: '5 days',
      details:
        'Looking for a simple invoice calculator with clean UI screenshots.',
    })
    brId = brState.buyerRequests[0].id
    await a({
      action: 'propose',
      id: brId,
      price: 4500,
      deliveryDays: 3,
      productId: id,
      message:
        'My approved utility matches your requirements and works offline.',
    })
    const publicRequest = (await anon(null, 200, '?requests=1')).items.find((item) => item.id === brId)
    assert.equal(publicRequest.proposalCount, 1)
    assert.deepEqual(publicRequest.proposals, [])
    const buyerRequest = (await b(null, 200, '?requests=1')).items.find((item) => item.id === brId)
    await b({ action: 'select-proposal', id: brId, proposalId: buyerRequest.proposals[0].id })
    assert.equal((await b(null, 200, '?requests=1')).items.find((item) => item.id === brId).status, 'Closed')
    await b({ action: 'close-buyer-request', id: brId, remove: true })
    brId = null

    await anon({
      action: 'report',
      id,
      reason: 'Copyright infringement',
      details: 'Automated test report verifying admin report moderation.',
    })
    const adminWs = await admin()
    const rep = adminWs.reports.find((r) => r.productId === id)
    assert(rep)
    await admin({
      action: 'resolve-report',
      id: rep.id,
      status: 'Resolved',
      rejectProduct: true,
      note: 'Withdraw test listing after report check',
    })
    console.log(
      'PASS owner isolation, public gallery, storefronts, requests, proposals and report moderation',
    )
  }
  console.log('PASS logout and login')
} finally {
  if (brId && second)
    await b({ action: 'close-buyer-request', id: brId, remove: true }).catch(
      () => {},
    )
  if (second) await b({ action: 'delete-account' })
  if (id) await a({ action: 'withdraw', id })
  if (user) await a({ action: 'delete-account' })
}
console.log('PASS test account cleanup')
