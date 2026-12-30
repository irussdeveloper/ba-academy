import { Difficulty } from '../types/academy';

export interface TechModule {
  id: string;
  toolName: string;
  title: string;
  difficulty: Difficulty;
  summary: string;
  concepts: string[];
  codeTitle: string;
  codeSnippet: string;
  scenario: string;
  assignment: string;
}

export const TECH_MODULES: TechModule[] = [
  {
    id: 'tech-excel',
    toolName: 'Advanced Excel',
    title: 'XLOOKUP, SUMIFS, Pivot Tables, Power Query & Dynamic Arrays',
    difficulty: 'beginner',
    summary: 'Move beyond basic VLOOKUPs into resilient financial/operational modeling, automated cleanup with Power Query, and dynamic filtering.',
    concepts: [
      'XLOOKUP replaces VLOOKUP/HLOOKUP: searches left or right, defaults to exact match, and includes built-in not-found fallback.',
      'SUMIFS / COUNTIFS aggregate multi-condition tables cleanly (e.g., Paid revenue by Region AND Product Category).',
      'Pivot Tables + Slicers let BAs slice 50,000 rows in 30 seconds for executive workshops.',
      'Power Query (Get & Transform) records repeatable cleaning steps (trim whitespace, split columns, unpivot monthly columns) with 1-click Refresh.',
      'Dynamic Arrays (=FILTER, =UNIQUE, =SORT) auto-expand output ranges without dragging formulas.'
    ],
    codeTitle: 'High-Value Excel Formulas for BAs',
    codeSnippet: `// 1. Safe Lookup with fallback
=XLOOKUP(A2, Customers!A:A, Customers!C:C, "Unknown Segment")

// 2. Multi-condition Revenue Rollup
=SUMIFS(Orders!E:E, Orders!C:C, "Paid", Orders!D:D, ">=2026-01-01")

// 3. Dynamic Filtered List of Top Orders (> $1,000)
=SORT(FILTER(Orders!A2:E500, (Orders!C2:C500="Paid")*(Orders!E2:E500>1000)), 5, -1)`,
    scenario: 'Finance sends 12 messy monthly CSV exports with merged headers and trailing spaces. Manually fixing them takes 4 hours every month.',
    assignment: 'In your Notes, write the exact Power Query steps (e.g., Remove Top Rows → Promote Headers → Trim → Unpivot) and one SUMIFS formula to automate a monthly regional sales summary.'
  },
  {
    id: 'tech-powerbi',
    toolName: 'Power BI & DAX',
    title: 'Star Schema Modeling, Measures vs Calculated Columns & DAX',
    difficulty: 'intermediate',
    summary: 'Design fast, accurate BI dashboards using Star Schema relationships and dynamic DAX measures instead of bloated flat tables.',
    concepts: [
      'Always build a Star Schema: central Fact table (Orders/Events) surrounded by Dimension tables (Customers, Products, Calendar).',
      'Calculated Columns evaluate row-by-row during refresh (consume RAM); Measures evaluate dynamically at query time based on filter context (always prefer Measures for ratios & totals!).',
      'CALCULATE() is the superpower of DAX—it modifies filter context (e.g., computing Paid Revenue regardless of UI slicer state).',
      'Use DIVIDE(numerator, denominator, 0) instead of "/" to avoid ugly Infinity/NaN errors on dashboards.'
    ],
    codeTitle: 'Core BA DAX Measures',
    codeSnippet: `Total Paid Revenue =
CALCULATE(
    SUM(OrderItems[NetAmount]),
    Orders[Status] = "Paid"
)

Gross Margin % =
DIVIDE([Total Paid Revenue] - [Total Cost], [Total Paid Revenue], 0)

Prior Year Revenue =
CALCULATE([Total Paid Revenue], SAMEPERIODLASTYEAR(DimDate[Date]))`,
    scenario: 'An executive Power BI report loads in 25 seconds and shows wrong Gross Margin averages because someone averaged pre-calculated row margins.',
    assignment: 'Explain in your Notes why averaging a "Margin %" Calculated Column produces wrong category totals, and write the correct DAX Measure using DIVIDE.'
  },
  {
    id: 'tech-tableau',
    toolName: 'Tableau',
    title: 'Dimensions vs Measures, LOD Expressions & Visual Best Practices',
    difficulty: 'intermediate',
    summary: 'Turn operational datasets into clear visual stories using Tableau Pills (Blue Discrete vs Green Continuous) and Level of Detail (LOD) expressions.',
    concepts: [
      'Blue Pills = Discrete (create headers/categories); Green Pills = Continuous (create numerical axes).',
      'LOD Expressions control aggregation granularity independently of the chart view: FIXED, INCLUDE, EXCLUDE.',
      '{FIXED [Customer ID] : MIN([Order Date])} finds each customer\'s true first purchase date for Cohort Retention analysis.',
      'Visual rules: Bar charts for category comparison, Line charts for trends over time, Scatter plots for correlation; avoid 3D or cluttered pie charts (>5 slices).'
    ],
    codeTitle: 'Tableau LOD Cohort & Share Calculations',
    codeSnippet: `// Customer Acquisition Cohort Month
{ FIXED [Customer ID] : MIN(DATETRUNC('month', [Order Date])) }

// % of Total Revenue Ignoring Category Filter
SUM([Sales]) / MAX({ FIXED : SUM([Sales]) })`,
    scenario: 'Marketing asks for a Cohort Retention heatmap showing what % of January signups still purchased in Month 2 and Month 3.',
    assignment: 'Write out in your Notes which chart type fits (1) Monthly MRR trend, (2) CAC vs LTV across 15 segments, and (3) Order Status share.'
  },
  {
    id: 'tech-python',
    toolName: 'Python & Pandas',
    title: 'Exploratory Data Analysis (EDA) with Python & Pandas',
    difficulty: 'intermediate',
    summary: 'Analyze datasets too messy or large for Excel using 10 essential Pandas commands for cleaning, grouping, and anomaly detection.',
    concepts: [
      'DataFrame = tabular structure in Pandas (like a programmable Excel sheet / SQL table).',
      'Always inspect shape, nulls, and data types first: df.info(), df.isna().sum(), df.describe().',
      'Filter rows cleanly with boolean masks: df[df["status"] == "paid"].',
      'Group & aggregate multiple metrics simultaneously with .groupby("category").agg(...).'
    ],
    codeTitle: 'BA Exploratory Analysis Script (Pandas)',
    codeSnippet: `import pandas as pd

df = pd.read_csv("orders.csv", parse_dates=["order_date"])
print(df.isna().sum())  # Check missing values

paid = df[df["status"] == "paid"].copy()
paid["net_rev"] = paid["qty"] * paid["price"] * (1 - paid["discount"])

summary = paid.groupby("channel").agg(
    orders=("order_id", "nunique"),
    total_revenue=("net_rev", "sum"),
    avg_order_val=("net_rev", "mean")
).sort_values("total_revenue", ascending=False)
print(summary)`,
    scenario: 'A 400,000-row clickstream CSV crashes Excel on your laptop before a stakeholder meeting.',
    assignment: 'Write a 6-line Pandas snippet in your Notes that loads "tickets.csv", drops rows where "category" is null, and counts tickets per priority.'
  },
  {
    id: 'tech-stats',
    toolName: 'Statistics & A/B Testing',
    title: 'Distributions, Correlation vs Causation & Hypothesis Testing',
    difficulty: 'intermediate',
    summary: 'Avoid costly false conclusions by knowing when to use Median vs Mean, spotting confounding variables, and validating A/B experiments.',
    concepts: [
      'Mean is skewed by extreme outliers (e.g., 1 enterprise whale order); always check Median (P50) and P95 for order values and latency.',
      'Correlation (r) does NOT prove causation—ice cream sales and drowning correlate due to summer weather (confounding variable).',
      'A/B Testing steps: State Null Hypothesis (H0: no difference), choose primary KPI + guardrail metric (e.g., Conversion up, Refunds flat), lock sample size BEFORE peeking, evaluate p-value (< 0.05 = <5% chance result is random noise).'
    ],
    codeTitle: 'A/B Test Evaluation Checklist',
    codeSnippet: `Control (Old Checkout):  5,000 users -> 500 orders (10.0% Conv)
Variant (1-Page):        5,000 users -> 585 orders (11.7% Conv)

Relative Lift: (11.7 - 10.0) / 10.0 = +17.0%
Statistical Significance (2-proportion z-test): p = 0.006 (< 0.05 -> Ship!)
Guardrail Check: Refund rate stayed flat at 2.1% (Pass!)`,
    scenario: 'A PM wants to stop an A/B test after 1 day because Variant B is "+25% ahead" on just 80 visitors.',
    assignment: 'Explain in your Notes why stopping an A/B test early ("peeking") causes false positives, and name 1 primary KPI + 1 guardrail metric for a "Free Shipping Banner" test.'
  },
  {
    id: 'tech-apis',
    toolName: 'APIs, JSON & Webhooks',
    title: 'Reading REST APIs, Status Codes, JSON Payloads & Idempotency',
    difficulty: 'advanced',
    summary: 'Partner seamlessly with backend engineers by documenting API contracts, error codes, webhooks, and retry-safe requirements.',
    concepts: [
      'HTTP Methods: GET (read), POST (create/action), PUT/PATCH (update), DELETE (remove).',
      'Key Status Codes: 200 OK, 201 Created, 400 Bad Request (validation error), 401 Unauthorized, 403 Forbidden, 404 Not Found, 429 Too Many Requests (rate limit), 500 Server Error.',
      'Webhooks push real-time events from vendor → your server (e.g., payment.succeeded) instead of polling every 5 seconds.',
      'Idempotency Key prevents double-charging when a mobile user taps "Pay" twice on slow 4G.'
    ],
    codeTitle: 'API Contract & Webhook Payload Spec',
    codeSnippet: `POST /v1/refunds
Headers: { "Authorization": "Bearer <token>", "Idempotency-Key": "ord_101_ref_1" }
Request Body:
{
  "orderId": "ord_101",
  "amountCents": 4500,
  "reason": "customer_cancelled"
}

Response (201 Created):
{ "refundId": "ref_9981", "status": "processing" }`,
    scenario: 'Mobile checkout occasionally charges customers twice when users retry after a timeout.',
    assignment: 'Write 2 Gherkin Acceptance Criteria in your Notes specifying how the backend must behave when the same Idempotency-Key is sent twice.'
  },
  {
    id: 'tech-jira',
    toolName: 'Jira & Confluence',
    title: 'Backlog Hierarchy, Workflows, JQL Queries & Confluence PRDs',
    difficulty: 'beginner',
    summary: 'Organize engineering delivery cleanly from high-level Epics down to testable Jira tickets, custom JQL filters, and searchable Confluence specs.',
    concepts: [
      'Hierarchy: Initiative/Goal → Epic (multi-sprint outcome) → Story / Bug / Task → Sub-task (dev/QA breakdown).',
      'Workflow states: Backlog → Ready for Dev (DoR met) → In Progress → Code Review → QA → UAT → Done.',
      'JQL (Jira Query Language) lets BAs audit blocked tickets, missing acceptance criteria, or sprint carryover in seconds.',
      'Confluence stores living BRDs, Decision Logs (who decided what & why), and Architecture diagrams linked directly inside Jira Epics.'
    ],
    codeTitle: 'Useful BA JQL Filters',
    codeSnippet: `// 1. All unresolved high-priority bugs in current sprint
project = PAY AND issuetype = Bug AND priority in (Highest, High) AND sprint in openSprints() AND resolution = Unresolved

// 2. Stories waiting for BA / UAT sign-off
project = PAY AND status = "Ready for UAT" ORDER BY updated ASC`,
    scenario: 'Important scope decisions buried in Slack threads keep getting forgotten 3 weeks later.',
    assignment: 'Outline a 4-column Confluence Decision Log table in your Notes (Decision, Options Considered, Owner, Date) and write 1 JQL filter for stories updated in the last 7 days.'
  },
  {
    id: 'tech-ai',
    toolName: 'AI Tools for BAs',
    title: 'Prompt Engineering for Elicitation, Edge Cases, SQL & Verification',
    difficulty: 'beginner',
    summary: 'Multiply your speed 3x with AI copilots while protecting confidential company data and rigorously verifying outputs.',
    concepts: [
      'Use Context → Role → Task → Constraints → Output Format (e.g., "Act as a Senior FinTech BA. Convert these notes into 5 Gherkin scenarios including 2 negative cases").',
      'Great BA AI use cases: summarizing messy workshop transcripts, brainstorming edge cases, drafting SQL starters, explaining legacy code/regex.',
      'NEVER paste PII (customer names, emails, keys, financial dumps) into public AI tools—always anonymize schema/sample data first.',
      'Trust but verify: AI can hallucinate regulatory rules or subtle SQL JOIN bugs—always validate against domain SMEs and real test data.'
    ],
    codeTitle: 'High-Leverage BA Prompt Template',
    codeSnippet: `Role: Senior Business Analyst in B2B SaaS Billing.
Context: We are adding mid-cycle seat upgrades with proration.
Task: List 6 edge cases QA and Engineering might miss (timezone boundaries, failed card on upgrade, downgrade within 24h, tax rounding).
Format: Table with [Edge Case | Expected System Behavior | Priority].`,
    scenario: 'A junior analyst pastes real customer transaction CSVs into a public chatbot and ships unverified SQL with a Cartesian join.',
    assignment: 'Write a 3-rule "Safe AI Usage Policy" for your BA team in your Notes covering PII anonymization, SQL validation, and stakeholder verification.'
  }
];
