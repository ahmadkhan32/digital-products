import { randomInt, randomBytes, timingSafeEqual } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { hash, check } from './storage.js'

const development =
  !process.env.VERCEL &&
  process.env.WARIS_LOCAL === '1' &&
  process.env.LOCAL_MAILBOX === '1'
export function transport() {
  if (development) return 'local'
  if (process.env.RESEND_API_KEY && process.env.VERIFICATION_FROM)
    return 'resend'
  return null
}
export function issueCode(user, now = Date.now(), purpose = 'verify') {
  const reset = purpose === 'reset'
  const field = reset ? 'resetChallenge' : 'challenge'
  check(
    user.email && (reset ? user.emailVerifiedAt : !user.emailVerifiedAt),
    409,
    'There is no email awaiting verification.',
  )
  const method = transport()
  check(method, 503, 'Email delivery is unavailable. Try again later.')
  check(
    !user[field] || now - user[field].sent >= 60000,
    429,
    'Wait a minute before requesting another code.',
  )
  const code = String(randomInt(10000000, 100000000))
  const salt = randomBytes(16).toString('hex')
  user[field] = {
    method,
    sent: now,
    expires: now + 600000,
    attempts: 0,
    salt,
    digest: hash(salt + code),
  }
  // Dispatch after the conditional storage write succeeds. Never put the code in a response.
  return async () => {
    if (method === 'local') {
      await mkdir('.waris-dev/mail', { recursive: true, mode: 0o700 })
      await writeFile('.waris-dev/mail/' + user.id + (reset ? '.reset' : ''), code, { mode: 0o600 })
      return
    }
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: 'Bearer ' + process.env.RESEND_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.VERIFICATION_FROM,
        to: [user.email],
        subject: reset ? 'Reset your Urbannexcart password' : 'Verify your Urbannexcart email',
        text:
          'Your Urbannexcart verification code is ' +
          code +
          '. It expires in 10 minutes. Only enter it in your own account. If you did not request it, ignore this email.',
      }),
    })
    check(
      response.ok,
      503,
      'We could not send the code. Try again in a minute.',
    )
  }
}
export async function verifyCode(u, code, now = Date.now(), purpose = 'verify') {
  const reset = purpose === 'reset'
  const field = reset ? 'resetChallenge' : 'challenge'
  const c = u[field]
  check(
    c &&
      (reset ? u.emailVerifiedAt : !u.emailVerifiedAt) &&
      c.expires > now &&
      c.attempts < 5 &&
      c.method === transport(),
    422,
    'Request a new code before trying again.',
  )
  c.attempts++
  if (typeof code !== 'string' || !/^\d{6,10}$/.test(code)) return false
  if (!timingSafeEqual(Buffer.from(c.digest), Buffer.from(hash(c.salt + code))))
    return false
  if (!reset) u.emailVerifiedAt = now
  delete u[field]
  return true
}
