'use client'
import { useEffect, useState } from 'react'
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
  return (
    <>
      <Filters
        options={['All guides', ...new Set(guides.map((g) => g.category))]}
        active={active}
        onChange={setActive}
        label="Article topics"
      />
      <div className="guidelist" aria-live="polite">
        {guides
          .filter((i) => active === 'All guides' || i.category === active)
          .map((item) => (
            <GuideCard key={item.slug} item={item} />
          ))}
      </div>
    </>
  )
}
