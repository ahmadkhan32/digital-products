# Urbannexcart 4.3

The written 4.3 brief defines the services and branding release. The attached 4.2 PDF supplies compatibility, security and SDLC requirements. This release keeps existing route slugs, products, accounts, orders, private files and WordPress boundaries.

| Requirement | Implementation |
| --- | --- |
| Main navigation and shared branding | Compact navy header with the footer?s brand color, desktop Marketplace, Services and Tools menus, and a mobile menu beneath the header |
| Account navigation | Buyer and seller links reflect the session?s server-authorized capabilities. Admin links use the existing operator gate. |
| Technology services | One shared services catalog feeds the overview, three division pages, PHP brief generator and existing enquiries. The seven existing package identifiers remain valid. |
| Categories and plans | Existing marketplace categories have one source of truth. Each service division has packages, subcategories and quote links. |
| Administration | The workspace exposes the existing moderation, listings, reports and settings, plus a private user directory and a service enquiry queue. Prices and catalog edits continue through the repository. |
| Supabase | The existing production configuration and migration contract are preserved. Use db/supabase.sql and scripts/database.mjs for a controlled import and parity check. |

Production email, payment and database activation depend on the operator?s configured projects and credentials. Staff MFA, expanded operational reporting and the 4.2 commerce roadmap are outside this release.

## Release and rollback

Run the repository tests, check all three service pages and prepare a test brief. Verify account menu links and dropdown keyboard behavior at desktop and mobile sizes. Push a fast-forward commit and confirm its identifier on the Vercel production deployment. For a UI-only rollback, redeploy the previously verified revision. If the data backend changes separately, follow the existing backup, parity and rollback procedure.
