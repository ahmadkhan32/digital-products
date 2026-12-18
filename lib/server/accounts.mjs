import {
  roles,
  accountTypes,
  emailTypes,
  classifications,
  requiresName,
  roleLabels,
  isSeller,
} from '../roles.mjs'
import { check } from './storage.js'

function field(value, label, max, min = 0) {
  const text = typeof value === 'string' ? value.trim() : ''
  check(
    text.length >= min &&
      text.length <= max &&
      !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(text),
    422,
    'Check ' + label + ' (' + min + '–' + max + ' characters).',
  )
  return text
}
function link(url, label, domain) {
  const value = field(url, label, 250)
  if (!value) return ''
  let parsed
  try {
    parsed = new URL(value)
  } catch {}
  check(
    parsed &&
      ['https:', 'http:'].includes(parsed.protocol) &&
      !parsed.username &&
      !parsed.password &&
      (!domain ||
        parsed.hostname === domain ||
        parsed.hostname.endsWith('.' + domain)),
    422,
    'Enter a valid ' + label + ' link, including https://.',
  )
  return value
}
export function emailFor(input, db, id) {
  const email = field(input, 'email address', 254, 5).toLowerCase()
  check(
    /^[a-z0-9!#$%&'*+/=?^_`{|}~.-]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(
      email,
    ) &&
      !email.startsWith('.') &&
      !email.includes('.@') &&
      !email.includes('..'),
    422,
    'Enter a valid email address.',
  )
  check(
    !db.users.some((u) => u.id !== id && u.email === email),
    409,
    'This email is already registered. Sign in instead.',
  )
  return email
}
export function checkRegistration(input) {
  check(
    input.accepted === true,
    422,
    'Accept the Terms and Privacy Policy to continue.',
  )
  checkPassword(input)
}

export function checkPassword(input) {
  check(
    input.password === input.confirmPassword,
    422,
    'The passwords do not match.',
  )
  check(
    typeof input.password === 'string' &&
      input.password.length >= 12 &&
      input.password.length <= 128 &&
      /[a-z]/.test(input.password) &&
      /[A-Z]/.test(input.password) &&
      /\d/.test(input.password) &&
      /[^\sa-zA-Z0-9]/.test(input.password),
    422,
    'Use 12–128 characters with uppercase, lowercase, a number and a symbol.',
  )
}
export function rejectPrivilegedFields(input) {
  check(
    ![
      'admin',
      'role',
      'roles',
      'permissions',
      'staff',
      'systemRoles',
      'systemRole',
      'isAdmin',
      'owner',
      'userId',
      'emailVerifiedAt',
      'verified',
      'status',
      'canSell',
      'session',
    ].some((key) => Object.hasOwn(input, key)),
    403,
    'This form cannot change access permissions.',
  )
}
export function roleIds(db, u) {
  return db.userProfessionalRoles
    .filter((r) => r.userId === u.id)
    .map((r) => r.professionalRoleId)
}
export function publicRoles(db, u) {
  return roleLabels(roleIds(db, u), u.otherRole)
}
// Accounts that predate registration keep their original buying and selling capabilities.
export const seller = (u) =>
  !!u && (u.accountType === undefined || isSeller(u.accountType))
export const pending = (u) => !!u.email && !u.emailVerifiedAt
export function requireSeller(u) {
  check(
    seller(u),
    403,
    'Choose a seller account and professional role in Account settings.',
  )
  check(!pending(u), 403, 'Verify your email in Account before selling.')
}
export function updateIdentity(db, u, input) {
  rejectPrivilegedFields(input)
  const {
    accountType,
    professionalRoleIds: ids = [],
    emailType = null,
    classification = '',
  } = input
  check(
    typeof accountType === 'string' && Object.hasOwn(accountTypes, accountType),
    422,
    'Select an account type.',
  )
  if (u.accountType && isSeller(u.accountType))
    check(
      isSeller(accountType),
      422,
      'Contact support to close a seller profile.',
    )
  check(
    emailType === null ||
      (typeof emailType === 'string' && Object.hasOwn(emailTypes, emailType)),
    422,
    'Select a valid email type or skip this choice.',
  )
  check(
    classification === '' || classifications.includes(classification),
    422,
    'Select a valid profile type.',
  )
  check(
    Array.isArray(ids) &&
      ids.length <= roles.length &&
      ids.every((id) => roles.some((r) => r.id === id)) &&
      new Set(ids).size === ids.length,
    422,
    'Choose distinct roles from the list.',
  )
  check(
    !isSeller(accountType) || ids.length,
    422,
    'Select at least one professional role to sell.',
  )
  const otherRole = ids.includes(35)
    ? field(input.otherRole, 'other role', 60, 2)
    : ''
  check(
    !otherRole ||
      (!roles.some((r) => r.label.toLowerCase() === otherRole.toLowerCase()) &&
        !/\b(admin(istrator)?|moderator|support agent|content manager)\b/i.test(
          otherRole,
        )),
    422,
    'Enter a different professional role or choose one from the list.',
  )
  const organizationName = requiresName(classification)
    ? field(input.organizationName, 'organization name', 100, 2)
    : ''
  const years = input.years ?? ''
  check(
    years === '' || (/^\d{1,2}$/.test(String(years)) && Number(years) <= 80),
    422,
    'Enter 0–80 years of experience or leave it blank.',
  )
  const profile = {
    ...u.profile,
    organizationName,
    classification,
    country: field(input.country, 'country', 70),
    years: years === '' ? '' : Number(years),
    bio: field(input.bio, 'bio', 400),
    skills: field(input.skills, 'skills', 140),
    portfolioUrl: link(input.portfolioUrl, 'portfolio'),
    github: link(input.github, 'GitHub', 'github.com'),
    linkedin: link(input.linkedin, 'LinkedIn', 'linkedin.com'),
  }
  Object.assign(u, {
    displayName: field(input.displayName, 'display name', 60, 2),
    accountType,
    emailType,
    otherRole,
    profile,
  })
  db.userProfessionalRoles = db.userProfessionalRoles.filter(
    (row) => row.userId !== u.id,
  )
  for (const professionalRoleId of ids)
    db.userProfessionalRoles.push({ userId: u.id, professionalRoleId })
}
