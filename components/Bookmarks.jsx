'use client'
import Link from 'next/link'
import { useSaved } from './Saves'
import { resources, tools } from '../lib/catalog'
import { guides } from '../lib/guides'
import { PageIntro, ResourceCard, ToolCard, GuideCard } from './Cards'
export default function Bookmarks() {
  const { items, ready, temporary } = useSaved()
  const groups = [
    ['Digital products', 'library', resources, ResourceCard, 'resourcegrid'],
    ['Free tools', 'tools', tools, ToolCard, 'toolgrid'],
    ['Blog guides', 'blog', guides, GuideCard, 'guidelist'],
  ]
    .map(([label, path, data, Card, grid]) => [
      label,
      data.filter((i) => items.includes('/' + path + '/' + i.slug)),
      Card,
      grid,
    ])
    .filter(([, data]) => data.length)
  return (
    <div className="frame inner">
      <PageIntro
        label="MY LIBRARY"
        title="Saved resources"
        description={
          temporary
            ? 'Storage is unavailable. Bookmarks last until you reload.'
            : 'Your bookmarks are stored in this browser. Use the bookmark icon on a product, tool or guide to add it here.'
        }
      />
      {!ready ? (
        <p>Loading saved resources…</p>
      ) : groups.length ? (
        groups.map(([label, data, Card, grid]) => (
          <section className="bookmarkset" key={label}>
            <h2>{label}</h2>
            <div className={grid}>
              {data.map((item) => (
                <Card key={item.slug} item={item} />
              ))}
            </div>
          </section>
        ))
      ) : (
        <section className="empty">
          <h2>Your list is empty</h2>
          <Link className="btn primary" href="/library">
            Explore products
          </Link>
        </section>
      )}
    </div>
  )
}
