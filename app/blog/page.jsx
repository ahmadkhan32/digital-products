import { PageIntro } from '../../components/Cards'
import { GuideList } from '../../components/Shelf'
import { guides } from '../../lib/guides'
import { meta } from '../../lib/meta'
export const metadata = meta(
  'Tech blog and practical guides',
  'Learn to build and test AI agents, prompts and automation workflows with examples you can try.',
  '/blog',
)
export default function Blog() {
  return (
    <div className="frame inner">
      <PageIntro
        label="URBANNEXCART JOURNAL"
        title="Tech blog"
        description="Learn how to build, test and sell software with hands-on guides, practical examples and interactive demos."
      />
      <GuideList guides={guides} />
    </div>
  )
}
