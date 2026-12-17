import Marketplace from '../components/Marketplace'
import Link from 'next/link'
import {
  Bot,
  ArrowRight,
  Inbox,
  CircleCheck,
} from 'lucide-react'
import { GuideCard, ToolCard, ResourceCard, Heading } from '../components/Cards'
import { resources, tools } from '../lib/catalog'
import { CategoryStrip, OfferCards } from '../components/Offers'
import { guides } from '../lib/guides'
import { meta } from '../lib/meta'
export const metadata = meta(
  'Software demos, website templates and AI tools in Pakistan',
  'Compare ERP software, website templates and AI tools with interactive demos and PKR prices. Explore free resources or request developer customization.',
  '/',
)
export default function Home() {
  return (
    <>
      <div id="waris41"><Marketplace embedded /></div>
      <section className="frame stage-links">
        <small>Explore free downloads and approved listings from independent developers.</small>
        <Link href="/store">Browse the store →</Link>
        <Link href="/library">Product library →</Link>
        <Link href="/requests">Browse buyer requests →</Link>
      </section>
      <CategoryStrip />
      <section className="frame band featured">
        <Heading
          title="Free downloads"
          href="/library"
          action="View all products"
        />
        <div className="resourcegrid">
          {resources.slice(0, 4).map((item) => (
            <ResourceCard key={item.slug} item={item} />
          ))}
        </div>
      </section>
      <section className="pale">
        <div className="frame band">
          <Heading
            title="AI tools · plan previews"
            href="/ai-tools"
            action="Preview plans"
          />
          <OfferCards kind="ai" />
        </div>
      </section>
      <section className="frame band">
        <Heading title="Services" href="/services" action="Explore services" />
        <OfferCards kind="service" limit={3} />
      </section>
      <section className="pale">
        <div className="frame band">
          <Heading title="Free tools" href="/tools" action="View all tools" />
          <div className="toolgrid">
            {tools.slice(0, 3).map((item) => (
              <ToolCard key={item.slug} item={item} />
            ))}
          </div>
        </div>
      </section>
      <section className="frame band">
        <div className="callout">
          <div>
            <span className="micro">AI AGENTS</span>
            <h2>Give your inbox a test run.</h2>
            <p>
              Try a client request, see how a routing rule handles it, and
              decide when a person should step in.
            </p>
            <Link className="btn" href="/agents">
              Explore AI agents <ArrowRight size={17} />
            </Link>
          </div>
          <div className="flow" aria-label="Request, triage, review">
            {[
              [Inbox, 'Request'],
              [Bot, 'Triage'],
              [CircleCheck, 'Review'],
            ].map(([Icon, label]) => (
              <span key={label}>
                <i>
                  <Icon size={28} />
                </i>
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>
      <section className="frame band latest">
        <Heading title="Latest guides" href="/blog" action="Read the blog" />
        {guides.slice(0, 3).map((item) => (
          <GuideCard key={item.slug} item={item} />
        ))}
      </section>
    </>
  )
}
