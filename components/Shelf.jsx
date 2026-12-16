'use client'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Layers3, Braces, Workflow, GitBranch } from 'lucide-react'
import { resources, categories } from '../lib/catalog'
import { ResourceCard } from './Cards'
const icons = [Layers3, Braces, Workflow, GitBranch]
export default function Shelf({ home = false }) {
  const [active, setActive] = useState('All resources')
  const filtered =
    active === 'All resources'
      ? resources
      : resources.filter((i) => i.category === active)
  const items = home ? filtered.slice(0, 3) : filtered
  return (
    <section className="shelf" aria-label="Resource library">
      {home && (
        <div className="sectionhead">
          <div>
            <span className="sectionlabel">
              <i />
              THE COLLECTION
            </span>
            <h2>
              Resource library<span>.</span>
            </h2>
          </div>
          <Link href="/library" className="textlink">
            View all resources <ArrowRight size={17} />
          </Link>
        </div>
      )}
      <div className="filters" aria-label="Resource categories">
        {['All resources', ...categories].map((c, i) => {
          const Icon = icons[i]
          return (
            <button
              key={c}
              type="button"
              aria-pressed={active === c}
              onClick={() => setActive(c)}
            >
              <Icon size={15} />
              {c}
            </button>
          )
        })}
      </div>
      <div className="resourcegrid" aria-live="polite">
        {items.map((item) => (
          <ResourceCard item={item} key={item.slug} />
        ))}
      </div>
    </section>
  )
}
