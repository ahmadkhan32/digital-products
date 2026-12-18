// A seller UUID and a catalogue slug belong to different namespaces.
// Titles are not keys. Independent creators may use the same product name.
export function uniqueProducts(items) {
  const seen = new Set()
  return items.filter((item) => {
    const key = item.real
      ? 'seller:' + item.id
      : 'catalog:' + (item.slug || item.url)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
