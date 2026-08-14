export interface GuideStep {
  title: string;
  body: string;
}

export interface GuideLesson {
  id: string;
  module: string;
  title: string;
  summary: string;
  duration: string;
  steps: GuideStep[];
  tip?: string;
}

export const GUIDE_MODULES = [
  "Getting started",
  "Your ledger",
  "Vendors & payments",
  "Planning together",
] as const;

export type GuideModule = (typeof GUIDE_MODULES)[number];

export const GUIDE_LESSONS: GuideLesson[] = [
  {
    id: "welcome",
    module: "Getting started",
    title: "Welcome to The Ledger",
    summary: "What this tool is for and how it’s organized.",
    duration: "2 min",
    steps: [
      {
        title: "One place for every wedding expense",
        body: "The Ledger is your shared wedding budget — not a spreadsheet, not a Pinterest board. Every vendor, deposit, and balance due lives in one calm, precise register you can open on your phone at a venue or at home with your partner.",
      },
      {
        title: "How the book is laid out",
        body: "Your dashboard reads like an open ledger: a running balance at the top, category tabs along the left spine, vendor rows in the center, and a “Coming due” panel on the right. Numbers always align in monospace columns, like real accounting paper.",
      },
      {
        title: "Where to start",
        body: "After creating your account, set up your budget (title, total amount, wedding date, guest count). We’ll create default categories — Venue, Catering, Photography, and more — so you can start adding vendors right away.",
      },
    ],
    tip: "Complete all seven lessons to unlock the full picture. You can return to this guide anytime from your ledger.",
  },
  {
    id: "setup-budget",
    module: "Getting started",
    title: "Set up your budget",
    summary: "Title, total amount, date, and guest count.",
    duration: "3 min",
    steps: [
      {
        title: "Create your ledger",
        body: "Go to “Set up your ledger” after signing up. Give your wedding a title — something you’ll recognize, like “Morgan & Alex — September 2026”.",
      },
      {
        title: "Set your total budget",
        body: "Enter the full amount you’re planning to spend. This becomes the number your running balance is measured against. You can change it later if plans shift.",
      },
      {
        title: "Wedding date & guest count",
        body: "The date appears in your ledger header. Guest count is optional but useful for planning — a per-guest calculator is coming in a future update.",
      },
      {
        title: "Default categories",
        body: "We automatically create eight categories: Venue, Catering, Photography, Attire, Flowers, Music, Stationery, and Misc. Each starts with zero allocated — you’ll assign amounts in the next lesson.",
      },
    ],
    tip: "Don’t worry about getting numbers perfect on day one. The Ledger is meant to evolve as you get quotes.",
  },
  {
    id: "categories",
    module: "Your ledger",
    title: "Categories & allocations",
    summary: "Split your budget across spending areas.",
    duration: "4 min",
    steps: [
      {
        title: "Category tabs",
        body: "The left spine lists every category. Tap or click a tab to switch views. Each tab shows how much you’ve spent vs. how much you allocated, with a thin gold progress line.",
      },
      {
        title: "Set allocated amounts",
        body: "Click “Edit category” while viewing a category. Set the allocated amount — how much of your total budget you plan to spend here. For example, Venue might get $15,000 of a $45,000 budget.",
      },
      {
        title: "Rename or add categories",
        body: "Rename categories to match your plans (e.g. “Rehearsal dinner” under Misc). Use “+ Add category” in the edit panel to create new ones. Removing a category also removes its vendors.",
      },
      {
        title: "Reading the progress line",
        body: "The gold line under each category tab fills as deposits are paid. It’s a ledger-style indicator, not a flashy progress bar — when it reaches the edge, you’re at your allocation limit.",
      },
    ],
    tip: "A common split for a $45k budget: Venue 33%, Catering 27%, Photo 10%, Attire 8%, Flowers 6%, Music 6%, Stationery 2%, Misc 8%.",
  },
  {
    id: "vendors",
    module: "Vendors & payments",
    title: "Add & track vendors",
    summary: "Quotes, deposits, balances, and due dates.",
    duration: "5 min",
    steps: [
      {
        title: "Add a vendor",
        body: "Select a category, then click “Add a vendor”. Enter the vendor name (e.g. “Rosewood Manor”), quoted amount, deposit paid, and balance due. If you leave balance blank, we calculate it as quoted minus deposit.",
      },
      {
        title: "The four money columns",
        body: "Quoted — the full price they offered. Deposit — what you’ve already paid. Balance — what’s still owed. Due — when the next payment is expected. All amounts use tabular monospace so columns line up.",
      },
      {
        title: "Status tags",
        body: "Quoted (still deciding), Booked (confirmed, payments pending), Paid (settled), Overdue (past due date with balance remaining). Status updates automatically when due dates pass.",
      },
      {
        title: "Contact details",
        body: "Expand “Contact details” when adding a vendor to save name, phone, email, and notes. Useful when you’re standing in a venue and need the coordinator’s number.",
      },
      {
        title: "Edit or remove",
        body: "Click any vendor name to edit. Use “Remove vendor” at the bottom of the form if a quote didn’t work out.",
      },
    ],
    tip: "Add vendors as soon as you get a quote — even rough numbers. You can refine amounts later.",
  },
  {
    id: "balance-due",
    module: "Your ledger",
    title: "Balance & coming due",
    summary: "Running total and payment alerts.",
    duration: "3 min",
    steps: [
      {
        title: "Running balance",
        body: "The gold number at the top is your balance remaining — total budget minus all deposits paid so far. It updates live when you add or edit vendors, with a subtle ink-settling animation.",
      },
      {
        title: "Spent vs. budget",
        body: "Beside the balance you’ll see total budget and spent to date. Spent counts deposits paid, not quoted amounts — because that’s money that’s actually left your account.",
      },
      {
        title: "Coming due panel",
        body: "The right panel lists vendors with balances due in the next 30 days, sorted soonest first. Overdue items appear in rose. Click an entry to jump to that vendor.",
      },
      {
        title: "Staying ahead",
        body: "Check the Coming due panel weekly. Set due dates when you book — even approximate ones — so nothing surprises you a week before the wedding.",
      },
    ],
  },
  {
    id: "share-partner",
    module: "Planning together",
    title: "Share with your partner",
    summary: "Read-only link for your co-planner.",
    duration: "2 min",
    steps: [
      {
        title: "Copy partner link",
        body: "Click “Copy partner link” in the ledger header. Send the URL to your partner — they can view the full ledger without creating an account.",
      },
      {
        title: "What partners can see",
        body: "The shared view shows the same running total, categories, vendors, and coming due panel. It’s read-only: they can’t edit entries. You stay the keeper of the ledger.",
      },
      {
        title: "Regenerate the link",
        body: "If you need to revoke access, click “Regenerate”. The old link stops working immediately and a new one is created.",
      },
    ],
    tip: "Pin the shared link in a text thread with your partner so either of you can check balances before saying yes to an upsell.",
  },
  {
    id: "mobile-tips",
    module: "Planning together",
    title: "Using The Ledger on the go",
    summary: "Venue tours, phone in one hand.",
    duration: "2 min",
    steps: [
      {
        title: "Responsive layout",
        body: "On mobile, category tabs scroll horizontally along the top. Vendor rows stack with labels so you can scan quoted, deposit, and balance without squinting.",
      },
      {
        title: "At a venue tour",
        body: "Open the relevant category, tap “Add a vendor”, and enter the quote on the spot. Expand contact details to save the coordinator’s info before you leave the parking lot.",
      },
      {
        title: "Quick edits",
        body: "Tap a vendor name to update deposit after you pay an invoice. Set the due date for the next installment while it’s fresh.",
      },
    ],
  },
];

