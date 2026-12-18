'use client'
import { isServiceEnquiry } from '../lib/services.mjs'
import { AccountForm, Identity, Verification } from './AccountForm'
import Link from 'next/link'
import { useEffect, useState, useRef } from 'react'
import {
  ArrowRight,
  Package,
  CloudUpload,
  Plus,
  Mail,
  Store,
  CheckCircle2,
  LogOut,
  X,
  ShieldCheck,
  ChevronRight,
  Image as ImageIcon,
  Flag,
  ExternalLink,
  Trash2,
} from 'lucide-react'
import { groups, market } from './Offers'
import { money } from '../lib/market'
import { categories, subcategories, licenses } from '../lib/catalog'
import { prepareImage, createDemoScreenshot } from '../lib/image-resize'

const sample = [
  {
    id: '1',
    category: 'Templates',
    subcategory: 'React & Next.js',
    title: 'Minimal Studio Portfolio',
    price: 799,
    license: 'Commercial (single project)',
    techStack: 'Next.js 16, React 19, CSS',
    problemSolved:
      'Gives design and AI freelancers a ready portfolio with intake and handover checklist.',
    installNotes: 'Node.js 20+, npm install && npm run dev.',
    liveDemoUrl: 'https://digital-products-website-teal.vercel.app',
    status: 'Pending',
    description:
      'One-page responsive portfolio with a project spotlight, editable colours and a handover checklist.',
    ext: 'zip',
    coverUrl: '/art/onboarding.webp',
    screenshots: [
      { id: 'd1', url: '/art/hero.webp', caption: 'Hero section' },
      { id: 'd2', url: '/art/automation.webp', caption: 'Workflow grid' },
      { id: 'd3', url: '/art/prompts.webp', caption: 'Mobile layout' },
    ],
  },
  {
    id: '2',
    category: 'AI & automation',
    subcategory: 'n8n Workflows',
    title: 'Client Intake Workflow',
    price: 1200,
    license: 'Commercial (single project)',
    techStack: 'n8n v1+, JSON',
    problemSolved:
      'Sorts incoming client leads and flags missing dates before a human reply.',
    installNotes:
      'Import JSON into n8n and test with the included mock payloads.',
    status: 'Approved',
    description:
      'A guided workflow that sorts new client enquiries and prepares a review list.',
    ext: 'json',
    coverUrl: '/art/automation.webp',
    screenshots: [
      { id: 'd4', url: '/art/inbox.webp', caption: 'Routing canvas' },
      { id: 'd5', url: '/art/hero.webp', caption: 'Review queue' },
      { id: 'd6', url: '/art/onboarding.webp', caption: 'Test output' },
    ],
  },
  {
    id: '3',
    category: 'Prompt packs',
    subcategory: 'Proposal & Sales Prompts',
    title: 'Product Copy Prompts',
    price: 499,
    license: 'Extended (multi-client)',
    techStack: 'Markdown, ChatGPT / Claude / Gemini',
    problemSolved:
      'Helps solo builders write clear feature descriptions and pricing FAQ sections fast.',
    installNotes: 'Open the Markdown file and paste the context block.',
    status: 'Pending',
    description:
      'Twelve structured prompts for small store owners writing their first product descriptions.',
    ext: 'md',
    coverUrl: '/art/prompts.webp',
    screenshots: [
      { id: 'd7', url: '/art/prompts.webp', caption: 'Prompt index' },
      { id: 'd8', url: '/art/inbox.webp', caption: 'Sample brief' },
      { id: 'd9', url: '/art/onboarding.webp', caption: 'QA checklist' },
    ],
  },
]

function Auth({ config, run, busy, review }) {
  const google = useRef(null)
  const handler = useRef(run)
  useEffect(() => {
    handler.current = run
  })
  useEffect(() => {
    if (!config.google) return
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
  }, [config.google])

  return (
    <AccountForm
      config={config}
      run={run}
      busy={busy}
      review={review}
      google={google}
    />
  )
}

const DRAFT_KEY = 'waris-product-draft-v2'

