import { PGlite } from '@electric-sql/pglite'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
test('Supabase migration, private rows, atomic role links and competing writes', async () => {
  const pg = new PGlite()
  try {
    const sql = readFileSync('db/supabase.sql', 'utf8')
    await pg.exec(
      'create role anon; create role authenticated; create role service_role;',
    )
    await pg.exec(sql)
    await pg.exec(sql)
    const userId = '10000000-0000-4000-8000-000000000001'
    const payload = {
      users: [
        {
          id: userId,
          name: 'demo',
          displayName: 'Test user',
          accountType: 'both',
          emailType: 'organization',
          email: 'person@example.com',
          acceptedAt: Date.now(),
          otherRole: 'Cloud engineer',
          profile: {
            classification: 'Agency',
            organizationName: 'Test',
            years: 5,
          },
        },
      ],
      userProfessionalRoles: [6, 20, 35].map((professionalRoleId) => ({
        userId,
        professionalRoleId,
      })),
      products: [],
      requests: [],
      reports: [],
      buyerRequests: [],
      orders: [
        {
          id: '10100000-0000-4000-8000-000000000001',
          status: 'Paid',
          buyer: userId,
        },
      ],
    }
    const save = async (rev, data) =>
      (
        await pg.query('select public.uc_write($1,$2) as n', [
          rev,
          JSON.stringify(data),
        ])
      ).rows[0].n
    for (const role of ['anon', 'authenticated']) {
      await pg.exec('set role ' + role)
      await assert.rejects(pg.query('select public.uc_read()'))
      await assert.rejects(save(0, payload))
      await pg.exec('reset role')
    }
    await pg.exec('set role service_role')
    assert.equal(await save(0, payload), 1)
    assert.equal(await save(0, payload), -1)
    await assert.rejects(
      save(1, { ...payload, userProfessionalRoles: [] }),
      /professional role/,
    )
    assert.deepEqual(
      (await pg.query('select public.uc_read() as r')).rows[0].r,
      { version: 1, data: payload },
    )
    await pg.exec('reset role')
    assert.equal(
      (
        await pg.query(
          'select count(*) as n from urbannexcart.user_professional_roles',
        )
      ).rows[0].n,
      3,
    )
    assert.equal(
      (
        await pg.query(
          'select count(*) as n from urbannexcart.user_system_roles',
        )
      ).rows[0].n,
      0,
    )
  } finally {
    await pg.close()
  }
})
