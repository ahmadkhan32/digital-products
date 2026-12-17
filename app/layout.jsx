import { SavedProvider } from '../components/Saves'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/manrope'
import './style.css'
import './market.css'
import '@fontsource-variable/plus-jakarta-sans'
import './solutions.css'
import { Header, Footer } from '../components/Chrome'
import { origin } from '../lib/meta'
export const metadata = {
  metadataBase: new URL(origin),
  title: { default: 'Waris Digital Hub', template: '%s | Waris Digital Hub' },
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
          <main id="main">{children}</main>
          <Footer />
        </SavedProvider>
      </body>
    </html>
  )
}
