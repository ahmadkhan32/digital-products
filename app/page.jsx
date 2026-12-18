import {
  ArrowRight,
  Search,
  CirclePlay,
  ArrowUpRight,
  Store,
} from 'lucide-react'
import Chip from '../components/Chip'
import { sampleCatalog } from '../lib/waris-store.mjs'
import { guides } from '../lib/guides'
import { meta } from '../lib/meta'
export const metadata = meta(
  'Digital tools and tech guides',
  'Explore digital products, live software demos and step-by-step guides by independent creators.',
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
              Find your next
              <br />
              <span>digital toolkit.</span>
            </h1>
            <p>
              Try software demos, explore ready-to-use templates and learn from
              the people who build them.
            </p>
            <form role="search" action="/store" className="homeSearch">
              <Search size={20} />
              <input
                name="q"
                type="search"
                aria-label="Search the marketplace"
                placeholder="Search products, skills or creators"
              />
              <button className="ucButton">Search</button>
            </form>
            <div className="quickFind">
              <a href="/store?q=AI">AI tools</a>
              <a href="/store?q=template">Templates</a>
              <a href="/store?q=n8n">Automation</a>
            </div>
          </div>
          <Chip />
        </div>
      </section>
      <section className="ucWrap ucSection">
        <div className="ucRow">
          <h2>Featured demos</h2>
          <a href="/store">
            All products <ArrowRight size={17} />
          </a>
        </div>
        <div className="ucGrid">
          {['n8n-starter-kit', 'inbox-triage-agent', 'freelance-ai-prompt-pack']
            .map((slug) => demos.find((p) => p.slug === slug))
            .map((p) => (
              <a key={p.slug} className="ucCard" href={'/store#' + p.slug}>
                <img alt="" src={p.image} width="480" height="300" />
                <div>
                  <span className="ucLabel">{p.category}</span>
                  <h3>{p.title}</h3>
                  <span className="ucLink">
                    <CirclePlay size={17} /> View demo
                  </span>
                </div>
              </a>
            ))}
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
                  src={'/art/' + ['onboarding', 'hero', 'prompts'][i] + '.webp'}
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
              Create a seller profile, share a demo and respond to buyer
              requests.
            </p>
          </div>
          <a className="ucButton" href="/studio?signup=seller">
            <Store size={18} /> Become a seller
          </a>
        </div>
      </section>
    </>
  )
}
