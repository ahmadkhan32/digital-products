import Shelf from '../../components/Shelf'
import { PageIntro } from '../../components/Cards'
import { meta } from '../../lib/meta'
export const metadata = meta(
  'Digital products',
  'Preview website templates, offline software, AI prompt packs and automation workflows for freelance projects.',
  '/library',
)
export default function Library() {
  return (
    <div className="frame inner">
      <PageIntro
        label="DIGITAL PRODUCTS"
        title="Digital products"
        description="Try product demos and browse creator listings. Paid projects unlock after the seller verifies your payment."
      />
      <Shelf />
    </div>
  )
}
