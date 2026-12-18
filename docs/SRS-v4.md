# Urbannexcart SRS v4.0
18 December 2026

## Workspace for GPT-6 Astra

Start from the repository root. Read [registration-audit.md](registration-audit.md) for the baseline and [file-structure.md](file-structure.md) for the tracked paths. The customer application is Next.js with a Node API and a PHP workbench. Treat the Vite and WordPress directories as separate distributions. Preserve URLs, IDs, private data, demos and direct payment review. Use the retail name Urbannexcart in customer copy. Keep internal compatibility keys.

## Registration and profile contract

1. Use the same AccountForm from /studio?mode=signup and the Account tab. Display three choices from lib/roles.mjs. A buyer can skip roles. Both seller options require one or more. The keyboard selector filters the 35 entries, supports arrows, Enter, Backspace and Escape, and renders removable tags. Other needs a distinct professional title.
2. Require display name, unique lowercase username, unique email, matching 12–128 character passwords with mixed case, a digit and symbol, and acceptance of Terms and Privacy. Personal and Organization / Business are optional email classifications. The domain conveys no authority. Require an organization name only for Agency, Company and Organization.
3. Create separate userProfessionalRoles records keyed by userId and professionalRoleId with a conditional manifest write. Replace only this user's links during edits. Remove those links on deletion. Never let selected labels set permissions. The exact seed list lives in lib/roles.mjs and generates db/roles.sql.
4. Send an eight-digit code when delivery is configured. An unverified person can sign in, edit details, correct an address and request another code. With no delivery provider, show a pending state. Keep local codes outside Git and out of HTTP responses. Check expiration, five guesses, a one-minute resend delay and single use. Prevent public visibility, sales, messages and new orders until verified. Existing accounts without an email retain access until they opt into verification.
5. Public seller output includes professional labels, name, skills, bio, links and approved products. Do not return registration emails, email types, organization metadata, salts, pending codes, session tokens or password hashes. Buyers have no public seller page.

## Access matrix

| Action | Buyer | Seller or combined | Staff |
|---|---|---|---|
| Browse, search, run demos, save locally | Yes | Yes | Yes |
| Place an order or a request after verification | Yes | Yes | Own account |
| Manage own products and submit proposals | No | After verification | Separate seller capability |
| Review products or resolve reports | No | No | Designated administrator only, no self-approval |
| Confirm a receipt | No | Own order as seller | No generic override |
| Assign staff at signup | Never | Never | Never |

The only deployed staff grant is a server-configured administrator ID. Moderator, support and editorial permissions, a staff console and audited role assignment remain future scope.

## API and storage

Use GET /api/market for the private workspace, ?session=1 for the signed-in indicator, ?catalog=1 for approved products, ?seller=handle for public labels and ?requests=1 for briefs. All writes require the matching Origin and X-Waris header with value 1. POST JSON actions include signup, login, logout, identity, verify-email, resend-code, profile, buyer-request, propose, request, respond, update, review, report, resolve-report and delete-account. A multipart form creates a listing or provides proof. Return 401 for missing authentication, 403 for denied actions, 409 for duplicates, 422 for validation failures and 429 for throttling.

The signup fields are action, name, displayName, accountType (buyer, seller or both), professionalRoleIds (numeric array), otherRole, emailType (personal, organization or null), email, password, confirmPassword, accepted (boolean), classification, organizationName, country, years, bio, skills, portfolioUrl, github and linkedin. Identity replaces the editable fields as a complete set and takes its account ID from the session. Use profile for the seller headline, contact note and WhatsApp consent.

## Deployment, tests and SDLC

- Plan and design from the linked inventory. Build small changes using the existing API and shared role list. Handle data changes separately from the UI.
- Check npm ci, npm test and npm run build with Node 22. For isolated browser and route tests set WARIS_LOCAL=1, LOCAL_MAILBOX=1 and LOCAL_PHP=1 before building. Start PHP and Next on 127.0.0.1 ports 8081 and 3000. Run node tests/check.mjs and node tests/market.mjs. Only use disposable local data. Mailbox files are private synthetic codes. A local reviewer session can enable the optional two-account moderation branch.
- Local evidence for this revision covers 21 tests, the PostgreSQL constraints and repeatable seed, 41 sitemap pages, six tools, owner and admin gating, approval, proposal, role edit, verification replay, login and deletion. Chromium exercised 320, 390, 1055 and 1440 px layouts. No live payment or real email was sent.
- Before publishing, check the deployment hash and alias. Confirm the private store, email provider and administrator separately. Check /studio?mode=signup, /store and /api/market. Avoid real orders as a smoke test. Watch storage conflicts, signup failures and mail bounces.
- Back up the manifest and private objects before a data migration. Rehearse db/migrations/001_accounts.sql then db/roles.sql in staging. Copy IDs, reconcile legacy accounts, roles and owner counts, test restore and add a database adapter before any cutover. This schema is a tested target only. The current API uses private Blob.
- To revert safely, pause writes and snapshot current data. Revert the UI while keeping the new storage fields and role checks. A full rollback to the baseline can drop userProfessionalRoles on a write and remove seller restrictions. Do not reopen writes until data and permissions are reconciled.
- Further work includes end-to-end mailbox delivery, password recovery, distributed throttling, staff audit history, complete relational persistence and operational monitoring. Hosted escrow, payouts and paid AI require separate releases.
