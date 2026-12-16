import { PageIntro } from '../../components/Cards'
import { GuideList } from '../../components/Shelf'
import { guides } from '../../lib/guides'
import { meta } from '../../lib/meta'
export const metadata = meta(
  'AI automation blog and practical guides',
  'Learn to build and test AI agents, prompts and automation workflows with examples you can try.',
  '/blog',
)
export default function Blog() {
  return (
    <div className="frame inner">
      <PageIntro
        label="THE BLOG"
        title="AI automation guides"
        description="Try a workflow with sample data. Each guide includes a worked example, a free tool and a download."
      />
      <GuideList guides={guides} />
    </div>
  )
}
