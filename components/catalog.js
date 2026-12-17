import originals from '../catalog.json'
export const packs = [
  {
    id: 'proposal',
    name: 'Proposal Writer',
    category: 'AI tools',
    price: 199,
    credits: 20,
    intro:
      'Turn a rough client brief into scope, deliverables and follow-up questions.',
    example: 'A bakery needs a mobile menu with six items before Eid.',
    ask: 'Could you add my brand and quote terms?',
  },
  {
    id: 'inbox',
    name: 'Inbox Copilot',
    category: 'AI tools',
    price: 299,
    credits: 40,
    intro:
      'Draft a client reply that separates new requests from approved work.',
    example: 'Can you also add a booking page by Friday?',
    ask: 'Can you set up shared reply templates?',
  },
  {
    id: 'workflow',
    name: 'Workflow Designer',
    category: 'AI tools',
    price: 399,
    credits: 50,
    intro: 'Map repetitive tasks into triggers, checks and a review step.',
    example: 'Route new customer inquiries to the right team.',
    ask: 'Can you connect our forms to this workflow?',
  },
]
export const catalog = [
  originals[0],
  packs[0],
  originals[1],
  {
    id: 'agent',
    name: 'Lead Routing Agent',
    category: 'AI agents',
    price: 950,
    intro:
      'Sort incoming requests and approve a suggested next step before handoff.',
    example: 'Our shop needs a stock system with barcode scanning.',
    ask: 'Can you connect my CRM to this agent?',
  },
  ...packs.slice(1),
]
export const guides = [
  [
    'stock',
    'When should you reorder stock?',
    'In Ledgerleaf, a paper roll count of 6 is below the minimum. Receive a delivery of 20 rolls and check that 26 are now in stock. One other item is still low.',
    'To size the minimum, multiply typical daily use by supplier lead time, then add a buffer. A shop using three rolls a day with four days of lead time and two spare rolls should reorder at 14. Recalculate after holidays or a change in supplier.',
  ],
  [
    'proposal',
    'How to quote a small website',
    '“I need a bakery website before Eid” leaves price and delivery open. Try the example brief. Write down exactly what will be ready, such as one mobile page, six menu items and a call button.',
    'Separate extras like delivery integration. Name the person supplying photos and menu prices. Confirm the date, payment schedule and one revision round in writing before work starts.',
  ],
  [
    'agent',
    'Test an agent before connecting your inbox',
    'Run one stock question and one pricing question. Inspect the suggested destination for each. Try an ambiguous request next. It should stop for review.',
    'Record the expected route next to the suggested route. Keep a person in the loop for exceptions and never send a reply automatically when the intent is unclear.',
  ],
]
export const money = (n) => 'PKR ' + Number(n).toLocaleString('en-US')
export const draft = (id, t) =>
  ({
    proposal:
      'Project scope\n' +
      t +
      '\n\nDeliverables\n• ' +
      (/bakery|menu/i.test(t)
        ? 'Mobile menu with item names, photos and prices'
        : 'First working version based on the agreed brief') +
      '\n• One review round and editable handover\n\nBefore quoting\nWho provides the content? What is your budget and target date?',
    inbox:
      'Hi, thanks for your message about “' +
      t +
      '”\n\n' +
      (/add|also|extra/i.test(t)
        ? 'I’ll estimate this extra work separately before changing our agreed scope.'
        : 'I’ll check this against the agreed scope and confirm what is included.') +
      ' Could you share your highest priority and preferred delivery date?\n\nThanks!',
    workflow:
      'Goal — ' +
      t +
      '\n\n1. Trigger when a new ' +
      (/invoice/i.test(t) ? 'invoice' : 'request') +
      ' arrives.\n2. Check the contact and remove duplicates.\n3. Route incomplete entries to review.\n4. Prepare a draft and wait for human approval.',
    agent:
      'Incoming request → ' +
      (/stock|inventory|barcode/i.test(t)
        ? 'Inventory specialist'
        : /price|pricing|quote/i.test(t)
          ? 'Sales team'
          : 'Manual triage') +
      '\n\nSuggested action — create a follow-up task for “' +
      t +
      '”\n\nWaiting for human approval. No external tools connected.',
  })[id]
