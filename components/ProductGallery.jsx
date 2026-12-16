'use client'
import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'

export default function ProductGallery({ coverUrl, screenshots = [], title }) {
  const media = [
    ...(coverUrl ? [{ id: 'cover', url: coverUrl, caption: 'Cover preview' }] : []),
    ...screenshots,
  ]
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState(false)

  useEffect(() => {
    setIndex(0)
  }, [coverUrl])

  useEffect(() => {
    if (!zoom) return
    const onKey = (e) => {
      if (e.key === 'Escape') setZoom(false)
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % media.length)
      if (e.key === 'ArrowLeft')
        setIndex((i) => (i - 1 + media.length) % media.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [zoom, media.length])

  if (!media.length) return null
  const current = media[index] || media[0]

  return (
    <div className="gallerywrap">
      <div className="gallerymain">
        <img
          src={current.url}
          alt={current.caption || title}
          onClick={() => setZoom(true)}
        />
        <button
          type="button"
          className="zoombtn"
          aria-label="Enlarge screenshot"
          onClick={() => setZoom(true)}
        >
          <Maximize2 size={16} />
          {current.caption || `Preview ${index + 1}`}
        </button>
      </div>
      {media.length > 1 && (
        <div className="gallerythumbs" role="group" aria-label="UI screenshots">
          {media.map((m, i) => (
            <button
              key={m.id || i}
              type="button"
              aria-pressed={i === index}
              className={i === index ? 'thumb active' : 'thumb'}
              onClick={() => setIndex(i)}
            >
              <img src={m.url} alt={m.caption || `Screen ${i + 1}`} />
              <span>{m.caption || `Screen ${i + 1}`}</span>
            </button>
          ))}
        </div>
      )}
      {zoom && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={title + ' screenshot viewer'}
          onClick={() => setZoom(false)}
        >
          <div className="lightboxinner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lbclose"
              aria-label="Close preview"
              onClick={() => setZoom(false)}
            >
              <X size={20} />
            </button>
            <img src={current.url} alt={current.caption || title} />
            <div className="lbbar">
              <span>
                {current.caption || `Preview ${index + 1}`} ({index + 1}/
                {media.length})
              </span>
              {media.length > 1 && (
                <div>
                  <button
                    type="button"
                    aria-label="Previous screenshot"
                    onClick={() =>
                      setIndex((i) => (i - 1 + media.length) % media.length)
                    }
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next screenshot"
                    onClick={() => setIndex((i) => (i + 1) % media.length)}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
