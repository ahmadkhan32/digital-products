import { origin } from '../lib/meta'
import { resources, tools } from '../lib/catalog'
import { guides } from '../lib/guides'
import { serviceDivisions, serviceHref } from '../lib/services.mjs'
export default function sitemap() {
  return [
    '',
    '/store',
    '/library',
    '/requests',
    '/services',
    ...serviceDivisions.map(({ slug }) => serviceHref(slug)),
    '/ai-tools',
    '/agents',
    '/tools',
    '/blog',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
    ...resources.map((x) => '/library/' + x.slug),
    ...tools.map((x) => '/tools/' + x.slug),
    ...guides.map((x) => '/blog/' + x.slug),
  ].map((path) => ({ url: origin + path }))
}
