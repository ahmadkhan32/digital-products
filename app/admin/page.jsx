import Studio from '../../components/Studio'
export const metadata = {
  title: 'Admin review',
  robots: { index: false, follow: false },
}
export default function Page() {
  return (
    <>
      <div className="stage-links frame">
        <small>Explore order management with sample data.</small>
        <a href="/orders#review">Receipt review demo →</a>
        <a href="/orders#studio">Seller demo →</a>
        <a href="/account">Staging account →</a>
      </div>
      <Studio review />
    </>
  )
}
