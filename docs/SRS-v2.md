# Waris Digital Hub — Software Requirements Specification (SRS v2.0 / Marketplace 2.0 & 3.0 Unified)

## 1. Product Vision & Business Model

**Waris Digital Hub** is a multi-vendor digital products, software, AI tools, and automation marketplace paired with an interactive PHP workbench and original tutorials.

- **Operating Model (B2C & C2C Direct Pilot → Optional Integrated Checkout):** Independent creators sign up, complete their seller storefront profile, and submit digital products with mandatory original cover photographs, real UI/design screenshots, version/support metadata, and private deliverable files. Buyers explore products, try interactive browser demos ("Try Before You Buy"), compare up to 3 listings, message sellers directly, or post custom product requests.
- **Transaction & Disclosure Policy:** In the direct-contact pilot phase, buyers and sellers arrange payment and delivery directly after reviewing screenshots, live demos, and licenses; clear disclosures state that Waris Digital Hub does not process payments or provide escrow in this release.
- **Monetization Roadmap:** Google AdSense on original tutorials and free workbench tools, featured listing placements, creator subscriptions, paid AI credit packs, and future integrated checkout (Safepay / Easypaisa sandbox → production).

## 2. Five Product Categories & Services

| Category | Subcategories | Typical Price Range (PKR, illustrative) |
| --- | --- | --- |
| Templates | React & Next.js, HTML & CSS, Notion Templates, Landing Pages | PKR 499 – 4,999 |
| Software | PHP Scripts, CRM & ERP, POS & Invoicing, School & Inventory, WordPress Plugins, Utilities | PKR 999 – 14,999 |
| AI & automation | n8n Workflows, AI Agents & Chatbots, API Integrations, Business Automation | PKR 499 – 9,999 |
| Prompt packs | Proposal & Sales, Support & Triage, Coding & Build, Content & SEO | PKR 299 – 2,999 |
| UI/UX Design | Figma UI Kits, SaaS Dashboards, Mobile App UI, Landing Page Kits | PKR 799 – 6,999 |

**Dedicated Freelance Services (`/services`):** Website & Template Setup, Business & n8n Automation, AI Chatbot & Agent Setup, UI/UX Design & Figma Kit, API & Webhook Integration, PHP & Software Customization, and WordPress & Plugin Development.

## 3. Technology Stack & Architecture

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Frontend | Next.js 16 + React 19 | App Router SSR/SSG pages, Try-Before-You-Buy demos, product galleries, lightbox, comparison, Seller Studio & Admin UI |
| Auth & Marketplace Gateway | Node.js (`app/api/market/route.js`) | Sessions (`scrypt` + Google OAuth ID token verification), authorization, media gating, moderation, buyer requests, reports |
| PHP Backend API | PHP 8 (`api/workbench.php`) | 7 interactive workbench/recommender endpoints, listing validation (`validate-product`), AI plan previews, service briefs |
| Private & Media Storage | Vercel Blob (`access: private`) / `.waris-dev` | Deliverable archives (`pilot/*.bin`), moderated cover & UI screenshots (`pilot/media/*.bin`) |
| Target Scale DB (Phase 2+) | PostgreSQL + Redis + Object Storage + Laravel API | Durable relational schema, shared rate limiting, malware quarantine worker, Safepay/Easypaisa webhooks |

## 4. Repository File Structure

