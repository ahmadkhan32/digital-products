import Link from 'next/link'
import { PageIntro } from '../../components/Cards'
import { meta } from '../../lib/meta'

export const metadata = meta(
  'Terms & Conditions',
  'Marketplace terms, original screenshot rules, direct seller enquiries and copyright reporting for Waris Digital Hub.',
  '/terms',
)

export default function Terms() {
  return (
    <div className="frame inner">
      <PageIntro
        label="MARKETPLACE TERMS"
        title="Terms &amp; Conditions."
        description="Rules for browsing, publishing digital products, posting product requests and contacting sellers on Waris Digital Hub."
      />
      <div className="reading">
        <h2>Platform role &amp; direct deals</h2>
        <p>
          Waris Digital Hub operates as a moderated digital product directory,
          workbench and B2C/C2C inquiry platform. Sellers publish product
          metadata, original cover photographs, UI screenshots and private
          deliverable archives for review. In this release, Waris Digital Hub
          does not collect payments, hold funds in escrow, or guarantee private
          arrangements between buyers and sellers. Confirm deliverables,
          licensing terms and payment milestones directly with the seller before
          sending money.
        </p>
        <h2>Original screenshots &amp; seller responsibilities</h2>
        <p>
          Sellers must hold the legal rights to every template, script, prompt
          pack, automation workflow and image they upload. All uploaded cover
          photographs and UI screenshots must accurately show the actual product
          included in the submission. Listings containing copied artwork,
          misleading previews, malware, leaked credentials or pirated software
          are rejected or removed immediately.
        </p>
        <h2>Product review &amp; moderation</h2>
        <p>
          Every submitted listing starts in Pending status and is reviewed by a
          platform administrator before appearing publicly. Approval confirms
          that required metadata and UI previews were inspected, but buyers
          should still inspect live demos, installation notes and licences
          independently before production deployment.
        </p>
        <h2>Copyright &amp; abuse reporting</h2>
        <p>
          Visitors and rights holders can flag any approved listing using the
          Report button on the product page or by opening a report via{' '}
          <Link href="/contact">our contact page</Link>. Provide the listing URL
          and details of your claim so an administrator can review and take
          action.
        </p>
        <h2>Privacy &amp; data handling</h2>
        <p>
          Account credentials, sessions, private archives and browser bookmarks
          are governed by our <Link href="/privacy">Privacy Policy</Link>. Never
          post confidential client secrets or live API keys in public product
          descriptions or buyer requests.
        </p>
      </div>
    </div>
  )
}
