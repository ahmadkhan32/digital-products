'use client'
import {useEffect,useState} from 'react'
import {ArrowLeft,ArrowUpRight,CirclePlay,Search,Store} from 'lucide-react'
import {PreviewPayment} from './Purchase'
import {market} from './Offers'
import {money} from '../lib/market'

function Demo({p}){
  return <div className="ucWrap ucSection">
    <a className="ucLink" href="#products"><ArrowLeft size={17}/> Back to products</a>
    <div className="ucDetail">
      <div><span className="ucLabel">{p.category}</span><h1>{p.title}</h1><p>{p.description}</p>
        <div className="ucButtons">
          {p.demo&&<a className="ucButton" href={p.demo} rel="noreferrer"><CirclePlay size={18}/> Try demo</a>}
          {p.state==='sale'&&<a className="ucButton" href={p.url}>Buy · {money(p.price)} <ArrowUpRight size={17}/></a>}
          {p.guide&&<a className="ucButton soft" href={'/blog/'+p.guide}>Read guide</a>}
        </div>
        {p.state==='sale'&&<p>Sold by {p.seller}. Choose a plan and submit payment details at checkout. {p.whatsapp&&<a className="ucLink" href={p.whatsapp}>WhatsApp seller ↗</a>}</p>}
      </div>
      {p.image&&<img src={p.image} alt={p.title+' preview'}/>}
    </div>
    {p.state!=='sale'&&<PreviewPayment title={p.title} contact={p.seller} whatsapp={p.whatsapp}/>}
    <div className="reading"><h2>Project overview</h2><ul>{p.contents.map((x,i)=><li key={i}>{x}</li>)}</ul>
    {p.sample&&<><h2>Example</h2><blockquote>{p.sample}</blockquote></>}
    {p.plans?.map(plan=><p key={plan.label}><strong>{plan.label} · {money(plan.price)}</strong> {plan.terms}</p>)}
    </div>
  </div>
}
export default function Storefront({data}){
  const [slug,select]=useState('')
  const [q,query]=useState('')
  const [category,set]=useState('')
  const [sellers,received]=useState([])
  const [failure,fail]=useState(false)
  useEffect(()=>{
    function changed(){select(location.hash.slice(1));window.scrollTo(0,0)}
    changed()
    window.addEventListener('hashchange',changed)
    market(null,'?catalog=1').then(r=>received(r.items.map(p=>({...p,seller:'@'+p.seller.name,image:p.coverUrl,real:true})))).catch(()=>fail(true))
    return ()=>window.removeEventListener('hashchange',changed)
  },[])
  const p=data.items.find(x=>x.slug===slug)
  if(p)return <Demo p={p}/>
  const all=[...sellers,...data.items]
  const hits=all.filter(p=> (!category||p.category===category)&&[p.seller,p.title,p.category,p.description].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
  return <div className="ucWrap ucSection">
    <div className="ucRow"><h1>Marketplace</h1><a href="/studio"><Store size={18}/> Sell a project</a></div>
    <p>Open a demo or choose a seller listing to buy directly. Project ZIPs unlock after payment verification.</p>
    <div className="ucFilters"><label><Search size={19}/><input type="search" aria-label="Search products" value={q} onChange={e=>query(e.target.value)} placeholder="Search products or sellers"/></label>
    <select aria-label="Category" value={category} onChange={e=>set(e.target.value)}><option value="">All categories</option>{[...new Set(all.map(x=>x.category))].map(c=><option key={c}>{c}</option>)}</select></div>
    {failure&&<p role="alert">Seller listings could not load. Please reload to try again.</p>}
    {!hits.length&&<p>No matches. <button className="ucButton soft" onClick={()=>{query('');set('')}}>Reset filters</button></p>}
    <div className="ucGrid">{hits.map((p,i)=><a className="ucCard" key={p.id||p.slug} href={p.real?'/marketplace/'+p.id:'#'+p.slug}>
      {p.image&&<img src={p.image} width="480" height="300" alt="" loading={i<3?'eager':'lazy'}/>}
      <div><span className="ucLabel">{p.category}</span><h3>{p.title}</h3><p>{p.seller}</p>
      <span className="ucLink">{p.real||p.state==='sale'?money(p.price):p.state==='paused'?'Sales paused':'View demo'} <ArrowUpRight size={17}/></span></div>
    </a>)}</div>
  </div>
}
