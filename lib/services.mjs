import services from './services.json' with { type: 'json' }

export { services }

export const serviceDivisions = [
  {
    slug: 'web-development',
    title: 'Web Development',
    summary: 'Launch a responsive website, storefront or content platform built around your business.',
    intro: 'From improving an existing WordPress site to building a custom Next.js website, we scope content, design, integrations and launch before development begins.',
    categories: ['Business websites and landing pages', 'WordPress and WooCommerce', 'React and Next.js websites', 'UI/UX design and handoff'],
    image: '/waris/art/portfolio.png',
    imageAlt: 'Example responsive studio website',
    featured: 'custom-website',
  },
  {
    slug: 'software-development',
    title: 'Software Development',
    summary: 'Build practical business software, dashboards and integrations for your team?s workflows.',
    intro: 'Define the work your software needs to support. We map its users, data and integrations, then agree on delivery milestones and acceptance checks.',
    categories: ['Custom business applications', 'Dashboards and internal tools', 'PHP and existing software', 'API and webhook integrations'],
    image: '/waris/art/dashboard.png',
    imageAlt: 'Example software dashboard interface',
    featured: 'custom-software',
  },
  {
    slug: 'ai-agent-development',
    title: 'AI Agent Development',
    summary: 'Create assistants and automations with explicit permissions, review steps and test cases.',
    intro: 'Start with one task, the information the assistant can use and where a person should review its work. Then scope the integration and test it with representative examples.',
    categories: ['Support and knowledge assistants', 'Inbox and document workflows', 'n8n and business automation', 'Agent evaluation and human review'],
    image: '/waris/art/automation.webp',
    imageAlt: 'Automation workflow illustration',
    featured: 'custom-ai-agent',
  },
]

export const serviceHref = (slug) => '/services/' + slug

export function servicesForDivision(slug) {
  return services.filter((service) => service.division === slug)
}

export function isServiceEnquiry(request) {
  return !request.to && services.some((service) =>
    request.offer ? service.slug === request.offer : service.title === request.title,
  )
}
