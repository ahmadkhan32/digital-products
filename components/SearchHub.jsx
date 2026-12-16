'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Search, ArrowRight } from 'lucide-react'
import { resources, tools } from '../lib/catalog'
import { guides } from '../lib/guides'
import { plans, services } from '../lib/market'
const groups = [
  ['Service', '/services', services],
  ['AI plan', '/ai-tools', plans],
  ['Download', '/library', resources],
  ['Tool', '/tools', tools],
  ['Guide', '/blog', guides],
]
export default function SearchHub() {
  const [q, setQ] = useState('')
  const hits = groups.flatMap(([label, path, items]) =>
    items
      .filter((i) =>
        (i.title + ' ' + i.description + ' ' + (i.category || ''))
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
      )
      .map((i) => ({ label, path, item: i })),
  )
  return (
    <>
      <label className="searchfield">
        <Search size={19} />
        <input
          type="search"
          aria-label="Search resources, tools, and guides"
          placeholder="Try onboarding, prompt, or agent…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </label>
      <div className="hits" aria-live="polite">
        <p>
          {hits.length} {hits.length === 1 ? 'result' : 'results'}
        </p>
        {hits.map(({ label, path, item }) => (
          <Link
            className="related"
            key={path + item.slug}
            href={
              path +
              (['Service', 'AI plan'].includes(label) ? '?offer=' : '/') +
              item.slug
            }
          >
            <span>
              <small>{label}</small>
              {item.title}
            </span>
            <ArrowRight size={16} />
          </Link>
        ))}
        {!hits.length && (
          <p>Try a broader term or browse the library by category.</p>
        )}
      </div>
    </>
  )
}
