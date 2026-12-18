// Trusted command line only. Never return credentials, profiles or transaction contents.
import { loadBlob } from '../lib/server/storage.js'
import { getState, commitState } from '../lib/server/supabase.mjs'
import { isDeepStrictEqual } from 'node:util'
const action = process.argv[2]
if (!['check', 'import', 'restore-blob'].includes(action))
  throw Error('Choose check, import or restore-blob')
const { db, save } = await loadBlob()
const current = await getState()
if (action === 'import') {
  if (current.version !== 0) throw Error('Destination already initialized.')
  if ((await commitState(0, db)) !== 1)
    throw Error('Concurrent change. Stop the migration.')
}
const target = await getState()
if (action === 'restore-blob') {
  if (!target.version || process.env.CONFIRM_RESTORE !== 'YES')
    throw Error(
      'Back up both stores, freeze writes and set CONFIRM_RESTORE=YES.',
    )
  for (const k in db) delete db[k]
  Object.assign(db, target.data)
  await save()
}
function normalize(data) {
  const copy = JSON.parse(JSON.stringify(data))
  copy.userProfessionalRoles.sort(
    (a, b) =>
      a.userId.localeCompare(b.userId) ||
      a.professionalRoleId - b.professionalRoleId,
  )
  return copy
}
if (
  !target.version ||
  !isDeepStrictEqual(normalize((await loadBlob()).db), normalize(target.data))
)
  throw Error('Stores differ. Do not switch the active store.')
console.log(
  'Matched all records. Revision',
  target.version,
  'Users',
  db.users.length,
  'Orders',
  db.orders.length,
)
