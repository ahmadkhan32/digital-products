'use client'

import { useState } from 'react'
import { Check, Copy, ArrowUpRight } from 'lucide-react'
import { SocialIcon, socialLinks } from '../../components/ContactLinks'

const lines = socialLinks.filter(({ type }) => type === 'whatsapp')
const topics = [
  ['Buying', 'Include the product name and what you need help with.'],
  ['Selling', 'Tell us about your listing or seller account.'],
  ['Technical help', 'Which page or tool did you try? What happened?'],
  ['Other', 'Tell us a little about your question.'],
]

export default function ContactForm() {
  const [topic, choose] = useState(0)
  const [line, select] = useState(0)
  const [note, write] = useState('')
  const [copyStatus, announce] = useState('')
  const contact = lines[line]
  const body = [
    'Hello Urbannexcart!',
    'Topic: ' + topics[topic][0],
    note.trim(),
  ].filter(Boolean).join('\n')
  const destination = contact.href + '?' + new URLSearchParams({ text: body })

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(contact.detail.replaceAll(' ', ''))
      announce('Copied ' + contact.detail)
    } catch {
      announce('Select and copy this number manually: ' + contact.detail)
    }
  }

  return (
    <section className="contactCard compose" aria-labelledby="compose-title">
      <h2 id="compose-title">Message our team</h2>
      <noscript>
        <style>{'.compose > :not(h2, noscript) { display: none; }'}</style>
        <p>Open WhatsApp directly with one of these numbers.</p>
        {lines.map(({ href, region, detail }) => (
          <a key={href} href={href}>{region} {detail}</a>
        ))}
      </noscript>
      <fieldset className="contactTopics">
        <legend>What’s your question about?</legend>
        <div>
          {topics.map(([label], i) => (
            <label key={label}>
              <input type="radio" name="topic" checked={topic === i} onChange={() => choose(i)} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="contactLines">
        <legend>Choose a WhatsApp number</legend>
        <div>
          {lines.map(({ region, code, detail }, i) => (
            <label key={code}>
              <input
                type="radio"
                name="support-number"
                checked={line === i}
                onChange={() => { select(i); announce('') }}
              />
              <span>
                <i className={'contactFlag flag' + code} aria-hidden="true" />
                <b>{region}<small>{detail}</small></b>
                <i className="contactChoice" aria-hidden="true" />
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="contactText">
        <label htmlFor="support-note">Your message <small>(optional)</small></label>
        <span aria-hidden="true">{note.length} / 500</span>
      </div>
      <textarea
        id="support-note"
        maxLength={500}
        rows={4}
        value={note}
        onChange={(event) => write(event.target.value)}
        placeholder={topics[topic][1]}
        aria-describedby="contact-explain"
      />
      <p id="contact-explain">You’ll review the message in WhatsApp before sending it.</p>
      <div className="contactButtons">
        <a
          className="contactSend"
          href={destination}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={'Continue to WhatsApp, ' + contact.region + ' (opens in a new tab)'}
        >
          <SocialIcon type="whatsapp" /> Continue to WhatsApp <ArrowUpRight size={17} />
        </a>
        <button type="button" onClick={copyNumber}>
          {copyStatus.startsWith('Copied') ? <Check size={17} /> : <Copy size={17} />}
          Copy number
        </button>
      </div>
      <p role="status" className="contactStatus">{copyStatus}</p>
    </section>
  )
}
