import { createHash, randomBytes } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import assert from 'node:assert/strict'

const base = process.argv[2] || 'http://127.0.0.1:3192'
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/)
assert.equal(process.env.WARIS_LOCAL, '1')
assert.equal(process.env.URBANNEXCART_ADMIN_ID, 'qa-admin')
const hash = (x) => createHash('sha256').update(x).digest('hex')
const admin = randomBytes(32).toString('hex')
await mkdir('.waris-dev/pilot', { recursive: true })
await writeFile(
  '.waris-dev/pilot/market-v1.json',
  JSON.stringify({
    users: [
      {
        id: 'qa-admin',
        name: 'qa_admin',
        session: hash(admin),
        expires: Date.now() + 1000000,
      },
    ],
  }),
  { flag: 'wx', mode: 0o600 },
)
const r = spawnSync(process.execPath, ['tests/market.mjs', base], {
  stdio: 'inherit',
  env: { ...process.env, LOCAL_TEST_ADMIN: admin },
})
assert.equal(r.status, 0)
