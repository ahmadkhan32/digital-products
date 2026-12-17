import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { getStore } from '../lib/waris-store.mjs'

test('Unconfigured site serves the Urbannexcart catalogue without requesting payment', async () => {
  const {items, mode} = await getStore('', () => {throw Error('Unexpected network access')})
  assert.equal(mode, 'preview')
  assert.equal(items.length, 16)
  assert.equal(new Set(items.map(p=>p.slug)).size,16)
  assert.equal(items.filter(p=>p.state==='free').length,0)
  assert.equal(items.filter(p=>p.state==='preview').length,16)
  for (const p of items) {
    assert.ok(p.description && p.contents.length && p.use && p.title && p.category)
    assert.ok(p.state!=='sale' && !p.whatsapp)
    assert.ok(!p.download && !p.file && p.demo)
    for (const file of [p.image,p.download,p.demo].filter(u=>u.startsWith('/waris/'))) {
      assert.ok(existsSync(new URL('../public'+file,import.meta.url)),file)
    }
  }
})
test('Configured stores never fall back to previews when unavailable',async()=>{
  await assert.rejects(getStore('https://shop.example/',async()=>new Response('',{status:503})))
})
test('A configured store selects the actual merchant catalogue',async()=>{
  const d=await getStore('https://shop.example/',async()=>Response.json({pages:1,items:[],studio:'https://shop.example/studio/'}))
  assert.equal(d.mode,'wordpress')
  assert.equal(d.items.length,0)
  assert.equal(d.studio,'https://shop.example/studio/')
})
