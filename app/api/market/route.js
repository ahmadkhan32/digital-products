import { NextResponse } from 'next/server'
import { scrypt, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { createRemoteJWKSet, jwtVerify } from 'jose'
import {
  Problem,
  check,
  hash,
  load,
  read,
  storageReady,
  upload,
  remove,
  fileKey,
} from '../../../lib/server/storage'
import { origin } from '../../../lib/meta'
import { plans, services } from '../../../lib/market'
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const local = !process.env.VERCEL && process.env.WARIS_LOCAL === '1'
const site = local
  ? process.env.WARIS_LOCAL_ORIGIN || 'http://127.0.0.1:3000'
  : origin
const google = process.env.GOOGLE_CLIENT_ID || ''
const keys = createRemoteJWKSet(
  new URL('https://www.googleapis.com/oauth2/v3/certs'),
)
const hours = 12,
  cookie = local ? 'waris' : '__Host-waris'
const headers = {
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
}
function reply(data, status = 200) {
  return NextResponse.json(data, { status, headers })
}
function fail(e) {
  if (e instanceof Problem) return reply({ error: e.message }, e.status)
  console.error('Marketplace unavailable', e.name)
  return reply(
    { error: 'The marketplace is temporarily unavailable. Please try again.' },
    503,
  )
}
function session(req, db) {
  const token = req.cookies.get(cookie)?.value
  if (!token || token.length !== 64) return
  const digest = hash(token)
  return db.users.find((u) => u.session === digest && u.expires > Date.now())
}
const admin = (u) => !!u && u.id === process.env.WARIS_ADMIN_ID
function workspace(db, u) {
  const elevated = admin(u)
  return {
    user: { id: u.id, name: u.name, admin: elevated },
    products: db.products
      .filter((p) => elevated || p.owner === u.id)
      .map((p) => ({ ...p, mine: p.owner === u.id })),
    requests: db.requests
      .filter((r) => elevated || r.owner === u.id || r.to === u.id)
      .map((r) => ({ ...r, incoming: r.owner !== u.id })),
  }
}
function start(u, db) {
  const token = randomBytes(32).toString('hex')
  u.session = hash(token)
  u.expires = Date.now() + hours * 3600000
  const response = reply(workspace(db, u))
  response.cookies.set(cookie, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: !local,
    maxAge: hours * 3600,
  })
  return response
}
const limits = new Map()
function throttle(key, max) {
  const now = Date.now()
  if (limits.size > 2000)
    for (const [k, v] of limits) if (v.end < now) limits.delete(k)
  const counter = limits.get(key)
  if (!counter || counter.end < now) {
    limits.set(key, { end: now + 600000, count: 1 })
    return
  }
  check(
    ++counter.count <= max,
    429,
    'Too many attempts. Wait ten minutes and try again.',
  )
}
const derive = (password, salt) =>
  promisify(scrypt)(password, salt, 64, {
    N: 32768,
    r: 8,
    p: 3,
    maxmem: 64 * 1024 ** 2,
  })
