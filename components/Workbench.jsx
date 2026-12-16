'use client'
import { useState } from 'react'
import { ArrowRight, Copy, FlaskConical } from 'lucide-react'
export default function Workbench({ tool }) {
  const [values, setValues] = useState({}),
    [result, setResult] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [copied, setCopied] = useState(false)
  function edit(next) {
    setValues(next)
    setResult('')
    setError('')
    setCopied(false)
  }
  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setResult('')
    setError('')
    setCopied(false)
    try {
      const response = await fetch('/api/workbench.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tool: tool.slug, fields: values }),
        signal: AbortSignal.timeout(30000),
      })
      if (!response.headers.get('content-type')?.includes('application/json'))
        throw new Error(
          'The workbench is temporarily unavailable. Please try again.',
        )
      const data = await response.json()
      if (!response.ok || typeof data.result !== 'string')
        throw new Error(data.error || 'The request could not be completed.')
      setResult(data.result)
    } catch (e) {
      setError(
        e.name === 'TimeoutError'
          ? 'The request timed out. Please try again.'
          : e.message || 'Please try again.',
      )
    } finally {
      setBusy(false)
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(result)
      setCopied(true)
    } catch {
      setError('Select the result text and copy it using your browser.')
    }
  }
  return (
    <div className="workbench">
      <form onSubmit={submit}>
        <button
          className="example"
          type="button"
          disabled={busy}
          onClick={() =>
            edit(Object.fromEntries(tool.fields.map((f) => [f.key, f.example])))
          }
        >
          <FlaskConical size={15} />
          Use worked example
        </button>
        <fieldset disabled={busy}>
          {tool.fields.map((f) => (
            <label key={f.key}>
              {f.label}
              {f.type === 'number' ? (
                <input
                  required
                  type="number"
                  min="0"
                  max={f.max}
                  step="any"
                  value={values[f.key] ?? ''}
                  placeholder={f.example}
                  onChange={(e) => edit({ ...values, [f.key]: e.target.value })}
                />
              ) : (
                <textarea
                  required
                  maxLength={1000}
                  rows={2}
                  value={values[f.key] ?? ''}
                  placeholder={f.example}
                  onChange={(e) => edit({ ...values, [f.key]: e.target.value })}
                />
              )}
            </label>
          ))}
          <button className="btn primary" type="submit">
            {busy ? 'Working…' : tool.action}
            <ArrowRight size={16} />
          </button>
        </fieldset>
      </form>
      <div className="result" aria-live="polite" aria-busy={busy}>
        <div className="resulthead">
          <h2>Your result</h2>
          {result && (
            <button type="button" onClick={copy}>
              <Copy size={15} />
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>
        {error && <p role="alert">{error}</p>}
        {result ? (
          <pre>{result}</pre>
        ) : (
          <p>
            {busy
              ? 'Preparing your result…'
              : 'Complete the form or try the worked example to see your output here.'}
          </p>
        )}
      </div>
    </div>
  )
}
