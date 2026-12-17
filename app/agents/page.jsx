import {
  PageIntro,
  ResourceCard,
  GuideCard,
  ToolCard,
  Heading,
} from '../../components/Cards'
import { resourceBy, toolBy } from '../../lib/catalog'
import { guides } from '../../lib/guides'
import { meta } from '../../lib/meta'
export const metadata = meta(
  'AI agent templates and automation tools',
  'Plan a draft-only assistant, try rule-based email triage, and explore n8n workflow templates for client requests.',
  '/agents',
)
export default function Agents() {
  return (
    <div className="frame inner agents">
      <PageIntro
        label="AI AGENTS"
        title="Build an inbox assistant"
        description="Write instructions, test sample messages, then estimate how much time review will take. These tools use templates and rules. Your inbox stays disconnected."
      />
      <div className="toolgrid">
        {['agent-brief', 'inbox-simulator', 'savings-calculator'].map(
          (slug) => (
            <ToolCard key={slug} item={toolBy(slug)} />
          ),
        )}
      </div>
      <Heading title="Agent guides" action="All guides" href="/blog" />
      {guides
        .filter((g) => ['AI agents', 'Automation'].includes(g.category))
        .map((item) => (
          <GuideCard key={item.slug} item={item} />
        ))}
      <Heading title="Project demos" action="All products" href="/library" />
      <div className="resourcegrid">
        {['inbox-triage-agent', 'n8n-starter-kit'].map((slug) => (
          <ResourceCard item={resourceBy(slug)} key={slug} />
        ))}
      </div>
    </div>
  )
}