export const TOUR_STEPS = [
  {
    id: "balance",
    target: "[data-tour='running-total']",
    title: "Your running balance",
    body: "This gold number is what’s left of your total budget after all deposits paid. It updates every time you add or edit a vendor.",
  },
  {
    id: "categories",
    target: "[data-tour='category-tabs']",
    title: "Category tabs",
    body: "Switch between spending areas here. Each tab shows spent vs. allocated with a ledger-style progress line.",
  },
  {
    id: "vendors",
    target: "[data-tour='vendor-section']",
    title: "Vendor rows",
    body: "Every vendor appears as a ledger row: quoted, deposit, balance, due date, and status. Click a name to edit.",
  },
  {
    id: "add-vendor",
    target: "[data-tour='add-vendor']",
    title: "Add a vendor",
    body: "Tap here after a venue visit or when a quote arrives. You can fill in rough numbers and refine later.",
  },
  {
    id: "coming-due",
    target: "[data-tour='coming-due']",
    title: "Coming due",
    body: "Balances due in the next 30 days appear here. Overdue items are flagged in rose so nothing slips through.",
  },
  {
    id: "share",
    target: "[data-tour='share-panel']",
    title: "Partner link",
    body: "Copy a read-only link for your partner. They see the same ledger without needing an account.",
  },
] as const;

export function getLessonById(id: string): GuideLesson | undefined {
  return GUIDE_LESSONS.find((l) => l.id === id);
}

export function getLessonsByModule(module: GuideModule): GuideLesson[] {
  return GUIDE_LESSONS.filter((l) => l.module === module);
}
