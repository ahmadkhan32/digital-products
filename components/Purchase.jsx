'use client'
import { useEffect, useState } from 'react'
import { ArrowUpRight, CreditCard, Landmark, LockKeyhole, FileCheck2, MessageCircle, Download } from 'lucide-react'
import { market } from './Offers'
import { money } from '../lib/market'

export function PreviewPayment({title,contact='',whatsapp=''}) {
  const number=process.env.NEXT_PUBLIC_BUSINESS_WHATSAPP
  const link=whatsapp||(/^[1-9]\d{7,14}$/.test(number||'')?'https://wa.me/'+number+'?text='+encodeURIComponent('Hello, I am interested in '+title):'')
  return <section className="ucPay ucPreview">
    <div><span className="ucLabel">Demo only</span><h3>{contact||'Urbannexcart'}</h3>
    <p>Try the demo before you buy. This preview has no active checkout.</p>
    <div className="ucButtons">{link&&<a className="ucButton" href={link} rel="noreferrer" target="_blank"><MessageCircle size={17}/> WhatsApp</a>}
    <a className="ucButton soft" href="/services?offer=template#preview">Contact the team <ArrowUpRight size={16}/></a></div></div>
    <div><h3><LockKeyhole size={18}/> How paid access works</h3>
    <details><summary>Bank transfer or hosted checkout</summary><p>On a seller listing, choose your plan and one of the seller’s payment methods. Check the recipient and total before paying.</p></details>
    <details><summary>Upload a receipt</summary><p>Open My orders after payment. Enter your transaction reference and attach a JPG, PNG or WebP receipt, up to 2 MB. Never include a PIN or card number.</p></details>
    <details><summary>Unlock your ZIP</summary><p>The seller checks the deposit and confirms your order. Sign in to the same account to download the project.</p></details></div>
  </section>
}
export function Checkout({product:p}){
  const [plan,setPlan]=useState('Project ZIP')
  const [method,setMethod]=useState(p.bankEnabled?'bank':'gateway')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  async function begin(e){
    e.preventDefault()
    setBusy(true)
    try{
      const data=await market({action:'checkout',id:p.id,plan,method})
      location.assign('/orders#'+data.orders.find(o=>o.product===p.id&&!o.selling).id)
    } catch(err){setError(err.message);setBusy(false)}
  }
  if(!p.bankEnabled&&!p.gatewayEnabled)return <p className="ucPay">Checkout is paused. You can still try the demo or send an enquiry.</p>
  return <form className="ucPay" onSubmit={begin}>
    <span className="ucLabel">Direct purchase</span><h3>Pay @{p.seller.name}</h3>
    <label>Choose a plan<select value={plan} onChange={e=>{setPlan(e.target.value);if(e.target.value!=='Project ZIP')setMethod('bank')}}>
    <option value="Project ZIP">Project ZIP · {money(p.price)}</option>
    {p.setupPrice>0&&<option value="ZIP + setup">ZIP + setup · {money(p.setupPrice)}</option>}
    </select></label>
    {plan!=='Project ZIP'&&<p>Includes one setup session with the seller. Confirm the scope and schedule before paying.</p>}
    {p.bankEnabled&&<label className="ucChoice"><input type="radio" name="method" checked={method==='bank'} onChange={()=>setMethod('bank')}/><Landmark size={18}/> Bank transfer</label>}
    {p.gatewayEnabled&&plan==='Project ZIP'&&<label className="ucChoice"><input type="radio" name="method" checked={method==='gateway'} onChange={()=>setMethod('gateway')}/><CreditCard size={18}/> Stripe checkout</label>}
    <button disabled={busy} className="ucButton">{busy?'Opening…':'Continue · '+money(plan==='Project ZIP'?p.price:p.setupPrice)}</button>
    <p>Sign in to view payment details and upload your receipt. Only seller confirmation unlocks your ZIP.</p>
    {error&&<p role="alert">{error} <a href="/studio">Sign in</a> · <a href="/orders">My orders</a></p>}
  </form>
}

