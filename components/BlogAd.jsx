'use client'
import {useEffect,useRef,useState} from 'react'
import {usePathname} from 'next/navigation'
export default function BlogAd({client,slot}){
  const path=usePathname()
  const node=useRef(null)
  const [choice,set]=useState('')
  const article=/^\/blog\/[a-z0-9-]+\/?$/.test(path)
  useEffect(()=>{
    if(!article||choice!=='yes'||!node.current||node.current.dataset.started)return
    node.current.dataset.started='1'
    const script=document.createElement('script')
    script.async=true
    script.crossOrigin='anonymous'
    script.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+client
    document.head.appendChild(script)
    ;(window.adsbygoogle=window.adsbygoogle||[]).push({})
    // Keep the ad script in the article document when readers follow an internal link.
    function navigate(e){
      const a=e.target.closest?.('a[href]')
      if(!a||a.target||a.origin!==location.origin||a.pathname===location.pathname||e.ctrlKey||e.metaKey||e.shiftKey)return
      e.preventDefault()
      e.stopPropagation()
      location.assign(a.href)
    }
    const back=()=>location.reload()
    window.addEventListener('click',navigate,true)
    window.addEventListener('popstate',back,true)
    return ()=>{script.remove();window.removeEventListener('click',navigate,true);window.removeEventListener('popstate',back,true)}
  },[choice,article,client])
  if(!article||!/^ca-pub-\d{16}$/.test(client||'')||!/^\d{6,12}$/.test(slot||'')||choice==='no')return null
  return <aside className="ucAd" aria-label="Advertising">
    {choice==='yes'?<><small>Advertisement</small><ins ref={node} className="adsbygoogle" style={{display:'block'}} data-ad-client={client} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true"/></>:<>
    <small>Allow a Google ad on this article? Google may use cookies and device identifiers. <a href="/privacy">Privacy details</a></small>
    <button className="ucButton soft" onClick={()=>set('no')}>No thanks</button><button className="ucButton soft" onClick={()=>set('yes')}>Allow ad</button></>}
  </aside>
}
