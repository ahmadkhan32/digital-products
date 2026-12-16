import MarketplaceDetail from '../../../components/MarketplaceDetail'

export const metadata = {
  title: 'Marketplace product gallery',
  robots: { index: false, follow: true },
}

export default async function MarketplaceProductPage({ params }) {
  const { id } = await params
  return <MarketplaceDetail id={id} />
}
