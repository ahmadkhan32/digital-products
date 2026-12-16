# Waris Digital Hub — Software Requirements Specification (SRS v2.0)

## 1. Product Vision & Business Model

**Waris Digital Hub** is an AI-powered multi-vendor digital products marketplace and freelance workbench designed for creators, developers, UI designers, and AI automation engineers.

- **Operating Model (B2C & C2C):** Independent creators sign up, complete their seller storefront profile, and submit digital products with mandatory original cover photographs and real UI/design screenshots. Buyers browse verified listings, inspect interactive screenshot galleries, compare options, contact sellers directly, or post custom product requests.
- **Initial Transaction Policy:** Direct seller-to-buyer communication and off-platform deals during the pilot phase. Clear platform disclosures state that Waris Digital Hub does not process payments or provide escrow in this release.
- **Monetization Roadmap:** Google AdSense on original tutorials and free workbench tools, featured listing placements, creator subscriptions, paid AI credit packs, and integrated checkout in future phases.

## 2. Technology Stack & Architecture

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Frontend | Next.js 16 + React 19 | App Router pages, static guides, product galleries, lightbox, comparison, Seller Studio & Admin UI |
| Auth & Marketplace API | Node.js (`app/api/market/route.js`) | Sessions (`scrypt` + Google OAuth ID token verification), authorization, media gating, moderation, buyer requests, reports |
| PHP Backend API | PHP 8 (`api/workbench.php`) | 6 workbench tools, listing validation (`validate-product`), AI plan previews, service brief generation |
| Private & Media Storage | Vercel Blob (`access: private`) / `.waris-dev` | Deliverable archives (`pilot/*.bin`), moderated cover & UI screenshots (`pilot/media/*.bin`) |
| Deployment | Vercel (`vercel.json`) + GitHub | Frontend + Node.js serverless routes + `vercel-php@0.9.0` runtime |

## 3. Repository File Structure

```text
digital-products/
├── app/
│   ├── page.jsx                  # Homepage: hero, categories, featured products, AI plans, services, blog
│   ├── layout.jsx                # Root layout, metadataBase, SavedProvider, Header, Footer
│   ├── style.css                 # Core teal-and-white design tokens and layout styles
│   ├── market.css                # Marketplace gallery, lightbox, studio, storefronts, and request styles
│   ├── library/
│   │   ├── page.jsx              # Digital products catalog + Creator marketplace
│   │   └── [slug]/page.jsx       # Editorial free product detail pages
│   ├── marketplace/[id]/page.jsx # Public seller product page with screenshot gallery & direct enquiry
│   ├── sellers/[handle]/page.jsx # Public seller storefront & approved listings
│   ├── requests/page.jsx         # Buyer "Post a Product Request" board & seller proposals
│   ├── services/page.jsx         # 6 service categories + PHP quote brief builder
│   ├── ai-tools/page.jsx         # PKR AI tool plan previews
│   ├── agents/page.jsx           # Draft-only inbox triage & AI agent guides
│   ├── tools/
│   │   ├── page.jsx              # 6 free PHP workbench tools
│   │   └── [slug]/page.jsx
│   ├── blog/
│   │   ├── page.jsx              # 12 practical guides
│   │   └── [slug]/page.jsx
│   ├── studio/page.jsx           # Seller studio (signup/login, product + screenshot upload, enquiries, profile)
│   ├── admin/page.jsx            # Admin moderation queue (screenshot review, changes requested, reports)
│   ├── about/page.jsx            # About Waris Digital Hub
│   ├── contact/page.jsx          # Contact & copyright reporting channel
│   ├── privacy/page.jsx          # Privacy policy
│   ├── terms/page.jsx            # Marketplace Terms & Conditions
│   ├── search/page.jsx           # Client search across catalog, tools, services, and guides
│   ├── saved/page.jsx            # Local browser bookmarks
│   ├── sitemap.js                # Dynamic XML sitemap for all public routes
│   ├── robots.js                 # Robots directives
│   └── api/market/route.js       # Node.js marketplace API
├── api/
│   └── workbench.php             # PHP workbench & product validation service
├── components/
│   ├── Chrome.jsx                # Brand, Header navigation, Footer
│   ├── Cards.jsx                 # ResourceCard, ToolCard, GuideCard, PageIntro, Heading
│   ├── Offers.jsx                # CategoryStrip, OfferCards, Preview, Community marketplace grid & comparison
│   ├── ProductGallery.jsx        # Cover + UI screenshot switcher & keyboard-accessible lightbox
│   ├── MarketplaceDetail.jsx     # Public product detail page, seller card, direct inquiry & report form
│   ├── ProductRequests.jsx       # Buyer request board & seller proposal workflow
│   ├── SellerStorefront.jsx      # Public creator profile & product showcase
│   ├── Studio.jsx                # Auth, seller product + mandatory screenshot uploader, admin review & reports
│   ├── Shelf.jsx                 # Category filters
│   ├── Workbench.jsx             # PHP tool interactive runner
│   ├── SearchHub.jsx             # Global hub search
│   ├── Bookmarks.jsx             # Saved items view
│   └── Saves.jsx                 # Bookmark context provider
├── lib/
│   ├── catalog.js                # Categories, subcategories, licences, 8 editorial downloads, 6 tools
│   ├── market.js                 # 6 services, 3 AI plans, PKR formatting
│   ├── guides.js, automation.js, seller-guides.js # 12 worked editorial blog articles
│   ├── image-resize.js           # Client-side image optimization & demo UI capture generator
│   ├── meta.js                   # Canonical metadata & production origin
│   └── server/
│       ├── storage.js            # Conditional ETag manifest & private Blob/local file adapter
│       └── market-helpers.js     # PNG/JPG/WebP magic-byte validator, formatters & cleanup helpers
├── docs/
│   ├── SRS-v2.md                 # Marketplace 2.0 Software Requirements Specification
│   ├── requirements.md           # Pilot 1.1 specification & boundary notes
│   └── keywords.csv              # SEO keyword map (verified against sitemap.xml)
├── public/
│   ├── art/                      # Optimized WebP editorial illustrations
│   └── downloads/                # Free starter kits, templates, and prompts
├── tests/
│   ├── check.mjs                 # Public route, canonical, sitemap, download & PHP tool E2E check
│   └── market.mjs                # Auth, mandatory screenshot upload, media gating, moderation, requests & reports test
├── next.config.mjs
├── package.json
├── vercel.json
└── README.md
```

