import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { manifestRPC } from '../lib/server/manifest.mjs'
assert.equal(process.env.UNC_MANIFEST_STORE, 'supabase')
assert.equal(process.argv[3], '--empty-staging-only')
const data = JSON.parse(await readFile(process.argv[2], 'utf8'))
assert(Array.isArray(data.users))
data.userProfessionalRoles ??= []
for (const u of data.users) {
  delete u.session
  delete u.expires
  delete u.verifyLink
  delete u.resetLink
}
const before = await manifestRPC('unc_read')
assert.equal(before.version, 0)
assert.equal(await manifestRPC('unc_write', { expected: 0, data }), true)
const after = await manifestRPC('unc_read')
if (!requireSame(data, after.data))
  throw new Error(
    'Staging verification failed. Keep the original store active.',
  )
function requireSame(a, b) {
  try {
    assert.deepEqual(a, b)
    return true
  } catch {
    return false
  }
}
for (const [k, v] of Object.entries(data))
  if (Array.isArray(v)) console.log(k, v.length)
console.log(
  'All imported records match after removal of session and link tokens.',
)
