import assert from 'node:assert/strict'
import { services, serviceDivisions, serviceHref } from '../lib/services.mjs'
import { resources, tools } from '../lib/catalog.js'
import { origin } from '../lib/meta.js'
import { readFileSync } from 'node:fs'

const base = new URL(process.argv[2] || 'http://127.0.0.1:3000').origin
const fetchPath = (path, init) => fetch(new URL(path, base), init)
const map = await (await fetchPath('/sitemap.xml')).text()
const paths = [...map.matchAll(/<loc>(.+?)<\/loc>/g)].map(([, href]) => {
  assert.equal(new URL(href).origin, origin)
  return new URL(href).pathname
})
assert(paths.includes('/agents'))
for (const path of paths) {
  const r = await fetchPath(path)
  assert.equal(r.status, 200, path)
  const html = await r.text()
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
  assert(canonical, path)
  assert.equal(new URL(canonical).href, new URL(path, origin).href, path)
}
for (const line of readFileSync(
  new URL('../docs/keywords.csv', import.meta.url),
  'utf8',
)
  .trim()
  .split('\n')
  .slice(1)) {
  assert(paths.includes(line.split(',')[0]), line)
}
for (const r of resources) {
  const file = await fetchPath('/downloads/' + r.file)
  assert.equal(file.status,404,r.file)
  assert.equal((await fetchPath('/waris/free/'+r.file)).status,404,r.file)
}
const expected = {
  'prompt-builder': 'Turn kickoff notes',
  'savings-calculator': '75.00 minutes',
  'agent-brief': 'The project lead',
  'workflow-planner': 'A client submits',
  'inbox-simulator': 'Scope review',
  'api-cost-calculator': '6.2000',
}
const api = '/api/workbench.php'
const post = (tool, fields) =>
  fetchPath(api, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tool, fields }),
  })
for (const t of tools) {
  const r = await post(
    t.slug,
    Object.fromEntries(t.fields.map((f) => [f.key, f.example])),
  )
  assert.equal(r.status, 200, t.slug)
  assert((await r.json()).result.includes(expected[t.slug]), t.slug)
}
for (const plan of ['reply', 'proposal', 'flow']) {
  const brief = 'A fictional briefing for a café'
  const preview = await post('plan-preview', { plan, brief })
  assert.equal(preview.status, 200, plan)
  assert((await preview.json()).result.includes(brief), plan)
}
for (const { slug: service } of services) {
  const goal = 'Create a sample project'
  const brief = await post('service-brief', {
    service,
    goal,
    date: 'Next week',
  })
  assert.equal(brief.status, 200, service)
  assert((await brief.json()).result.includes(goal), service)
}
const recRes = await post('recommend-solution', {
  problem: 'I need inventory and invoice management for my retail store',
})
assert.equal(recRes.status, 200, 'recommend-solution')
assert((await recRes.json()).recommendations.length >= 1, 'recommend-solution')
assert.equal((await fetchPath(api)).status, 405)
assert.equal((await post('inbox-simulator', { message: ' ' })).status, 422)
assert.equal((await post('unknown', {})).status, 404)
assert(
  (
    await (
      await post('inbox-simulator', {
        message: 'Can we add a new payment method?',
      })
    ).json()
  ).result.includes('Needs review'),
)
console.log(
  'PASS',
  paths.length,
  'pages,',
  resources.length,
  'blocked public downloads,',
  tools.length,
  'tools, 3 plan previews, 3 service briefs, keyword paths and validation.',
)

for (const division of serviceDivisions) {
  const response = await fetchPath(serviceHref(division.slug))
  assert.equal(response.status, 200, division.title)
  assert((await response.text()).includes(division.title))
}
console.log('PASS all service division pages and package briefs')
