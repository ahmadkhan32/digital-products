'use client'
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  CirclePlay,
  Search,
  Store,
} from 'lucide-react'
import { PreviewPayment } from './Purchase'
import { market } from './Offers'
import { money } from '../lib/market'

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
                <CirclePlay size={18} /> Try demo
              </a>
            )}
            {p.state === 'sale' && (
              <a className="ucButton" href={p.url}>
                Buy · {money(p.price)} <ArrowUpRight size={17} />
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
  const [q, query] = useState('')
  const [category, set] = useState('')
  const [sort, order] = useState('')
  const [source, selectSource] = useState('')
  const [role, filterRole] = useState('')
  const [sellers, received] = useState([])
  const [failure, fail] = useState(false)
  useEffect(() => {
    function changed() {
      select(location.hash.slice(1))
      window.scrollTo(0, 0)
    }
    query(new URLSearchParams(location.search).get('q') || '')
    changed()
    window.addEventListener('hashchange', changed)
    market(null, '?catalog=1')
      .then((r) =>
        received(
          r.items.map((p) => ({
            ...p,
            roleTags: p.seller.professionalRoles || [],
            seller: '@' + p.seller.name,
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
  const all = Array.from(
    new Map(
      [...sellers, ...data.items].map((p) => [
        p.real ? 'seller:' + p.id : 'demo:' + (p.slug || p.id),
        p,
      ]),
    ).values(),
  )
  const tags = [...new Set(sellers.flatMap((p) => p.roleTags))].sort()
  const hits = all.filter(
    (p) =>
      (!source || (source === 'seller' ? p.real : !p.real)) &&
      (!category || p.category === category) &&
      (!role || p.roleTags?.includes(role)) &&
      [
        p.seller,
        p.title,
        p.category,
        p.description,
        p.techStack,
        ...(p.roleTags || []),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  )
  if (sort)
    hits.sort((a, b) =>
      sort === 'recent'
        ? (b.created || 0) - (a.created || 0)
        : sort === 'name'
          ? a.title.localeCompare(b.title)
          : (sort === 'low' ? 1 : -1) *
            ((Number(a.price) || 0) - (Number(b.price) || 0)),
    )
  return (
    <div className="ucWrap ucSection">
      <div className="ucRow">
        <h1>Marketplace</h1>
        <a href="/studio?signup=seller">
          <Store size={18} /> Sell a project
        </a>
      </div>
      <p>
        Search by project, technology or creator. Open a demo to see how the
        product works.
      </p>
      <div className="ucFilters">
        <label>
          <Search size={19} />
          <input
            type="search"
            aria-label="Search products"
            value={q}
            onChange={(e) => query(e.target.value)}
            placeholder="Search products or sellers"
          />
        </label>
        <select
          aria-label="Category"
          value={category}
          onChange={(e) => set(e.target.value)}
        >
          <option value="">All categories</option>
          {[...new Set(all.map((x) => x.category))].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Sort results"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          <option value="">Recommended</option>
          <option value="recent">Newest listings</option>
          <option value="name">Title A–Z</option>
          <option value="low">Price low to high</option>
          <option value="high">Price high to low</option>
        </select>
        {sellers.length > 0 && (
          <select
            aria-label="Source"
            value={source}
            onChange={(e) => selectSource(e.target.value)}
          >
            <option value="">All sources</option>
            <option value="seller">Independent sellers</option>
            <option value="catalog">Store catalogue</option>
          </select>
        )}
        {tags.length > 0 && (
          <select
            aria-label="Professional role"
            value={role}
            onChange={(e) => filterRole(e.target.value)}
          >
            <option value="">All professional roles</option>
            {tags.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        )}
      </div>
      <p className="matchCount" role="status">
        {hits.length} {hits.length === 1 ? 'result' : 'results'}
      </p>
      {failure && (
        <p role="alert">
          Seller listings could not load. Please reload to try again.
        </p>
      )}
      {!hits.length && (
        <p>
          No matches.{' '}
          <button
            className="ucButton soft"
            onClick={() => {
              query('')
              set('')
              filterRole('')
              order('')
              selectSource('')
            }}
          >
            Reset filters
          </button>
        </p>
      )}
      <div className="ucGrid">
        {hits.map((p, i) => (
          <a
            className="ucCard"
            key={p.id || p.slug}
            href={p.real ? '/marketplace/' + p.id : '#' + p.slug}
          >
            {p.image && (
              <img
                src={p.image}
                width="480"
                height="300"
                alt=""
                loading={i < 3 ? 'eager' : 'lazy'}
              />
            )}
            <div>
              <span className="ucLabel">{p.category}</span>
              <h3>{p.title}</h3>
              <p>{p.seller}</p>
              {p.roleTags?.length > 0 && (
                <small>{p.roleTags.slice(0, 3).join(' · ')}</small>
              )}
              <span className="ucLink">
                {p.real || p.state === 'sale'
                  ? money(p.price)
                  : p.state === 'paused'
                    ? 'Sales paused'
                    : 'View demo'}{' '}
                <ArrowUpRight size={17} />
              </span>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
