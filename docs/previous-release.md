# Waris Digital Hub

A Next.js and React marketplace pilot for freelance client work, with a PHP workbench, downloadable products, and original blog guides. The public demo is designed for the existing digital-products-website-teal Vercel project.

## Store release 2.0

The [WordPress installation guide](wordpress/waris-hub/README.md) and [implementation report](wordpress/waris-hub/docs/Waris-Implementation-Report.pdf) cover seller contacts, licence plans, Safepay, bank transfers and private review of receipts. The installer at the stable link below contains the full 2.0 package. WordPress must run on a separate PHP host with WooCommerce. Set WARIS_WP_URL to that site's HTTPS root after configuring the store. Vercel shows the public plans and seller contact from its catalogue. The customer chooses a plan on WordPress. Orders, uploads, banking details and credentials stay on the WordPress site. Until connected, the Ledgerleaf plan comparison is illustrative.

The [storefront](https://digital-products-website-teal.vercel.app/store) is linked from the homepage, main navigation and footer. The existing home, creator library, orders, account, request board, Seller Studio and PHP tools remain available. This revision incorporates the deployed marketplace updates that previously existed only on Vercel.

| Location | Purpose |
| --- | --- |
| [wordpress/Waris-Hub-WordPress.zip](wordpress/Waris-Hub-WordPress.zip) | Install this plugin on WordPress after WooCommerce. The theme is bundled. |
| [wordpress/WP-Foundation-Waris.zip](wordpress/WP-Foundation-Waris.zip) | Standalone block theme for manual installation |
| [wordpress/waris-hub](wordpress/waris-hub) and [wordpress/wp-foundation](wordpress/wp-foundation) | Editable plugin and theme sources |
| [docs/Store-SRS.md](docs/Store-SRS.md) | Requirements and installation report captured before this deployment |
| [app/store](app/store) and [app/api/waris-catalog](app/api/waris-catalog) | Next.js storefront and public Node catalogue endpoint |
| [vite-store](vite-store) | Optional Vite entry using the same React components and product data |

Run npm ci, npm test, npm run build and npm start from the repository root using Node 22.14 or later in the 22.x line. For the separate Vite entry, run npm install and npm run dev under vite-store. A static Vite production host needs a same-origin /api/waris-catalog route. The main Vercel deployment uses Next.js.

With WARIS_WP_URL unset, the store shows the ten free resources and six sample offers. Payments and credit grants are disabled for those previews. Once the WordPress site and gateway have been verified in staging, set WARIS_WP_URL on the server to the HTTPS WordPress site root, without wp-json, and redeploy. The live store then reads /wp-json/waris/v1/catalog and directs shoppers to the relevant WooCommerce products. If the configured feed fails, the store reports an error. Keep gateway credentials on the WordPress host. Publish seller numbers only with explicit permission.

WordPress accounts and payments remain separate from the earlier Vercel demonstration orders. The optional /account backend requires NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and WARIS_DASHBOARD_URL. Never expose service-role or merchant keys to the frontend.

## Earlier project overview

## Preview

![Waris Digital Hub homepage on desktop](docs/demo.webp)

## Product direction

Focus on **AI automation for freelancers and small studios**. Visitors can start with a client task, try a free calculator or simulation, and download a reusable file. The first product to test is the **n8n Workflow Starter Kit**. The two practice workflows use manual triggers and fictional records. Neither requires a model, email access or paid integration. The companion guide covers expected outputs and a failure case.

All ten editorial downloads in this edition are free. A possible paid edition could bundle an onboarding workflow, a checked client brief, a revision tracker and an agent testing worksheet. Validate it with a few real client projects before selling it. Demo checkout does not collect real payments or provision access.

| Section | What visitors can do |
| --- | --- |
| Digital products | Filter ten starter downloads across 5 categories (`Templates`, `Software`, `Prompt packs`, `AI & automation`, `UI/UX Design`), try interactive Try-Before-You-Buy demos, use the PHP solution recommender, and browse approved creator listings with UI screenshot galleries and side-by-side comparison. |
| Product requests | Post custom software or automation requirements with a PKR budget on `/requests` and compare creator proposals. |
| Services | Choose from seven setup, UI/UX, API, automation, WordPress and PHP customization services and generate a quote brief. |
| Free tools | Try six PHP tools for prompts, agent instructions, triage, workflow planning, time savings and API costs. |
| AI agents | Learn a draft-only workflow, test English routing rules and download practice files. |
| Blog | Explore twelve worked guides with links to the relevant download and tool. |
| Search and saved items | Find content across the site and store bookmarks in this browser. |

## Marketplace 2.0 pilot

- Open [Seller studio](https://digital-products-website-teal.vercel.app/studio) for username signup, public seller profile settings, and product submissions with **1 mandatory original cover photo + 3–5 UI/design screenshots**. Demo routes `/studio?demo=1` and `/admin?demo=1` use sample records in page memory only.
- Approved creator listings appear on `/library` with full detail galleries at `/marketplace/[id]` and public storefronts at `/sellers/[handle]`. Visitors can compare up to 3 products, send direct enquiries, or submit copyright/scam reports to Admin review.
- [SRS v2.0 specification](docs/SRS-v2.md) and [Pilot requirements and code map](docs/requirements.md) document functional requirements, media gating, moderation, and scaling gates.
- Real roles are enforced in the Node.js marketplace API. Set **WARIS_ADMIN_ID** to the intended operator’s own ID from **Seller studio → Account**, using Vercel Production environment settings, then redeploy. Do not assign an ID supplied by another person. The first signup gets ordinary seller permissions.
- Production requires a private Vercel Blob store and **BLOB_READ_WRITE_TOKEN**. Keep all credentials in the platform settings. The local adapter uses `.waris-dev` only when WARIS_LOCAL=1 outside Vercel. Its default origin is http://127.0.0.1:3000. Set WARIS_LOCAL_ORIGIN for another local origin. Keep PHP on localhost and serve only the API.
- Google sign-in requires **GOOGLE_CLIENT_ID** from a Google web OAuth client with the exact production JavaScript origin. Redeploy after configuration. Google and password accounts remain separate. The server verifies a signed ID token before creating a session.
- **/services** generates a PHP brief with signed-in requests and replies. **/ai-tools** demonstrates proposed PKR prices and deterministic templates. No checkout, AI inference, paid credits or seller payouts are active.
- [Pilot requirements and code map](docs/requirements.md) covers storage limits, review, risks and launch gates. The marketplace uses one private manifest with conditional writes for a small pilot. Rate limiting is per process. Before opening to scale add shared abuse controls, strong recovery, a database, independent malware scanning, backups and audit history.
- Run `node tests/market.mjs http://127.0.0.1:3000` against a disposable local setup. It creates and removes a temporary test user and listing. Use `tests/check.mjs` for the public routes.

## Search strategy

[Download the keyword map](docs/keywords.csv) for 30 page topics with two queries each. These are editorial suggestions. Volume, CPC, traffic and keyword difficulty have not been measured.

Prioritize a coherent journey. Start with the guide for a first n8n inbox workflow, then the simulator, then the downloadable workflow kit. Review live search queries in Search Console after indexing. Improve the examples when several people ask the same question. Avoid publishing duplicate pages for small variations in wording.

## AdSense preparation

Google reviews the submitted site and publisher. It asks for original, relevant content, policy compliance, and easy navigation. The demo includes worked examples, useful tools, About, Contact, Privacy, canonical URLs, robots.txt, and a sitemap. It does not contain an ad script or a fabricated publisher ID. Approval is Google's decision.

Before applying, verify the production URL, replace illustrative examples with additional first-hand case studies where possible, and confirm the contact channel and privacy disclosures reflect your operation. Verify ownership through your own AdSense account. If ads are enabled later, update disclosures and configure the applicable consent requirements before serving them. Use the actual publisher ID supplied by your account.

- [AdSense eligibility](https://support.google.com/adsense/answer/9724)
- [Getting pages ready](https://support.google.com/adsense/answer/7299563)
- [Site ownership](https://support.google.com/adsense/answer/91205)

## Run locally

Use Node.js 22, npm, and PHP 8.2 or later. The local pilot stores test accounts in a private working directory. Use fictional data.

1. Run `npm ci`.
2. In one terminal, run `npm run php:dev`.
3. In another terminal, run `WARIS_LOCAL=1 npm run dev`.
4. Open http://127.0.0.1:3000 and choose **Free tools**. The development server forwards workbench requests to PHP on port 8081.

For a production frontend build use `npm run build`. For a local end-to-end production build, start the PHP server and run `LOCAL_PHP=1 npm run build`, then `WARIS_LOCAL=1 LOCAL_PHP=1 npm start`. The local rewrite is embedded at build time. Omit LOCAL_PHP on Vercel.

## Vercel deployment

Connect the existing Vercel project's Git settings to **ahmadkhan32/digital-products** with **main** as its production branch. Use the repository root, Next.js preset, npm, and Node.js 22. The committed Vercel configuration sets the build and output directory. The PHP endpoint uses the pinned community runtime vercel-php 0.9.0. Its upstream repository is archived. The endpoint also works on a standard PHP host, which would require routing the frontend's API URL there.

The GitHub repository and the production domain must be connected in the same Vercel project. A push alone does not confirm deployment. After deployment check the production homepage for “Work smarter. Automate more.” Open the calculator and use its worked example. The expected output is 75 minutes per week and 2 weeks to break even. Open the featured kit ZIP and confirm the four files below are present. Check /sitemap.xml for the canonical production origin.

## Editing the site

- Change catalog items and form definitions in `lib/catalog.js`.
- Edit guides and worked examples in `lib/guides.js` and `lib/automation.js` or `lib/seller-guides.js`.
- Replace download files under `public/downloads/`. The kit ZIP contains intake.md, brief-prompt.md, kickoff.md, and first-week.csv.
- Edit PHP validation and tool output in `api/workbench.php`.
- Change the production origin in `lib/meta.js` if the domain changes.
- Update the public contact channel and privacy page when the operator or data use changes.

The workbench produces rule-based drafts, simulations and calculations. It does not connect to a mailbox, send emails, or call a language model. The agent playbook explains how to test a human-reviewed workflow.


## QA

Run `node tests/check.mjs http://127.0.0.1:3000` against the local production frontend with the PHP server running. The script checks canonical URLs, example tool output, API errors and download availability. You can also supply the deployed origin to check the published site.
