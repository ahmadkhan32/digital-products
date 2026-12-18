'use client'
import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  CreditCard,
  Landmark,
  LockKeyhole,
  FileCheck2,
  MessageCircle,
  Download,
  Wallet,
  UserRound,
  ShieldCheck,
} from 'lucide-react'
import { market } from './Offers'
import { money } from '../lib/market'
const names = {
  stripe: 'Stripe',
  paypal: 'PayPal',
  gateway: 'Stripe',
  paypalLink: 'PayPal',
  bank: 'Bank transfer',
}
const info = {
  stripe: 'Pay with a supported card on Stripe’s checkout page.',
  paypal:
    'Sign in to PayPal and approve the purchase. Return to My orders to finish payment.',
  bank: 'Check the seller’s bank details, transfer the exact amount and upload a redacted receipt.',
}
function Choice({ method, selected, choose }) {
  const Icon =
    method === 'bank'
      ? Landmark
      : names[method] === 'Stripe'
        ? CreditCard
        : Wallet
  return (
    <button
      type="button"
      className={'payWay ' + method}
      aria-pressed={selected === method}
      onClick={() => choose(method)}
    >
      <Icon size={19} />
      <span>{names[method]}</span>
    </button>
  )
}
export function PreviewPayment({ title, contact = '', whatsapp = '' }) {
  const [method, pick] = useState('stripe')
  const [preview, open] = useState(false)
  const [sample, showSample] = useState(false)
  const number = process.env.NEXT_PUBLIC_BUSINESS_WHATSAPP
  const link =
    whatsapp ||
    (/^[1-9]\d{7,14}$/.test(number || '')
      ? 'https://wa.me/' +
        number +
        '?text=' +
        encodeURIComponent('Hello, I am interested in ' + title)
      : '')
  return (
    <section className="ucPay ucPreview">
      <div>
        <span className="ucLabel">Demo publisher</span>
        <h3>
          <UserRound size={20} />
          {contact || 'Urbannexcart'}
        </h3>
        <p>
          This project is available to try. Sales open when a seller publishes a
          reviewed release.
        </p>
        <div className="ucButtons">
          {link && (
            <a
              className="ucButton whatsapp"
              href={link}
              rel="noreferrer"
              target="_blank"
            >
              <MessageCircle size={17} /> WhatsApp seller
            </a>
          )}
          <a className="ucButton soft" href="/services?offer=template#preview">
            Request a quote <ArrowUpRight size={16} />
          </a>
        </div>
        {!link && (
          <small>
            WhatsApp appears when the seller shares a verified number.
          </small>
        )}
      </div>
      <div>
        <h3>
          <LockKeyhole size={18} /> Preview checkout
        </h3>
        <div className="payWays">
          {['stripe', 'paypal', 'bank'].map((k) => (
            <Choice key={k} method={k} selected={method} choose={pick} />
          ))}
        </div>
        <p aria-live="polite">{info[method]}</p>
        <button
          className="ucLink"
          type="button"
          aria-expanded={preview}
          onClick={() => open(!preview)}
        >
          {preview ? 'Hide customer form' : 'Preview customer form'}{' '}
          <ArrowUpRight size={16} />
        </button>
        {preview && (
          <form
            className="sampleOrder"
            autoComplete="off"
            onSubmit={(e) => {
              e.preventDefault()
              showSample(true)
            }}
          >
            <small>
              Try the form with fictitious details. The example stays in this
              browser tab.
            </small>
            <label>
              Customer name
              <input
                defaultValue="Sample buyer"
                minLength="2"
                maxLength="80"
                required
              />
            </label>
            <label>
              Contact email
              <input type="email" defaultValue="buyer@example.org" required />
            </label>
            <label>
              Selected plan
              <select>
                <option>Project ZIP</option>
                <option>ZIP + setup</option>
              </select>
            </label>
            <button className="ucButton soft">
              Preview {names[method]} steps
            </button>
            {sample && (
              <p role="status">
                {method === 'bank'
                  ? 'A real order shows the account details and a private receipt form under My orders.'
                  : 'A real order opens the seller’s checkout. You return to My orders to verify the payment.'}{' '}
                This sample creates no order. The ZIP remains locked.
              </p>
            )}
          </form>
        )}
        <small>Preview only. No payment or receipt will be taken.</small>
      </div>
    </section>
  )
}
export function Checkout({ product: p }) {
  const methods = [
    p.stripeEnabled ? 'stripe' : p.gatewayEnabled ? 'gateway' : null,
    p.paypalEnabled ? 'paypal' : p.paypalLinkEnabled ? 'paypalLink' : null,
    p.bankEnabled ? 'bank' : null,
  ].filter(Boolean)
  const [plan, setPlan] = useState('Project ZIP')
  const [method, setMethod] = useState(methods[0])
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  const automatic = ['stripe', 'paypal'].includes(method)
  async function begin(e) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    setBusy(true)
    try {
      const data = await market({
        action: 'checkout',
        id: p.id,
        plan,
        method,
        customerName: fd.get('customerName'),
        email: fd.get('email'),
      })
      const o = data.orders.find((o) => o.product === p.id && !o.selling)
      location.assign('/orders#' + o.id)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
  if (!methods.length)
    return (
      <p className="ucPay">
        Checkout is paused. Contact the seller for availability.
      </p>
    )
  return (
    <form id="purchase" className="ucPay" onSubmit={begin}>
      <span className="ucLabel">Direct purchase</span>
      <h3>Buy from @{p.seller.name}</h3>
      <label>
        Choose a plan
        <select
          value={plan}
          onChange={(e) => {
            setPlan(e.target.value)
            if (e.target.value !== 'Project ZIP') setMethod('bank')
          }}
        >
          <option value="Project ZIP">
            Project ZIP · {money(p.price, p.currency)}
          </option>
          {p.setupPrice > 0 && (
            <option value="ZIP + setup">
              ZIP + setup · {money(p.setupPrice, p.currency)}
            </option>
          )}
        </select>
      </label>
      {plan !== 'Project ZIP' && (
        <p>
          Includes one setup session. Confirm the scope and schedule with the
          seller before paying.
        </p>
      )}
      <label>
        Full name
        <input
          autoComplete="name"
          name="customerName"
          maxLength={80}
          minLength={2}
          required
        />
      </label>
      <label>
        Contact email
        <input
          autoComplete="email"
          type="email"
          name="email"
          maxLength={150}
          required
        />
      </label>
      <strong>Payment method</strong>
      <div className="payWays">
        {methods
          .filter((k) => plan === 'Project ZIP' || k === 'bank')
          .map((k) => (
            <Choice key={k} method={k} selected={method} choose={setMethod} />
          ))}
      </div>
      <p>
        {automatic
          ? p.sandbox
            ? 'Test checkout. Use test data only.'
            : 'Return to My orders and verify the payment to unlock your ZIP.'
          : 'Upload your receipt in My orders. Your seller will verify the deposit before the ZIP unlocks.'}
      </p>
      <button disabled={busy} className="ucButton">
        {busy
          ? 'Opening…'
          : 'Continue · ' +
            money(plan === 'Project ZIP' ? p.price : p.setupPrice, p.currency)}
      </button>
      <small>
        Sign in with your verified account. The seller will see your contact
        details.
      </small>
      {error && (
        <p role="alert">
          {error} <a href="/studio">Sign in</a> ·{' '}
          <a href="/orders">My orders</a>
        </p>
      )}
    </form>
  )
}

function Order({ order: o, refresh }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [correct, setCorrect] = useState(false)
  const canPay =
    !o.online &&
    !o.selling &&
    ['Awaiting payment', 'Correction requested'].includes(o.status)
  async function submit(body) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const next = await market(body)
      if (next.redirect) {
        location.assign(next.redirect)
        return
      }
      refresh(next)
      setCorrect(false)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <article className="ucPay" id={o.id}>
      <div className="ucRow">
        <span className="ucLabel">
          {o.selling ? 'Sale to' : 'Purchase from'} @{o.partner}
        </span>
        <strong>{o.status}</strong>
      </div>
      <h2>{o.title}</h2>
      <p>
        Order {o.id.slice(0, 8)} ·{' '}
        {new Date(o.created).toLocaleDateString('en-GB')}
      </p>
      <div className="ucRow">
        <b>{o.plan}</b>
        <b>{money(o.price, o.currency)}</b>
      </div>
      <p>
        {o.license} · {names[o.method]}
      </p>
      {o.reference && (
        <p>
          Payment reference <strong>{o.reference}</strong> · {o.name} ·{' '}
          {o.email}
        </p>
      )}
      {o.note && (
        <p role="alert">
          {o.note} Check with the seller before making another payment.
        </p>
      )}
      {o.online && !o.selling && o.status === 'Awaiting payment' && (
        <div>
          <p>
            {o.sandbox ? 'Test mode. Do not enter real card details. ' : ''}
            {o.started
              ? 'Once you approve payment, finish verification here. Do not pay twice.'
              : 'Continue to the provider and return here to finish your purchase.'}
          </p>
          <div className="ucButtons">
            {o.started && (
              <button
                className="ucButton"
                disabled={busy}
                onClick={() => submit({ action: 'verify-payment', id: o.id })}
              >
                <ShieldCheck size={16} />
                {o.method === 'paypal'
                  ? 'Complete PayPal payment'
                  : 'Verify Stripe payment'}
              </button>
            )}
            <button
              className={'ucButton ' + (o.started ? 'soft' : '')}
              disabled={busy}
              onClick={() => submit({ action: 'start-payment', id: o.id })}
            >
              {o.started ? 'Reopen' : 'Pay with'} {names[o.method]}{' '}
              <ArrowUpRight size={16} />
            </button>
            {!o.started && (
              <button
                className="ucButton soft"
                disabled={busy}
                onClick={() => submit({ action: 'cancel-order', id: o.id })}
              >
                Cancel unpaid order
              </button>
            )}
          </div>
        </div>
      )}
      {o.selling && !o.reference && (
        <p>
          Customer · {o.name} · {o.email}
        </p>
      )}
      {canPay && (
        <>
          {o.method !== 'bank' ? (
            <a
              className="ucButton"
              href={o.payment}
              target="_blank"
              rel="noreferrer"
            >
              Pay on {names[o.method]} <ArrowUpRight size={16} />
            </a>
          ) : (
            <div className="ucBank">
              <span>Bank</span>
              <b>{o.payment.bank}</b>
              <span>Account title</span>
              <b>{o.payment.holder}</b>
              <span>Account / IBAN</span>
              <b>{o.payment.account}</b>
            </div>
          )}
          <p>
            Verify the recipient and exact amount before you pay. Settle
            directly with the seller, then return here. Urbannexcart does not
            hold funds.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submit(new FormData(e.currentTarget))
            }}
          >
            <input type="hidden" name="action" value="proof" />
            <input type="hidden" name="id" value={o.id} />
            <label>
              Payer name
              <input
                name="name"
                defaultValue={o.name}
                autoComplete="name"
                minLength={2}
                maxLength={80}
                required
              />
            </label>
            <label>
              Contact email
              <input
                type="email"
                autoComplete="email"
                name="email"
                maxLength={150}
                required
              />
            </label>
            <label>
              Transaction reference
              <input name="reference" required minLength={4} maxLength={80} />
            </label>
            <label>
              Receipt · JPG, PNG or WebP up to 2 MB
              <input
                type="file"
                name="receipt"
                accept="image/jpeg,image/png,image/webp"
                required
              />
            </label>
            <p>
              Your seller will see this form and image. Hide balances, PINs,
              card details and unrelated transactions.
            </p>
            <button disabled={busy} className="ucButton">
              <FileCheck2 size={17} /> {busy ? 'Sending…' : 'Submit receipt'}
            </button>
          </form>
          {o.status === 'Awaiting payment' && (
            <button
              className="ucButton soft"
              disabled={busy}
              onClick={() => {
                if (confirm('Cancel only if you have not paid. Continue?'))
                  submit({ action: 'cancel-order', id: o.id })
              }}
            >
              Cancel unpaid order
            </button>
          )}
        </>
      )}
      {o.status === 'Under review' &&
        (o.selling ? (
          <>
            <a
              className="ucButton soft"
              href={'/api/market?receipt=' + o.id}
              target="_blank"
              rel="noreferrer"
            >
              View private receipt ↗
            </a>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                submit({ action: 'confirm-payment', id: o.id, settled: true })
              }}
            >
              <label className="ucChoice">
                <input type="checkbox" required /> I checked my account and
                received the full amount for this transaction.
              </label>
              <button className="ucButton" disabled={busy}>
                Confirm payment and release ZIP
              </button>
            </form>
            <button
              className="ucButton soft"
              onClick={() => setCorrect(!correct)}
            >
              Request a correction
            </button>
            {correct && (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  submit({
                    action: 'correct-payment',
                    id: o.id,
                    note: e.currentTarget.elements.note.value,
                  })
                }}
              >
                <label>
                  Reason
                  <input name="note" required minLength={5} maxLength={200} />
                </label>
                <button disabled={busy} className="ucButton">
                  Return to buyer
                </button>
              </form>
            )}
          </>
        ) : (
          <p>
            Receipt submitted. The seller must verify the transfer before you
            can download.
          </p>
        ))}
      {o.status === 'Paid' && !o.selling && (
        <a className="ucButton" href={'/api/market?download=' + o.id}>
          <Download size={17} /> Download project ZIP
        </a>
      )}
      {error && <p role="alert">{error}</p>}
    </article>
  )
}
export default function Orders() {
  const [data, set] = useState(null)
  const [error, setError] = useState('')
  function refresh() {
    setError('')
    market()
      .then(set)
      .catch((e) => setError(e.message))
  }
  useEffect(() => {
    refresh()
  }, [])
  useEffect(() => {
    if (data && location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [data?.user?.id])
  return (
    <div className="ucWrap ucOrders">
      <div className="ucRow">
        <h1>My orders</h1>
        <button className="ucButton soft" onClick={refresh}>
          Refresh
        </button>
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : !data ? (
        <p>Loading orders…</p>
      ) : !data.user ? (
        <div className="ucPay">
          <h2>Sign in to manage your orders</h2>
          <p>
            Upload a receipt, download a paid project or review payments for
            your listings.
          </p>
          <a className="ucButton" href="/studio">
            Sign in or create an account
          </a>
        </div>
      ) : !data.orders.length ? (
        <div className="ucPay">
          <h2>No orders yet</h2>
          <p>Your purchases and sales will appear here.</p>
          <a className="ucButton" href="/store">
            Explore products
          </a>
        </div>
      ) : (
        data.orders.map((o) => <Order order={o} key={o.id} refresh={set} />)
      )}
    </div>
  )
}
