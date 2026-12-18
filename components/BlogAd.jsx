'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'

export default function BlogAd({ client, slot }) {
  const path = usePathname()
  const unit = useRef(null)
  const [choice, setChoice] = useState(null)
  const article = /^\/blog\/[a-z0-9-]+\/?$/.test(path)
  const enabled = /^ca-pub-\d{16}$/.test(client || '') && /^\d{6,12}$/.test(slot || '')
  const decision = choice?.path === path ? choice.allow : undefined
  const showAd = article && enabled && decision === true

  useEffect(() => {
    if (!showAd || !unit.current) return

    const script = document.createElement('script')
    script.async = true
    script.crossOrigin = 'anonymous'
    script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + client
    document.head.appendChild(script)

    if (!unit.current.dataset.started) {
      unit.current.dataset.started = '1'
      const queue = window.adsbygoogle ||= []
      queue.push({})
    }

    // Leave the ad runtime with this article when following another route.
    function navigate(event) {
      const link = event.target.closest?.('a[href]')
      if (!link || event.defaultPrevented || event.button !== 0 || event.altKey ||
        event.ctrlKey || event.metaKey || event.shiftKey || link.target || link.hasAttribute('download') ||
        link.origin !== location.origin || link.pathname === location.pathname) return
      event.preventDefault()
      event.stopPropagation()
      location.assign(link.href)
    }
    const back = () => location.reload()
    window.addEventListener('click', navigate, true)
    window.addEventListener('popstate', back)
    return () => {
      script.remove()
      window.removeEventListener('click', navigate, true)
      window.removeEventListener('popstate', back)
    }
  }, [showAd, client])

  if (!article || !enabled || decision === false) return null
  return (
    <aside className="ucAd" aria-label="Advertising">
      {showAd ? (
        <>
          <small>Advertisement</small>
          <ins ref={unit} className="adsbygoogle" style={{ display: 'block' }}
            data-ad-client={client} data-ad-slot={slot} data-ad-format="auto"
            data-full-width-responsive="true" />
          <button className="textlink" type="button" onClick={() => location.reload()}>
            Turn off this ad
          </button>
        </>
      ) : (
        <>
          <small>
            Allow a Google ad on this article? Google may use cookies and device identifiers.{' '}
            <a href="/privacy">Privacy details</a>
          </small>
          <button className="ucButton soft" type="button" onClick={() => setChoice({ path, allow: false })}>No thanks</button>
          <button className="ucButton soft" type="button" onClick={() => setChoice({ path, allow: true })}>Allow ad</button>
        </>
      )}
    </aside>
  )
}
