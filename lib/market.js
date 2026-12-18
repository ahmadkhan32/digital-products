export { services } from './services.mjs'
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
