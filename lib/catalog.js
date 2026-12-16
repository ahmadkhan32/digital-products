export const categories = [
  'Prompt packs',
  'AI & automation',
  'Templates',
  'Software',
  'UI/UX Design',
]
export const subcategories = {
  Templates: [
    'React & Next.js',
    'HTML & CSS',
    'Notion Templates',
    'Landing Pages',
  ],
  Software: [
    'PHP Scripts',
    'CRM & ERP',
    'POS & Invoicing',
    'School & Inventory',
    'WordPress Plugins',
    'Utilities & Calculators',
  ],
  'AI & automation': [
    'n8n Workflows',
    'AI Agents & Chatbots',
    'API Integrations',
    'Business Automation',
  ],
  'Prompt packs': [
    'Proposal & Sales Prompts',
    'Support & Triage Prompts',
    'Coding & Build Prompts',
    'Content & SEO Prompts',
  ],
  'UI/UX Design': [
    'Figma UI Kits',
    'SaaS Dashboards',
    'Mobile App UI',
    'Landing Page Kits',
  ],
}
export const licenses = [
  'Commercial (single project)',
  'Extended (multi-client)',
  'MIT / Open source',
  'Personal use',
]
export const resources = [
  {
    slug: 'freelance-ai-prompt-pack',
    title: 'Freelancer AI Prompt Pack',
    category: 'Prompt packs',
    style: 'prompt',
    format: '12 prompts · MD',
    description:
      'Draft proposals, check scope, and follow up with clients using 12 editable prompts.',
    contents: [
      '12 prompts for discovery, proposals, delivery and handoff',
      'A reusable context block for project details',
      'A sample request with a draft and a quality checklist',
    ],
    use: 'Fill in the project context once and copy it above the prompt for your current task. Replace the brackets with redacted examples. Ask your assistant to mark unknowns and check every date before sharing the result.',
    sample:
      'A client requests a landing page by Friday. If the final copy is missing, use prompt 3 to identify the copy owner and the latest useful handoff date. Keep Friday as a requested date until those details are confirmed.',
    file: 'freelance-prompts.md',
    guide: 'write-a-freelance-proposal-with-ai',
    tool: 'prompt-builder',
  },
  {
    slug: 'n8n-starter-kit',
    title: 'n8n Workflow Starter Kit',
    category: 'AI & automation',
    style: 'automation',
    format: '2 workflows · ZIP',
    description:
      'Test inbox routing and weekly client reports with two editable n8n workflows.',
    contents: [
      'Two n8n JSON files with manual triggers and sample records',
      'A rule-based inbox sorter and a weekly report builder',
      'Setup guide with expected results and checks before connecting any apps',
    ],
    use: 'Unzip the download. In an empty n8n workflow, choose Import from File and select one JSON file. Review the code nodes, then run manually with the supplied examples. Each workflow works without credentials or a model. Nothing leaves the workflow for email or a spreadsheet.',
    sample:
      'The sample inbox has five messages. The request for extra pages is routed to scope review. The payment change and the unclear question are held for a person.',
    file: 'n8n-starter-kit.zip',
    guide: 'n8n-ai-automation-for-beginners',
    tool: 'workflow-planner',
  },
  {
    slug: 'inbox-triage-agent',
    title: 'Inbox Triage Agent Playbook',
    category: 'AI & automation',
    subcategory: 'AI Agents & Chatbots',
    style: 'agent',
    format: 'Markdown',
    version: '1.1.0',
    techStack: 'Markdown, Rule Table, Draft Agent',
    license: 'Commercial (single project)',
    supportPolicy: 'Community guide & simulator',
    demoType: 'triage',
    problemSolved:
      'Stops AI chatbots from promising unapproved deadlines or payment changes by forcing draft-only routing rules.',
    description:
      'Design a draft-only assistant that sorts client requests and flags uncertain cases.',
    contents: [
      'A routing table and a draft-only agent instruction',
      'Five labeled test messages with expected outcomes',
      'A reviewer checklist and a stop rule',
    ],
    use: 'Start with invented messages and a reviewer. Compare each suggested label to your expected label before using the worksheet on real work.',
    sample:
      '“Can we squeeze in two more pages?” belongs in scope review. The assistant can draft a clarifying question. Only the project owner can approve the change.',
    file: 'inbox-triage-agent.md',
    guide: 'build-a-draft-only-inbox-agent',
    tool: 'agent-brief',
  },
  {
    slug: 'client-onboarding-kit',
    title: 'Client Onboarding Kit',
    category: 'Templates',
    style: 'kit',
    format: 'ZIP · Markdown + CSV',
    description:
      'Turn an inquiry into a clear project brief, kickoff agenda, and first week of work.',
    contents: [
      'A six-question client intake form with an example response',
      'A brief-building prompt and a kickoff agenda',
      'An editable first-week tracker in CSV format',
    ],
    use: 'Send the intake questions after a client agrees to a discovery call. Paste their answers into the prompt, then bring the missing decisions to kickoff. Open the CSV in your spreadsheet app and assign an owner to each row.',
    sample:
      'A café needs a new menu by Friday. The owner supplies prices on Wednesday, but nobody has approved the print size. Put the size decision in the kickoff agenda and give it an owner before promising delivery.',
    file: 'client-onboarding-kit.zip',
    guide: 'freelance-client-onboarding',
    tool: 'prompt-builder',
  },
  {
    slug: 'quote-calculator',
    title: 'Project Quote Calculator',
    category: 'Software',
    style: 'software',
    format: 'HTML app · ZIP',
    description:
      'Estimate a fixed project price from hours, costs and a revision buffer. Runs offline.',
    contents: [
      'A small HTML and JavaScript app with editable source',
      'A printable estimate and a breakdown in PKR',
      'Setup notes and a sample calculation',
    ],
    use: 'Unzip the package and open quote.html in a browser. Set the hourly rate, estimated hours and out-of-pocket costs. The buffer applies only to labour. Print a copy to check your estimate before quoting.',
    sample:
      'Ten hours at PKR 800, a 10% labour buffer and PKR 500 in expenses produce a total of PKR 9,300. A second round of edits is only included if you covered it in the hours or buffer.',
    file: 'quote-calculator.zip',
    guide: 'price-a-digital-product',
    tool: 'savings-calculator',
  },
  {
    slug: 'freelance-portfolio-template',
    title: 'Studio Portfolio Template',
    category: 'Templates',
    subcategory: 'HTML & CSS',
    style: 'portfolio',
    format: 'HTML + CSS · ZIP',
    version: '1.3.0',
    techStack: 'HTML5, Responsive CSS Variables',
    license: 'Commercial (single project)',
    supportPolicy: 'Optional PKR 1,500 setup service',
    demoType: 'layout',
    problemSolved:
      'Gives freelancers a fast, responsive one-page site to showcase client outcomes and accept setup inquiries.',
    description:
      'Launch a responsive portfolio with a project spotlight, service cards and contact link.',
    contents: [
      'A responsive single-page HTML template',
      'Editable colours and type in a separate stylesheet',
      'A launch checklist with a sample project',
    ],
    use: 'Open index.html and replace the studio name, project outcome and email address. Edit the colour variables in theme.css. Test the mail link and check the layout on a small screen before publishing.',
    sample:
      'A brand designer can replace the project spotlight with a menu redesign. Explain what the café needed, what changed and which files the owner received.',
    file: 'portfolio-template.zip',
    guide: 'package-a-website-template',
    tool: 'prompt-builder',
  },
  {
    slug: 'meeting-to-action-prompts',
    title: 'Meeting-to-Action Prompts',
    category: 'Prompt packs',
    style: 'meeting',
    format: 'Markdown',
    description:
      'Extract decisions and owners from messy meeting notes, then draft the follow-up.',
    contents: [
      'Four copy-ready prompts for extraction, gap checks, follow-up, and revision',
      'A worked example with an unresolved deadline',
      'A final comparison checklist',
    ],
    use: 'Paste a short meeting excerpt into the first prompt. Use the gap check before sending a recap. Keep the original notes alongside the output so every commitment can be checked.',
    sample:
      '“Nadia will ask the printer” establishes an owner for an inquiry. It does not establish who will approve the proof. A good recap keeps these as two separate items.',
    file: 'meeting-to-action-prompts.md',
    guide: 'meeting-notes-to-action-items',
    tool: 'prompt-builder',
  },
  {
    slug: 'weekly-status-template',
    title: 'Weekly Status Template',
    category: 'Templates',
    subcategory: 'Notion Templates',
    style: 'status',
    format: 'Markdown',
    version: '1.1.0',
    techStack: 'Markdown / Notion',
    license: 'Commercial (single project)',
    supportPolicy: 'Community guide & example',
    problemSolved:
      'Separates finished work, pending decisions, and next actions into a two-minute weekly client update.',
    description:
      'Write a client update that separates finished work, decisions, and next steps.',
    contents: [
      'A reusable one-page update',
      'A filled example for a design project',
      'A five-minute editorial check',
    ],
    use: 'Fill in the evidence first. Include one named decision owner and a date for the next check-in. Remove empty sections before you send it.',
    sample:
      '“Homepage proof v2 is ready” tells the client what exists. “Approve headline A or B by Thursday” tells them how to move the project forward.',
    file: 'weekly-status-template.md',
    guide: 'estimate-automation-time-savings',
    tool: 'savings-calculator',
  },
  {
    slug: 'inventory-erp-demo',
    title: 'Inventory & Reorder ERP Starter',
    category: 'Software',
    subcategory: 'CRM & ERP',
    style: 'software',
    format: 'SQL + Starter ZIP',
    version: '2.0.0',
    techStack: 'PHP 8.2, SQLite / PostgreSQL, CSV',
    license: 'MIT / Open source',
    supportPolicy: 'Optional PKR 1,500 setup service',
    demoType: 'erp',
    problemSolved:
      'Helps small shops and studios track stock levels, catch low-stock SKUs, and prepare reorder counts before stockouts.',
    description:
      'Test an interactive stock-receive and low-stock alert lab, then download the SQL schema and sample inventory CSV.',
    contents: [
      'Relational SQL schema for products and stock_movements',
      'Sample PKR product inventory CSV for local testing',
      'Interactive Try-Before-You-Buy browser inventory lab',
    ],
    use: 'Try receiving 20 stock units in the live lab below to confirm low-stock alerts clear automatically, then download the ZIP to inspect the SQL schema.',
    sample:
      'Thermal Receipt Roll starts at 8 units with a reorder level of 15. Receiving +20 units clears the low-stock warning immediately.',
    file: 'inventory-erp-starter.zip',
    guide: 'price-a-digital-product',
    tool: 'savings-calculator',
  },
  {
    slug: 'saas-dashboard-ui-kit',
    title: 'SaaS Dashboard UI Kit',
    category: 'UI/UX Design',
    subcategory: 'SaaS Dashboards',
    style: 'portfolio',
    format: 'HTML + CSS · ZIP',
    version: '1.2.0',
    techStack: 'CSS Tokens, Responsive Grid, HTML5',
    license: 'Commercial (single project)',
    supportPolicy: '14 days via Seller studio',
    demoType: 'layout',
    problemSolved:
      'Gives product builders clean teal-and-white CSS tokens, responsive cards, and a mobile-ready workspace layout.',
    description:
      'Preview desktop and mobile dashboard frames live, inspect layout spacing, and download the editable design tokens ZIP.',
    contents: [
      'Teal-and-white CSS custom properties and card spacing',
      'Responsive dashboard shell HTML starter',
      'Desktop and mobile viewport switcher preview',
    ],
    use: 'Test the Desktop and Mobile views below, then unzip tokens.css and layout.html into your React, Next.js, or PHP project.',
    sample:
      'Switch from Desktop to Mobile preview below to check how sidebar panels collapse cleanly without horizontal overflow.',
    file: 'saas-dashboard-kit.zip',
    guide: 'package-a-website-template',
    tool: 'prompt-builder',
  },
]