```text
digital-products/
├── app/
│   ├── page.jsx                  # Homepage: hero, 5 categories, featured products, AI plans, services, blog
│   ├── layout.jsx                # Root layout, metadataBase, SavedProvider, Header, Footer
│   ├── style.css                 # Core teal-and-white design tokens and layout styles
│   ├── market.css                # Gallery, lightbox, completeness bar, TryDemo, recommender, studio & request styles
│   ├── library/
│   │   ├── page.jsx              # Solution recommender, 5-category catalog + Creator marketplace filters/compare
│   │   └── [slug]/page.jsx       # Product detail page with Try-Before-You-Buy interactive lab & breadcrumbs
│   ├── marketplace/[id]/page.jsx # Approved seller listing page with screenshot gallery, specs, inquiry & report
│   ├── sellers/[handle]/page.jsx # Public creator storefront & approved listings
│   ├── requests/page.jsx         # Buyer "Post a Product Request" board & seller quote proposals
│   ├── services/page.jsx         # 7 service categories + PHP quote brief builder
│   ├── ai-tools/page.jsx         # PKR AI tool plan previews
│   ├── agents/page.jsx           # Draft-only inbox triage & AI agent guides
│   ├── tools/{page.jsx,[slug]/page.jsx} # 6 free PHP workbench tools
│   ├── blog/{page.jsx,[slug]/page.jsx}  # 12 worked guides with Article & BreadcrumbList JSON-LD
│   ├── studio/page.jsx           # Seller studio (signup/Google login, auto-saved draft, completeness, edit/resubmit)
│   ├── admin/page.jsx            # Admin moderation queue (screenshot inspection, Changes requested, reports)
│   ├── about/page.jsx            # About Waris Digital Hub
│   ├── contact/page.jsx          # Contact & copyright reporting channel
│   ├── privacy/page.jsx          # Privacy policy
│   ├── terms/page.jsx            # Marketplace Terms & Conditions
│   ├── search/page.jsx           # Client search across catalog, tools, services, and guides
│   ├── saved/page.jsx            # Local browser bookmarks
│   ├── sitemap.js                # Dynamic XML sitemap for public routes only
│   ├── robots.js                 # Robots directives
│   └── api/market/route.js       # Node.js marketplace API with ETag retry protection
├── api/
│   └── workbench.php             # PHP workbench, solution recommender & product validation service
├── components/
│   ├── Chrome.jsx                # Brand, 7-link Header navigation, Footer
│   ├── Cards.jsx                 # ResourceCard, ToolCard, GuideCard, PageIntro, Heading
│   ├── Offers.jsx                # CategoryStrip (5 categories), OfferCards, Preview, Community filters & compare
│   ├── TryDemo.jsx               # Try-Before-You-Buy ERP stock lab, Desktop/Mobile switcher, PHP triage sandbox
│   ├── ProductGallery.jsx        # Cover + UI screenshot switcher & keyboard-accessible lightbox
│   ├── MarketplaceDetail.jsx     # Public seller product page, seller card, direct inquiry, setup add-on & report
│   ├── ProductRequests.jsx       # Buyer request board & seller proposal workflow
│   ├── SellerStorefront.jsx      # Public creator profile & product showcase
│   ├── Studio.jsx                # Auth, draft restore, completeness meter, media upload, edit/resubmit & admin review
│   ├── Shelf.jsx                 # SolutionRecommender & category filter bar
│   ├── Workbench.jsx             # PHP tool interactive runner
│   ├── SearchHub.jsx             # Global hub search
│   ├── Bookmarks.jsx             # Saved items view
│   └── Saves.jsx                 # Bookmark context provider
├── lib/
│   ├── catalog.js                # 5 categories, subcategories, licences, 10 editorial/demo resources, 6 tools
│   ├── market.js                 # 7 services, 3 AI plans, PKR formatting
│   ├── guides.js, automation.js, seller-guides.js # 12 worked editorial blog articles
│   ├── image-resize.js           # Client-side image optimization & demo UI capture generator
│   ├── meta.js                   # Canonical metadata & production origin
│   └── server/
│       ├── storage.js            # Conditional ETag manifest & private Blob/local file adapter
│       └── market-helpers.js     # PNG/JPG/WebP magic-byte validator, formatters & cleanup helpers
├── docs/
│   ├── SRS-v2.md                 # Unified Marketplace 2.0 & 3.0 SRS
│   ├── openapi.yaml              # API contract for /api/market & /api/workbench.php
│   ├── requirements.md           # Pilot 1.1 specification & boundary notes
│   └── keywords.csv              # SEO keyword map (verified against sitemap.xml)
├── public/
│   ├── art/                      # Optimized WebP editorial illustrations
│   └── downloads/                # 10 verified starter kits, SQL/HTML starters, templates & prompts
├── tests/
│   ├── check.mjs                 # Public route, canonical, sitemap, 10 downloads, 7 services & PHP tool checks
│   └── market.mjs                # Auth, screenshot upload, media gating, update/resubmit, requests & report checks
├── next.config.mjs
├── package.json
├── vercel.json
└── README.md
```

## 5. Functional Requirements (FR-01 to FR-20)

