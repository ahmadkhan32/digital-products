import Link from 'next/link'
import { PageIntro } from '../../components/Cards'
import { meta } from '../../lib/meta'
export const metadata = meta(
  'Privacy',
  'How Waris Digital Hub handles downloads, workbench inputs, hosting, and external links.',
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
          This edition has no advertising or analytics scripts and requires no
          account. Fonts and downloadable resources are served with the site.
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
