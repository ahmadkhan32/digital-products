import test from 'node:test'
import assert from 'node:assert/strict'
import { canBuyProduct, filterStoreProducts, storeFilters } from '../lib/store-filters.mjs'

const products = [
  { title: 'Inbox helper', category: 'AI Tools', demo: '/demo', state: 'preview', seller: 'Urbannexcart' },
  { title: 'Client workflow', category: 'AI & automation', liveDemoUrl: 'https://example.test',
    real: true, bankEnabled: true, roles: ['PHP Developer'], seller: 'Studio' },
  { title: 'Dashboard', category: 'Software', real: true, state: 'preview' },
]

test('store filters match mixed demo and seller categories and all search terms', () => {
  const filters = storeFilters(new URLSearchParams({ q: 'WORKFLOW studio', category: 'Automation', role: 'PHP Developer' }))
  assert.deepEqual(filterStoreProducts(products, filters), [products[1]])
  assert.deepEqual(filterStoreProducts(products, storeFilters(new URLSearchParams({ category: 'AI & automation', type: 'demo' }))), products.slice(0, 2))
})

test('purchase filters require an enabled seller payment method', () => {
  assert.deepEqual(filterStoreProducts(products, storeFilters(new URLSearchParams('type=sale'))), [products[1]])
  assert.equal(canBuyProduct(products[2]), false)
  assert.equal(storeFilters(new URLSearchParams('type=unknown')).type, '')
})
