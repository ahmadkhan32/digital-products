'use client'
import { usePathname } from 'next/navigation'
import {
  Bookmark,
  Menu,
  Search,
  X,
  ShoppingBag,
  ArrowUpRight,
  ArrowUp,
  UserRound,
} from 'lucide-react'
import { SocialIcons } from './ContactLinks'
import { useSaved } from './Saves'
import { useState, useEffect } from 'react'

export function Brand() {
  return (
    <a className="ucBrand" href="/" aria-label="Urbannexcart home">
      <span className="ucEmblem">
        <img src="/urbannexcart.webp" alt="" width="1536" height="1024" />
      </span>
      <span className="ucWordmark">
        <img src="/urbannexcart.webp" alt="" width="1536" height="1024" />
      </span>
      <small className="ucTagline">Smarter tech. <strong>Better tomorrow.</strong></small>
    </a>
  )
}
const links = [
  ['/store', 'Marketplace'],
  ['/tools', 'Tools'],
  ['/blog', 'Tech blog'],
  ['/requests', 'Requests'],
]
export function Header() {
  const path = usePathname()
  const { items } = useSaved()
  const [open, setOpen] = useState(false)
  const [signedIn, session] = useState(false)
  useEffect(() => {
    setOpen(false)
    const controller = new AbortController()
    const change = (e) => {
      controller.abort()
      session(!!e.detail)
    }
    window.addEventListener('uc-session', change)
    fetch('/api/market?session=1', {
      cache: 'no-store',
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((r) => session(!!r.signedIn))
      .catch(() => {})
    return () => {
      controller.abort()
      window.removeEventListener('uc-session', change)
    }
  }, [path])
  return (
    <header
      id="top"
      className="ucHeader"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      <div className="ucWrap ucBar">
        <Brand />
        <nav
          id="ucMenu"
          aria-label="Main navigation"
          className={open ? 'open' : ''}
        >
          {links.map(([url, name]) => (
            <a
              key={url}
              href={url}
              aria-current={
                path === url || path.startsWith(url + '/') ? 'page' : undefined
              }
            >
              {name}
            </a>
          ))}
          <a className="compact" href="/search">
            Search
          </a>
          <a className="compact" href="/saved">
            Saved ({items.length})
          </a>
          <a className="compact" href="/orders">
            My orders
          </a>
          {!signedIn && (
            <a className="compact" href="/studio">
              Sign in
            </a>
          )}
        </nav>
        <div className="ucNavBtns">
          <a aria-label="Search" title="Search" href="/search">
            <Search />
          </a>
          <a
            aria-label={'Saved items, ' + items.length}
            title="Saved"
            href="/saved"
          >
            <Bookmark fill={items.length ? 'currentColor' : 'none'} />
          </a>
          <a aria-label="My orders" title="My orders" href="/orders">
            <ShoppingBag />
          </a>
          {!signedIn && (
            <a className="navSignIn" href="/studio">
              Sign in
            </a>
          )}
          <a
            className="ucButton"
            href={signedIn ? '/studio' : '/studio?mode=signup'}
          >
            {signedIn ? (
              <>
                <UserRound /> My account
              </>
            ) : (
              <>
                Create account <ArrowUpRight />
              </>
            )}
          </a>
          <button
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="ucMenu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
export function Footer() {
  return (
    <footer className="ucFooter">
      <div className="ucWrap">
        <div className="ucFootGrid">
          <div className="ucIdentity">
            <Brand />
            <p>Explore digital tools, try live demos, and buy directly from creators.</p>
            <SocialIcons />
          </div>
          <div>
            <b>Discover</b>
            <a href="/store">Marketplace</a>
            <a href="/library">Demo library</a>
            <a href="/blog">Tech blog</a>
            <a href="/tools">Tools</a>
          </div>
          <div>
            <b>Build</b>
            <a href="/ai-tools">AI tools</a>
            <a href="/agents">AI agents</a>
            <a href="/services">Services</a>
            <a href="/requests">Project requests</a>
          </div>
          <div>
            <b>Account</b>
            <a href="/studio">Account and studio</a>
            <a href="/orders">My orders</a>
            <a href="/saved">Saved items</a>
          </div>
          <div>
            <b>Urbannexcart</b>
            <a href="/about">About</a>
            <a href="/contact">Contact</a>
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
          </div>
        </div>
        <div className="ucCredit">
          <span>© 2026 Urbannexcart</span>
          <a href="#top">Back to top <ArrowUp size={15} aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  )
}
