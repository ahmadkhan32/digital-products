'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Flag,
  Send,
  ShieldCheck,
  Store,
  Wrench,
} from 'lucide-react'
import { market } from './Offers'
import { Checkout } from './Purchase'
import ProductGallery from './ProductGallery'
import { money } from '../lib/market'

export default function MarketplaceDetail({ id }) {
  const [product, setProduct] = useState(null)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [inquiryState, setInquiryState] = useState('')
  const [showReport, setShowReport] = useState(false)
  const [reportStatus, setReportStatus] = useState('')

  useEffect(() => {
    market(null, '?product=' + encodeURIComponent(id))
      .then((d) => {
        setProduct(d.product)
        setStatus(d.status || 'Approved')
      })
      .catch((e) => setError(e.message))
  }, [id])

  useEffect(() => {
    if (product && location.hash === '#purchase')
      document.getElementById('purchase')?.scrollIntoView()
  }, [product])
  async function sendInquiry(e) {
    e.preventDefault()
    setInquiryState('Sending…')
    try {
      await market({ action: 'request', id: product.id, body: message })
      setInquiryState('Sent')
      setMessage('')
    } catch (err) {
      setInquiryState(err.message)
    }
  }

  async function submitReport(e) {
    e.preventDefault()
    setReportStatus('Submitting…')
    const fd = new FormData(e.target)
    try {
      await market({
        action: 'report',
        id: product.id,
        reason: fd.get('reason'),
        details: fd.get('details'),
      })
      setReportStatus('Report recorded for administrator review.')
      e.target.reset()
    } catch (err) {
      setReportStatus(err.message)
    }
  }

  if (error) {
    return (
      <div className="frame inner">
        <Link className="back" href="/library">
          <ArrowLeft size={16} />
          Digital products
        </Link>
        <div className="empty">
          <h2>Listing unavailable</h2>
          <p>{error}</p>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="frame inner">
        <p>Loading product gallery and details…</p>
      </div>
    )
  }

  return (
    <div className="frame inner">
      <Link className="back" href="/library">
        <ArrowLeft size={16} />
        Back to digital products
      </Link>

      {status !== 'Approved' && (
        <div className="demonote">
          Preview mode · Status: {status}. Only you and administrators can see
          this page until approved.
        </div>
      )}

      <div className="mpdetailgrid">
        <div>
          <ProductGallery
            coverUrl={product.coverUrl}
            screenshots={product.screenshots}
            title={product.title}
          />
          <div className="reading mpprose">
            {product.problemSolved && (
              <>
                <h2>Problem this product solves</h2>
                <p>{product.problemSolved}</p>
              </>
            )}
            <h2>Description &amp; included files</h2>
            <p>{product.description}</p>
            {product.installNotes && (
              <>
                <h2>Installation &amp; support policy</h2>
                <p>{product.installNotes}</p>
              </>
            )}
          </div>
        </div>

        <aside className="mpsidebar">
          <div className="sidecard">
            <div className="tagrow">
              <span className="tag">{product.category}</span>
              {product.subcategory && (
                <span className="tag neutral">{product.subcategory}</span>
              )}
            </div>
            <h1>{product.title}</h1>
            <strong className="mpprice">
              {money(product.price, product.currency)}
            </strong>
            <div className="specgrid">
              <div>
                <small>Format</small>
                <b>
                  {product.ext?.toUpperCase()} ·{' '}
                  {Math.max(1, Math.round((product.size || 0) / 1024))} KB
                </b>
              </div>
              <div>
                <small>Licence</small>
                <b>{product.license}</b>
              </div>
              {product.techStack && (
                <div>
                  <small>Stack</small>
                  <b>{product.techStack}</b>
                </div>
              )}
              <div>
                <small>Version</small>
                <b>v{product.version || '1.0.0'}</b>
              </div>
              <div>
                <small>Support</small>
                <b>
                  {product.supportPeriod || '14 days via Urbannexcart messages'}
                </b>
              </div>
              <div>
                <small>UI gallery</small>
                <b>{product.screenshots?.length || 0} screenshots</b>
              </div>
            </div>
            {(product.liveDemoUrl || product.demoVideoUrl) && (
              <div className="studioactions">
                {product.liveDemoUrl && (
                  <a
                    className="btn secondary"
                    href={product.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                  >
                    Open live demo <ExternalLink size={16} />
                  </a>
                )}
                {product.demoVideoUrl && (
                  <a
                    className="btn secondary"
                    href={product.demoVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                  >
                    Watch walkthrough <ExternalLink size={16} />
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="sidecard">
            <span className="micro">CREATOR STOREFRONT</span>
            <div className="sellerrow">
              <span className="toolicon kit">
                <Store size={20} />
              </span>
              <div>
                <h3>@{product.seller?.name}</h3>
                <p>{product.seller?.headline}</p>
              </div>
            </div>
            <Link
              className="textlink"
              href={
                '/sellers/' + encodeURIComponent(product.seller?.name || '')
              }
            >
              View seller profile &amp; products <ArrowRight size={15} />
            </Link>
            <div className="ucButtons sellerButtons">
              {product.whatsapp && (
                <a
                  className="ucButton whatsapp"
                  rel="noreferrer"
                  target="_blank"
                  href={
                    'https://wa.me/' +
                    product.whatsapp +
                    '?text=' +
                    encodeURIComponent(
                      'Hi, I am interested in ' +
                        product.title +
                        ' · ' +
                        location.href.split('#')[0],
                    )
                  }
                >
                  WhatsApp seller ↗
                </a>
              )}
              <a className="ucButton soft" href="#contact">
                Send enquiry
              </a>
            </div>
          </div>

          {status === 'Approved' && (
            <Checkout product={product} key={product.id} />
          )}
          <div className="sidecard" id="contact">
            <span className="micro">SELLER CONTACT</span>
            <h3>Contact seller or request customization</h3>
            <p>
              Ask about setup, custom features or delivery. Urbannexcart does
              not collect payments or hold escrow.
            </p>

            {inquiryState === 'Sent' ? (
              <p role="status">
                Message sent!{' '}
                <Link className="textlink" href="/studio">
                  Track replies in Seller studio →
                </Link>
              </p>
            ) : (
              <form className="marketform" onSubmit={sendInquiry}>
                <div className="quickchips">
                  <button
                    type="button"
                    onClick={() =>
                      setMessage(
                        'Hi, I viewed your screenshots and would like to purchase this product. How should we arrange delivery and setup?',
                      )
                    }
                  >
                    Buy / delivery inquiry
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setMessage(
                        'Hi, can you customize this product with our branding and extra fields? Please share a quote and timeline.',
                      )
                    }
                  >
                    <Wrench size={13} /> Request customization
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setMessage(
                        'Hi, I would like the optional installation & hosting setup alongside this product license. When can we schedule setup?',
                      )
                    }
                  >
                    Ask about setup service
                  </button>
                </div>
                <textarea
                  required
                  minLength={10}
                  maxLength={1200}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your question, customization needs, or preferred contact details…"
                />
                <button
                  className="btn primary"
                  disabled={inquiryState === 'Sending…'}
                >
                  <Send size={16} />
                  {inquiryState === 'Sending…' ? 'Sending…' : 'Send to seller'}
                </button>
                {inquiryState && inquiryState !== 'Sending…' && (
                  <p role="status">
                    {inquiryState}{' '}
                    {inquiryState.startsWith('Sign in') && (
                      <Link className="textlink" href="/studio">
                        Sign in / Create buyer account →
                      </Link>
                    )}
                  </p>
                )}
              </form>
            )}
          </div>

          <div className="reportbox">
            <button
              type="button"
              className="textlink"
              onClick={() => setShowReport((v) => !v)}
            >
              <Flag size={15} /> Report copyright or misleading screenshots
            </button>
            {showReport && (
              <form className="marketform" onSubmit={submitReport}>
                <label>
                  Reason
                  <select name="reason" required>
                    <option>Copyright infringement</option>
                    <option>Fake or misleading screenshots</option>
                    <option>Broken file or scam</option>
                    <option>Inappropriate content</option>
                  </select>
                </label>
                <label>
                  Details
                  <textarea
                    name="details"
                    required
                    minLength={10}
                    maxLength={500}
                    placeholder="Describe the issue clearly for administrator review."
                  />
                </label>
                <button className="btn secondary">Submit report</button>
                {reportStatus && <p role="status">{reportStatus}</p>}
              </form>
            )}
            <p className="trustnote">
              <ShieldCheck size={14} /> Reviewed manually before listing. Check{' '}
              <Link href="/terms">marketplace terms</Link>.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
