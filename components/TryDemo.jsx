'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Monitor, Smartphone, Plus, RotateCcw, Sparkles, ArrowRight } from 'lucide-react'

const INITIAL_STOCK = [
  { sku: 'SKU-101', name: 'Thermal Receipt Roll (Box)', qty: 8, reorder: 15, price: 2400 },
  { sku: 'SKU-102', name: 'Barcode Scanner USB', qty: 24, reorder: 10, price: 6500 },
  { sku: 'SKU-103', name: 'Packing Tape Carton', qty: 5, reorder: 12, price: 1850 },
]

export default function TryDemo({ demoType, title }) {
  const [rows, setRows] = useState(INITIAL_STOCK)
  const [viewport, setViewport] = useState('desktop')
  const [sampleMsg, setSampleMsg] = useState('Can we add two pages and still print Friday?')
  const [triageOut, setTriageOut] = useState('')
  const [triageBusy, setTriageBusy] = useState(false)

  if (!demoType) return null

  if (demoType === 'erp') {
    const lowCount = rows.filter((r) => r.qty < r.reorder).length
    const totalValue = rows.reduce((sum, r) => sum + r.qty * r.price, 0)
    return (
      <section className="trydemo">
        <div className="offerhead">
          <div>
            <span className="micro">TRY BEFORE YOU BUY · INTERACTIVE DEMO</span>
            <h2>Test the Inventory &amp; Reorder Workflow</h2>
          </div>
          <button
            type="button"
            className="textlink"
            onClick={() => setRows(INITIAL_STOCK)}
          >
            <RotateCcw size={15} /> Reset demo
          </button>
        </div>
        <p>
          Task: Receive <strong>+20 units</strong> on any low-stock item below and
          watch the low-stock warning clear live. Simulated sample records only.
        </p>
        <div className="demostats">
          <div>
            <small>Low-stock alerts</small>
            <strong className={lowCount > 0 ? 'warn' : 'ok'}>
              {lowCount} item{lowCount === 1 ? '' : 's'}
            </strong>
          </div>
          <div>
            <small>Inventory value</small>
            <strong>PKR {totalValue.toLocaleString('en-US')}</strong>
          </div>
        </div>
        <div className="comparebox">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product</th>
                <th>Stock</th>
                <th>Reorder Level</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const low = r.qty < r.reorder
                return (
                  <tr key={r.sku}>
                    <td>{r.sku}</td>
                    <td>{r.name}</td>
                    <td>{r.qty}</td>
                    <td>{r.reorder}</td>
                    <td>
                      <span
                        className={
                          'statuspill ' + (low ? 'Pending' : 'Approved')
                        }
                      >
                        {low ? 'Low stock' : 'Healthy'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn secondary"
                        onClick={() =>
                          setRows((prev) =>
                            prev.map((x) =>
                              x.sku === r.sku ? { ...x, qty: x.qty + 20 } : x,
                            ),
                          )
                        }
                      >
                        <Plus size={15} /> Receive +20
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    )
  }

  if (demoType === 'layout') {
    return (
      <section className="trydemo">
        <div className="offerhead">
          <div>
            <span className="micro">TRY BEFORE YOU BUY · RESPONSIVE PREVIEW</span>
            <h2>Switch Desktop &amp; Mobile Views</h2>
          </div>
          <div className="studioactions">
            <button
              type="button"
              className={viewport === 'desktop' ? 'btn primary' : 'btn secondary'}
              onClick={() => setViewport('desktop')}
            >
              <Monitor size={15} /> Desktop
            </button>
            <button
              type="button"
              className={viewport === 'mobile' ? 'btn primary' : 'btn secondary'}
              onClick={() => setViewport('mobile')}
            >
              <Smartphone size={15} /> Mobile
            </button>
          </div>
        </div>
        <div className={'deviceframe ' + viewport}>
          <div className="devicebar">
            <i />
            <i />
            <i />
            <span>{title} · {viewport} preview</span>
          </div>
          <div className="devicecontent">
            <div className="deviceside">
              <strong>Urbannexcart UI</strong>
              <span>Overview</span>
              <span>Orders</span>
              <span>Messages</span>
              <span>Settings</span>
            </div>
            <div className="devicemain">
              <div className="devicecards">
                <div>
                  <small>Active inquiries</small>
                  <b>14</b>
                </div>
                <div>
                  <small>Approved kits</small>
                  <b>8</b>
                </div>
              </div>
              <div className="deviceblock">
                <strong>Clean layout token grid</strong>
                <p>
                  Adapts automatically from full dashboard columns down to a
                  single-column mobile stack with zero horizontal scroll.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (demoType === 'triage') {
    async function runTriage(e) {
      e.preventDefault()
      setTriageBusy(true)
      try {
        const res = await fetch('/api/workbench.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tool: 'inbox-simulator',
            fields: { message: sampleMsg },
          }),
        })
        const data = await res.json()
        setTriageOut(data.result || data.error || 'Could not simulate.')
      } catch {
        setTriageOut('Unable to reach PHP workbench right now.')
      } finally {
        setTriageBusy(false)
      }
    }

    return (
      <section className="trydemo">
        <span className="micro">TRY BEFORE YOU BUY · LIVE PHP SANDBOX</span>
        <h2>Test a Sample Client Request</h2>
        <form className="marketform" onSubmit={runTriage}>
          <label>
            Sample customer or client message
            <input
              required
              value={sampleMsg}
              onChange={(e) => setSampleMsg(e.target.value)}
            />
          </label>
          <div className="studioactions">
            <button className="btn primary" disabled={triageBusy}>
              <Sparkles size={15} />{' '}
              {triageBusy ? 'Testing…' : 'Run triage check'}
            </button>
            <Link className="textlink" href="/tools/inbox-simulator">
              Open full simulator <ArrowRight size={15} />
            </Link>
          </div>
        </form>
        {triageOut && <pre className="demopre">{triageOut}</pre>}
      </section>
    )
  }

  return null
}
