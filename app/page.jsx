import {
  ArrowRight,
  Search,
  CirclePlay,
  ArrowUpRight,
  Store,
} from 'lucide-react'
import Chip from '../components/Chip'
import { ServiceDivisions } from '../components/ServiceSections'
import { sampleCatalog } from '../lib/waris-store.mjs'
import { guides } from '../lib/guides'
import { meta } from '../lib/meta'
export const metadata = meta(
  'Digital marketplace and technology services',
  'Explore live digital product demos and get professional web, software and AI agent development from Urbannexcart.',
  '/',
)
export default function Home() {
  const demos = sampleCatalog().items
  return (
    <>
      <section className="ucHero">
        <div className="ucWrap ucStage">
          <div className="ucPitch">
            <div className="ucKicker">
              <i /> Digital marketplace
            </div>
            <h1>
              Find your tools.
              <br />
              <span>Try them live.</span>
            </h1>
            <p>
              Try software, templates and AI workflows from independent creators, or work with Urbannexcart on a custom build.
            </p>
            <form className="ucSearch" action="/store" role="search">
              <Search size={21} />
              <input
                type="search"
                aria-label="Search the marketplace"
                placeholder="Search digital products…"
                name="q"
                maxLength={120}
              />
              <button className="ucButton">
                Search <ArrowRight size={17} />
              </button>
            </form>
            <div className="quickLinks">
              <span>Explore</span>
              {['Templates', 'AI Tools', 'Automation', 'Software'].map((c) => (
                <a key={c} href={'/store?category=' + encodeURIComponent(c)}>
                  {c}
                </a>
              ))}
            </div>
          </div>
          <Chip />
        </div>
      </section>
      <section className="ucWrap ucSection">
        <div className="ucRow">
          <h2>Featured demos</h2>
          <a href="/store">
            View marketplace <ArrowRight size={17} />
          </a>
        </div>
        <div className="ucGrid">
          {['n8n-starter-kit', 'inbox-triage-agent', 'freelance-ai-prompt-pack']
            .map((slug) => demos.find((p) => p.slug === slug))
            .map((p) => (
              <a key={p.slug} className="ucCard" href={p.demo}>
                <img alt="" src={p.image} width="480" height="300" />
                <div>
                  <span className="ucLabel">{p.category}</span>
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <span className="ucLink">
                    <CirclePlay size={17} /> View demo
                  </span>
                </div>
              </a>
            ))}
        </div>
      </section>
      <section className="ucServiceBand">
        <div className="ucWrap ucSection ucServiceSection">
          <div className="ucRow">
            <h2>Professional technology services</h2>
            <a href="/services">Explore services <ArrowRight size={17} /></a>
          </div>
          <ServiceDivisions />
        </div>
      </section>
      <section className="ucJournal">
        <div className="ucWrap ucSection">
          <div className="ucRow">
            <h2>From the tech blog</h2>
            <a href="/blog">
              All articles <ArrowRight size={17} />
            </a>
          </div>
          <div className="ucStories">
            {guides.slice(0, 3).map((g, i) => (
              <a href={'/blog/' + g.slug} key={g.slug}>
                <img
                  loading="lazy"
                  width="184"
                  height="113"
                  src={
                    '/art/' +
                    ['onboarding', 'onboarding-kit', 'hero'][i] +
                    '.webp'
                  }
                  alt=""
                />
                <div>
                  <span className="ucLabel">{g.category}</span>
                  <h3>{g.title}</h3>
                  <p>{g.description}</p>
                </div>
                <ArrowUpRight />
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="ucWrap ucSection">
        <div className="ucSeller">
          <div>
            <h2>Have a project to sell?</h2>
            <p>
              Publish a demo, talk to buyers and confirm payments in your own
              account.
            </p>
          </div>
          <a className="ucButton" href="/studio?mode=signup">
            <Store size={18} /> Create account
          </a>
        </div>
      </section>
    </>
  )
}
