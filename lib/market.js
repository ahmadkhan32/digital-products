export const services = [
  {
    slug: 'template',
    title: 'Website & Template Setup',
    description:
      'Launch a branded React, Next.js or HTML website with responsive pages and editable handover files.',
    price: 1500,
    icon: 'layout',
    detail:
      'Responsive pages, your colours and copy, mobile optimization and one revision round. Hosting is separate.',
  },
  {
    slug: 'workflow',
    title: 'Business & n8n Automation',
    description:
      'Turn repeat client intake, CRM updates and reporting tasks into tested n8n workflows with fallbacks.',
    price: 3500,
    icon: 'workflow',
    detail:
      'One trigger, up to three connected apps and test records. You connect your own workspace accounts.',
  },
  {
    slug: 'agent',
    title: 'AI Chatbot & Agent Setup',
    description:
      'Build a draft-only customer support or inbox assistant with routing rules and labelled test cases.',
    price: 5000,
    icon: 'bot',
    detail:
      'Routing brief, five labelled test messages, cost estimate and reviewer checklist. Model API usage is separate.',
  },
  {
    slug: 'ui-ux-design',
    title: 'UI/UX Design & Figma Kit',
    description:
      'Design clean SaaS dashboards, marketplace screens and reusable Figma components for your product.',
    price: 4500,
    icon: 'palette',
    detail:
      'Desktop and mobile screen designs, component tokens and developer handoff notes.',
  },
  {
    slug: 'api-integration',
    title: 'API & Webhook Integration',
    description:
      'Connect forms, PHP backends, Google OAuth, spreadsheets or SaaS APIs with verified payload checks.',
    price: 4000,
    icon: 'plug',
    detail:
      'Authenticated endpoints, error handling, sample payloads and setup documentation.',
  },
  {
    slug: 'software-customization',
    title: 'PHP & Software Customization',
    description:
      'Customize an invoicing app, CRM script or ERP module with new fields, branding and bug fixes.',
    price: 6000,
    icon: 'code',
    detail:
      'Code changes delivered as a documented patch or ZIP with local setup verification.',
  },
  {
    slug: 'wordpress-dev',
    title: 'WordPress & Plugin Development',
    description:
      'Build custom WordPress themes, WooCommerce tweaks or lightweight plugins with clean PHP.',
    price: 4000,
    icon: 'layout',
    detail:
      'Custom post types, plugin customization, speed cleanup and staging handover.',
  },
]
export const plans = [
  {
    slug: 'proposal',
    title: 'Proposal Writer',
    description:
      'Shape a rough brief into scope, deliverables and follow-up questions.',
    price: 199,
    runs: 20,
    icon: 'pencil',
    example: 'A bakery needs a mobile menu with six items before Eid.',
  },
  {
    slug: 'reply',
    title: 'Inbox Copilot',
    description:
      'Draft replies that keep new requests and approved work separate.',
    price: 299,
    runs: 40,
    icon: 'mail',
    example: 'Can we add a second language to the menu this week?',
  },
  {
    slug: 'flow',
    title: 'Workflow Designer',
    description: 'Map a repeat task into triggers, checks and a review step.',
    price: 399,
    runs: 50,
    icon: 'workflow',
    example: 'Each time a new lead arrives, prepare a weekly call list.',
  },
]
export const money = (n,currency='PKR') =>
  n ? currency+' ' + Number(n).toLocaleString('en-US') : 'Free'
