import Link from 'next/link'
import { PageIntro } from '../../components/Cards'
import { meta } from '../../lib/meta'
export const metadata = meta(
  'Privacy',
  'How Urbannexcart handles downloads, workbench inputs, hosting, and external links.',
  '/privacy',
)
export default function Privacy() {
  return (
    <div className="frame inner">
      <PageIntro
        label="SITE INFORMATION"
        title="Privacy."
        description="How this edition handles information when you read, download, or use a tool."
      />
      <div className="reading">
        <h2>Workbench inputs</h2>
        <p>
          When you submit a tool form, the site sends its fields to the PHP
          service to prepare a result. The application processes the fields in
          memory. It has no database of tool submissions and makes no calls to
          AI model providers. Your browser displays the result until you edit
          the form or leave the page.
        </p>
        <h2>Seller accounts and files</h2>
        <p>
          Signing up creates a private record with your handle, email, optional
          email type, account type, profile information, terms acceptance time,
          a salted password hash and a random account ID. When Google sign-in is
          enabled we retain the Google account identifier. An essential sign-in
          cookie lasts up to 12 hours. A new login replaces the previous
          session.
        </p>
        <p>
          Vercel private storage holds account records, product files and
          requests. Administrators can review submissions and messages. Only
          approved listing details become public. Requests reach the seller or
          service administrator. Use fictional project details and never submit
          credentials or personal client data.
        </p>
        <p>
          Close requests, withdraw products or delete your account in Seller
          studio. Listings with orders are retired to preserve existing buyer
          access. Accounts with orders require support for deletion. Active
          records remain until you or an administrator remove them. A dashboard
          demo keeps edits in page memory until reload.
        </p>
        <h2>Profiles and email verification</h2>
        <p>
          We use your registration address for sign-in and email verification.
          When delivery is enabled, a mail provider processes the address to
          send a one-time code. We record successful verification. Your choice
          of personal or business email stays private and does not establish
          company ownership.
        </p>
        <p>
          Seller names, usernames, professional roles, skills, bios and
          portfolio links can appear in public profiles. Country, organization
          details and years of experience stay in your account. Only enter
          contact information you intend to share in public fields.
        </p>
        <h2>Payments and receipts</h2>
        <p>
          A purchase shares your name and contact email with the seller.
          Connected checkout uses Stripe or PayPal on their own pages. We verify
          the amount, currency and order reference on the server. Card details
          and payment passwords stay with the provider. When Supabase is enabled
          it stores account, listing, order and role data. Receipt images and
          downloadable files remain in private object storage.
        </p>
        <p>
          Payment goes to the seller. A signed-in buyer can see the payment
          details for their chosen method. We share the payer name, contact
          email, transaction reference and receipt with the relevant seller.
          Receipt images are private and removed from the review queue after a
          decision. We retain order records for access and support. Redact
          unrelated financial information. A verified WhatsApp number appears
          publicly only if the seller opts in.
        </p>
        <h2>Saved resources</h2>
        <p>
          When you bookmark something, this browser stores a list of its page
          paths in local storage. You can remove items on the Saved page or
          clear the site’s storage. Bookmarks do not sync across devices.
        </p>
        <h2>Hosting and downloads</h2>
        <p>
          Reading a page or downloading a file makes a request to the hosting
          provider, Vercel. The provider can process technical information such
          as the request address, time, and browser details to deliver and
          operate the site.{' '}
          <a href="https://vercel.com/legal/privacy-policy">
            Vercel privacy policy
          </a>
        </p>
        <h2>Cookies and advertising</h2>
        <p>
          When enabled, Google AdSense appears only on editorial blog articles.
          Google may use cookies or device identifiers to deliver and measure
          ads according to your choices. See the{' '}
          <a href="https://policies.google.com/technologies/partner-sites">
            Google partner privacy notice
          </a>
          . Store, account and checkout pages have no advertising.
        </p>
        <h2>Public feedback</h2>
        <p>
          Feedback is handled on GitHub under its own privacy policy. Public
          issues can be read by other visitors. Use invented examples when
          reporting a problem. <Link href="/contact">Contact the project.</Link>
        </p>
      </div>
    </div>
  )
}
