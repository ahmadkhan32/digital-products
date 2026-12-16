import Link from 'next/link'
import { PageIntro } from '../../components/Cards'
import { meta } from '../../lib/meta'
export const metadata = meta(
  'About',
  'How Waris Digital Hub creates practical templates, tools, and editorial guides for freelance client work.',
  '/about',
)
export default function About() {
  return (
    <div className="frame inner">
      <PageIntro
        label="ABOUT THE HUB"
        title="A library for client work."
        description="Waris Digital Hub publishes small, editable resources for freelancers and independent studios."
      />
      <div className="reading">
        <h2>What goes on the shelf</h2>
        <p>
          We start with one task, such as turning a vague request into a brief.
          Each download includes a worked example. The companion guide explains
          where the example can go wrong, and the workbench lets you try it with
          your own inputs.
        </p>
        <h2>How to read the examples</h2>
        <p>
          The café, client messages, and meeting notes in these guides are
          invented teaching examples. Time estimates use the inputs shown in
          each calculation. Replace them with observations from your own
          projects.
        </p>
        <h2>Corrections and feedback</h2>
        <p>
          When a formula, instruction, or download needs attention, include the
          page and the result you expected.{' '}
          <Link href="/contact">Contact the project.</Link>
        </p>
      </div>
    </div>
  )
}
