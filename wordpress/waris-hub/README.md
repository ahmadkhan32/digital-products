# Urbannexcart 4.1

This is a single uploadable WordPress plugin project. It includes the WP Foundation block theme, the official Safepay Checkout for WooCommerce installer, public starter assets and an English report. WordPress and WooCommerce run on your host. The package contains no production database, end-user accounts, payment credentials or paid customer files.

## Marketplace and WordPress

The Node application is the international seller portal. WooCommerce handles store-owned sales. Register, verify and pay third-party sellers through the linked marketplace. The WordPress account page includes direct links. Add [urbannexcart_account] elsewhere if needed.

A WooCommerce manager can mirror a seller listing by entering its marketplace product UUID in the approval panel. Confirm ownership, price, demo, destination and WhatsApp details. A third-party listing cannot take a local store payment, even without a UUID. Editing the seller submission clears approval. Reconcile earlier orders in the system that issued them.

The website directory in the complete delivery contains the Node source. Copy it to a separate development directory. Never configure credentials under a WordPress web root. The database installation SQL is website/db/supabase.sql. The smaller docs/supabase.sql only creates an optional daily report for WooCommerce.

## Quick start

1. Make a private HTTPS staging copy and back up files, database and WordPress salts. Use a WooCommerce-compatible WordPress installation, PHP 8.1 or newer, GD, OpenSSL and working mail and scheduled tasks. Enable WooCommerce first. Set PKR, your store address and timezone. Assign Cart, Checkout and My account under WooCommerce > Settings > Advanced. Save readable permalinks.
2. Under Plugins > Add Plugin > Upload Plugin, upload the complete outer ZIP once. Activate Urbannexcart. For an earlier Urbannexcart release, replace that plugin in staging after backing it up. Leave the existing theme in place if desired.
3. Open Urbannexcart. Install the bundled theme if needed, then activate it from Appearance > Themes. The automatic installer never overwrites an installed theme. If host permissions prevent installation, extract package/wp-foundation.zip locally and use Appearance > Themes > Add Theme > Upload Theme. Existing block edits can override templates.
4. Enter a store support number using international digits only and a support email. Choose pages, optional demos and guides. Select the homepage option only if you want to switch the site's homepage. Verify the generated URLs. Add the Products and Seller Studio pages to your menu if using a different theme. No original Vercel address or GitHub branch is changed.
5. Under Urbannexcart > Payments, use one or both methods below. Review assigned privacy, terms and refund pages. Exclude cart, checkout, account, Seller Studio, order confirmation, admin-post.php and gateway callbacks from caching. Product pages contain form tokens. Refresh the page cache regularly or exclude those pages too.
6. Add a real product and test both unpaid and paid delivery before opening sales. Open docs/Urbannexcart-SRS-4.1.pdf for the walkthrough and verification results.

## Bank transfer

Go to WooCommerce > Settings > Payments > Take offline payments > Direct bank transfer. Enable it. Enter the verified store account title, bank name, and an account number or IBAN. Suggested checkout description: “Use your order number for the transfer. Upload your payment slip after placing the order. We release files after verifying the deposit.” Confirm the details in both the customer email and the order page.

The customer chooses a plan, completes WooCommerce checkout and places the order. The bank instructions and payment slip form follow. A registered buyer can return under My account > Orders > View. Guests should use their private order confirmation link, complete the WooCommerce email verification if prompted, and enter their checkout email in the form. Do not share that link. Use the default order confirmation template with Additional information enabled, or the classic WooCommerce thank-you hooks.

Under Urbannexcart > Payment slips or WooCommerce > Urbannexcart payment slips, open Review and View private slip. Match the exact settled amount, transaction reference and date in your bank. Check the confirmation box and select Confirm payment and release order only after reconciliation. The store can request a replacement slip. A customer note includes the correction reason and order link. Review the queue even if email delivery fails. Never mark an unpaid order paid in the WooCommerce order editor. Staff with order permissions can override statuses outside this workflow.

## Safepay

In Urbannexcart > Payments install the bundled extension if absent. Activate Safepay Checkout for WooCommerce from Plugins. Check for updates and avoid duplicate gateway plugins. Set Sandbox under WooCommerce > Settings > Payments > Safepay. Enter a matching API key, merchant secret and webhook secret. Register the exact HTTPS webhook URL displayed by the extension for all events. Enable the method. Confirm a real sandbox success, failure and cancellation plus the order amount, transaction record, delayed callback, customer email and file permissions. Production needs its own credentials and webhook registration. Never place keys in a file in this project, browser code or a chat.

## Products and sellers

