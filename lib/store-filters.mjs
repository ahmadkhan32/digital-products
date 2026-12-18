export function storeFilters(params) {
  const type = params.get('type')
  return {
    q: (params.get('q') || '').slice(0, 120),
    category: (params.get('category') || '').trim().slice(0, 80),
    role: (params.get('role') || '').trim().slice(0, 80),
    type: ['demo', 'sale'].includes(type) ? type : '',
  }
}

export function canBuyProduct(product) {
  return product.real
    ? Boolean(product.stripeEnabled || product.paypalEnabled || product.paypalLinkEnabled ||
        product.bankEnabled || product.gatewayEnabled)
    : product.state === 'sale'
}

function categoryMatches(productCategory, category) {
  const requested = category.toLowerCase()
  const actual = productCategory.toLowerCase()
  if (!requested || actual === requested) return true
  if (requested === 'ai & automation') {
    return ['ai tools', 'ai agents', 'automation'].includes(actual)
  }
  return actual === 'ai & automation' && ['ai tools', 'automation'].includes(requested)
}

export function filterStoreProducts(products, { q, category, role, type }) {
  const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return products.filter((product) => {
    if (!categoryMatches(product.category || '', category)) return false
    if (role && !product.roles?.includes(role)) return false
    if (type === 'demo' && !(product.liveDemoUrl || product.demo)) return false
    if (type === 'sale' && !canBuyProduct(product)) return false
    const searchable = [
      product.title, product.seller, product.displayName, product.category,
      product.subcategory, product.description, product.techStack, ...(product.roles || []),
    ].join(' ').toLowerCase()
    return terms.every((term) => searchable.includes(term))
  })
}
