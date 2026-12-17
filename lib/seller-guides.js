export const sellerGuides = [
  {
    slug: 'package-a-website-template',
    title: 'How to package a website template for a first-time buyer',
    category: 'Selling products',
    art: 'kit',
    resource: 'freelance-portfolio-template',
    tool: 'prompt-builder',
    description:
      'Turn a portfolio page into an editable ZIP with a clear licence, a realistic preview and a five-minute setup test.',
    sections: [
      {
        title: 'Make the promise small enough to test',
        body: 'Imagine a café designer who needs to show one menu redesign to a prospect this afternoon. They want to replace a headline, paste in a project story and connect an email address. A single page can meet that need. A gallery, booking system and client login would make the setup harder and leave you maintaining features the buyer never asked for. Write the exact outcome on the listing before opening your editor.',
      },
      {
        title: 'Pack a working example',
        body: 'After purchase, unpack the Studio Portfolio Template and open the three files in an empty folder. The page keeps its content in index.html and its colours in theme.css. A separate README gives the buyer a short route through the edits. To try the same approach on your own product, make a clean folder and copy only what a customer needs.',
        list: [
          'Keep the page and its stylesheet together. Use relative file paths.',
          'Replace names, addresses and client projects with invented examples.',
          'List any third-party licences and identify the assets the buyer must supply.',
          'State whether buyers may use the template on a client project and whether redistribution is allowed.',
        ],
      },
      {
        title: 'Read the listing through a buyer’s eyes',
        body: 'A screenshot helps people recognise the style. A sentence about dependencies tells them whether they can use the file. Put that sentence near the price. If you show a contact form in an image, say who handles submissions. The template here uses an email link, so the visitor needs an email app.',
        example:
          'One-page HTML portfolio with two service blocks, a project spotlight and an email link. Edit it in a text editor. Includes the CSS and a setup checklist. Hosting and a working contact inbox are separate.',
      },
      {
        title: 'Run the five-minute handover test',
        body: 'Extract a fresh copy of the ZIP into a different folder. Start a timer. Change the headline, update the contact address and replace a colour. Shrink the window to a phone width and test each link. Switch off the network to find hidden dependencies. If your tester spends three minutes looking for the email address, put the exact search phrase in the first line of the instructions. Repeat the test before making a faster setup claim.',
      },
      {
        title: 'Separate setup work from the download',
        body: 'Some buyers want a starting file. Others want their brand added and the result deployed. Offer the second group a setup service with a defined revision limit. A clear boundary keeps the template affordable and helps the buyer compare the cost against their own editing time.',
      },
    ],
  },
  {
    slug: 'price-a-digital-product',
    title: 'How to price a digital product with a support budget',
    category: 'Selling products',
    art: 'cost',
    resource: 'quote-calculator',
    tool: 'savings-calculator',
    description:
      'Use a PKR example to estimate the work behind a download and compare two launch prices.',
    sections: [
      {
        title: 'Separate one-time work from work per sale',
        body: 'Suppose you build a spreadsheet for freelance designers. Writing the formulas takes six hours. Testing, adding a sample project and recording the setup steps take four more. Those ten hours are a one-time investment. A question from each new buyer takes another ten minutes. Counting that support time as a one-time cost makes the cheapest price look much better than it is.',
      },
      {
        title: 'Estimate the build cost',
        body: 'Open the offline Project Quote Calculator. Enter 10 hours, a rate of PKR 800, a labour buffer of 10% and expenses of PKR 500. The buffer covers possible revisions before launch. Support after purchase belongs in a separate calculation.',
        example:
          'Build cost = (10 × 800 × 1.10) + 500 = PKR 9,300.\nSupport per buyer = (10 ÷ 60) × 800 ≈ PKR 133.33.',
      },
      {
        title: 'Compare two prices with the same assumptions',
        body: 'For illustration, set aside 5% of each sale for processing. Replace that assumption with your own actual costs. At PKR 499, about PKR 340.72 remains after processing and support. Dividing 9,300 by that amount gives just over 27 sales. Round up to 28. At PKR 799, the amount remaining is about PKR 625.72, so you would need 15 sales. Neither calculation predicts how many people will buy.',
      },
      {
        title: 'Test the support assumption first',
        body: 'Give a clean copy to three people who have never used the file. Ask them to set up a project without a call. Track where they hesitate and how many minutes they spend waiting for you. If they all ask about the same field, a one-line example in the sheet may cut support time more effectively than raising the price.',
      },
      {
        title: 'Choose an experiment you can interpret',
        body: 'Keep the product, preview and traffic source steady while testing one price. Record visits, completed payments, refunds, support minutes and revenue after fees. A sample download is useful evidence of interest. A paid order is a separate event. When there are only a handful of visits, review buyer questions before drawing conclusions from a percentage.',
      },
    ],
  },
  {
    slug: 'build-an-ai-customer-support-agent',
    title: 'How to build an AI customer support agent with human review',
    category: 'AI agents',
    art: 'agent',
    resource: 'inbox-triage-agent',
    tool: 'api-cost-calculator',
    description:
      'Design a customer support assistant with clear escalation rules, API cost budgeting and real test cases.',
    sections: [
      {
        title: 'Define what the support agent must never promise',
        body: 'Small businesses often ask for an AI support bot that answers every ticket automatically. The safest first version drafts answers for human approval and stops completely on refunds, billing disputes and custom pricing requests.',
      },
      {
        title: 'Prepare five realistic knowledge snippets',
        body: 'Gather your actual shipping times, setup instructions, licence boundaries and contact hours in one short Markdown file. Keeping source facts concise reduces token usage and stops the assistant from inventing policies.',
        list: [
          'Separate verified FAQ facts from promotional copy.',
          'Require the draft reply to cite the matching policy line.',
          'Route refund, payment and bug complaints directly to a person.',
          'Log unanswered questions weekly so you can expand the guide.',
        ],
      },
      {
        title: 'Estimate monthly API spend before launch',
        body: 'Open the AI API Cost Calculator and enter your average ticket size, reply length and monthly inquiry volume including retries. Knowing your unit cost helps you price a client chatbot setup service reliably.',
      },
      {
        title: 'Test with messy customer messages',
        body: 'Try multi-part messages in the Inbox Triage Simulator, such as a customer asking about installation while requesting extra custom pages. Verify that scope changes trigger Scope review rather than an automatic yes.',
      },
    ],
  },
  {
    slug: 'sell-digital-products-in-pakistan',
    title: 'How to sell digital products and AI templates in Pakistan',
    category: 'Selling products',
    art: 'kit',
    resource: 'client-onboarding-kit',
    tool: 'prompt-builder',
    description:
      'Choose high-demand categories, capture real UI screenshots and turn product inquiries into setup retainers.',
    sections: [
      {
        title: 'Pick products that solve an immediate business task',
        body: 'Local businesses and solo freelancers buy tools that save setup hours today: Next.js landing templates, PHP invoicing or POS scripts, n8n lead-routing workflows and tested prompt packs.',
      },
      {
        title: 'Show real UI screenshots instead of generic cover art',
        body: 'Buyers hesitate when a listing only displays an abstract banner. Include an original cover photograph plus at least three actual product screenshots covering the main dashboard, mobile layout and settings or output view.',
        example:
          'Gallery checklist: 1. Original cover photo · 2. Desktop UI screen · 3. Mobile layout preview · 4. Sample output or admin settings screen.',
      },
      {
        title: 'Pair every template with an installation service',
        body: 'Many buyers like your UI screenshots but lack time to configure hosting, OAuth or databases. Offer the base ZIP or workflow template at an entry price in PKR and quote custom setup separately.',
      },
    ],
  },
]
