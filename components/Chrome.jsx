'use client'
import { usePathname } from 'next/navigation'
import {
  Bookmark,
  Menu,
  Search,
  X,
  ShoppingBag,
  ArrowUpRight,
} from 'lucide-react'
import { useSaved } from './Saves'
import { useState, useEffect } from 'react'

export function Brand() {
  return (
    <a className="ucBrand" href="/" aria-label="Urbannexcart home">
      <i className="brandMark" />
      <i className="brandText" />
    </a>
  )
}
const links = [
  ['/', 'Home'],
  ['/store', 'Marketplace'],
  ['/tools', 'Tools'],
  ['/blog', 'Tech blog'],
  ['/requests', 'Requests'],
]
export function Header() {
  const path = usePathname()
  const { items } = useSaved()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    setOpen(false)
  }, [path])
  return (
    <header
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
          {[
            ...links,
            ['/orders', 'My orders'],
            ['/saved', 'Saved'],
            ['/studio', 'Sign in / Sell'],
          ].map(([url, name]) => (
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
          <a className="ucButton" href="/studio">
            My account <ArrowUpRight />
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
          <div>
            <img
              loading="lazy"
              src="/urbannexcart.webp"
              width="216"
              height="144"
              alt="Urbannexcart — Smarter tech. Better tomorrow."
            />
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
            <a href="/studio">Sign in / Sell</a>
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
          © 2026 Urbannexcart <span>Smarter tech. Better tomorrow.</span>
        </div>
      </div>
    </footer>
  )
}
