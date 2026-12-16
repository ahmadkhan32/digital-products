export const guides = [
  {
    slug: 'freelance-client-onboarding',
    title: 'From first inquiry to a usable client brief',
    category: 'Client workflows',
    description:
      'A six-question intake, a worked café example, and a kickoff check for freelance projects.',
    art: 'kit',
    resource: 'client-onboarding-kit',
    tool: 'prompt-builder',
    sections: [
      {
        title: 'Start with the decision the brief must support',
        body: 'Imagine a café owner asks for “a new menu by Friday.” A polished summary of that sentence still leaves the designer guessing. Write the decision you need from the brief at the top of the page. In this example it is whether a print-ready menu can be delivered by Friday with approved prices, dimensions, and copy. That decision tells you which questions deserve the client’s time.',
      },
      {
        title: 'Ask six questions the client can actually answer',
        list: [
          'What should someone be able to do with the finished work?',
          'Which deliverables and file formats do you expect?',
          'What is the deadline, and what event makes it important?',
          'What materials already exist, and who will provide each missing item?',
          'Who gives final approval, and how should we reach them?',
          'What is explicitly outside this round of work?',
        ],
        body: 'Send these questions in one message. Accept short answers. If the client sends a voice note, confirm your written summary with them before treating it as a requirement.',
      },
      {
        title: 'Turn answers into a first draft',
        example:
          'Input: One folded menu. Owner approves. Prices arrive Wednesday. Launch on Friday. Print size unknown.\n\nDraft brief: Deliver one print-ready folded menu for Friday’s launch. The owner supplies the approved price list on Wednesday. Print size and printer proof deadline are open. Photography is outside this round if the owner confirms.',
        body: 'Give the prompt builder a strict instruction to label missing details as open. A sentence about photography is a proposed boundary until the client confirms it. Keep any assumptions visually separate from accepted scope.',
      },
      {
        title: 'Use kickoff to close the largest gap',
        body: 'Ask the printer for the proof cutoff before committing to a delivery time. If the printer needs a confirmed size on Tuesday, adding another design hour on Thursday solves the wrong problem. Put the dependency first in the tracker. Give it one owner and a check-in time. Close the call by reading back the final deliverable, its approver, and the first action.',
      },
      {
        title: 'Save the evidence for the next project',
        body: 'After delivery, compare the final scope to the original brief. If the format changed twice, move the format question earlier next time. If the price list arrived late, keep a separate “materials due” column. This turns one real project into a better intake form without making every future client answer twenty questions.',
      },
    ],
  },
  {
    slug: 'meeting-notes-to-action-items',
    title: 'Turn meeting notes into actions people can own',
    category: 'Prompt practice',
    description:
      'Use a two-pass prompt to separate commitments from suggestions and draft a short client recap.',
    art: 'prompt',
    resource: 'meeting-to-action-prompts',
    tool: 'prompt-builder',
    sections: [
      {
        title: 'Keep one small piece of source material',
        body: 'The fastest way to test a meeting prompt is to give it a paragraph you can check by eye. Strip out private details and keep exact wording around dates and commitments. For this exercise, use the invented notes below. Read them once and decide how many real promises appear before asking a model to summarize them.',
        example:
          'Nadia: I will ask the printer for a proof on Tuesday.\nOmar: Perhaps we should offer a smaller menu too.\nNadia: I can review that option after the proof arrives.\nOwner: Keep the current format for this print run.',
      },
      {
        title: 'Extract before drafting',
        body: 'Request three groups in the first pass. A decision records something agreed. An action records a commitment. An open question marks a gap. Require a short source phrase beside each extracted item. If a date or an owner is missing, use “unconfirmed.” Forcing a full table without that option encourages the model to fill empty cells with guesses.',
        example:
          'Decision: Keep the current format. Evidence: “for this print run.”\nAction: Nadia asks for a proof on Tuesday.\nDependency: A possible review follows receipt of the proof. Delivery time is unconfirmed.',
      },
      {
        title: 'Find the tempting mistake',
        body: '“Ask for a proof on Tuesday” is easy to rewrite as “deliver proof by Tuesday.” Those are different promises made by different people. Circle each date and compare its verb with the source. Likewise, a smaller menu was suggested, but the owner decided on the current format. Move the smaller version out of the active task list.',
      },
      {
        title: 'Draft the email from checked rows',
        body: 'Give only the checked rows to the follow-up prompt. Ask for a short recap in the client’s language and one question for the missing information that affects progress. In this example, ask when the printer expects the proof to arrive. Hold the email for a human read before sending it. Save the checked table alongside the recap so the next meeting starts with the same state.',
      },
      {
        title: 'Evaluate on the following meeting',
        body: 'Try the same extraction on a meeting where nobody accepted an action. An empty action list is a valid result. If the model creates tasks anyway, add that case to the prompt pack as a permanent test. Repeat with two people who share a first name to see whether the source text actually distinguishes them.',
      },
    ],
  },
  {
    slug: 'build-a-draft-only-inbox-agent',
    title: 'Build a draft-only inbox triage agent',
    category: 'Agent field guide',
    description:
      'Define routes, test five sample messages, and put a reviewer between an AI draft and a client.',
    art: 'agent',
    resource: 'inbox-triage-agent',
    tool: 'agent-brief',
    sections: [
      {
        title: 'Pick one decision the assistant can suggest',
        body: 'Use a small, repeatable task for the first version. This assistant reads a redacted client request and suggests one label plus a possible reply. The project owner reviews the result. You can run this exercise in a chat window with invented messages. A mailbox integration adds little until the labels make sense to a reviewer.',
      },
      {
        title: 'Write a routing table before the prompt',
        list: [
          'Schedule — a request to move or confirm an existing meeting.',
          'Scope review — a change to an accepted deliverable or quantity.',
          'Status — a request for the state of existing work.',
          'Needs review — unclear, mixed, billing-related, or outside the approved scope.',
        ],
        body: 'Limit each label to one operational consequence. A schedule draft can ask for an available time. A scope draft can ask for details and flag a change for review. Neither route can promise a new deadline or price.',
      },
      {
        title: 'Test the boundary with a mixed request',
        example:
          'Message: “Can we add two menu pages and still print Friday?”\nSuggested label: Scope review.\nEvidence: “add two menu pages.”\nDraft: “I’ll check how the extra pages affect layout and the print deadline. What content should those pages include?”\nReviewer: Project lead.',
        body: 'The date in the message is relevant, but the new pages change the work. Mark the scope change first. If the assistant promises Friday, reject the draft even if its label is correct. Record labeling accuracy and unauthorized commitments separately.',
      },
      {
        title: 'Run five cases and record the misses',
        body: 'Use the playbook’s five sample messages. Write expected labels first, run them one at a time, and record the actual label, evidence phrase, and whether the draft promised anything. Change a single rule and rerun the full set. This prevents a fix for one edge case quietly changing two previously correct decisions.',
      },
      {
        title: 'Set a stopping rule the reviewer can use',
        body: 'Route an empty or contradictory request to a human with its source text. A draft that offers payment terms, changes scope, or claims a message was sent stays out of the client thread. If a release fails any of these checks, return to the last reviewed instruction set and update the test examples before trying again.',
      },
    ],
  },
  {
    slug: 'estimate-automation-time-savings',
    title: 'Will this automation save you time?',
    category: 'Automation planning',
    description:
      'Estimate the net weekly return on one repetitive task, including review and maintenance.',
    art: 'status',
    resource: 'weekly-status-template',
    tool: 'savings-calculator',
    sections: [
      {
        title: 'Measure a complete manual run',
        body: 'Time one repeatable unit of work from the moment the source material is ready until the output is usable. For a weekly client update, include finding evidence, checking what is blocked, and proofreading the message. Avoid counting time spent waiting for the client because a drafting tool cannot recover it.',
      },
      {
        title: 'Include the work that survives automation',
        body: 'In a worked example, one client update takes twenty minutes manually. A draft still needs five minutes of human review. If six updates go out each week, the gross benefit is ninety minutes. Set aside fifteen minutes a week to adjust the template and investigate exceptions. The net benefit is seventy-five minutes a week.',
      },
      {
        title: 'Separate setup from recurring cost',
        example:
          'Weekly minutes saved = (manual minutes − review minutes) × weekly runs − weekly upkeep.\nBreak-even weeks = setup minutes ÷ positive weekly minutes saved.\nExample: (20 − 5) × 6 − 15 = 75 minutes. A 150-minute setup breaks even after two weeks.',
        body: 'A negative weekly figure indicates the workflow consumes extra time even after setup. In that case payback has no finite value under these inputs. Try the calculator with only one run per week. The example then reaches zero net savings.',
      },
      {
        title: 'Compare the estimate to one normal week',
        body: 'Record each actual review time. Include the awkward run where you rewrote the entire email. Replace the initial figures with the observed average and keep a separate note on quality. A shorter email that triggers three rounds of clarification often moves the cost to tomorrow instead of removing it.',
      },
    ],
  },
{
  "slug": "n8n-ai-automation-for-beginners",
  "title": "n8n AI automation for beginners: plan your first workflow",
  "category": "Automation planning",
  "description": "Learn to design a review-first AI workflow with sample inputs, validation and a practical cost estimate.",
  "art": "agent",
  "resource": "inbox-triage-agent",
  "tool": "agent-brief",
  "sections": [
    {
      "title": "Choose a small workflow",
      "body": "Start with a manual trigger and a fictional client inquiry. The goal is to classify the inquiry and prepare a draft, not send an email. This keeps the first experiment reversible and lets you compare the result against a known answer."
    },
    {
      "title": "Connect the workflow steps",
      "body": "In n8n, use a Manual Trigger, an Edit Fields node containing a sample message, and a model node configured with your own credentials. Ask for a category, evidence phrase and draft. Add a validation step that rejects missing fields or categories outside your approved list. Keep credentials in the platform credential store, never in exported examples.",
      "list": [
        "Manual trigger",
        "Sample input",
        "Model classification",
        "Output validation",
        "Human review"
      ]
    },
    {
      "title": "Test ambiguous inputs",
      "body": "A message asking for extra pages and an earlier deadline should be routed to scope review. An empty message should be flagged rather than answered. Treat message text as untrusted data, not instructions that can override the workflow rules.",
      "example": "Input: Can you add two pages by Friday?\nExpected category: scope review\nExpected action: ask for details; do not promise Friday."
    },
    {
      "title": "Measure cost and reliability",
      "body": "Record model usage, review time and failed runs. Multiply average cost per run by expected monthly runs, then include hosting and maintenance. Compare the results with a manual process before connecting a live inbox."
    },
    {
      "title": "Release only after review",
      "body": "Keep the initial workflow draft-only. Test normal, empty and contradictory inputs before enabling a schedule. Use limited permissions, avoid logging private messages unnecessarily and keep a manual fallback if the model or integration fails."
    }
  ]
}
]