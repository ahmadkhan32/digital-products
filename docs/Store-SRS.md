# Waris Digital Hub

Software requirements specification and improvement report • 17 December 2026

**Release decision**

Install on a staging site first. The catalogue and seller workflow have been packaged. A clean WordPress run, seller permissions and a sandbox transaction still need verification before accepting payments.

Installation  02     /     Scope and pages  03–05     /     Seller and payments  06–08     /     Architecture  09–11     /     Verification and recommendations  12–15

## Set up the WordPress store

Use the plugin ZIP for the first upload. The theme is inside it. The separate theme ZIP is a fallback for hosts that restrict automatic installation.

| Step | Action and expected result |
| --- | --- |
| 01   Prepare staging | Back up the destination first. Use HTTPS, readable permalinks, a current WooCommerce-compatible WordPress release and PHP 8.1 or higher. Keep staging private. |
| 02   Install WooCommerce | Activate WooCommerce, set the store currency to PKR and confirm the Cart, Checkout and My account page assignments under Settings → Advanced. Create missing core pages with WooCommerce tools. |
| 03   Upload the plugin | Open Plugins → Add Plugin → Upload Plugin. Choose Waris-Hub-WordPress.zip. Install, activate and open Waris Hub in the admin menu. |
| 04   Activate the theme | Choose “Install the included WP Foundation theme”, then activate it under Appearance → Themes. For manual installation upload WP-Foundation-Waris.zip there. Keep the wp-foundation folder name. |
| 05   Configure the brand | Set the site title to Waris Digital Hub and add your approved logo. In Waris Hub enter the public support email and international WhatsApp digits without a plus sign. Blank fields hide those contact options. |
| 06   Import content | Select pages, catalogue and guides. The fourth option switches the homepage. Use it only if the Waris page should replace the current homepage. Save once. The importer publishes the selected records. |
| 07   Verify the result | Check the page links, navigation, images and demo actions in a signed-out window. Approve local privacy and sales terms. Configure the gateway on page 7 before any live sale. |

**What stays on your server**

WordPress owns the new products, accounts, orders and downloads. No original database, passwords, merchant credentials or previous orders are included. The plugin retains imported content on deactivation.

## What changes and what stays

The goal is a customer who can check a product, see a working example, ask a question and complete an approved purchase without losing the familiar Waris navigation.

### Evidence from the supplied project

| Observed source | Finding and decision |
| --- | --- |
| GitHub main · d6a815e | The repository contains a Next.js App Router site, React components, a Node marketplace route and a PHP workbench. The README refers to eight free downloads in one place. The catalogue and files contain ten, all included here. |
| Production Vercel project | The deployed source also contains /account, /orders, a hub API and a marketplace component absent from GitHub main. The live Ledgerleaf page describes demo payment and a WhatsApp preview. Keep the deployed version intact. |
| WP Foundation guide | No theme.json, registered WordPress patterns or existing theme package appeared in the supplied repository. The theme is a new implementation of the written roles and slugs. Its numeric brand and spacing values are new decisions. |
| Destination WordPress | No destination store or merchant account was supplied. Existing editor overrides, plugins, currency, hosting limits and policy pages must be checked on staging. |

### Scope of the release

The PHP plugin adds seller listings, public previews, a published-product feed and purchase controls for approved WooCommerce downloads. The optional React storefront reads that feed. Customers complete payment on the WordPress domain.

**Boundaries to preserve**

The original browser bookmarks, requests, free tools, briefs and demo orders remain on Vercel. WordPress sign-in is separate. Automated seller payouts, subscriptions, hosted inference and credit metering are future work. No GitHub branch or production deployment was changed.

## Customer pages and ownership

The import creates 16 WordPress pages. WooCommerce handles its own account, checkout, cart, single-product and order screens. The URLs below are intended slugs. WordPress may add a suffix if a name already exists.

