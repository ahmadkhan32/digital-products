import test from 'node:test'
import assert from 'node:assert/strict'
import {readCatalog,urlFor,publicURL} from '../lib/waris-catalog.mjs'
const site='https://store.example/shop'
const record={state:'sale',price:450,slug:'one',title:'Example',url:site+'/product/one/',contents:['A release'],whatsapp:'https://wa.me/923001112222',download:site+'/hidden.zip',private:'omit'}
const mock=data=>async()=>Response.json(data)
test('Preserves WordPress subdirectory and selects a page',()=>assert.equal(urlFor(site,2).href,site+'/wp-json/waris/v1/catalog?page=2'))
test('Rejects non-HTTPS or credential-bearing store URL',()=>{for (const x of ['http://store.example','https://user@store.example','https://store.example/?a=1']) assert.throws(()=>urlFor(x))})
test('Restricts customer destinations',()=>{assert.equal(publicURL('javascript:mock()'),'');assert.equal(publicURL('https://another.example/','https://wa.me'),'')})
test('Public model omits private or paid file fields and ignores foreign product links',async()=>{
  const result=await readCatalog(site,mock({pages:1,items:[record,{...record,url:'https://outside.example/product'}]}))
  assert.equal(result.items.length,1)
  assert.equal(result.items[0].download,'')
  assert.equal(result.items[0].private,undefined)
  assert.equal(result.items[0].whatsapp,record.whatsapp)
})
test('Removes all public file links, including same-origin legacy files',async()=>{
 const {items}=await readCatalog(site,mock({pages:1,items:[{...record,state:'free',price:0},{...record,state:'free',price:0,download:'https://outside.example/file'}]}))
 assert.equal(items[0].download,'')
 assert.equal(items[0].state,'preview')
 assert.equal(items[1].download,'')
})
test('Reads every catalogue page without forwarding cookies',async()=>{
 const out=await readCatalog(site,async(u,opts)=>{assert.equal(opts.headers,undefined);assert.equal(opts.redirect,'error');return Response.json({pages:2,items:[{...record,slug:u.searchParams.get('page')}]})})
 assert.deepEqual(out.items.map(i=>i.slug),['1','2'])
})
test('Refuses malformed feed',async()=>{await assert.rejects(readCatalog(site,mock({pages:'many',items:[]})))})
test('Reports unavailable store',async()=>{await assert.rejects(readCatalog(site,async()=>new Response('',{status:503})))})
test('Public v2 seller and licence data are limited to validated public fields',async()=>{
 const plan={label:'Team',terms:'Five users',price:'7200',private:'omit'}
 const product={...record,seller:'Studio',direct:true,plans:[plan,null,{...plan,price:-1}]}
 const {items}=await readCatalog(site,mock({pages:1,items:[product,{...product,state:'paused',whatsapp:'https://wa.me/somebody'}]}))
 assert.equal(items[0].seller,'Studio')
 assert.equal(items[0].direct,true)
 assert.deepEqual(items[0].plans,[{label:'Team',terms:'Five users',price:7200}])
 assert.equal(items[1].direct,false)
 assert.equal(items[1].whatsapp,'')
 assert.deepEqual(items[1].plans,[])
})
