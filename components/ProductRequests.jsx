'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, MessageSquarePlus, Send, CheckCircle2 } from 'lucide-react'
import { market } from './Offers'
import { Filters } from './Shelf'
import { categories } from '../lib/catalog'
import { money } from '../lib/market'

export default function ProductRequests() {
  const [items, setItems] = useState([])
  const [user, setUser] = useState(null)
  const [myProducts, setMyProducts] = useState([])
  const [active, setActive] = useState('All requests')
  const [openForm, setOpenForm] = useState(false)
  const [proposeId, setProposeId] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  async function refresh() {
    const [reqData, me] = await Promise.all([
      market(null, '?requests=1'),
      market().catch(() => ({ user: null })),
    ])
    setItems(reqData.items || [])
    setUser(me.user || null)
    setMyProducts(
      (me.products || []).filter((p) => p.mine && p.status === 'Approved'),
    )
  }

  useEffect(() => {
    refresh().catch((e) => setError(e.message))
  }, [])

  async function postRequest(e) {
    e.preventDefault()
    setError('')
    setNotice('')
    setBusy(true)
    try {
      const fd = new FormData(e.target)
      await market({
        action: 'buyer-request',
        title: fd.get('title'),
        category: fd.get('category'),
        budget: Number(fd.get('budget')),
        timeline: fd.get('timeline'),
        details: fd.get('details'),
      })
      e.target.reset()
      setOpenForm(false)
      setNotice('Your product request is now live for sellers.')
      await refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function submitProposal(e, requestId) {
    e.preventDefault()
    setError('')
    setNotice('')
    setBusy(true)
    try {
      const fd = new FormData(e.target)
      await market({
        action: 'propose',
        id: requestId,
        price: Number(fd.get('price')),
        deliveryDays: Number(fd.get('deliveryDays')),
        productId: fd.get('productId') || '',
        message: fd.get('message'),
      })
      setProposeId('')
      setNotice('Proposal submitted to the buyer.')
      await refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function selectProposal(requestId, proposalId) {
    setError('')
    setBusy(true)
    try {
      await market({ action: 'select-proposal', id: requestId, proposalId })
      await refresh()
      setNotice('Proposal selected. Your request is closed.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function toggleStatus(requestId, remove = false) {
    setError('')
    setBusy(true)
    try {
      await market({ action: 'close-buyer-request', id: requestId, remove })
      await refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const filtered = items.filter(
    (x) => active === 'All requests' || x.category === active,
  )

  return (
    <div>
      {error && (
        <div className="alert" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div className="notice" role="status">
          {notice}
        </div>
      )}

      <div className="reqtoolbar">
        <Filters
          options={['All requests', ...categories]}
          active={active}
          onChange={setActive}
          label="Filter requests by category"
        />
        <button
          type="button"
          className="btn primary"
          onClick={() => setOpenForm((v) => !v)}
        >
          <MessageSquarePlus size={17} />
          {openForm ? 'Close form' : 'Post a product request'}
        </button>
      </div>

      {openForm && (
        <div className="authpanel reqformbox">
          {!user ? (
            <div>
              <h3>Sign in to post a product request</h3>
              <p>
                Create a free account or sign in with Google in Seller studio to
                post your requirements and compare seller quotes.
              </p>
              <Link className="btn primary" href="/studio">
                Sign in / Create account <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <form className="marketform" onSubmit={postRequest}>
              <h3>Describe the solution you need</h3>
              <label>
                Request title
                <input
                  name="title"
                  required
                  minLength={6}
                  maxLength={90}
                  placeholder="PHP invoice & GST billing system for retail store"
                />
              </label>
              <div className="pair">
                <label>
                  Category
                  <select name="category" defaultValue="Software">
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Target budget (PKR)
                  <input
                    name="budget"
                    type="number"
                    min="0"
                    max="500000"
                    required
                    defaultValue="5000"
                  />
                </label>
              </div>
              <label>
                Timeline
                <input
                  name="timeline"
                  required
                  minLength={2}
                  maxLength={40}
                  placeholder="Within 7 days"
                />
              </label>
              <label>
                Problem &amp; key requirements
                <textarea
                  name="details"
                  required
                  minLength={20}
                  maxLength={900}
                  placeholder="Explain the workflow, required screens, hosting stack (e.g. PHP/MySQL or Next.js), and sample inputs."
                />
              </label>
              <button className="btn primary" disabled={busy}>
                Publish product request <ArrowRight size={16} />
              </button>
            </form>
          )}
        </div>
      )}

      <div className="reqlist">
        {!filtered.length ? (
          <div className="empty">
            <h3>No product requests in this category yet</h3>
            <p>
              Need a custom PHP script, Next.js template, or n8n automation? Post
              your brief and receive quotes from creators.
            </p>
          </div>
        ) : (
          filtered.map((req) => (
            <article className="listingcard reqcard" key={req.id}>
              <div className="listingbody">
                <div className="offerhead">
                  <div className="tagrow">
                    <span className="tag">{req.category}</span>
                    <span
                      className={
                        'statuspill ' +
                        (req.status === 'Open' ? 'Approved' : 'Rejected')
                      }
                    >
                      {req.status}
                    </span>
                  </div>
                  <strong>Budget: {money(req.budget)}</strong>
                </div>
                <h3>{req.title}</h3>
                <p>{req.details}</p>
                <p className="reqmeta">
                  Posted by @{req.authorName} · Timeline: {req.timeline} ·{' '}
                  {req.proposalCount ?? req.proposals.length} proposal
                  {(req.proposalCount ?? req.proposals.length) === 1 ? '' : 's'}
                </p>

                {req.proposals.length > 0 && (
                  <div className="proposalsbox">
                    <h4>Seller proposals</h4>
                    {req.proposals.map((pr) => (
                      <div className="proposalrow" key={pr.id}>
                        <div className="offerhead">
                          <Link
                            className="sellerlink"
                            href={
                              '/sellers/' + encodeURIComponent(pr.sellerName)
                            }
                          >
                            @{pr.sellerName} · {pr.sellerHeadline}
                          </Link>
                          <b>
                            {money(pr.price)} · {pr.deliveryDays} days
                          </b>
                        </div>
                        <p>{pr.message}</p>
                        {pr.selected && <strong>Selected proposal</strong>}
                        {req.status === 'Open' && user?.name === req.authorName && (
                          <button type="button" className="btn secondary" disabled={busy}
                            onClick={() => selectProposal(req.id, pr.id)}>Select proposal</button>
                        )}
                        {pr.productId && (
                          <Link
                            className="textlink"
                            href={'/marketplace/' + pr.productId}
                          >
                            <CheckCircle2 size={14} /> Recommended listing:{' '}
                            {pr.productTitle} →
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="listingactions">
                  {req.status === 'Open' &&
                    (!user || (user.canSell && user.name !== req.authorName)) && (
                      <button
                        type="button"
                        className="btn secondary"
                        onClick={() =>
                          setProposeId(proposeId === req.id ? '' : req.id)
                        }
                      >
                        <Send size={15} /> Submit a solution / quote
                      </button>
                    )}
                  {user && (user.name === req.authorName || user.admin) && (
                    <>
                      <button
                        type="button"
                        className="textlink"
                        disabled={busy}
                        onClick={() => toggleStatus(req.id, false)}
                      >
                        {req.status === 'Open'
                          ? 'Mark closed'
                          : 'Reopen request'}
                      </button>
                      <button
                        type="button"
                        className="danger"
                        disabled={busy}
                        onClick={() => {
                          if (confirm('Remove this request permanently?'))
                            toggleStatus(req.id, true)
                        }}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>

                {proposeId === req.id && (
                  <div className="proposebox">
                    {!user ? (
                      <p>
                        <Link className="textlink" href="/studio">
                          Sign in as a seller to submit your quote →
                        </Link>
                      </p>
                    ) : (
                      <form
                        className="marketform"
                        onSubmit={(e) => submitProposal(e, req.id)}
                      >
                        <div className="pair">
                          <label>
                            Your quote (PKR)
                            <input
                              name="price"
                              type="number"
                              min="0"
                              max="500000"
                              required
                              defaultValue={req.budget}
                            />
                          </label>
                          <label>
                            Delivery (days)
                            <input
                              name="deliveryDays"
                              type="number"
                              min="1"
                              max="180"
                              required
                              defaultValue="5"
                            />
                          </label>
                        </div>
                        {myProducts.length > 0 && (
                          <label>
                            Link one of your approved products (optional)
                            <select name="productId" defaultValue="">
                              <option value="">Custom solution only</option>
                              {myProducts.map((mp) => (
                                <option key={mp.id} value={mp.id}>
                                  {mp.title} ({money(mp.price)})
                                </option>
                              ))}
                            </select>
                          </label>
                        )}
                        <label>
                          How will you solve this?
                          <textarea
                            name="message"
                            required
                            minLength={15}
                            maxLength={700}
                            placeholder="Outline your existing template/script, live demo availability, and deliverables."
                          />
                        </label>
                        <button className="btn primary" disabled={busy}>
                          Send proposal
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  )
}
