# UrbanNexCart · accounts and discovery review

This branch extends ahmadkhan32/digital-products at a0ff3e0f64673d604800ede4f5d382679f62d9e4. [Existing website](https://digital-products-website-teal.vercel.app/) · [audit](docs/audit/GAP.md) · [exact tree](docs/FILE-STRUCTURE.txt) · [registration, RBAC and API](docs/ACCOUNTS.md) · [operations](docs/OPERATIONS.md) · [evidence](docs/TESTS.md).

The main website uses Next.js, React, Node 22, private Vercel Blob and the PHP workbench. The optional WordPress edition uses WooCommerce and its own identity store. Leave the integrations blank to preview demo products without changing any live store. Old docs and OpenAPI files refer to earlier components. Use the current release guides linked above for onboarding.

## Run an isolated local copy

Install Node 22 and PHP 8.3. Run `npm ci`. In one terminal run `npm run php:dev`. In another, run the following from the repository root.

```sh
export WARIS_LOCAL=1 WARIS_LOCAL_ORIGIN=http://127.0.0.1:3000 LOCAL_PHP=1
npm run dev -- --hostname 127.0.0.1
```

Open http://127.0.0.1:3000/studio?signup=seller. Choose roles, submit the form and open the most recent test email under `.waris-dev/outbox/`. Enter the original password to verify. Sign in to see the dashboard. This directory holds private local QA data. Never publish it or use genuine customer records. For production use a verified sender and isolated credentials from `.env.example`.

To review a seller, create a second, trusted account and copy its Account ID from Account. Set `URBANNEXCART_ADMIN_ID` to that ID, restart and sign in at /admin. Choose People, enter a reason and approve the applicant. Use the seller account to submit a listing and the review account to review it separately. Staff titles are unavailable in public registration.

## Scope

- One /studio signup and sign-in form. /account redirects there. Three public account types, 35 searchable professional labels, optional personal/business classification, conditional organization, email verification, password recovery, profile editing, server checks, staff assignment and seller review.
- Homepage search, marketplace sorting and role discovery, journal search, exact transparent UrbanNexCart logo and responsive layouts. Retained demos, private product files, screenshots, buyer briefs, reporting, direct enquiries and opt-in verified WhatsApp.
- New direct checkout is disabled by default in this build. Previous order management remains for existing records. No processor, paid AI, payout, advertisement, external database or production change is enabled by this handoff.
- Optional Supabase migration and one-time isolated import are in database/. Use the operations guide. Run `npm test` and `npm run build` before review. See the release test notes for PHP, account and route checks.
- WordPress users install the plugin archive under Plugins after WooCommerce, and activate the included UrbanNexCart theme under Appearance. Use `wordpress/waris-hub/README.md`. Do not install the whole source ZIP as a theme.

## Remaining work

Content and support roles are recorded without live editorial or support tools in Next.js. Saved items and drafts remain local. Full inbox, analytics, distributed throttling, business verification, immutable audit export, provider callbacks, refunds, entitlement reconciliation and production data migration require separate acceptance. See the English SRS for priority and test gates.
