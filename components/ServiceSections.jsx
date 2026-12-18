import Link from 'next/link'
import { ArrowRight, Bot, CodeXml, PanelsTopLeft } from 'lucide-react'
import { serviceDivisions, serviceHref } from '../lib/services.mjs'
import { money } from '../lib/market'

const icons = [PanelsTopLeft, CodeXml, Bot]

export function ServiceDivisions() {
  return (
    <div className="ucServiceGrid">
      {serviceDivisions.map((division, index) => {
        const Icon = icons[index]
        return (
          <Link href={serviceHref(division.slug)} key={division.slug} className="ucServiceCard">
            <span className="ucServiceIcon"><Icon size={23} aria-hidden="true" /></span>
            <h3>{division.title}</h3>
            <p>{division.summary}</p>
            <span className="ucLink">Explore services <ArrowRight size={17} aria-hidden="true" /></span>
          </Link>
        )
      })}
    </div>
  )
}

export function ServicePlans({ packages, path }) {
  return (
    <div className="ucServiceGrid">
      {packages.map((service) => (
        <article key={service.slug} className="ucServiceCard ucServicePlan">
          <h3>{service.title}</h3>
          <p>{service.description}</p>
          <p className="ucPlanPrice">{service.price === null ? 'Custom quote' : 'From ' + money(service.price)}</p>
          <p>{service.detail}</p>
          <a className="ucLink" href={(path || serviceHref(service.division)) + '?offer=' + service.slug + '#preview'}>
            Request a quote <ArrowRight size={16} aria-hidden="true" />
          </a>
        </article>
      ))}
    </div>
  )
}
