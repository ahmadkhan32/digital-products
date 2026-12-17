'use client'
import React,{useState,useEffect,useRef} from 'react'
export function filterProducts(items,q,cat,sort){
  const words=q.toLowerCase().trim().split(/\s+/)
  const filtered=items.filter(x=>(!cat||x.category===cat)&&words.every(word=>[x.title,x.description,x.category,x.format,x.seller].join(' ').toLowerCase().includes(word)))
  if(sort!=='featured')filtered.sort((a,b)=>(sort==='low'?1:-1)*(a.price-b.price))
  return filtered
}
function offer(item){
  if(item.state==='paused')return 'Sales paused'
  if(item.state==='free')return 'Free download'
  return (item.state==='preview'?'Sample · ':item.plans?.length>1?'From ':'')+'PKR '+item.price.toLocaleString('en-US')+(item.runs?' / '+item.runs+' drafts':'')
}
function Seller({item}) {
  if(!item.seller && !item.whatsapp) return null
  return <div className="wh-merchant">
    {item.seller&&<span><small>{item.direct?'Sold by':item.state==='sale'?'Store':'Published by'}</small><strong>{item.seller}</strong></span>}
    {item.whatsapp&&<a rel="noopener noreferrer nofollow" target="_blank" href={item.whatsapp}>{item.direct?'WhatsApp seller':'Store WhatsApp'} ↗</a>}
  </div>
}
const samplePlans = [
  {label:'Personal', terms:'One personal project with setup notes.', price:4900},
  {label:'Commercial', terms:'One client project with 30 days of email support.', price:7900},
  {label:'Studio', terms:'Up to five people working on client projects.', price:12900}
]
function PlanList({item,preview}) {
  const sample=preview && item.state==='preview' && item.slug==='stock'
  const options=sample?samplePlans:item.plans
  if(!options?.length)return null
  return <section className="wh-tiers">
    <h2>{sample?'Sample plans':'Compare plans'}</h2>
    <p>{sample?'Illustrative pricing only. This demo does not accept payments.':'Select your one-time licence on the product page before checkout.'}</p>
    {options.map((plan,i)=><div className="wh-tier" key={i}>
      <strong>{plan.label}</strong><b>PKR {plan.price.toLocaleString('en-US')}</b><span>{plan.terms}</span>
    </div>)}
  </section>
}
const old='https://digital-products-website-teal.vercel.app'
const local = path => path && path.startsWith('/') ? old + path : path
export default function Store({data,embedded=false,assets='/waris/'}){
  const [q,query]=useState(''),[cat,category]=useState(''),[sort,order]=useState('featured')
  const [active,setActive]=useState(''),[limit,more]=useState(6)
  const heading=useRef(null),grid=useRef(null),last=useRef(null)
  useEffect(()=>{
    const sync=()=>{
      const slug=window.location.hash.slice(1)
      const next=data.items.find(i=>encodeURIComponent(i.slug)===slug)
      setActive(next?.slug||'')
      requestAnimationFrame(()=>{if(next){window.scrollTo(0,0);heading.current?.focus()}else if(last.current){document.getElementById(last.current)?.focus()}})
    }
    sync()
    window.addEventListener('hashchange',sync)
    return ()=>window.removeEventListener('hashchange',sync)
  },[data])
  const selected=data.items.find(x=>x.slug===active)
  const hits=filterProducts(data.items,q,cat,sort)
  const groups=['',...new Set([...data.items.map(i=>i.category),'AI Models'])]
  const seller=data.studio||old+'/studio'
  const route=href=>embedded ? href : local(href)
  const top=<div className="wh-wrap wh-top">
    <a className="wh-logo" href="#products"><img src={assets+'mark.svg'} width="36" alt=""/>Waris Digital Hub</a>
    <nav aria-label="Marketplace"><a href="#products">Products</a><a href={old+'/tools'}>Free tools</a><a href={old+'/blog'}>Guides</a>
    {data.account&&<a href={route(data.account)}>My account</a>}<a className="wh-btn wh-out" href={route(seller)}>Seller Studio</a></nav>
  </div>
  function clear(){category('');query('');more(6);order('featured')}
  return <div className="wh">
    {!embedded&&top}
    {embedded && data.mode==='wordpress' && <nav aria-label="WordPress store" className="wh-wrap wh-actions">
      {data.account && <a href={data.account}>Store account and orders</a>}
      {data.studio && <a href={data.studio}>WordPress Seller Studio</a>}
    </nav>}
    {selected?<section className="wh-wrap wh-detail">
      <a href="#products">Back to products</a>
      <div className="wh-grid2">
        <div>
          <p className="wh-tag">{selected.category}</p>
          <h1 ref={heading} tabIndex="-1">{selected.title}</h1>
          <p className="wh-intro">{selected.description}</p>
          <Seller item={selected}/>
          {!(selected.plans?.length || (data.mode==='preview'&&selected.slug==='stock'))&&<p><strong>{offer(selected)}</strong></p>}
          <PlanList item={selected} preview={data.mode==='preview'}/>
          {selected.state==='preview'&&!(data.mode==='preview'&&selected.slug==='stock')&&<p>Preview only. No payment, licence or credits will be issued.</p>}
          <div className="wh-actions">
            {selected.state==='sale'&&<a className="wh-btn" href={route(selected.url)}>{selected.plans?.length?'Choose a plan & buy':'Review & buy'}</a>}
            {selected.download&&<a className="wh-btn" href={selected.download} download>Download free</a>}
            {selected.demo&&<a className={'wh-btn '+(selected.state!=='preview'?'wh-out':'')} href={selected.demo.startsWith('/waris/')?selected.demo:route(selected.demo)}>Open demo</a>}
          </div>
        </div>
        {selected.image&&<img className="wh-art" src={selected.image} alt={selected.title+' preview'}/>}
      </div>
      <section className="wh-read">
        <h2>What's included</h2>
        <ul>{selected.contents.filter(Boolean).map((x,i)=><li key={i}>{x}</li>)}</ul>
        {selected.format&&<p>{selected.format}</p>}
        {selected.use&&<><h2>Getting started</h2><p>{selected.use}</p></>}
        {selected.sample&&<p>{selected.sample}</p>}
        {selected.license&&<p><strong>Licence</strong> · {selected.license}</p>}
        {selected.support&&<p><strong>Support</strong> · {selected.support}</p>}
        {selected.url&&<a href={route(selected.url)}>Full product page and gallery</a>}
      </section>
    </section>:<>
      <div className="wh-hero"><div className="wh-wrap wh-grid2"><div>
        <p className="wh-tag">Digital solutions marketplace</p>
        <h1>What problem do you want to <em>solve?</em></h1>
        <p className="wh-intro">Try software, templates and AI tools. Check the files, setup and price before you buy.</p>
        <form role="search" onSubmit={e=>{e.preventDefault();grid.current?.focus();grid.current?.scrollIntoView()}}>
          <input aria-label="Search products" type="search" placeholder="Find a product" value={q} onChange={e=>{query(e.target.value);more(6)}}/>
          <button className="wh-btn" type="submit">Search</button>
        </form>
      </div><img className="wh-art" src={assets+'art/hero.webp'} alt=""/></div></div>
      <section className="wh-wrap wh-results" id="products"><div className="wh-between">
        <h2 tabIndex="-1" ref={grid}>{cat||q?'Search results':'Featured solutions'}</h2>
        <select aria-label="Sort by price" value={sort} onChange={e=>order(e.target.value)}><option value="featured">Featured</option><option value="low">Price · Low to high</option><option value="high">Price · High to low</option></select>
      </div>
      <div className="wh-filters" role="group" aria-label="Categories">{groups.map(g=><button key={g} aria-pressed={cat===g} onClick={()=>{category(g);more(6)}}>{g||'All products'}</button>)}</div>
      <p className="wh-count" role="status">{hits.length} {hits.length===1?'product':'products'}{q?' for “'+q+'”':''}{data.mode==='preview'?' · Free downloads and demos only. Sample prices.':''}</p>
      {!hits.length&&<div className="wh-read"><p>No matching listings. Try another category or request a solution.</p><div className="wh-actions"><button className="wh-btn" onClick={clear}>Clear filters</button><a href={route('/requests')}>Request a solution</a></div></div>}
      <div className="wh-grid">{hits.slice(0,limit).map(x=><article key={x.slug}>
        {x.image&&<a href={'#'+encodeURIComponent(x.slug)} aria-hidden="true" tabIndex={-1} onClick={()=>last.current='item-'+x.slug}><img className="wh-art" src={x.image} alt="" loading="lazy"/></a>}
        <p className="wh-tag">{x.category}</p>
        <h3><a href={'#'+encodeURIComponent(x.slug)} id={'item-'+x.slug} onClick={()=>last.current='item-'+x.slug}>{x.title}</a></h3>
        <p>{x.description}</p>
        <Seller item={x}/>
        <div className="wh-between wh-price"><strong>{offer(x)}</strong><a href={'#'+encodeURIComponent(x.slug)} aria-label={'View '+x.title} onClick={()=>last.current='item-'+x.slug}>View details</a></div>
      </article>)}</div>
      {hits.length>limit&&<button className="wh-btn wh-out" onClick={()=>more(limit+6)}>Show more products</button>}
      <div className="wh-note"><h2>Need a custom solution?</h2><p>Share your requirements and budget with a developer.</p><div className="wh-actions"><a className="wh-btn" href={route('/requests')}>Request a solution</a><a href={route(seller)}>Open Seller Studio</a></div></div>
    </section></>}
  </div>
}
