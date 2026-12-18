# Urbannexcart implementation review
18 December 2026

The production alias and main both pointed to a0ff3e0. The public crawl covered the 41 sitemap entries plus 15 supporting URLs, including the sitemap itself. All 16 preview slugs matched the checked-in store. The public seller and request feeds returned empty lists. The only 404 was the intentional ads.txt response with advertising off. This was a public inventory. It did not export customer data, private archives or receipts.

| Priority | Baseline | Implementation decision |
|---|---|---|
| 1 | Studio dispatches signup and login to /api/market. All password accounts had implicit seller access. | Preserve sessions, route and ownership. Add validated account choices, professional labels and a separate seller guard. Keep staff access bound to a server setting. |
| 1 | The private Blob manifest is the only configured store. Signup had no email. | Save role links in the same conditional write as the account. Test a PostgreSQL migration separately. Keep existing IDs. Record pending verification until the address is confirmed. |
| 2 | Desktop and mobile navigation reused links. The store and library overlap, and some previews share art. | Use one navigation path per action, share the registration editor, deduplicate catalogue records by source identity, preserve the deeper library demos and give each preview a distinct cover. |
| 2 | The previously supplied specification precedes direct payments. | Keep the existing seller-operated receipt review and private downloads. No platform checkout, automatic settlement or payouts are being launched. |
| 3 | A second Vite entry and installable WordPress packages are tracked. | Keep those separate distributions intact. The root Next.js site is the deployment target. Do not copy production data into Git. |

The checked-in file inventory can be reproduced with git ls-files. The release specification maps every path and distinguishes delivered work from target modules.

## Production recheck

The deployed application at a6be152 retained all 16 preview records and the 41 sitemap routes. The public logo matched the supplied WebP byte for byte. The storage readiness check passed. Email delivery was unconfigured. No production user or order was created during this check.

| Public route | Before | After |
|---|---:|---:|
| `/sitemap.xml` | 200 | 200 |
| `/` | 200 | 200 |
| `/about` | 200 | 200 |
| `/account` | 200 | 200 |
| `/admin` | 200 | 200 |
| `/ads.txt` | 404 | 404 |
| `/agents` | 200 | 200 |
| `/ai-tools` | 200 | 200 |
| `/api/market` | 200 | 200 |
| `/api/market?catalog=1` | 200 | 200 |
| `/api/market?requests=1` | 200 | 200 |
| `/api/waris-catalog` | 200 | 200 |
| `/blog` | 200 | 200 |
| `/blog/build-a-draft-only-inbox-agent` | 200 | 200 |
| `/blog/build-an-ai-customer-support-agent` | 200 | 200 |
| `/blog/estimate-ai-api-costs` | 200 | 200 |
| `/blog/estimate-automation-time-savings` | 200 | 200 |
| `/blog/freelance-client-onboarding` | 200 | 200 |
| `/blog/meeting-notes-to-action-items` | 200 | 200 |
| `/blog/n8n-ai-automation-for-beginners` | 200 | 200 |
| `/blog/package-a-website-template` | 200 | 200 |
| `/blog/price-a-digital-product` | 200 | 200 |
| `/blog/sell-digital-products-in-pakistan` | 200 | 200 |
| `/blog/test-an-ai-email-agent` | 200 | 200 |
| `/blog/write-a-freelance-proposal-with-ai` | 200 | 200 |
| `/contact` | 200 | 200 |
| `/library` | 200 | 200 |
| `/library/client-onboarding-kit` | 200 | 200 |
| `/library/freelance-ai-prompt-pack` | 200 | 200 |
| `/library/freelance-portfolio-template` | 200 | 200 |
| `/library/inbox-triage-agent` | 200 | 200 |
| `/library/inventory-erp-demo` | 200 | 200 |
| `/library/meeting-to-action-prompts` | 200 | 200 |
| `/library/n8n-starter-kit` | 200 | 200 |
| `/library/quote-calculator` | 200 | 200 |
| `/library/saas-dashboard-ui-kit` | 200 | 200 |
| `/library/weekly-status-template` | 200 | 200 |
| `/orders` | 200 | 200 |
| `/privacy` | 200 | 200 |
| `/requests` | 200 | 200 |
| `/robots.txt` | 200 | 200 |
| `/saved` | 200 | 200 |
| `/search` | 200 | 200 |
| `/services` | 200 | 200 |
| `/store` | 200 | 200 |
| `/studio` | 200 | 200 |
| `/terms` | 200 | 200 |
| `/tools` | 200 | 200 |
| `/tools/agent-brief` | 200 | 200 |
| `/tools/api-cost-calculator` | 200 | 200 |
| `/tools/inbox-simulator` | 200 | 200 |
| `/tools/prompt-builder` | 200 | 200 |
| `/tools/savings-calculator` | 200 | 200 |
| `/tools/workflow-planner` | 200 | 200 |
| `/waris/demos/folio.html` | 200 | 200 |
| `/waris/demos/stock.html` | 200 | 200 |

## Preview catalogue

Full descriptions, formats, examples and contents are in [the catalogue](../lib/store-samples.json). The website assembles links from these records in lib/waris-store.mjs. Prices in these records are samples.

| Name | Category | Demo target |
|---|---|---|
| Ledgerleaf Inventory | Software | `/waris/demos/stock.html` |
| Proposal Writer | AI Tools | `/ai-tools?offer=proposal#preview` |
| Arc Studio Portfolio | Templates | `/waris/demos/folio.html` |
| Lead Routing Agent | AI Agents | `/tools/inbox-simulator` |
| Inbox Copilot | AI Tools | `/ai-tools?offer=reply#preview` |
| Workflow Designer | AI Tools | `/ai-tools?offer=flow#preview` |
| Freelancer AI Prompt Pack | Prompt packs | `/library/freelance-ai-prompt-pack#demo` |
| n8n Workflow Starter Kit | Automation | `/library/n8n-starter-kit#demo` |
| Inbox Triage Agent Playbook | AI Agents | `/library/inbox-triage-agent#demo` |
| Client Onboarding Kit | Templates | `/library/client-onboarding-kit#demo` |
| Project Quote Calculator | Software | `/library/quote-calculator#demo` |
| Studio Portfolio Template | Templates | `/library/freelance-portfolio-template#demo` |
| Meeting-to-Action Prompts | Prompt packs | `/library/meeting-to-action-prompts#demo` |
| Weekly Status Template | Templates | `/library/weekly-status-template#demo` |
| Inventory & Reorder ERP Starter | Software | `/library/inventory-erp-demo#demo` |
| SaaS Dashboard UI Kit | UI/UX Design | `/library/saas-dashboard-ui-kit#demo` |
