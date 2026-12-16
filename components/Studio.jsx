'use client'
import Link from 'next/link'
import { useEffect, useState, useRef } from 'react'
import {
  ArrowRight,
  Bot,
  Package,
  CloudUpload,
  Plus,
  Mail,
  Store,
  CheckCircle2,
  LogOut,
  X,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react'
import { groups, market } from './Offers'
import { money } from '../lib/market'
import { categories } from '../lib/catalog'
const sample = [
  {
    id: '1',
    category: 'Templates',
    title: 'Minimal Studio Portfolio',
    price: 799,
    status: 'Pending',
    description:
      'One-page responsive portfolio with a project spotlight, editable colours and a handover checklist.',
    ext: 'zip',
  },
  {
    id: '2',
    category: 'AI & automation',
    title: 'Client Intake Workflow',
    price: 1200,
    status: 'Approved',
    description:
      'A guided workflow that sorts new client enquiries and prepares a review list.',
    ext: 'json',
  },
  {
    id: '3',
    category: 'Prompt packs',
    title: 'Product Copy Prompts',
    price: 499,
    status: 'Pending',
    description:
      'Twelve structured prompts for small store owners writing their first product descriptions.',
    ext: 'md',
  },
]
function Auth({ config, run, busy, review }) {
  const [signup, toggle] = useState(false),
    google = useRef(null),
    handler = useRef(run)
  useEffect(() => {
    handler.current = run
  })
  useEffect(() => {
    if (!config.google) return
    function init() {
      if (!google.current || !window.google?.accounts) return
      window.google.accounts.id.initialize({
        client_id: config.google,
        callback: ({ credential }) =>
          handler.current({ action: 'google', credential }),
      })
      window.google.accounts.id.renderButton(google.current, {
        theme: 'outline',
        size: 'large',
        width: 270,
      })
    }
    if (window.google?.accounts) {
      init()
      return
    }
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.async = true
    s.onload = init
    document.head.append(s)
    return () => s.remove()
  }, [config.google])
  return (
    <div className="authgrid">
      <div className="studiointro">
        <span className="eyebrow">
          <Store size={15} />
          {review ? 'ADMIN ACCESS' : 'SELLER STUDIO'}
        </span>
        <h1>{review ? 'Review submissions.' : 'Share what you build.'}</h1>
        <p>
          {review
            ? 'Only the assigned administrator can review real listings and answer service requests.'
            : 'List templates, software, prompts and automations. Track reviews and answer buyer questions in one place.'}
        </p>
        <a
          className="textlink"
          href={(review ? '/admin' : '/studio') + '?demo=1'}
        >
          Explore the {review ? 'admin' : 'seller'} demo{' '}
          <ArrowRight size={17} />
        </a>
        <img src="/art/onboarding.webp" alt="" width="764" height="508" />
      </div>
      <form
        className="marketform authpanel"
        onSubmit={(e) => {
          e.preventDefault()
          run({
            action: signup ? 'signup' : 'login',
            ...Object.fromEntries(new FormData(e.target)),
          })
        }}
      >
        <h2>{signup ? 'Create an account' : 'Sign in'}</h2>
        {!review && (
          <p>
            {signup ? 'Already registered? ' : 'New here? '}
            <button
              type="button"
              className="textlink"
              onClick={() => toggle(!signup)}
            >
              {signup ? 'Sign in' : 'Create account'}
            </button>
          </p>
        )}
        {config.google ? (
          <div ref={google} />
        ) : (
          <small>
            Google sign-in is awaiting setup. Use a username and password.
          </small>
        )}
        <label>
          Username
          <input
            required
            autoComplete="username"
            name="name"
            maxLength={24}
            minLength={4}
            placeholder="studio_name"
          />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            required
            autoComplete={signup ? 'new-password' : 'current-password'}
            minLength={12}
            maxLength={128}
            placeholder="12 or more characters"
          />
        </label>
        {signup && (
          <small>
            Keep a secure copy of your login. Password recovery is unavailable
            during the pilot. Signing in replaces any previous session.
          </small>
        )}
        <button className="btn primary" disabled={busy || !config.ready}>
          {signup ? 'Create account' : 'Sign in'}
          <ArrowRight size={17} />
        </button>
        {!config.ready && <p>Account storage is temporarily unavailable.</p>}
        <small>
          Review how we store your files and session in our{' '}
          <Link href="/privacy">privacy notice</Link>.
        </small>
      </form>
    </div>
  )
}
function ProductForm({ onSend, close, busy, demo }) {
  const [title, setTitle] = useState(''),
    [price, setPrice] = useState('499'),
    [category, setCategory] = useState('Templates'),
    [fileName, setFile] = useState('')
  const [, Icon, color] = groups.find((g) => g[0] === category)
  return (
    <div className="uploadgrid">
      <form
        className="marketform authpanel"
        onSubmit={(e) => {
          e.preventDefault()
          onSend(new FormData(e.target))
        }}
      >
        <div className="offerhead">
          <h2>New product</h2>
          <button type="button" aria-label="Cancel upload" onClick={close}>
            <X />
          </button>
        </div>
        <label>
          Product title
          <input
            required
            name="title"
            minLength={4}
            maxLength={80}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Studio portfolio template"
          />
        </label>
        <div className="pair">
          <label>
            Category
            <select
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Price in PKR
            <input
              name="price"
              type="number"
              min="0"
              max="100000"
              step="1"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </label>
        </div>
        <label>
          Description
          <textarea
            required
            name="description"
            minLength="24"
            maxLength="650"
            placeholder="Explain what is included, compatibility and licence terms."
          />
        </label>
        <label className="drop">
          <CloudUpload />
          {fileName || 'Choose product file'}
          <small>
            ZIP, MD, TXT, CSV or JSON · 2 MB max. Use ZIP for software source.
          </small>
          <input
            required={!demo}
            type="file"
            accept=".zip,.md,.txt,.json,.csv"
            name="file"
            onChange={(e) => setFile(e.target.files[0]?.name || '')}
          />
        </label>
        <label className="rights">
          <input type="checkbox" name="rights" required />I own the rights to
          share these files. They contain no private data, credentials or
          installers.
        </label>
        <button className="btn primary" disabled={busy}>
          {demo ? 'Preview submission' : 'Submit for review'}
          <ArrowRight size={16} />
        </button>
      </form>
      <div className="sidecard">
        <span className="micro">LISTING PREVIEW</span>
        <div className={'previewtile ' + color}>
          <Icon size={58} />
        </div>
        <span className="tag">{category}</span>
        <h3>{title || 'Your product title'}</h3>
        <strong>{money(price)}</strong>
        <p>
          Only approved listing details appear in the marketplace. Files stay
          private. Purchases are disabled during the pilot.
        </p>
      </div>
    </div>
  )
}
export default function Studio({ review = false }) {
  const [state, setState] = useState(null),
    [demo, setDemo] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [tab, setTab] = useState('Products'),
    [notice, setNotice] = useState('')
  useEffect(() => {
    if (new URLSearchParams(location.search).get('demo') === '1') {
      setDemo(true)
      setState({
        user: { name: 'demo_studio', admin: review },
        products: sample.map((p) => ({ ...p, mine: !review })),
        requests: [
          {
            id: 'sample',
            incoming: true,
            title: 'Template setup',
            body: 'Can you adapt the portfolio layout for a small design studio?',
          },
        ],
      })
      return
    }
    market()
      .then(setState)
      .catch((e) => setError(e.message))
  }, [review])
  function change(value) {
    setTab(value)
    setError('')
    setNotice('')
  }
  async function run(data) {
    if (busy) return
    setError('')
    setNotice('')
    setBusy(true)
    try {
      const upload = data instanceof FormData
      let result
      if (demo) {
        let { products, requests } = state
        if (upload)
          products = [
            {
              ...Object.fromEntries(data),
              file: undefined,
              id: String(Date.now()),
              status: 'Pending',
              mine: true,
              ext: 'demo',
            },
            ...products,
          ]
        if (data.action === 'withdraw')
          products = products.filter((p) => p.id !== data.id)
        if (data.action === 'review')
          products = products.map((p) =>
            p.id === data.id
              ? { ...p, status: data.status, note: data.note }
              : p,
          )
        if (data.action === 'respond')
          requests = requests.map((r) =>
            r.id === data.id ? { ...r, answer: data.answer } : r,
          )
        result = { ...state, products, requests }
      } else result = await market(data)
      setState(result)
      if (upload) {
        change('Products')
        setNotice(
          demo
            ? 'Demo listing added to this page.'
            : 'Submitted for review. Your file is private.',
        )
      } else if (
        ['review', 'respond', 'withdraw', 'close'].includes(data.action)
      )
        setNotice(demo ? 'Demo updated.' : 'Changes saved.')
      else if (!result.user) change('Products')
      window.scrollTo(0, 0)
    } catch (e) {
      setError(e.message)
      window.scrollTo(0, 0)
    } finally {
      setBusy(false)
    }
  }
  const u = state?.user,
    products = state?.products?.filter((p) => review || p.mine) || [],
    requests =
      state?.requests?.filter((r) =>
        review ? !r.to : r.owner === u?.id || r.to === u?.id || demo,
      ) || []
  return (
    <div className="studiobg">
      <div className="frame studio">
        {error && (
          <div className="alert" role="alert">
            {error} <a href={review ? '/admin' : '/studio'}>Reload</a>
          </div>
        )}
        {notice && (
          <div role="status" className="notice">
            {notice}
          </div>
        )}
        {!state ? (
          <h1>Opening studio…</h1>
        ) : !u ? (
          <Auth config={state} run={run} busy={busy} review={review} />
        ) : review && !u.admin ? (
          <>
            <h1>Administrator access required</h1>
            <p>This account has seller access.</p>
            <Link className="textlink" href="/studio">
              Return to Seller studio
            </Link>
          </>
        ) : (
          <>
            {demo && (
              <div className="demonote">
                Interactive demo · Sample data only. Changes disappear on
                refresh. <a href={review ? '/admin' : '/studio'}>Exit demo</a>
              </div>
            )}
            <div className="studiohead">
              <div>
                <span className="micro">
                  {review ? 'MODERATION' : 'CREATOR WORKSPACE'} / @{u.name}
                </span>
                <h1>{review ? 'Admin dashboard' : 'Seller studio'}</h1>
              </div>
              <div className="studioactions">
                {!review && (
                  <button className="btn primary" onClick={() => change('New')}>
                    <Plus size={19} />
                    Add product
                  </button>
                )}
                {demo ? (
                  <a
                    className="btn secondary"
                    href={(review ? '/studio' : '/admin') + '?demo=1'}
                  >
                    {review ? 'Seller demo' : 'Admin demo'}
                    <ChevronRight size={16} />
                  </a>
                ) : (
                  <button
                    disabled={busy}
                    onClick={() => run({ action: 'logout' })}
                    className="textlink"
                  >
                    <LogOut size={16} />
                    Sign out
                  </button>
                )}
              </div>
            </div>
            {tab === 'New' ? (
              <ProductForm
                demo={demo}
                busy={busy}
                onSend={run}
                close={() => change('Products')}
              />
            ) : (
              <>
                <div className="stats">
                  {[
                    [Package, products.length, 'Total products', 'agent'],
                    [
                      ShieldCheck,
                      products.filter((p) => p.status === 'Pending').length,
                      'In review',
                      'automation',
                    ],
                    [
                      CheckCircle2,
                      products.filter((p) => p.status === 'Approved').length,
                      'Approved',
                      'kit',
                    ],
                    [Mail, requests.length, 'Requests', 'prompt'],
                  ].map(([Icon, num, label, color]) => (
                    <div key={label}>
                      <span className={'toolicon ' + color}>
                        <Icon size={22} />
                      </span>
                      <div>
                        <b>{num}</b>
                        <p>{label}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="tabs">
                  {['Products', 'Requests', ...(demo ? [] : ['Account'])].map(
                    (t) => (
                      <button
                        key={t}
                        aria-pressed={tab === t}
                        onClick={() => change(t)}
                      >
                        {t}
                      </button>
                    ),
                  )}
                </div>
                <div className="listbox">
                  {tab === 'Products' && (
                    <>
                      {!products.length && (
                        <div className="empty">
                          <Package size={34} />
                          <h3>
                            {review
                              ? 'No submissions yet'
                              : 'List your first product'}
                          </h3>
                          <p>
                            {review
                              ? 'New submissions will appear here.'
                              : 'Choose Add product to upload a template, source ZIP or prompt pack.'}
                          </p>
                        </div>
                      )}
                      {products.map((p) => {
                        const [, Icon, color] = groups.find(
                          (g) => g[0] === p.category,
                        )
                        return (
                          <details key={p.id}>
                            <summary>
                              <span className={'toolicon ' + color}>
                                <Icon size={22} />
                              </span>
                              <div>
                                <h3>{p.title}</h3>
                                <p>
                                  {p.category} · {p.ext.toUpperCase()}
                                </p>
                              </div>
                              <strong>{money(p.price)}</strong>
                              <span className={'statuspill ' + p.status}>
                                {p.status}
                              </span>
                              <ChevronRight size={18} />
                            </summary>
                            <div className="detailsbody">
                              <p>{p.description}</p>
                              {p.note && <p>Review note — {p.note}</p>}
                              {!demo && (
                                <>
                                  <p>
                                    Private submission · Untrusted files require
                                    independent scanning before use.
                                  </p>
                                  <a
                                    className="textlink"
                                    href={'/api/market?file=' + p.id}
                                    download
                                  >
                                    Download private file
                                  </a>
                                </>
                              )}
                              {review && !p.mine ? (
                                <form
                                  className="marketform"
                                  onSubmit={(e) => {
                                    e.preventDefault()
                                    run({
                                      action: 'review',
                                      id: p.id,
                                      note: e.target.elements.note.value,
                                      status: e.nativeEvent.submitter.value,
                                    })
                                  }}
                                >
                                  <label>
                                    Review note to seller
                                    <input
                                      name="note"
                                      minLength="3"
                                      maxLength="300"
                                      required
                                      placeholder="Record your review or explain the changes required"
                                    />
                                  </label>
                                  <div className="studioactions">
                                    <button
                                      disabled={busy}
                                      className="btn primary"
                                      value="Approved"
                                    >
                                      Approve listing
                                    </button>
                                    <button
                                      disabled={busy}
                                      className="btn secondary"
                                      value="Rejected"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                </form>
                              ) : (
                                <button
                                  className="danger"
                                  disabled={busy}
                                  onClick={() => {
                                    if (
                                      confirm(
                                        'Permanently remove this listing, file and related questions?',
                                      )
                                    )
                                      run({ action: 'withdraw', id: p.id })
                                  }}
                                >
                                  Withdraw product
                                </button>
                              )}
                            </div>
                          </details>
                        )
                      })}
                    </>
                  )}
                  {tab === 'Requests' && (
                    <>
                      {!requests.length && (
                        <div className="empty">
                          <Mail />
                          <h3>No requests yet</h3>
                          <p>
                            Service briefs, enquiries and replies will appear
                            here.
                          </p>
                        </div>
                      )}
                      {requests.map((r) => (
                        <div className="detailsbody" key={r.id}>
                          <h3>{r.title}</h3>
                          <p>{r.body}</p>
                          {r.answer && <p>Reply — {r.answer}</p>}
                          {r.incoming ? (
                            <form
                              className="marketform"
                              onSubmit={(e) => {
                                e.preventDefault()
                                run({
                                  action: 'respond',
                                  id: r.id,
                                  answer: e.target.elements.answer.value,
                                })
                              }}
                            >
                              <label>
                                Reply
                                <textarea
                                  name="answer"
                                  required
                                  minLength={3}
                                  maxLength={700}
                                  defaultValue={r.answer}
                                />
                              </label>
                              <button disabled={busy} className="btn primary">
                                Save reply
                              </button>
                            </form>
                          ) : (
                            <button
                              className="danger"
                              disabled={busy}
                              onClick={() => {
                                if (confirm('Remove request and reply?'))
                                  run({ action: 'close', id: r.id })
                              }}
                            >
                              Close and remove request
                            </button>
                          )}
                        </div>
                      ))}
                    </>
                  )}
                  {tab === 'Account' && (
                    <div className="detailsbody">
                      <h3>@{u.name}</h3>
                      <p>Account ID · {u.id}</p>
                      <p>
                        Sign-in sessions last up to 12 hours. Each login
                        replaces the previous session.
                      </p>
                      {u.admin ? (
                        <Link
                          className="textlink"
                          href={review ? '/studio' : '/admin'}
                        >
                          Open {review ? 'seller studio' : 'admin dashboard'} →
                        </Link>
                      ) : (
                        <button
                          className="danger"
                          disabled={busy}
                          onClick={() => {
                            if (
                              confirm(
                                'Permanently delete your account and requests?',
                              )
                            )
                              run({ action: 'delete-account' })
                          }}
                        >
                          Delete account
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
