import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
const sql = await readFile('database/UrbanNexCart-v4.sql', 'utf8')
const roles = JSON.parse(
  await readFile('wordpress/waris-hub/data/professions.json', 'utf8'),
)
const pg = new PGlite()
await pg.exec(
  'create role anon;create role authenticated;create role service_role;',
)
await pg.exec(sql)
await pg.exec(sql)
assert.equal(Object.keys(roles).length, 35)
assert.deepEqual(
  (
    await pg.query('select label from unc_private.professions order by id')
  ).rows.map((r) => r.label),
  Object.values(roles),
)
await pg.exec('set role anon')
await assert.rejects(pg.query('select public.unc_read()'), /permission denied/i)
await pg.exec('reset role;set role authenticated')
await assert.rejects(pg.query('select public.unc_read()'), /permission denied/i)
await pg.exec('reset role;set role service_role')
const data = {
  users: [
    {
      id: 'test',
      name: 'Tester',
      accountType: 'seller',
      email: 'qa@example.org',
      staffRole: 'moderator',
    },
    { id: 'old', name: 'Legacy' },
  ],
  userProfessionalRoles: [
    { userId: 'test', roleId: '20' },
    { userId: 'test', roleId: '6' },
  ],
  orders: [{ id: 'old', buyer: 'test' }],
}
const write = async (d, n = 0) =>
  (
    await pg.query('select public.unc_write($1,$2) as ok', [
      n,
      JSON.stringify(d),
    ])
  ).rows[0].ok
assert.equal(await write(data), true)
assert.equal(await write(data), false)
await assert.rejects(
  write({ ...data, userProfessionalRoles: [] }, 1),
  /Seller needs profession/,
)
await assert.rejects(
  write(
    {
      ...data,
      userProfessionalRoles: [
        ...data.userProfessionalRoles,
        data.userProfessionalRoles[0],
      ],
    },
    1,
  ),
  /duplicate key/,
)
await assert.rejects(
  write(
    { ...data, userProfessionalRoles: [{ userId: 'test', roleId: '35' }] },
    1,
  ),
  /Describe Other/,
)
assert.deepEqual((await pg.query('select public.unc_read() as r')).rows[0].r, {
  version: 1,
  data,
})
await pg.close()
console.log(
  'PASS 35 seed labels, repeatable migration, denied public reads, CAS, rollback, legacy data, staff and distinct role links',
)
