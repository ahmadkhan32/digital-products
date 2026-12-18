'use client'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  CalendarDays,
  MessagesSquare,
  Workflow,
  Layers,
  Boxes,
  PanelTop,
  ArrowLeft,
  ArrowUpRight,
  CirclePlay,
  Search,
  Store,
} from 'lucide-react'
import { PreviewPayment } from './Purchase'
import { market } from './Offers'
import { uniqueProducts } from '../lib/unique-products.mjs'
import { money } from '../lib/market'
import { canBuyProduct, filterStoreProducts, storeFilters } from '../lib/store-filters.mjs'

const coverIcons = {
  flow: Workflow,
  reply: MessagesSquare,
  'weekly-status-template': CalendarDays,
  'meeting-to-action-prompts': Layers,
  'inventory-erp-demo': Boxes,
  'saas-dashboard-ui-kit': PanelTop,
}
function Cover({ slug }) {
  const Icon = coverIcons[slug]
  return (
    <figure className={'ucArt art-' + slug} aria-hidden="true">
      <Icon size={95} strokeWidth={1.45} />
    </figure>
  )
}

function Demo({ p }) {
  return (
    <div className="ucWrap ucSection">
      <a className="ucLink" href="#products">
        <ArrowLeft size={17} /> Back to products
      </a>
      <div className="ucDetail">
        <div>
          <span className="ucLabel">{p.category}</span>
          <h1>{p.title}</h1>
          <p>{p.description}</p>
          <div className="ucButtons">
            {p.demo && (
              <a className="ucButton" href={p.demo} rel="noreferrer">
                <CirclePlay size={18} /> Open live demo
              </a>
            )}
            {p.state === 'sale' && (
              <a className="ucButton" href={p.url}>
                Buy · {money(p.price, p.currency)} <ArrowUpRight size={17} />
              </a>
            )}
            {p.guide && (
              <a className="ucButton soft" href={'/blog/' + p.guide}>
                Read guide
              </a>
            )}
          </div>
          {p.state === 'sale' && (
            <p>
              Sold by {p.seller}. Choose a plan and submit payment details at
              checkout.{' '}
              {p.whatsapp && (
                <a className="ucLink" href={p.whatsapp}>
                  WhatsApp seller ↗
                </a>
              )}
            </p>
          )}
        </div>
        {p.image && <img src={p.image} alt={p.title + ' preview'} />}
      </div>
      {p.state !== 'sale' && (
        <PreviewPayment
          title={p.title}
          contact={p.seller}
          whatsapp={p.whatsapp}
        />
      )}
      <div className="reading">
        <h2>Project overview</h2>
        <ul>
          {p.contents.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
        {p.sample && (
          <>
            <h2>Example</h2>
            <blockquote>{p.sample}</blockquote>
          </>
        )}
        {p.plans?.map((plan) => (
          <p key={plan.label}>
            <strong>
              {plan.label} · {money(plan.price)}
            </strong>{' '}
            {plan.terms}
          </p>
        ))}
      </div>
    </div>
  )
}
export default function Storefront({ data }) {
  const [slug, select] = useState('')
  const params = useSearchParams()
  const filters = storeFilters(params)
  const { q, category, role, type } = filters
  const [searchText, setSearchText] = useState(q)
  useEffect(() => setSearchText(q), [q])
  const [sellers, received] = useState([])
  const [failure, fail] = useState(false)
  useEffect(() => {
    function changed() {
      select(location.hash.slice(1))
      window.scrollTo(0, 0)
    }
    select(location.hash.slice(1))
    window.addEventListener('hashchange', changed)
    market(null, '?catalog=1')
      .then((r) =>
        received(
          r.items.map((p) => ({
            ...p,
            roles: p.seller?.roles || [],
            displayName: p.seller?.displayName,
            seller: p.seller?.name ? '@' + p.seller.name : 'Independent creator',
            image: p.coverUrl,
            real: true,
          })),
        ),
      )
      .catch(() => fail(true))
    return () => window.removeEventListener('hashchange', changed)
  }, [])
  const p = data.items.find((x) => x.slug === slug)
  if (p) return <Demo p={p} />
  const all = uniqueProducts([...sellers, ...data.items])
  const availableRoles = [...new Set(sellers.flatMap((p) => p.roles))].sort()
  const categories = [...new Set(all.map((product) => product.category))].filter(Boolean).sort()
  const hits = filterStoreProducts(all, { ...filters, q: searchText })
  const hasFilters = Boolean(searchText || category || role || type)

  function updateFilter(key, value) {
    const next = new URLSearchParams(location.search)
    if (value) next.set(key, value)
    else next.delete(key)
    const search = next.toString()
    window.history.replaceState(null, '', '/store' + (search ? '?' + search : ''))
  }

  function clearFilters() {
    setSearchText('')
    window.history.replaceState(null, '', '/store')
  }

  return (
    <div className="ucWrap ucSection">
      <div className="ucRow">
        <h1>Marketplace</h1>
        <a href="/studio">
          <Store size={18} /> Sell a project
        </a>
      </div>
      <p>
        Try a demo or buy directly from a seller. Your ZIP unlocks once the
        payment is verified.
      </p>
      <div className="ucFilters">
        <label>
          <Search size={19} />
          <input
            type="search"
            aria-label="Search products"
            value={searchText}
            maxLength={120}
            onChange={(event) => {
              const value = event.target.value
              setSearchText(value)
              updateFilter('q', value)
            }}
            placeholder="Search products, creators or roles"
          />
        </label>
        <select
          aria-label="Category"
          value={category}
          onChange={(e) => updateFilter('category', e.target.value)}
        >
          <option value="">All categories</option>
          {category && !categories.includes(category) && <option>{category}</option>}
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select aria-label="Listing type" value={type}
          onChange={(e) => updateFilter('type', e.target.value)}>
          <option value="">All listing types</option>
          <option value="demo">Live demos</option>
          <option value="sale">Available to buy</option>
        </select>
        {(role || availableRoles.length > 0) && (
          <select
            aria-label="Professional role"
            value={role}
            onChange={(e) => updateFilter('role', e.target.value)}
          >
            <option value="">All seller roles</option>
            {role && !availableRoles.includes(role) && <option>{role}</option>}
            {availableRoles.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        )}
      </div>
      <div className="ucResults">
        <strong role="status">{hits.length} {hits.length === 1 ? 'product' : 'products'}</strong>
        {hasFilters && <button type="button" className="textlink" onClick={clearFilters}>Clear filters</button>}
      </div>
      {failure && (
        <p role="alert">
          Seller listings could not load. Please reload to try again.
        </p>
      )}
      {!hits.length && (
        <div className="ucEmptyStore">
          <h2>{type === 'sale' ? 'No products available to buy' : 'No matching products'}</h2>
          <p>{type === 'sale' ? 'Browse live demos or choose another category.' : 'Try a different search or category.'}</p>
          {type === 'sale' && <button type="button" className="ucButton soft"
            onClick={() => updateFilter('type', 'demo')}>Browse live demos</button>}
        </div>
      )}
      <div className="ucGrid" id="products">
        {hits.map((p, i) => (
          <article className="ucCard" key={p.real ? 'seller:' + p.id : 'catalog:' + (p.slug || p.url)}>
            <a
              className="storeCardMain"
              href={p.real ? '/marketplace/' + p.id : '#' + p.slug}
            >
              {p.state === 'preview' && coverIcons[p.slug] ? (
                <Cover slug={p.slug} />
              ) : (
                p.image && (
                  <img
                    src={p.image}
                    width="480"
                    height="300"
                    alt=""
                    loading={i < 3 ? 'eager' : 'lazy'}
                  />
                )
              )}
              <div>
                <span className="ucLabel">{p.category}</span>
                <h3>{p.title}</h3>
                <p>{p.seller}</p>
                <span className="ucLink">
                  {canBuyProduct(p)
                    ? money(p.price, p.currency)
                    : p.state === 'paused'
                      ? 'Sales paused'
                      : 'Project details'}{' '}
                  <ArrowUpRight size={17} />
                </span>
              </div>
            </a>
            <div className="storeActions">
              {(p.liveDemoUrl || p.demo) && (
                <a
                  className="ucLink"
                  href={p.liveDemoUrl || p.demo}
                  target="_blank"
                  rel="noreferrer"
                >
                  <CirclePlay size={16} />
                  Live demo
                </a>
              )}
              {p.whatsapp && (
                <a
                  className="ucLink whatsapp"
                  href={
                    p.real
                      ? 'https://wa.me/' +
                        p.whatsapp +
                        '?text=' +
                        encodeURIComponent(
                          'Hello, I am interested in ' + p.title,
                        )
                      : p.whatsapp
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp ↗
                </a>
              )}
              {p.real && canBuyProduct(p) && (
                <a
                  className="ucLink"
                  href={'/marketplace/' + p.id + '#purchase'}
                >
                  Buy now
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
