// Trusted command line only. Never return credentials, profiles or transaction contents.
import { loadBlob } from '../lib/server/storage.js'
import { getState, commitState } from '../lib/server/supabase.mjs'
import { isDeepStrictEqual } from 'node:util'
const action = process.argv[2]
if (!['status', 'check', 'import', 'init', 'restore-blob'].includes(action))
  throw Error('Choose status, check, import, init or restore-blob')
const { db, exists, save } = await loadBlob()
let target = await getState()
if (action === 'status') {
  console.log(JSON.stringify({
    blobManifestExists: exists,
    supabaseRevision: target.version,
    storesMatch: target.version > 0 && isDeepStrictEqual(normalize(db), normalize(target.data)),
  }))
  process.exit(0)
}
if (action === 'import' || action === 'init') {
  if (action === 'import' && !exists)
    throw Error('Source Blob manifest is missing. Verify the store connection or use init for a new store.')
  if (action === 'init' && exists)
    throw Error('The Blob manifest exists. Use import to preserve marketplace records.')
  if (target.version !== 0) throw Error('Destination already initialized.')
  if ((await commitState(0, db)) !== 1)
    throw Error('Concurrent change. Stop the migration.')
  target = await getState()
}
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