export const tools = [
  {
    slug: 'prompt-builder',
    title: 'Prompt Builder',
    icon: 'prompt',
    description:
      'Build a reusable prompt around your task, audience, and deliverable.',
    action: 'Build my prompt',
    fields: [
      {
        key: 'task',
        label: 'What needs doing?',
        example: 'Turn kickoff notes into a dated action list.',
      },
      {
        key: 'audience',
        label: 'Who is it for?',
        example: 'A freelance designer and their client.',
      },
      {
        key: 'format',
        label: 'Output format',
        example: 'A table with action, owner, due date, and open questions.',
      },
    ],
  },
  {
    slug: 'agent-brief',
    title: 'Agent Brief Builder',
    icon: 'agent',
    description:
      'Define what a draft-only AI assistant can read, suggest, and send for review.',
    action: 'Build my agent brief',
    fields: [
      {
        key: 'task',
        label: 'What should the assistant draft?',
        example: 'Label an incoming client email and draft a reply.',
      },
      {
        key: 'inputs',
        label: 'Allowed inputs',
        example: 'A redacted email and the approved project scope.',
      },
      {
        key: 'reviewer',
        label: 'Who reviews the result?',
        example: 'The project lead.',
      },
    ],
  },
  {
    slug: 'workflow-planner',
    title: 'Automation Planner',
    icon: 'planner',
    description:
      'Map a trigger, a task and a review step into a reusable automation plan.',
    action: 'Create my workflow',
    fields: [
      {
        key: 'trigger',
        label: 'What starts this workflow?',
        example: 'A client submits the intake form.',
      },
      {
        key: 'task',
        label: 'What should happen next?',
        example: 'Group the answers into a brief and flag missing dates.',
      },
      {
        key: 'reviewer',
        label: 'Who approves the draft?',
        example: 'The project manager.',
      },
    ],
  },
  {
    slug: 'savings-calculator',
    title: 'Automation Savings Calculator',
    icon: 'time',
    description:
      'Estimate weekly time saved after review, upkeep, and initial setup.',
    action: 'Calculate my estimate',
    fields: [
      {
        key: 'before',
        label: 'Manual minutes per run',
        type: 'number',
        example: '20',
        max: 10080,
      },
      {
        key: 'after',
        label: 'Review minutes per run',
        type: 'number',
        example: '5',
        max: 10080,
      },
      {
        key: 'runs',
        label: 'Runs per week',
        type: 'number',
        example: '6',
        max: 10000,
      },
      {
        key: 'upkeep',
        label: 'Weekly upkeep (minutes)',
        type: 'number',
        example: '15',
        max: 10080,
      },
      {
        key: 'setup',
        label: 'One-time setup (minutes)',
        type: 'number',
        example: '150',
        max: 100000,
      },
    ],
  },

  {
    slug: 'inbox-simulator',
    title: 'Inbox Triage Simulator',
    icon: 'inbox',
    description:
      'See which rule a sample message triggers and what a reviewer should check.',
    action: 'Test the message',
    fields: [
      {
        key: 'message',
        label: 'Fictional client message in English',
        example: 'Can we add two pages and still print Friday?',
      },
    ],
  },
  {
    slug: 'api-cost-calculator',
    title: 'AI API Cost Calculator',
    icon: 'cost',
    description:
      'Estimate monthly model costs using your token counts, rates and request volume.',
    action: 'Calculate monthly cost',
    fields: [
      {
        key: 'input',
        label: 'Input tokens per request',
        example: '1500',
        type: 'number',
        max: 10000000,
      },
      {
        key: 'output',
        label: 'Output tokens per request',
        example: '400',
        type: 'number',
        max: 10000000,
      },
      {
        key: 'inPrice',
        label: 'Input price in USD per million tokens',
        example: '2',
        type: 'number',
        max: 100000,
      },
      {
        key: 'outPrice',
        label: 'Output price in USD per million tokens',
        example: '8',
        type: 'number',
        max: 100000,
      },
      {
        key: 'requests',
        label: 'Monthly requests including retries',
        example: '1000',
        type: 'number',
        max: 100000000,
      },
    ],
  },
]
export const resourceBy = (slug) => resources.find((item) => item.slug === slug)
export const toolBy = (slug) => tools.find((item) => item.slug === slug)
