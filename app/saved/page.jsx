import Bookmarks from '../../components/Bookmarks'
export const metadata = {
  title: 'Saved resources',
  robots: { index: false, follow: true },
}
export default function Page() {
  return <Bookmarks />
}
