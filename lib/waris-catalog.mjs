// Run in Node only. The client never supplies an upstream host or any secrets.
export function urlFor(site, page = 1) {
  const url = new URL(site)
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) throw new Error('Invalid WARIS_WP_URL')
  url.pathname = url.pathname.replace(/\/$/, '') + '/wp-json/waris/v1/catalog'
  url.searchParams.set('page', String(page))
  return url
}
export function publicURL(value, origin) {
  try {
    const u = new URL(value)
    if (u.protocol !== 'https:' || u.username || u.password || (origin && u.origin !== origin)) return ''
    return u.href
  } catch { return '' }
}
export async function readCatalog(site, request = fetch) {
  const origin = urlFor(site).origin
  let pages = 1, out = {items:[]}
  for(let page=1;page<=pages;page++){
    const res = await request(urlFor(site,page), {cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000)})
    if (!res.ok) throw new Error('Store unavailable')
    const data = await res.json()
    if (!Array.isArray(data.items) || !Number.isInteger(data.pages) || data.pages<0 || data.pages>100) throw new Error('Invalid catalogue response')
    if(page===1){
      pages=data.pages
      for(const k of ['studio','account','store']) out[k]=publicURL(data[k],origin)
    }
    for(const i of data.items) {
      // Mirrored marketplace listings already come from the Node catalog.
      if(i.state==='external')continue
      const url = publicURL(i.url,origin)
      if(!url || !['free','preview','sale','paused'].includes(i.state) || !Number.isFinite(i.price) || !Array.isArray(i.contents)) continue
      const item={url,price:i.price,state:i.state,contents:i.contents.map(String),runs:Number(i.runs)||0}
      for(const k of ['slug','title','category','description','format','license','support','use','sample']) item[k]=String(i[k]||'')
      item.whatsapp = publicURL(i.whatsapp,'https://wa.me')
      if (!/^https:\/\/wa\.me\/[1-9][0-9]{7,14}(?:\?|$)/.test(item.whatsapp)) item.whatsapp=''
      item.seller = typeof i.seller==='string' ? i.seller.trim().slice(0,100) : ''
      item.direct = Boolean(i.direct===true && item.seller && item.whatsapp)
      item.plans = i.state==='sale' && Array.isArray(i.plans) ? i.plans.slice(0,3)
        .filter(p=>p && typeof p.label==='string' && p.label.trim() && typeof p.terms==='string'
          && ['number','string'].includes(typeof p.price) && Number.isFinite(Number(p.price)) && Number(p.price)>0)
        .map(p=>({label:p.label.slice(0,80),terms:p.terms.slice(0,600),price:Number(p.price)})) : []
      item.download = ''
      if(item.state==='free'){item.state='preview';item.url=''}
      item.demo=publicURL(i.demo)
      if(/\.(zip|rar|7z)([?#]|$)/i.test(item.demo))item.demo=''
      item.image=publicURL(i.image)
      if(item.slug && item.title)out.items.push(item)
    }
  }
  return out
}
