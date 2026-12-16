import { origin } from '../lib/meta'
export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: origin + '/sitemap.xml',
  }
}
