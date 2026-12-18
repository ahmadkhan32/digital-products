# Urbannexcart

[Marketplace](https://digital-products-website-teal.vercel.app/store) · [Tech blog](https://digital-products-website-teal.vercel.app/blog) · [Seller studio](https://digital-products-website-teal.vercel.app/studio) · [Orders](https://digital-products-website-teal.vercel.app/orders)

This repository contains a Next.js storefront with a PHP workbench, plus a separate WordPress edition. The two editions do not share users, orders or payment credentials. Existing internal names, the domain and database identifiers are preserved for upgrades. The [previous release notes](docs/previous-release.md) and historical specifications do not describe current payment access.

## Account release 4.0

[Create account](https://digital-products-website-teal.vercel.app/studio?mode=signup) or [sign in](https://digital-products-website-teal.vercel.app/studio). Choose Buyer, Seller / Creator or Buyer + Seller. Sellers select one or more professional roles. Change roles under Account. Read the [SRS, access rules, API and release guide](docs/SRS-v4.md), [baseline review](docs/registration-audit.md) and [file inventory](docs/file-structure.md).

To enable email verification set RESEND_API_KEY and VERIFICATION_FROM to a transactional key and an address on your verified sender domain in Vercel, then redeploy. Do not place secrets in client settings. Without these, new accounts remain pending and can only manage their profiles and browse. Neither email type nor a role label verifies employment. Use the separate LOCAL_MAILBOX flag only with WARIS_LOCAL on a disposable machine. The schema in db/ is for staging and does not change production storage.

## Vercel setup

1. Deploy the repository root with Node 22 and the included vercel.json. Keep a private Blob store connected through BLOB_READ_WRITE_TOKEN. Keep the production origin in lib/meta.js aligned with the customer domain. Never commit credentials, customer records, receipts or paid archives.
2. Register and verify the store owner at /studio as Buyer + Seller. Copy the Account ID in the account panel. Set URBANNEXCART_ADMIN_ID in Vercel Production environment variables and redeploy. This is a single trusted reviewer account. Never promote an unknown account. WARIS_ADMIN_ID remains supported as a fallback.
3. Use a separate account for each seller. Add a business WhatsApp number in international digits, consent to publication, and submit a private project ZIP up to 2 MB, a cover, 3–5 screenshots and a public HTTPS demo. Keep the combined request under 4 MB. Publish a separate demo with no source or archive links.
4. The seller enters a bank account, a Stripe Payment Link matching the exact base PKR price, or both. An optional ZIP plus setup plan uses bank transfer. Hosted links must be fixed-price, with one item and no quantity changes. Check merchant eligibility, currency and live status with your provider.
5. In /admin, check rights, files, demo, prices, payment recipient, refund policy and seller identity. Only check WhatsApp verification after establishing control of the number. Changed numbers need a new review. Sellers cannot approve their own submissions.
6. On an approved listing, the buyer signs in, selects a plan, pays the seller directly and uploads a redacted receipt under /orders. A seller can request corrections. Only confirm after matching the transaction in the actual bank or merchant account. Links do not use automated webhooks. The buyer can then download the exact purchased ZIP. There is no platform escrow or automatic refund handling.
7. This is a small-store deployment with a private, version-checked JSON manifest. It is capped at 250 products, 10 per seller and 2,000 orders. Resolve disputes, backups, account recovery, refunds and retention with an operator before scaling. The public catalog contains 16 preview projects until sellers are approved. Previously distributed public examples remain public in Git history. Use new private releases for sales.

Optional NEXT_PUBLIC_BUSINESS_WHATSAPP adds a public contact to first-party previews. Enter only a business number the owner has authorized for publication. Each approved seller uses their own consented and verified number instead. No real number is bundled.

## Editorial advertising

The ad component is rendered only on /blog/[slug] articles. It stays inactive when configuration is absent. Set ADSENSE_CLIENT to your approved ca-pub identifier and ADSENSE_SLOT to a numeric responsive display unit ID, then redeploy. Confirm ads.txt on the deployed domain. Turn off Auto ads and configure an appropriate consent management platform for your audience before launch. The article opt-in is a loading control. It does not replace a required certified consent solution. No ad unit runs in the marketplace, workbench, accounts, receipts or checkout.

## WordPress edition

Install [Urbannexcart-WordPress-3.0.zip](wordpress/Urbannexcart-WordPress-3.0.zip) under Plugins on a WordPress site with WooCommerce. The theme, optional Safepay extension, English [report](wordpress/waris-hub/docs/Urbannexcart-Report.pdf), [setup guide](wordpress/waris-hub/README.md) and [optional daily reporting SQL](wordpress/waris-hub/docs/supabase.sql) are in one upload. The store administrator manages WooCommerce payment confirmation and file release. The WordPress edition does not run on Vercel.

WARIS_WP_URL is optional. Setting it to the HTTPS WordPress base URL replaces the sample catalog with validated WordPress listings. WordPress purchases finish on that store. Vercel seller listings and orders remain independent.

## Verification

Run npm ci, npm test and npm run build. For a disposable local marketplace use WARIS_LOCAL=1 and LOCAL_MAILBOX=1 and build with LOCAL_PHP=1. Run npm run php:dev alongside npm start and use http://127.0.0.1:3000. The tests/check.mjs script checks the sitemap, tools, PHP and the retired file paths. Run node tests/market.mjs only against a disposable local store. Tests use synthetic data. Live checkout and ad serving depend on your merchant and publisher setup.
