import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Download, ArrowLeft, ArrowRight } from 'lucide-react'
import { resources, resourceBy, toolBy } from '../../../lib/catalog'
import { Art } from '../../../components/Cards'
import { guides } from '../../../lib/guides'
import { meta } from '../../../lib/meta'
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
  return (
    <div className="frame inner">
      <Link className="back" href="/library">
        <ArrowLeft size={16} />
        Resource library
      </Link>
      <div className="productlayout">
        <div>
          <span className="eyebrow">
            <i />
            {r.category}
          </span>
          <h1>{r.title}</h1>
          <p className="lede">{r.description}</p>
          <a className="btn primary" href={'/downloads/' + r.file} download>
            <Download size={17} />
            Download for free
          </a>
          <p className="fileinfo">{r.format} · Editable download</p>
        </div>
        <div className="productart">
          {r.style === 'kit' ? (
            <img
              src="/art/onboarding-kit.webp"
              alt="Client Onboarding Kit cover and worksheet"
              width="1350"
              height="900"
            />
          ) : (
            <Art style={r.style} />
          )}
        </div>
      </div>
      <div className="reading">
        <h2>Inside the download</h2>
        <ul>
          {r.contents.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <h2>How to use it</h2>
        <p>{r.use}</p>
        <h2>Worked example</h2>
        <blockquote>{r.sample}</blockquote>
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
