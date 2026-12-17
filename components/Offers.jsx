'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  PanelsTopLeft,
  CodeXml,
  MessagesSquare,
  Workflow,
  ArrowUpRight,
  ArrowRight,
  Bot,
  Mail,
  PenLine,
  Check,
  Download,
  Send,
  Palette,
  Plug,
  Images,
  Scale,
  Search,
  ExternalLink,
  LayoutGrid,
} from 'lucide-react'
import { plans, services, money } from '../lib/market'
import { subcategories } from '../lib/catalog'

export const groups = [
  ['Templates', PanelsTopLeft, 'kit'],
  ['Software', CodeXml, 'agent'],
  ['Prompt packs', MessagesSquare, 'prompt'],
  ['AI & automation', Workflow, 'automation'],
  ['UI/UX Design', LayoutGrid, 'kit'],
]

const icons = {
  layout: PanelsTopLeft,
  workflow: Workflow,
  bot: Bot,
  pencil: PenLine,
  mail: Mail,
  palette: Palette,
  plug: Plug,
  code: CodeXml,
}

export function CategoryStrip() {
  return (
    <div className="strip">
      <div className="frame categories">
        {groups.map(([label, Icon, color]) => (
          <Link
            key={label}
            href={'/library?category=' + encodeURIComponent(label)}
          >
            <i className={'toolicon ' + color}>
              <Icon size={21} />
            </i>
            {label}
            <ArrowUpRight size={16} />
          </Link>
        ))}
      </div>
    </div>
  )
}

export function OfferCards({ kind, selected, choose, limit }) {
  const ai = kind === 'ai'
  const list = ai ? plans : limit ? services.slice(0, limit) : services
  return (
    <div className="offergrid">
      {list.map((o, i) => {
        const Icon = icons[o.icon] || Workflow
        const body = (
          <>
            <div className="offerhead">
              <i
                className={
                  'toolicon ' + ['prompt', 'kit', 'automation'][i % 3]
                }
              >
                <Icon size={24} />
              </i>
              {selected === o.slug ? (
                <Check size={21} />
              ) : (
                <ArrowUpRight size={20} />
              )}
            </div>
            <h3>{o.title}</h3>
            <p>{o.description}</p>
            <div className="price">
              {!ai && <small>From </small>}
              {money(o.price)}{' '}
              <small>{ai ? ' / ' + o.runs + ' drafts' : ' / project'}</small>
            </div>
            <span className="textlink">
              {ai ? 'Try preview' : 'Build a brief'} <ArrowRight size={16} />
            </span>
          </>
        )
        const cls = 'offer ' + (selected === o.slug ? 'active' : '')
        return choose ? (
          <button
            type="button"
            aria-pressed={o.slug === selected}
            className={cls}
            onClick={() => choose(o.slug)}
            key={o.slug}
          >
            {body}
          </button>
        ) : (
          <Link
            className={cls}
            key={o.slug}
            href={
              (ai ? '/ai-tools' : '/services') + '?offer=' + o.slug + '#preview'
            }
          >
            {body}
          </Link>
        )
      })}
    </div>
  )
}

export async function market(payload, query = '') {
  const form = payload instanceof FormData
  const r = await fetch(
    '/api/market' + query,
    payload
      ? {
          method: 'POST',
          headers: {
            'X-Waris': '1',
            ...(form ? {} : { 'Content-Type': 'application/json' }),
          },
          body: form ? payload : JSON.stringify(payload),
        }
      : { cache: 'no-store' },
  )
  const result = await r
    .json()
    .catch(() => ({ error: 'Please retry in a moment.' }))
  if (!r.ok || result.error) throw Error(result.error || 'Please try again.')
  return result
}

