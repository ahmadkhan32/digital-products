# Waris marketplace | Software requirements, pilot 1.1

## Product boundary

Serve freelancers and small studios who want to reuse or sell a working client deliverable. The release supports independent browsing, free downloads, moderated listing submissions, setup enquiries and a pricing experiment. It cannot collect money or deliver paid files. Prices are test hypotheses in PKR.

## Requirements and acceptance

| ID | Behaviour | Verifiable result |
| --- | --- | --- |
| FR01 | Search the editorial catalogue and filter by Templates, Software, Prompt packs or AI & automation. | Eight editorial files download. A filtered shelf shows matching products. |
| FR02 | Create a username and password account. Google Identity Services is optional. | A valid session opens Seller studio. Logout invalidates it. Signup grants no admin role. |
| FR03 | Submit title, category, integer price in PKR, description, ownership consent and a file. | Pending only. A second seller cannot read the file. Text must be UTF-8. Software needs a source ZIP. |
| FR04 | An assigned administrator reviews a different seller’s product and records a reason. | Approval publishes metadata only. Rejection hides it. The owner can withdraw it. |
| FR05 | Signed-in users can ask an approved seller a question or send a brief. | The recipient replies in Requests. The requester can close the thread. |
| FR06 | Compare proposed AI plans and use a PHP template preview. | Save text or send an expression of interest. No debit or model call occurs. |
| FR07 | Read ten worked guides and use six workbench tools. | Each guide links to a resource and a tool. The sitemap includes public pages only. |
| FR08 | Delete account data. | Withdraw listings first. Deletion removes the account and related requests. Role holders must be unassigned first. |
| FR09 | Future commerce. | Verify signed provider notifications, settle an order once, issue a scoped entitlement, limit downloads and reconcile refunds before activating payment. |
| FR10 | Future AI execution. | Enforce prepaid credit balances, max tokens, daily spend limits and a refund on failed inference. |

## Code map

| Path | Responsibility |
| --- | --- |
| app/page.jsx, app/layout.jsx | Next.js home, metadata, navigation and shared state |
| app/library/[slug], app/tools/[slug], app/blog/[slug] | Static product, tool and article detail pages |
| app/agents, app/ai-tools, app/services | Agent simulator, proposed plans and service briefs |
| app/studio, app/admin | Private dashboard shells and separate demo states |
| components/Studio.jsx, components/Offers.jsx | Sign-in, forms, review, requests and plan previews |
| app/api/market/route.js | Node.js sessions, authorization, moderation, downloads and enquiries |
| api/workbench.php | PHP tool engine, product field validation, plan drafts and service briefs |
| lib/server/storage.js | Private Blob adapter and local test adapter |
| lib/catalog.js, lib/market.js | Resource, tool and offer definitions |
| lib/guides.js, lib/automation.js, lib/seller-guides.js | Editorial material |
| public/art, public/downloads | Published first-party artwork and free files only |
| docs/keywords.csv, tests/*.mjs | SEO topic map and executable checks |
| next.config.mjs, vercel.json | Local PHP rewrite and cloud runtime selection |

## Data boundaries and API

A user has a random ID, handle, salted scrypt password digest or Google subject, session digest and expiry. The role is calculated on the server using WARIS_ADMIN_ID. One session per user lasts 12 hours. Each product has an owner ID, metadata, SHA-256, review status, note and private file ID. Each request has a sender, a seller or service destination, a message and the latest answer. The current pilot has no payment records.

GET /api/market returns the caller’s workspace. The catalog query returns approved summaries only. The file query authorizes owner or administrator. POST /api/market accepts JSON actions or multipart uploads. Requests require the configured origin and X-Waris header. POST /api/workbench.php processes bounded JSON fields without persisting them. Upload validation calls PHP from Node on the fixed origin. Invalid sessions fail with 401, denied access with 403, conflicts with 409 and invalid form values with 422.

## Pilot limits and release gates

The private manifest holds up to 100 accounts, 100 products and 250 requests with 5 listings and 10 requests per user. Limit each upload to 2 MiB. Files remain private even when a listing is approved. Basic format checks do not constitute a malware scan. Never run submitted code on the server. Scan and inspect files independently in isolation. Use a transactional store, shared throttling, owner recovery, moderation history, scheduled orphan cleanup and backup restoration tests before scaling. File deletion and manifest changes are separate operations.

Payment, seller verification, rights disputes, refund terms, tax handling, consent, support staffing, AI provider choice and final prices require operator decisions before commercial launch. Keep ads off dashboards and unreviewed content. Google controls AdSense approval. Check current platform terms and the hosting plan before commercial use.
