'use client'

import { useEffect, useId, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  ChevronDown,
  CirclePlay,
  Eye,
  EyeOff,
  Layers,
  Mail,
  Search,
  ShoppingBag,
  Store,
  X,
} from 'lucide-react'
import {
  accountTypes,
  classifications,
  emailTypes,
  isSeller,
  requiresName,
  roles,
} from '../lib/roles.mjs'

function RolePicker({ ids, setIds, required }) {
  const id = useId(),
    field = useRef(null)
  const [open, show] = useState(false)
  const [query, search] = useState('')
  const [active, focus] = useState(0)
  const results = roles.filter((r) =>
    r.label.toLowerCase().includes(query.trim().toLowerCase()),
  )
  function toggle(key) {
    setIds(ids.includes(key) ? ids.filter((i) => i !== key) : [...ids, key])
    field.current.focus()
  }
  function close() {
    show(false)
    search('')
    focus(0)
  }
  function move(index) {
    if (!results.length) return
    const next = (index + results.length) % results.length
    focus(next)
    document
      .getElementById(id + '-' + next)
      ?.scrollIntoView({ block: 'nearest' })
  }
  return (
    <div
      className="rolePicker"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close()
      }}
    >
      <label htmlFor={id}>
        Professional roles {!required && <small>(optional)</small>}
      </label>
      <div className="roleInput">
        <Search size={17} />
        <input
          id={id}
          role="combobox"
          aria-autocomplete="list"
          autoComplete="off"
          aria-expanded={open}
          aria-controls={id + '-list'}
          aria-required={required}
          aria-describedby={id + '-hint'}
          aria-activedescendant={
            open && results.length ? id + '-' + active : undefined
          }
          placeholder="Search and select roles"
          value={query}
          ref={field}
          onFocus={() => show(true)}
          onClick={() => show(true)}
          onChange={(e) => {
            search(e.target.value)
            focus(0)
            show(true)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault()
              close()
            }
            if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
              e.preventDefault()
              show(true)
              move(active + (e.key === 'ArrowUp' ? -1 : 1))
            }
            if (e.key === 'Enter') {
              e.preventDefault()
              show(true)
              if (open && results[active]) toggle(results[active].id)
            }
            if (e.key === 'Backspace' && !query && ids.length)
              setIds(ids.slice(0, -1))
            if (e.key === 'Tab') close()
          }}
        />
        <button
          type="button"
          aria-label={open ? 'Close role list' : 'Show all roles'}
          tabIndex={-1}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            if (open) close()
            else {
              field.current.focus()
              show(true)
            }
          }}
        >
          <ChevronDown size={18} />
        </button>
      </div>
      <div
        className="roleOptions"
        id={id + '-list'}
        role="listbox"
        aria-label="Professional roles"
        aria-multiselectable="true"
        hidden={!open}
      >
        {results.map((r, i) => (
          <div
            role="option"
            key={r.id}
            id={id + '-' + i}
            aria-selected={ids.includes(r.id)}
            data-focus={i === active}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              focus(i)
              toggle(r.id)
            }}
          >
            <span>{ids.includes(r.id) && <Check size={14} />}</span>
            {r.label}
          </div>
        ))}
        {!results.length && <p>No matches. Try “Other” for a custom role.</p>}
      </div>
      <small id={id + '-hint'} aria-live="polite">
        {ids.length} selected. {required ? 'Choose at least one. ' : ''}Add or
        remove roles later in Account.
      </small>
      {!!ids.length && (
        <div className="roleTags">
          {roles
            .filter((r) => ids.includes(r.id))
            .map((r) => (
              <button
                type="button"
                key={r.id}
                aria-label={'Remove ' + r.label}
                onClick={() => setIds(ids.filter((n) => n !== r.id))}
              >
                {r.label}
                <X size={14} />
              </button>
            ))}
        </div>
      )}
    </div>
  )
}