## 4. Functional Requirements (FR-01 to FR-20)

| ID | Module | Specification |
| --- | --- | --- |
| FR-01 | Authentication | Username/password (`scrypt` with random 16-byte salt) and verified Google Identity Services ID token login. |
| FR-02 | Role Access Control | Server-side `WARIS_ADMIN_ID` check separates standard sellers/buyers from platform administrators. Self-signup cannot elevate privileges. |
| FR-03 | Seller Storefront Profile | Creators configure headline, bio, skills, portfolio URL, and direct contact preferences for `/sellers/[handle]`. |
| FR-04 | Product & Mandatory UI Gallery Upload | Sellers submit title, category, subcategory, PKR price, licence, tech stack, problem solved, install notes, optional live demo URL, 1 original cover photo, 3–5 real UI/design screenshots, and 1 private deliverable file (`ZIP`/`MD`/`TXT`/`JSON`/`CSV`). |
| FR-05 | PHP Validation Gate | Node.js forwards listing fields to `api/workbench.php` (`validate-product`) before accepting blobs. |
| FR-06 | Media Magic-Byte Verification | Server validates real PNG, JPEG, and WebP file headers; SVG/HTML uploads are rejected to prevent stored XSS. |
| FR-07 | Private Storage & Media Gating | Deliverable archives remain permanently private (`?file=`). Cover & screenshot media (`?media=`) are gated to owner/admin while `Pending`/`Rejected`/`Changes requested` and become public only when `Approved`. |
| FR-08 | Admin Visual Moderation | Admin inspects cover + all UI screenshots, metadata, and private archive, then selects `Approved`, `Changes requested`, or `Rejected` with a mandatory review note. |
| FR-09 | Public Product Detail & Lightbox | `/marketplace/[id]` displays full UI screenshot gallery with click-to-zoom lightbox, keyboard navigation, specs, live demo link, and seller card. |
| FR-10 | Product Search & Comparison | Visitors filter listings by category, search keywords, and compare up to 3 listings side by side. |
| FR-11 | Direct B2C/C2C Buyer Inquiry | Signed-in buyers message sellers directly or request customization; sellers reply in Seller Studio. |
| FR-12 | Post a Product Request | Buyers publish custom software/automation briefs with PKR budget and timeline on `/requests`. |
| FR-13 | Seller Proposals | Signed-in creators submit priced quotes, delivery timelines, and linked approved products to open buyer requests. |
| FR-14 | Expanded Services & Quote Briefs | `/services` covers Website & Template Setup, Business & n8n Automation, AI Chatbot & Agent Setup, UI/UX Design, API Integration, and PHP/Software Customization with PHP brief generation. |
| FR-15 | Abuse & Copyright Reporting | Visitors and users report suspected piracy, misleading screenshots, or scams; Admins resolve or dismiss reports and reject violating listings. |
| FR-16 | Editorial Blog & AdSense Pages | 12 practical guides plus About, Contact, Privacy, Terms & Conditions, XML sitemap, and canonical metadata. |
| FR-17 | Free PHP Workbench Tools | 6 interactive tools (Prompt Builder, Agent Brief, Automation Planner, Savings Calculator, Inbox Simulator, API Cost Calculator). |
| FR-18 | AI Tool Previews | 3 PKR-priced AI plan previews with deterministic PHP template output. |
| FR-19 | Account Lifecycle & Cleanup | Sellers can withdraw listings (purging blobs, screenshots, and related enquiries) and delete non-admin accounts. |
| FR-20 | Future PostgreSQL & Paid Checkout Path | Schema roadmap covers `users`, `seller_profiles`, `listings`, `media`, `product_files`, `threads`, `buyer_requests`, `proposals`, `reports`, `orders`, and `credit_ledger`. |

## 5. Security & Production Scaling Roadmap

1. **CSRF & Origin Guard:** Mutating `POST /api/market` requests verify matching `Origin` and `X-Waris: 1` header.
2. **Untrusted File Safety:** Deliverable archives are served with `Content-Disposition: attachment` and `Content-Security-Policy: default-src 'none'; sandbox`. Uploaded files are never executed on the server; add isolated virus scanning before scaling beyond pilot volume.
3. **Database Migration:** Pilot 2.0 persists state via conditional ETag JSON manifest (`pilot/market-v1.json`) suitable for up to 250 accounts/products. Before commercial launch with integrated checkout, migrate state to PostgreSQL (`users`, `listings`, `media`, `buyer_requests`, `proposals`, `reports`, `orders`, `audit_events`) and add Redis-backed distributed rate limiting.
