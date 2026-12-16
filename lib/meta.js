export const origin = 'https://digital-products-website-teal.vercel.app'
export function meta(title, description, path, type = 'website') {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      title,
      description,
      url: path,
      siteName: 'Waris Digital Hub',
      images: ['/art/onboarding-kit.webp'],
    },
  }
}
