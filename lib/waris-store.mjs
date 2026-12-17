import { readCatalog } from './waris-catalog.mjs'
import samples from './store-samples.json' with { type:'json' }

const illustrations = new Set(['prompts','automation','hero','inbox','onboarding'])
function demoFor(item) {
  if (item.demo) return '/waris/demos/' + item.demo
  if (item.offer) return '/ai-tools?offer=' + encodeURIComponent(item.offer) + '#preview'
  if (item.preview && item.tool) return '/tools/' + encodeURIComponent(item.tool)
  return ''
}

// Use the supplied sample products only until the owner configures WordPress.
// Never turn a failed production request into a fake purchase or stale price.
export function sampleCatalog() {
  return {
    mode:'preview', store:'/store', studio:'/studio', account:'/account',
    items:samples.map(item => ({
      ...item,
      state:item.file ? 'free' : 'preview',
      price:item.price || 0,
      image:'/waris/art/' + item.art + (illustrations.has(item.art) ? '.webp' : '.png'),
      download:item.file ? '/waris/free/' + item.file : '',
      demo:demoFor(item),
      url:item.file ? '/library/' + encodeURIComponent(item.slug) : '',
      seller:'Waris Digital Hub', direct:false, whatsapp:'', plans:[]
    }))
  }
}
export async function getStore(site = process.env.WARIS_WP_URL, request = fetch) {
  if(!site) return sampleCatalog()
  return { mode:'wordpress', ...await readCatalog(site, request) }
}
