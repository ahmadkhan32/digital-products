'use client'
import { useEffect, useState, useRef, useId } from 'react'
import {
  ChevronDown,
  Check,
  Search,
  X,
  ArrowRight,
  ShoppingBag,
  Store,
  Layers3,
} from 'lucide-react'
import roles from '../wordpress/waris-hub/data/professions.json'

const types = {
  buyer: 'Buyer',
  seller: 'Seller / Creator',
  both: 'Buyer + Seller',
}
function RolePicker({ selected, change, required }) {
  const [q, query] = useState(''),
    [open, toggle] = useState(false)
  const list = useRef(),
    button = useRef(),
    input = useRef(),
    id = useId()
  const hits = Object.keys(roles).filter((k) =>
    roles[k].toLowerCase().includes(q.trim().toLowerCase()),
  )
  useEffect(() => {
    if (open) input.current.focus()
    else query('')
  }, [open])
  function pick(k) {
    change(
      selected.includes(k) ? selected.filter((x) => x !== k) : [...selected, k],
    )
  }
  function keys(e) {
    if (!open) return
    if (e.key === 'Escape') {
      e.preventDefault()
      toggle(false)
      button.current.focus()
      return
    }
    if (e.target === input.current && e.key === 'Enter') {
      e.preventDefault()
      if (hits[0]) pick(hits[0])
      return
    }
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault()
      const items = [input.current, ...list.current.querySelectorAll('button')]
      items[
        (items.indexOf(e.target) +
          (e.key === 'ArrowUp' ? -1 : 1) +
          items.length) %
          items.length
      ].focus()
    }
  }
  return (
    <div className="roleBox wide">
      <div className="fieldTitle" id={id + 'title'}>
        Professional roles {required ? '*' : '(optional)'}
      </div>
      <div
        onKeyDown={keys}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) toggle(false)
        }}
      >
        <button
          type="button"
          ref={button}
          aria-expanded={open}
          aria-controls={id}
          aria-labelledby={id + 'title ' + id + 'number'}
          className="roleButton"
          onClick={() => toggle(!open)}
        >
          <span id={id + 'number'}>
            {selected.length
              ? selected.length + ' selected'
              : 'Search 35 roles'}
          </span>
          <ChevronDown size={18} />
        </button>
        <div hidden={!open} id={id} className="rolePanel">
          <label className="roleSearch">
            <Search size={18} />
            <input
              ref={input}
              type="search"
              value={q}
              onChange={(e) => query(e.target.value)}
              placeholder="Try WordPress or React"
              aria-label="Find a professional role"
            />
          </label>
          <div ref={list} role="group" aria-label="Available roles">
            {hits.map((k) => (
              <button
                type="button"
                key={k}
                aria-pressed={selected.includes(k)}
                onClick={() => pick(k)}
              >
                <span>{roles[k]}</span>
                {selected.includes(k) && <Check size={17} />}
              </button>
            ))}
            {!hits.length && (
              <p>No matches. Try a different skill or choose Other.</p>
            )}
          </div>
          <button
            className="roleDone"
            type="button"
            onClick={() => {
              toggle(false)
              button.current.focus()
            }}
          >
            Done
          </button>
        </div>
      </div>
      <div className="roleTags" aria-live="polite">
        {selected.map((k) => (
          <button
            type="button"
            key={k}
            aria-label={'Remove ' + roles[k]}
            onClick={() => pick(k)}
          >
            {roles[k]}
            <X size={14} />
          </button>
        ))}
      </div>
      {selected.map((k) => (
        <input key={k} type="hidden" name="professionalRoleIds" value={k} />
      ))}
      {required && (
        <small>
          Choose one or more. Buyers can find you by these skills once your
          seller profile is approved.
        </small>
      )}
    </div>
  )
}
function Fields({ u, account }) {
  const p = u?.identity || {}
  const [entity, setEntity] = useState(p.entity || ''),
    [selected, change] = useState(u?.professionalRoleIds || [])
  const [kind, choose] = useState(p.emailType || '')
  return (
    <>
      <label>
        Display name *
        <input
          required
          name="displayName"
          autoComplete="name"
          minLength={2}
          maxLength={70}
          defaultValue={p.displayName}
        />
      </label>
      {!u ? (
        <label>
          Username *
          <input
            required
            name="name"
            autoComplete="username"
            minLength={4}
            maxLength={24}
            pattern="[a-zA-Z][a-zA-Z0-9_]{3,23}"
            placeholder="your_handle"
          />
          <small>4–24 characters. Start with a letter.</small>
        </label>
      ) : (
        <label>
          Username
          <input readOnly value={'@' + u.name} />
        </label>
      )}
      <label>
        Email type (optional)
        <select
          name="emailType"
          value={kind}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">No preference</option>
          <option value="personal">Personal email</option>
          <option value="organization">Organization / business email</option>
        </select>
      </label>
      <label>
        {kind === 'organization'
          ? 'Business email'
          : kind === 'personal'
            ? 'Personal email'
            : 'Email address'}{' '}
        *
        <input
          name="email"
          type="email"
          required
          readOnly={!!u}
          defaultValue={u?.email}
          autoComplete="email"
          placeholder={
            kind === 'organization' ? 'you@company.com' : 'you@example.com'
          }
          maxLength={254}
        />
        <small>
          {u
            ? 'Verified sign-in address'
            : 'Used for verification and recovery.'}
        </small>
      </label>
      <RolePicker
        selected={selected}
        change={change}
        required={account !== 'buyer'}
      />
      {selected.includes('35') && (
        <label className="wide">
          Other professional role *
          <input
            name="otherRole"
            required
            minLength={2}
            maxLength={70}
            defaultValue={p.otherRole}
          />
        </label>
      )}
      <label>
        Account classification (optional)
        <select
          name="entity"
          value={entity}
          onChange={(e) => setEntity(e.target.value)}
        >
          <option value="">Choose if applicable</option>
          {['Individual', 'Freelancer', 'Agency', 'Company'].map((v) => (
            <option key={v} value={v.toLowerCase()}>
              {v}
            </option>
          ))}
        </select>
      </label>
      {['agency', 'company'].includes(entity) && (
        <label>
          Organization name *
          <input
            name="organization"
            autoComplete="organization"
            required
            minLength={2}
            maxLength={100}
            defaultValue={p.organization}
          />
        </label>
      )}
      <details className="wide">
        <summary>More profile details (optional)</summary>
        <div className="idGrid">
          {['country', 'years', 'website', 'linkedin', 'github'].map((k, i) => (
            <label key={k}>
              {
                [
                  'Country',
                  'Years of experience',
                  'Website or portfolio',
                  'LinkedIn',
                  'GitHub',
                ][i]
              }
              <input
                type={i === 1 ? 'number' : i > 1 ? 'url' : 'text'}
                name={k}
                defaultValue={p[k]}
                min="0"
                max="99"
                maxLength={i > 1 ? 200 : 70}
                placeholder={i > 1 ? 'https://' : ''}
              />
            </label>
          ))}
        </div>
      </details>
    </>
  )
}
function unpack(form) {
  const data = new FormData(form)
  return {
    ...Object.fromEntries(data),
    professionalRoleIds: data.getAll('professionalRoleIds'),
  }
}
function Passwords({ create }) {
  return (
    <>
      <label className={create ? '' : 'wide'}>
        Password *
        <input
          type="password"
          name="password"
          minLength={12}
          maxLength={128}
          autoComplete={create ? 'new-password' : 'current-password'}
          required
        />
      </label>
      {create && (
        <>
          <label>
            Confirm password *
            <input
              type="password"
              name="confirmPassword"
              required
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
            />
          </label>
          <small className="wide">
            Use 12–128 characters with uppercase and lowercase letters, a number
            and a symbol.
          </small>
        </>
      )}
    </>
  )
}
export function ProfileEditor({ u, run, busy }) {
  const [request, apply] = useState(false)
  const applying = request && u.accountType === 'buyer'
  if (!u.identity) return null
  return (
    <form
      className="idForm"
      onSubmit={(e) => {
        e.preventDefault()
        run({
          ...unpack(e.currentTarget),
          action: applying ? 'apply-seller' : 'identity',
        })
      }}
    >
      <h3>{types[u.accountType]} profile</h3>
      <div className="idGrid">
        <Fields account={applying ? 'both' : u.accountType} u={u} />
        {u.accountType === 'buyer' && (
          <label className="idCheck wide">
            <input
              type="checkbox"
              checked={applying}
              onChange={(e) => apply(e.target.checked)}
            />{' '}
            Request seller access with this account
          </label>
        )}
        {applying && (
          <label className="idCheck wide">
            <input type="checkbox" name="sellerPolicy" value="yes" required />
            <span>
              I accept the{' '}
              <a href="/terms" target="_blank">
                seller rules
              </a>
              . I understand I need approval before publishing.
            </span>
          </label>
        )}
      </div>
      <button className="ucButton" disabled={busy}>
        {applying ? 'Submit for seller review' : 'Save account details'}
      </button>
    </form>
  )
}
export function People({ state, run, busy }) {
  return (
    <section className="people">
      <h2>Accounts & seller reviews</h2>
      {state.people?.map((p) => (
        <form
          key={p.id}
          className="idForm"
          onSubmit={(e) => {
            e.preventDefault()
            const fields = Object.fromEntries(new FormData(e.currentTarget))
            const action = e.nativeEvent.submitter.name
            if (confirm('Apply this change to @' + p.name + '?'))
              run({
                action,
                id: p.id,
                value: fields[action],
                reason: fields.reason,
              })
          }}
        >
          <h3>
            @{p.name} · {types[p.accountType]}
          </h3>
          <p>{p.roles.join(' · ')}</p>
          <label>
            Reason for this change
            <input name="reason" required minLength={3} maxLength={200} />
          </label>
          {[
            [
              'seller-decision',
              'Seller review',
              p.sellerStatus,
              ['pending', 'approved', 'rejected'],
            ],
            [
              'change-status',
              'Access',
              p.status,
              ['active', 'restricted', 'suspended', 'deactivated'],
            ],
            [
              'assign-staff',
              'Staff role',
              p.staffRole,
              ['', 'moderator', 'support', 'content'],
            ],
          ].map(([key, title, current, options]) =>
            key === 'seller-decision' && current === 'none' ? null : (
              <div key={key} className="idGrid">
                <label>
                  {title} · {current || 'none'}
                  <select name={key} defaultValue={current}>
                    {options.map((x) => (
                      <option key={x} value={x}>
                        {x || 'Remove staff role'}
                      </option>
                    ))}
                  </select>
                </label>
                <button className="ucButton soft" name={key}>
                  Update {title.toLowerCase()}
                </button>
              </div>
            ),
          )}
        </form>
      ))}
      <details>
        <summary>Recent audit events</summary>
        {state.history?.map((x, i) => (
          <p key={i}>
            {new Date(x.at).toLocaleString()} · {x.actor} · {x.action} ·{' '}
            {x.target} · {x.reason}
          </p>
        ))}
      </details>
    </section>
  )
}
export default function Auth({ config, run, busy, review }) {
  const [mode, setMode] = useState('login'),
    [account, setAccount] = useState('buyer'),
    [token, setToken] = useState('')
  const signup = mode === 'signup'
  useEffect(() => {
    function readLink() {
      const params = new URLSearchParams(location.search)
      const fragment = new URLSearchParams(location.hash.slice(1))
      if (fragment.has('verify') || fragment.has('reset')) {
        const action = fragment.has('verify') ? 'verify' : 'reset'
        setToken(fragment.get(action))
        setMode(action)
        history.replaceState(null, '', location.pathname)
      } else if (!review && params.has('signup')) {
        setMode('signup')
        if (params.get('signup') === 'seller') setAccount('seller')
      }
    }
    readLink()
    window.addEventListener('hashchange', readLink)
    return () => window.removeEventListener('hashchange', readLink)
  }, [review])
  const google = useRef(null)
  const handler = useRef(run)
  useEffect(() => {
    handler.current = run
  })
  useEffect(() => {
    if (!config.google || mode !== 'login') return
    function init() {
      if (!google.current || !window.google?.accounts) return
      window.google.accounts.id.initialize({
        client_id: config.google,
        callback: ({ credential }) =>
          handler.current({ action: 'google', credential }),
      })
      window.google.accounts.id.renderButton(google.current, {
        theme: 'outline',
        size: 'large',
        width: 270,
      })
    }
    if (window.google?.accounts) {
      init()
      return
    }
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.async = true
    s.onload = init
    document.head.append(s)
    return () => s.remove()
  }, [config.google, mode])

  const titles = {
    login: 'Sign in',
    signup: 'Create account',
    verify: 'Verify email',
    resend: 'Resend verification',
    forgot: 'Get reset link',
    reset: 'Reset password',
  }
  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const data = unpack(form)
    for (const field of form.querySelectorAll('input[type=password]'))
      field.value = ''
    const result = await run({ ...data, action: mode, token })
    if (result?.message) {
      setMode('login')
      setToken('')
      history.replaceState(null, '', location.pathname)
    }
  }
  return (
    <div className="accessLayout">
      <aside>
        <span className="ucLabel">
          {review ? 'Moderation' : 'UrbanNexCart'}
        </span>
        <h1>
          {review
            ? 'Review the marketplace.'
            : signup
              ? 'What will you create?'
              : 'Welcome back.'}
        </h1>
        <p>
          {review
            ? 'Use your authorized staff account.'
            : signup
              ? 'Save projects, share your work or do both with one account.'
              : 'Check requests, manage your projects and find your saved products.'}
        </p>
        <a
          className="ucLink"
          href={(review ? '/admin' : '/studio') + '?demo=1'}
        >
          Explore the {review ? 'admin' : 'seller'} demo{' '}
          <ArrowRight size={17} />
        </a>
        <img src="/art/onboarding.webp" alt="" width="764" height="508" />
      </aside>
      <form key={mode} className="idForm" onSubmit={submit}>
        <h2>{titles[mode]}</h2>
        {!review && (signup || mode === 'login') && (
          <p>
            {signup ? 'Already registered?' : 'New here?'}{' '}
            <button
              className="idLink"
              type="button"
              onClick={() => setMode(signup ? 'login' : 'signup')}
            >
              {signup ? 'Sign in' : 'Create account'}
            </button>
          </p>
        )}
        {!config.ready && (
          <p role="alert">
            Private storage is offline. Explore the demo above.
          </p>
        )}
        <div className="idGrid">
          {signup && (
            <>
              <fieldset className="wide">
                <legend>Account type *</legend>
                <div className="idTypes">
                  {Object.keys(types).map((k, i) => {
                    const Icon = [ShoppingBag, Store, Layers3][i]
                    return (
                      <label key={k} className={k === account ? 'chosen' : ''}>
                        <input
                          type="radio"
                          name="accountType"
                          value={k}
                          checked={k === account}
                          onChange={() => setAccount(k)}
                        />
                        <Icon size={20} />
                        {types[k]}
                      </label>
                    )
                  })}
                </div>
              </fieldset>
              <Fields account={account} />
            </>
          )}
          {mode === 'login' && (
            <label className="wide">
              Email or username
              <input
                autoComplete="username"
                name="name"
                required
                maxLength={254}
              />
            </label>
          )}
          {['resend', 'forgot'].includes(mode) ? (
            <label className="wide">
              Account email
              <input name="email" type="email" required autoComplete="email" />
            </label>
          ) : (
            <Passwords create={signup || mode === 'reset'} />
          )}
          {signup && (
            <>
              <label className="idCheck wide">
                <input type="checkbox" name="terms" value="yes" required />
                <span>
                  I accept the{' '}
                  <a href="/terms" target="_blank">
                    Terms
                  </a>{' '}
                  and{' '}
                  <a href="/privacy" target="_blank">
                    Privacy Policy
                  </a>
                  .
                </span>
              </label>
              {account !== 'buyer' && (
                <label className="idCheck wide">
                  <input
                    type="checkbox"
                    name="sellerPolicy"
                    value="yes"
                    required
                  />
                  <span>
                    I accept the{' '}
                    <a href="/terms" target="_blank">
                      seller rules
                    </a>{' '}
                    and will submit work I have the right to distribute.
                  </span>
                </label>
              )}
            </>
          )}
        </div>
        <button className="ucButton" disabled={busy || !config.ready}>
          {busy ? 'Please wait…' : titles[mode]} <ArrowRight size={18} />
        </button>
        {mode === 'login' ? (
          <>
            <div className="accountLinks">
              <button
                className="idLink"
                type="button"
                onClick={() => setMode('forgot')}
              >
                Forgot password?
              </button>
              <button
                className="idLink"
                type="button"
                onClick={() => setMode('resend')}
              >
                Resend verification
              </button>
            </div>
            <div ref={google} />
          </>
        ) : (
          !signup && (
            <button
              className="idLink"
              type="button"
              onClick={() => setMode('login')}
            >
              Back to sign in
            </button>
          )
        )}
      </form>
    </div>
  )
}
