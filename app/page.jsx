import {ArrowRight, BookOpen, CirclePlay, ArrowUpRight, Store} from 'lucide-react'
import Chip from '../components/Chip'
import {sampleCatalog} from '../lib/waris-store.mjs'
import {guides} from '../lib/guides'
import {meta} from '../lib/meta'
export const metadata=meta('Digital tools and tech guides','Try live demos, buy ZIP projects directly from independent sellers and learn with practical tech guides.','/')
export default function Home(){
  const demos=sampleCatalog().items
  return <>
    <section className="ucHero">
      <div className="ucWrap ucStage">
        <div className="ucPitch">
          <div className="ucKicker"><i/> Smarter tech. Better tomorrow.</div>
          <h1>Try the tools.<br/><span>Learn the tech.</span></h1>
          <p>Explore working demos, buy projects directly from creators and follow hands-on guides to build your own.</p>
          <div className="ucButtons"><a href="/store" className="ucButton">Explore marketplace <ArrowRight size={18}/></a><a href="/blog" className="ucButton clear"><BookOpen size={18}/> Read the blog</a></div>
        </div>
        <Chip/>
      </div>
    </section>
    <section className="ucWrap ucSection">
      <div className="ucRow"><h2>Featured demos</h2><a href="/store">All products <ArrowRight size={17}/></a></div>
      <div className="ucGrid">
        {['n8n-starter-kit','inbox-triage-agent','freelance-ai-prompt-pack'].map(slug=>demos.find(p=>p.slug===slug)).map(p=><a key={p.slug} className="ucCard" href={'/store#'+p.slug}>
          <img alt="" src={p.image} width="480" height="300"/>
          <div><span className="ucLabel">{p.category}</span><h3>{p.title}</h3><span className="ucLink"><CirclePlay size={17}/> View demo</span></div>
        </a>)}
      </div>
    </section>
    <section className="ucJournal"><div className="ucWrap ucSection">
      <div className="ucRow"><h2>From the tech blog</h2><a href="/blog">All articles <ArrowRight size={17}/></a></div>
      <div className="ucStories">{guides.slice(0,3).map((g,i)=><a href={'/blog/'+g.slug} key={g.slug}><img loading="lazy" width="184" height="113" src={'/art/'+['onboarding','hero','prompts'][i]+'.webp'} alt=""/><div><span className="ucLabel">{g.category}</span><h3>{g.title}</h3><p>{g.description}</p></div><ArrowUpRight/></a>)}</div>
    </div></section>
    <section className="ucWrap ucSection"><div className="ucSeller"><div><h2>Have a project to sell?</h2><p>Publish a demo, talk to buyers and confirm payments in your own account.</p></div><a className="ucButton" href="/studio"><Store size={18}/> Open seller studio</a></div></section>
  </>
}
