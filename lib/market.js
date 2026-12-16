export const services = [
  {
    slug: 'template',
    title: 'Template setup',
    description:
      'Get a branded intake page, a working contact link and an editable handover file.',
    price: 1500,
    icon: 'layout',
    detail:
      'One responsive page, your colours and copy, and one revision. Hosting is separate.',
  },
  {
    slug: 'workflow',
    title: 'n8n automation',
    description:
      'Turn one repeat task into a workflow with a test record and a manual fallback.',
    price: 3500,
    icon: 'workflow',
    detail:
      'One trigger, up to two apps and a guided test. You connect your own accounts.',
  },
  {
    slug: 'agent',
    title: 'AI agent setup',
    description:
      'Build a draft-only inbox assistant with review rules and five test messages.',
    price: 5000,
    icon: 'bot',
    detail:
      'A routing brief, five labelled cases and a reviewer checklist. Model usage is separate.',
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
export const money = (n) =>
  n ? 'PKR ' + Number(n).toLocaleString('en-US') : 'Free'