| ID | Page or route | Required behaviour |
| --- | --- | --- |
| P01 | /waris-home | Display one H1, editable opening copy, search, featured products, free files, a workflow introduction, custom requests and guides. The optional reading setting exposes it at /. |
| P02 | /library, /search | Find products by name and category. The search page also provides native WordPress search. Offer a way back when no item matches. |
| P03 | /ai-tools, /agents, /models | Filter by the correct product type. The model page starts empty and offers requests. Never invent a model, a licence or a performance claim. |
| P04 | /tools, /services | Show six free tools and seven service briefs. Links open the original hosted tools or the matching brief builder. Services show starting estimates. |
| P05 | /blog, /about, /contact | Show WordPress posts, a concise explanation of the store, public contact actions and an order-support route. Import the twelve guides if appropriate. |
| P06 | /requests, /saved | Explain that the request board and browser bookmarks remain on the original website. Preserve the existing workflows through clearly labelled links. |
| P07 | /studio | Sign in with WordPress. Show the current seller’s listings, edit and removal controls, plus a listing form. A buyer cannot operate the form. |
| P08 | /account, /orders | Direct shoppers to their store account and order history. Label the older Vercel demo history separately. |
| P09 | Product permalink | Display the real title, price or availability, cover, gallery, contents, requirements and supported actions. Use the canonical WooCommerce URL for purchases. |

The footer uses the configured WordPress privacy and WooCommerce terms destinations. Until these are published and assigned, their links can be absent. Review both before opening the store.

## What customers can inspect

The initial offers reproduce the marketplace’s example pricing. These amounts are reference values. No seeded item accepts a payment on initial import.

| Sample offer | PKR | What to inspect |
| --- | --- | --- |
| Ledgerleaf Inventory | 4,900 | Receive 20 paper rolls in the local demo. The low-stock count should fall from two to one. No production inventory database is included. |
| Arc Studio Portfolio | 1,900 | Open the portfolio demo and switch between Home, Work and Services. Confirm the buyer understands the difference between the preview and a licensed release. |
| Lead Routing Agent | 950 | Try the original routing exercise. Document inputs, escalation conditions and manual review before distributing any executable workflow. |
| Proposal Writer | 199 / 20 | Inspect a sample proposal. Confirm scope, missing inputs and customer approvals. |
| Inbox Copilot | 299 / 40 | Preview draft replies. The draft count is illustrative. No live mailbox connection is installed. |
| Workflow Designer | 399 / 50 | Preview task planning with an explicit review step. The store has no runtime credit balance. |

### Ten public downloads

Freelancer AI Prompt Pack, n8n Workflow Starter Kit, Inbox Triage Agent Playbook, Client Onboarding Kit, Project Quote Calculator, Studio Portfolio Template, Meeting-to-Action Prompts, Weekly Status Template, Inventory & Reorder ERP Starter and SaaS Dashboard UI Kit.

**Product accuracy**

The inventory starter contains SQL and CSV. Ledgerleaf is a separate UI demo. The dashboard starter includes a small HTML and CSS example. Verify redistribution rights, support terms, screenshots and final deliverables before selling an expanded edition.

## Seller login and product changes

Use trusted WordPress accounts with the Waris Seller role. A seller can submit and manage their own listings. Only store staff control approval, protected files and payment settings.

| ID | Requirement | Acceptance condition |
| --- | --- | --- |
| S01 | Account and ownership | A signed-out visitor sees Seller login. An ordinary customer cannot create, edit or remove a listing. Every write checks the role, form token and applicable listing owner. |
| S02 | Create | Enter title, category, positive whole PKR price, short summary, contents, file format and version, setup, licence, support and an optional public HTTPS demo. Save as Pending. |
| S03 | Photos | Supply an original cover and three to five screenshots with descriptions. Accept JPG, PNG and WebP within 2 MB and 16 megapixels each. The host must allow the combined form size. Images are public media. |
| S04 | Read and edit | Your products shows the seller’s own records and state. Reopen a listing, keep or replace individual images, update text or demo URL and save. The same product returns to Pending and approval clears. |
| S05 | Delete | Open Delete, confirm and move the seller’s listing to WordPress Trash. A different seller’s ID must fail. Sites with Trash disabled must resolve the setting first. |
| S06 | Review and release | Review the seller, images, demo, price and rights. Obtain the paid file privately, scan it and attach it through WooCommerce. Choose Virtual, Downloadable and Waris release approval, then publish. |
| S07 | Revision and recovery | Pending edits pause new sales. Check outstanding buyer download permissions before retiring or replacing a product. An administrator can restore a trashed listing while retained. |

