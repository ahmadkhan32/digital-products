import { validateListing } from '../../../lib/server/listings.mjs'
import { available, processOnline } from '../../../lib/server/gateways.mjs'
import {
  checkPassword,
  checkRegistration,
  emailFor,
  pending,
  publicRoles,
  rejectPrivilegedFields,
  requireSeller,
  roleIds,
  seller,
  updateIdentity,
} from '../../../lib/server/accounts.mjs'
import {
  issueCode,
  transport,
  verifyCode,
} from '../../../lib/server/verification.mjs'
import {
  setup,
  validateDemo,
  ordersFor,
  orderAction,
  proof,
  privateFile,
} from '../../../lib/server/purchases'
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
  uploadMedia,
  remove,
  removeMedia,
  fileKey,
  mediaKey,
} from '../../../lib/server/storage'
import {
  ALLOWED_CATEGORIES,
  parseImage,
  textField,
  formatProduct,
  formatBuyerRequest,
  deleteProductBlobs,
  findMedia,
  safeTextCheck,
} from '../../../lib/server/market-helpers'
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
const hours = 12
const cookie = local ? 'waris' : '__Host-waris'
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

const admin = (u) =>
  !!u &&
  u.id === (process.env.URBANNEXCART_ADMIN_ID || process.env.WARIS_ADMIN_ID)

function workspace(db, u) {
  const elevated = admin(u)
  return {
    user: {
      id: u.id,
      name: u.name,
      admin: elevated,
      merchants: available(u.id),
      displayName: u.displayName || u.name,
      email: u.email || '',
      emailType: u.emailType || null,
      emailVerifiedAt: u.emailVerifiedAt || null,
      verificationAvailable: !!transport(),
      accountType: u.accountType || 'both',
      canSell: seller(u) && !pending(u),
      professionalRoleIds: roleIds(db, u),
      otherRole: u.otherRole || '',
      profile: u.profile || {
        headline: '',
        bio: '',
        skills: '',
        portfolioUrl: '',
        contactNote: '',
      },
    },
    users: elevated ? db.users.map((account) => ({
      id: account.id,
      name: account.name,
      displayName: account.displayName || account.name,
      accountType: account.accountType || 'both',
      verified: Boolean(account.emailVerifiedAt),
    })) : undefined,
    orders: ordersFor(db, u),
    products: db.products
      .filter((p) => elevated || p.owner === u.id)
      .map((p) => ({
        ...formatProduct(p, db),
        payments: p.payments,
        reviewNumber: elevated
          ? p.payments?.number ||
            db.users.find((x) => x.id === p.owner && x.profile?.whatsappOptIn)
              ?.profile.whatsapp
          : undefined,
        status: p.status,
        note: p.note || '',
        reviewed: p.reviewed || null,
        mine: p.owner === u.id,
      })),
    requests: db.requests
      .filter((r) => elevated || r.owner === u.id || r.to === u.id)
      .map((r) => ({
        ...r,
        incoming: r.owner !== u.id,
        senderName: db.users.find((x) => x.id === r.owner)?.name || 'user',
      })),
    buyerRequests: db.buyerRequests
      .filter(
        (br) =>
          elevated ||
          br.owner === u.id ||
          (br.proposals || []).some((pr) => pr.sellerId === u.id),
      )
      .map((br) => ({
        ...formatBuyerRequest(br, u.id, elevated),
        mine: br.owner === u.id,
      })),
    reports: elevated
      ? db.reports.map((rep) => {
          const prod = db.products.find((p) => p.id === rep.productId)
          return {
            ...rep,
            productTitle: prod?.title || 'Removed listing',
            productStatus: prod?.status || 'Removed',
          }
        })
      : [],
    stats: elevated
      ? {
          users: db.users.length,
          products: db.products.length,
          openBuyerRequests: db.buyerRequests.filter(
            (br) => (br.status || 'Open') === 'Open',
          ).length,
          openReports: db.reports.filter((r) => r.status === 'Open').length,
        }
      : undefined,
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
  rejectPrivilegedFields(input)
  let deliver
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
    check(
      u,
      401,
      'Use Create account to register, then sign in with your password.',
    )
  } else {
    const name = String(input.name || '')
      .trim()
      .toLowerCase()
    const signingUp = input.action === 'signup'
    if (signingUp || !name.includes('@')) {
      check(
        /^[a-z][a-z0-9_]{3,23}$/.test(name) &&
          !name.startsWith('creator_') &&
          ![
            'admin',
            'administrator',
            'urbannexcart',
            'waris',
            'support',
            'moderator',
          ].includes(name),
        422,
        'Use 4–24 letters, digits or underscores. Start with a letter and choose a personal handle.',
      )
    } else check(name.length <= 254, 422, 'Enter a valid email.')
    check(
      typeof input.password === 'string' &&
        input.password.length >= 12 &&
        input.password.length <= 128,
      422,
      'Use a password of 12–128 characters.',
    )
    throttle('handle:' + hash(name), 10)
    u = db.users.find((a) => a.name === name || a.email === name)
    if (input.action === 'signup') {
      checkRegistration(input)
      const email = emailFor(input.email, db)
      check(!u, 409, 'This username is taken. Try another or sign in.')
      const salt = randomBytes(16).toString('hex')
      u = {
        id: randomUUID(),
        name,
        salt,
        email,
        acceptedAt: Date.now(),
        emailVerifiedAt: null,
      }
      updateIdentity(db, u, input)
      u.digest = (await derive(input.password, salt)).toString('hex')
      if (transport()) deliver = issueCode(u)
    } else {
      const derived = await derive(input.password, u?.salt || 'unused-account')
      check(
        u?.digest && timingSafeEqual(derived, Buffer.from(u.digest, 'hex')),
        401,
        'Check your email or username and password.',
      )
    }
  }
  if (!db.users.includes(u)) {
    check(
      db.users.length < 250,
      409,
      'The pilot has reached its account limit.',
    )
    db.users.push(u)
  }
  return { response: start(u, db), deliver }
}

