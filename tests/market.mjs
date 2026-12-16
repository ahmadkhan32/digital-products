import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
const base = process.argv[2] || 'http://127.0.0.1:3000'
const endpoint = base + '/api/market'
const name = 'test_' + randomBytes(6).toString('hex'),
  password = randomBytes(18).toString('hex')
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
          (await r.text()).slice(0, 140),
      )
    if (r.headers.has('set-cookie'))
      cookie = r.headers.get('set-cookie').split(';')[0]
    if (query.startsWith('?file=') && status === 200)
      return Buffer.from(await r.arrayBuffer())
    return await r.json()
  }
}
const a = client(),
  b = client(),
  anon = client()
const data = readFileSync(
  new URL('../public/downloads/quote-calculator.zip', import.meta.url),
)
function form(valid = true) {
  const f = new FormData()
  for (const [k, v] of Object.entries({
    title: 'QA spreadsheet utility',
    category: 'Software',
    price: '499',
    description:
      'Test listing for a private upload check. Remove after testing.',
    rights: 'on',
  }))
    f.set(k, v)
  f.set('file', new Blob([valid ? data : 'oops']), 'demo.zip')
  return f
}
assert.equal((await anon()).ready, true)
await anon(form(), 401)
let user, second, id
try {
  user = (await a({ action: 'signup', name, password })).user
  assert(!user.admin)
  assert.equal((await a()).user.name, name)
  console.log('PASS sign-up, private session and anonymous upload gate')
  await a(form(false), 422)
  const p = (await a(form())).products[0]
  id = p.id
  assert.equal(p.status, 'Pending')
  assert.deepEqual(await a(null, 200, '?file=' + id), data)
  assert(!(await anon(null, 200, '?catalog=1')).items.some((p) => p.id === id))
  await a(
    { action: 'review', id, status: 'Approved', note: 'Self approval' },
    403,
  )
  console.log(
    'PASS ZIP upload, retrieval, validation, private listing and admin gate',
  )
  await a({ action: 'logout' })
  assert.equal((await a()).user, null)
  await a({ action: 'login', name, password })
  if (base.startsWith('http://127.0.0.1') && process.env.LOCAL_TEST_ADMIN) {
    const admin = client('waris=' + process.env.LOCAL_TEST_ADMIN)
    second = (await b({ action: 'signup', name: name + 'b', password })).user
    await b(null, 403, '?file=' + id)
    await admin({
      action: 'review',
      id,
      status: 'Approved',
      note: 'Passed test review',
    })
    assert((await anon(null, 200, '?catalog=1')).items.some((p) => p.id === id))
    const req = (
      await b({ action: 'request', id, body: 'Does this work offline?' })
    ).requests[0]
    await a({ action: 'respond', id: req.id, answer: 'Works offline.' })
    assert.equal((await b()).requests[0].answer, 'Works offline.')
    await b({ action: 'close', id: req.id })
    await admin({
      action: 'review',
      id,
      status: 'Rejected',
      note: 'Withdraw test listing',
    })
    console.log(
      'PASS owner isolation, admin approve/reject, buyer enquiry and reply',
    )
  }
  console.log('PASS logout and login')
} finally {
  if (second) await b({ action: 'delete-account' })
  if (id) await a({ action: 'withdraw', id })
  if (user) await a({ action: 'delete-account' })
}
console.log('PASS test account cleanup')
