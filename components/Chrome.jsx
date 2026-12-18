'use client'
import { usePathname } from 'next/navigation'
import {
  Bookmark,
  Menu,
  Search,
  X,
  ShoppingBag,
  ArrowUpRight,
  UserRound,
} from 'lucide-react'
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
const socialLinks = [
  {
    type: 'whatsapp',
    label: 'WhatsApp Ireland',
    detail: '+353 83 129 0494',
    href: 'https://wa.me/353831290494',
  },
  {
    type: 'whatsapp',
    label: 'WhatsApp Pakistan',
    detail: '+92 347 083 8718',
    href: 'https://wa.me/923470838718',
  },
  {
    type: 'instagram',
    label: 'Instagram',
    detail: '@jtcolections3',
    href: 'https://www.instagram.com/jtcolections3/',
  },
  {
    type: 'facebook',
    label: 'Facebook',
    detail: 'Open Facebook',
    href: 'https://web.facebook.com/?_rdc=1&_rdr#',
  },
]

function SocialIcon({ type }) {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {type === 'whatsapp' ? (
        <>
          <path fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinejoin="round" d="M3.85 16.8a9.4 9.4 0 1 1 3.45 3.35L2 21.6z" />
          <path d="M8.35 6.7c.33-.08.77-.09 1 .4l1.07 2.54c.11.3-.05.63-.39 1.02l-.58.69c.65 1.53 2 2.75 3.46 3.33.32.14.52.09.7-.15l.97-1.17c.2-.24.48-.3.86-.13l2.26 1.08c.35.16.38.44.32.84-.19 1.42-1.59 2.4-2.99 2.24-3.12-.35-7.82-4.02-8.26-7.45-.17-1.26.45-2.89 1.58-3.24Z" />
        </>
      ) : type === 'instagram' ? (
        <>
          <g fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.7" />
            <circle cx="12" cy="12" r="4.45" />
          </g>
          <circle cx="17.8" cy="6.3" r="1.25" />
        </>
      ) : (
        <path d="M22.5 12a10.5 10.5 0 1 0-12.2 10.37v-7.34H7.65V12h2.65V9.67c0-2.74 1.63-4.25 4.1-4.25 1.2 0 2.45.22 2.45.22v2.64h-1.39c-1.36 0-1.78.84-1.78 1.71V12h3l-.48 3.03h-2.52v7.34A10.5 10.5 0 0 0 22.5 12Z" />
      )}
    </svg>
  )
}

export function SocialLinks() {
  return (
    <nav className="ucSocial" aria-label="Urbannexcart contact and social links">
      {socialLinks.map(({ type, label, detail, href }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={type}
        >
          <SocialIcon type={type} />
          <span>
            {label}
            <small>{detail}</small>
          </span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      ))}
    </nav>
  )
}

export function Footer() {
  const path = usePathname()
  return (
    <footer className="ucFooter">
      <div className="ucWrap">
        <div className="ucFootGrid">
          <div>
            <a href="/" aria-label="Urbannexcart home">
              <img
                loading="lazy"
                src="/urbannexcart.webp"
                width="210"
                height="140"
                alt="Urbannexcart — Smarter tech. Better tomorrow."
              />
            </a>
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
        {path !== '/contact' && <SocialLinks />}
        <div className="ucCredit">
          © 2026 Urbannexcart <span>Smarter tech. Better tomorrow.</span>
        </div>
      </div>
    </footer>
  )
}
