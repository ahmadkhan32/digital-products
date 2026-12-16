import Shelf from '../../components/Shelf'
import { PageIntro } from '../../components/Cards'
import { meta } from '../../lib/meta'
export const metadata = meta(
  'Resource library',
  'Editable prompt packs, client workflow templates, and draft-only agent playbooks for freelancers.',
  '/library',
)
export default function Library() {
  return (
    <div className="frame inner">
      <PageIntro
        label="DIGITAL PRODUCTS"
        title="Resource library."
        description="Browse editable downloads by the kind of work on your desk. Every resource includes a worked example."
      />
      <Shelf />
    </div>
  )
}
