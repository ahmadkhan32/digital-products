import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'

const base = process.argv[2] || 'http://127.0.0.1:3000'
const endpoint = base + '/api/market'
const name = 'test_' + randomBytes(6).toString('hex')
const password = randomBytes(18).toString('hex') + 'Aa!3'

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

assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/)
const root = client('waris=' + process.env.LOCAL_TEST_ADMIN)
async function link(email) {
  const filename = createHash('sha256').update(email).digest('hex')
  const mail = JSON.parse(
    await readFile('.waris-dev/outbox/' + filename + '.json', 'utf8'),
  )
  return mail.text.match(/=([0-9a-f]{64})/)[1]
}
async function create(client, handle, sell) {
  const email = handle + '@example.com'
  const body = {
    action: 'signup',
    accountType: sell ? 'both' : 'buyer',
    terms: 'yes',
    name: handle,
    email: email.toUpperCase(),
    displayName: 'QA creator',
    password,
    confirmPassword: password,
    ...(sell
      ? {
          entity: 'company',
          organization: 'Test Works',
          emailType: 'personal',
          professionalRoleIds: ['6', '11', '20'],
          sellerPolicy: 'yes',
        }
      : {}),
  }
  const res = await client(body)
  assert(!res.user && !res.token && res.message)
  if (sell) {
    await client({ action: 'login', name: handle, password }, 403)
    await client({ ...body, name: 'x' + handle, email }, 409)
  }
  const token = await link(email)
  await client({ action: 'verify', token, password })
  await client({ action: 'verify', token, password }, 400)
  const { user } = await client({ action: 'login', name: email, password })
  assert.equal(user.canSell, false)
  await client(form(), 403)
  await client(
    {
      action: 'assign-staff',
      id: user.id,
      value: 'moderator',
      reason: 'sample',
    },
    403,
  )
  await client(
    {
      action: 'identity',
      ...user.identity,
      professionalRoleIds: ['6'],
      admin: true,
    },
    403,
  )
  if (sell) {
    assert.deepEqual(user.professionalRoleIds, ['6', '11', '20'])
    const identity = { action: 'identity', ...user.identity }
    for (const x of [
      { professionalRoleIds: [] },
      { professionalRoleIds: ['35'] },
      { professionalRoleIds: ['6', '6'] },
      { professionalRoleIds: ['admin'] },
      { professionalRoleIds: ['6'], organization: '' },
      { professionalRoleIds: ['6'], accountType: 'buyer' },
    ]) {
      await client({ ...identity, ...x }, x.accountType ? 403 : 422)
    }
    const edit = await client({
      ...identity,
      professionalRoleIds: ['11', '35'],
      otherRole: 'UX researcher',
    })
    assert.deepEqual(edit.user.professionalRoleIds, ['11', '35'])
    await root({
      action: 'seller-decision',
      id: user.id,
      value: 'approved',
      reason: 'Approved QA seller',
    })
    assert((await client()).user.canSell)
  } else {
    await root({
      action: 'assign-staff',
      id: user.id,
      value: 'moderator',
      reason: 'QA approval',
    })
    assert((await client()).user.moderator)
    assert(!(await client()).people)
    await root({
      action: 'assign-staff',
      id: user.id,
      value: '',
      reason: 'End QA access',
    })
    assert(!(await client()).user.moderator)
    await client({ action: 'forgot', email })
    const reset = await link(email)
    const next = password + '!'
    await client({
      action: 'reset',
      token: reset,
      password: next,
      confirmPassword: next,
    })
    assert.equal((await client()).user, null)
    await client({ action: 'login', name: email, password: next })
    const apply = {
      action: 'apply-seller',
      displayName: 'QA creator',
      sellerPolicy: 'yes',
      professionalRoleIds: ['6'],
    }
    await client({ ...apply, professionalRoleIds: [] }, 422)
    const joined = await client(apply)
    assert.equal(joined.user.id, user.id)
    assert.equal(joined.user.accountType, 'both')
    assert.equal(joined.user.sellerStatus, 'pending')
    assert.equal(joined.user.canSell, false)
    console.log(
      'PASS existing buyer requests seller review under the same account',
    )
  }
  console.log(
    'PASS ' +
      (sell
        ? 'company, multi-role, edits, review and escalation denials'
        : 'buyer, unclassified email, staff change, reset and session revocation'),
  )
  return user
}
assert.equal((await anon()).ready, true)
await anon(form(), 401)
let user, second, id, brId

try {
  await a({ action: 'signup', name, password, confirmPassword: 'bad' }, 422)
  await a(
    {
      action: 'signup',
      name,
      password,
      confirmPassword: password,
      displayName: 'Test',
      email: name + '@example.org',
      accountType: 'admin',
      terms: 'yes',
    },
    422,
  )
  user = await create(a, name, true)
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
  await a({ action: 'login', name, password })

  if (base.startsWith('http://127.0.0.1') && process.env.LOCAL_TEST_ADMIN) {
    const admin = client('waris=' + process.env.LOCAL_TEST_ADMIN)
    second = await create(b, name + 'b', false)
    await b(
      { action: 'checkout', id, method: 'bank', plan: 'Project ZIP' },
      403,
    )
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
    await b(
      { action: 'checkout', id, method: 'bank', plan: 'Project ZIP' },
      403,
    )
    await root({
      action: 'change-status',
      id: user.id,
      value: 'suspended',
      reason: 'Testing access',
    })
    assert.equal((await a()).user, null)
    await anon(null, 404, '?product=' + id)
    await root({
      action: 'change-status',
      id: user.id,
      value: 'active',
      reason: 'Testing reinstatement',
    })
    await a({ action: 'login', name, password })
    const storefront = await anon(null, 200, '?seller=' + name)
    assert.equal(storefront.products.length, 1)
    assert.deepEqual(storefront.seller.professionalRoles, [
      'WordPress Developer',
      'UX researcher',
    ])
    assert(!JSON.stringify(storefront).includes('@example.com'))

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
    assert.equal(
      (await anon(null, 200, '?requests=1')).items[0].proposals.length,
      1,
    )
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
