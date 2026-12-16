export const categories = ['Prompt packs', 'Workflow templates', 'AI agents']

export const resources = [
  {
    slug: 'client-onboarding-kit',
    title: 'Client Onboarding Kit',
    category: 'Workflow templates',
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
    slug: 'meeting-to-action-prompts',
    title: 'Meeting-to-Action Prompts',
    category: 'Prompt packs',
    style: 'prompt',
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
    slug: 'inbox-triage-agent',
    title: 'Inbox Triage Agent Playbook',
    category: 'AI agents',
    style: 'agent',
    format: 'Markdown',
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
    slug: 'weekly-status-template',
    title: 'Weekly Status Template',
    category: 'Workflow templates',
    style: 'status',
    format: 'Markdown',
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
    guide: 'meeting-notes-to-action-items',
    tool: 'savings-calculator',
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
]
export const resourceBy = (slug) => resources.find((item) => item.slug === slug)
export const toolBy = (slug) => tools.find((item) => item.slug === slug)
