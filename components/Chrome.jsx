'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  ArrowUp, Bookmark, Bot, Box, Briefcase, CircleHelp, House, Menu, MessagesSquare,
  Newspaper, Search, ShieldCheck, ShoppingBag, Sparkles, Store, UserRound, Wrench, X,
} from 'lucide-react'
import { SocialIcons } from './ContactLinks'
import { useSaved } from './Saves'
import { useState, useEffect, useRef } from 'react'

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
const groups = [
  ['Explore', [
    ['/', 'Overview', House],
    ['/store', 'Marketplace', Store],
    ['/library', 'Demo library', Box],
    ['/requests', 'Product requests', MessagesSquare],
    ['/services', 'Services', Briefcase],
  ]],
  ['Resources', [
    ['/tools', 'Free tools', Wrench],
    ['/ai-tools', 'AI tools', Sparkles],
    ['/agents', 'AI agents', Bot],
    ['/blog', 'Blog', Newspaper],
  ]],
  ['Workspace', [
    ['/saved', 'Saved items', Bookmark],
    ['/account', 'My account', UserRound],
    ['/studio', 'Seller studio', Briefcase],
    ['/orders', 'My orders', ShoppingBag],
    ['/contact', 'Contact & support', CircleHelp],
  ]],
]

export function Header() {
  const path = usePathname()
  const { items } = useSaved()
  const [canReview, setCanReview] = useState(false)
  const [signedIn, setSignedIn] = useState(false)
  const drawer = useRef(null)
  const menu = useRef(null)

  useEffect(() => {
    drawer.current?.close()
    const controller = new AbortController()
    fetch('/api/market?session=1', { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => {
        setCanReview(Boolean(data.canReview))
        setSignedIn(Boolean(data.signedIn))
      })
      .catch(() => {})
    const refresh = (event) => {
      controller.abort()
      setSignedIn(Boolean(event.detail))
      if (!event.detail) setCanReview(false)
      else fetch('/api/market?session=1', { cache: 'no-store' })
        .then((response) => response.json())
        .then((data) => setCanReview(Boolean(data.canReview)))
        .catch(() => {})
    }
    const desktop = window.matchMedia('(min-width: 1060px)')
    const closeOnDesktop = (event) => { if (event.matches) drawer.current?.close() }
    window.addEventListener('uc-session', refresh)
    desktop.addEventListener('change', closeOnDesktop)
    return () => {
      desktop.removeEventListener('change', closeOnDesktop)
      controller.abort()
      window.removeEventListener('uc-session', refresh)
    }
  }, [path])

  function links() {
    return groups.map(([label, routes]) => (
      <section key={label} className="hub-nav-group" aria-label={label}>
        <h2>{label}</h2>
        {routes.map(([url, name, Icon]) => (
          <Link
            key={url}
            href={url}
            aria-current={path === url || path.startsWith(url + '/') ? 'page' : undefined}
            onClick={() => drawer.current?.close()}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{name}</span>
            {url === '/saved' && items.length > 0 && <small>{items.length}</small>}
          </Link>
        ))}
        {label === 'Workspace' && canReview && (
          <Link href="/admin" aria-current={path === '/admin' ? 'page' : undefined}
            onClick={() => drawer.current?.close()}>
            <ShieldCheck size={18} aria-hidden="true" /> Moderation
          </Link>
        )}
      </section>
    ))
  }

  return (
    <>
      <header id="top" className="ucHeader hub-header">
        <div className="ucWrap ucBar hub-topbar">
          <button ref={menu} type="button" className="hub-menu searchicon"
            aria-label="Open navigation" aria-haspopup="dialog" aria-controls="hub-menu"
            onClick={() => drawer.current?.showModal()}>
            <Menu size={23} />
          </button>
          <Brand />
          <div className="hub-top-actions">
            <Link href="/search" className="hub-search" aria-label="Search the hub">
              <Search size={18} aria-hidden="true" /><span>Search the hub</span>
            </Link>
            <Link href={signedIn ? '/account' : '/studio?mode=signup'} className="ucButton hub-account"
              aria-label={signedIn ? 'My account' : 'Create account'}>
              <UserRound size={17} aria-hidden="true" /><span>{signedIn ? 'My account' : 'Create account'}</span>
            </Link>
          </div>
        </div>
      </header>
      <aside className="hub-sidebar" aria-label="Explore the hub">
        <nav aria-label="Main navigation">{links()}</nav>
      </aside>
      <dialog ref={drawer} id="hub-menu" className="hub-drawer" aria-labelledby="hub-drawer-heading"
        onClose={() => menu.current?.focus()} onClick={(event) => {
          if (event.target === drawer.current) drawer.current.close()
        }}>
        <div className="hub-drawer-content">
          <div className="hub-drawer-heading">
            <strong id="hub-drawer-heading">Urbannexcart</strong>
            <button className="searchicon" type="button" aria-label="Close navigation"
              onClick={() => drawer.current?.close()} autoFocus><X size={22} /></button>
          </div>
          <nav aria-label="Mobile navigation">{links()}</nav>
        </div>
      </dialog>
    </>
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
