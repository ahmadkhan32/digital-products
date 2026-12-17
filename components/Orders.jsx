import { useState } from 'react'
import {
  Check,
  CreditCard,
  Landmark,
  MessageCircle,
  ArrowRight,
  FileCheck2,
  ShoppingBag,
} from 'lucide-react'
import { packs, money } from './catalog'
export function Checkout({ p, method, orders, update, go, addLog }) {
  const [mode, choose] = useState(method)
  function pay(state) {
    const key = 'WD-' + (1001 + orders.length)
    update((prev) => [
      {
        key,
        p,
        mode,
        state,
        payout:
          mode === 'bank'
            ? 'Direct to seller'
            : state === 'Paid'
              ? 'Settlement pending'
              : 'No payout',
      },
      ...prev,
    ])
    if (state === 'Paid' && p.credits)
      addLog((l) => [{ id: p.id, delta: p.credits, why: key }, ...l])
    go('orders')
  }
  return (
    <div className="form">
      <span className="label">Test checkout</span>
      <h2>{p.name}</h2>
      <strong>
        {money(p.price)} · {p.credits ? p.credits + ' drafts' : 'One license'}
      </strong>
      <div className="tabs">
        <button
          aria-pressed={mode === 'online'}
          onClick={() => choose('online')}
        >
          <CreditCard size={17} />
          Online
        </button>
        <button aria-pressed={mode === 'bank'} onClick={() => choose('bank')}>
          <Landmark size={17} />
          Bank transfer
        </button>
      </div>
      {mode === 'online' ? (
        <>
          <p>
            Simulate a Safepay checkout. No card details, real charge or seller
            payout.
          </p>
          <button className="primary wide" onClick={() => pay('Paid')}>
            Simulate verified payment
          </button>
          <button className="outline wide" onClick={() => pay('Failed')}>
            Simulate declined payment
          </button>
        </>
      ) : (
        <>
          <p>Sample payee · Waris Studio · **** 0421</p>
          <p>
            Never send real funds. A direct transfer goes to the seller. The
            seller handles refunds. Approval requires a separate bank check.
          </p>
          <button
            className="primary wide"
            onClick={() => pay('Awaiting receipt')}
          >
            Continue to receipt upload
          </button>
        </>
      )}
    </div>
  )
}
function Receipt({ o, patch }) {
  const [file, set] = useState(''),
    [ref, edit] = useState(''),
    [err, error] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (file && ref.trim().length > 3)
          patch({ state: 'In review', reference: ref.trim(), file, reason: '' })
        else error('Choose sample proof and enter at least four characters.')
      }}
    >
      <p>
        Use fictional evidence only. This demo keeps just the filename in
        memory.
      </p>
      <label>
        Transfer reference
        <input
          required
          minLength={4}
          maxLength={60}
          value={ref}
          onChange={(e) => edit(e.target.value)}
        />
      </label>
      <label>
        Sample receipt · JPEG, PNG or PDF up to 5 MB
        <input
          type="file"
          accept="image/jpeg,image/png,application/pdf"
          onChange={(e) => {
            const f = e.target.files[0]
            set('')
            if (
              f &&
              ['image/png', 'image/jpeg', 'application/pdf'].includes(f.type) &&
              f.size &&
              f.size <= 5242880
            ) {
              set(f.name)
              error('')
            } else error('Choose a JPEG, PNG or PDF under 5 MB.')
          }}
        />
      </label>
      <button
        type="button"
        className="link"
        onClick={() => {
          set('example-receipt.png')
          edit('TEST-' + o.key)
          error('')
        }}
      >
        Use example receipt
      </button>
      <p>{file}</p>
      <p role="alert">{err}</p>
      <button className="primary">Submit sample proof</button>
    </form>
  )
}
function Review({ patch, o, orders, addLog }) {
  const [ref, set] = useState(''),
    [checked, tick] = useState(false),
    [reason, note] = useState('')
  const repeated = orders.some(
    (x) => x.bankRef === ref.trim().toUpperCase() && x.state === 'Paid',
  )
  return (
    <>
      <p>
        Sample evidence · {o.file} · {o.reference}
      </p>
      <label>
        Cleared bank transaction ID
        <input
          value={ref}
          onChange={(e) => set(e.target.value)}
          placeholder="e.g. BANK-101"
        />
      </label>
      <label className="row">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => tick(e.target.checked)}
        />
        I matched this sample payee, amount and reference to a cleared deposit.
      </label>
      {repeated && <p>Transaction already used.</p>}
      <label>
        Review note
        <input
          maxLength={140}
          value={reason}
          onChange={(e) => note(e.target.value)}
        />
      </label>
      <div className="row wraprow">
        <button
          disabled={
            !checked || repeated || ref.trim().length < 4 || !reason.trim()
          }
          className="primary"
          onClick={() => {
            patch({ state: 'Paid', reason, bankRef: ref.trim().toUpperCase() })
            if (o.p.credits)
              addLog((l) => [
                { id: o.p.id, delta: o.p.credits, why: o.key },
                ...l,
              ])
          }}
        >
          Simulate bank verification
        </button>
        <button
          className="outline"
          disabled={!reason.trim()}
          onClick={() => patch({ state: 'Needs correction', reason })}
        >
          Return for correction
        </button>
      </div>
    </>
  )
}
function OrderList({ orders, update, admin, go, addLog, assets }) {
  if (!orders.length)
    return (
      <div className="panel">
        <ShoppingBag />
        <h3>No orders yet</h3>
        <p>Try a sample purchase to see how delivery works.</p>
        <button className="link" onClick={() => go('home')}>
          Explore solutions →
        </button>
      </div>
    )
  return orders.map((o) => {
    const patch = (v) =>
      update((old) => old.map((x) => (x.key === o.key ? { ...x, ...v } : x)))
    return (
      <article className="panel" key={o.key}>
        <div className="spread">
          <small>
            {o.key} · {o.mode === 'online' ? 'Online' : 'Bank transfer'}
          </small>
          <span className="status">{o.state}</span>
        </div>
        <h3>
          {o.p.name} · {money(o.p.price)}
        </h3>
        <p>
          {o.payout}
          {o.reason && ' · ' + o.reason}
        </p>
        {!admin &&
          ['Awaiting receipt', 'Needs correction'].includes(o.state) && (
            <Receipt o={o} patch={patch} />
          )}
        {o.state === 'In review' &&
          (admin ? (
            <Review {...{ o, orders, patch, addLog }} />
          ) : (
            <button className="link" onClick={() => go('review')}>
              Open Studio receipt review →
            </button>
          ))}
        {admin && o.payout === 'Settlement pending' && (
          <button
            className="soft"
            onClick={() => patch({ payout: 'Simulated settlement complete' })}
          >
            Simulate settlement
          </button>
        )}
        {!admin && o.state === 'Paid' && (
          <div className="row wraprow">
            <button className="primary" onClick={() => go(o.p.id)}>
              {o.p.credits ? 'Use credits' : 'Open product'}
            </button>
            {['stock', 'folio'].includes(o.p.id) && (
              <a
                className="outline"
                href={
                  assets
                    ? 'data:text/html;charset=utf-8,' +
                      encodeURIComponent(assets.demos[o.p.id])
                    : '/demos/' + o.p.id + '.html'
                }
                download={o.p.id + '.html'}
              >
                Download sample
              </a>
            )}
          </div>
        )}
        {!admin && o.state === 'Failed' && (
          <button className="link" onClick={() => go(o.p.id)}>
            Return to product
          </button>
        )}
      </article>
    )
  })
}
export function Hub(props) {
  let { go, balance, log, briefs } = props
  return (
    <>
      <span className="label">Buyer preview</span>
      <h2>Orders & credits</h2>
      <div className="split">
        <div>
          <OrderList {...props} />
          {briefs.map((b, i) => (
            <article key={i} className="panel">
              <h3>{b.title}</h3>
              <p>
                {b.text} · {money(b.budget)}
              </p>
              <strong>{b.quote || 'Awaiting a quote'}</strong>
            </article>
          ))}
        </div>
        <aside className="panel">
          <h3>Draft credits</h3>
          {packs.map((p) => (
            <button
              className="spread entry"
              key={p.id}
              onClick={() => go(p.id)}
            >
              {p.name}
              <b>{balance(p)} →</b>
            </button>
          ))}
          <hr />
          <h3>Credit history</h3>
          {!log.length && (
            <p>Pack purchases and draft usage will appear here.</p>
          )}
          {log.map((l, i) => (
            <p className="spread" key={i}>
              {packs.find((p) => p.id === l.id).name} · {l.why}
              <strong>
                {l.delta > 0 ? '+' : ''}
                {l.delta}
              </strong>
            </p>
          ))}
        </aside>
      </div>
    </>
  )
}
export function Contact({ p, number }) {
  const [message, edit] = useState(
    'Hi! I’m interested in ' +
      p.name +
      '. ' +
      (p.ask || 'Can we discuss setup?'),
  )
  return (
    <div className="form">
      <MessageCircle />
      <h2>WhatsApp preview</h2>
      <p>
        Only verified sellers who opt in can share a business number. Preview a
        draft here. No message is sent.
      </p>
      <textarea
        rows={5}
        maxLength={420}
        aria-label="WhatsApp draft"
        value={message}
        onChange={(e) => edit(e.target.value)}
      />
      {number ? (
        <>
          <p>
            External contact leaves Waris. Never share payment codes or private
            receipts.
          </p>
          <a
            className="primary"
            target="_blank"
            rel="noreferrer"
            href={
              'https://wa.me/' + number + '?text=' + encodeURIComponent(message)
            }
          >
            Open WhatsApp draft
          </a>
        </>
      ) : (
        <small>
          No number shared. Set your own test number in Studio to preview the
          link.
        </small>
      )}
    </div>
  )
}
export function RequestForm({ p, go, setBriefs }) {
  return (
    <form
      className="form panel"
      onSubmit={(e) => {
        e.preventDefault()
        let f = Object.fromEntries(new FormData(e.target))
        setBriefs((b) => [{ ...f, title: p?.name || 'Custom project' }, ...b])
        go('orders')
      }}
    >
      <span className="label">Developer services</span>
      <h2>{p ? 'Customize ' + p.name : 'Request a solution'}</h2>
      <p>
        Describe the outcome you want. This practice brief stays in your demo
        session.
      </p>
      <label>
        Project brief
        <textarea
          name="text"
          rows={5}
          required
          minLength={8}
          maxLength={700}
          defaultValue={p?.ask}
        />
      </label>
      <label>
        Budget in PKR
        <input required type="number" min="1" max="10000000" name="budget" />
      </label>
      <button className="primary">Submit demo brief</button>
    </form>
  )
}
function Listing({ submit }) {
  const [status, report] = useState('')
  return (
    <form
      className="panel"
      onSubmit={(e) => {
        e.preventDefault()
        const f = new FormData(e.target),
          files = f.getAll('shots')
        if (
          files.length < 3 ||
          files.length > 8 ||
          files.some(
            (x) =>
              x.size > 5242880 ||
              !['image/png', 'image/webp', 'image/jpeg'].includes(x.type),
          )
        )
          return report('Use 3–8 PNG, JPEG or WebP screens up to 5 MB each.')
        if (
          !/^https:\/\//i.test(f.get('url')) ||
          !f.get('source').name.endsWith('.zip')
        )
          return report('Use an HTTPS demo URL and a .zip file.')
        const captions = f
          .get('captions')
          .trim()
          .split('\n')
          .filter((x) => x.trim())
        if (files.length !== captions.length)
          return report('Write one caption for each screenshot.')
        submit((l) => [
          {
            ...Object.fromEntries(f),
            id: 'seller-' + l.length,
            uploads: files.map((x) => URL.createObjectURL(x)),
            shots: captions,
            alt: captions,
            files: f.get('source').name,
            license: 'Single-site sample license',
            task: 'Open the external demo with fictional data only.',
            state: 'In review',
          },
          ...l,
        ])
        report('Listing submitted for sample review.')
        e.target.reset()
      }}
    >
      <h3>Add a product</h3>
      <p>Use test files. Screens stay local and only the ZIP name is shown.</p>
      {['name', 'version', 'intro', 'price', 'url'].map((s, i) => (
        <label key={s}>
          {
            [
              'Product name',
              'Version',
              'Problem it solves',
              'Price in PKR',
              'HTTPS demo URL',
            ][i]
          }
          <input
            name={s}
            type={s === 'price' ? 'number' : s === 'url' ? 'url' : 'text'}
            min="1"
            max="10000000"
            maxLength={200}
            required
          />
        </label>
      ))}
      <label>
        Category
        <select name="category">
          {[
            'ERP & software',
            'Website templates',
            'UI kits',
            'Source code',
            'Workflow automation',
          ].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        3–8 original screenshots
        <input
          name="shots"
          required
          multiple
          type="file"
          accept="image/png,image/webp,image/jpeg"
        />
      </label>
      <label>
        Captions, one per line
        <textarea name="captions" required />
      </label>
      <label>
        Sample source ZIP
        <input name="source" type="file" required accept=".zip" />
      </label>
      <button className="primary">Submit for review</button>
      <p role="status">{status}</p>
    </form>
  )
}
export function Studio(props) {
  const { review, go, number, opt, listings, submit, briefs, setBriefs } = props
  const [ok, tick] = useState(!!number),
    [saved, save] = useState(false)
  return (
    <>
      <span className="label">Demo workspace · Fictional roles</span>
      <h2>{review ? 'Studio receipt review' : 'Seller Studio'}</h2>
      <div className="tabs">
        <button aria-pressed={!review} onClick={() => go('studio')}>
          Seller
        </button>
        <button aria-pressed={review} onClick={() => go('review')}>
          Admin review
        </button>
      </div>
      <div className="split">
        <div>
          {review ? <OrderList {...props} admin /> : <Listing {...props} />}
        </div>
        <div>
          {!review && (
            <form
              className="panel"
              onSubmit={(e) => {
                e.preventDefault()
                opt(ok ? e.target.elements.phone.value : '')
                save(true)
              }}
            >
              <h3>WhatsApp contact</h3>
              <label className="row">
                <input
                  type="checkbox"
                  checked={ok}
                  onChange={(e) => {
                    tick(e.target.checked)
                    save(false)
                  }}
                />
                Use my test number in this demo
              </label>
              {ok && (
                <label>
                  Country code and digits only
                  <input
                    name="phone"
                    placeholder="92…"
                    inputMode="numeric"
                    defaultValue={number}
                    required
                    pattern="[1-9][0-9]{7,14}"
                    onChange={() => save(false)}
                  />
                </label>
              )}
              <button className="outline">Save contact</button>
              {saved && <p>Preview updated for this session.</p>}
            </form>
          )}
          <div className="panel">
            <h3>Product review</h3>
            {!listings.length && <p>No submissions yet.</p>}
            {listings.map((l) => (
              <div key={l.id}>
                <p>
                  {l.name} · {l.version} · {l.state}
                </p>
                {review && l.state === 'In review' && (
                  <>
                    <p>
                      {l.intro} · {l.url}
                    </p>
                    {l.uploads.map((u, i) => (
                      <img key={u} width="90" src={u} alt={l.alt[i]} />
                    ))}
                    <div className="row">
                      {['Approved', 'Rejected'].map((state) => (
                        <button
                          key={state}
                          className="outline"
                          onClick={() =>
                            submit((old) =>
                              old.map((a) =>
                                a.id === l.id ? { ...a, state } : a,
                              ),
                            )
                          }
                        >
                          {state === 'Approved' ? 'Approve' : 'Reject'}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
          {!review &&
            briefs.map((b, i) => (
              <form
                className="panel"
                key={i}
                onSubmit={(e) => {
                  e.preventDefault()
                  const quote = e.target.elements.quote.value
                  setBriefs((old) =>
                    old.map((x, j) => (j === i ? { ...x, quote } : x)),
                  )
                }}
              >
                <h3>{b.title}</h3>
                <p>
                  {b.text} · {money(b.budget)}
                </p>
                {b.quote || (
                  <>
                    <label>
                      Itemized price and delivery
                      <textarea required minLength={10} name="quote" />
                    </label>
                    <button className="primary">Submit sample quote</button>
                  </>
                )}
              </form>
            ))}
        </div>
      </div>
    </>
  )
}
