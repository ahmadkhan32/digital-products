'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bookmark, Menu, Search, X } from 'lucide-react'
import { useSaved } from './Saves'
import { useState, useEffect } from 'react'

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Waris Digital Hub home">
      <img src="/mark.svg" width="36" height="36" alt="" />
      <span>
        Waris<span> Digital Hub</span>
      </span>
    </Link>
  )
}
const nav = [
  ['/', 'Home'],
  ['/library', 'Digital Products'],
  ['/tools', 'Free Tools'],
  ['/agents', 'AI Agents'],
  ['/blog', 'Blog'],
]
export function Header() {
  const path = usePathname(),
    { items } = useSaved()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    setOpen(false)
  }, [path])
  const links = nav.map(([url, label]) => (
    <Link
      key={url}
      aria-current={
        path === url || path.startsWith(url + '/') ? 'page' : undefined
      }
      href={url}
      onClick={() => setOpen(false)}
    >
      {label}
    </Link>
  ))
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      <div className="frame navrow">
        <Brand />
        <nav className="desktopnav" aria-label="Main navigation">
          {links}
        </nav>
        <div className="navright">
          <Link
            href="/search"
            className="searchicon"
            aria-label="Search the hub"
          >
            <Search size={21} />
          </Link>
          <Link
            href="/saved"
            className="navcta"
            aria-label={'Saved items, ' + items.length}
          >
            <Bookmark size={17} fill={items.length ? 'currentColor' : 'none'} />
            <span>Saved</span>
            {items.length > 0 && <b>{items.length}</b>}
          </Link>
          <button
            type="button"
            className="menu"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open}
            aria-controls="mobilenav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobilenav" aria-label="Mobile navigation">
          {links}
        </nav>
      )}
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
          <Link href="/library">Products</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
      </div>
    </footer>
  )
}
