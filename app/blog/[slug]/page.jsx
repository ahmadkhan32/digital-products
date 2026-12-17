import BlogAd from '../../../components/BlogAd'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { guides } from '../../../lib/guides'
import { resourceBy, toolBy } from '../../../lib/catalog'
import { meta, origin } from '../../../lib/meta'

export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }) {
  const slug = (await params).slug
  const item = guides.find((i) => i.slug === slug)
  return item
    ? meta(item.title, item.description, '/blog/' + slug, 'article')
    : {}
}

export default async function Guide({ params }) {
  const slug = (await params).slug
  const g = guides.find((i) => i.slug === slug)
  if (!g) notFound()
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: g.title,
      description: g.description,
      author: { '@type': 'Organization', name: 'Urbannexcart' },
      publisher: { '@type': 'Organization', name: 'Urbannexcart' },
      mainEntityOfPage: origin + '/blog/' + slug,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: origin + '/' },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: origin + '/blog' },
        {
          '@type': 'ListItem',
          position: 3,
          name: g.title,
          item: origin + '/blog/' + slug,
        },
      ],
    },
  ]

  return (
    <article className="frame inner">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link> / <Link href="/blog">Blog</Link> /{' '}
        <span>{g.title}</span>
      </nav>
      <Link className="back" href="/blog">
        <ArrowLeft size={16} />
        All guides
      </Link>
      <div className="articleintro">
        <span className="eyebrow">
          <i />
          {g.category}
        </span>
        <h1>{g.title}</h1>
        <p className="lede">{g.description}</p>
        <small>Urbannexcart · Original practical guide</small>
      </div>
      <div className="reading">
        {g.sections.map((s) => (
          <section key={s.title}>
            <h2>{s.title}</h2>
            <p>{s.body}</p>
            {s.list && (
              <ul>
                {s.list.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            )}
            {s.example && <blockquote>{s.example}</blockquote>}
          </section>
        ))}
        <BlogAd client={process.env.ADSENSE_CLIENT} slot={process.env.ADSENSE_SLOT}/>
        <h2>Try this workflow</h2>
        <Link className="related" href={'/tools/' + g.tool}>
          {toolBy(g.tool).title}
          <ArrowRight size={17} />
        </Link>
        <Link className="related" href={'/library/' + g.resource}>
          {resourceBy(g.resource).title}
          <ArrowRight size={17} />
        </Link>
      </div>
    </article>
  )
}