function SendRequest({ id, body }) {
  const [status, setStatus] = useState('')
  async function send() {
    setStatus('Sending…')
    try {
      await market({ action: 'request', id, body })
      setStatus('Sent')
    } catch (e) {
      setStatus(e.message)
    }
  }
  if (status === 'Sent')
    return (
      <p role="status">
        Request sent.{' '}
        <Link className="textlink" href="/studio">
          Check replies in Seller studio →
        </Link>
      </p>
    )
  return (
    <div>
      <button
        type="button"
        className="btn primary"
        disabled={status === 'Sending…'}
        onClick={send}
      >
        <Send size={16} />
        Send request
      </button>
      {status && <p role="status">{status}</p>}
      {status.startsWith('Sign in') && (
        <Link className="textlink" href="/studio" target="_blank">
          Open sign-in in a new tab ↗
        </Link>
      )}
    </div>
  )
}

export function Preview({ kind }) {
  const ai = kind === 'ai'
  const options = ai ? plans : services
  const [slug, setSlug] = useState(options[0].slug)
  const [input, setInput] = useState('')
  const [date, setDate] = useState('')
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const offer = options.find((o) => o.slug === slug) || options[0]

  useEffect(() => {
    const v = new URLSearchParams(location.search).get('offer')
    if (options.some((o) => o.slug === v)) setSlug(v)
  }, [options])

  function choose(v) {
    if (busy) return
    setSlug(v)
    setInput('')
    setDate('')
    setResult('')
    setError('')
    history.replaceState(null, '', '?offer=' + v + '#preview')
    document.getElementById('preview').scrollIntoView({ behavior: 'smooth' })
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    setResult('')
    try {
      const r = await fetch('/api/workbench.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: ai ? 'plan-preview' : 'service-brief',
          fields: ai
            ? { brief: input, plan: slug }
            : { goal: input, date, service: slug },
        }),
      })
      const data = await r.json()
      if (!r.ok) throw Error(data.error)
      setResult(data.result)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <OfferCards kind={kind} selected={slug} choose={choose} />
      {ai&&<section className="stage-links"><small>One credit per draft · Test checkout only</small><Link href={'/orders#'+({proposal:'proposal',reply:'inbox',flow:'workflow'}[offer.slug])}>Buy credits for {offer.title} · demo →</Link><Link href="/orders">Credit history</Link></section>}
      <div id="preview" className="previewbox">
        <form onSubmit={submit} className="marketform">
          <span className="micro">
            {ai ? 'FREE TEMPLATE PREVIEW' : 'REQUEST A QUOTE'}
          </span>
          <h2>{offer.title}</h2>
          <p>
            {ai
              ? 'Try this free template. Use the demo checkout to see how credits work.'
              : offer.detail}
          </p>
          <label>
            {ai ? 'Try a fictional brief' : 'What do you need?'}
            <textarea
              required
              minLength={5}
              disabled={busy}
              maxLength={600}
              placeholder={
                offer.example ||
                'Describe the result you need, features, and tools you use.'
              }
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                setResult('')
              }}
            />
          </label>
          {ai ? (
            <button
              type="button"
              className="textlink"
              disabled={busy}
              onClick={() => {
                setInput(offer.example)
                setResult('')
              }}
            >
              Use example
            </button>
          ) : (
            <label>
              Target date
              <input
                placeholder="Within two weeks"
                required
                maxLength={60}
                value={date}
                disabled={busy}
                onChange={(e) => {
                  setDate(e.target.value)
                  setResult('')
                }}
              />
            </label>
          )}
          <button disabled={busy} className="btn primary">
            {busy ? 'Preparing…' : ai ? 'Preview draft' : 'Create brief'}{' '}
            <ArrowRight size={16} />
          </button>
          {error && <p role="alert">{error}</p>}
        </form>
        <div className="samplebox" aria-live="polite">
          <h3>{ai ? 'Sample output' : 'Your project brief'}</h3>
          {result ? (
            <>
              <pre>{result}</pre>
              <a
                className="textlink"
                href={
                  'data:text/plain;charset=UTF-8,' + encodeURIComponent(result)
                }
                download={slug + '.txt'}
              >
                <Download size={16} />
                Save text file
              </a>
              <p>
                {ai
                  ? 'Interested in the paid plan? Send a request for access when it opens.'
                  : 'Send this brief to the studio for a custom quote. Sign in first and leave out private details.'}
              </p>
              <SendRequest
                key={slug + result}
                id={slug}
                body={
                  ai
                    ? 'Please notify me here when the ' +
                      offer.title +
                      ' plan is available.'
                    : result
                }
              />
            </>
          ) : (
            <p>
              {ai
                ? 'Use the example or write a short request to see a draft here.'
                : 'Create a brief to download it or send it to the studio. Prices are estimates. Work starts only after you agree a quote.'}
            </p>
          )}
        </div>
      </div>
    </>
  )
}

