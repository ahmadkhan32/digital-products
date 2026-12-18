# UrbanNexCart · pre-change gap report | 18 December 2026
Baseline ahmadkhan32/digital-products @ a0ff3e0f64673d604800ede4f5d382679f62d9e4. All 214 Git blobs verified. Compare the companion inventory and public extract against the supplied registration SRS v4. Homepage already identifies UrbanNexCart. The older Waris pilot narrative understates current commerce functionality.

| Priority | Evidence | Decision before implementation |
|---|---|---|
| P0 | components/Studio.jsx Auth and app/api/market/route.js use a handle, scrypt password and server session. Google creates a user on first login. No verified email workflow or occupation links. | Extend the current account endpoint. Require verified mail for new accounts. Preserve existing handles, Google subjects and files. Prevent the OAuth path bypassing onboarding. |
| P0 | Seller actions assume every session can publish. Administrator bootstrap is by environment ID. | Check capabilities again on the server. Separate user status, seller review, listing state and staff rights. Never trust client staff fields. |
| P0 | lib/server/storage.js uses a Blob document and optimistic writes. Other hub and PHP modules have different data models. | Add user-to-role records without changing store. Supply a distinct staging migration. Take a backup and verify ownership before any future cutover. |
| P0 | Purchases, receipts, downloads and the WordPress commerce plugin predate this revision. | Preserve records. No new processor, payout, credits or checkout activation. Verify commercial configuration separately. |
| P1 | /account and /studio resolve to the same workspace. /orders uses Purchase. Older Orders and alternate clients are potential divergent paths. | Use one web registration form, preserve redirect and public URLs. Keep unproven legacy modules until consumer audit. |
| P1 | Home, store, blog and seller profiles provide disconnected discovery. Branding differs in the block theme. | Improve search, role discovery, readable mobile cards and supplied transparent logo. Deduplicate by identity without merging distinct sellers with the same title. |
| P1 | 41 sitemap entries plus additional public paths checked. /ads.txt returned 404. Blog-only ad integration exists. | Keep ads optional. Supply actual publisher data after account approval. No placeholder earnings claims or invented IDs. |
| P2 | Two top-level ZIPs and a nested installer duplicate release sources. | Regenerate the embedded installer from the updated theme. Distribute current packages, retire stale release copies, retain historical originals in Git. |
| P2 | Full staff work queues, durable notifications, analytics and full transactional migration need wider rollout. | Record remaining acceptance work with testable release gates. |

Coverage is bounded by public navigation and sitemap, rendered HTML and the pinned tree. Dynamic browser-only states, external systems and private dashboards cannot be inferred from HTTP 200. No live signups, transactions, protected records or writes were attempted.
