'use client'
import {useState} from 'react'
const tasks={
 'freelance-ai-prompt-pack':['Project goal','Redesign a café menu',v=>'Draft a three-part proposal for “'+v+'”. Separate deliverables from assumptions. Finish with two questions about timing and approvals.'],
 'n8n-starter-kit':['Incoming lead email','hello@example.org',v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)?'Form received → Email valid → Add '+v+' to the review queue → Draft a welcome message.':'Form received → Incomplete email → Hold for manual review.'],
 'client-onboarding-kit':['Client name','Maple Studio',v=>v+' • Kickoff checklist\n1. Confirm scope and final approver.\n2. Request brand files and examples.\n3. Agree on a review date and delivery format.'],
 'meeting-to-action-prompts':['Meeting note','Sara will share the draft on Monday.',v=>'Turn “'+v+'” into a task with an owner, deadline and a next step. Mark anything unspecified as “needs confirmation”.'],
 'weekly-status-template':['What did you ship?','Completed the mobile checkout',v=>'This week • '+v+'\nNext week • Check customer feedback.\nDecision needed • Confirm the launch date.']
}
export default function Sample({item}){
  const [label,value,output]=tasks[item.slug]||[]
  const [text,set]=useState(value||'')
  const [hours,h]=useState(10),[rate,r]=useState(800),[expenses,x]=useState(500)
  return <section className="ucPay"><span className="ucLabel">Interactive demo</span><h3>{item.title}</h3>
  {output?<><label>{label}<input maxLength={140} value={text} onChange={e=>set(e.target.value)}/></label><p style={{whiteSpace:'pre-line'}}>{text.trim()?output(text.trim()):'Enter a sample value.'}</p></>:<>
    {[[hours,h,'Hours'],[rate,r,'Hourly rate in PKR'],[expenses,x,'Expenses in PKR']].map(([v,fn,name])=><label key={name}>{name}<input type="number" min="0" value={v} onChange={e=>fn(e.target.value===''?'':Math.max(0,Number(e.target.value)))}/></label>)}
    <strong>Estimated total · PKR {(hours*rate+Number(expenses)).toLocaleString('en-US')}</strong></>}
    <p>Uses sample rules in your browser. No data is sent.</p>
  </section>
}
