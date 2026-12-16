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
} from 'lucide-react'
import { plans, services, money } from '../lib/market'
export const groups = [
  ['Templates', PanelsTopLeft, 'kit'],
  ['Software', CodeXml, 'agent'],
  ['Prompt packs', MessagesSquare, 'prompt'],
  ['AI & automation', Workflow, 'automation'],
]
const icons = {
  layout: PanelsTopLeft,
  workflow: Workflow,
  bot: Bot,
  pencil: PenLine,
  mail: Mail,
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
export function OfferCards({ kind, selected, choose }) {
  const ai = kind === 'ai'
  return (
    <div className="offergrid">
      {(ai ? plans : services).map((o, i) => {
        const Icon = icons[o.icon],
          body = (
            <>
              <div className="offerhead">
                <i className={'toolicon ' + ['prompt', 'kit', 'automation'][i]}>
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
  const ai = kind === 'ai',
    options = ai ? plans : services
  const [slug, setSlug] = useState(options[0].slug),
    [input, setInput] = useState(''),
    [date, setDate] = useState(''),
    [result, setResult] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  const offer = options.find((o) => o.slug === slug)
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
      <div id="preview" className="previewbox">
        <form onSubmit={submit} className="marketform">
          <span className="micro">
            {ai ? 'FREE TEMPLATE PREVIEW' : 'REQUEST A QUOTE'}
          </span>
          <h2>{offer.title}</h2>
          <p>
            {ai
              ? 'This sample uses a writing template. AI credits and payment are planned.'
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
                'Describe the result you need and the apps you use.'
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
                  : 'Send this brief to the studio for review. Sign in first and leave out private details.'}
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
  const [items, setItems] = useState([]),
    [message, setMessage] = useState(''),
    [id, setId] = useState(''),
    [error, setError] = useState('')
  useEffect(() => {
    market(null, '?catalog=1')
      .then((d) => setItems(d.items))
      .catch(() => setError('Creator listings are temporarily unavailable.'))
  }, [])
  const list = items.filter(
    (p) => active === 'All products' || p.category === active,
  )
  return (
    <section className="community">
      <h2>Creator marketplace</h2>
      {list.map((p) => (
        <article className="listing" key={p.id}>
          <span className="tag">{p.category}</span>
          <h3>{p.title}</h3>
          <p>{p.description}</p>
          <strong>{money(p.price)}</strong>
          <button
            className="textlink"
            onClick={() => {
              setId(id === p.id ? '' : p.id)
              setMessage('')
            }}
          >
            Ask the seller <ArrowRight size={15} />
          </button>
          {id === p.id && (
            <div className="marketform">
              <label>
                Ask about compatibility or a licence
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
        </article>
      ))}
      <p>
        {error ||
          (!list.length
            ? 'No reviewed listings in this selection yet. '
            : 'Creator offers are enquiry-only. ')}
        <Link className="textlink" href="/studio">
          Submit your product <ArrowRight size={16} />
        </Link>
      </p>
    </section>
  )
}
