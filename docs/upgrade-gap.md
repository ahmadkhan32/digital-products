# Urbannexcart implementation plan

The reviewed starting point is GitHub c5c8ab0, including its preceding account change. The supplied v4 document describes an earlier pilot. This release preserves the existing routes, account IDs, permissions and files.

| Priority | Existing implementation | Change or boundary |
|---|---|---|
| P0 | AccountForm, accounts.mjs and 35 role definitions exist. Verification depends on an unconfigured email service. | Reuse the components, test role updates and preserve verified-only actions. Require authenticated seller approval independently of occupation. |
| P0 | The Node API uses private Blob with optimistic writes. The database DDL is disconnected. | Add a Supabase adapter with transactional writes, separate role rows, one-time copy and a rollback export. Keep ZIPs and receipts in private Blob. |
| P0 | Only the seller-entered Stripe link and bank review operate on PKR. | Add USD, Stripe Checkout and PayPal Orders with server reconciliation. Retain seller-direct links and private receipt review. Never release on a browser redirect alone. |
| P1 | Header crops the existing transparent image. Store cards do not show direct demo and contact controls. | Use the original art with a light navigation surface and a contrasting footer. Expose the available actions per listing. |
| P1 | A separate WordPress distribution has older branding and WooCommerce settings. | Package the upgraded site source and database with a single installable plugin. Keep server source outside the served plugin via protected packaging. |
| P2 | Old prototype components and Vite preview coexist with Next.js. | Do not route them as a second shop. Provide a maintained inventory, setup, tests and deferred features. |
