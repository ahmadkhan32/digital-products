// A small, capped pilot store. Each manifest update checks the previous ETag.
import { get, put, del, BlobPreconditionFailedError } from '@vercel/blob'
import { randomUUID, createHash } from 'node:crypto'
import { mkdir, readFile, writeFile, unlink, rename } from 'node:fs/promises'
import { join } from 'node:path'
const local = !process.env.VERCEL && process.env.WARIS_LOCAL === '1'
const dir = join(process.cwd(), '.waris-dev')
const manifest = 'pilot/market-v1.json'
const access = 'private'
export class Problem extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
export function check(ok, status, message) {
  if (!ok) throw new Problem(status, message)
}
export const hash = (data) => createHash('sha256').update(data).digest('hex')
export function storageReady() {
  return local || !!process.env.BLOB_READ_WRITE_TOKEN
}
export async function read(key) {
  check(storageReady(), 503, 'Private storage is unavailable.')
  if (local) {
    try {
      const data = await readFile(join(dir, key))
      return { data, etag: hash(data) }
    } catch (e) {
      if (e.code === 'ENOENT') return null
      throw e
    }
  }
  const item = await get(key, {
    access,
    useCache: false,
    headers: { 'Accept-Encoding': 'identity' },
  })
  if (!item) return null
  check(item.statusCode === 200, 503, 'Please retry in a moment.')
  return {
    data: Buffer.from(await new Response(item.stream).arrayBuffer()),
    etag: item.blob.etag?.replace(/^W\//i, '') || '',
  }
}
async function write(key, data, etag) {
  const retry = 'The marketplace changed. Refresh and try again.'
  if (local) {
    await mkdir(join(dir, 'pilot', 'media'), { recursive: true, mode: 0o700 })
    const path = join(dir, key),
      tmp = path + '.' + randomUUID()
    const lock = path + '.lock'
    try {
      await writeFile(lock, '', { flag: 'wx' })
    } catch {
      throw new Problem(409, retry)
    }
    try {
      check((await read(key))?.etag === etag, 409, retry)
      await writeFile(tmp, data, { mode: 0o600 })
      await rename(tmp, path)
    } finally {
      await unlink(lock)
    }
    return
  }
  try {
    await put(key, data, {
      access,
      addRandomSuffix: false,
      allowOverwrite: !!etag,
      ...(etag ? { ifMatch: etag } : {}),
      contentType: 'application/octet-stream',
    })
  } catch (e) {
    if (
      e instanceof BlobPreconditionFailedError ||
      /already exists/i.test(e.message)
    )
      throw new Problem(409, retry)
    throw e
  }
}
export const fileKey = (id) => 'pilot/' + id + '.bin'
export const mediaKey = (id) => 'pilot/media/' + id + '.bin'
export const upload = (id, bytes) => write(fileKey(id), bytes)
export const uploadMedia = (id, bytes) => write(mediaKey(id), bytes)
export const remove = (id) =>
  local
    ? unlink(join(dir, fileKey(id))).catch((e) => {
        if (e.code !== 'ENOENT') throw e
      })
    : del(fileKey(id))
export const removeMedia = (id) =>
  local
    ? unlink(join(dir, mediaKey(id))).catch((e) => {
        if (e.code !== 'ENOENT') throw e
      })
    : del(mediaKey(id)).catch(() => {})
export async function loadBlob() {
  const snapshot = await read(manifest)
  const raw = snapshot ? JSON.parse(snapshot.data.toString()) : {}
  const db = {
    ...raw,
    userProfessionalRoles: Array.isArray(raw.userProfessionalRoles)
      ? raw.userProfessionalRoles
      : [],
    orders: Array.isArray(raw.orders) ? raw.orders : [],
    users: Array.isArray(raw.users) ? raw.users : [],
    products: Array.isArray(raw.products) ? raw.products : [],
    requests: Array.isArray(raw.requests) ? raw.requests : [],
    buyerRequests: Array.isArray(raw.buyerRequests) ? raw.buyerRequests : [],
    reports: Array.isArray(raw.reports) ? raw.reports : [],
  }
  return {
    db,
    exists: Boolean(snapshot),
    save: () => write(manifest, JSON.stringify(db), snapshot?.etag),
  }
}

export async function load() {
  if (!process.env.URBANNEXCART_DB || process.env.URBANNEXCART_DB === 'blob')
    return loadBlob()
  check(
    process.env.URBANNEXCART_DB === 'supabase',
    503,
    'Unknown database setting.',
  )
  const { getState, commitState } = await import('./supabase.mjs')
  const { version, data: db } = await getState()
  check(
    Number.isSafeInteger(version) && version > 0 && Array.isArray(db?.users),
    503,
    'Complete the database import first.',
  )
  return {
    db,
    save: async () => {
      const next = await commitState(version, db)
      check(
        next === version + 1,
        409,
        'The marketplace changed. Refresh and try again.',
      )
    },
  }
}
