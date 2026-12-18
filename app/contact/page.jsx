import Link from 'next/link'
import { PageIntro } from '../../components/Cards'
import { SocialLinks } from '../../components/Chrome'
import { meta } from '../../lib/meta'

export const metadata = meta(
  'Contact',
  'Report a broken resource, submit a copyright complaint, or enquire about marketplace support on Urbannexcart.',
  '/contact',
)

export default function Contact() {
  return (
    <div className="frame inner">
      <PageIntro
        label="CONTACT"
        title="Get in touch."
        description="Message the Urbannexcart team on WhatsApp. For questions about an order, contact the seller on the product page."
      />
      <SocialLinks />
      <div className="reading">
        <h2>Marketplace &amp; copyright reports</h2>
        <p>
          To report a copied listing, misleading UI screenshots or broken file,
          use the Report button directly on the listing page so it enters the
          administrator review queue, or open a ticket with the listing title
          and evidence.
        </p>
        <h2>Send a resource correction or feature note</h2>
        <p>
          Include the page title and what you expected. For a PHP workbench tool
          issue, share a short invented example that reproduces the output.
          Public tracker issues are visible to others, so keep client names and
          private credentials out of reports.
        </p>
        <div className="actions ucContactActions">
          <a
            className="btn primary"
            href="https://github.com/ahmadkhan32/digital-products/issues"
          >
            Open the issue tracker ↗
          </a>
          <Link className="btn secondary" href="/services">
            Request a service quote
          </Link>
        </div>
        <h2>Policies</h2>
        <p>
          Read our <Link href="/privacy">Privacy Policy</Link> and{' '}
          <Link href="/terms">Terms &amp; Conditions</Link> for how accounts,
          uploads and moderation work.
        </p>
      </div>
    </div>
  )
}
