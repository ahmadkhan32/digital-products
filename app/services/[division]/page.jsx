import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { Preview } from '../../../components/Offers'
import { ServicePlans } from '../../../components/ServiceSections'
import { meta } from '../../../lib/meta'
import { serviceDivisions, serviceHref, servicesForDivision } from '../../../lib/services.mjs'

export const generateStaticParams = () => serviceDivisions.map(({ slug }) => ({ division: slug }))

export async function generateMetadata({ params }) {
  const { division } = await params
  const item = serviceDivisions.find(({ slug }) => slug === division)
  if (item) return meta(item.title, item.summary, serviceHref(item.slug))
  return {}
}

export default async function ServiceDivisionPage({ params }) {
  const { division } = await params
  const item = serviceDivisions.find(({ slug }) => slug === division)
  if (!item) notFound()
  const path = serviceHref(item.slug)
  const packages = servicesForDivision(item.slug)
  return (
    <>
      <section className="ucServiceHero">
        <div className="ucWrap ucServiceHeroInner">
          <div>
            <Link className="ucServiceBack" href="/services"><ArrowLeft size={16} /> All services</Link>
            <h1>{item.title}</h1>
            <p>{item.intro}</p>
            <div className="ucButtons">
              <a className="ucButton" href="#service-plans">Compare packages <ArrowRight size={18} /></a>
              <Link className="ucServiceContact" href="/contact">Contact the team</Link>
            </div>
          </div>
          <img src={item.image} alt={item.imageAlt} width="720" height="480" />
        </div>
      </section>
      <section id="service-categories" className="ucWrap ucSection ucServiceSection">
        <h2>What we can build</h2>
        <ul className="ucServiceList">
          {item.categories.map((category) => (
            <li key={category}><Check size={19} aria-hidden="true" /> {category}</li>
          ))}
        </ul>
      </section>
      <section id="service-plans" className="ucWrap ucSection ucServiceSection">
        <h2>Service plans</h2>
        <p>Starting prices are estimates. We?ll confirm the deliverables, timeline and final quote with you.</p>
        <ServicePlans packages={packages} path={path} />
      </section>
      <section className="ucWrap ucSection ucServiceSection">
        <Preview kind="service" serviceOptions={packages} defaultService={item.featured} showCards={false} />
      </section>
    </>
  )
}
