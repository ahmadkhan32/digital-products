import ProductRequests from '../../components/ProductRequests'
import { PageIntro } from '../../components/Cards'
import { meta } from '../../lib/meta'

export const metadata = meta(
  'Post a digital product request',
  'Tell freelancers and AI automation creators what template, PHP script or workflow you need and compare PKR proposals.',
  '/requests',
)

export default function RequestsPage() {
  return (
    <div className="frame inner">
      <PageIntro
        label="BUYER REQUEST BOARD"
        title="Need a custom solution?"
        description="Post what software, UI template, or automation workflow you are looking for with your PKR budget. Verified creators can propose ready products or custom setup quotes."
      />
      <ProductRequests />
    </div>
  )
}
