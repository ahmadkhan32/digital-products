import { PageIntro } from '../../components/Cards'
import { meta } from '../../lib/meta'
export const metadata = meta(
  'Contact',
  'Report a broken resource, request a correction, or suggest a workflow for Waris Digital Hub.',
  '/contact',
)
export default function Contact() {
  return (
    <div className="frame inner">
      <PageIntro
        label="CONTACT"
        title="Get in touch."
        description="The project’s public GitHub issue tracker is the contact channel for resource feedback and corrections."
      />
      <div className="reading">
        <h2>Send a useful report</h2>
        <p>
          Include the page title and what you expected. For a tool issue, share
          a short invented example that reproduces the result. Reports are
          public, so remove client names and private details.
        </p>
        <a
          className="btn primary"
          href="https://github.com/ahmadkhan32/digital-products/issues"
        >
          Open the issue tracker ↗
        </a>
      </div>
    </div>
  )
}
