# Waris Digital Hub

A Next.js and React library for freelance client work, with a PHP workbench, downloadable products, and original blog guides. The public demo is designed for the existing digital-products-website-teal Vercel project.

## Preview

![Waris Digital Hub homepage on desktop](docs/demo.webp)

## Product direction

Focus on **AI automation for freelancers and small studios**. Visitors can start with a client task, try a free calculator or simulation, and download a reusable file. The first product to test is the **n8n Workflow Starter Kit**. The two practice workflows use manual triggers and fictional records. Neither requires a model, email access or paid integration. The companion guide covers expected outputs and a failure case.

All six downloads in this edition are free. A possible paid edition could bundle an onboarding workflow, a checked client brief, a revision tracker and an agent testing worksheet. Validate it with a few real client projects before selling it. There is no checkout or paid access in the demo.

| Section | What visitors can do |
| --- | --- |
| Digital products | Filter six downloads across prompt packs, workflow templates, automation and AI agents. |
| Free tools | Try six PHP tools for prompts, agent instructions, triage, workflow planning, time savings and API costs. |
| AI agents | Learn a draft-only workflow, test English routing rules and download practice files. |
| Blog | Explore eight worked guides with links to the relevant download and tool. |
| Search and saved items | Find content across the site and store bookmarks in this browser. |

## Search strategy

[Download the keyword map](docs/keywords.csv) for 24 page topics with two queries each. These are editorial suggestions. Volume, CPC, traffic and keyword difficulty have not been measured.

Prioritize a coherent journey. Start with the guide for a first n8n inbox workflow, then the simulator, then the downloadable workflow kit. Review live search queries in Search Console after indexing. Improve the examples when several people ask the same question. Avoid publishing duplicate pages for small variations in wording.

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

The GitHub repository and the production domain must be connected in the same Vercel project. A push alone does not confirm deployment. After deployment check the production homepage for “Work smarter. Automate more.” Open the calculator and use its worked example. The expected output is 75 minutes per week and 2 weeks to break even. Open the featured kit ZIP and confirm the four files below are present. Check /sitemap.xml for the canonical production origin.

## Editing the site

- Change catalog items and form definitions in `lib/catalog.js`.
- Edit guides and worked examples in `lib/guides.js` and `lib/automation.js`.
- Replace download files under `public/downloads/`. The kit ZIP contains intake.md, brief-prompt.md, kickoff.md, and first-week.csv.
- Edit PHP validation and tool output in `api/workbench.php`.
- Change the production origin in `lib/meta.js` if the domain changes.
- Update the public contact channel and privacy page when the operator or data use changes.

The workbench produces rule-based drafts, simulations and calculations. It does not connect to a mailbox, send emails, or call a language model. The agent playbook explains how to test a human-reviewed workflow.


## QA

Run `node tests/check.mjs http://127.0.0.1:3000` against the local production frontend with the PHP server running. The script checks canonical URLs, example tool output, API errors and download availability. You can also supply the deployed origin to check the published site.
