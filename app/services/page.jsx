import { Preview } from '../../components/Offers'
import { PageIntro } from '../../components/Cards'
import { meta } from '../../lib/meta'
export const metadata = meta(
  'Template, n8n & AI agent setup services',
  'Compare starting prices for freelance setup services and prepare a project brief in minutes.',
  '/services',
)
export default function Page() {
  return (
    <div className="frame inner">
      <PageIntro
        label="STUDIO SERVICES"
        title="Get help with the setup."
        description="Choose a service, check what’s included and send a brief for review. Starting prices are estimates in PKR."
      />
      <Preview kind="service" />
    </div>
  )
}