export async function GET(req) {
  try {
    const params = req.nextUrl.searchParams
    if (params.has('session')) {
      const u = req.cookies.has(cookie) ? session(req, (await load()).db) : null
      return reply({ signedIn: Boolean(u), canReview: admin(u), seller: Boolean(u && seller(u)) })
    }
    if (params.has('media')) {
      const mediaId = params.get('media')
      const { db } = await load()
      const hit = findMedia(db, mediaId)
      check(hit, 404, 'Image not found.')
      if (hit.product.status !== 'Approved') {
        const u = session(req, db)
        check(
          u && (hit.product.owner === u.id || admin(u)),
          403,
          'Image access denied.',
        )
      }
      const file = await read(mediaKey(mediaId))
      check(
        file && hash(file.data) === hit.media.sha,
        404,
        'Image unavailable.',
      )
      return new Response(file.data, {
        headers: {
          'Content-Type': hit.media.mime,
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control':
            hit.product.status === 'Approved'
              ? 'public, max-age=3600'
              : 'private, no-store',
        },
      })
    }
    if (params.has('catalog')) {
      const { db } = await load()
      const cat = params.get('category') || ''
      const q = (params.get('q') || '').trim().toLowerCase()
      const items = db.products
        .filter((p) => p.status === 'Approved')
        .filter((p) => !cat || cat === 'All products' || p.category === cat)
        .filter(
          (p) =>
            !q ||
            `${p.title} ${p.description} ${p.subcategory || ''} ${p.techStack || ''} ${p.problemSolved || ''}`
              .toLowerCase()
              .includes(q),
        )
        .map((p) => formatProduct(p, db))
      return reply({ items })
    }
    if (params.has('product')) {
      const { db } = await load()
      const item = db.products.find((p) => p.id === params.get('product'))
      check(item, 404, 'Listing not found.')
      if (item.status !== 'Approved') {
        const u = session(req, db)
        check(u && (item.owner === u.id || admin(u)), 404, 'Listing not found.')
      }
      return reply({
        product: formatProduct(item, db),
        status: item.status,
      })
    }
    if (params.has('seller')) {
      const handle = String(params.get('seller') || '')
        .trim()
        .toLowerCase()
      const { db } = await load()
      const owner = db.users.find((x) => x.name === handle)
      check(seller(owner) && !pending(owner), 404, 'Seller profile not found.')
      const listings = db.products
        .filter((p) => p.owner === owner.id && p.status === 'Approved')
        .map((p) => formatProduct(p, db))
      return reply({
        seller: {
          id: owner.id,
          roles: publicRoles(db, owner),
          displayName: owner.displayName || owner.name,
          github: owner.profile?.github || '',
          linkedin: owner.profile?.linkedin || '',
          name: owner.name,
          headline: owner.profile?.headline || 'Independent creator',
          bio: owner.profile?.bio || '',
          skills: owner.profile?.skills || '',
          portfolioUrl: owner.profile?.portfolioUrl || '',
          contactNote: owner.profile?.contactNote || '',
          verified: listings.length > 0,
        },
        products: listings,
      })
    }
    if (params.has('requests')) {
      const { db } = await load()
      const viewer = session(req, db)
      return reply({
        items: db.buyerRequests.map((br) => {
          return formatBuyerRequest(br, viewer?.id, admin(viewer))
        }),
      })
    }
    if (['file', 'receipt', 'download'].some((k) => params.has(k))) {
      check(req.cookies.has(cookie), 401, 'Sign in to view private files.')
      const { db } = await load()
      const u = session(req, db)
      check(u, 401, 'Sign in to view private files.')
      if (!params.has('file')) return await privateFile(params, db, u, headers)
    }
    if (!req.cookies.has(cookie))
      return reply({
        user: null,
        google,
        verificationAvailable: !!transport(),
        ready: storageReady(),
      })
    const { db } = await load()
    const u = session(req, db)
    if (!u)
      return reply({
        user: null,
        google,
        verificationAvailable: !!transport(),
        ready: storageReady(),
      })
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

const CONFLICT_MSG = 'The marketplace changed. Refresh and try again.'
const isEtagConflict = (e) =>
  e instanceof Problem && e.status === 409 && e.message === CONFLICT_MSG
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function checkDuplicate(db, userId, product, except) {
  const title = (value) => value.trim().replace(/\s+/g, ' ').toLowerCase()
  check(
    !db.products.some(
      (p) =>
        p.owner === userId &&
        p.id !== except &&
        p.status !== 'Retired' &&
        title(p.title) === title(product.title) &&
        (p.version || '1.0.0') === (product.version || '1.0.0'),
    ),
    409,
    'This product and version already exist. Edit the listing or submit a new version.',
  )
}

async function submit(form, userId, initialDb, initialSave) {
  check(
    initialDb.products.length < 250 &&
      initialDb.products.filter((p) => p.owner === userId).length < 10,
    409,
    'The pilot listing limit has been reached.',
  )
  const file = form.get('file')
  check(
    file instanceof File && file.size > 0 && file.size <= 2 * 1024 ** 2,
    422,
    'Choose a non-empty product file up to 2 MB.',
  )
  const ext = file.name.split('.').at(-1).toLowerCase()
  check(
    ext === 'zip' && file.name.includes('.'),
    422,
    'Upload the project as a ZIP.',
  )
  const bytes = Buffer.from(await file.arrayBuffer())
  safeTextCheck(ext, bytes)
  check(
    form.get('category') !== 'Software' || ext === 'zip',
    422,
    'Package software source files in a ZIP.',
  )

  const cover = await parseImage(form.get('cover'), 'original cover photograph')
  const rawShots = form
    .getAll('screenshots')
    .filter((f) => f instanceof File && f.size > 0)
  check(
    rawShots.length >= 3 && rawShots.length <= 5,
    422,
    'Upload 3 to 5 original UI and design screenshots so buyers can preview your product.',
  )
  const captions = form.getAll('captions')
  const screenshots = []
  let totalImageBytes = cover.bytes.length
  for (let i = 0; i < rawShots.length; i++) {
    const parsed = await parseImage(rawShots[i], `UI screenshot #${i + 1}`)
    totalImageBytes += parsed.bytes.length
    const cap =
      typeof captions[i] === 'string'
        ? captions[i].trim().slice(0, 80)
        : `Screen ${i + 1}`
    screenshots.push({ ...parsed, caption: cap || `Screen ${i + 1}` })
  }
  check(
    bytes.length + totalImageBytes <= 4.1 * 1024 ** 2,
    422,
    'Combined product file and images must stay under 4 MB.',
  )

  const fields = {
    title: form.get('title'),
    description: form.get('description'),
    price: Number(textField(form.get('price'), 1, 6, 'price')),
    category: form.get('category'),
    subcategory: form.get('subcategory') || '',
    license: form.get('license') || 'Commercial (single project)',
    techStack: form.get('techStack') || '',
    problemSolved: form.get('problemSolved') || '',
    installNotes: form.get('installNotes') || '',
    version: form.get('version') || '1.0.0',
    supportPeriod:
      form.get('supportPeriod') || '14 days via Urbannexcart messages',
    liveDemoUrl: form.get('liveDemoUrl') || '',
    demoVideoUrl: form.get('demoVideoUrl') || '',
    rights: form.get('rights') === 'on',
  }
  const result = validateListing(fields)
  const id = randomUUID()
  const payments = setup(form, result.product, userId)
  const coverId = randomUUID()
  const shotMeta = screenshots.map((s) => ({
    id: randomUUID(),
    ext: s.ext,
    mime: s.mime,
    sha: hash(s.bytes),
    caption: s.caption,
    bytes: s.bytes,
  }))

  await upload(id, bytes)
  await uploadMedia(coverId, cover.bytes)
  await Promise.all(shotMeta.map((s) => uploadMedia(s.id, s.bytes)))

  const record = {
    ...result.product,
    payments,
    id,
    ext,
    owner: userId,
    size: file.size,
    sha: hash(bytes),
    cover: {
      id: coverId,
      ext: cover.ext,
      mime: cover.mime,
      sha: hash(cover.bytes),
    },
    screenshots: shotMeta.map(({ bytes: _unused, ...rest }) => rest),
    status: 'Pending',
    created: Date.now(),
  }

  for (let attempt = 0; attempt < 4; attempt++) {
    const { db, save } =
      attempt === 0 ? { db: initialDb, save: initialSave } : await load()
    const curUser = db.users.find((x) => x.id === userId)
    check(curUser, 401, 'Sign in before uploading.')
    check(
      db.products.length < 250 &&
        db.products.filter((p) => p.owner === userId).length < 10,
      409,
      'The pilot listing limit has been reached.',
    )
    try {
      requireSeller(curUser)
      checkDuplicate(db, userId, record)
      db.products.unshift(record)
      await save()
      return reply(workspace(db, curUser))
    } catch (e) {
      if (isEtagConflict(e) && attempt < 3) {
        await pause(300 * (attempt + 1))
        continue
      }
      await Promise.allSettled([
        remove(id),
        removeMedia(coverId),
        ...shotMeta.map((s) => removeMedia(s.id)),
      ])
      throw e
    }
  }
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
        (multipart ? 4450000 : 25000),
      413,
      'Request too large. Keep combined images and source file under 4 MB.',
    )
    const ip =
      req.headers.get('x-vercel-forwarded-for') ||
      req.headers.get('x-real-ip') ||
      'local'
    throttle(ip, 60)

    if (multipart) {
      const form = await req.formData()
      const { db, save } = await load()
      const u = session(req, db)
      check(u, 401, 'Sign in before uploading.')
      if (form.get('action') === 'proof') {
        await proof(db, save, u, form)
        return reply(workspace(db, u))
      }
      requireSeller(u)
      return await submit(form, u.id, db, save)
    }

    const input = await req.json().catch(() => null)
    check(input && typeof input.action === 'string', 400, 'Choose an action.')
    const { action, id } = input
    if (action === 'signup') throttle('signup:' + ip, 10)
    if (action === 'resend-code') throttle('resend:' + ip, 10)
    if (action === 'report') throttle('report:' + ip, 5)
    if (['forgot-password', 'reset-password'].includes(action)) throttle('recovery:' + ip, 8)

    for (let attempt = 0; attempt < 4; attempt++) {
      if (attempt > 0) await pause(300 * attempt)
      const { db, save } = await load()
      const u = session(req, db)
      try {
        if (['signup', 'login', 'google'].includes(action)) {
          const { response, deliver } = await authenticate(input, db)
          await save()
          if (deliver) {
            try {
              await deliver()
            } catch {
              response.headers.set('X-Verification-Delivery', 'failed')
            }
          }
          return response
        }
        if (action === 'report') {
          const target = db.products.find(
            (p) => p.id === id && p.status === 'Approved',
          )
          check(target, 404, 'Listing unavailable.')
          check(db.reports.length < 150, 409, 'Report queue is currently full.')
          const reason = textField(input.reason, 3, 60, 'report category')
          const details = textField(input.details, 10, 500, 'report details')
          db.reports.unshift({
            id: randomUUID(),
            productId: target.id,
            reporter: u?.id || 'visitor',
            reason,
            details,
            status: 'Open',
            created: Date.now(),
          })
          await save()
          return reply({ ok: true })
        }
        if (action === 'forgot-password' || action === 'reset-password') {
          const email = String(input.email || '').trim().toLowerCase().slice(0, 254)
          const account = db.users.find((user) => user.email === email && user.emailVerifiedAt && user.digest)
          if (action === 'forgot-password') {
            check(transport(), 503, 'Password recovery email is unavailable.')
            if (account && (!account.resetChallenge || Date.now() - account.resetChallenge.sent >= 60000)) {
              const send = issueCode(account, Date.now(), 'reset')
              await save()
              await send().catch(() => console.error('Recovery email delivery failed'))
            }
            return reply({ ok: true })
          }
          check(account?.resetChallenge, 422, 'Enter a current recovery code.')
          checkPassword(input)
          if (!(await verifyCode(account, input.code, Date.now(), 'reset'))) {
            await save()
            return reply({ error: 'Enter a current recovery code.' }, 422)
          }
          account.salt = randomBytes(16).toString('hex')
          account.digest = (await derive(input.password, account.salt)).toString('hex')
          delete account.session
          delete account.expires
          await save()
          return reply({ ok: true })
        }
        check(u, 401, 'Sign in to continue.')
        if (action === 'logout') {
          delete u.session
          delete u.expires
          await save()
          const res = reply({
            user: null,
            google,
            verificationAvailable: !!transport(),
            ready: true,
          })
          res.cookies.set(cookie, '', {
            path: '/',
            secure: !local,
            httpOnly: true,
            maxAge: 0,
          })
          return res
        }
        if (action === 'resend-code') {
          const deliver = issueCode(u)
          await save()
          await deliver()
          return reply(workspace(db, u))
        }
        if (action === 'verify-email') {
          const valid = await verifyCode(u, input.code)
          await save()
          check(
            valid,
            422,
            'Incorrect code. Check your email or request a new code.',
          )
          return reply(workspace(db, u))
        }
        if (action === 'identity') {
          // Existing accounts can maintain their profiles before an email sender is connected.
          if (!u.email && input.email) {
            check(
              transport(),
              503,
              'Email verification is unavailable. Leave the email field blank to keep your current access.',
            )
            u.email = emailFor(input.email, db, u.id)
            u.emailVerifiedAt = null
          } else if (
            pending(u) &&
            input.email &&
            input.email.trim().toLowerCase() !== u.email
          ) {
            u.email = emailFor(input.email, db, u.id)
            delete u.challenge
            delete u.resetChallenge
          }
          if (!u.accountType && input.accountType === 'buyer') {
            check(
              !db.products.some((p) => p.owner === u.id) &&
                !db.orders.some((o) => o.seller === u.id),
              409,
              'Keep a seller account to manage your listings and orders.',
            )
          }
          updateIdentity(db, u, input)
          await save()
          return reply(workspace(db, u))
        }
        if (
          [
            'profile',
            'update',
            'propose',
            'confirm-payment',
            'correct-payment',
          ].includes(action)
        )
          requireSeller(u)
        if (action === 'respond' && !admin(u)) requireSeller(u)
        if (
          ['checkout', 'request', 'buyer-request', 'propose'].includes(action)
        )
          check(!pending(u), 403, 'Verify your email in Account first.')
        if (
          [
            'checkout',
            'confirm-payment',
            'correct-payment',
            'cancel-order',
          ].includes(action)
        ) {
          const old = orderAction(db, u, input)
          await save()
          if (old) await remove(old).catch(() => {})
          return reply(workspace(db, u))
        }
        if (['start-payment', 'verify-payment'].includes(action)) {
          check(!pending(u), 403, 'Verify your email before payment.')
          const redirect = await processOnline(db, u, input, site)
          await save()
          return reply({ ...workspace(db, u), redirect })
        }
        if (action === 'profile') {
          const whatsapp =
            typeof input.whatsapp === 'string' ? input.whatsapp.trim() : ''
          check(
            (!whatsapp && input.whatsappOptIn !== 'yes') ||
              /^[1-9][0-9]{7,14}$/.test(whatsapp),
            422,
            'Enter a business number with country code and digits only.',
          )
          rejectPrivilegedFields(input)
          u.profile = {
            ...u.profile,
            whatsapp,
            whatsappOptIn: input.whatsappOptIn === 'yes',
            headline: textField(input.headline || 'Creator', 2, 80, 'headline'),
            contactNote:
              typeof input.contactNote === 'string'
                ? input.contactNote.trim().slice(0, 160)
                : '',
          }
        } else if (action === 'update') {
          const item = db.products.find((p) => p.id === id && p.owner === u.id)
          check(item, 403, 'Select one of your products to update.')
          const fields = {
            title: input.title ?? item.title,
            description: input.description ?? item.description,
            price: Number(input.price ?? item.price),
            category: input.category ?? item.category,
            subcategory: input.subcategory ?? item.subcategory ?? '',
            license:
              input.license ?? item.license ?? 'Commercial (single project)',
            techStack: input.techStack ?? item.techStack ?? '',
            problemSolved: input.problemSolved ?? item.problemSolved ?? '',
            installNotes: input.installNotes ?? item.installNotes ?? '',
            version: input.version ?? item.version ?? '1.0.0',
            supportPeriod:
              input.supportPeriod ??
              item.supportPeriod ??
              '14 days via Urbannexcart messages',
            liveDemoUrl: input.liveDemoUrl ?? item.liveDemoUrl ?? '',
            demoVideoUrl: input.demoVideoUrl ?? item.demoVideoUrl ?? '',
            rights: true,
          }
          const validated = validateListing(fields)
          validateDemo(validated.product.liveDemoUrl)
          check(
            validated.product.price > 0 &&
              (!(
                item.payments?.gateway ||
                item.payments?.paypalLink ||
                item.payments?.plus
              ) ||
                validated.product.price === item.price),
            422,
            'Create a new listing to change a hosted or multi-plan price.',
          )
          checkDuplicate(db, u.id, validated.product, id)
          Object.assign(item, validated.product)
          item.status = 'Pending'
          item.note = 'Resubmitted by seller for review.'
          item.updated = Date.now()
        } else if (action === 'review') {
          check(admin(u), 403, 'Administrator access required.')
          const item = db.products.find((p) => p.id === id)
          check(
            item && item.owner !== u.id,
            403,
            'Select a product from another seller.',
          )
          check(
            ['Approved', 'Rejected', 'Changes requested'].includes(
              input.status,
            ),
            422,
            'Choose a review decision.',
          )
          const contact = db.users.find((x) => x.id === item.owner)?.profile
          const number =
            item.payments?.number ||
            (contact?.whatsappOptIn ? contact.whatsapp : null)
          item.contactHash =
            number && input.verifiedNumber === number
              ? hash(item.owner + ':' + number)
              : ''
          item.status = input.status
          item.note = textField(input.note, 3, 300, 'review note')
          item.reviewed = Date.now()
        } else if (action === 'withdraw') {
          const item = db.products.find(
            (p) => p.id === id && (p.owner === u.id || admin(u)),
          )
          check(item, 403, 'Select a product you manage.')
          if (db.orders.some((o) => o.product === id)) {
            item.status = 'Retired'
            item.note = 'Hidden from sale. Existing buyer access is preserved.'
            await save()
            return reply(workspace(db, u))
          }
          db.products = db.products.filter((p) => p !== item)
          db.requests = db.requests.filter((r) => r.product !== id)
          db.reports = db.reports.filter((rep) => rep.productId !== id)
          await save()
          await deleteProductBlobs(item)
          return reply(workspace(db, u))
        } else if (action === 'request') {
          check(
            db.requests.length < 500 &&
              db.requests.filter((r) => r.owner === u.id).length < 15,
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
            offer: offer?.slug,
            title: (offer || product).title,
            body: textField(input.body, 10, 1200, 'message'),
            created: Date.now(),
          })
        } else if (action === 'respond') {
          const item = db.requests.find((r) => r.id === id)
          check(
            item && (item.to ? item.to === u.id : admin(u)),
            403,
            'Request access denied.',
          )
          item.answer = textField(input.answer, 3, 700, 'reply')
        } else if (action === 'close') {
          db.requests = db.requests.filter(
            (r) => r.id !== id || r.owner !== u.id,
          )
        } else if (action === 'buyer-request') {
          check(
            db.buyerRequests.length < 120 &&
              db.buyerRequests.filter((br) => br.owner === u.id).length < 5,
            409,
            'The pilot product-request limit has been reached.',
          )
          const category = String(input.category || '')
          check(
            ALLOWED_CATEGORIES.includes(category),
            422,
            'Choose a valid product category.',
          )
          const budget = Number(input.budget)
          check(
            Number.isInteger(budget) && budget >= 0 && budget <= 500000,
            422,
            'Enter a whole PKR budget between 0 and 500,000.',
          )
          db.buyerRequests.unshift({
            id: randomUUID(),
            owner: u.id,
            authorName: u.name,
            title: textField(input.title, 6, 90, 'request title'),
            category,
            budget,
            timeline: textField(input.timeline, 2, 40, 'timeline'),
            details: textField(input.details, 20, 900, 'requirements'),
            status: 'Open',
            proposals: [],
            created: Date.now(),
          })
        } else if (action === 'propose') {
          const br = db.buyerRequests.find((x) => x.id === id)
          check(
            br && (br.status || 'Open') === 'Open',
            404,
            'Request is closed or unavailable.',
          )
          check(
            br.owner !== u.id,
            422,
            'You cannot submit a proposal on your own request.',
          )
          check(
            (br.proposals || []).length < 15 &&
              !(br.proposals || []).some((pr) => pr.sellerId === u.id),
            409,
            'You have already submitted a proposal for this request.',
          )
          const price = Number(input.price)
          check(
            Number.isInteger(price) && price >= 0 && price <= 500000,
            422,
            'Enter a valid whole PKR quote.',
          )
          const deliveryDays = Number(input.deliveryDays)
          check(
            Number.isInteger(deliveryDays) &&
              deliveryDays >= 1 &&
              deliveryDays <= 180,
            422,
            'Enter delivery days between 1 and 180.',
          )
          let product = null
          if (input.productId) {
            product = db.products.find(
              (p) =>
                p.id === input.productId &&
                p.owner === u.id &&
                p.status === 'Approved',
            )
            check(product, 422, 'Select one of your approved products.')
          }
          br.proposals.push({
            id: randomUUID(),
            sellerId: u.id,
            sellerName: u.name,
            sellerHeadline: u.profile?.headline || 'Creator',
            price,
            deliveryDays,
            message: textField(input.message, 15, 700, 'proposal'),
            productId: product?.id || '',
            productTitle: product?.title || '',
            created: Date.now(),
          })
        } else if (action === 'select-proposal') {
          const request = db.buyerRequests.find((item) => item.id === id && item.owner === u.id)
          check(request && (request.status || 'Open') === 'Open', 403, 'Select an open request you own.')
          const proposal = (request.proposals || []).find((item) => item.id === input.proposalId)
          check(proposal, 404, 'Proposal unavailable.')
          request.selectedProposalId = proposal.id
          request.status = 'Closed'
        } else if (action === 'close-buyer-request') {
          const br = db.buyerRequests.find((x) => x.id === id)
          check(br && (br.owner === u.id || admin(u)), 403, 'Access denied.')
          if (input.remove) {
            db.buyerRequests = db.buyerRequests.filter((x) => x !== br)
          } else {
            br.status = br.status === 'Closed' ? 'Open' : 'Closed'
            if (br.status === 'Open') delete br.selectedProposalId
          }
        } else if (action === 'resolve-report') {
          check(admin(u), 403, 'Administrator access required.')
          const rep = db.reports.find((r) => r.id === id)
          check(rep, 404, 'Report not found.')
          check(
            ['Resolved', 'Dismissed'].includes(input.status),
            422,
            'Choose Resolved or Dismissed.',
          )
          rep.status = input.status
          rep.resolutionNote = textField(
            input.note || 'Reviewed by admin',
            3,
            300,
            'resolution note',
          )
          if (input.rejectProduct) {
            const prod = db.products.find((p) => p.id === rep.productId)
            if (prod) {
              prod.status = 'Rejected'
              prod.note = rep.resolutionNote
              prod.reviewed = Date.now()
            }
          }
        } else if (action === 'delete-account') {
          check(
            !db.orders.some((o) => o.buyer === u.id || o.seller === u.id),
            409,
            'Contact support to resolve stored orders before deleting this account.',
          )
          check(
            !admin(u) && !db.products.some((p) => p.owner === u.id),
            409,
            'Withdraw your products first. Administrators must relinquish their role.',
          )
          db.userProfessionalRoles = db.userProfessionalRoles.filter(
            (row) => row.userId !== u.id,
          )
          db.users = db.users.filter((x) => x !== u)
          db.requests = db.requests.filter(
            (r) => r.owner !== u.id && r.to !== u.id,
          )
          db.buyerRequests = db.buyerRequests
            .filter((br) => br.owner !== u.id)
            .map((br) => ({
              ...br,
              proposals: (br.proposals || []).filter(
                (pr) => pr.sellerId !== u.id,
              ),
            }))
          await save()
          const res = reply({
            user: null,
            google,
            verificationAvailable: !!transport(),
            ready: true,
          })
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
        if (isEtagConflict(e) && attempt < 3) continue
        throw e
      }
    }
  } catch (e) {
    return fail(e)
  }
}
