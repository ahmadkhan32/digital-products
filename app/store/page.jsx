import Store from '../../components/WarisStore'
import { getStore } from '../../lib/waris-store.mjs'
import { meta } from '../../lib/meta'
import '../../components/waris.css'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export const metadata = meta(
  'Digital products, software demos and AI tools',
  'Try inventory software and website templates, compare AI tools and download free resources for client work.',
  '/store',
)

export default async function StorePage() {
  let data
  try {
    data = await getStore()
  } catch {
    return (
      <section className="frame inner">
        <h1>Store unavailable</h1>
        <p>The catalogue could not be loaded. Please try again later.</p>
        <a href="/library">Open the original library</a>
      </section>
    )
  }
  return <Store data={data} embedded />
}
