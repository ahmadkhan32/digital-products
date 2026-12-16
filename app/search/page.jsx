import SearchHub from '../../components/SearchHub'
import { PageIntro } from '../../components/Cards'
export const metadata = {
  title: 'Search the hub',
  robots: { index: false, follow: true },
}
export default function Search() {
  return (
    <div className="frame inner">
      <PageIntro
        label="DISCOVER"
        title="Search the hub."
        description="Find downloads, tools, and guides in one place."
      />
      <SearchHub />
    </div>
  )
}
