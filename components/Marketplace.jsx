'use client'
import { useEffect, useRef, useState } from 'react'
import {
  Search,
  ArrowRight,
  ArrowLeft,
  SlidersHorizontal,
  BookOpen,
  ShoppingBag,
  Store,
  Bookmark,
  Check,
  ChevronRight,
  CreditCard,
  Landmark,
  MessageCircle,
  Maximize2,
  Play,
  Plus,
  Sparkles,
  X,
  PanelTop,
  Box,
  Bot,
  LayoutGrid,
  Send,
  FileCheck2,
  ExternalLink,
} from 'lucide-react'
import { catalog, guides, packs, draft, money } from './catalog'
import { Cover, Hero, Mark, icons } from './Art'
import { Hub, Studio, Checkout, Contact, RequestForm } from './Orders'
const categories = {
  'All solutions': LayoutGrid,
  'ERP & software': Box,
  'Website templates': PanelTop,
  'AI tools': Sparkles,
  'AI agents': Bot,
}
function Modal({ children, close }) {
  const ref = useRef()
  useEffect(() => {
    let el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog ref={ref} aria-label="Marketplace dialog" onCancel={close}>
      <button aria-label="Close" className="x" onClick={close}>
        <X />
      </button>
      {children}
    </dialog>
  )
}
export default function Marketplace({
  assets,
  embedded = false,
  initial = 'home',
}) {
  const [view, set] = useState(initial),
    [filter, setFilter] = useState('All solutions'),
    [q, query] = useState(''),
    [sort, sortBy] = useState('Featured'),
    [saved, save] = useState([]),
    [modal, show] = useState(null),
    [orders, update] = useState([]),
    [log, addLog] = useState([]),
    [briefs, setBriefs] = useState([]),
    [listings, submit] = useState([]),
    [number, opt] = useState(''),
    [used, limit] = useState([]),
    [zoom, index] = useState(0)
  const [restored, restore] = useState(false)
  useEffect(() => {
    if (!embedded) return
    try {
      const data = JSON.parse(sessionStorage.getItem('waris:demov41') || '{}')
      if (Array.isArray(data.orders))
        update(
          data.orders
            .filter((o) => o.p && catalog.some((c) => o.p.id === c.id))
            .map((o) => ({ ...o, p: catalog.find((p) => p.id === o.p.id) })),
        )
      if (Array.isArray(data.log)) addLog(data.log)
      if (Array.isArray(data.used)) limit(data.used)
      if (Array.isArray(data.saved)) save(data.saved)
    } catch {}
    restore(true)
  }, [embedded])
  useEffect(() => {
    if (embedded && restored) {
      try {
        const safe = orders
          .filter((o) => !o.p.uploads)
          .map(({ key, p, mode, state, payout }) => ({
            key,
            p: { id: p.id },
            mode,
            state: state === 'In review' ? 'Awaiting receipt' : state,
            payout,
          }))
        sessionStorage.setItem(
          'waris:demov41',
          JSON.stringify({ orders: safe, log, used, saved }),
        )
      } catch {}
    }
  }, [embedded, restored, orders, log, used, saved])
  const Shell = embedded ? 'div' : 'main'
  const pic = (p, i) =>
    p.uploads?.[i] || assets?.images[p.id + i] || '/shots/' + p.id + i + '.webp'
  const products = [
    ...catalog,
    ...listings.filter((l) => l.state === 'Approved'),
  ]
  const product = products.find((p) => p.id === view)
  const balance = (p) =>
    log.reduce((b, l) => (l.id === p.id ? b + l.delta : b), 0)
  const go = (where, category = 'All solutions') => {
    show(null)
    setFilter(category)
    query('')
    index(0)
    set(where)
    location.hash = where
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    function sync() {
      const route = location.hash.slice(1) || location.pathname.split('/').pop()
      const page =
        (!location.hash && assets ? 'home' : null) ||
        {
          'ai-tools': 'ai',
          admin: 'review',
          library: 'browse',
          agents: 'agent',
          services: 'requests',
          blog: 'guides',
        }[route] ||
        route
      set(page || initial)
      index(0)
      show(null)
      window.scrollTo(0, 0)
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  const current = modal?.p || product
  const actions = {
    go,
    show,
    orders,
    update,
    log,
    addLog,
    balance,
    briefs,
    setBriefs,
    listings,
    submit,
    number,
    opt,
    pic,
    products,
    assets,
  }
  const buy = (p, method = 'online') => show({ type: 'checkout', p, method })
  const results = products.filter(
    (p) =>
      (view !== 'saved' || saved.includes(p.id)) &&
      (view !== 'ai' || p.credits) &&
      (filter === 'All solutions' || p.category === filter) &&
      q
        .toLowerCase()
        .trim()
        .split(/\s+/)
        .every((word) =>
          [
            p.name,
            p.category,
            p.intro,
            p.files,
            p.id === 'stock'
              ? 'retail shop erp business manage software inventory'
              : p.id === 'agent'
                ? 'automate workflow automation crm'
                : '',
          ]
            .join(' ')
            .toLowerCase()
            .includes(word),
        ),
  )
  if (sort !== 'Featured')
    results.sort(
      (a, b) => (a.price - b.price) * (sort === 'Low to high' ? 1 : -1),
    )
  function card(p) {
    const Icon = icons[p.id] || Box
    return (
      <article className="card" key={p.id}>
        <button
          className="visual"
          aria-label={'Preview ' + p.name}
          onClick={() => go(p.id)}
        >
          <Cover p={p} pic={pic} />
        </button>
        <button
          className="save"
          aria-label={'Save ' + p.name}
          aria-pressed={saved.includes(p.id)}
          onClick={() =>
            save(
              saved.includes(p.id)
                ? saved.filter((x) => x !== p.id)
                : [...saved, p.id],
            )
          }
        >
          <Bookmark
            size={18}
            fill={saved.includes(p.id) ? 'currentColor' : 'none'}
          />
        </button>
        <div className="body">
          <span className="label">
            <Icon size={15} />
            {p.category}
          </span>
          <h3>
            <button onClick={() => go(p.id)}>{p.name}</button>
          </h3>
          <p>{p.intro}</p>
          <div className="row price">
            <strong>{money(p.price)}</strong>
            <small>
              {p.credits ? '/ ' + p.credits + ' drafts' : 'one time'}
            </small>
          </div>
          <div className="row">
            <button className="link" onClick={() => go(p.id)}>
              {p.credits ? 'Try preview' : 'View solution'}{' '}
              <ArrowRight size={16} />
            </button>
            {p.credits && (
              <button className="soft end" onClick={() => buy(p)}>
                Buy credits
              </button>
            )}
          </div>
        </div>
      </article>
    )
  }
  const header =
    view === 'ai'
      ? 'AI tools & credits'
      : view === 'saved'
        ? 'Saved solutions'
        : view === 'home' && !q
          ? 'Featured solutions'
          : 'Explore solutions'
  const browse =
    ['home', 'ai', 'browse', 'saved'].includes(view) ||
    (!product &&
      !['orders', 'studio', 'review', 'requests', 'guides'].includes(view))
  return (
    <>
      {!embedded && (
        <header>
          <nav className="wrap">
            <button className="brand" onClick={() => go('home')}>
              <Mark />
              Waris <span>Digital Hub</span>
            </button>
            <div className="links">
              {[
                ['home', 'Marketplace'],
                ['ai', 'AI Tools'],
                ['agent', 'AI Agents'],
                ['requests', 'Services'],
                ['guides', 'Blog'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  className={
                    view === id || (view === 'browse' && id === 'home')
                      ? 'active'
                      : ''
                  }
                  onClick={() => go(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="row navend">
              <button
                aria-label="Saved"
                className="saved"
                onClick={() => go('saved')}
              >
                <Bookmark size={20} />
                {saved.length || ''}
              </button>
              <button className="orders" onClick={() => go('orders')}>
                <ShoppingBag size={18} />
                Orders{orders.length ? ' (' + orders.length + ')' : ''}
              </button>
              <button className="primary" onClick={() => go('studio')}>
                <Store size={17} />
                Studio
              </button>
            </div>
          </nav>
        </header>
      )}
      <Shell className="wrap vsection">
        {embedded && view !== 'home' && (
          <div className="spread vhead">
            <button className="link" onClick={() => go('home')}>
              ← Explore solutions
            </button>
            <button className="link" onClick={() => go('orders')}>
              Demo orders
            </button>
            <a className="link" href="/account">
              Staging account →
            </a>
          </div>
        )}
        {view === 'home' && (
          <section className="hero">
            <div>
              <span className="eyebrow">
                <i /> Digital solutions marketplace
              </span>
              <h1>
                What problem do
                <br />
                you want to <em>solve?</em>
              </h1>
              <p>
                Try software, templates and AI tools. Hire the original
                developer to make them yours.
              </p>
              <form
                className="search"
                onSubmit={(e) => {
                  e.preventDefault()
                  document
                    .querySelector('#results')
                    .scrollIntoView({ behavior: 'smooth' })
                }}
              >
                <Search />
                <input
                  aria-label="Search solutions"
                  type="search"
                  placeholder="Search by task or product"
                  value={q}
                  onChange={(e) => query(e.target.value)}
                />
                <button className="primary">
                  Search <ArrowRight size={17} />
                </button>
              </form>
              <div className="popular">
                Popular{' '}
                {['Inventory', 'Portfolio', 'Proposals', 'Automation'].map(
                  (v) => (
                    <button
                      key={v}
                      onClick={() => {
                        query(v === 'Proposals' ? 'proposal' : v)
                        setFilter('All solutions')
                        document
                          .querySelector('#results')
                          .scrollIntoView({ behavior: 'smooth' })
                      }}
                    >
                      {v}
                    </button>
                  ),
                )}
              </div>
              {embedded && (
                <a href="/store" className="link">
                  Browse the full store <ArrowRight size={17} />
                </a>
              )}
            </div>
            <Hero />
          </section>
        )}
        {browse && (
          <section id="results">
            <div className="spread">
              <h2>{header}</h2>
              <label className="sort">
                <SlidersHorizontal size={16} />
                <select
                  aria-label="Sort by price"
                  value={sort}
                  onChange={(e) => sortBy(e.target.value)}
                >
                  {['Featured', 'Low to high', 'High to low'].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            </div>
            {view === 'ai' ? (
              <p>
                One credit per draft. Try one free template per tool this
                session. All prices and purchases are simulated.
              </p>
            ) : (
              <div className="tabs">
                {Object.entries(categories).map(([name, Icon]) => (
                  <button
                    key={name}
                    aria-pressed={filter === name}
                    onClick={() => {
                      setFilter(name)
                      query('')
                    }}
                  >
                    <Icon size={16} />
                    {name}
                  </button>
                ))}
              </div>
            )}
            <div className="grid">
              {(embedded && view === 'home' && !q && filter === 'All solutions'
                ? results.slice(0, 3)
                : results
              ).map(card)}
            </div>
            {!results.length && (
              <section className="panel">
                <h3>
                  {view === 'saved'
                    ? 'Save a product to compare it later.'
                    : 'No matching solutions'}
                </h3>
                <button className="outline" onClick={() => go('home')}>
                  Browse all solutions
                </button>{' '}
                <button className="primary" onClick={() => go('requests')}>
                  Request a custom solution
                </button>
              </section>
            )}
            {embedded && view === 'home' && (
              <div className="spread" style={{ marginTop: 16 }}>
                <small>Sample prices · Demo checkout only</small>
                <button className="link" onClick={() => go('saved')}>
                  Saved demos ({saved.length})
                </button>
                <button className="link" onClick={() => go('browse')}>
                  Explore all demos →
                </button>
              </div>
            )}
            <section className="banner spread">
              <div>
                <h3>Need something built for your business?</h3>
                <p>Share your scope and budget with a developer.</p>
              </div>
              <button
                className="primary"
                onClick={() =>
                  embedded ? location.assign('/requests') : go('requests')
                }
              >
                Request a solution <ArrowRight size={18} />
              </button>
            </section>
          </section>
        )}
        {product && (
          <>
            <button
              className="back link"
              onClick={() => go(product.credits ? 'ai' : 'home')}
            >
              <ArrowLeft size={17} /> Back to{' '}
              {product.credits ? 'AI tools' : 'marketplace'}
            </button>
            <div className="split">
              <div>
                <span className="label">{product.category}</span>
                <h2>{product.name}</h2>
                <p>{product.intro}</p>
                {product.shots ? (
                  <>
                    <button
                      className="screen"
                      onClick={() => show({ type: 'zoom', p: product })}
                    >
                      <img src={pic(product, zoom)} alt={product.alt[zoom]} />
                      <Maximize2 />
                    </button>
                    <div className="tabs">
                      {product.shots.map((s, i) => (
                        <button
                          key={i}
                          aria-pressed={i === zoom}
                          onClick={() => index(i)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    <h3>Try this task</h3>
                    <p>{product.task}</p>
                    {product.url ? (
                      <a
                        className="primary"
                        rel="noreferrer"
                        target="_blank"
                        href={product.url}
                      >
                        Visit seller demo <ExternalLink size={16} />
                      </a>
                    ) : (
                      <button
                        className="primary"
                        onClick={() => show({ type: 'demo', p: product })}
                      >
                        <Play size={16} />
                        Open working demo
                      </button>
                    )}
                    <p>{product.limit}</p>
                    <h3>What's included</h3>
                    <p>
                      {product.files}. {product.license}. {product.support}.{' '}
                      {product.uploads
                        ? 'Review the seller’s setup instructions.'
                        : 'Open the HTML file in a modern browser. Refresh to reset.'}
                    </p>
                  </>
                ) : (
                  <TryTool
                    key={product.id}
                    p={product}
                    {...actions}
                    used={used}
                    limit={limit}
                  />
                )}
              </div>
              <aside className="panel">
                <small>Demo price · {product.version || 'v1.0'}</small>
                <h2>{money(product.price)}</h2>
                <p>
                  {product.credits
                    ? product.credits +
                      ' drafts · ' +
                      balance(product) +
                      ' credits left'
                    : product.license || 'One workflow · editable outline'}
                </p>
                <button className="primary wide" onClick={() => buy(product)}>
                  <CreditCard size={18} />
                  {product.credits ? 'Buy credits' : 'Buy online'}
                </button>
                <button
                  className="outline wide"
                  onClick={() => buy(product, 'bank')}
                >
                  <Landmark size={17} />
                  Pay seller by bank transfer
                </button>
                <small>Demo only. No money changes hands.</small>
                <hr />
                <h3>{product.uploads ? 'Studio seller' : 'Waris Studio'}</h3>
                <p>Ask the developer about setup or custom features.</p>
                <button
                  className="soft wide"
                  onClick={() => show({ type: 'brief', p: product })}
                >
                  Request customization <ArrowRight size={16} />
                </button>
                <button
                  className="link wide"
                  onClick={() => show({ type: 'contact', p: product })}
                >
                  <MessageCircle size={18} /> WhatsApp preview
                </button>
              </aside>
            </div>
          </>
        )}
        {view === 'orders' && (
          <>
            <p className="demoHint">
              Demo only. Use fictional details.{' '}
              {embedded
                ? 'This tab remembers sample orders and credits. Reattach proof after leaving the page.'
                : 'Refreshing resets all examples.'}
            </p>
            <Hub {...actions} />
          </>
        )}
        {['studio', 'review'].includes(view) && (
          <Studio {...actions} review={view === 'review'} />
        )}
        {view === 'requests' && <RequestForm {...actions} />}
        {view === 'guides' && (
          <>
            <h2>Practical guides</h2>
            <div className="grid">
              {guides.map(([id, title, a, b]) => (
                <article key={id} className="panel">
                  <BookOpen />
                  <h3>{title}</h3>
                  <p>{a}</p>
                  <p>{b}</p>
                  <button className="link" onClick={() => go(id)}>
                    Try this example <ArrowRight size={16} />
                  </button>
                </article>
              ))}
            </div>
          </>
        )}
      </Shell>
      {!embedded && (
        <footer className="wrap spread">
          {!assets && <a href="/account">Staging account</a>}
          <span>
            Waris Digital Hub · Interactive demo · Session resets on reload
          </span>
          <button className="link" onClick={() => go('review')}>
            Studio receipt review
          </button>
        </footer>
      )}
      {modal && (
        <Modal close={() => show(null)}>
          {modal.type === 'zoom' && (
            <>
              <img
                className="zoom"
                src={pic(current, zoom)}
                alt={current.alt[zoom]}
              />
              <div className="spread">
                <button
                  aria-label="Previous screenshot"
                  onClick={() =>
                    index(
                      (zoom + current.shots.length - 1) % current.shots.length,
                    )
                  }
                >
                  <ArrowLeft />
                </button>
                {current.shots[zoom]}
                <button
                  aria-label="Next screenshot"
                  onClick={() => index((zoom + 1) % current.shots.length)}
                >
                  <ArrowRight />
                </button>
              </div>
            </>
          )}
          {modal.type === 'demo' && (
            <>
              <h3>{current.name} · Sample data</h3>
              <iframe
                sandbox="allow-scripts"
                title="Try product"
                srcDoc={assets?.demos[current.id]}
                src={assets ? undefined : '/demos/' + current.id + '.html'}
              />
              <p>
                Close and reopen to reset. If the demo fails, use the screenshot
                gallery.
              </p>
            </>
          )}
          {modal.type === 'checkout' && <Checkout {...actions} {...modal} />}
          {modal.type === 'contact' && <Contact {...actions} p={current} />}
          {modal.type === 'brief' && <RequestForm {...actions} p={current} />}
        </Modal>
      )}
    </>
  )
}
function TryTool({ p, balance, addLog, used, limit }) {
  const [t, edit] = useState(p.example),
    [out, result] = useState(''),
    [ok, approve] = useState(false)
  function run(paid) {
    if (!t.trim()) return
    if (paid) {
      if (!balance(p)) return
      addLog((l) => [{ id: p.id, delta: -1, why: 'Draft generated' }, ...l])
    } else if (p.credits) limit((v) => [...v, p.id])
    approve(false)
    result(draft(p.id, t.trim()))
  }
  return (
    <div className="panel">
      <label>
        Try a fictional brief
        <textarea
          rows={3}
          maxLength={600}
          value={t}
          onChange={(e) => edit(e.target.value)}
        />
      </label>
      <div className="row wraprow">
        <button
          disabled={!t.trim() || used.includes(p.id)}
          className="primary"
          onClick={() => run(false)}
        >
          {used.includes(p.id) ? 'Free sample used' : 'Run free sample'}
        </button>
        {p.credits && (
          <button
            disabled={!t.trim() || !balance(p)}
            className="outline"
            onClick={() => run(true)}
          >
            Use 1 credit
          </button>
        )}
      </div>
      <p>Local template simulation. No model calls or external actions.</p>
      <div className="output" aria-live="polite">
        {out || 'Your sample output will appear here.'}
      </div>
      {out && !p.credits && (
        <button className="soft" disabled={ok} onClick={() => approve(true)}>
          {ok ? 'Approved locally · nothing sent' : 'Approve suggested action'}
        </button>
      )}
    </div>
  )
}
