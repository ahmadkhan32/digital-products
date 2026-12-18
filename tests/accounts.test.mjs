import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { roles } from '../lib/roles.mjs'
import { uniqueProducts } from '../lib/unique-products.mjs'
import { sql } from '../scripts/seed-roles.mjs'
import {
  checkRegistration,
  emailFor,
  requireSeller,
  publicRoles,
  updateIdentity,
} from '../lib/server/accounts.mjs'
import { verifyCode, issueCode } from '../lib/server/verification.mjs'

const seller = {
  accountType: 'seller',
  displayName: 'Example Studio',
  professionalRoleIds: [1, 6, 20],
}
function setup() {
  return { db: { userProfessionalRoles: [], users: [] }, u: { id: 'one' } }
}
test('35 unique professions and seed labels', () => {
  assert.equal(new Set(roles.map((r) => r.label)).size, 35)
  assert.deepEqual(
    roles.map((r) => r.id),
    Array.from({ length: 35 }, (_, i) => i + 1),
  )
  assert.equal(readFileSync('db/roles.sql', 'utf8').replace(/\r\n/g, '\n'), sql)
})
test('A buyer can skip classifications and roles but cannot sell', () => {
  const { db, u } = setup()
  updateIdentity(db, u, { displayName: 'Buyer', accountType: 'buyer' })
  assert.equal(u.emailType, null)
  assert.throws(() => requireSeller(u))
  assert.doesNotThrow(() => requireSeller({ id: 'legacy' }))
})
test('Multiple role rows stay linked to one account. Changes preserve unrelated accounts.', () => {
  const { db, u } = setup()
  updateIdentity(db, u, seller)
  assert.equal(db.userProfessionalRoles.length, 3)
  for (const row of db.userProfessionalRoles) assert.equal(row.userId, u.id)
  updateIdentity(db, { id: 'two' }, seller)
  updateIdentity(db, u, {
    ...seller,
    accountType: 'both',
    professionalRoleIds: [6, 35],
    otherRole: 'Accessibility Tester',
  })
  assert.deepEqual(publicRoles(db, u), [
    'React Developer',
    'Accessibility Tester',
  ])
  assert.equal(db.userProfessionalRoles.length, 5)
})
test('Seller roles are mandatory, validated, distinct and separate from staff authority', () => {
  for (const accountType of ['seller', 'both']) {
    for (const override of [
      { professionalRoleIds: [] },
      { professionalRoleIds: [-1] },
      { professionalRoleIds: ['6'] },
      { professionalRoleIds: [1, 1] },
      { professionalRoleIds: [35] },
      { admin: true },
      { permissions: ['admin'] },
      { systemRole: 'administrator' },
      { accountType: 'support' },
      { accountType: 'moderator' },
      { accountType: 'administrator' },
      { emailType: 'work' },
      { github: 'https://example.org' },
      { portfolioUrl: 'javascript:void(0)' },
      { years: 89 },
    ]) {
      const { db, u } = setup()
      assert.throws(() =>
        updateIdentity(db, u, { ...seller, accountType, ...override }),
      )
    }
  }
})
test('Email type does not determine organization name or verification', () => {
  const { db, u } = setup()
  for (const emailType of ['personal', 'organization', null]) {
    updateIdentity(db, u, { ...seller, emailType })
    for (const classification of ['Agency', 'Company', 'Organization']) {
      assert.throws(() =>
        updateIdentity(db, u, { ...seller, emailType, classification }),
      )
      updateIdentity(db, u, {
        ...seller,
        classification,
        emailType,
        organizationName: 'Studio',
      })
      assert.equal(u.emailType, emailType)
      assert.equal(u.emailVerifiedAt, undefined)
    }
  }
  assert.equal(emailFor(' Me@ExAmple.com ', db), 'me@example.com')
  db.users.push({ id: 'one', email: 'me@example.com' })
  assert.throws(() => emailFor('ME@example.com', db))
  for (const email of ['', 'a@a', 'a..b@example.com', 'you@.com'])
    assert.throws(() => emailFor(email, db))
})
test('Password confirmation and terms are required', () => {
  const password = 'Testing!234567'
  const ok = { password, confirmPassword: password, accepted: true }
  checkRegistration(ok)
  for (const x of [
    { accepted: false },
    { password: 'nomatch' },
    { password: 'weak', confirmPassword: 'weak' },
  ])
    assert.throws(() => checkRegistration({ ...ok, ...x }))
})
test('Expired and exhausted challenges cannot be used', async () => {
  const u = { email: 'test@example.test' }
  const old = process.env.RESEND_API_KEY,
    from = process.env.VERIFICATION_FROM
  try {
    process.env.RESEND_API_KEY = 'test'
    process.env.VERIFICATION_FROM = 'test@example.test'
    issueCode(u, 100)
    assert.throws(() => issueCode(u, 101))
    assert.throws(() => requireSeller({ ...u, accountType: 'seller' }))
    for (let i = 0; i < 5; i++)
      assert.equal(await verifyCode(u, 'x', 150), false)
    await assert.rejects(verifyCode(u, 'x', 170))
    issueCode(u, 61000)
    await assert.rejects(verifyCode(u, 'x', 661000))
  } finally {
    if (old === undefined) delete process.env.RESEND_API_KEY
    else process.env.RESEND_API_KEY = old
    if (from === undefined) delete process.env.VERIFICATION_FROM
    else process.env.VERIFICATION_FROM = from
  }
})
test('Duplicates are suppressed by stable identity across catalogue pages', () => {
  const p = { slug: 'one', title: 'Starter' }
  assert.equal(
    uniqueProducts([
      p,
      p,
      { ...p, real: true, id: 'one' },
      { ...p, slug: 'two' },
    ]).length,
    3,
  )
})
test('PostgreSQL schema enforces independent roles, unique pairs and non-empty seller selections', async () => {
  const db = new PGlite()
  try {
    const ddl = readFileSync('db/migrations/001_accounts.sql', 'utf8')
    await db.exec(ddl + sql + ddl + sql + 'set search_path to urbannexcart;')
    assert.equal(
      (await db.query('select * from professional_roles')).rows.length,
      35,
    )
    const id = "'10000000-0000-4000-8000-000000000001'"
    const insert =
      'insert into users(id,username,display_name,email,accepted_at,account_type) values(' +
      id +
      ",'user1','Creator','a@example.org',now(),'seller');"
    await assert.rejects(db.exec(insert), /professional role/)
    const link =
      'insert into user_professional_roles values(' + id + ',6,null);'
    await db.exec('begin;' + insert + link + 'commit;')
    await assert.rejects(db.exec(link), /duplicate key/)
    await assert.rejects(
      db.exec('delete from user_professional_roles'),
      /professional role/,
    )
    assert.equal(
      (await db.query('select * from user_system_roles')).rows.length,
      0,
    )
    await db.exec('delete from users')
    assert.equal(
      (await db.query('select * from user_professional_roles')).rows.length,
      0,
    )
  } finally {
    await db.close()
  }
})