export function Community({ active }) {
  const [items, setItems] = useState([])
  const [message, setMessage] = useState('')
  const [id, setId] = useState('')
  const [query, setQuery] = useState('')
  const [sub, setSub] = useState('All subcategories')
  const [priceBand, setPriceBand] = useState('all')
  const [sortBy, setSortBy] = useState('newest')
  const [compare, setCompare] = useState([])
  const [showCompare, setShowCompare] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    market(null, '?catalog=1')
      .then((d) => setItems(d.items))
      .catch(() => setError('Creator listings are temporarily unavailable.'))
  }, [])

  useEffect(() => {
    setSub('All subcategories')
  }, [active])

  const subOptions =
    active !== 'All products' && subcategories[active]
      ? subcategories[active]
      : [...new Set(items.map((x) => x.subcategory).filter(Boolean))]

  const q = query.trim().toLowerCase()
  const list = items
    .filter((p) => active === 'All products' || p.category === active)
    .filter((p) => sub === 'All subcategories' || p.subcategory === sub)
    .filter((p) => {
      if (priceBand === 'free') return p.price === 0
      if (priceBand === 'under-2000') return p.price > 0 && p.price <= 2000
      if (priceBand === '2000-5000') return p.price > 2000 && p.price <= 5000
      if (priceBand === '5000-plus') return p.price > 5000
      return true
    })
    .filter(
      (p) =>
        !q ||
        `${p.title} ${p.description} ${p.subcategory || ''} ${p.techStack || ''}`
          .toLowerCase()
          .includes(q),
    )
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price
      if (sortBy === 'price-desc') return b.price - a.price
      return (b.created || 0) - (a.created || 0)
    })

  function toggleCompare(pid) {
    setCompare((prev) =>
      prev.includes(pid)
        ? prev.filter((x) => x !== pid)
        : prev.length < 3
          ? [...prev, pid]
          : prev,
    )
  }

  const compared = items.filter((p) => compare.includes(p.id))

  return (
    <section className="community">
      <div className="sectionhead">
        <div>
          <h2>Creator marketplace</h2>
          <p>
            Verified seller products with original cover images and UI
            screenshots.
          </p>
        </div>
        <div className="studioactions">
          <Link className="btn secondary" href="/requests">
            Post a product request
          </Link>
          <Link className="btn primary" href="/studio">
            Sell your product <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {items.length > 0 && (
        <div className="mpcontrols">
          <label className="searchfield">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search seller templates, PHP scripts, n8n workflows…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <select
            aria-label="Filter by subcategory"
            className="mpselect"
            value={sub}
            onChange={(e) => setSub(e.target.value)}
          >
            <option>All subcategories</option>
            {subOptions.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            aria-label="Filter by PKR price"
            className="mpselect"
            value={priceBand}
            onChange={(e) => setPriceBand(e.target.value)}
          >
            <option value="all">All prices</option>
            <option value="free">Free</option>
            <option value="under-2000">Under PKR 2,000</option>
            <option value="2000-5000">PKR 2,000 – 5,000</option>
            <option value="5000-plus">PKR 5,000+</option>
          </select>
          <select
            aria-label="Sort listings"
            className="mpselect"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
          {compare.length > 0 && (
            <button
              type="button"
              className="btn secondary"
              onClick={() => setShowCompare((v) => !v)}
            >
              <Scale size={16} />
              {showCompare ? 'Hide comparison' : `Compare (${compare.length}/3)`}
            </button>
          )}
        </div>
      )}

      {showCompare && compared.length > 0 && (
        <div className="comparebox">
          <table>
            <thead>
              <tr>
                <th>Attribute</th>
                {compared.map((p) => (
                  <th key={p.id}>
                    <Link href={'/marketplace/' + p.id}>{p.title}</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Price</td>
                {compared.map((p) => (
                  <td key={p.id}>{money(p.price)}</td>
                ))}
              </tr>
              <tr>
                <td>Category</td>
                {compared.map((p) => (
                  <td key={p.id}>
                    {p.category}
                    {p.subcategory ? ` · ${p.subcategory}` : ''}
                  </td>
                ))}
              </tr>
              <tr>
                <td>Tech stack</td>
                {compared.map((p) => (
                  <td key={p.id}>{p.techStack || 'Standard files'}</td>
                ))}
              </tr>
              <tr>
                <td>Licence</td>
                {compared.map((p) => (
                  <td key={p.id}>{p.license}</td>
                ))}
              </tr>
              <tr>
                <td>UI Gallery</td>
                {compared.map((p) => (
                  <td key={p.id}>{p.screenshots?.length || 0} screenshots</td>
                ))}
              </tr>
              <tr>
                <td>Seller</td>
                {compared.map((p) => (
                  <td key={p.id}>@{p.seller?.name}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <div className="mpgrid">
        {list.map((p) => (
          <article className="listingcard" key={p.id}>
            <Link href={'/marketplace/' + p.id} className="listingmedia">
              {p.coverUrl ? (
                <img src={p.coverUrl} alt={p.title} />
              ) : (
                <div className="art paper software">
                  <div>
                    <CodeXml />
                    <b>{p.category}</b>
                  </div>
                </div>
              )}
              {p.screenshots?.length > 0 && (
                <span className="shotbadge">
                  <Images size={13} /> {p.screenshots.length} UI screens
                </span>
              )}
            </Link>
            <div className="listingbody">
              <div className="tagrow">
                <span className="tag">{p.category}</span>
                {p.subcategory && (
                  <span className="tag neutral">{p.subcategory}</span>
                )}
              </div>
              <h3>
                <Link href={'/marketplace/' + p.id}>{p.title}</Link>
              </h3>
              <p>{p.problemSolved || p.description}</p>
              {p.screenshots?.length > 0 && (
                <div className="miniStrip">
                  {p.screenshots.slice(0, 4).map((s, idx) => (
                    <img
                      key={s.id || idx}
                      src={s.url}
                      alt={s.caption || 'UI screenshot'}
                    />
                  ))}
                </div>
              )}
              <div className="listingmeta">
                <strong>{money(p.price)}</strong>
                <Link
                  className="sellerlink"
                  href={'/sellers/' + encodeURIComponent(p.seller?.name || '')}
                >
                  by @{p.seller?.name}
                </Link>
              </div>
              <div className="listingactions">
                <Link className="btn primary" href={'/marketplace/' + p.id}>
                  View UI &amp; details <ArrowRight size={15} />
                </Link>
                {p.liveDemoUrl && (
                  <a
                    className="btn secondary"
                    href={p.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                  >
                    Demo <ExternalLink size={14} />
                  </a>
                )}
                <button
                  type="button"
                  className="textlink"
                  onClick={() => {
                    setId(id === p.id ? '' : p.id)
                    setMessage('')
                  }}
                >
                  Quick message
                </button>
                <label className="comparecheck">
                  <input
                    type="checkbox"
                    checked={compare.includes(p.id)}
                    onChange={() => toggleCompare(p.id)}
                  />
                  Compare
                </label>
              </div>
              {id === p.id && (
                <div className="marketform">
                  <label>
                    Ask @{p.seller?.name} about compatibility or a licence
                    <textarea
                      maxLength="700"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Use at least 10 characters. Leave out private details."
                    />
                  </label>
                  {message.trim().length >= 10 && (
                    <SendRequest id={p.id} body={message} />
                  )}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      <p className="communityfoot">
        {error ||
          (!list.length
            ? 'No reviewed seller listings in this selection yet. '
            : 'Creator listings are direct B2C/C2C inquiries. ')}
        <Link className="textlink" href="/studio">
          Submit your product <ArrowRight size={16} />
        </Link>
      </p>
    </section>
  )
}