**Who handles seeded products**

The initial previews and free resources are admin-managed WooCommerce products. Seller Studio lists seller-created records. There is no public self-approval, seller access to merchant settings or automatic payout split.

## Safepay and WhatsApp setup

Use the official Safepay Checkout for WooCommerce extension for PKR card payments. It requires a merchant account. The Waris code hands checkout to WooCommerce and does not collect card details.

| Stage | Store manager action |
| --- | --- |
| 1   Install | Install the plugin with directory slug woo-safepay-gateway. Under WooCommerce → Settings → Payments open Safepay and select Sandbox. Keep the production gateway disabled during testing. |
| 2   Configure | Enter the sandbox merchant API key and merchant secret from Safepay in the extension settings. Use the exact endpoint shown by the extension in your Safepay dashboard. The expected path is /wp-json/safepay/v1/order-webhook. |
| 3   Confirm events | Register all required events as directed by the official plugin. Set its merchant webhook secret to the matching shared secret. Confirm the endpoint is accessible over HTTPS. Keep secrets out of React, Git and support messages. |
| 4   Test checkout | Use a real test listing with a non-sensitive downloadable file. Buy now submits the item to WooCommerce checkout. Confirm quantity, PKR amount and any other cart items before using sandbox payment details. |
| 5   Verify the order | Check the webhook updates the correct order. A browser return, screenshot or WhatsApp message cannot serve as proof of payment. Test cancellation, pending status, duplicate event handling and approved download access. |
| 6   Go live | After review, configure the production merchant keys and corresponding webhook secret in the correct environment. Confirm live mode with the merchant and monitor the first authorized order. Do not mix sandbox and production settings. |

### WhatsApp contact

Enter a store-owned international number as digits only. A product link opens a prefilled message with the name and public URL. The customer decides whether to send it. Verify the recipient on mobile and desktop. The field is blank on delivery. No seller telephone number is published automatically.

## Order and access rules

Payment, order status and file permissions belong to WooCommerce and the gateway. Each paid release must have a verified file and a tested customer delivery path.

| State | Expected customer and operator behaviour |
| --- | --- |
| Free resource | Offer a direct public link. Anyone with the URL may open it. Never put a paid release, user data or credentials in a public theme, demo, repository or plugin folder. |
| Sample or pending | Show the sample price or unavailable message on public previews. A pending seller submission stays out of the public feed. Do not issue credits, downloadable entitlements or receipts. |
| Approved download | Require a published simple product, positive PKR price, Virtual and Downloadable flags, one or more files and administrator approval. Verify the cart again before enabling a gateway. |
| Awaiting payment | WooCommerce records the order. Keep paid access blocked on a failed, cancelled or unconfirmed transaction. A bank transfer, if separately enabled, requires the store to reconcile funds before release. |
| Paid and fulfilled | Use WooCommerce download permissions, expiry and count limits. Check the purchase email and My account → Downloads with the buyer who placed the order. |
| Refund or dispute | The operator checks the order and provider record, applies the approved policy, reviews remaining download permissions and records the outcome. Previously downloaded copies cannot be recalled. |

### File protection and operator checks

Choose Force downloads or a correctly configured X-Accel-Redirect / X-Sendfile setup. Use approved download locations. Keep the insecure redirect fallback off. Confirm that a signed-out direct file request fails, then verify that an authorized customer can download through WooCommerce.

**Commercial boundary**

The store receives payment through its merchant account. Vendor balances, commissions, split settlement, escrow, subscription renewals and live AI usage are outside this implementation. Agree on commercial terms before enrolling independent sellers.

## Two frontends, one store

WordPress is sufficient for the store. The optional Next.js and Vite interfaces share a React catalogue and use the same public WordPress product feed. Payment and seller writes stay on the WordPress host.

