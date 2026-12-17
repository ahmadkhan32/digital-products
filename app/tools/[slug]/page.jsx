import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { tools, toolBy } from '../../../lib/catalog'
import { guides } from '../../../lib/guides'
import { meta } from '../../../lib/meta'
import {PreviewPayment} from '../../../components/Purchase'
import Workbench from '../../../components/Workbench'
import { PageIntro } from '../../../components/Cards'
export const generateStaticParams = () => tools.map(({ slug }) => ({ slug }))
export async function generateMetadata({ params }) {
  const t = toolBy((await params).slug)
  return t ? meta(t.title, t.description, '/tools/' + t.slug) : {}
}
export default async function Tool({ params }) {
  const t = toolBy((await params).slug)
  if (!t) notFound()
  const guide = guides.find((g) => g.tool === t.slug)
  return (
    <div className="frame inner">
      <Link className="back" href="/tools">
        <ArrowLeft size={16} />
        Free tools
      </Link>
      <PageIntro
        label="THE WORKBENCH"
        title={t.title}
        description={t.description}
      />
      <Workbench tool={t} />
      <PreviewPayment title={t.title}/>
      <p className="fileinfo">
        Use example or redacted inputs. Tools process your form on the server.
      </p>
      <Link className="related" href={'/blog/' + guide.slug}>
        Field guide · {guide.title}
        <ArrowRight size={16} />
      </Link>
    </div>
  )
}
