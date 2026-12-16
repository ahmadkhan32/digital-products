import SellerStorefront from '../../../components/SellerStorefront'

export const metadata = {
  title: 'Creator storefront',
  robots: { index: false, follow: true },
}

export default async function SellerPage({ params }) {
  const { handle } = await params
  return <SellerStorefront handle={decodeURIComponent(handle)} />
}
