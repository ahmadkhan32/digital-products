'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Sparkles, ArrowRight } from 'lucide-react'
import { resources, categories } from '../lib/catalog'
import { Community } from './Offers'
import { ResourceCard, GuideCard } from './Cards'

export function Filters({ options, active, onChange, label }) {
  return (
    <div className="filters" aria-label={label} role="group">
      {options.map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={active === c}
          onClick={() => onChange(c)}
        >
          {c}
        </button>
      ))}
    </div>
  )
}

function SolutionRecommender() {
  const [problem, setProblem] = useState('')
  const [recs, setRecs] = useState([])
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  async function findSolution(e) {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      const r = await fetch('/api/workbench.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'recommend-solution',
          fields: { problem },
        }),
      })
      const data = await r.json()
      if (!r.ok) throw Error(data.error || 'Could not match solutions.')
      setRecs(data.recommendations || [])
      setNote(data.nextStep || '')
    } catch (error) {
      setErr(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="recbox">
      <form className="recform" onSubmit={findSolution}>
        <label>
          <span>
            <Sparkles size={15} /> Need help picking? Describe your business
            problem (English or Urdu terms)
          </span>
          <div className="recrow">
            <input
              required
              minLength={4}
              maxLength={250}
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder="e.g. I run a small shop and need inventory, invoicing or an n8n lead workflow"
            />
            <button className="btn primary" disabled={busy}>
              {busy ? 'Matching…' : 'Find solution'}
            </button>
          </div>
        </label>
      </form>
      {err && <p role="alert">{err}</p>}
      {recs.length > 0 && (
        <div className="recresults">
          {recs.map((item) => (
            <Link key={item.slug} href={item.slug} className="reccard">
              <span className="tag">{item.category}</span>
              <strong>{item.title}</strong>
              <p>{item.reason}</p>
              <span className="textlink">
                Open demo &amp; kit <ArrowRight size={14} />
              </span>
            </Link>
          ))}
          {note && <small>{note}</small>}
        </div>
      )}
    </div>
  )
}

export default function Shelf() {
  const [active, setActive] = useState('All products')
  useEffect(() => {
    const sync = () => {
      const choice = new URLSearchParams(location.search).get('category')
      setActive(categories.includes(choice) ? choice : 'All products')
    }
    sync()
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  return (
    <>
      <SolutionRecommender />
      <Filters
        options={['All products', ...categories]}
        active={active}
        onChange={(c) => {
          setActive(c)
          history.replaceState(
            null,
            '',
            c === 'All products'
              ? '/library'
              : '/library?category=' + encodeURIComponent(c),
          )
        }}
        label="Product categories"
      />
      <div className="resourcegrid" aria-live="polite">
        {resources
          .filter((i) => active === 'All products' || i.category === active)
          .map((item) => (
            <ResourceCard key={item.slug} item={item} />
          ))}
      </div>
      <Community active={active} />
    </>
  )
}

export function GuideList({ guides }) {
  const [active, setActive] = useState('All guides')
  const [q,update]=useState('')
  const result=Array.from(new Map(guides.map(g=>[g.slug,g])).values()).filter(g=>(active==='All guides'||g.category===active)&&[g.title,g.description,g.category].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <>
      <input aria-label="Search articles" className="journalSearch" type="search" placeholder="Search articles and tutorials" value={q} onChange={e=>update(e.target.value)}/>
      <Filters
        options={['All guides', ...new Set(guides.map((g) => g.category))]}
        active={active}
        onChange={setActive}
        label="Article topics"
      />
      <div className="guidelist" aria-live="polite">
        {!result.length&&<p>No guides match your search. Try a different topic.</p>}
          {result
          .map((item) => (
            <GuideCard key={item.slug} item={item} />
          ))}
      </div>
    </>
  )
}
