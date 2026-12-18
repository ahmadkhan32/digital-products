export const socialLinks = [
  {
    type: 'whatsapp',
    label: 'WhatsApp Ireland',
    region: 'Ireland',
    code: 'IE',
    detail: '+353 83 129 0494',
    href: 'https://wa.me/353831290494',
  },
  {
    type: 'whatsapp',
    label: 'WhatsApp Pakistan',
    region: 'Pakistan',
    code: 'PK',
    detail: '+92 347 083 8718',
    href: 'https://wa.me/923470838718',
  },
  {
    type: 'instagram',
    label: 'Instagram',
    detail: '@jtcolections3',
    href: 'https://www.instagram.com/jtcolections3/',
  },
  {
    type: 'facebook',
    label: 'Facebook',
    detail: 'Open Facebook',
    href: 'https://web.facebook.com/?_rdc=1&_rdr#',
  },
]

export function SocialIcon({ type }) {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {type === 'whatsapp' ? (
        <>
          <path fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinejoin="round" d="M3.85 16.8a9.4 9.4 0 1 1 3.45 3.35L2 21.6z" />
          <path d="M8.35 6.7c.33-.08.77-.09 1 .4l1.07 2.54c.11.3-.05.63-.39 1.02l-.58.69c.65 1.53 2 2.75 3.46 3.33.32.14.52.09.7-.15l.97-1.17c.2-.24.48-.3.86-.13l2.26 1.08c.35.16.38.44.32.84-.19 1.42-1.59 2.4-2.99 2.24-3.12-.35-7.82-4.02-8.26-7.45-.17-1.26.45-2.89 1.58-3.24Z" />
        </>
      ) : type === 'instagram' ? (
        <>
          <g fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.7" />
            <circle cx="12" cy="12" r="4.45" />
          </g>
          <circle cx="17.8" cy="6.3" r="1.25" />
        </>
      ) : (
        <path d="M22.5 12a10.5 10.5 0 1 0-12.2 10.37v-7.34H7.65V12h2.65V9.67c0-2.74 1.63-4.25 4.1-4.25 1.2 0 2.45.22 2.45.22v2.64h-1.39c-1.36 0-1.78.84-1.78 1.71V12h3l-.48 3.03h-2.52v7.34A10.5 10.5 0 0 0 22.5 12Z" />
      )}
    </svg>
  )
}

export function SocialIcons() {
  return (
    <nav className="ucSocial" aria-label="WhatsApp and social media">
      {socialLinks.map(({ type, label, detail, href, code }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={type}
          aria-label={label + ', ' + detail}
          title={label + ' · ' + detail}
        >
          <SocialIcon type={type} />
          {code && <b aria-hidden="true">{code}</b>}
        </a>
      ))}
    </nav>
  )
}
