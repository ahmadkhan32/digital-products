'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowUp, Bookmark, Bot, Box, Briefcase, ChevronDown, CircleHelp, House, LogOut,
  Menu, MessagesSquare, Newspaper, PanelLeftClose, PanelLeftOpen, Search,
  ShieldCheck, ShoppingBag, Sparkles, Store, UserRound, Wrench, X,
} from 'lucide-react'
import { SocialIcons } from './ContactLinks'
import { useSaved } from './Saves'
import { serviceDivisions, serviceHref } from '../lib/services.mjs'
import { market } from '../lib/market-client'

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
const home = ['/', 'Home', House]
const marketplace = ['/store', 'Marketplace', Store]
const services = ['/services', 'Services', Briefcase]
const tools = ['/tools', 'Tools', Wrench]
const blog = ['/blog', 'Tech Blog', Newspaper]
const requests = ['/requests', 'Requests', MessagesSquare]
const contact = ['/contact', 'Contact', CircleHelp]
const primary = [home, marketplace, services, tools, blog, requests, contact]
const orders = ['/orders', 'My Orders', ShoppingBag]
const saved = ['/saved', 'Saved Items', Bookmark]
const profile = ['/account', 'Profile', UserRound]
const studio = ['/studio', 'Seller Studio', Briefcase]

const serviceMenu = [
  ['/services', 'All Services'],
  ...serviceDivisions.map(({ slug, title }) => [serviceHref(slug), title]),
  ['/services#service-categories', 'Service Categories'],
  ['/services#service-plans', 'Service Plans'],
]
const adminMenu = [
  ['/admin', 'Admin Dashboard', ShieldCheck],
  ['/admin#moderation', 'Moderation'],
  ['/admin#users', 'Users'],
  ['/admin#listings', 'Listings'],
  ['/admin#services', 'Services Management'],
  ['/admin#reports', 'Reports'],
  ['/admin#account', 'Settings'],
]

function accountLinks(session) {
  if (!session.signedIn) return [['/studio', 'Sign In', UserRound], ['/studio?mode=signup', 'Create Account']]
  if (session.canReview) return adminMenu
  if (session.seller) return [
    studio,
    ['/studio#listings', 'My Listings'],
    ['/studio#requests', 'Enquiries', MessagesSquare],
    orders, profile,
  ]
  return [orders, saved, profile]
}

function Disclosure({ label, children, account = false, active = false }) {
  const container = useRef(null)
  const summary = useRef(null)

  useEffect(() => {
    function closeOutside(event) {
      if (container.current && !container.current.contains(event.target)) container.current.open = false
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [])

  return (
    <details ref={container} className={account ? 'hub-dropdown hub-account-menu' : 'hub-dropdown'}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !container.current?.open) return
        event.preventDefault()
        event.stopPropagation()
        container.current.open = false
        summary.current?.focus()
      }}>
      <summary ref={summary} aria-label={label} data-active={active || undefined}>
        {account && <UserRound size={17} aria-hidden="true" />}
        <span>{label}</span>
        <ChevronDown size={15} aria-hidden="true" />
      </summary>
      <div className="hub-dropdown-panel">{children}</div>
    </details>
  )
}

const visitor = { signedIn: false, canReview: false, seller: false }

