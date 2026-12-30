export interface AcumenTopic {
  id: string;
  pillar: string;
  title: string;
  summary: string;
  plainEnglish: string[];
  keyTakeaways: string[];
  baChecklist: string;
}

export interface IndustryCase {
  id: string;
  industry: string;
  title: string;
  difficulty: 'intermediate' | 'advanced';
  context: string;
  dataClues: string[];
  challengeQuestion: string;
  modelBaSolution: string;
}

export const ACUMEN_TOPICS: AcumenTopic[] = [
  {
    id: 'acu-strategy',
    pillar: 'Strategy & Competition',
    title: 'Competitive Strategy, Moats & Porter’s 5 Forces',
    summary: 'Evaluate why companies win or lose margin before recommending features or operational changes.',
    plainEnglish: [
      'A Business Analyst does not evaluate features in a vacuum—you evaluate whether a move strengthens the company’s competitive moat (switching costs, network effects, brand trust, scale cost advantage, or proprietary data).',
      'Use Porter’s 5 Forces to diagnose industry profitability: (1) Threat of New Entrants, (2) Bargaining Power of Buyers, (3) Bargaining Power of Suppliers, (4) Threat of Substitutes, (5) Rivalry Among Existing Competitors.'
    ],
    keyTakeaways: [
      'High switching costs (ERP/payroll integrations) protect SaaS retention far better than cosmetic UI tweaks.',
      'When buyer switching costs are low (food delivery, consumer retail), competing solely on discounts destroys gross margin.',
      'Always map how a proposed IT project affects Cost Leadership vs Differentiation.'
    ],
    baChecklist: 'Ask before writing a BRD: Does this requirement deepen customer lock-in, cut unit cost, or unlock a defensible segment?'
  },
  {
    id: 'acu-revenue',
    pillar: 'Revenue & Pricing',
    title: 'Revenue Models, Pricing Power & Discount Elasticity',
    summary: 'Understand SaaS, Marketplace Take-Rate, Freemium, Usage-Based pricing, and why discounting crushes profit.',
    plainEnglish: [
      'Every business model aligns revenue with customer value differently: SaaS Subscriptions optimize predictable Annual Recurring Revenue (ARR); Marketplaces earn a Take-Rate % on Gross Merchandise Value (GMV); Usage-Based models scale with consumption (API calls, cloud compute); Freemium lowers acquisition friction.',
      'CRITICAL MARGIN RULE: A 10% price discount does NOT reduce profit by 10%. If Gross Margin is 30%, cutting price by 10% wipes out 33% of your gross profit—meaning you must sell 50% more volume just to earn the same dollar profit!'
    ],
    keyTakeaways: [
      'Track Net Dollar Retention (NDR): >100% means expansion from existing customers outweighs churn.',
      'Tiered pricing (Good / Better / Best) captures high willingness-to-pay without pricing out smaller buyers.',
      'Require approval workflows (FRD rules) on sales discounts above threshold margins.'
    ],
    baChecklist: 'Use the Interactive Discount Impact Simulator below to see how small discounts affect required sales volume.'
  },
  {
    id: 'acu-financials',
    pillar: 'Financial Literacy',
    title: 'Reading P&L (Income Statement), Balance Sheet & Cash Flow',
    summary: 'Speak the CFO’s language so your business cases get funded and your metrics reflect real profitability.',
    plainEnglish: [
      '1. Income Statement (P&L) over a period: Revenue − COGS (Cost of Goods Sold, e.g., cloud hosting, payment fees, product cost) = Gross Profit. Gross Profit − Operating Expenses (R&D, Sales & Marketing, G&A) = EBITDA / Operating Profit. Subtract Taxes/Interest = Net Income.',
      '2. Balance Sheet at a point in time: Assets = Liabilities + Shareholders’ Equity. Reveals liquidity (Cash vs Short-Term Debt) and Accounts Receivable.',
      '3. Cash Flow Statement: Tracks actual cash moving in and out! Profitable companies can still go bankrupt if customers pay in 90 days (high Accounts Receivable) while suppliers demand cash in 15 days.'
    ],
    keyTakeaways: [
      'Software/AI initiatives usually target COGS reduction (hosting/support automation) or OpEx leverage (sales/ops productivity).',
      'Revenue is vanity, Profit is sanity, Cash Flow is reality.',
      'Always check Working Capital impact when changing billing or refund policies.'
    ],
    baChecklist: 'In your next BRD business case, explicitly state whether the ROI impacts Revenue, COGS, OpEx, or Cash Conversion Cycle.'
  },
  {
    id: 'acu-ops',
    pillar: 'Operations & Customers',
    title: 'Market Sizing (TAM/SAM/SOM), Funnel Math & Bottlenecks',
    summary: 'Quantify market opportunity realistically and fix the single constraint limiting operational throughput.',
    plainEnglish: [
      'Market Sizing avoids fantasy numbers: TAM (Total Addressable Market = everyone worldwide), SAM (Serviceable Available Market = segments your product/geography serves), SOM (Serviceable Obtainable Market = realistic 1–3 year capture). Use Bottom-Up sizing (Target Customers × Annual Price) rather than lazy Top-Down ("1% of a $100B market").',
      'In Operations (Theory of Constraints): improving a non-bottleneck step adds zero total throughput. Find the slowest constraint (e.g., manual KYC review), elevate it, and measure end-to-end Lead Time.'
    ],
    keyTakeaways: [
      'Bottom-up market sizing wins stakeholder credibility immediately.',
      'Cohort retention curves (Month 1 → Month 6 → Month 12) reveal whether product-market fit is real.',
      'Never automate a broken manual process without simplifying it first.'
    ],
    baChecklist: 'Always separate leading indicators (activation rate, time-to-first-value) from lagging indicators (annual churn).'
  }
];

