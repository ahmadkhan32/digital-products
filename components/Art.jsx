import {
  Box,
  CodeXml,
  Sparkles,
  Check,
  Workflow,
  Mail,
  PenLine,
  Send,
  ArrowUpRight,
  Bot,
  ChartNoAxesCombined,
} from 'lucide-react'
export const icons = {
  stock: Box,
  folio: CodeXml,
  proposal: PenLine,
  inbox: Mail,
  workflow: Workflow,
  agent: Bot,
}
export function Mark() {
  return (
    <svg width="36" height="36" viewBox="0 0 38 38" aria-hidden="true">
      <path fill="#0d2738" d="M1 6h9l6 15-5 11zM15 6h8l4 9-5 11z" />
      <path fill="#009d86" d="M29 6h9L27 32h-9z" />
    </svg>
  )
}
export function Hero() {
  return (
    <svg className="art" viewBox="0 0 520 335" aria-hidden="true">
      <defs>
        <linearGradient id="sea" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#49dfbf" />
          <stop offset="1" stopColor="#007861" />
        </linearGradient>
        <linearGradient id="night" x2="0" y2="1">
          <stop stopColor="#26526a" />
          <stop offset="1" stopColor="#0d2339" />
        </linearGradient>
        <linearGradient id="ice" x2="0.6" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#ddfbf4" />
        </linearGradient>
        <filter id="shade" x="-50%" y="-50%" width="210%" height="250%">
          <feDropShadow
            dx="1"
            dy="14"
            stdDeviation="11"
            floodColor="#064c47"
            floodOpacity=".17"
          />
        </filter>
        <path
          id="plate"
          d="M-143 -7 L-13 -74 Q0 -81 13 -74 L143 -7 Q157 0 143 7 L13 74 Q0 81 -13 74 L-143 7 Q-157 0 -143 -7Z"
        />
      </defs>
      <g fill="none" stroke="#83c9bc" strokeWidth="1.5" strokeDasharray="5 5">
        <path d="M39 174v38l162 83h120l156-82v-68L282 43H147L39 106v68Z" />
        <path d="M77 133l379 120m-389-9L433 95" />
      </g>
      {[
        [38, 170],
        [478, 198],
        [380, 265],
        [193, 43],
        [145, 267],
      ].map(([x, y]) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r="4.5"
          fill="#14b29c"
          stroke="white"
          strokeWidth="2"
        />
      ))}
      {[
        ['#0d2a40', 'url(#night)', 218],
        ['#007968', 'url(#sea)', 174],
        ['#afdacf', 'url(#ice)', 127],
      ].map(([edge, face, y]) => (
        <g key={y} transform={'translate(255 ' + y + ')'} filter="url(#shade)">
          <use href="#plate" y="14" fill={edge} />
          <path d="M-150 0v14L0 80l150-66V0Z" fill={edge} />
          <use
            href="#plate"
            fill={face}
            stroke={y === 127 ? 'white' : '#ffffff66'}
            strokeWidth="2"
          />
          <path
            d="M-120 20l25 13"
            stroke="#ffffffaa"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      ))}
      <g transform="matrix(1 .51 -1 .51 256 124)">
        <rect x="-48" y="-48" width="96" height="96" rx="21" fill="#008f7b" />
        <Sparkles color="white" x="-30" y="-30" width="60" height="60" />
      </g>
      {[
        [46, 63, CodeXml, '#006c5d', -10],
        [359, 34, ChartNoAxesCombined, '#7050cb', 9],
        [387, 178, Workflow, '#0b8776', 11],
        [73, 211, Box, '#cf671e', -9],
      ].map(([x, y, Icon, c, a]) => (
        <g
          key={x}
          transform={'translate(' + x + ' ' + y + ') rotate(' + a + ' 33 33)'}
          filter="url(#shade)"
        >
          <rect x="0" y="4" width="67" height="67" rx="17" fill="#baded8" />
          <rect width="67" height="67" rx="17" fill="white" />
          <Icon
            x="15"
            y="15"
            width="37"
            height="37"
            color={c}
            strokeWidth="1.9"
          />
        </g>
      ))}
      {[
        [158, 68],
        [339, 23],
        [467, 126],
        [332, 290],
        [17, 219],
      ].map(([x, y]) => (
        <path
          key={x}
          transform={'translate(' + x + ' ' + y + ')'}
          d="M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9"
          fill="#159880"
        />
      ))}
    </svg>
  )
}
export function Cover({ p, pic }) {
  let Icon = icons[p.id] || Box
  return (
    <div className={'cover ' + p.id}>
      {p.shots ? (
        <img src={pic(p, 0)} alt={p.alt[0]} />
      ) : p.id === 'agent' || p.id === 'workflow' ? (
        <div className="flow">
          {[Mail, Icon, Check].map((I, i) => (
            <i key={i}>
              <I />
            </i>
          ))}
        </div>
      ) : (
        <div className="draftPaper">
          <div className="row">
            <i>
              <Icon size={19} />
            </i>
            {p.id === 'proposal' ? 'Project proposal' : 'New reply'}
            <Sparkles size={17} />
          </div>
          <b />
          <b />
          <b />
          <div className="tooltag">
            <Sparkles size={15} /> Draft ready
          </div>
        </div>
      )}
    </div>
  )
}
