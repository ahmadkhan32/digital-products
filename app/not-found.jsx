import Link from 'next/link'
import { PageIntro } from '../components/Cards'
export default function Missing() {
  return (
    <div className="frame inner">
      <PageIntro
        label="404"
        title="Page not found."
        description="You can find the current downloads in the resource library."
      />
      <Link href="/library" className="btn primary">
        Browse library
      </Link>
    </div>
  )
}