| Layer | Responsibilities and limits |
| --- | --- |
| Native WordPress | The block theme supplies page structure, shared styles, the header and footer. The plugin creates editable pages and adds dynamic shop, account and studio actions. WooCommerce renders the product gallery and order screens. |
| PHP plugin | A setup screen imports approved starter content. WordPress authentication and form tokens protect seller operations. WooCommerce manages the product record and downloadable file assignments. |
| Node.js reader | The server reads an HTTPS base URL from WARIS_WP_URL. It fetches published records without customer cookies. It refuses foreign checkout origins, filters response fields and returns an error when the store cannot be reached. |
| React / Next.js | The optional /store route renders the shared catalogue. Search, sorting, categories and item details use React. Review and buy opens the WordPress product page. Existing Vercel routes are left intact. |
| React / Vite | The standalone source uses the same component and catalogue reader in development and preview. A static production build needs a same-origin Node endpoint. The offline preview contains sample data. |
| Original Vercel services | The PHP workbench and existing Node marketplace remain independent. Existing sessions, seller profiles, orders and demo credits are not copied or synchronized. |

### Service failure

If the feed is unavailable, the web companion displays a store-unavailable message. It must never substitute a demo checkout for a real sale. If a gateway is unavailable, operators should pause sales and show a contact path while investigating.

## Files and change locations

Keep the uploaded ZIPs separate from the optional web companion. A theme update, plugin update and web deployment are three independent releases.

| Location | What belongs here |
| --- | --- |
| wp-foundation/theme.json | Authoritative palette, type families, control radius, spacing and layout. Local DM Sans and Manrope font files and licences are under fonts/. |
| style.css, functions.php | Shared role styling, focus and controls. Styles load in the editor and frontend. Registers the pattern category, Low emphasis and Grouped surface. |
| templates/, parts/ | Seven templates covering index, archives, search, pages, single posts, the landing page and 404. The header and footer are shared. WooCommerce supplies its commerce templates. |
| patterns/ | Eleven starter patterns for heroes, media, features, introductions, quotes, trust marks, articles, actions and FAQs. Replace any inserter prompts before publishing. |
| waris-hub/waris-hub.php | Plugin entry, role creation, common helpers, commerce compatibility and stylesheet loading. The manual fallback theme is under package/wp-foundation.zip. |
| includes/setup.php | Admin setup, theme installation, imports and navigation links. data/ holds the page blocks, catalogue, tools, services and guides. |
| includes/store.php | Public product feed, sale checks, catalogue search, product actions, direct WooCommerce checkout and WhatsApp links. |
| includes/studio.php | Login, role and ownership checks, image management, pending submissions, release approval and Trash handling. store.css scopes the controls and listings. |
| art/, demos/, free/ | Product media, the Ledgerleaf and Arc Studio demos and ten free files. All are intentionally public. |
| Optional web companion | app/store/page.jsx, app/api/waris-catalog/route.js, components/WarisStore.jsx and waris.css, lib/waris-catalog.mjs, vite/main.jsx, vite.config.mjs, tests/ and preview.html. |

Original repository paths to preserve include app/api/market/route.js, api/workbench.php, components/Studio.jsx, components/MarketplaceDetail.jsx and lib/server/storage.js. Use the companion README for the additive integration.

## Records and interfaces

The product is the primary commercial record. Store orders and permissions stay in WooCommerce. Never put customer details, private files or gateway credentials in the public feed.

| Record | Source and required fields |
| --- | --- |
| User | WordPress user with standard read permission and waris_sell for approved sellers. The product stores the submitting account under _wdh_seller. Manager approval uses a separate permission. |
| Product | WooCommerce simple product with title, summary, description, price, currency, status, category, cover and gallery. Custom metadata stores format, requirements, licence, support, demo, seller ID and approval. |
| Original sample | _wdh_source maps an imported listing to a known catalogue entry. Only the ten public samples expose a free file. Three sample credit packs are locked to preview. |
| Order and delivery | WooCommerce stores order lines, payment status and customer download permissions. The merchant extension handles provider identifiers and webhook updates. No custom payment table is introduced. |
| Configuration | wdh_pages stores local page IDs. wdh_number and wdh_support_email are explicitly public contacts. Import markers prevent normal repeat runs from duplicating starter records. |

