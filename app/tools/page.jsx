import { PageIntro, ToolCard } from '../../components/Cards'
import { tools } from '../../lib/catalog'
import { meta } from '../../lib/meta'
export const metadata = meta(
  'Free productivity tools',
  'Build a task-specific prompt, estimate automation time savings, or design a draft-only AI agent.',
  '/tools',
)
export default function Tools() {
  return (
    <div className="frame inner">
      <PageIntro
        label="THE WORKBENCH"
        title="Free tools."
        description="Choose a task, try the example, and take the result into your own workflow."
      />
      <div className="toolgrid">
        {tools.map((t) => (
          <ToolCard key={t.slug} item={t} />
        ))}
      </div>
    </div>
  )
}
