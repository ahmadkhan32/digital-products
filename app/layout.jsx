import { SavedProvider } from '../components/Saves'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/manrope'
import './style.css'
import './market.css'
import '@fontsource-variable/plus-jakarta-sans'
import './solutions.css'
import './urban.css'
import './account.css'
import './release.css'
import './hub-shell.css'
import './brand-4-3.css'
import { Header, Footer } from '../components/Chrome'
import { origin } from '../lib/meta'
const adsPublisher = process.env.ADSENSE_CLIENT || ''
export const metadata = {
  ...(/^ca-pub-\d{16}$/.test(adsPublisher) && {
    other: { 'google-adsense-account': adsPublisher },
  }),
  metadataBase: new URL(origin),
  title: { default: 'Urbannexcart', template: '%s | Urbannexcart' },
}
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <SavedProvider>
          <Header />
          <main id="main" tabIndex={-1}>{children}</main>
          <Footer />
        </SavedProvider>
      </body>
    </html>
  )
}
