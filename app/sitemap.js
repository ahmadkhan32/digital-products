import { origin } from '../lib/meta'
import { resources, tools } from '../lib/catalog'
import { guides } from '../lib/guides'
export default function sitemap() {
  return [
    '',
    '/library',
    '/services',
    '/ai-tools',
    '/agents',
    '/tools',
    '/blog',
    '/about',
    '/contact',
    '/privacy',
    ...resources.map((x) => '/library/' + x.slug),
    ...tools.map((x) => '/tools/' + x.slug),
    ...guides.map((x) => '/blog/' + x.slug),
  ].map((path) => ({ url: origin + path }))
}