function Secret({ repeat = false, signup = false }) {
  const [visible, set] = useState(false)
  const title = repeat ? 'Confirm password' : 'Password'
  return (
    <label>
      {title}
      <span className="secret">
        <input
          type={visible ? 'text' : 'password'}
          required
          name={repeat ? 'confirmPassword' : 'password'}
          minLength={12}
          maxLength={128}
          autoComplete={signup ? 'new-password' : 'current-password'}
          placeholder={
            repeat
              ? 'Repeat password'
              : signup
                ? '12+ characters'
                : 'Your password'
          }
        />
        <button
          type="button"
          aria-label={(visible ? 'Hide ' : 'Show ') + title.toLowerCase()}
          onClick={() => set(!visible)}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </span>
    </label>
  )
}

export function Identity({ user, run, busy, config }) {
  const p = user?.profile || {}
  const [account, choose] = useState(user?.accountType || 'buyer')
  const [emailType, setEmailType] = useState(user?.emailType || '')
  const [kind, setKind] = useState(p.classification || '')
  const [ids, setIds] = useState(user?.professionalRoleIds || [])
  const [error, fail] = useState('')
  const seller = isSeller(account)
  function save(e) {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    if (seller && !ids.length) {
      fail('Choose at least one professional role.')
      form.querySelector('[role=combobox]').focus()
      return
    }
    if (!user && data.password !== data.confirmPassword) {
      fail('Your passwords do not match. Enter them again.')
      form.elements.password.value = form.elements.confirmPassword.value = ''
      form.elements.password.focus()
      return
    }
    fail('')
    run({
      ...data,
      action: user ? 'identity' : 'signup',
      accountType: account,
      professionalRoleIds: ids,
      emailType: emailType || null,
      accepted: data.accepted === 'on',
      classification: kind,
    })
    if (!user)
      form.elements.password.value = form.elements.confirmPassword.value = ''
  }
  return (
    <form onSubmit={save} className="identity">
      <fieldset>
        <legend>Account type</legend>
        <div className="accountOptions">
          {Object.entries(accountTypes).map(([key, label], i) => {
            const Icon = [ShoppingBag, Store, Layers][i]
            if (user && isSeller(user.accountType) && key === 'buyer')
              return null
            return (
              <label key={key}>
                <input
                  type="radio"
                  name="accountType"
                  value={key}
                  checked={account === key}
                  onChange={() => choose(key)}
                />
                <span>
                  <Icon size={20} />
                  {label}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>
      <RolePicker ids={ids} setIds={setIds} required={seller} />
      {ids.includes(35) && (
        <label>
          Other professional role
          <input
            required
            name="otherRole"
            minLength={2}
            maxLength={60}
            defaultValue={user?.otherRole}
            placeholder="Your job title"
          />
        </label>
      )}
      <div className="idPair">
        <label>
          Display name
          <input
            name="displayName"
            autoComplete="name"
            minLength={2}
            maxLength={60}
            required
            defaultValue={user?.displayName}
            placeholder="Your name"
          />
        </label>
        <label>
          Username
          <input
            name="name"
            autoComplete="username"
            required
            disabled={!!user}
            defaultValue={user?.name}
            minLength={4}
            maxLength={24}
            pattern="[a-zA-Z][a-zA-Z0-9_]{3,23}"
            title="4–24 letters, numbers or underscores, starting with a letter"
            placeholder="studio_name"
          />
        </label>
      </div>
      <div className="idPair">
        <label>
          Email type (optional)
          <select
            value={emailType}
            onChange={(e) => setEmailType(e.target.value)}
          >
            <option value="">No preference</option>
            {Object.entries(emailTypes).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Email address {user && !user.email ? '(optional)' : ''}
          <input
            required={!user || !!user.email}
            type="email"
            name="email"
            autoComplete="email"
            maxLength={254}
            disabled={
              !!user?.emailVerifiedAt ||
              (!!user && !user.email && !user.verificationAvailable)
            }
            defaultValue={user?.email}
            placeholder={
              emailType === 'organization'
                ? 'developer@company.com'
                : emailType === 'personal'
                  ? 'ahmad@gmail.com'
                  : 'you@example.com'
            }
          />
        </label>
      </div>
      <small>
        Your email stays private. You can use either address type for any
        account.
      </small>
      <div className="idPair">
        <label>
          Profile type (optional)
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="">Choose a type</option>
            {classifications.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        {requiresName(kind) && (
          <label>
            Organization name
            <input
              name="organizationName"
              required
              minLength={2}
              maxLength={100}
              autoComplete="organization"
              defaultValue={p.organizationName}
            />
          </label>
        )}
      </div>
      <details
        className="optionalFields"
        onInvalidCapture={(e) => (e.currentTarget.open = true)}
      >
        <summary>
          Professional details (optional)
          <ChevronDown size={18} />
        </summary>
        <small>
          Seller profiles show your name, roles, bio, skills and links publicly.
          Country, experience and organization details stay private.
        </small>
        <div className="idPair">
          <label>
            Country
            <input
              name="country"
              autoComplete="country-name"
              defaultValue={p.country}
              maxLength={70}
            />
          </label>
          <label>
            Years of experience
            <input
              type="number"
              name="years"
              min={0}
              max={80}
              defaultValue={p.years}
            />
          </label>
        </div>
        <label>
          Professional bio
          <textarea rows="3" name="bio" defaultValue={p.bio} maxLength={400} />
        </label>
        <label>
          Skills and technologies
          <input
            name="skills"
            defaultValue={p.skills}
            maxLength={140}
            placeholder="React, Figma, Python"
          />
        </label>
        <label>
          Website or portfolio
          <input
            name="portfolioUrl"
            type="url"
            maxLength={250}
            defaultValue={p.portfolioUrl}
            placeholder="https://"
          />
        </label>
        <div className="idPair">
          {[
            ['github', 'GitHub'],
            ['linkedin', 'LinkedIn'],
          ].map(([key, label]) => (
            <label key={key}>
              {label}
              <input
                type="url"
                name={key}
                maxLength={250}
                placeholder={'https://' + key + '.com/'}
                defaultValue={p[key]}
              />
            </label>
          ))}
        </div>
      </details>
      {!user && (
        <>
          <div className="idPair">
            <Secret signup />
            <Secret repeat signup />
          </div>
          <small>
            Use 12–128 characters with uppercase and lowercase letters, a number
            and a symbol.
          </small>
          <label className="accept">
            <input type="checkbox" name="accepted" required />
            <span>
              I agree to the{' '}
              <a target="_blank" rel="noreferrer" href="/terms">
                Terms
              </a>{' '}
              and{' '}
              <a target="_blank" rel="noreferrer" href="/privacy">
                Privacy Policy
              </a>
              .
            </span>
          </label>
          {!config.verificationAvailable && (
            <p className="mailWarning">
              Email delivery is temporarily unavailable. You can set up your
              profile now. Orders, messages and selling will be available after
              verification.
            </p>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <button className="ucButton" disabled={busy || (!user && !config.ready)}>
        {busy ? 'Saving…' : user ? 'Save account details' : 'Create account'}
        <ArrowRight size={18} />
      </button>
    </form>
  )
}

export function Verification({ user, run, busy }) {
  if (!user.email)
    return (
      <p>
        {user.verificationAvailable
          ? 'Add your email, save your details and request a verification code.'
          : 'Existing account. You can continue using your username.'}
      </p>
    )
  if (user.emailVerifiedAt)
    return (
      <p className="verified">
        <Check size={18} /> Email verified
      </p>
    )
  return (
    <div className="verifyBox">
      <h3>
        <Mail size={20} /> Verify your email
      </h3>
      {user.verificationAvailable ? (
        <form
          className="identity"
          onSubmit={(e) => {
            e.preventDefault()
            run({
              action: 'verify-email',
              code: e.currentTarget.elements.code.value,
            })
          }}
        >
          <p>
            Use the code from your inbox at {user.email} within 10 minutes. If
            you changed your address, request a new code.
          </p>
          <label>
            Verification code
            <input
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6,10}"
              required
            />
          </label>
          <div className="ucButtons">
            <button className="ucButton" disabled={busy}>
              Verify email
            </button>
            <button
              type="button"
              className="textlink"
              disabled={busy}
              onClick={() => run({ action: 'resend-code' })}
            >
              Send a new code
            </button>
          </div>
        </form>
      ) : (
        <p>
          Email delivery is unavailable. Your profile is saved. Return here to
          verify before you place an order, send a message or sell.
        </p>
      )}
    </div>
  )
}

export function AccountForm({ config, run, busy, review, google }) {
  const [signup, choose] = useState(false)
  const [recovery, setRecovery] = useState('')
  const [recoveryEmail, setRecoveryEmail] = useState('')
  useEffect(() => {
    if (!review)
      choose(new URLSearchParams(location.search).get('mode') === 'signup')
  }, [review])
  return (
    <div className="accountLayout">
      <aside>
        <div className="ucKicker">
          <i />
          {review ? 'Review team' : 'Urbannexcart'}
        </div>
        <h2>
          {review
            ? 'Review listings'
            : signup
              ? 'Buy and sell with one account.'
              : 'Your marketplace workspace.'}
        </h2>
        <p>
          {review
            ? 'Check submissions and review buyer reports.'
            : 'Save your profile, track orders and share original digital products with buyers.'}
        </p>
        <img src="/waris/art/hero.webp" width="768" height="512" alt="" />
        <a
          className="ucLink"
          href={(review ? '/admin' : '/studio') + '?demo=1'}
        >
          <CirclePlay size={19} />
          Explore the {review ? 'admin' : 'seller'} demo
        </a>
      </aside>
      <div className="accountPanel">
        <h1>{recovery ? 'Recover your account' : signup ? 'Create account' : 'Sign in'}</h1>
        {!review && !recovery && (
          <p>
            {signup ? 'Already registered? ' : 'New to Urbannexcart? '}
            <button
              type="button"
              className="textlink"
              onClick={() => {
                history.replaceState(
                  null,
                  '',
                  signup ? '/studio' : '/studio?mode=signup',
                )
                choose(!signup)
              }}
            >
              {signup ? 'Sign in' : 'Create account'}
            </button>
          </p>
        )}
        {!config.ready && (
          <p role="alert">Account storage is temporarily unavailable.</p>
        )}
        {recovery ? (
          <form className="identity" key={recovery} onSubmit={async (event) => {
            event.preventDefault()
            const fields = Object.fromEntries(new FormData(event.currentTarget))
            setRecoveryEmail(fields.email)
            if (await run({ action: recovery, ...fields })) {
              setRecovery(recovery === 'forgot-password' ? 'reset-password' : '')
            }
          }}>
            <label>Email<input name="email" type="email" required maxLength={254}
              defaultValue={recoveryEmail} autoComplete="email" /></label>
            {recovery === 'reset-password' && <>
              <label>Recovery code<input name="code" required pattern="[0-9]{8}" inputMode="numeric" autoComplete="one-time-code" /></label>
              <label>New password<input name="password" type="password" required minLength={12} maxLength={128} autoComplete="new-password" /></label>
              <label>Confirm password<input name="confirmPassword" type="password" required minLength={12} maxLength={128} autoComplete="new-password" /></label>
            </>}
            <button className="ucButton" disabled={busy || !config.ready}>
              {recovery === 'forgot-password' ? 'Send recovery code' : 'Reset password'}
            </button>
            <button type="button" className="textlink" onClick={() => setRecovery('')}>Back to sign in</button>
          </form>
        ) : signup ? (
          <Identity run={run} busy={busy} config={config} />
        ) : (
          <form
            className="identity"
            onSubmit={(e) => {
              e.preventDefault()
              run({
                action: 'login',
                ...Object.fromEntries(new FormData(e.currentTarget)),
              })
              e.currentTarget.elements.password.value = ''
            }}
          >
            <label>
              Email or username
              <input
                required
                autoComplete="username"
                name="name"
                maxLength={254}
                placeholder="Email address or username"
              />
            </label>
            <Secret />
            <button className="ucButton" disabled={busy || !config.ready}>
              {busy ? 'Signing in…' : 'Sign in'}
              <ArrowRight size={17} />
            </button>
            <small>
              Existing accounts can still sign in with their original username.
            </small>
          </form>
        )}
        {!signup && !recovery && config.verificationAvailable && (
          <button type="button" className="textlink" onClick={() => setRecovery('forgot-password')}>Forgot your password?</button>
        )}
        {config.google && <div hidden={signup || Boolean(recovery)} ref={google} />}
      </div>
    </div>
  )
}
