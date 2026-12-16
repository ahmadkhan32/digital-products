import Link from 'next/link'
import { Asterisk, ArrowUpRight, Menu, Search } from 'lucide-react'

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Waris Digital Hub home">
      <span className="brandmark">
        <Asterisk strokeWidth={3.5} size={25} />
      </span>
      <span>
        Waris<span className="brandlight"> Digital Hub</span>
      </span>
    </Link>
  )
}
const nav = [
  ['/library', 'Library'],
  ['/tools', 'Free tools'],
  ['/blog', 'Blog'],
  ['/about', 'About'],
]
export function Header() {
  return (
    <header>
      <div className="frame navrow">
        <Brand />
        <nav className="desktopnav" aria-label="Main navigation">
          {nav.map(([url, label]) => (
            <Link key={url} href={url}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="navright">
          <Link
            href="/search"
            className="searchicon"
            aria-label="Search the hub"
          >
            <Search size={19} />
          </Link>
          <Link href="/library" className="navcta">
            Browse library <ArrowUpRight size={16} />
          </Link>
          <details className="mobilenav">
            <summary aria-label="Open navigation">
              <Menu size={22} />
            </summary>
            <nav aria-label="Mobile navigation">
              {nav.map(([url, label]) => (
                <a key={url} href={url}>
                  {label}
                </a>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  )
}
export function Footer() {
  return (
    <footer>
      <div className="frame footrow">
        <div>
          <Brand />
          <p>AI tools and templates for freelance client work.</p>
        </div>
        <nav aria-label="Footer navigation">
          <Link href="/blog">Blog</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
      </div>
    </footer>
  )
}
