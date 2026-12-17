import Sample from '../../../components/Sample'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PreviewPayment } from '../../../components/Purchase'
import { CirclePlay, ArrowLeft, ArrowRight, Wrench } from 'lucide-react'
import { resources, resourceBy, toolBy } from '../../../lib/catalog'
import { Art } from '../../../components/Cards'
import TryDemo from '../../../components/TryDemo'
import { guides } from '../../../lib/guides'
import { meta, origin } from '../../../lib/meta'

export const generateStaticParams = () =>
  resources.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }) {
  const r = resourceBy((await params).slug)
  return r ? meta(r.title, r.description, '/library/' + r.slug) : {}
}

export default async function Product({ params }) {
  const r = resourceBy((await params).slug)
  if (!r) notFound()
  const guide = guides.find((g) => g.slug === r.guide)
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: origin + '/' },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Digital products',
        item: origin + '/library',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: r.title,
        item: origin + '/library/' + r.slug,
      },
    ],
  }

  return (
    <div className="frame inner">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link> / <Link href="/library">Digital products</Link>{' '}
        / <span>{r.title}</span>
      </nav>
      <Link className="back" href="/library">
        <ArrowLeft size={16} />
        Digital products
      </Link>
      <div className="productlayout">
        <div>
          <span className="eyebrow">
            <i />
            {r.category}
            {r.subcategory ? ` · ${r.subcategory}` : ''}
          </span>
          <h1>{r.title}</h1>
          <p className="lede">{r.description}</p>
          <div className="metachips">
            {r.version && <span>v{r.version}</span>}
            {r.techStack && <span>{r.techStack}</span>}
            {r.license && <span>{r.license}</span>}
            {r.supportPolicy && <span>{r.supportPolicy}</span>}
          </div>
          <div className="actions">
            <a className="btn primary" href="#demo">
              <CirclePlay size={17} />
              Try demo
            </a>
            <Link className="btn secondary" href="/services?offer=template#preview">
              <Wrench size={16} />
              Request setup / customization
            </Link>
          </div>
          <p className="fileinfo">{r.format} · Demo access</p>
        </div>
        <div className="productart">
          <Art style={r.style} />
        </div>
      </div>

      <div id="demo">
        {r.demoType?<TryDemo demoType={r.demoType} title={r.title}/>:<Sample item={r}/>}
      </div>
      <PreviewPayment title={r.title}/>

      <div className="reading">
        {r.problemSolved && (
          <>
            <h2>Problem this solves</h2>
            <p>{r.problemSolved}</p>
          </>
        )}
        <h2>Project contents</h2>
        <ul>
          {r.contents.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <h2>How to use it</h2>
        <p>{r.use}</p>
        {r.demoType&&<><h2>Worked example</h2><blockquote>{r.sample}</blockquote></>}
        <h2>Put it into practice</h2>
        <Link className="related" href={'/blog/' + guide.slug}>
          {guide.title}
          <ArrowRight size={17} />
        </Link>
        <Link className="related" href={'/tools/' + r.tool}>
          {toolBy(r.tool).title}
          <ArrowRight size={17} />
        </Link>
      </div>
    </div>
  )
}
