# Public inventory before 4.1

The 18 December 2026 baseline was c5c8ab0. The public crawl covered the sitemap and supporting endpoints. It did not extract customer records, payment evidence or protected data. The first-party feed contained 16 distinct products and the seller feed had zero approved listings. The two authenticated probes returned 401. Two retired downloads returned 404 as expected.

| Route | HTTP | Page or response |
|---|---:|---|
| / | 200 | Digital product marketplace and tech guides |
| /about | 200 | About  ·  Urbannexcart |
| /account | 200 | Account and seller studio  ·  Urbannexcart |
| /admin | 200 | Admin review  ·  Urbannexcart |
| /agents | 200 | AI agent templates and automation tools  ·  Urbannexcart |
| /ai-tools | 200 | Affordable AI tools for freelancers  ·  Urbannexcart |
| /api/market?catalog=1 | 200 | Endpoint |
| /api/market?download=example | 401 | Endpoint |
| /api/market?receipt=example | 401 | Endpoint |
| /api/waris-catalog | 200 | Endpoint |
| /blog | 200 | Tech blog and practical guides  ·  Urbannexcart |
| /blog/build-a-draft-only-inbox-agent | 200 | Build a draft-only inbox triage agent  ·  Urbannexcart |
| /blog/build-an-ai-customer-support-agent | 200 | How to build an AI customer support agent with human review  ·  Urbannexcart |
| /blog/estimate-ai-api-costs | 200 | Estimate AI API costs for a client workflow  ·  Urbannexcart |
| /blog/estimate-automation-time-savings | 200 | Will this automation save you time?  ·  Urbannexcart |
| /blog/freelance-client-onboarding | 200 | From first inquiry to a usable client brief  ·  Urbannexcart |
| /blog/meeting-notes-to-action-items | 200 | Turn meeting notes into actions people can own  ·  Urbannexcart |
| /blog/n8n-ai-automation-for-beginners | 200 | Build your first n8n inbox workflow  ·  Urbannexcart |
| /blog/package-a-website-template | 200 | How to package a website template for a first-time buyer  ·  Urbannexcart |
| /blog/price-a-digital-product | 200 | How to price a digital product with a support budget  ·  Urbannexcart |
| /blog/sell-digital-products-in-pakistan | 200 | How to sell digital products and AI templates in Pakistan  ·  Urbannexcart |
| /blog/test-an-ai-email-agent | 200 | Test an AI email agent before it handles client requests  ·  Urbannexcart |
| /blog/write-a-freelance-proposal-with-ai | 200 | Write a freelance proposal with AI and keep scope clear  ·  Urbannexcart |
| /contact | 200 | Contact  ·  Urbannexcart |
| /downloads/quote-calculator.zip | 404 | Urbannexcart |
| /library | 200 | Digital products  ·  Urbannexcart |
| /library/client-onboarding-kit | 200 | Client Onboarding Kit  ·  Urbannexcart |
| /library/freelance-ai-prompt-pack | 200 | Freelancer AI Prompt Pack  ·  Urbannexcart |
| /library/freelance-portfolio-template | 200 | Studio Portfolio Template  ·  Urbannexcart |
| /library/inbox-triage-agent | 200 | Inbox Triage Agent Playbook  ·  Urbannexcart |
| /library/inventory-erp-demo | 200 | Inventory & Reorder ERP Starter  ·  Urbannexcart |
| /library/meeting-to-action-prompts | 200 | Meeting-to-Action Prompts  ·  Urbannexcart |
| /library/n8n-starter-kit | 200 | n8n Workflow Starter Kit  ·  Urbannexcart |
| /library/quote-calculator | 200 | Project Quote Calculator  ·  Urbannexcart |
| /library/saas-dashboard-ui-kit | 200 | SaaS Dashboard UI Kit  ·  Urbannexcart |
| /library/weekly-status-template | 200 | Weekly Status Template  ·  Urbannexcart |
| /orders | 200 | My orders  ·  Urbannexcart |
| /privacy | 200 | Privacy  ·  Urbannexcart |
| /requests | 200 | Post a digital product request  ·  Urbannexcart |
| /robots.txt | 200 | Endpoint |
| /saved | 200 | Saved resources  ·  Urbannexcart |
| /search | 200 | Search the hub  ·  Urbannexcart |
| /services | 200 | Template, n8n & AI agent setup services  ·  Urbannexcart |
| /sitemap.xml | 200 | Endpoint |
| /store | 200 | Digital products, software demos and AI tools  ·  Urbannexcart |
| /studio | 200 | Account and seller studio  ·  Urbannexcart |
| /studio?mode=signup | 200 | Account and seller studio  ·  Urbannexcart |
| /terms | 200 | Terms & Conditions  ·  Urbannexcart |
| /tools | 200 | Free productivity tools  ·  Urbannexcart |
| /tools/agent-brief | 200 | Agent Brief Builder  ·  Urbannexcart |
| /tools/api-cost-calculator | 200 | AI API Cost Calculator  ·  Urbannexcart |
| /tools/inbox-simulator | 200 | Inbox Triage Simulator  ·  Urbannexcart |
| /tools/prompt-builder | 200 | Prompt Builder  ·  Urbannexcart |
| /tools/savings-calculator | 200 | Automation Savings Calculator  ·  Urbannexcart |
| /tools/workflow-planner | 200 | Automation Planner  ·  Urbannexcart |
| /urbannexcart.webp | 200 | Endpoint |
| /waris/demos/folio.html | 200 | Arc Studio • Portfolio template |
| /waris/demos/stock.html | 200 | Ledgerleaf • Inventory sandbox |
| /waris/free/quote-calculator.zip | 404 | Urbannexcart |
