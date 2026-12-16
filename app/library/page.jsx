import Shelf from '../../components/Shelf'
import { PageIntro } from '../../components/Cards'
import { meta } from '../../lib/meta'
export const metadata = meta(
  'Digital products',
  'Download website templates, offline software, AI prompt packs and automation workflows for freelance projects.',
  '/library',
)
export default function Library() {
  return (
    <div className="frame inner">
      <PageIntro
        label="DIGITAL PRODUCTS"
        title="Digital products"
        description="Explore free downloads and reviewed creator listings. Each Waris product includes an example to get you started."
      />
      <Shelf />
    </div>
  )
}