export const INDUSTRY_CASES: IndustryCase[] = [
  {
    id: 'case-ecom',
    industry: 'E-Commerce / D2C',
    title: 'High Top-Line Sales, Shrinking Net Profit',
    difficulty: 'intermediate',
    context: 'A D2C apparel brand grew GMV +42% YoY, yet quarterly net profit fell from +8% to -3%. Marketing claims ROAS is healthy.',
    dataClues: [
      'Average Order Value (AOV) dropped from $85 to $62 due to site-wide "20% OFF" coupons.',
      'Return rate spiked from 11% to 27% on discounted impulse orders (reverse logistics costs $11/return).',
      'Free shipping threshold remained at $40 despite courier rates rising 18%.'
    ],
    challengeQuestion: 'As Lead BA, diagnose why profit turned negative and propose 3 concrete policy/system changes with measurable KPIs.',
    modelBaSolution: '1) Root Cause: Stacking 20% discounts eroded Gross Margin while low $40 free-shipping threshold + high return rate ($11/return) created negative contribution margin per small order. 2) Recommendations: (a) Raise free-shipping threshold from $40 to $75 to lift AOV and cover freight; (b) Replace blanket 20% coupons with tiered cart-value rewards & Final-Sale rules on clearance; (c) Implement size-fit predictor on PDPs + automated store-credit incentive for exchanges to cut cash return rate from 27% toward 16%.'
  },
  {
    id: 'case-fintech',
    industry: 'FinTech / Lending',
    title: 'KYC Onboarding Backlog & Drop-Off Spike',
    difficulty: 'advanced',
    context: 'A digital SME lending platform sees 52% of loan applicants drop off during KYC verification, and compliance analysts face a 6-day backlog.',
    dataClues: [
      '71% of manual holds are triggered by minor OCR name mismatches ("R. Sharma" vs "Rahul Sharma").',
      'Applicants are forced to upload 4 PDFs upfront before seeing indicative eligibility.',
      'Mobile camera uploads fail silently 19% of the time on files > 5MB.'
    ],
    challengeQuestion: 'Redesign the onboarding workflow & requirement rules to cut drop-off and analyst backlog without compromising AML compliance.',
    modelBaSolution: '1) Progressive Disclosure: Show indicative eligibility after 3 basic fields before asking for heavy documents. 2) Tech/UX NFRs: Add client-side image compression + clear inline upload errors. 3) Compliance Rule Engine (FRD): Introduce confidence-scored fuzzy name matching (>=90% + PAN/Tax ID exact match auto-passes with audit log), routing only <90% or high-risk PEP matches to human analysts. Expected impact: cuts manual queue by ~65% and reduces 6-day SLA to <4 hours.'
  },
  {
    id: 'case-saas',
    industry: 'B2B SaaS',
    title: 'Enterprise Churn Wave at Renewal Month 12',
    difficulty: 'advanced',
    context: 'A B2B analytics SaaS closes strong Enterprise deals, but 34% churn at their first annual renewal.',
    dataClues: [
      'Accounts with <= 2 active weekly users at Day 60 have a 78% churn rate.',
      'Enterprise buyers complain setup requires engineering CSV scripts.',
      'Customer Success only notices inactivity 30 days before renewal.'
    ],
    challengeQuestion: 'Define the BA product, data, and operational intervention plan.',
    modelBaSolution: '1) Leading Indicator Metric: Define "Activated Account" as >=5 weekly active users + 1 automated connector within 30 days. 2) Product Requirements: Build self-serve OAuth connectors + pre-built dashboard templates to remove engineering dependency during onboarding. 3) Early-Warning Workflow: Sync product usage telemetry into CRM (SQL/BI alert) so CS triggers executive intervention at Day 45 if active seats < 3—not Month 11.'
  },
  {
    id: 'case-health',
    industry: 'Healthcare Operations',
    title: 'Clinic Appointment No-Shows & Scheduling Waste',
    difficulty: 'intermediate',
    context: 'A multi-city diagnostic chain suffers an 18% patient no-show rate, costing $140K/month in idle MRI/lab capacity.',
    dataClues: [
      'Bookings made >7 days ahead have a 29% no-show rate vs 6% for <48h bookings.',
      'Patients only receive one email confirmation at booking time; phone rescheduling requires 12-minute hold times.',
      'Waitlisted patients are never auto-notified when slots open.'
    ],
    challengeQuestion: 'Specify the To-Be scheduling process and requirements.',
    modelBaSolution: '1) Automated Reminders: Send WhatsApp/SMS reminders at T-48h and T-12h with 1-tap Confirm / Reschedule links (eliminating phone hold friction). 2) Smart Waitlist Engine: When a slot cancels, automatically broadcast a 15-minute claim link to waitlisted patients. 3) Predictive Overbooking: Apply data-driven 8% overbooking buffer solely on >7-day high-no-show slots.'
  }
];
