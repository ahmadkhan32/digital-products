import test from 'node:test'
import assert from 'node:assert/strict'
import { serviceDivisions, serviceHref, services, servicesForDivision, isServiceEnquiry } from '../lib/services.mjs'

test('every package belongs to one canonical service division and retains established identifiers', () => {
  assert.equal(serviceDivisions.length, 3)
  assert.equal(new Set(services.map(({ slug }) => slug)).size, services.length)
  for (const slug of ['template', 'workflow', 'agent', 'ui-ux-design', 'api-integration', 'software-customization', 'wordpress-dev']) {
    assert(services.some((service) => service.slug === slug))
  }
  for (const division of serviceDivisions) {
    assert.equal(serviceHref(division.slug), '/services/' + division.slug)
    const packages = servicesForDivision(division.slug)
    assert(packages.length >= 2)
    assert(packages.some((item) => item.slug === division.featured && item.price === null))
  }
  assert.deepEqual(serviceDivisions.flatMap(({ slug }) => servicesForDivision(slug)).map(({ slug }) => slug).sort(),
    services.map(({ slug }) => slug).sort())
})

test('service enquiries recognize current offer IDs and historical service titles', () => {
  assert(isServiceEnquiry({ offer: 'custom-ai-agent', title: 'Old title' }))
  assert(isServiceEnquiry({ title: 'Website & Template Setup' }))
  assert(!isServiceEnquiry({ offer: 'reply', title: 'Inbox Copilot' }))
  assert(!isServiceEnquiry({ title: 'Website & Template Setup', to: 'seller' }))
})