function ProductForm({ onSend, close, busy, demo, merchants }) {
  const [currency, chooseCurrency] = useState('USD')
  const [title, setTitle] = useState('')
  const [price, setPrice] = useState('499')
  const [category, setCategory] = useState('Templates')
  const [subcategory, setSubcategory] = useState(subcategories.Templates[0])
  const [license, setLicense] = useState(licenses[0])
  const [techStack, setTechStack] = useState('')
  const [version, setVersion] = useState('1.0.0')
  const [supportPeriod, setSupportPeriod] = useState(
    '14 days via Urbannexcart messages',
  )
  const [problemSolved, setProblemSolved] = useState('')
  const [installNotes, setInstallNotes] = useState('')
  const [liveDemoUrl, setLiveDemoUrl] = useState('')
  const [demoVideoUrl, setDemoVideoUrl] = useState('')
  const [description, setDescription] = useState('')
  const [fileName, setFileName] = useState('')
  const [deliverableFile, setDeliverableFile] = useState(null)
  const [coverItem, setCoverItem] = useState(null)
  const [shots, setShots] = useState([])
  const [imgBusy, setImgBusy] = useState(false)
  const [imgErr, setImgErr] = useState('')
  const [draftNote, setDraftNote] = useState('')

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null')
      if (saved && typeof saved === 'object' && saved.title) {
        setTitle(saved.title || '')
        setPrice(saved.price || '499')
        chooseCurrency(saved.currency === 'USD' ? 'USD' : 'PKR')
        if (categories.includes(saved.category)) setCategory(saved.category)
        setSubcategory(
          saved.subcategory || subcategories[saved.category]?.[0] || '',
        )
        setLicense(saved.license || licenses[0])
        setTechStack(saved.techStack || '')
        setVersion(saved.version || '1.0.0')
        setSupportPeriod(
          saved.supportPeriod || '14 days via Urbannexcart messages',
        )
        setProblemSolved(saved.problemSolved || '')
        setInstallNotes(saved.installNotes || '')
        setLiveDemoUrl(saved.liveDemoUrl || '')
        setDemoVideoUrl(saved.demoVideoUrl || '')
        setDescription(saved.description || '')
        setDraftNote(
          'Restored your saved text draft. Re-attach your cover, screenshots and source file before submitting.',
        )
      }
    } catch {}
  }, [])

  useEffect(() => {
    const subs = subcategories[category] || []
    if (!subs.includes(subcategory)) setSubcategory(subs[0] || '')
  }, [category, subcategory])

  useEffect(() => {
    try {
      if (title || description || problemSolved) {
        localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({
            title,
            price,
            currency,
            category,
            subcategory,
            license,
            techStack,
            version,
            supportPeriod,
            problemSolved,
            installNotes,
            liveDemoUrl,
            demoVideoUrl,
            description,
          }),
        )
      }
    } catch {}
  }, [
    title,
    price,
    currency,
    category,
    subcategory,
    license,
    techStack,
    version,
    supportPeriod,
    problemSolved,
    installNotes,
    liveDemoUrl,
    demoVideoUrl,
    description,
  ])

  function clearDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY)
    } catch {}
    setTitle('')
    setPrice('499')
    chooseCurrency('USD')
    setCategory('Templates')
    setSubcategory(subcategories.Templates[0])
    setLicense(licenses[0])
    setTechStack('')
    setVersion('1.0.0')
    setSupportPeriod('14 days via Urbannexcart messages')
    setProblemSolved('')
    setInstallNotes('')
    setLiveDemoUrl('')
    setDemoVideoUrl('')
    setDescription('')
    setDraftNote('')
  }

  useEffect(() => {
    return () => {
      if (coverItem?.preview) URL.revokeObjectURL(coverItem.preview)
      shots.forEach((s) => URL.revokeObjectURL(s.preview))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [, Icon, color] = groups.find((g) => g[0] === category)

  async function handleCover(e) {
    const raw = e.target.files?.[0]
    if (!raw) return
    setImgErr('')
    setImgBusy(true)
    try {
      const file = await prepareImage(raw)
      if (coverItem?.preview) URL.revokeObjectURL(coverItem.preview)
      setCoverItem({ file, preview: URL.createObjectURL(file) })
    } catch (err) {
      setImgErr(err.message)
    } finally {
      setImgBusy(false)
    }
  }

  async function handleScreenshots(e) {
    const picked = Array.from(e.target.files || [])
    e.target.value = ''
    if (!picked.length) return
    setImgErr('')
    setImgBusy(true)
    try {
      const next = [...shots]
      for (const raw of picked) {
        if (next.length >= 5) break
        const file = await prepareImage(raw)
        next.push({
          id: Math.random().toString(36).slice(2),
          file,
          preview: URL.createObjectURL(file),
          caption: `UI Screen ${next.length + 1}`,
        })
      }
      setShots(next)
    } catch (err) {
      setImgErr(err.message)
    } finally {
      setImgBusy(false)
    }
  }

  async function fillDemoMedia() {
    setImgErr('')
    setImgBusy(true)
    try {
      const c = await createDemoScreenshot('Cover Art', '#007e69')
      const s1 = await createDemoScreenshot('Dashboard View', '#1557bb')
      const s2 = await createDemoScreenshot('Mobile Responsive', '#6541b9')
      const s3 = await createDemoScreenshot('Settings & Export', '#b44916')
      if (coverItem?.preview) URL.revokeObjectURL(coverItem.preview)
      shots.forEach((x) => URL.revokeObjectURL(x.preview))
      setCoverItem({ file: c, preview: URL.createObjectURL(c) })
      setShots([
        {
          id: 's1',
          file: s1,
          preview: URL.createObjectURL(s1),
          caption: 'Dashboard UI',
        },
        {
          id: 's2',
          file: s2,
          preview: URL.createObjectURL(s2),
          caption: 'Mobile view',
        },
        {
          id: 's3',
          file: s3,
          preview: URL.createObjectURL(s3),
          caption: 'Settings panel',
        },
      ])
    } finally {
      setImgBusy(false)
    }
  }

  function removeShot(id) {
    setShots((prev) => {
      const victim = prev.find((x) => x.id === id)
      if (victim) URL.revokeObjectURL(victim.preview)
      return prev.filter((x) => x.id !== id)
    })
  }

  function submitForm(e) {
    e.preventDefault()
    setImgErr('')
    if (!demo && !coverItem) {
      setImgErr('Please add an original cover photograph or product artwork.')
      return
    }
    if (!demo && shots.length < 3) {
      setImgErr(
        `Please upload at least 3 UI & design screenshots (${shots.length}/3 added) so buyers can preview the product.`,
      )
      return
    }
    const fd = new FormData(e.target)
    fd.delete('cover')
    fd.delete('screenshots')
    fd.delete('captions')
    if (coverItem) fd.set('cover', coverItem.file, coverItem.file.name)
    shots.forEach((s) => {
      fd.append('screenshots', s.file, s.file.name)
      fd.append('captions', s.caption || 'UI screen')
    })
    if (deliverableFile) fd.set('file', deliverableFile, deliverableFile.name)
    if (demo) {
      fd.set('coverPreview', coverItem?.preview || '/art/onboarding.webp')
      fd.set(
        'shotPreviews',
        JSON.stringify(
          shots.length
            ? shots.map((s, i) => ({
                id: 'demo-' + i,
                url: s.preview,
                caption: s.caption,
              }))
            : sample[0].screenshots,
        ),
      )
    }
    try {
      localStorage.removeItem(DRAFT_KEY)
    } catch {}
    onSend(fd)
  }

  const completeness = [
    [
      'Product title & summary',
      title.trim().length >= 4 && problemSolved.trim().length >= 10,
    ],
    ['Original cover photograph', !!coverItem],
    ['3–5 real UI screenshots', shots.length >= 3],
    ['Detailed description (24+ chars)', description.trim().length >= 24],
    [
      'Tech stack & installation notes',
      !!techStack.trim() && !!installNotes.trim(),
    ],
    ['Deliverable archive / file', !!deliverableFile || demo],
    ['Live demo URL', !!liveDemoUrl.trim()],
  ]
  const score = Math.round(
    (completeness.filter(([, ok]) => ok).length / completeness.length) * 100,
  )

  return (
    <div className="uploadgrid">
      <form className="marketform authpanel" onSubmit={submitForm}>
        <div className="offerhead">
          <h2>New product listing</h2>
          <div className="studioactions">
            {draftNote && (
              <button type="button" className="textlink" onClick={clearDraft}>
                Clear draft
              </button>
            )}
            <button type="button" aria-label="Cancel upload" onClick={close}>
              <X />
            </button>
          </div>
        </div>
        {draftNote && <div className="demonote">{draftNote}</div>}
        <label>
          Product title
          <input
            required
            name="title"
            minLength={4}
            maxLength={80}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Freelance Studio Dashboard (Next.js + PHP)"
          />
        </label>
        <div className="pair">
          <label>
            Category
            <select
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Subcategory
            <select
              name="subcategory"
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
            >
              {(subcategories[category] || []).map((sub) => (
                <option key={sub}>{sub}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="pair">
          <label>
            Currency
            <select
              name="currency"
              value={currency}
              onChange={(e) => chooseCurrency(e.target.value)}
              aria-label="Listing currency"
            >
              <option value="USD">USD · US dollar</option>
              <option value="PKR">PKR · Pakistani rupee</option>
            </select>
          </label>
          <label>
            Price in {currency}
            <input
              name="price"
              type="number"
              min="1"
              max="500000"
              step="1"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </label>
          <label>
            Licence
            <select
              name="license"
              value={license}
              onChange={(e) => setLicense(e.target.value)}
            >
              {licenses.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="pair">
          <label>
            Tech stack / compatibility
            <input
              name="techStack"
              maxLength={120}
              value={techStack}
              onChange={(e) => setTechStack(e.target.value)}
              placeholder="React 19, Next.js, PHP 8.2, n8n"
            />
          </label>
          <label>
            Version
            <input
              name="version"
              maxLength={24}
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              placeholder="1.0.0"
            />
          </label>
        </div>
        <div className="pair">
          <label>
            Public demo URL *
            <input
              name="liveDemoUrl"
              required={!demo}
              type="url"
              maxLength={200}
              value={liveDemoUrl}
              onChange={(e) => setLiveDemoUrl(e.target.value)}
              placeholder="https://demo.example.com"
            />
          </label>
          <label>
            Demo video URL (optional)
            <input
              name="demoVideoUrl"
              type="url"
              maxLength={200}
              value={demoVideoUrl}
              onChange={(e) => setDemoVideoUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
            />
          </label>
        </div>
        <label>
          Support period &amp; update policy
          <input
            name="supportPeriod"
            maxLength={80}
            value={supportPeriod}
            onChange={(e) => setSupportPeriod(e.target.value)}
            placeholder="14 days via Urbannexcart messages + bug-fix updates"
          />
        </label>
        <label>
          Problem solved
          <input
            name="problemSolved"
            required
            minLength={10}
            maxLength={300}
            value={problemSolved}
            onChange={(e) => setProblemSolved(e.target.value)}
            placeholder="Helps freelancers turn client inquiries into structured quotes in 2 minutes."
          />
        </label>
        <label>
          Description &amp; included files
          <textarea
            required
            name="description"
            minLength={24}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain features, pages/modules included, responsive views, and update/support policy."
          />
        </label>
        <label>
          Installation requirements &amp; support policy
          <input
            name="installNotes"
            maxLength={400}
            value={installNotes}
            onChange={(e) => setInstallNotes(e.target.value)}
            placeholder="PHP 8.2+, Node 22 or static HTML. 14-day bug-fix support via messages."
          />
        </label>

        <div className="mediauploadblock">
          <div className="mediahead">
            <strong>1. Original Cover Photograph / Artwork *</strong>
            {demo && (
              <button
                type="button"
                className="textlink"
                onClick={fillDemoMedia}
                disabled={imgBusy}
              >
                Generate sample UI captures
              </button>
            )}
          </div>
          <label className="drop">
            <ImageIcon />
            {coverItem
              ? `Cover ready: ${coverItem.file.name} (${Math.round(coverItem.file.size / 1024)} KB)`
              : 'Choose original cover image (PNG, JPG or WebP)'}
            <small>
              Required · High-resolution cover photo or product UI hero banner
              (auto-optimized).
            </small>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleCover}
              disabled={imgBusy}
            />
          </label>
        </div>

        <div className="mediauploadblock">
          <div className="mediahead">
            <strong>
              2. UI &amp; Design Screenshots ({shots.length}/5 · min 3 required)
              *
            </strong>
          </div>
          <label className="drop">
            <ImageIcon />
            Add UI &amp; Design screenshots (Desktop, Mobile, Dashboard,
            Settings)
            <small>
              Upload 3 to 5 real product UI screenshots so visitors can inspect
              your design before contacting you.
            </small>
            <input
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              onChange={handleScreenshots}
              disabled={imgBusy || shots.length >= 5}
            />
          </label>
          {shots.length > 0 && (
            <div className="shotgrid">
              {shots.map((s, idx) => (
                <div className="shotthumb" key={s.id}>
                  <img src={s.preview} alt={s.caption} />
                  <input
                    type="text"
                    maxLength={80}
                    value={s.caption}
                    aria-label={`Caption for screenshot ${idx + 1}`}
                    onChange={(e) => {
                      const val = e.target.value
                      setShots((prev) =>
                        prev.map((x) =>
                          x.id === s.id ? { ...x, caption: val } : x,
                        ),
                      )
                    }}
                  />
                  <button
                    type="button"
                    aria-label="Remove screenshot"
                    onClick={() => removeShot(s.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {!demo && (
          <fieldset className="ucPay">
            <legend>Receive payments directly</legend>
            <p>
              Choose one or more methods at the exact listing price. Any payment
              links go directly to your merchant account. Only the review team
              and customers ordering this product can see payment details. Never
              enter passwords, secret keys or card numbers.
            </p>
            <label>
              Bank name
              <input name="bank" maxLength={80} />
            </label>
            <label>
              Account title
              <input name="holder" maxLength={100} />
            </label>
            <label>
              Account number or IBAN
              <input name="account" maxLength={42} />
            </label>
            <label>
              Stripe Payment Link for the base price
              <input
                type="url"
                name="gateway"
                placeholder="https://buy.stripe.com/…"
              />
            </label>
            <label>
              Optional ZIP + one setup session · total {currency}
              <input
                name="plus"
                type="number"
                min={Number(price) + 1}
                max="500000"
                placeholder="Bank transfer only"
              />
            </label>
            {currency === 'USD' && (
              <>
                {merchants?.stripe && (
                  <label className="ucChoice">
                    <input type="checkbox" name="stripe" /> Stripe Checkout ·
                    automatic {merchants.sandbox ? '(test)' : ''}
                  </label>
                )}
                {merchants?.paypal && (
                  <label className="ucChoice">
                    <input type="checkbox" name="paypal" /> PayPal Checkout ·
                    automatic {merchants.sandbox ? '(test)' : ''}
                  </label>
                )}
                <label>
                  PayPal payment link for this price
                  <input
                    type="url"
                    name="paypalLink"
                    placeholder="https://www.paypal.com/ncp/payment/…"
                  />
                </label>
              </>
            )}
            <p>
              Payment links and bank transfers require a receipt and your
              confirmation. Only connected checkout supports automatic
              verification.
            </p>
            <label>
              Product WhatsApp (optional)
              <input
                name="productWhatsapp"
                type="tel"
                autoComplete="off"
                placeholder="+1 202 555 0100"
              />
            </label>
            <label className="ucChoice">
              <input type="checkbox" name="publishContact" /> Publish this
              number on this product after verification.
            </label>
            <p>Leave this blank to use your verified profile number.</p>
          </fieldset>
        )}
        <label className="drop">
          <CloudUpload />
          {fileName || '3. Choose private source / deliverable file *'}
          <small>
            ZIP · 2 MB maximum. Buyers get access after you confirm payment.
          </small>
          <input
            required={!demo}
            type="file"
            accept=".zip"
            name="file"
            onChange={(e) => {
              const f = e.target.files?.[0] || null
              setDeliverableFile(f)
              setFileName(f?.name || '')
            }}
          />
        </label>

        {imgErr && (
          <div className="alert" role="alert">
            {imgErr}
          </div>
        )}

        <label className="rights">
          <input type="checkbox" name="rights" required />I own the rights to
          this product and confirm the cover photograph and UI screenshots are
          original captures of my work with no credentials or malware.
        </label>
        <button className="btn primary" disabled={busy || imgBusy}>
          {demo ? 'Preview submission' : 'Submit for review'}
          <ArrowRight size={16} />
        </button>
      </form>

      <div className="sidecard">
        <span className="micro">PUBLIC CARD PREVIEW</span>
        {coverItem ? (
          <img
            src={coverItem.preview}
            alt="Cover preview"
            className="previewcover"
          />
        ) : (
          <div className={'previewtile ' + color}>
            <Icon size={58} />
          </div>
        )}
        <div className="tagrow">
          <span className="tag">{category}</span>
          {subcategory && <span className="tag neutral">{subcategory}</span>}
        </div>
        <h3>{title || 'Your product title'}</h3>
        <strong>{money(price, currency)}</strong>
        {problemSolved && <p>{problemSolved}</p>}
        <p>
          {techStack ? `Stack: ${techStack} · ` : ''}
          {license} · {shots.length} UI screenshot
          {shots.length === 1 ? '' : 's'}
        </p>
        {shots.length > 0 && (
          <div className="miniStrip">
            {shots.map((s) => (
              <img key={s.id} src={s.preview} alt={s.caption} />
            ))}
          </div>
        )}
        <div className="completenessbox">
          <div className="offerhead">
            <span className="micro">LISTING COMPLETENESS</span>
            <strong>{score}%</strong>
          </div>
          <div className="compbar">
            <i style={{ width: `${score}%` }} />
          </div>
          <ul>
            {completeness.map(([label, ok]) => (
              <li key={label} className={ok ? 'ok' : ''}>
                {ok ? '✓' : '○'} {label}
              </li>
            ))}
          </ul>
        </div>
        <p>
          Only approved listing metadata and your product gallery appear
          publicly. Source files remain private.
        </p>
      </div>
    </div>
  )
}

export default function Studio({ review = false }) {
  const [state, setState] = useState(null)
  const [demo, setDemo] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('Products')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (new URLSearchParams(location.search).get('demo') === '1') {
      setDemo(true)
      setState({
        user: {
          name: 'demo_studio',
          admin: review,
          profile: {
            headline: 'Full-stack Next.js & n8n creator',
            skills: 'Next.js, PHP, n8n, UI Design',
            bio: 'Building ready-to-deploy digital tools and automation workflows.',
            portfolioUrl: 'https://digital-products-website-teal.vercel.app',
            contactNote: 'Reply via Urbannexcart messages within 12 hours',
          },
        },
        products: sample.map((p) => ({ ...p, mine: !review })),
        requests: [
          {
            id: 'sample',
            incoming: true,
            title: 'Template setup',
            senderName: 'ahmad_client',
            body: 'Can you adapt the portfolio layout for a small design studio?',
          },
        ],
        reports: review
          ? [
              {
                id: 'rep-1',
                productTitle: 'Minimal Studio Portfolio',
                productStatus: 'Pending',
                reason: 'Copyright verification check',
                details:
                  'Demo report row showing how admin verifies screenshots.',
                status: 'Open',
              },
            ]
          : [],
        stats: {
          users: 12,
          products: 3,
          openBuyerRequests: 2,
          openReports: 1,
        },
      })
      return
    }
    market()
      .then((value) => {
        setState(value)
        if (
          !review &&
          value.user &&
          (!value.user.canSell || location.hash === '#account')
        )
          setTab('Account')
      })
      .catch((e) => setError(e.message))
  }, [review])

  function change(value) {
    setTab(value)
    const section = { Products: 'listings', Account: 'account', New: '' }[value] ?? value.toLowerCase()
    history.replaceState(null, '', location.pathname + location.search + (section ? '#' + section : ''))
    setError('')
    setNotice('')
  }

  async function run(data) {
    if (busy) return
    setError('')
    setNotice('')
    setBusy(true)
    try {
      const upload = data instanceof FormData
      let result
      if (demo) {
        let { products, requests, reports, user } = state
        if (upload) {
          const obj = Object.fromEntries(data)
          products = [
            {
              ...obj,
              file: undefined,
              cover: undefined,
              screenshots: JSON.parse(obj.shotPreviews || '[]'),
              coverUrl: obj.coverPreview || '/art/onboarding.webp',
              id: String(Date.now()),
              status: 'Pending',
              mine: true,
              ext: 'zip',
            },
            ...products,
          ]
        }
        if (data.action === 'withdraw')
          products = products.filter((p) => p.id !== data.id)
        if (data.action === 'review')
          products = products.map((p) =>
            p.id === data.id
              ? { ...p, status: data.status, note: data.note }
              : p,
          )
        if (data.action === 'update')
          products = products.map((p) =>
            p.id === data.id
              ? {
                  ...p,
                  ...data,
                  status: 'Pending',
                  note: 'Resubmitted by seller for review.',
                }
              : p,
          )
        if (data.action === 'respond')
          requests = requests.map((r) =>
            r.id === data.id ? { ...r, answer: data.answer } : r,
          )
        if (data.action === 'profile') user = { ...user, profile: { ...data } }
        if (data.action === 'resolve-report')
          reports = reports.map((r) =>
            r.id === data.id ? { ...r, status: data.status } : r,
          )
        result = { ...state, user, products, requests, reports }
      } else result = await market(data)
      if (['forgot-password', 'reset-password'].includes(data.action)) {
        setNotice(data.action === 'forgot-password'
          ? 'If the email address is eligible, a recovery code has been sent.'
          : 'Password updated. Sign in with the new password.')
        return true
      }
      setState(result)
      if (
        ['signup', 'logout', 'login', 'google', 'delete-account'].includes(
          data.action,
        )
      ) {
        window.dispatchEvent(
          new CustomEvent('uc-session', { detail: result.user?.name || '' }),
        )
        history.replaceState(null, '', review ? '/admin' : '/studio')
      }
      if (
        !review &&
        (data.action === 'signup' ||
          (result.user && !result.user.canSell && data.action === 'login'))
      )
        setTab('Account')
      if (result.mailFailed)
        setError(
          'Account saved. Email delivery failed. Request a new code in a minute.',
        )
      else if (data.action === 'resend-code')
        setNotice('Check your email for a new verification code.')
      else if (data.action === 'verify-email')
        setNotice('Email verified. Your account is ready.')
      else if (data.action === 'identity') setNotice('Account details saved.')
      else if (upload) {
        change('Products')
        setNotice(
          demo
            ? 'Demo listing added to this page with UI screenshots.'
            : 'Submitted for admin review. Your cover & screenshots will go public once approved.',
        )
      } else if (
        [
          'review',
          'update',
          'respond',
          'withdraw',
          'close',
          'profile',
          'resolve-report',
        ].includes(data.action)
      )
        setNotice(demo ? 'Demo updated.' : 'Changes saved.')
      else if (!result.user) change('Products')
      window.scrollTo(0, 0)
    } catch (e) {
      setError(e.message)
      window.scrollTo(0, 0)
    } finally {
      setBusy(false)
    }
  }

  const u = state?.user
  const products = state?.products?.filter((product) => (review || product.mine) &&
    (tab !== 'Moderation' || ['Pending', 'Changes requested'].includes(product.status))) || []
  const requests = state?.requests?.filter((request) => {
    if (!review) return request.owner === u?.id || request.to === u?.id || demo
    if (request.to) return false
    return isServiceEnquiry(request) === (tab === 'Services')
  }) || []
  const reports = state?.reports || []
  const availableTabs = [
    ...(demo || review || u?.canSell ? ['Products'] : []),
    ...(review ? ['Moderation'] : []),
    'Requests',
    ...(review ? ['Users', 'Services', 'Reports'] : []),
    ...(demo ? [] : ['Account']),
  ]

  useEffect(() => {
    if (!u) return
    function syncTab() {
      const selected = {
        account: 'Account', listings: 'Products', requests: 'Requests',
        moderation: 'Moderation', users: 'Users', services: 'Services', reports: 'Reports',
      }[location.hash.slice(1)]
      if (selected === 'Account' && !demo) setTab(selected)
      if (selected === 'Requests') setTab(selected)
      if (selected === 'Products' && (review || u.canSell || demo)) setTab(selected)
      if (review && ['Moderation', 'Users', 'Services', 'Reports'].includes(selected)) setTab(selected)
    }
    syncTab()
    window.addEventListener('hashchange', syncTab)
    return () => window.removeEventListener('hashchange', syncTab)
  }, [u, review, demo])

  return (
    <div className="studiobg">
      <div className="frame studio">
        {error && (
          <div className="alert" role="alert">
            {error} <a href={review ? '/admin' : '/studio'}>Reload</a>
          </div>
        )}
        {notice && (
          <div role="status" className="notice">
            {notice}
          </div>
        )}
        {!state ? (
          <h1>Opening studio…</h1>
        ) : !u ? (
          <Auth config={state} run={run} busy={busy} review={review} />
        ) : review && !u.admin ? (
          <>
            <h1>Administrator access required</h1>
            <p>This account cannot review submissions.</p>
            <Link className="textlink" href="/studio">
              Return to Seller studio
            </Link>
          </>
        ) : (
          <>
            {demo && (
              <div className="demonote">
                Interactive demo · Sample data only. Changes disappear on
                refresh. <a href={review ? '/admin' : '/studio'}>Exit demo</a>
              </div>
            )}
            <div className="studiohead">
              <div>
                <span className="micro">
                  {review ? 'MODERATION' : 'MY WORKSPACE'} / @{u.name}
                </span>
                <h1>
                  {review
                    ? 'Admin dashboard'
                    : u.canSell || demo
                      ? 'Seller studio'
                      : 'My account'}
                </h1>
              </div>
              <div className="studioactions">
                {!review && (demo || u.canSell) && (
                  <button className="btn primary" onClick={() => change('New')}>
                    <Plus size={19} />
                    Add product
                  </button>
                )}
                <Link className="btn secondary" href="/requests">
                  Buyer requests
                </Link>
                {demo ? (
                  <a
                    className="btn secondary"
                    href={(review ? '/studio' : '/admin') + '?demo=1'}
                  >
                    {review ? 'Seller demo' : 'Admin demo'}
                    <ChevronRight size={16} />
                  </a>
                ) : (
                  <button
                    disabled={busy}
                    onClick={() => run({ action: 'logout' })}
                    className="textlink"
                  >
                    <LogOut size={16} />
                    Sign out
                  </button>
                )}
              </div>
            </div>
            {tab === 'New' ? (
              <ProductForm
                merchants={u.merchants}
                demo={demo}
                busy={busy}
                onSend={run}
                close={() => change('Products')}
              />
            ) : (
              <>
                {(demo || review || u.canSell) && (
                  <div className="stats">
                    {[
                      [Package, products.length, 'Total products', 'agent'],
                      [
                        ShieldCheck,
                        products.filter((p) => p.status === 'Pending').length,
                        'In review',
                        'automation',
                      ],
                      [
                        CheckCircle2,
                        products.filter((p) => p.status === 'Approved').length,
                        'Approved',
                        'kit',
                      ],
                      review
                        ? [
                            Flag,
                            reports.filter((r) => r.status === 'Open').length,
                            'Open reports',
                            'cost',
                          ]
                        : [Mail, requests.length, 'Requests', 'prompt'],
                    ].map(([Icon, num, label, color]) => (
                      <div key={label}>
                        <span className={'toolicon ' + color}>
                          <Icon size={22} />
                        </span>
                        <div>
                          <b>{num}</b>
                          <p>{label}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="tabs">
                  {availableTabs.map((t) => (
                    <button
                      key={t}
                      aria-pressed={tab === t}
                      onClick={() => change(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div className="listbox">
                  {(tab === 'Products' || tab === 'Moderation') && (
                    <>
                      {!products.length && (
                        <div className="empty">
                          <Package size={34} />
                          <h3>
                            {review
                              ? 'No submissions yet'
                              : 'List your first product'}
                          </h3>
                          <p>
                            {review
                              ? 'New seller submissions and their UI screenshots will appear here.'
                              : 'Choose Add product to upload a template, source ZIP or AI workflow with UI screenshots.'}
                          </p>
                        </div>
                      )}
                      {products.map((p) => {
                        const [, Icon, color] =
                          groups.find((g) => g[0] === p.category) || groups[0]
                        return (
                          <details key={p.id}>
                            <summary>
                              {p.coverUrl ? (
                                <img
                                  src={p.coverUrl}
                                  alt=""
                                  className="summarythumb"
                                />
                              ) : (
                                <span className={'toolicon ' + color}>
                                  <Icon size={22} />
                                </span>
                              )}
                              <div>
                                <h3>{p.title}</h3>
                                <p>
                                  {p.category}
                                  {p.subcategory
                                    ? ` · ${p.subcategory}`
                                    : ''} · {p.ext?.toUpperCase()} ·{' '}
                                  {(p.screenshots || []).length} screenshots
                                </p>
                              </div>
                              <strong>{money(p.price, p.currency)}</strong>
                              <span
                                className={
                                  'statuspill ' + p.status.replace(/\s+/g, '')
                                }
                              >
                                {p.status}
                              </span>
                              <ChevronRight size={18} />
                            </summary>
                            <div className="detailsbody">
                              {p.problemSolved && (
                                <p>
                                  <b>Problem solved:</b> {p.problemSolved}
                                </p>
                              )}
                              <p>{p.description}</p>
                              <div className="metachips">
                                {p.license && <span>{p.license}</span>}
                                {p.techStack && <span>{p.techStack}</span>}
                                {p.installNotes && (
                                  <span>{p.installNotes}</span>
                                )}
                                {p.liveDemoUrl && (
                                  <a
                                    href={p.liveDemoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer nofollow"
                                  >
                                    Live demo <ExternalLink size={13} />
                                  </a>
                                )}
                              </div>
                              {(p.coverUrl ||
                                (p.screenshots &&
                                  p.screenshots.length > 0)) && (
                                <div className="reviewgallery">
                                  {p.coverUrl && (
                                    <a
                                      href={p.coverUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      <img src={p.coverUrl} alt="Cover" />
                                      <small>Cover photo</small>
                                    </a>
                                  )}
                                  {(p.screenshots || []).map((s, idx) => (
                                    <a
                                      key={s.id || idx}
                                      href={s.url}
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      <img
                                        src={s.url}
                                        alt={s.caption || `Screen ${idx + 1}`}
                                      />
                                      <small>
                                        {s.caption || `UI Screen ${idx + 1}`}
                                      </small>
                                    </a>
                                  ))}
                                </div>
                              )}
                              {p.payments && (
                                <div className="ucBank">
                                  {p.payments.bank && (
                                    <>
                                      <span>Bank transfer</span>
                                      <strong>
                                        {p.payments.bank.bank} ·{' '}
                                        {p.payments.bank.holder} ·{' '}
                                        {p.payments.bank.account}
                                      </strong>
                                    </>
                                  )}
                                  {p.payments.paypalLink && (
                                    <>
                                      <span>PayPal</span>
                                      <a
                                        href={p.payments.paypalLink}
                                        target="_blank"
                                        rel="noreferrer"
                                      >
                                        Check link ↗
                                      </a>
                                    </>
                                  )}
                                  {p.stripeEnabled && (
                                    <>
                                      <span>Automatic</span>
                                      <strong>Stripe Checkout</strong>
                                    </>
                                  )}
                                  {p.paypalEnabled && (
                                    <>
                                      <span>Automatic</span>
                                      <strong>PayPal Checkout</strong>
                                    </>
                                  )}
                                  {p.payments.gateway && (
                                    <>
                                      <span>Checkout</span>
                                      <a
                                        target="_blank"
                                        rel="noreferrer"
                                        href={p.payments.gateway}
                                      >
                                        Check Stripe link ↗
                                      </a>
                                    </>
                                  )}
                                  {p.setupPrice > 0 && (
                                    <>
                                      <span>With setup</span>
                                      <strong>
                                        {money(p.setupPrice, p.currency)}
                                      </strong>
                                    </>
                                  )}
                                </div>
                              )}
                              {p.note && <p>Review note — {p.note}</p>}
                              {!demo && (
                                <>
                                  <p>
                                    Private deliverable · Inspect and scan
                                    submitted archives in an isolated setup.
                                  </p>
                                  <div className="studioactions">
                                    <a
                                      className="textlink"
                                      href={'/api/market?file=' + p.id}
                                      download
                                    >
                                      Download private file
                                    </a>
                                    {p.status === 'Approved' && (
                                      <Link
                                        className="textlink"
                                        href={'/marketplace/' + p.id}
                                      >
                                        View public listing →
                                      </Link>
                                    )}
                                  </div>
                                </>
                              )}
                              {review && !p.mine ? (
                                <form
                                  className="marketform"
                                  onSubmit={(e) => {
                                    e.preventDefault()
                                    run({
                                      action: 'review',
                                      id: p.id,
                                      verifiedNumber: e.target.elements
                                        .verifiedNumber?.checked
                                        ? p.reviewNumber
                                        : '',
                                      note: e.target.elements.note.value,
                                      status: e.nativeEvent.submitter.value,
                                    })
                                  }}
                                >
                                  <label>
                                    {p.reviewNumber && (
                                      <span>
                                        <input
                                          name="verifiedNumber"
                                          type="checkbox"
                                          style={{ width: 'auto' }}
                                        />{' '}
                                        I verified seller control of WhatsApp +
                                        {p.reviewNumber} for publication.
                                      </span>
                                    )}
                                    Verify payment destination, price and demo
                                    before approval. Review note to seller
                                    <input
                                      name="note"
                                      minLength="3"
                                      maxLength="300"
                                      required
                                      defaultValue={p.note || ''}
                                      placeholder="Confirm UI screenshots match the archive, or explain changes needed"
                                    />
                                  </label>
                                  <div className="studioactions">
                                    <button
                                      disabled={busy}
                                      className="btn primary"
                                      value="Approved"
                                    >
                                      Approve listing
                                    </button>
                                    <button
                                      disabled={busy}
                                      className="btn secondary"
                                      value="Changes requested"
                                    >
                                      Request changes
                                    </button>
                                    <button
                                      disabled={busy}
                                      className="danger"
                                      value="Rejected"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                </form>
                              ) : (
                                <>
                                  <details className="editbox">
                                    <summary className="textlink">
                                      Edit details &amp; resubmit for review
                                    </summary>
                                    <form
                                      className="marketform"
                                      onSubmit={(e) => {
                                        e.preventDefault()
                                        const fd = new FormData(e.target)
                                        run({
                                          action: 'update',
                                          id: p.id,
                                          title: fd.get('title'),
                                          price: Number(fd.get('price')),
                                          version: fd.get('version'),
                                          supportPeriod:
                                            fd.get('supportPeriod'),
                                          techStack: fd.get('techStack'),
                                          liveDemoUrl: fd.get('liveDemoUrl'),
                                          problemSolved:
                                            fd.get('problemSolved'),
                                          installNotes: fd.get('installNotes'),
                                          description: fd.get('description'),
                                        })
                                      }}
                                    >
                                      <div className="pair">
                                        <label>
                                          Title
                                          <input
                                            name="title"
                                            required
                                            minLength={4}
                                            maxLength={80}
                                            defaultValue={p.title}
                                          />
                                        </label>
                                        <label>
                                          Price ({p.currency})
                                          <input
                                            name="price"
                                            type="number"
                                            min="0"
                                            max="500000"
                                            required
                                            defaultValue={p.price}
                                          />
                                        </label>
                                      </div>
                                      <div className="pair">
                                        <label>
                                          Version
                                          <input
                                            name="version"
                                            maxLength={24}
                                            defaultValue={p.version || '1.0.0'}
                                          />
                                        </label>
                                        <label>
                                          Support period
                                          <input
                                            name="supportPeriod"
                                            maxLength={80}
                                            defaultValue={
                                              p.supportPeriod ||
                                              '14 days via Urbannexcart messages'
                                            }
                                          />
                                        </label>
                                      </div>
                                      <div className="pair">
                                        <label>
                                          Tech stack
                                          <input
                                            name="techStack"
                                            maxLength={120}
                                            defaultValue={p.techStack || ''}
                                          />
                                        </label>
                                        <label>
                                          Live demo URL
                                          <input
                                            name="liveDemoUrl"
                                            required={!demo}
                                            type="url"
                                            maxLength={200}
                                            defaultValue={p.liveDemoUrl || ''}
                                          />
                                        </label>
                                      </div>
                                      <label>
                                        Problem solved
                                        <input
                                          name="problemSolved"
                                          maxLength={300}
                                          defaultValue={p.problemSolved || ''}
                                        />
                                      </label>
                                      <label>
                                        Installation notes
                                        <input
                                          name="installNotes"
                                          maxLength={400}
                                          defaultValue={p.installNotes || ''}
                                        />
                                      </label>
                                      <label>
                                        Description
                                        <textarea
                                          name="description"
                                          required
                                          minLength={24}
                                          maxLength={1000}
                                          defaultValue={p.description}
                                        />
                                      </label>
                                      <button
                                        className="btn primary"
                                        disabled={busy}
                                      >
                                        Save &amp; resubmit for approval
                                      </button>
                                    </form>
                                  </details>
                                  <button
                                    className="danger"
                                    disabled={busy}
                                    onClick={() => {
                                      if (
                                        confirm(
                                          'Permanently remove this listing, screenshots, file and related questions?',
                                        )
                                      )
                                        run({ action: 'withdraw', id: p.id })
                                    }}
                                  >
                                    Withdraw product
                                  </button>
                                </>
                              )}
                            </div>
                          </details>
                        )
                      })}
                    </>
                  )}
                  {(tab === 'Requests' || tab === 'Services') && (
                    <>
                      {tab === 'Services' && (
                        <div className="detailsbody">
                          <h3>Services management</h3>
                          <p>Review project briefs for Urbannexcart?s development services and reply to the requester.</p>
                          <Link className="textlink" href="/services#service-plans">View service plans</Link>
                        </div>
                      )}
                      {!requests.length && (
                        <div className="empty">
                          <Mail />
                          <h3>No requests yet</h3>
                          <p>
                            Buyer product enquiries, service briefs and replies
                            appear here.
                          </p>
                        </div>
                      )}
                      {requests.map((r) => (
                        <div className="detailsbody" key={r.id}>
                          <h3>
                            {r.title}{' '}
                            {r.senderName && (
                              <small>from @{r.senderName}</small>
                            )}
                          </h3>
                          <p>{r.body}</p>
                          {r.answer && <p>Reply — {r.answer}</p>}
                          {r.incoming ? (
                            <form
                              className="marketform"
                              onSubmit={(e) => {
                                e.preventDefault()
                                run({
                                  action: 'respond',
                                  id: r.id,
                                  answer: e.target.elements.answer.value,
                                })
                              }}
                            >
                              <label>
                                Reply
                                <textarea
                                  name="answer"
                                  required
                                  minLength={3}
                                  maxLength={700}
                                  defaultValue={r.answer}
                                />
                              </label>
                              <button disabled={busy} className="btn primary">
                                Save reply
                              </button>
                            </form>
                          ) : (
                            <button
                              className="danger"
                              disabled={busy}
                              onClick={() => {
                                if (confirm('Remove request and reply?'))
                                  run({ action: 'close', id: r.id })
                              }}
                            >
                              Close and remove request
                            </button>
                          )}
                        </div>
                      ))}
                    </>
                  )}
                  {tab === 'Users' && review && (
                    <div className="detailsbody">
                      <h3>Users</h3>
                      {state.users?.length ? (
                        <ul className="ucAdminUsers">
                          {state.users.map((account) => (
                            <li key={account.id}>
                              <strong>{account.displayName}</strong> @{account.name}
                              {' ? '}{account.accountType === 'both' ? 'Buyer + Seller' : account.accountType === 'seller' ? 'Seller' : 'Buyer'}
                              {' ? '}{account.verified ? 'Email verified' : 'Email unverified'}
                            </li>
                          ))}
                        </ul>
                      ) : <p>No account records to display.</p>}
                    </div>
                  )}
                  {tab === 'Reports' && review && (
                    <>
                      {!reports.length && (
                        <div className="empty">
                          <Flag size={30} />
                          <h3>No reports submitted</h3>
                          <p>
                            Copyright claims or suspicious listing reports will
                            appear here.
                          </p>
                        </div>
                      )}
                      {reports.map((rep) => (
                        <div className="detailsbody" key={rep.id}>
                          <div className="offerhead">
                            <h3>
                              {rep.productTitle} — {rep.reason}
                            </h3>
                            <span
                              className={
                                'statuspill ' +
                                (rep.status === 'Open' ? 'Pending' : 'Approved')
                              }
                            >
                              {rep.status}
                            </span>
                          </div>
                          <p>{rep.details}</p>
                          {rep.resolutionNote && (
                            <p>Admin note — {rep.resolutionNote}</p>
                          )}
                          {rep.status === 'Open' && !demo && (
                            <form
                              className="marketform"
                              onSubmit={(e) => {
                                e.preventDefault()
                                const actionBtn = e.nativeEvent.submitter.value
                                run({
                                  action: 'resolve-report',
                                  id: rep.id,
                                  status:
                                    actionBtn === 'dismiss'
                                      ? 'Dismissed'
                                      : 'Resolved',
                                  rejectProduct: actionBtn === 'takedown',
                                  note: e.target.elements.note.value,
                                })
                              }}
                            >
                              <label>
                                Resolution note
                                <input
                                  name="note"
                                  required
                                  minLength={3}
                                  maxLength={300}
                                  placeholder="Record moderation decision"
                                />
                              </label>
                              <div className="studioactions">
                                <button
                                  className="danger"
                                  value="takedown"
                                  disabled={busy}
                                >
                                  Resolve &amp; reject listing
                                </button>
                                <button
                                  className="btn secondary"
                                  value="dismiss"
                                  disabled={busy}
                                >
                                  Dismiss report
                                </button>
                              </div>
                            </form>
                          )}
                        </div>
                      ))}
                    </>
                  )}
                  {tab === 'Account' && (
                    <div className="detailsbody">
                      <h3>{review ? 'Account settings' : 'Profile'} ? @{u.name}</h3>
                      <Verification user={u} busy={busy} run={run} />
                      <Identity
                        key={u.id + u.accountType + u.email}
                        user={u}
                        busy={busy}
                        run={run}
                      />
                      <p>Account ID · {u.id}</p>
                      <p>
                        Sign-in sessions last up to 12 hours. Each login
                        replaces the previous session.
                      </p>
                      {u.canSell && (
                        <>
                          <Link
                            className="textlink"
                            href={'/sellers/' + encodeURIComponent(u.name)}
                          >
                            View your public seller storefront →
                          </Link>
                          <form
                            className="marketform"
                            onSubmit={(e) => {
                              e.preventDefault()
                              run({
                                action: 'profile',
                                ...Object.fromEntries(new FormData(e.target)),
                              })
                            }}
                          >
                            <h3>Public seller profile</h3>
                            <label>
                              Business WhatsApp (optional)
                              <input
                                name="whatsapp"
                                inputMode="numeric"
                                pattern="[1-9][0-9]{7,14}"
                                defaultValue={u.profile?.whatsapp || ''}
                                placeholder="Country code and digits only"
                              />
                            </label>
                            <label>
                              <input
                                type="checkbox"
                                name="whatsappOptIn"
                                value="yes"
                                style={{ width: 'auto' }}
                                defaultChecked={
                                  u.profile?.whatsappOptIn === true ||
                                  u.profile?.whatsappOptIn === 'yes'
                                }
                              />{' '}
                              Share my number on approved listings after
                              verification.
                            </label>
                            <small>
                              Uncheck and save to remove public contact.
                              Verification is tied to the exact number.
                            </small>
                            <div className="pair">
                              <label>
                                Headline
                                <input
                                  name="headline"
                                  required
                                  minLength={2}
                                  maxLength={80}
                                  defaultValue={u.profile?.headline || ''}
                                  placeholder="Next.js & n8n Automation Creator"
                                />
                              </label>
                              <label>
                                Direct contact preference (optional)
                                <input
                                  name="contactNote"
                                  maxLength={160}
                                  defaultValue={u.profile?.contactNote || ''}
                                  placeholder="Urbannexcart Messages or WhatsApp +92..."
                                />
                              </label>
                            </div>
                            <button className="btn primary" disabled={busy}>
                              Save public profile
                            </button>
                          </form>
                        </>
                      )}
                      {u.admin ? (
                        <Link
                          className="textlink"
                          href={review ? '/studio' : '/admin'}
                        >
                          Open {review ? 'seller studio' : 'admin dashboard'} →
                        </Link>
                      ) : (
                        <button
                          className="danger"
                          disabled={busy}
                          onClick={() => {
                            if (
                              confirm(
                                'Permanently delete your account and requests?',
                              )
                            )
                              run({ action: 'delete-account' })
                          }}
                        >
                          Delete account
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