export function Header() {
  const path = usePathname()
  const { items } = useSaved()
  const [session, setSession] = useState(visitor)
  const [collapsed, setCollapsed] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const header = useRef(null)
  const drawer = useRef(null)
  const menu = useRef(null)

  useEffect(() => {
    drawer.current?.close()
    header.current?.querySelectorAll('details[open]').forEach((item) => { item.open = false })
  }, [path])

  useEffect(() => {
    let request
    function refresh(event) {
      request?.abort()
      if (event && !event.detail) {
        setSession(visitor)
        return
      }
      request = new AbortController()
      fetch('/api/market?session=1', { cache: 'no-store', signal: request.signal })
        .then((response) => response.ok ? response.json() : null)
        .then((data) => { if (data) setSession(data) })
        .catch(() => {})
    }
    const desktop = window.matchMedia('(min-width: 1060px)')
    const closeOnDesktop = (event) => { if (event.matches) drawer.current?.close() }
    refresh()
    window.addEventListener('uc-session', refresh)
    desktop.addEventListener('change', closeOnDesktop)
    return () => {
      request?.abort()
      window.removeEventListener('uc-session', refresh)
      desktop.removeEventListener('change', closeOnDesktop)
    }
  }, [])

  function active(url) {
    if (url.includes('#') || url.includes('?')) return false
    if (url === '/store' && /^\/(marketplace|sellers)\//.test(path)) return true
    return url === path || path.startsWith(url + '/')
  }

  function closeMenus() {
    drawer.current?.close()
    header.current?.querySelectorAll('details[open]').forEach((item) => { item.open = false })
  }

  async function signOut() {
    setSigningOut(true)
    setSignOutError('')
    try {
      await market({ action: 'logout' })
      window.location.assign('/studio')
    } catch (error) {
      setSignOutError(error.message)
      setSigningOut(false)
    }
  }

  function navLink([href, label, Icon], compact = false) {
    const samePageAnchor = href.startsWith(path + '#')
    const NavLink = samePageAnchor ? 'a' : Link
    return (
      <NavLink href={href} key={href} aria-current={active(href) ? 'page' : undefined}
        title={compact ? label : undefined} {...(samePageAnchor ? { onClick: closeMenus } : { onNavigate: closeMenus })}>
        {Icon && <Icon size={18} aria-hidden="true" />}
        <span className="hub-nav-label">{label}</span>
        {href === '/saved' && items.length > 0 && <small className="hub-count">{items.length}</small>}
      </NavLink>
    )
  }

  function logoutButton() {
    return session.signedIn && (
      <>
        <button type="button" className="hub-logout" disabled={signingOut} onClick={signOut}>
          <LogOut size={17} aria-hidden="true" /> {signingOut ? 'Signing out?' : 'Logout'}
        </button>
        {signOutError && <p className="hub-account-error" role="alert">{signOutError}</p>}
      </>
    )
  }

  const account = accountLinks(session)
  const sidebar = [
    ['Explore', [home, marketplace, ['/library', 'Demo Library', Box], requests, services]],
    ['Resources', [tools, ['/ai-tools', 'AI Tools', Sparkles], ['/agents', 'AI Agents', Bot], blog]],
    ['Workspace', [saved, ...(session.signedIn ? [profile] : [['/studio', 'Sign In', UserRound]]),
      ...(session.seller ? [studio] : []), orders, contact, ...(session.canReview ? [adminMenu[0]] : [])]],
  ]

  return (
    <>
      <header id="top" ref={header} className="ucHeader hub-header">
        <div className="ucWrap ucBar hub-topbar">
          <button ref={menu} type="button" className="hub-menu searchicon"
            aria-label="Open navigation" aria-haspopup="dialog" aria-controls="hub-menu"
            aria-expanded={menuOpen} onClick={() => {
              drawer.current?.showModal()
              setMenuOpen(Boolean(drawer.current?.open))
            }}><Menu size={22} aria-hidden="true" /></button>
          <Brand />
          <button type="button" className="hub-collapse searchicon" aria-controls="desktop-navigation"
            aria-expanded={!collapsed} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setCollapsed((value) => !value)}>
            {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
          </button>
          <nav className="hub-primary" aria-label="Main navigation">
            {primary.map((entry) => entry === services ? (
              <Disclosure key="/services" label="Services" active={active('/services')}>
                {serviceMenu.map((link) => navLink(link))}
              </Disclosure>
            ) : navLink(entry.slice(0, 2)))}
          </nav>
          <div className="hub-top-actions">
            <Link href="/search" className="hub-search" aria-label="Search the hub" onNavigate={closeMenus}>
              <Search size={19} aria-hidden="true" />
            </Link>
            {session.signedIn ? (
              <Disclosure label="Account" account>
                {account.map((link) => navLink(link))}
                {logoutButton()}
              </Disclosure>
            ) : (
              <Link href="/studio" className="ucButton hub-account" aria-label="Sign In" onNavigate={closeMenus}>
                <UserRound size={17} aria-hidden="true" /><span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </header>
      <aside className="hub-sidebar" aria-label="Explore the hub" data-collapsed={collapsed || undefined}>
        <nav id="desktop-navigation" aria-label="Sidebar navigation">
          {sidebar.map(([label, links]) => (
            <section className="hub-nav-group" key={label} aria-label={label}>
              <h2>{label}</h2>
              {links.map((link) => navLink(link, collapsed))}
            </section>
          ))}
        </nav>
      </aside>
      <dialog ref={drawer} id="hub-menu" className="hub-drawer" aria-labelledby="hub-drawer-heading"
        onClose={() => { setMenuOpen(false); menu.current?.focus() }}
        onClick={(event) => { if (event.target === drawer.current) closeMenus() }}>
        <div className="hub-drawer-content">
          <div className="hub-drawer-heading">
            <strong id="hub-drawer-heading">Urbannexcart</strong>
            <button type="button" className="searchicon" aria-label="Close navigation" autoFocus
              onClick={closeMenus}><X size={22} aria-hidden="true" /></button>
          </div>
          <nav aria-label="Mobile navigation">
            {sidebar.map(([label, links]) => (
              <section className="hub-nav-group" key={label} aria-label={label}>
                <h2>{label}</h2>
                {links.map((link) => link === services ? (
                  <Disclosure key="/services" label="Services" active={active('/services')}>
                    {serviceMenu.map((item) => navLink(item))}
                  </Disclosure>
                ) : navLink(link))}
              </section>
            ))}
            <section className="hub-nav-group" aria-label="Account">
              <h2>Account</h2>
              {account.filter(([href]) => !sidebar.some(([, links]) => links.some(([url]) => href === url)))
                .map((link) => navLink(link))}
              {logoutButton()}
            </section>
          </nav>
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
            <a href="/services">Technology services</a>
            <a href="/ai-tools">AI tools</a>
            <a href="/agents">AI agents</a>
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
