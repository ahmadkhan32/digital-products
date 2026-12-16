import { PageIntro, GuideCard } from '../../components/Cards'
import { guides } from '../../lib/guides'
import { meta } from '../../lib/meta'
export const metadata = meta(
  'Blog and field guides',
  'Worked examples on client onboarding, AI prompts, draft-only inbox agents, and automation planning.',
  '/blog',
)
export default function Blog() {
  return (
    <div className="frame inner">
      <PageIntro
        label="THE BLOG"
        title="Field notes."
        description="Practical guides to the small decisions that make a freelance workflow work. Each guide includes an example you can try."
      />
      <div className="guidelist">
        {guides.map((g) => (
          <GuideCard key={g.slug} item={g} />
        ))}
      </div>
    </div>
  )
}