### Public and private interfaces

GET /wp-json/waris/v1/catalog?page=1 returns store, studio and account links, a page count and up to 48 visible products. Each entry includes a slug, title, category, description, state, price, media and available actions. States are free, preview, sale and paused. The Node relay is GET /api/waris-catalog.

Seller submissions use a signed-in POST to WordPress admin-post.php with action wdh_seller and operation save or trash. The server checks the form token and ownership. It ignores any client request to grant approval. Product prices and file access must be determined again by the store at checkout.

**Scaling recommendation**

Move search to the store as it grows. Exclude account, studio, cart, checkout and payment callbacks from page caching.

## Design and accessibility criteria

The storefront keeps the original teal identity, DM Sans body and Manrope headings. The customer sees one main search question, followed by the product UI, concrete examples and a way to request custom work.

| Criterion | Decision or acceptance target |
| --- | --- |
| Composition | Orient with a split search hero, demonstrate with featured product media, explain with a sample and guide, and convert through a product action or request. The landing template omits its title so the editable hero owns the H1. |
| Responsive behaviour | Use 48rem for focused content, 80rem for relationships, 65ch for prose and full alignment only where needed. Test long titles, real screenshots, RTL, keyboard navigation, 200% zoom and 320 CSS pixel reflow. |
| Controls | One primary decision at a time. Use native navigation and buttons, visible 2px focus with offset, 44px standalone targets and readable links. Verify browser validation and server errors with assistive technology. |
| Performance | Suggested launch targets are LCP up to 2.5 seconds, INP up to 200 ms and CLS up to 0.1 at the 75th percentile. Measure actual field performance before claiming results. Compress replacement screenshots and avoid loading gallery media above the fold unnecessarily. |

### Measured palette contrast

| Foreground | Page | Subtle | Required |
| --- | --- | --- | --- |
| Primary text | 14.51 to 1 | 13.33 to 1 | 4.5 to 1 |
| Secondary text | 6.89 to 1 | 6.33 to 1 | 4.5 to 1 |
| Action links | 6.38 to 1 | 5.87 to 1 | 4.5 to 1 |
| Boundary | 3.82 to 1 | 3.51 to 1 | 3 to 1 |
| Focus outline | 7.39 to 1 | 6.79 to 1 | 3 to 1 |

White text measures 6.38 to 1 on the main action and 9.55 to 1 on hover. These calculations cover the supplied tokens. They do not establish accessibility of the final site, third-party checkout or seller-uploaded images.

## Test results and release gates

The local results apply to the included code and sample data. The WordPress runtime, real seller accounts and merchant services were unavailable in the build environment.

| Test | Result | Evidence or next check |
| --- | --- | --- |
| Source and files | Passed | All ten public download files match the GitHub bytes. Inner ZIPs open, catalogue images decode and both local demo files exist. The theme source was checked for local paths and site-specific URLs. |
| Block structure | Passed | The WordPress 6.6 block parser read 336 blocks in 36 documents. Template, pattern and page delimiters balanced. This is not full Gutenberg save validation. |
| PHP and JavaScript | Parsed | 16 package PHP files plus the staging test parsed with a PHP grammar parser. Seven JS, JSX or MJS files transformed with Babel. Native php -l, npm builds and a live WordPress run remain open. |
| Node adapter | 8 passed | Mocked requests checked HTTPS, subdirectories, foreign links, free versus paid access, pagination and failure responses. The actual store was not contacted. |
| React preview | Passed | At 320, 390 and 1366 px, the local test opened Ledgerleaf details, followed the back action, checked empty models, cleared filters, selected templates, loaded more and confirmed the n8n file link. No horizontal overflow was detected on the tested list and detail views. |
| Clean staging | Required | Activate both packages. Run tests/staging.sh from the staging site root with WP-CLI. Reopen and save each page in Gutenberg. Check menu links, editor styles, categories, mail and image replacement. |
| Sales and permissions | Required | Use two sellers and a customer. Verify failed authorization, ownership, pending edits, media rejection, Trash, paid access, refund handling, failed payments and repeated callbacks. |

