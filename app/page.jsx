import Link from 'next/link'
import {
  ArrowRight,
  Sparkles,
  Store,
  Bot,
  Inbox,
  CircleCheck,
} from 'lucide-react'
import { GuideCard, ToolCard, ResourceCard, Heading } from '../components/Cards'
import { resources, tools } from '../lib/catalog'
import { CategoryStrip, OfferCards } from '../components/Offers'
import { guides } from '../lib/guides'
import { meta } from '../lib/meta'
export const metadata = meta(
  'AI tools, digital products & automation for freelancers',
  'Download prompt packs and n8n workflows, try free productivity tools, and learn to build AI agents for freelance client work.',
  '/',
)
export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="frame herogrid">
          <div className="herocopy">
            <span className="eyebrow">
              <Sparkles size={15} fill="currentColor" /> AI TOOLS &amp;
              PRODUCTIVITY
            </span>
            <h1>
              Work smarter.
              <br />
              <em>Automate more.</em>
            </h1>
            <p>
              Find templates, software and AI workflows for client work, or
              share your own digital products.
            </p>
            <div className="actions">
              <Link href="/library" className="btn primary">
                Explore products <ArrowRight size={18} />
              </Link>
              <Link href="/studio" className="btn secondary">
                <Store size={17} /> Start selling
              </Link>
            </div>
          </div>
          <div className="heroart">
            <img
              alt="Friendly robot surrounded by connected app icons"
              width="1320"
              height="880"
              fetchPriority="high"
              src="/art/hero.webp"
            />
          </div>
        </div>
      </section>
      <CategoryStrip />
      <section className="frame band featured">
        <Heading
          title="Featured products"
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
