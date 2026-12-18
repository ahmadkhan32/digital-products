import {
  ArrowUpRight, BriefcaseBusiness, Bug, ChevronDown, Flag, Headset,
  ReceiptText, ShieldCheck, Store,
} from 'lucide-react'
import { SocialIcon, socialLinks } from '../../components/ContactLinks'
import { meta } from '../../lib/meta'
import ContactForm from './ContactForm'
import './contact.css'

export const metadata = meta(
  'Contact support',
  'Get help with a purchase, ask about selling, report a listing or contact Urbannexcart on WhatsApp.',
  '/contact',
)

const questions = [
  {
    title: 'Where can I find my download?',
    icon: ReceiptText,
    answer: 'Sign in with the account you used at checkout. Open My orders to check the payment status. The ZIP unlocks once payment is verified. For a bank transfer, upload a redacted receipt in the order.',
    url: '/orders',
    action: 'Go to my orders',
  },
  {
    title: 'How do I contact a seller?',
    icon: Store,
    answer: 'Open the listing to find the seller’s name and contact options. You can use WhatsApp when the seller has shared a verified number. The numbers on this page reach the Urbannexcart team.',
    url: '/store',
    action: 'Find a product',
  },
  {
    title: 'How do I report a listing?',
    icon: Flag,
    answer: 'Use Report on the listing for misleading screenshots, copied work or copyright concerns. Include the listing title, a link to the original work if available, and a short explanation.',
    url: '/store',
    action: 'Open marketplace',
  },
  {
    title: 'Can I get help setting up a tool?',
    icon: BriefcaseBusiness,
    answer: 'Choose a setup service, check what it includes and share your project brief for a quote. Leave out passwords and access keys.',
    url: '/services',
    action: 'Explore setup services',
  },
  {
    title: 'How do I report a website issue?',
    icon: Bug,
    answer: 'Include the page link, what you tried and what happened. For a broken tool, use an invented example. GitHub issues are public, so leave out private information.',
    url: 'https://github.com/ahmadkhan32/digital-products/issues',
    action: 'Open the issue tracker',
  },
]

export default function Contact() {
  return (
    <div className="ucContact">
      <div className="ucWrap">
        <div className="contactHero">
          <div>
            <div className="contactKicker"><Headset size={17} /> Contact support</div>
            <h1>How can we help?</h1>
            <p>Message our team on WhatsApp or find a quick answer below.</p>
          </div>
          <div className="contactArt" aria-hidden="true">
            <i className="chatRing" />
            <i className="chatBubble"><b /><b /><b /></i>
            <i className="chatReply" />
          </div>
        </div>
        <div className="contactLayout">
          <ContactForm />
          <aside aria-label="Support resources">
            <section className="contactCard quickHelp">
              <h2>Quick answers</h2>
              {questions.map(({ title, icon: Icon, answer, url, action }) => (
                <details key={title} name="support-questions">
                  <summary>
                    <Icon size={19} aria-hidden="true" />
                    {title}
                    <ChevronDown size={18} aria-hidden="true" />
                  </summary>
                  <p>{answer}</p>
                  <a href={url}>{action} <ArrowUpRight size={16} /></a>
                </details>
              ))}
            </section>
            <section className="contactCard contactSafety">
              <ShieldCheck size={24} aria-hidden="true" />
              <div>
                <h2>Protect your information</h2>
                <p>Keep passwords, card numbers and verification codes out of chats. Upload payment receipts only in <a href="/orders">My orders</a>.</p>
                <a href="/privacy">Privacy policy</a>
                <a href="/terms">Terms of use</a>
              </div>
            </section>
          </aside>
        </div>
        <div className="contactSocial">
          <b>Social channels</b>
          {socialLinks.filter(({ code }) => !code).map(({ type, label, href }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer">
              <SocialIcon type={type} /> {label} <ArrowUpRight size={15} />
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