| ID | Module | Specification |
| --- | --- | --- |
| FR-01 | Authentication | Username/password (`scrypt` with random 16-byte salt) and verified Google Identity Services ID token login. |
| FR-02 | Role Access Control | Server-side `WARIS_ADMIN_ID` check separates standard sellers/buyers from platform administrators. Self-signup cannot elevate privileges. |
| FR-03 | Seller Storefront Profile | Creators configure headline, bio, skills, portfolio URL, and direct contact preferences for `/sellers/[handle]`. |
| FR-04 | Product & Mandatory UI Gallery Upload | Sellers submit title, category (5), subcategory, PKR price, licence, version, support period, tech stack, problem solved, install notes, optional live demo & video URLs, 1 original cover photo, 3–5 real UI screenshots, and 1 private deliverable file (`ZIP`/`MD`/`TXT`/`JSON`/`CSV`), backed by auto-saved text drafts and a live Listing Completeness Indicator. |
| FR-05 | PHP Validation Gate | Node.js forwards listing fields to `api/workbench.php` (`validate-product`) before accepting blobs. |
| FR-06 | Media Magic-Byte Verification | Server validates real PNG, JPEG, and WebP headers; SVG/HTML uploads are rejected to prevent stored XSS. |
| FR-07 | Private Storage & Media Gating | Deliverable archives remain private (`?file=`). Cover & screenshot media (`?media=`) are gated to owner/admin while `Pending`/`Rejected`/`Changes requested` and become public only when `Approved`. |
| FR-08 | Admin Visual Moderation & Resubmit Loop | Admin inspects cover + all UI screenshots, metadata, and private archive, then selects `Approved`, `Changes requested`, or `Rejected` with a mandatory review note. Sellers can edit metadata and resubmit (`action: update`) back to `Pending`. |
| FR-09 | Try Before You Buy & Public Gallery | Editorial/starter products include interactive browser demos (`TryDemo.jsx` for ERP stock receive, Desktop/Mobile frame switch, and PHP triage), while seller products show `ProductGallery` + keyboard-accessible lightbox. |
| FR-10 | Search, Filtering, Recommender & Compare | Visitors filter by category, subcategory, PKR price band, search keywords, sort order, use the PHP Solution Recommender, and compare up to 3 listings side by side. |
| FR-11 | Direct B2C/C2C Buyer Inquiry | Signed-in buyers message sellers directly, request customization, or request optional setup (+PKR 1,500 guide); sellers reply in Seller Studio. |
| FR-12 | Post a Product Request | Buyers publish custom software/automation briefs with PKR budget and timeline on `/requests`. |
| FR-13 | Seller Proposals | Signed-in creators submit priced quotes, delivery timelines, and linked approved products to open buyer requests. |
| FR-14 | Expanded Services & Quote Briefs | `/services` covers 7 freelance services with PHP brief generation. |
| FR-15 | Abuse & Copyright Reporting | Visitors and users report suspected piracy, misleading screenshots, or scams; Admins resolve or dismiss reports and reject violating listings. |
| FR-16 | Editorial Blog, SEO & AdSense Pages | 12 practical guides with `Article` + `BreadcrumbList` JSON-LD, plus About, Contact, Privacy, Terms & Conditions, XML sitemap, and canonical metadata. No merchant-checkout schema on direct-contact listings. |
| FR-17 | Free PHP Workbench Tools | 6 interactive tools + solution recommender endpoint. |
| FR-18 | AI Tool Previews | 3 PKR-priced AI plan previews with deterministic PHP template output. |
| FR-19 | Account Lifecycle & Cleanup | Sellers can withdraw listings (purging blobs, screenshots, and related enquiries) and delete non-admin accounts. |
| FR-20 | Future PostgreSQL, Safepay/Easypaisa Checkout & Paid AI Credits | Relational schema (`users`, `seller_profiles`, `listings`, `listing_versions`, `media`, `product_files`, `threads`, `messages`, `buyer_requests`, `proposals`, `reports`, `orders`, `refunds`, `credit_ledger`) and webhook-verified Safepay/Easypaisa sandbox checkout path once merchant onboarding is complete. |

## 6. Performance, SEO & Payment Readiness Roadmap

- **Core Web Vitals Targets:** p75 LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1. Keep primary covers crisp and lazy-load interactive demos or secondary gallery thumbnails where practical.
- **Database Migration:** Pilot 2.0 persists state via conditional ETag JSON manifest (`pilot/market-v1.json`) with 4-attempt conflict retries. Migrate to PostgreSQL + Laravel/PHP API + Redis rate limiting before opening paid checkout or exceeding pilot volume.
- **Payment Integration (Disabled in MVP):** When ready for Pakistan online payments, integrate Safepay/Easypaisa hosted checkout with server-side order creation (`pending`), signed webhook verification, idempotent settlement, scoped download entitlements, and full seller payout/refund terms.
