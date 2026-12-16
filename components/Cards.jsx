import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  Braces,
  Clock3,
  GitBranch,
  LibraryBig,
  Workflow,
  FileText,
} from 'lucide-react'
export const sign = { prompt: Braces, time: Clock3, agent: GitBranch }
export function Art({ style }) {
  if (style === 'kit')
    return (
      <div className="art kit" aria-hidden="true">
        <div className="binder">
          <span className="wire" />
          <small>WARIS / WORKFLOW SERIES</small>
          <b>
            Client
            <br />
            Onboarding
            <br />
            Kit.
          </b>
          <i className="bindergrid" />
        </div>
        <div className="sheet">
          <strong>Intake form</strong>
          {[1, 2, 3, 4, 5].map((x) => (
            <i key={x} />
          ))}
        </div>
      </div>
    )
  if (style === 'prompt')
    return (
      <div className="art prompt" aria-hidden="true">
        <div className="promptslip slipback" />
        <div className="promptslip">
          <small>PROMPT SERIES / FIELD NOTES</small>
          <b>
            Meeting
            <br />
            to Action.
          </b>
          <div className="slipline">
            <span>↓</span>
            <i />
          </div>
        </div>
      </div>
    )
  if (style === 'agent')
    return (
      <div className="art agent" aria-hidden="true">
        <div className="flowpaper">
          <small>AGENT SYSTEMS</small>
          <b>Inbox Triage</b>
          <div className="flowmap">
            <i>01 / INPUT</i>
            <em />
            <i>02 / ROUTE</i>
            <em />
            <i>03 / REVIEW</i>
          </div>
        </div>
      </div>
    )
  return (
    <div className="art status" aria-hidden="true">
      <div className="weekpaper">
        <small>PROJECT WORKSHEET</small>
        <b>
          Weekly
          <br />
          Status.
        </b>
        <i />
        <i />
        <i />
      </div>
    </div>
  )
}
export function ResourceCard({ item }) {
  return (
    <Link className="resourcecard" href={'/library/' + item.slug}>
      <Art style={item.style} />
      <div className="cardbody">
        <span className="micro">{item.category}</span>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <div className="cardfoot">
          <span>{item.format}</span>
          <ArrowUpRight size={17} />
        </div>
      </div>
    </Link>
  )
}
export function ToolCard({ item }) {
  const Icon = sign[item.icon]
  return (
    <Link className="toolcard" href={'/tools/' + item.slug}>
      <div className="toolicon">
        <Icon size={23} />
      </div>
      <h3>{item.title}</h3>
      <p>{item.description}</p>
      <ArrowUpRight size={18} />
    </Link>
  )
}
export function GuideCard({ item }) {
  const Icon = {
    kit: LibraryBig,
    agent: Workflow,
    prompt: Braces,
    status: FileText,
  }[item.art]
  return (
    <Link className="guiderow" href={'/blog/' + item.slug}>
      <span className={'guideicon ' + item.art}>
        <Icon size={23} />
      </span>
      <div>
        <span className="micro">{item.category}</span>
        <h3>{item.title}</h3>
      </div>
      <ArrowRight size={19} />
    </Link>
  )
}
export function PageIntro({ label, title, description }) {
  return (
    <div className="pageintro">
      <span className="eyebrow">
        <i />
        {label}
      </span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  )
}
