# Acceptance evidence · 18 December 2026

## Executed in a private workspace

| Check | Observed result |
|---|---|
| Baseline | 214 of 214 Git object hashes matched. Tree dbdd64a54610032611dd0e62b1aff1f524a01986. 185 distinct blob hashes. Exact copies listed in inventory.csv include cross-edition assets. |
| Public crawl | 51 URL checks, 50 HTTP 200 after redirects. Only /ads.txt returned 404. 48 distinct text keys including the empty response. The live public text extract is separate from application content. |
| Node 22.24 / Next production build | 51 static generation steps completed. 12 catalogue and store tests passed. No skipped tests. |
| SQL | Migration applied twice on PGlite with the three Supabase-style test roles. 35 labels equal the JSON directory. Anonymous and authenticated RPC reads rejected. Stale revision, missing roles, duplicate links and undescribed Other failed. Legacy and new records round-tripped. |
| PHP workbench | PHP 8.3 WebAssembly runtime served the repository workbench on loopback. All 41 sitemap paths and canonical URLs passed, 10 public downloads blocked. Six tools, three plan previews, three service briefs, recommendations and invalid requests passed. |
| Marketplace | Disposable operator and independent seller/buyer. Signup, profile editing, multi-role persistence, recovery, suspension, buyer-to-seller application on the same ID, seller approval, invalid media, owner access, denial of checkout, private images, ZIP upload, proposals and reports passed. |
| Browser | Headless Chromium at widths 320, 390, 768, 1024 and 1440 pixels. Home, seller signup, login, blog and product search had zero horizontal overflow. Keyboard role selection passed. On a 390-pixel screen the verification link in the same tab, password mismatch recovery, sign-in, dashboard, removal of a role, reload and logout passed. |
| WordPress | PHP 8.3 parser accepted all 26 source PHP files. Disposable WordPress Playground with WooCommerce and the theme/plugin returned success for the included blueprint. The test uses a synthetic verification transient, customer registration, three role records, seller access denial and a later role edit. No external mail or payment tested. |
| Performance | In one local production-build navigation each, loadEventEnd measured 181 ms at 1440 px and 124 ms at 390 px. First contentful paint was 132 and 88 ms. Loopback, no throttling, no ads. These are diagnostic samples. A one-second public load and field Core Web Vitals remain unverified. |

## Reproduce

Use a fresh checkout and empty .waris-dev, with no hosted credentials. Start the real PHP workbench with `npm run php:dev`. On Node 22 use the same exported values in both additional terminals.

```sh
export WARIS_LOCAL=1 LOCAL_PHP=1 WARIS_LOCAL_ORIGIN=http://127.0.0.1:3192
export URBANNEXCART_ADMIN_ID=qa-admin UNC_CHECKOUT=0
npm ci
npm test
npm run build
npm start -- --hostname 127.0.0.1 --port 3192
```

In the other terminal run `node tests/accounts-local.mjs` once and `node tests/check.mjs http://127.0.0.1:3192`. The first command creates a local manifest exclusively and refuses to overwrite one. Use a fresh test directory for another run. Run tests/wp-onboarding.json in disposable WordPress Playground with the updated theme, plugin and WooCommerce folders mounted under their usual wp-content paths. Never run this fixture on a real site. After setting up pilot pages and sample content, tests/staging.sh provides separate WP-CLI checks for an operator.

## Release checks still required

Real inbox delivery and bounce handling, remote Supabase service key and backups, Vercel preview credentials, high concurrency, Safari, Firefox, Edge, real mobile hardware, assistive technology, load testing, Google consent requirements and payment reconciliation remain staging or launch checks. Withhold release if a permission boundary fails. No production database, payment, customer account or website was changed by these tests.

## Selected local test output

```text
# tests 12
# pass 12
# fail 0
PASS 35 seed labels, repeatable migration, denied public reads, CAS, rollback, legacy data, staff and distinct role links
PASS company, multi-role, edits, review and escalation denials
PASS sign-up, seller profile and anonymous upload gate
PASS ZIP + cover + 3 screenshots validation, edit/resubmit, media gating and admin gate
PASS existing buyer requests seller review under the same account
PASS buyer, unclassified email, staff change, reset and session revocation
PASS owner isolation, public gallery, storefronts, requests, proposals and report moderation
PASS logout and login
PASS test account cleanup
PASS mobile registration, password error recovery, verification, sign in, review dashboard, role removal persisted on reload and sign out
PASS 41 pages, 10 blocked public downloads, 6 tools, 3 plan previews, 3 service briefs, keyword paths and validation.
PHP 8.3 files parsed 26
Local sample 1440 181 [132, 132]
Local sample 390 123.90000000037253 [88, 88]
```