async function authenticate(input, db) {
  let u
  if (input.action === 'google') {
    check(
      google && typeof input.credential === 'string',
      503,
      'Google sign-in is awaiting configuration.',
    )
    let sub
    try {
      const { payload } = await jwtVerify(input.credential, keys, {
        issuer: ['accounts.google.com', 'https://accounts.google.com'],
        audience: google,
        algorithms: ['RS256'],
        requiredClaims: ['sub', 'exp', 'iat'],
        maxTokenAge: '10m',
      })
      if (payload.email_verified !== true || !payload.sub) throw new Error()
      sub = payload.sub
    } catch {
      throw new Problem(401, 'Google could not verify this sign-in.')
    }
    u = db.users.find((a) => a.sub === sub)
    if (!u)
      u = {
        id: randomUUID(),
        sub,
        name: 'creator_' + randomBytes(6).toString('hex'),
      }
  } else {
    const name = String(input.name || '')
      .trim()
      .toLowerCase()
    check(
      /^[a-z][a-z0-9_]{3,23}$/.test(name) &&
        !name.startsWith('creator_') &&
        !['admin', 'administrator', 'waris', 'support', 'moderator'].includes(
          name,
        ),
      422,
      'Use 4–24 letters, digits or underscores. Start with a letter and choose a personal handle.',
    )
    check(
      typeof input.password === 'string' &&
        input.password.length >= 12 &&
        input.password.length <= 128,
      422,
      'Use a password of 12–128 characters.',
    )
    throttle('handle:' + name, 10)
    u = db.users.find((a) => a.name === name)
    if (input.action === 'signup') {
      check(!u, 409, 'This username is taken. Try another or sign in.')
      const salt = randomBytes(16).toString('hex')
      u = {
        id: randomUUID(),
        name,
        salt,
        digest: (await derive(input.password, salt)).toString('hex'),
      }
    } else {
      const derived = await derive(input.password, u?.salt || 'unused-account')
      check(
        u?.digest && timingSafeEqual(derived, Buffer.from(u.digest, 'hex')),
        401,
        'Check your username and password.',
      )
    }
  }
  if (!db.users.includes(u)) {
    check(
      db.users.length < 100,
      409,
      'The pilot has reached its account limit.',
    )
    db.users.push(u)
  }
  return start(u, db)
}
export async function GET(req) {
  try {
    const params = req.nextUrl.searchParams
    if (params.has('catalog')) {
      const { db } = await load()
      return reply({
        items: db.products
          .filter((p) => p.status === 'Approved')
          .map(({ id, title, category, price, description }) => ({
            id,
            title,
            category,
            price,
            description,
          })),
      })
    }
    if (!req.cookies.has(cookie))
      return reply({ user: null, google, ready: storageReady() })
    const { db } = await load(),
      u = session(req, db)
    if (!u) return reply({ user: null, google, ready: storageReady() })
    if (params.has('file')) {
      const item = db.products.find((p) => p.id === params.get('file'))
      check(
        item && (item.owner === u.id || admin(u)),
        403,
        'File access denied.',
      )
      const file = await read(fileKey(item.id))
      check(file && hash(file.data) === item.sha, 404, 'File unavailable.')
      return new Response(file.data, {
        headers: {
          ...headers,
          'Content-Type': 'application/octet-stream',
          'Content-Disposition':
            'attachment; filename="submission-' +
            item.id +
            '.' +
            item.ext +
            '"',
          'Content-Security-Policy': "default-src 'none'; sandbox",
        },
      })
    }
    return reply(workspace(db, u))
  } catch (e) {
    return fail(e)
  }
}
function textField(raw, min, max) {
  const s = typeof raw === 'string' ? raw.trim() : ''
  check(
    s.length >= min && s.length <= max,
    422,
    'Check the length of your entry.',
  )
  return s
}
async function submit(form, u, db, save) {
  check(
    db.products.length < 100 &&
      db.products.filter((p) => p.owner === u.id).length < 5,
    409,
    'The pilot listing limit has been reached.',
  )
  const file = form.get('file')
  check(
    file instanceof File && file.size > 0 && file.size <= 2 * 1024 ** 2,
    422,
    'Choose a non-empty file up to 2 MB.',
  )
  const ext = file.name.split('.').at(-1).toLowerCase()
  check(
    ['zip', 'md', 'txt', 'json', 'csv'].includes(ext) &&
      file.name.includes('.'),
    422,
    'Use ZIP, MD, TXT, JSON or CSV.',
  )
  const bytes = Buffer.from(await file.arrayBuffer())
  if (ext === 'zip') {
    check(
      bytes.length >= 22 &&
        bytes.readUInt32LE() === 0x04034b50 &&
        bytes.lastIndexOf(Buffer.from('504b0506', 'hex')) >= 0,
      422,
      'Use a valid ZIP archive.',
    )
  } else {
    try {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
      if (!text.trim() || text.includes('\0')) throw new Error()
      if (ext === 'json') JSON.parse(text)
    } catch {
      throw new Problem(422, 'Use a readable UTF-8 text file or valid JSON.')
    }
  }
  check(
    form.get('category') !== 'Software' || ext === 'zip',
    422,
    'Package software source files in a ZIP.',
  )
  const fields = {
    title: form.get('title'),
    description: form.get('description'),
    price: Number(textField(form.get('price'), 1, 6)),
    category: form.get('category'),
    rights: form.get('rights') === 'on',
  }
  const r = await fetch(
    (local ? 'http://127.0.0.1:8081' : origin) + '/api/workbench.php',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tool: 'validate-product', fields }),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(12000),
    },
  )
  const result = await r.json()
  check(r.ok && result.product, 422, result.error || 'Check your listing.')
  const id = randomUUID()
  await upload(id, bytes)
  db.products.unshift({
    ...result.product,
    id,
    ext,
    owner: u.id,
    size: file.size,
    sha: hash(bytes),
    status: 'Pending',
    created: Date.now(),
  })
  try {
    await save()
  } catch (e) {
    if (e.status === 409) await remove(id)
    throw e
  }
  return reply(workspace(db, u))
}
export async function POST(req) {
  try {
    check(
      req.headers.get('origin') === site && req.headers.get('x-waris') === '1',
      403,
      'Please submit from the marketplace website.',
    )
    const type = req.headers.get('content-type') || ''
    const multipart = type.startsWith('multipart/form-data')
    check(
      multipart || type.split(';')[0] === 'application/json',
      415,
      'Send JSON or a product form.',
    )
    check(
      Number(req.headers.get('content-length') || 0) <=
        (multipart ? 2200000 : 20000),
      413,
      'Request too large.',
    )
    const ip =
      req.headers.get('x-vercel-forwarded-for') ||
      req.headers.get('x-real-ip') ||
      'local'
    throttle(ip, 60)
    const { db, save } = await load()
    const u = session(req, db)
    if (multipart) {
      check(u, 401, 'Sign in before uploading.')
      return await submit(await req.formData(), u, db, save)
    }
    const input = await req.json().catch(() => null)
    check(input && typeof input.action === 'string', 400, 'Choose an action.')
    const { action, id } = input
    if (['signup', 'login', 'google'].includes(action)) {
      if (action === 'signup') throttle('signup:' + ip, 5)
      const response = await authenticate(input, db)
      await save()
      return response
    }
    check(u, 401, 'Sign in to continue.')
    if (action === 'logout') {
      delete u.session
      delete u.expires
      await save()
      const res = reply({ user: null, google, ready: true })
      res.cookies.set(cookie, '', {
        path: '/',
        secure: !local,
        httpOnly: true,
        maxAge: 0,
      })
      return res
    }
    if (action === 'review') {
      check(admin(u), 403, 'Administrator access required.')
      const item = db.products.find((p) => p.id === id)
      check(
        item && item.owner !== u.id,
        403,
        'Select a product from another seller.',
      )
      check(
        ['Approved', 'Rejected'].includes(input.status),
        422,
        'Choose a review decision.',
      )
      item.status = input.status
      item.note = textField(input.note, 3, 300)
      item.reviewed = Date.now()
    } else if (action === 'withdraw') {
      const item = db.products.find((p) => p.owner === u.id && p.id === id)
      check(item, 403, 'Select one of your products.')
      db.products = db.products.filter((p) => p !== item)
      db.requests = db.requests.filter((r) => r.product !== id)
      await save()
      await remove(id)
      return reply(workspace(db, u))
    } else if (action === 'request') {
      check(
        db.requests.length < 250 &&
          db.requests.filter((r) => r.owner === u.id).length < 10,
        409,
        'The pilot request limit has been reached.',
      )
      const product = db.products.find(
        (p) => p.status === 'Approved' && p.id === id,
      )
      const offer = [...services, ...plans].find((o) => o.slug === id)
      check(offer || product, 404, 'This offer is unavailable.')
      check(product?.owner !== u.id, 422, 'This is your own product.')
      db.requests.unshift({
        id: randomUUID(),
        owner: u.id,
        to: product?.owner,
        product: product?.id,
        title: (offer || product).title,
        body: textField(input.body, 10, 1200),
        created: Date.now(),
      })
    } else if (action === 'respond') {
      const item = db.requests.find((r) => r.id === id)
      check(
        item && (item.to ? item.to === u.id : admin(u)),
        403,
        'Request access denied.',
      )
      item.answer = textField(input.answer, 3, 700)
    } else if (action === 'close') {
      db.requests = db.requests.filter((r) => r.id !== id || r.owner !== u.id)
    } else if (action === 'delete-account') {
      check(
        !admin(u) && !db.products.some((p) => p.owner === u.id),
        409,
        'Withdraw your products first. Administrators must relinquish their role.',
      )
      db.users = db.users.filter((x) => x !== u)
      db.requests = db.requests.filter((r) => r.owner !== u.id && r.to !== u.id)
      await save()
      const res = reply({ user: null, google, ready: true })
      res.cookies.set(cookie, '', {
        path: '/',
        secure: !local,
        httpOnly: true,
        maxAge: 0,
      })
      return res
    } else throw new Problem(400, 'Unknown action.')
    await save()
    return reply(workspace(db, u))
  } catch (e) {
    return fail(e)
  }
}
