# Urbannexcart file structure

245 tracked files grouped by directory. Run node scripts/file-structure.mjs after staging new paths. The app, components, lib, api and public directories serve the Next.js deployment. WordPress and Vite are independent distributions.

## ./

- `.env.example`
- `.gitignore`
- `.vercelignore`
- `README.md`
- `catalog.json`
- `next.config.mjs`
- `package-lock.json`
- `package.json`
- `vercel.json`

## api/

- `workbench.php`

## app/about/

- `page.jsx`

## app/

- `account.css`
- `icon.svg`
- `layout.jsx`
- `market.css`
- `not-found.jsx`
- `page.jsx`
- `release.css`
- `robots.js`
- `sitemap.js`
- `solutions.css`
- `style.css`
- `urban.css`

## app/account/

- `page.jsx`

## app/admin/

- `page.jsx`

## app/ads.txt/

- `route.js`

## app/agents/

- `page.jsx`

## app/ai-tools/

- `page.jsx`

## app/api/hub/[...route]/

- `route.js`

## app/api/market/

- `route.js`

## app/api/waris-catalog/

- `route.js`

## app/blog/[slug]/

- `page.jsx`

## app/blog/

- `page.jsx`

## app/contact/

- `ContactForm.jsx`
- `contact.css`
- `page.jsx`

## app/library/[slug]/

- `page.jsx`

## app/library/

- `page.jsx`

## app/marketplace/[id]/

- `page.jsx`

## app/orders/

- `page.jsx`

## app/privacy/

- `page.jsx`

## app/requests/

- `page.jsx`

## app/saved/

- `page.jsx`

## app/search/

- `page.jsx`

## app/sellers/[handle]/

- `page.jsx`

## app/services/

- `page.jsx`

## app/store/

- `page.jsx`

## app/studio/

- `page.jsx`

## app/terms/

- `page.jsx`

## app/tools/[slug]/

- `page.jsx`

## app/tools/

- `page.jsx`

## components/

- `AccountForm.jsx`
- `Art.jsx`
- `BlogAd.jsx`
- `Bookmarks.jsx`
- `Cards.jsx`
- `Chip.jsx`
- `Chrome.jsx`
- `ContactLinks.jsx`
- `Marketplace.jsx`
- `MarketplaceDetail.jsx`
- `Offers.jsx`
- `Orders.jsx`
- `ProductGallery.jsx`
- `ProductRequests.jsx`
- `Purchase.jsx`
- `Sample.jsx`
- `Saves.jsx`
- `SearchHub.jsx`
- `SellerStorefront.jsx`
- `Shelf.jsx`
- `Storefront.jsx`
- `Studio.jsx`
- `TryDemo.jsx`
- `WarisStore.jsx`
- `Workbench.jsx`
- `catalog.js`
- `waris.css`

## db/migrations/

- `001_accounts.sql`
- `002_market.sql`

## db/

- `roles.sql`
- `supabase.sql`

## docs/

- `SRS-v2.md`
- `SRS-v4.md`
- `Store-SRS.md`
- `demo.webp`
- `file-structure.md`
- `keywords.csv`
- `openapi.yaml`
- `previous-release.md`
- `registration-audit.md`
- `requirements.md`
- `upgrade-gap.md`

## docs/release/

- `Urbannexcart-SRS-4.1.docx`
- `Urbannexcart-SRS-4.1.pdf`
- `audit.md`

## lib/

- `automation.js`
- `catalog.js`
- `guides.js`
- `image-resize.js`
- `market.js`
- `meta.js`
- `roles.mjs`
- `seller-guides.js`
- `store-samples.json`
- `unique-products.mjs`
- `waris-catalog.mjs`
- `waris-store.mjs`

## lib/server/

- `accounts.mjs`
- `gateways.mjs`
- `listings.mjs`
- `market-helpers.js`
- `purchases.js`
- `storage.js`
- `supabase.mjs`
- `verification.mjs`

## public/art/

