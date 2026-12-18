import { available } from './gateways.mjs'
import { publicRoles } from './accounts.mjs'
import { hash, check, Problem, remove, removeMedia } from './storage.js'

export const ALLOWED_CATEGORIES = [
  'Templates',
  'Software',
  'Prompt packs',
  'AI & automation',
  'UI/UX Design',
]

export function detectImage(bytes) {
  if (
    bytes.length >= 24 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  )
    return { ext: 'png', mime: 'image/png' }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  )
    return { ext: 'jpg', mime: 'image/jpeg' }
  if (
    bytes.length >= 16 &&
    bytes.subarray(0, 4).toString('ascii') === 'RIFF' &&
    bytes.subarray(8, 12).toString('ascii') === 'WEBP'
  )
    return { ext: 'webp', mime: 'image/webp' }
  return null
}

export async function parseImage(file, label, maxBytes = 750 * 1024) {
  check(
    file instanceof File && file.size > 0 && file.size <= maxBytes,
    422,
    `Upload a valid ${label} image (PNG, JPG or WebP, max ${Math.round(maxBytes / 1024)} KB).`,
  )
  const bytes = Buffer.from(await file.arrayBuffer())
  const meta = detectImage(bytes)
  check(meta, 422, `The ${label} must be a real PNG, JPG or WebP image.`)
  return { bytes, ...meta }
}

export function textField(raw, min, max, label = 'entry') {
  const s = typeof raw === 'string' ? raw.trim() : ''
  check(
    s.length >= min && s.length <= max,
    422,
    `Check the length of your ${label} (${min}–${max} characters).`,
  )
  return s
}

export function optionalUrl(raw) {
  const s = typeof raw === 'string' ? raw.trim() : ''
  if (!s) return ''
  check(
    s.length <= 200 && /^https?:\/\/[a-z0-9.-]+/i.test(s),
    422,
    'Enter a valid http:// or https:// URL.',
  )
  return s
}

export function sellerSummary(owner, db) {
  if (!owner) {
    return {
      id: '',
      name: 'creator',
      headline: 'Independent creator',
      verified: false,
    }
  }
  return {
    id: owner.id,
    name: owner.name,
    displayName: owner.displayName || owner.name,
    roles: publicRoles(db, owner),
    headline: owner.profile?.headline || 'Independent creator',
    skills: owner.profile?.skills || '',
    verified: db.products.some(
      (p) => p.owner === owner.id && p.status === 'Approved',
    ),
  }
}

export function formatProduct(p, db) {
  const owner = db.users.find((u) => u.id === p.owner)
  const methods = available(p.owner)
  const number =
    p.payments?.number ||
    (owner?.profile?.whatsappOptIn ? owner.profile.whatsapp : '')
  const contact = hash(p.owner + ':' + number)
  return {
    id: p.id,
    title: p.title,
    category: p.category,
    subcategory: p.subcategory || '',
    price: p.price,
    currency: p.payments?.currency || 'PKR',
    stripeEnabled: !!p.payments?.stripe && methods.stripe,
    paypalEnabled: !!p.payments?.paypal && methods.paypal,
    paypalLinkEnabled: !!p.payments?.paypalLink,
    sandbox: methods.sandbox,
    bankEnabled: !!p.payments?.bank,
    gatewayEnabled: !!p.payments?.gateway,
    setupPrice: p.payments?.plus || 0,
    license: p.license || 'Commercial (single project)',
    techStack: p.techStack || '',
    problemSolved: p.problemSolved || '',
    installNotes: p.installNotes || '',
    version: p.version || '1.0.0',
    supportPeriod: p.supportPeriod || '14 days via Urbannexcart messages',
    liveDemoUrl: p.liveDemoUrl || '',
    demoVideoUrl: p.demoVideoUrl || '',
    description: p.description,
    ext: p.ext,
    size: p.size,
    created: p.created,
    coverUrl: p.cover ? '/api/market?media=' + p.cover.id : null,
    screenshots: (p.screenshots || []).map((s) => ({
      id: s.id,
      url: '/api/market?media=' + s.id,
      caption: s.caption || '',
    })),
    seller: sellerSummary(owner, db),
    whatsapp:
      p.status === 'Approved' &&
      owner &&
      /^[1-9][0-9]{7,14}$/.test(number) &&
      (p.contactHash === contact ||
        (process.env.WARIS_VERIFIED_WHATSAPP_HASHES || '')
          .split(',')
          .includes(contact))
        ? number
        : null,
  }
}

export function formatBuyerRequest(br, viewerId, administrator = false) {
  return {
    id: br.id,
    title: br.title,
    category: br.category,
    budget: br.budget,
    timeline: br.timeline,
    details: br.details,
    status: br.status || 'Open',
    authorName: br.authorName || 'buyer',
    created: br.created,
    proposalCount: (br.proposals || []).length,
    proposals: (br.proposals || []).filter((pr) =>
      administrator || (viewerId && (br.owner === viewerId || pr.sellerId === viewerId)),
    ).map((pr) => ({
      selected: br.selectedProposalId === pr.id,
      id: pr.id,
      sellerName: pr.sellerName,
      sellerHeadline: pr.sellerHeadline || 'Creator',
      price: pr.price,
      deliveryDays: pr.deliveryDays,
      message: pr.message,
      productId: pr.productId || '',
      productTitle: pr.productTitle || '',
      created: pr.created,
    })),
  }
}

export async function deleteProductBlobs(item) {
  const ops = [remove(item.id)]
  if (item.cover?.id) ops.push(removeMedia(item.cover.id))
  for (const s of item.screenshots || []) {
    if (s?.id) ops.push(removeMedia(s.id))
  }
  await Promise.allSettled(ops)
}

export function findMedia(db, mediaId) {
  for (const p of db.products) {
    if (p.cover?.id === mediaId) return { product: p, media: p.cover }
    const shot = (p.screenshots || []).find((s) => s.id === mediaId)
    if (shot) return { product: p, media: shot }
  }
  return null
}

export function safeTextCheck(ext, bytes) {
  if (ext === 'zip') {
    check(
      bytes.length >= 22 &&
        bytes.readUInt32LE() === 0x04034b50 &&
        bytes.lastIndexOf(Buffer.from('504b0506', 'hex')) >= 0,
      422,
      'Use a valid ZIP archive.',
    )
    return
  }
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    if (!text.trim() || text.includes('\0')) throw new Error()
    if (ext === 'json') JSON.parse(text)
  } catch {
    throw new Problem(422, 'Use a readable UTF-8 text file or valid JSON.')
  }
}
