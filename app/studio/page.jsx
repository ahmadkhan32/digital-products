import Studio from '../../components/Studio'
export const metadata = {
  title: 'Seller studio',
  robots: { index: false, follow: false },
}
export default function Page() {
  return (
    <>
      <div className="stage-links frame">
        <small>One account for buying and selling.</small>
        <a href="/orders">Orders, receipts and downloads →</a>
      </div>
      <Studio />
    </>
  )
}
