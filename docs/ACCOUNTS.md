# Registration, authorization and API

## Account journey

Use /studio for sign-in, /studio?signup=1 for the default buyer or /studio?signup=seller to start a seller profile. /account redirects to /studio. The preselection can be changed. Buyer, Seller / Creator and Buyer + Seller are public. Both seller types can use buyer tools. Staff assignment is absent from registration. Previous Google subjects can still sign in. Linking new Google identities requires a future verified enrollment flow.

Send JSON to POST /api/market with matching Origin, X-Waris set to 1, Content-Type application/json, and same-origin cookies. New signup body follows. Never commit real passwords or links.

```json
{
 "action":"signup","accountType":"both","name":"demo_creator","displayName":"Demo Creator",
 "email":"demo@example.org","emailType":"personal","entity":"company","organization":"Demo Studio",
 "professionalRoleIds":["6","11","20"],"terms":"yes","sellerPolicy":"yes",
 "password":"<use a new private password>","confirmPassword":"<repeat that password>"
}
```

| Field | Rule |
|---|---|
| accountType | buyer, seller or both. Protected staff or account status keys are rejected. |
| name, displayName | Lowercase unique public handle, letter then 3–23 letters, digits or underscores. Display name is 2–70 characters. |
| email, emailType | One mandatory unique address, trimmed and lowercased. emailType is empty, personal or organization. Ownership follows verification only. |
| entity, organization | Empty, individual, freelancer, agency or company. Last two require a 2–100 character name. |
| professionalRoleIds | Array of distinct string IDs from wordpress/waris-hub/data/professions.json. At least one for both seller types. ID 35 requires otherRole of 2–70 characters. |
| Optional profile | country, years (0–99), HTTPS website, github, linkedin. Bio, skills, portfolioUrl, headline and public contact options use the existing profile action. |
| Password | 12–128 characters including uppercase, lowercase, number and symbol. Confirm exactly. Server stores a salted scrypt digest. |
| Consent | terms=yes and sellerPolicy=yes for either seller type. Server records timestamps. |

## Endpoint contract

| Action or read | Behavior |
|---|---|
| signup | Validates the request, saves a pending account, sends a 20-minute link. Response contains message only. |
| verify | token and current password. A successful single use sets verifiedAt and activates sign-in. |
| login, google, logout | name may be email or handle. Password login returns the permitted workspace. google accepts a prior linked credential. Logout clears the 12-hour session. |
| resend, forgot, reset | Send email to request a new link. Reset requires token, password and confirmPassword. Successful reset revokes the session. |
| identity | Full replacement of editable identity fields and linked professions, including optional fields. Read the workspace before editing. Email address, handle and type of account are immutable here. |
| profile | Public seller information. WhatsApp requires opt-in and operator verification before it is shown on an approved listing. |
| apply-seller | A verified buyer sends editable identity fields, one or more professions and sellerPolicy=yes. The same account becomes both with seller review pending. |
| seller-decision | Administrator sends id, reason and value approved, rejected or pending. Only an active approved seller can upload or propose. |
| assign-staff | Administrator sends id, reason and value moderator, support, content or empty to remove. One internal assignment per verified user. |
| change-status | Administrator sends id, reason and active, restricted, suspended or deactivated. Blocking revokes sessions. Staff actions are recorded. |
| Multipart submission | ZIP, cover and screenshots with rights confirmation. Workbench validates metadata. New records enter Pending. Submit test payment details only in isolated QA. |
| update, withdraw, review | A seller may update their own product for re-review. Owner or admin withdraws. Moderator or administrator reviews another seller’s listing with id, status and note. |
| buyer-request, propose, close-buyer-request | Publish a public brief. Approved sellers may quote. Owner or administrator can close it. |
| request, respond, close | Owner-scoped enquiry and answer. Authorized staff review is retained. Avoid sensitive data. |
| report, resolve-report | Visitor reports an approved listing. Reviewer decides with reason. |
| checkout, proof, correct-payment, confirm-payment, cancel-order | Existing direct-order path. New checkout requires the server gate. No live transactions tested. Existing proof and download checks remain. |
| delete-account | Existing order references, administrator status and listing ownership limit removal. Linked roles are removed with the account. |
| GET /api/market | Session-aware workspace or anonymous ready state. Staff fields are scoped by capability. |
| GET query keys | catalog=1 with q/category, product=id, seller=handle, requests=1 and media=id for public discovery subject to visibility. file=id is owner/admin only. Receipt and paid download use receipt or download with the order ID under participant checks. |

Success is JSON except binary reads. Error JSON contains error. Expected failures include 400 bad or expired links, 401 missing session or invalid credentials, 403 permission or origin, 404 missing or hidden, 409 conflict or duplicate, 413 size, 415 media type, 422 validation, 429 throttling and 503 missing infrastructure.

## Permissions

| System role | Allowed | Boundaries |
|---|---|---|
| Buyer | Browse, local saves, briefs, reports, own orders and requests | No seller submission |
| Seller / Creator | Buyer features and own listings, profile and proposals after review | No self-approval |
| Buyer + Seller | One dashboard with both sets of actions | Review still required |
| Moderator | Listing and report decisions with reasons | No role management, bank data, private archive or operator access |
| Administrator | Deployment-selected operator, people, restricted status, review, recent audit | Cannot grant the operator identity using a profile |
| Support Agent | Assignment recorded | Ticket workflow deferred. No elevated operations yet |
| Content Manager | Assignment recorded | Next.js CMS deferred. WordPress editor permissions are separate |

Legacy users without accountType retain their former capabilities. They need a staged identity backfill before uniform restrictions. Credentials, raw tokens and private email addresses are excluded from public seller payloads. New role titles are public on eligible profiles. Distinct product IDs are retained even where titles match.

## Role directory

1. Full-Stack Developer
2. Frontend Developer
3. Backend Developer
4. MERN Stack Developer
5. MEAN Stack Developer
6. React Developer
7. Next.js Developer
8. Node.js Developer
9. PHP Developer
10. Laravel Developer
11. WordPress Developer
12. Shopify Developer
13. Python Developer
14. Java Developer
15. Mobile App Developer
16. Flutter Developer
17. Android Developer
18. iOS Developer
19. AI / Machine Learning Developer
20. AI Automation Specialist
21. SaaS Developer
22. Software Engineer
23. UI/UX Designer
24. Graphic Designer
25. Web Designer
26. Database Developer
27. DevOps Engineer
28. Cybersecurity Specialist
29. SEO Specialist
30. Digital Marketing Specialist
31. Automation Developer
32. No-Code / Low-Code Developer
33. Technical Writer
34. Software Product Creator
35. Other
