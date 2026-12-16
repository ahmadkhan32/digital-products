'use client'
import { useState, useEffect, createContext, useContext } from 'react'
import { Bookmark } from 'lucide-react'
const Saved = createContext(null)
const key = 'waris-bookmarks-v1'
export function SavedProvider({ children }) {
  const [items, setItems] = useState([])
  const [ready, setReady] = useState(false)
  const [temporary, setTemporary] = useState(false)
  useEffect(() => {
    function read() {
      try {
        const list = JSON.parse(localStorage.getItem(key) || '[]')
        if (Array.isArray(list))
          setItems(list.filter((x) => typeof x === 'string'))
      } catch {
        setTemporary(true)
      }
      setReady(true)
    }
    read()
    window.addEventListener('storage', read)
    return () => window.removeEventListener('storage', read)
  }, [])
  function toggle(id) {
    const next = items.includes(id)
      ? items.filter((x) => x !== id)
      : [...items, id]
    setItems(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      setTemporary(true)
    }
  }
  return (
    <Saved.Provider value={{ items, toggle, ready, temporary }}>
      {children}
    </Saved.Provider>
  )
}
export function useSaved() {
  return useContext(Saved)
}
export function Save({ id, title }) {
  const { items, toggle, ready } = useSaved()
  const active = items.includes(id)
  const label = active ? 'Remove ' + title + ' from saved' : 'Save ' + title
  return (
    <button
      disabled={!ready}
      type="button"
      aria-pressed={active}
      title={label}
      aria-label={label}
      onClick={() => toggle(id)}
      className="save"
    >
      <Bookmark size={17} fill={active ? 'currentColor' : 'none'} />
    </button>
  )
}
