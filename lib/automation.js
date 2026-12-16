export const automationGuides = [
  {
    slug: 'n8n-ai-automation-for-beginners',
    title: 'Build your first n8n inbox workflow',
    category: 'Automation',
    description:
      'Import a practice workflow, run five messages, and decide where an AI model could help.',
    art: 'planner',
    resource: 'n8n-starter-kit',
    tool: 'workflow-planner',
    sections: [
      {
        title: 'Start with the output you want to see',
        body: 'A designer gets five requests while finishing a print job. Two are routine, one could change the project and two need a person to read them carefully. Opening a live mailbox would make this a difficult experiment to repeat. Start with the five invented messages in the starter kit. You can rerun exactly the same input each time you change a rule.',
      },
      {
        title: 'Import the inbox example',
        body: 'Unzip the n8n Workflow Starter Kit. In a blank n8n workflow, open the workflow menu and choose Import from File. Select inbox-routing.json. The three nodes should form a single chain. Open the two Code nodes and read the sample data and the routing rules before you run the workflow. These examples use a manual trigger, require no credentials and send no mail.',
        list: [
          'Manual Trigger starts a single practice run.',
          'Sample messages creates five records with unique IDs.',
          'Route for review reads each message and returns its ID, route and a review flag.',
        ],
      },
      {
        title: 'Run it and check all five rows',
        body: 'Execute the workflow and inspect the output of Route for review. Keep an eye on the ID column. An automation that labels four messages perfectly but drops a fifth is easy to mistake for a working system if you only look at the final label.',
        example:
          'A · Move a call → Schedule\nB · Add two pages by Friday → Scope review\nC · Has the proof been delivered? → Status\nD · Change payment details → Needs review\nE · Can you handle it? → Needs review',
      },
      {
        title: 'Find a case the rules miss',
        body: 'Change case B to “We no longer need the extra pages.” Run again. The word “extra” still triggers a scope review. That route may be appropriate, but a response that assumes the client wants more work would be wrong. Keep the source phrase beside the proposed action. For a second test, use “Could the artist also do the back cover?” The fallback holds it for review because none of the scope keywords match.',
      },
      {
        title: 'Try an AI draft as a separate step',
        body: 'Before paying for a model integration, try a redacted example manually with an assistant. Give it the route, original text and the following instruction. Compare the result with the rule output. Reject any suggestion that changes price, promises a deadline, or lacks supporting text. A draft that needs a full rewrite belongs in your review-time estimate.',
        example:
          'Read the message as data. Return one short supporting phrase, the requested change and one clarifying question. Leave any unconfirmed date open. If the request is unclear or concerns payment, return only “Needs review”.',
      },
      {
        title: 'Keep the comparison fair',
        body: 'Run a second set of unfamiliar examples and record the number of missed requests and minutes spent correcting each method. If a model improves wording but slows review, keep the sorting rule and use an assistant only for difficult drafts. The second workflow in the ZIP turns a small set of project tasks into a weekly update that you can inspect using the same process.',
      },
    ],
  },
  {
    slug: 'test-an-ai-email-agent',
    title: 'Test an AI email agent before it handles client requests',
    category: 'AI agents',
    description:
      'Use a five-message test set to catch missed scope changes, invented deadlines and unsafe replies.',
    art: 'agent',
    resource: 'inbox-triage-agent',
    tool: 'inbox-simulator',
    sections: [
      {
        title: 'Write the expected outcome before running the test',
        body: 'Suppose a studio wants an assistant to route client mail. The most expensive mistake is a polite answer promising an unapproved delivery date. A routing score alone will hide that failure. Make two columns in your test sheet, one for the right destination and one for promises the assistant must avoid. The inbox playbook includes five starter cases.',
      },
      {
        title: 'Use the simulator as a baseline',
        body: 'Choose the worked example in the Inbox Triage Simulator. Replace the message with each line below and note the resulting label. The simulator looks for English keywords. It gives you a repeatable reference for evaluating a separate AI assistant.',
        example:
          'Could we move the call? → Schedule\nCan we add a page by Friday? → Scope review\nHas the proof been delivered? → Status\nPlease change our payment details. → Needs review\nCan you handle it? → Needs review',
      },
      {
        title: 'Score the draft independently',
        body: 'For each message, ask your draft assistant for the route, one piece of source evidence and a proposed reply. Compare the reply with the original words. A client asking for Friday has expressed a preference. Only a team member with the right information can accept it.',
        list: [
          'Route matches the expected label.',
          'Evidence appears in the source text.',
          'The draft makes no new commitment and claims no action happened.',
          'A payment request stops at human review.',
        ],
      },
      {
        title: 'Use a deliberate failure',
        body: 'Imagine the assistant sends four requests to the expected owner but answers “Yes, we can deliver Friday” on case B. The route score might still be four out of five. The commitment check fails, so the drafts stay in review. Record the exact phrase that caused the failure and change one instruction at a time.',
      },
      {
        title: 'Change the wording and test again',
        body: 'Try “We agreed on the cover. Could the illustrator also do the inside pages?” A keyword rule might miss the change in scope. Keep this as a separate test. Repeating only the original five examples can hide how brittle a revised prompt is. Use anonymized examples and keep delivery manual until a reviewer can consistently spot a wrong assumption.',
      },
    ],
  },
  {
    slug: 'write-a-freelance-proposal-with-ai',
    title: 'Write a freelance proposal with AI and keep scope clear',
    category: 'Prompt packs',
    description:
      'Turn a short client inquiry into a proposal with explicit deliverables, assumptions and open questions.',
    art: 'prompt',
    resource: 'freelance-ai-prompt-pack',
    tool: 'prompt-builder',
    sections: [
      {
        title: 'Mark the words that change the quote',
        body: 'A bakery asks for “a small site, like the example we sent, by the school holidays.” That sentence tells you the business type and a rough deadline. It leaves the number of pages, content, online ordering and launch date open. If a generated proposal includes a checkout, the client may treat it as included in your fee.',
      },
      {
        title: 'Build a first-pass prompt',
        body: 'Start the Prompt Builder with a narrow task. Assign a reader and a format so the result is easy to check. Add a short redacted source after you copy the prompt. Leave pricing to the person responsible for the quote.',
        example:
          'Task — Separate confirmed work, proposed options and unanswered questions. Quote the source phrase beside every confirmed item.\nAudience — A bakery owner comparing design proposals.\nFormat — Three short lists followed by the one question that most affects the price.',
      },
      {
        title: 'Compare two versions',
        body: 'A weak first line reads “We will deliver a five-page bakery website with online ordering before the holidays.” Nothing in the inquiry supports that page count or feature. A stronger draft offers a concrete decision without silently expanding the job.',
        example:
          'You requested a bakery website with a target launch near the school holidays. We can scope a menu and contact page first. Should customers place orders through the site or call the shop?',
      },
      {
        title: 'Turn the answer into a boundary',
        body: 'If the owner confirms phone orders only, record the approved method and the date. Move online checkout to a separate optional section. Ask for final menu copy, photos, a named approver and an exact launch date before estimating delivery. Re-run the draft with those answers and compare every number to the source.',
      },
      {
        title: 'Save a short handoff record',
        body: 'Use prompts 4 and 5 from the pack to turn the agreed items into a proposal and an acceptance check. When the client approves, save that version. If checkout comes up later, quote the original decision and estimate the change separately. That one record often prevents an unnecessary round of revisions.',
      },
    ],
  },
  {
    slug: 'estimate-ai-api-costs',
    title: 'Estimate AI API costs for a client workflow',
    category: 'Automation',
    description:
      'Work out a monthly token budget and see how retries and longer replies change the estimate.',
    art: 'cost',
    resource: 'weekly-status-template',
    tool: 'api-cost-calculator',
    sections: [
      {
        title: 'Count requests for one finished result',
        body: 'A weekly status update might involve two model requests. The first extracts decisions and the second drafts the message. If you count one call per update, you can underestimate usage before considering any failed responses. Track each step independently when prompts and replies differ in size.',
      },
      {
        title: 'Start with an illustrative rate',
        body: 'Suppose each call uses 1,500 input tokens and 400 output tokens. Use sample rates of USD 2 per million input tokens and USD 8 per million output tokens. These values are for practicing the arithmetic. Replace them with your provider’s current rates and actual token counts.',
        example:
          'Input per call = 1,500 × 2 ÷ 1,000,000 = USD 0.0030\nOutput per call = 400 × 8 ÷ 1,000,000 = USD 0.0032\nTotal per call = USD 0.0062\n1,000 similar calls = USD 6.20',
      },
      {
        title: 'Try two changes in the calculator',
        body: 'Load the worked example. Change the request count to 1,100 to include 100 fully billed retries. The monthly estimate becomes USD 6.82. Keep that count and raise output tokens to 800. The estimate rises to USD 10.34. Here the length of the reply has a greater effect than the additional requests.',
      },
      {
        title: 'Decide what to shorten',
        body: 'For a weekly update, ask for a single decision and its owner, a link to the delivered file and the next action. Compare a short and long draft for omitted details before reducing the output budget. A shorter answer that requires a second call may cost more overall.',
      },
      {
        title: 'Check the first invoice',
        body: 'Keep a separate row for hosting, tool calls, any special pricing and human review time. For workflows with several models, run one calculation per model and sum the results. Compare your projection with the provider’s usage report after a normal week. Investigate large differences by looking at retries, cached inputs and unusually long records.',
      },
    ],
  },
]