- `automation.webp`
- `hero.webp`
- `inbox.webp`
- `onboarding-kit.webp`
- `onboarding.webp`
- `prompts.webp`

## public/demos/

- `folio.html`
- `stock.html`

## public/

- `mark.svg`
- `urbannexcart.webp`

## public/shots/

- `folio0-sm.webp`
- `folio0.webp`
- `folio1-sm.webp`
- `folio1.webp`
- `folio2-sm.webp`
- `folio2.webp`
- `stock0-sm.webp`
- `stock0.webp`
- `stock1-sm.webp`
- `stock1.webp`
- `stock2-sm.webp`
- `stock2.webp`

## public/waris/art/

- `automation.webp`
- `dashboard.png`
- `folio.png`
- `hero.webp`
- `inbox.webp`
- `onboarding.webp`
- `portfolio.png`
- `prompts.webp`
- `proposal.png`
- `quote.png`
- `stock.png`

## public/waris/demos/

- `folio.html`
- `stock.html`

## public/waris/fonts/

- `dm-sans-400.woff`
- `dm-sans-700.woff`
- `dm-sans-OFL.txt`
- `manrope-400.woff`
- `manrope-700.woff`
- `manrope-OFL.txt`

## public/waris/

- `mark.svg`

## scripts/

- `database.mjs`
- `file-structure.mjs`
- `package.py`
- `seed-roles.mjs`

## tests/

- `accounts.test.mjs`
- `catalog.test.mjs`
- `check.mjs`
- `gateways.test.mjs`
- `market.mjs`
- `staging.sh`
- `store.test.mjs`
- `supabase.test.mjs`
- `wordpress-smoke.php`

## vite-store/

- `index.html`
- `package.json`
- `vite.config.mjs`

## vite-store/vite/

- `main.jsx`

## wordpress/

- `WP-Foundation-Waris.zip`

## wordpress/waris-hub/

- `README.md`
- `store.css`
- `store.js`
- `waris-hub.php`

## wordpress/waris-hub/art/

- `automation.webp`
- `dashboard.png`
- `folio.png`
- `hero.webp`
- `inbox.webp`
- `mark.svg`
- `onboarding.webp`
- `portfolio.png`
- `prompts.webp`
- `proposal.png`
- `quote.png`
- `stock.png`
- `urbannexcart.webp`

## wordpress/waris-hub/data/

- `catalog.json`
- `guides.json`
- `pages.json`
- `services.json`
- `tools.json`

## wordpress/waris-hub/demos/

- `folio.html`
- `stock.html`

## wordpress/waris-hub/docs/

- `supabase.sql`

## wordpress/waris-hub/includes/

- `checkout.php`
- `marketplace.php`
- `offers.php`
- `payments.php`
- `product.php`
- `proofs.php`
- `reports.php`
- `review.php`
- `setup.php`
- `store.php`
- `studio.php`

## wordpress/waris-hub/package/

- `woo-safepay-gateway.zip`
- `wp-foundation.zip`

## wordpress/waris-hub/tests/

- `staging-check.php`

## wordpress/wp-foundation/

- `OPERATING-GUIDE.md`
- `functions.php`
- `style.css`
- `theme.json`

## wordpress/wp-foundation/fonts/

- `dm-sans-400.woff`
- `dm-sans-700.woff`
- `dm-sans-OFL.txt`
- `manrope-400.woff`
- `manrope-700.woff`
- `manrope-OFL.txt`

## wordpress/wp-foundation/parts/

- `footer.html`
- `header.html`

## wordpress/wp-foundation/patterns/

- `article-grid.php`
- `call-to-action.php`
- `content-media-split.php`
- `faq.php`
- `features-grid.php`
- `hero-centred.php`
- `hero-image-led.php`
- `hero-split.php`
- `section-introduction.php`
- `testimonial.php`
- `trust-row.php`

## wordpress/wp-foundation/templates/

- `404.html`
- `archive.html`
- `index.html`
- `landing.html`
- `page.html`
- `search.html`
- `single.html`
