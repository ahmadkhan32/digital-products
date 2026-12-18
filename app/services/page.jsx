import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Preview } from '../../components/Offers'
import { ServiceDivisions, ServicePlans } from '../../components/ServiceSections'
import { meta } from '../../lib/meta'
import { services, serviceDivisions } from '../../lib/services.mjs'

export const metadata = meta(
  'Web, software and AI agent development services',
  'Explore Urbannexcart development services, compare packages and prepare a brief for a project quote.',
  '/services',
)

export default function ServicesPage() {
  const featured = serviceDivisions.map((division) =>
    services.find((service) => service.slug === division.featured),
  )
  return (
    <>
      <section className="ucServiceHero">
        <div className="ucWrap ucServiceHeroInner">
          <div>
            <span className="ucKicker"><i /> Technology services</span>
            <h1>Build what your business needs.</h1>
            <p>Work with Urbannexcart on a website, business application or AI assistant. Start with a clear brief and agree on the scope before development.</p>
            <div className="ucButtons">
              <a className="ucButton" href="#preview">Start a project brief <ArrowRight size={18} /></a>
              <Link className="ucServiceContact" href="/contact">Contact the team</Link>
            </div>
          </div>
          <img src="/waris/art/dashboard.png" alt="Example interface for a business application" width="720" height="480" />
        </div>
      </section>
      <section id="service-categories" className="ucWrap ucSection ucServiceSection">
        <h2>Service categories</h2>
        <ServiceDivisions />
      </section>
      <section id="service-plans" className="ucWrap ucSection ucServiceSection">
        <h2>Service plans</h2>
        <p>Start with a custom build or open a division to see its smaller packages and starting prices.</p>
        <ServicePlans packages={featured} />
      </section>
      <section className="ucWrap ucSection ucServiceSection">
        <Preview kind="service" showCards={false} />
      </section>
    </>
  )
}