- Give a trusted WordPress user the Urbannexcart Seller role. Sign in at Seller Studio. Provide a public business name, consent and international WhatsApp number, a price, product details, one original cover and three to five original screenshots with descriptions. Each image may be JPG, PNG or WebP up to 2 MB and 16 megapixels. Allow at least 16 MB for the entire POST. Deliver paid files privately to a reviewer.
- A seller's edits pause sales pending review. For the store’s own products only, use the following local checkout steps. Under Products, review rights, files, contact information and licence terms. Set Simple product, Virtual and Downloadable. Add a regular price and attach protected files in WooCommerce. In Urbannexcart release and pricing, approve and publish. For an existing ordinary simple product, tick List this simple downloadable product in Urbannexcart and choose the category first. Set the WooCommerce product category separately when relevant.
- Choose a base name plus up to two optional plans, each with a unique name, full price and terms. Each licence delivers the same file set. Use separate products for different files. Existing cart items stay in the cart. Changing plans replaces the same product. Cart and order amounts use WooCommerce taxes and applicable discounts. Managed checkout accepts only bank transfer or Safepay, and requires a positive PKR total.
- Seller WhatsApp is a public, buyer-initiated link with the product name and URL. It sends nothing automatically. An unconfigured listing falls back to the store contact. Payment goes to the store, with no automatic seller split or escrow. No recurring billing, AI metering or automatic seller signup is included.
- All 16 samples are previews. Use a new, privately stored release for paid orders. Old public demo archives may remain available in Git history. Remove obsolete free folders when upgrading manually.

## Data and operations

WooCommerce handles orders, accounts and downloads. Activation or upgrade creates one local table with your prefix and the name wdh_transfer_proofs. Do not run PostgreSQL against WordPress. Images are re-encoded, encrypted with the form details using AES-256-GCM and bound to the order. Keep the original WordPress secure-auth salts in a protected backup. Changing them makes older slips unreadable. The scheduled task clears private payloads 30 days after verification, rejection or closure. Pending cases remain available for review. Order ID, timestamps, state and reference fingerprint can remain until permanent order deletion. Review your privacy policy, backup retention and handling of access and erasure requests. Check hosting database packet limits if large images fail.

Supabase is optional. Run docs/supabase.sql once in the project's SQL Editor as the owner. Use a fresh table name as supplied in a project dedicated to one store. In WordPress open Urbannexcart > Daily sales, choose the payment date and Generate SQL. Copy the generated daily upsert into Supabase SQL Editor. It replaces the day's totals if repeated. No Supabase connection, key, scheduled sync, buyer records or receipts are needed. Re-export dates after itemized refunds. Reported sales exclude tax, shipping, fees and unallocated order-level refund adjustments.

Optional staging check from the WordPress root with WP-CLI installed

    wp eval-file wp-content/plugins/waris-hub/tests/staging-check.php

For rollback, pause sales, reconcile open payments, preserve orders and restore the prior theme and navigation. Resolve or unpublish Urbannexcart products before deactivation because a standard WooCommerce listing may otherwise become purchasable without plan controls. Deactivation preserves data. Never overwrite newer orders when restoring backups.

## Source and credits

WordPress baseline from https://github.com/ahmadkhan32/digital-products/tree/9d37cf7b7c8c882a41cad5f0fd7127b2f3eafdd2/wordpress
Urbannexcart code and WP Foundation are GPL-2.0-or-later. Bundled font licences are inside the theme. Public samples and artwork came from the supplied project. Review rights before redistribution.
Official Safepay Checkout for WooCommerce 2.3.1, GPL-2.0-or-later, supplied unmodified in package/woo-safepay-gateway.zip. See https://wordpress.org/plugins/woo-safepay-gateway/ for updates and merchant documentation.

## Urbannexcart release notes

The site on Vercel uses the private marketplace database. This plugin runs separately on WordPress and uses WooCommerce accounts, payment methods and orders. It does not copy Vercel accounts or private files. Keep the plugin folder name waris-hub to preserve upgrades. Remove the old free directory if replacing files through FTP. Review existing imported pages manually because setup preserves your edits. Set your WordPress site title to Urbannexcart under Settings > General.

Use protected WooCommerce storage and force downloads or server-assisted delivery. Never put a paid file in the public Media Library, GitHub or the theme directory. Test anonymous access and unpaid access on your own host. Publish only a separate preview URL for each product. The supplied transparent logo appears in the WP Foundation navigation and footer.

The Vercel edition supports a manual AdSense unit on individual blog articles. No ad script is included in WordPress. Keep checkout, product, account and receipt views free of advertising.
