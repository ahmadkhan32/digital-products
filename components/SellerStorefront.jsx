'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Images,
  Store,
} from 'lucide-react'
import { market } from './Offers'
import { money } from '../lib/market'

export default function SellerStorefront({ handle }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    market(null, '?seller=' + encodeURIComponent(handle))
      .then(setData)
      .catch((e) => setError(e.message))
  }, [handle])

  if (error) {
    return (
      <div className="frame inner">
        <Link className="back" href="/library">
          <ArrowLeft size={16} /> Back to digital products
        </Link>
        <div className="empty">
          <h2>Seller storefront not found</h2>
          <p>{error}</p>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="frame inner">
        <p>Loading seller storefront…</p>
      </div>
    )
  }

  const { seller, products } = data

  return (
    <div className="frame inner">
      <Link className="back" href="/library">
        <ArrowLeft size={16} /> All digital products
      </Link>
      <div className="authpanel sellerhero">
        <div className="sellerrow">
          <span className="toolicon kit">
            <Store size={24} />
          </span>
          <div>
            <span className="micro">
              {seller.verified ? 'APPROVED LISTINGS' : 'CREATOR PROFILE'}
            </span>
            <h1>{seller.displayName || seller.name}</h1>
            <span>@{seller.name}</span>
            <p className="lede">{seller.headline}</p>
          </div>
        </div>
        {seller.bio && <p>{seller.bio}</p>}
        <div className="metachips">
          {seller.roles?.map((role) => (
            <span key={role}>{role}</span>
          ))}
          {['github', 'linkedin'].map(
            (key) =>
              seller[key] && (
                <a
                  key={key}
                  href={seller[key]}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                >
                  {key === 'github' ? 'GitHub' : 'LinkedIn'}{' '}
                  <ExternalLink size={13} />
                </a>
              ),
          )}
          {seller.skills && <span>Skills: {seller.skills}</span>}
          <span>
            {products.length} approved product{products.length === 1 ? '' : 's'}
          </span>
          {seller.contactNote && <span>Contact: {seller.contactNote}</span>}
          {seller.portfolioUrl && (
            <a
              href={seller.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
            >
              Portfolio <ExternalLink size={13} />
            </a>
          )}
        </div>
      </div>

      <section className="community">
        <h2>Products by @{seller.name}</h2>
        {!products.length ? (
          <div className="empty">
            <p>This creator has no approved public listings yet.</p>
          </div>
        ) : (
          <div className="mpgrid">
            {products.map((p) => (
              <article className="listingcard" key={p.id}>
                <Link href={'/marketplace/' + p.id} className="listingmedia">
                  {p.coverUrl && <img src={p.coverUrl} alt={p.title} />}
                  {p.screenshots?.length > 0 && (
                    <span className="shotbadge">
                      <Images size={13} /> {p.screenshots.length} UI screens
                    </span>
                  )}
                </Link>
                <div className="listingbody">
                  <div className="tagrow">
                    <span className="tag">{p.category}</span>
                    {p.subcategory && (
                      <span className="tag neutral">{p.subcategory}</span>
                    )}
                  </div>
                  <h3>
                    <Link href={'/marketplace/' + p.id}>{p.title}</Link>
                  </h3>
                  <p>{p.problemSolved || p.description}</p>
                  <div className="listingmeta">
                    <strong>{money(p.price, p.currency)}</strong>
                    <Link className="btn primary" href={'/marketplace/' + p.id}>
                      View UI &amp; contact <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