**Go-live rule**

Do not enable production transactions until the operator has verified one complete sandbox purchase, blocked unpaid access, checked the support destination and restored an independent backup in staging.

## Priorities after staging

Start with one genuine downloadable product. Verify that buyers can inspect it, buy it and obtain the promised file before adding paid AI usage or new seller services.

| Priority | Finding | Recommended action and evidence |
| --- | --- | --- |
| P0 | Source drift | Reconcile Vercel and GitHub in a review branch. Preserve the production account, hub API and order screens. Compare routes on a preview deployment before changing the production alias. |
| P0 | Demo claims | Label sample prices and demos consistently. Choose one sellable release with verified rights, installation instructions and support. Keep unfulfilled offers locked. |
| P0 | Customer trust | Publish the business contact, privacy notice, sales terms and refund process. Confirm the WhatsApp number and show buyers where to find downloads. Test both failed and successful payment paths. |
| P1 | Overlapping accounts | Choose one primary login and order history before promoting the new store. Add a visible label whenever a link crosses to the original site. Plan identity migration separately. |
| P1 | Product discovery | Give each released item a stable WooCommerce permalink, one H1, original screenshots, a concise benefit, compatibility and a working demo. Keep sample prices out of real offer markup. Check canonical URLs and the sitemap. |
| P1 | Seller quality | Record a review reason, file version and scan date. Add a private, quarantined seller file submission workflow only after agreeing on retention and access controls. |
| P2 | Paid AI services | Define a credit ledger, per-run cost, expiry and refund rules before selling hosted credits. For model files verify provenance, permitted use, hardware requirements and example outputs. |
| P2 | Measurement | Measure product views, demo opens, checkout starts, confirmed purchases, successful downloads and support requests. Use order IDs to prevent duplicate conversions. Exclude chat text and payment details. |

Review conversion by product and device after enough traffic accumulates. Use confirmed purchases divided by product visitors as the purchase rate. Track WhatsApp enquiries separately from sales.

## Acceptance, rollback and references

The owner should record pass or fail, environment version, order reference and any corrective action for each staging run. No payment credentials belong in this report.

### Final sign-off

Store manager — confirm the catalogue, sample labels, merchant reconciliation, policy links, delivery permissions, public WhatsApp number and seller agreement. Check that the correct theme and homepage are active.

Developer — compare the reconciled Next build with production, test a second seller and a long product name, review PHP logs and editor block recovery warnings, and confirm the store returns no private files in the public API.

### Rollback

Pause new checkouts. Reconcile payments already in progress and export recent order changes. Restore the previous front page, menu and theme. Keep WooCommerce active for existing buyers. Remove or unpublish generated links before deactivating Waris Hub. Restore a database backup only after preserving new orders, uploads and customer changes.

### Project and integration sources

[GitHub · inspected main revision d6a815e](https://github.com/ahmadkhan32/digital-products/tree/d6a815e1db2dc5a577a85e0d2f67d93813f743d0)
[Vercel · public Waris marketplace and Ledgerleaf demo](https://digital-products-website-teal.vercel.app/#stock)
[WordPress · global settings and styles in theme.json](https://developer.wordpress.org/block-editor/how-to-guides/themes/global-settings-and-styles/)
[WooCommerce · plugin and installation requirements](https://wordpress.org/plugins/woocommerce/)
[Safepay · official WooCommerce extension and webhook setup](https://wordpress.org/plugins/woo-safepay-gateway/)
[WooCommerce · digital product delivery and access](https://woocommerce.com/document/digital-downloadable-product-handling/)
[WooCommerce · approved download locations](https://woocommerce.com/document/approved-download-directories/)
The supplied WP Foundation operating guide, the project’s existing source files and the two saved Waris demo pages informed this implementation. Verify the installed gateway and hosting requirements again at launch.
