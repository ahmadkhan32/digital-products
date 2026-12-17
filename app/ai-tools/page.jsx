import { PreviewPayment } from '../../components/Purchase'
import { Preview } from '../../components/Offers'
import { PageIntro } from '../../components/Cards'
import { meta } from '../../lib/meta'
export const metadata = meta(
  'Affordable AI tools for freelancers',
  'Preview proposal writing, email replies and workflow planning. Compare proposed credit packs in PKR.',
  '/ai-tools',
)
export default function Page() {
  return (
    <div className="frame inner">
      <PageIntro
        label="AI TOOL PLANS"
        title="Try a draft before you decide."
        description="Preview three writing tools for free. These are proposed one-time prices in PKR. No payment or subscription is active."
      />
      <Preview kind="ai" />
      <PreviewPayment title="AI tools"/>
    </div>
  )
}
