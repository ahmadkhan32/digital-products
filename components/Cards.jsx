import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  Braces,
  CodeXml,
  PanelsTopLeft,
  Clock3,
  Bot,
  Workflow,
  FileText,
  Calculator,
  Inbox,
  ScrollText,
  AudioLines,
  MessageSquareText,
  Sparkles,
  LibraryBig,
} from 'lucide-react'
import { Save } from './Saves'
const sign = {
  prompt: MessageSquareText,
  time: Clock3,
  agent: Bot,
  planner: Workflow,
  cost: Calculator,
  inbox: Inbox,
  kit: LibraryBig,
  status: ScrollText,
}
const covers = {
  kit: 'onboarding',
  agent: 'inbox',
  prompt: 'prompts',
  automation: 'automation',
}
export function Art({ style }) {
  if (['software', 'portfolio'].includes(style))
    return (
      <div className={'art paper ' + style} aria-hidden="true">
        <div>
          {style === 'software' ? <CodeXml /> : <PanelsTopLeft />}
          <b>{style === 'software' ? 'Quote App' : 'Studio Folio'}</b>
          <i />
          <i />
        </div>
      </div>
    )
  const cover = covers[style]
  if (cover)
    return (
      <img
        className="art"
        src={'/art/' + cover + '.webp'}
        width="764"
        height="508"
        alt=""
      />
    )
  return (
    <div className={'art paper ' + style} aria-hidden="true">
      <div>
        {style === 'meeting' ? <AudioLines /> : <FileText />}
        <b>{style === 'meeting' ? 'Meeting Notes' : 'Weekly Status'}</b>
        <i />
        <i />
        <i />
      </div>
    </div>
  )
}
export function ResourceCard({ item }) {
  const url = '/library/' + item.slug
  return (
    <article className="resourcecard">
      <Link href={url}>
        <Art style={item.style} />
        <div className="cardbody">
          <span className={'tag ' + item.style}>{item.category}</span>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
          <div className="cardfoot">
            <b>Demo</b>
            <span>{item.format}</span>
            <ArrowUpRight size={17} />
          </div>
        </div>
      </Link>
      <Save id={url} title={item.title} />
    </article>
  )
}
export function ToolCard({ item }) {
  const Icon = sign[item.icon],
    url = '/tools/' + item.slug
  return (
    <article className="toolcard">
      <Link href={url}>
        <span className={'toolicon ' + item.icon}>
          <Icon size={24} />
        </span>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <span className="textlink">
          Open tool <ArrowRight size={15} />
        </span>
      </Link>
      <Save id={url} title={item.title} />
    </article>
  )
}
export function GuideCard({ item }) {
  const Icon = sign[item.art] || Braces,
    url = '/blog/' + item.slug
  const count = item.sections
    .map((s) => [s.body, s.example, ...(s.list || [])].join(' '))
    .join(' ')
    .trim()
    .split(/\s+/).length
  return (
    <article className="guiderow">
      <Link href={url}>
        <span className={'toolicon ' + item.art}>
          <Icon size={23} />
        </span>
        <div>
          <span className="micro">
            {item.category}{' '}
            <span>· {Math.max(1, Math.ceil(count / 200))} min read</span>
          </span>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
        </div>
        <ArrowUpRight size={20} />
      </Link>
      <Save id={url} title={item.title} />
    </article>
  )
}
export function PageIntro({ label, title, description }) {
  return (
    <div className="pageintro">
      <span className="eyebrow">
        <Sparkles size={15} />
        {label}
      </span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  )
}
export function Heading({ title, href, action }) {
  return (
    <div className="sectionhead">
      <h2>{title}</h2>
      <Link href={href} className="textlink">
        {action} <ArrowRight size={17} />
      </Link>
    </div>
  )
}
