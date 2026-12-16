# Waris Digital Hub

A Next.js and React library for freelance client work, with a PHP workbench, downloadable products, and original blog guides. The public demo is designed for the existing digital-products-website-teal Vercel project.

## Demo walkthrough

The preview follows the homepage, category filters, agent download, PHP calculator, and a field guide in a local production build.

![Waris Digital Hub demo walkthrough](docs/demo.webp)

## Product direction

Start with the **Client Onboarding Kit for Freelancers**. A solo designer or studio can use one purchase to turn a vague inquiry into an approved brief. The free edition includes an intake form, a brief prompt, a kickoff agenda, and a first-week tracker. A future paid edition could add role-specific questionnaires, a filled proposal, revision logs, and walkthroughs. Validate demand with real users before choosing a price. All four products in this demo are free.

| Section | What visitors can do |
| --- | --- |
| Library | Filter prompt packs, workflow templates, and AI agent playbooks. Preview and download editable files. |
| Free tools | Build a prompt, define a draft-only agent brief, or estimate automation payback. PHP runs the calculations and assembles the templates. |
| Blog | Follow four worked examples, with links to the companion download and tool. |
| Search | Find products, guides, and tools by task across the whole hub. |

## Search intent and page map

Use the primary phrase as a topic focus and the related phrases as questions to answer in the page copy. These are editorial keyword suggestions. Search volume, keyword difficulty, and CPC have not been measured.

| Page | Primary keyword | Related query | Intent |
| --- | --- | --- | --- |
| /library/client-onboarding-kit | freelance client onboarding kit | freelance client intake questionnaire template | Download |
| /blog/freelance-client-onboarding | how to onboard a freelance client | how to write a client brief from intake notes | Learn |
| /library/meeting-to-action-prompts | meeting notes prompt pack | client follow-up email prompt | Download |
| /blog/meeting-notes-to-action-items | turn meeting notes into action items | extract decisions and owners from meeting notes | Learn |
| /tools/prompt-builder | free AI prompt builder for freelancers | task audience format prompt generator | Use a tool |
| /library/inbox-triage-agent | inbox triage agent playbook | draft-only email assistant template | Download |
| /blog/build-a-draft-only-inbox-agent | how to build an inbox triage agent | test an AI email triage workflow | Learn |
| /tools/agent-brief | AI agent brief template generator | draft-only agent instructions builder | Use a tool |
| /library/weekly-status-template | weekly client status update template | freelance project update example | Download |
| /tools/savings-calculator | automation time savings calculator | automation break-even calculator | Calculate |
| /blog/estimate-automation-time-savings | how to calculate automation time savings | include review time in automation ROI | Learn |

After launch, use Search Console queries and page impressions to identify phrases the audience actually uses. Keep product pages focused on the download, tool pages on completing the task, and articles on the worked example.

## AdSense preparation

Google reviews the submitted site and publisher. It asks for original, relevant content, policy compliance, and easy navigation. The demo includes worked examples, useful tools, About, Contact, Privacy, canonical URLs, robots.txt, and a sitemap. It does not contain an ad script or a fabricated publisher ID. Approval is Google's decision.

Before applying, verify the production URL, replace illustrative examples with additional first-hand case studies where possible, and confirm the contact channel and privacy disclosures reflect your operation. Verify ownership through your own AdSense account. If ads are enabled later, update disclosures and configure the applicable consent requirements before serving them. Use the actual publisher ID supplied by your account.

- [AdSense eligibility](https://support.google.com/adsense/answer/9724)
- [Getting pages ready](https://support.google.com/adsense/answer/7299563)
- [Site ownership](https://support.google.com/adsense/answer/91205)

## Run locally

Use Node.js 22, npm, and PHP 8.2 or later. No database, credentials, or AI API key is required.

1. Run `npm ci`.
2. In one terminal, run `npm run php:dev`.
3. In another terminal, run `npm run dev`.
4. Open http://localhost:3000 and choose **Free tools**. The development server forwards workbench requests to PHP on port 8081.

For a production frontend build use `npm run build`. For a local end-to-end production build, start the PHP server and run `LOCAL_PHP=1 npm run build`, then `LOCAL_PHP=1 npm start`. The local rewrite is embedded at build time. Omit LOCAL_PHP on Vercel.

## Vercel deployment

Connect the existing Vercel project's Git settings to **ahmadkhan32/digital-products** with **main** as its production branch. Use the repository root, Next.js preset, npm, and Node.js 22. The committed Vercel configuration sets the build and output directory. The PHP endpoint uses the pinned community runtime vercel-php 0.9.0. Its upstream repository is archived. The endpoint also works on a standard PHP host, which would require routing the frontend's API URL there.

After deployment check the production homepage for “Put busywork on the shelf.” Open the calculator and use its worked example. The expected output is 75 minutes per week and 2 weeks to break even. Open the featured kit ZIP and confirm the four files below are present. Check /sitemap.xml for the canonical production origin.

## Editing the site

- Change catalog items and form definitions in `lib/catalog.js`.
- Edit guides and worked examples in `lib/guides.js`.
- Replace download files under `public/downloads/`. The kit ZIP contains intake.md, brief-prompt.md, kickoff.md, and first-week.csv.
- Edit PHP validation and tool output in `api/workbench.php`.
- Change the production origin in `lib/meta.js` if the domain changes.
- Update the public contact channel and privacy page when the operator or data use changes.

The workbench produces structured drafts and calculations. It does not connect to a mailbox, send emails, or call a language model. The agent playbook explains how to test a human-reviewed workflow.
