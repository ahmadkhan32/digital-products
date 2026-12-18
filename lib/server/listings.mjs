import { check } from './storage.js'
import { ALLOWED_CATEGORIES } from './market-helpers.js'
const limits = {
  title: 80,
  description: 1000,
  category: 32,
  subcategory: 60,
  license: 60,
  techStack: 120,
  problemSolved: 300,
  installNotes: 400,
  version: 24,
  supportPeriod: 80,
  liveDemoUrl: 200,
  demoVideoUrl: 200,
}
export function validateListing(fields) {
  const product = { price: fields.price }
  for (const [key, max] of Object.entries(limits)) {
    const v = typeof fields[key] === 'string' ? fields[key].trim() : ''
    check(
      v.length <= max && v.length >= ({ title: 4, description: 24 }[key] || 0),
      422,
      'Check your ' + key + ' field.',
    )
    product[key] = v
  }
  check(
    fields.rights === true &&
      Number.isInteger(fields.price) &&
      fields.price > 0 &&
      fields.price <= 500000,
    422,
    'Confirm ownership and select a whole price from 1 to 500,000.',
  )
  check(
    ALLOWED_CATEGORIES.includes(product.category),
    422,
    'Choose a valid category.',
  )
  check(
    [
      'Commercial (single project)',
      'Personal use',
      'Extended (multi-client)',
      'MIT / Open source',
    ].includes(product.license),
    422,
    'Choose a valid licence.',
  )
  if (product.demoVideoUrl) {
    let url
    try {
      url = new URL(product.demoVideoUrl)
    } catch {}
    check(
      url?.protocol === 'https:' &&
        !url.username &&
        !url.password &&
        !/\.(zip|7z|rar)(\/|$)/i.test(url.pathname),
      422,
      'Add an HTTPS video URL.',
    )
  }
  return { product }
}
