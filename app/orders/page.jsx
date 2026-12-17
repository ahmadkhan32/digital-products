import Marketplace from '../../components/Marketplace'
export const metadata = {
  title: 'Orders and credits',
  robots: { index: false, follow: false },
}
export default function Page() {
  return (
    <div id="waris41">
      <Marketplace embedded initial="orders" />
    </div>
  )
}
