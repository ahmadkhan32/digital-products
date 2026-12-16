import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  Command,
  Download,
  BookOpen,
  Wrench,
} from 'lucide-react'
import Shelf from '../components/Shelf'
import { GuideCard, ToolCard } from '../components/Cards'
import { tools } from '../lib/catalog'
import { guides } from '../lib/guides'
import { meta } from '../lib/meta'
export const metadata = meta(
  'AI tools, agents and automation workflows',
  'Explore workflow templates, prompt packs, free AI planning tools, and practical guides for freelance client work.',
  '/',
)
export default function Home() {
  return (
    <>
      <div className="frame hero">
        <div className="herocopy">
          <span className="eyebrow">
            <i />
            AI TOOLS &amp; PRODUCTIVITY
          </span>
          <h1>
            Work smarter.
            <br />
            <em>Automate with AI.</em>
          </h1>
          <p>
            Discover AI agent playbooks, digital products, free productivity tools and practical automation guides.
          </p>
          <div className="actions">
            <Link href="/library" className="btn primary">
              Explore the library <ArrowRight size={18} />
            </Link>
            <Link className="btn secondary" href="/tools">
              <Command size={16} /> Free tools
            </Link>
          </div>
          <div className="inventory">
            <span>
              <Download />4 downloads
            </span>
            <span>
              <Wrench />3 free tools
            </span>
            <span>
              <BookOpen />{guides.length} guides
            </span>
          </div>
        </div>
        <Link href="/library/client-onboarding-kit" className="feature">
          <div className="featureimage">
            <img
              src="/art/onboarding-kit.webp"
              alt="Plum spiral-bound Client Onboarding Kit beside an orange workflow planner and intake worksheet"
              width="1350"
              height="900"
              fetchPriority="high"
            />
          </div>
          <div className="featurecaption">
            <div>
              <span className="micro">
                <i /> FEATURED KIT
              </span>
              <strong>Client Onboarding Kit</strong>
            </div>
            <span className="circle">
              <ArrowUpRight size={19} />
            </span>
          </div>
        </Link>
      </div>
      <div className="collectionband">
        <div className="frame">
          <Shelf home />
        </div>
      </div>
      <section className="frame homesection">
        <div className="sectionhead">
          <div>
            <span className="sectionlabel">
              <i />
              THE WORKBENCH
            </span>
            <h2>
              Free tools<span>.</span>
            </h2>
          </div>
          <Link className="textlink" href="/tools">
            Open workbench <ArrowRight size={17} />
          </Link>
        </div>
        <div className="toolgrid">
          {tools.map((t) => (
            <ToolCard key={t.slug} item={t} />
          ))}
        </div>
      </section>
      <section className="journalband">
        <div className="frame journalgrid">
          <div>
            <span className="sectionlabel">
              <i />
              FROM THE BLOG
            </span>
            <h2>
              Field notes<span>.</span>
            </h2>
            <p>Walk through a real task, one decision at a time.</p>
            <Link className="textlink" href="/blog">
              Read all guides <ArrowRight size={17} />
            </Link>
          </div>
          <div>
            {[guides[guides.length - 1], ...guides.slice(0, 2)].map((g) => (
              <GuideCard key={g.slug} item={g} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
