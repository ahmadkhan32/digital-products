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