function Order({order:o,refresh}){
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [correct,setCorrect]=useState(false)
  const canPay=!o.selling&&['Awaiting payment','Correction requested'].includes(o.status)
  async function submit(body){
    if(busy)return
    setBusy(true);setError('')
    try{refresh(await market(body));setCorrect(false)}catch(e){setError(e.message)}finally{setBusy(false)}
  }
  return <article className="ucPay" id={o.id}>
    <div className="ucRow"><span className="ucLabel">{o.selling?'Sale to':'Purchase from'} @{o.partner}</span><strong>{o.status}</strong></div>
    <h2>{o.title}</h2>
    <p>Order {o.id.slice(0,8)} · {new Date(o.created).toLocaleDateString('en-GB')}</p>
    <div className="ucRow"><b>{o.plan}</b><b>{money(o.price)}</b></div>
    <p>{o.license} · {o.method==='gateway'?'Stripe checkout':'Bank transfer'}</p>
    {o.reference&&<p>Payment reference <strong>{o.reference}</strong> · {o.name} · {o.email}</p>}
    {o.note&&<p role="alert">{o.note} Check with the seller before making another payment.</p>}
    {canPay&&<>
      {o.method==='gateway'?<a className="ucButton" href={o.payment} target="_blank" rel="noreferrer">Pay on Stripe <ArrowUpRight size={16}/></a>:
       <div className="ucBank"><span>Bank</span><b>{o.payment.bank}</b><span>Account title</span><b>{o.payment.holder}</b><span>Account / IBAN</span><b>{o.payment.account}</b></div>}
      <p>Verify the recipient and exact amount before you pay. Settle directly with the seller, then return here. Urbannexcart does not hold funds.</p>
      <form onSubmit={e=>{e.preventDefault();submit(new FormData(e.currentTarget))}}>
      <input type="hidden" name="action" value="proof"/><input type="hidden" name="id" value={o.id}/>
      <label>Payer name<input name="name" autoComplete="name" minLength={2} maxLength={80} required/></label>
      <label>Contact email<input type="email" autoComplete="email" name="email" maxLength={150} required/></label>
      <label>Transaction reference<input name="reference" required minLength={4} maxLength={80}/></label>
      <label>Receipt · JPG, PNG or WebP up to 2 MB<input type="file" name="receipt" accept="image/jpeg,image/png,image/webp" required/></label>
      <p>Your seller will see this form and image. Hide balances, PINs, card details and unrelated transactions.</p>
      <button disabled={busy} className="ucButton"><FileCheck2 size={17}/> {busy?'Sending…':'Submit receipt'}</button>
      </form>
      {o.status==='Awaiting payment'&&<button className="ucButton soft" disabled={busy} onClick={()=>{if(confirm('Cancel only if you have not paid. Continue?'))submit({action:'cancel-order',id:o.id})}}>Cancel unpaid order</button>}
    </>}
    {o.status==='Under review'&&(o.selling?<><a className="ucButton soft" href={'/api/market?receipt='+o.id} target="_blank" rel="noreferrer">View private receipt ↗</a>
      <form onSubmit={e=>{e.preventDefault();submit({action:'confirm-payment',id:o.id,settled:true})}}>
        <label className="ucChoice"><input type="checkbox" required/> I checked my account and received the full amount for this transaction.</label>
        <button className="ucButton" disabled={busy}>Confirm payment and release ZIP</button>
      </form>
      <button className="ucButton soft" onClick={()=>setCorrect(!correct)}>Request a correction</button>
      {correct&&<form onSubmit={e=>{e.preventDefault();submit({action:'correct-payment',id:o.id,note:e.currentTarget.elements.note.value})}}>
      <label>Reason<input name="note" required minLength={5} maxLength={200}/></label><button disabled={busy} className="ucButton">Return to buyer</button></form>}
    </>:<p>Receipt submitted. The seller must verify the transfer before you can download.</p>)}
    {o.status==='Paid'&&!o.selling&&<a className="ucButton" href={'/api/market?download='+o.id}><Download size={17}/> Download project ZIP</a>}
    {error&&<p role="alert">{error}</p>}
  </article>
}
export default function Orders(){
  const [data,set]=useState(null)
  const [error,setError]=useState('')
  function refresh(){setError('');market().then(set).catch(e=>setError(e.message))}
  useEffect(()=>{refresh()},[])
  useEffect(()=>{if(data&&location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()},[data?.user?.id])
  return <div className="ucWrap ucOrders"><div className="ucRow"><h1>My orders</h1><button className="ucButton soft" onClick={refresh}>Refresh</button></div>
    {error?<p role="alert">{error}</p>:!data?<p>Loading orders…</p>:!data.user?<div className="ucPay"><h2>Sign in to manage your orders</h2><p>Upload a receipt, download a paid project or review payments for your listings.</p><a className="ucButton" href="/studio">Sign in or create an account</a></div>:!data.orders.length?<div className="ucPay"><h2>No orders yet</h2><p>Your purchases and sales will appear here.</p><a className="ucButton" href="/store">Explore products</a></div>:data.orders.map(o=><Order order={o} key={o.id} refresh={set}/>)}
  </div>
}
