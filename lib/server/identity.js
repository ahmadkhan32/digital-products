import { randomBytes } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { check, hash, Problem } from './storage'
import roles from '../../wordpress/waris-hub/data/professions.json'

const local = !process.env.VERCEL && process.env.WARIS_LOCAL === '1'
export const active = (u) =>
  !!u && (!u.accountType || (!!u.verifiedAt && u.status === 'active'))
export const canSell = (u) =>
  active(u) &&
  (!u.accountType ||
    (['both', 'seller'].includes(u.accountType) &&
      u.sellerStatus === 'approved'))
export const requireSeller = (u) =>
  check(canSell(u), 403, 'An approved seller account is required.')
export function audit(db, actor, action, target, reason = '') {
  db.history.unshift({
    at: Date.now(),
    actor: actor.id,
    action,
    target,
    reason,
  })
  db.history.length = Math.min(1000, db.history.length)
}
export const ids = (db, u) =>
  db.userProfessionalRoles.filter((x) => x.userId === u.id).map((x) => x.roleId)
export const labels = (db, u) =>
  ids(db, u)
    .map((id) => (id === '35' ? u.identity?.otherRole || 'Other' : roles[id]))
    .filter(Boolean)
function clean(value, max, min = 0) {
  const s = typeof value === 'string' ? value.trim() : ''
  check(
    s.length >= min && s.length <= max && !/[\u0000-\u001f<>]/.test(s),
    422,
    'Check the length and characters in your profile.',
  )
  return s
}
function url(value, host) {
  const s = clean(value, 200)
  if (!s) return ''
  try {
    const u = new URL(s)
    if (
      u.protocol === 'https:' &&
      !u.username &&
      !u.password &&
      (!host || [host, 'www.' + host].includes(u.hostname))
    )
      return u.href
  } catch {}
  throw new Problem(
    422,
    'Use a valid HTTPS link for ' + (host || 'your website') + '.',
  )
}
export function updateIdentity(db, u, input, create = false) {
  for (const key of [
    'admin',
    'staffRole',
    'systemRole',
    'permissions',
    'sellerStatus',
    'status',
    'verifiedAt',
    'role',
    'roles',
  ])
    check(
      !Object.hasOwn(input, key),
      403,
      'Staff permissions are assigned internally.',
    )
  check(
    create || !input.accountType || input.accountType === u.accountType,
    403,
    'Account type cannot be changed here.',
  )
  const seller = ['seller', 'both'].includes(u.accountType)
  const list = input.professionalRoleIds ?? []
  check(
    Array.isArray(list) &&
      list.length <= 35 &&
      list.every((id) => typeof id === 'string' && Object.hasOwn(roles, id)) &&
      new Set(list).size === list.length,
    422,
    'Select distinct professional roles from the list.',
  )
  check(!seller || list.length, 422, 'Choose at least one professional role.')
  if (list.includes('35'))
    check(
      !/\b(admin(istrator)?|moderator|support agent|content manager|urbannexcart)\b/i.test(
        input.otherRole,
      ),
      422,
      'Use a professional title without a reserved staff label.',
    )
  const entity = input.entity || '',
    emailType = input.emailType || ''
  check(
    ['', 'individual', 'freelancer', 'agency', 'company'].includes(entity) &&
      ['', 'personal', 'organization'].includes(emailType),
    422,
    'Check your email type or organization details.',
  )
  const org = ['agency', 'company'].includes(entity)
  const years = clean(input.years, 2)
  check(
    !years || /^\d{1,2}$/.test(years),
    422,
    'Enter years of experience from 0 to 99.',
  )
  u.identity = {
    displayName: clean(input.displayName, 70, 2),
    otherRole: list.includes('35') ? clean(input.otherRole, 70, 2) : '',
    emailType,
    entity,
    organization: org ? clean(input.organization, 100, 2) : '',
    country: clean(input.country, 70),
    years,
    linkedin: url(input.linkedin, 'linkedin.com'),
    github: url(input.github, 'github.com'),
    website: url(input.website),
  }
  db.userProfessionalRoles = db.userProfessionalRoles
    .filter((r) => r.userId !== u.id)
    .concat(list.map((roleId) => ({ userId: u.id, roleId })))
}
export function password(input) {
  const s = input.password
  check(
    typeof s === 'string' &&
      s.length >= 12 &&
      s.length <= 128 &&
      /[A-Z]/.test(s) &&
      /[a-z]/.test(s) &&
      /[0-9]/.test(s) &&
      /[^A-Za-z0-9\s]/.test(s),
    422,
    'Use 12–128 characters with uppercase, lowercase, a number and a symbol.',
  )
  check(s === input.confirmPassword, 422, 'The passwords do not match.')
}
export function register(db, u, input) {
  const email = clean(input.email, 254, 5).toLowerCase()
  check(
    /^[a-z0-9!#$%&'*+/=?^_`{|}~.-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(
      email,
    ) &&
      !email.startsWith('.') &&
      !email.includes('..') &&
      !email.includes('.@') &&
      email.split('@')[0].length <= 64,
    422,
    'Enter a valid email address.',
  )
  check(
    !db.users.some((x) => x.email?.toLowerCase() === email),
    409,
    'This email is registered. Sign in or resend verification.',
  )
  check(
    ['seller', 'buyer', 'both'].includes(input.accountType),
    422,
    'Choose a public account type.',
  )
  check(
    input.terms === 'yes' &&
      (input.accountType === 'buyer' || input.sellerPolicy === 'yes'),
    422,
    'Accept the applicable terms to continue.',
  )
  Object.assign(u, {
    email,
    accountType: input.accountType,
    status: 'pending',
    sellerStatus: input.accountType === 'buyer' ? 'none' : 'pending',
    termsAt: Date.now(),
    sellerPolicyAt: input.accountType === 'buyer' ? null : Date.now(),
  })
  updateIdentity(db, u, input, true)
  audit(db, u, 'registered', u.id, u.accountType)
}
export function issue(u, purpose, site) {
  check(
    local || (process.env.RESEND_API_KEY && process.env.UNC_MAIL_FROM),
    503,
    'Email delivery is not configured. Please contact the site owner.',
  )
  const token = randomBytes(32).toString('hex')
  u[purpose + 'Link'] = { digest: hash(token), until: Date.now() + 1200000 }
  const url = site + '/studio#' + purpose + '=' + token
  return async () => {
    const mail = {
      from: process.env.UNC_MAIL_FROM,
      to: [u.email],
      subject:
        purpose === 'verify'
          ? 'Verify your UrbanNexCart email'
          : 'Reset your UrbanNexCart password',
      text:
        'Open the link within 20 minutes and confirm the action on UrbanNexCart.\n' +
        url +
        '\nIf you did not request this, ignore this message.',
    }
    if (local) {
      await mkdir('.waris-dev/outbox', { recursive: true, mode: 0o700 })
      await writeFile(
        '.waris-dev/outbox/' + hash(u.email) + '.json',
        JSON.stringify(mail),
        { mode: 0o600 },
      )
      return
    }
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + process.env.RESEND_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(mail),
      signal: AbortSignal.timeout(8000),
    })
    check(res.ok, 503, 'Email delivery failed. Try resending the link.')
  }
}
export function consume(db, token, purpose) {
  check(
    typeof token === 'string' && /^[a-f0-9]{64}$/.test(token),
    400,
    'Invalid link.',
  )
  const key = purpose + 'Link',
    digest = hash(token)
  const u = db.users.find(
    (x) => x[key]?.digest === digest && x[key].until > Date.now(),
  )
  check(
    u && (purpose === 'verify' ? u.status === 'pending' : active(u)),
    400,
    'This link is invalid or expired. Request a new one.',
  )
  delete u[key]
  if (purpose === 'verify') {
    u.verifiedAt = Date.now()
    u.status = 'active'
  }
  delete u.session
  delete u.expires
  audit(db, u, purpose, u.id)
  return u
}
export function manage(db, u, input) {
  const target = db.users.find((x) => x.id === input.id)
  check(
    target &&
      u !== target &&
      activeOrBlocked(target) &&
      target.id !==
        (process.env.URBANNEXCART_ADMIN_ID || process.env.WARIS_ADMIN_ID),
    403,
    'Choose another verified account.',
  )
  const value = input.value
  if (input.action === 'assign-staff') {
    check(
      ['', 'moderator', 'support', 'content'].includes(value),
      422,
      'Unknown staff role.',
    )
    target.staffRole = value
  } else if (input.action === 'change-status') {
    check(
      ['active', 'restricted', 'suspended', 'deactivated'].includes(value),
      422,
      'Unknown status.',
    )
    target.status = value
  } else {
    check(
      ['seller', 'both'].includes(target.accountType) &&
        ['approved', 'rejected', 'pending'].includes(value),
      422,
      'Invalid decision.',
    )
    target.sellerStatus = value
    target.sellerNote = clean(input.reason, 200, 3)
  }
  if (!active(target)) {
    delete target.session
    delete target.expires
    delete target.resetLink
  }
  audit(
    db,
    u,
    input.action + ':' + (value || 'removed'),
    target.id,
    clean(input.reason, 200, 3),
  )
}
const activeOrBlocked = (u) => !!u.verifiedAt && !!u.accountType
