import { Lesson } from '../types/academy';

export const BA_LESSONS: Lesson[] = [
  {
    id: 'ba-role',
    moduleId: 'fundamentals',
    moduleName: '1. BA Fundamentals',
    title: 'What a Business Analyst Actually Does (BABOK & BA vs PO vs PM)',
    difficulty: 'beginner',
    estimatedMinutes: 15,
    summary: 'Understand the core purpose of Business Analysis: bridging business problems and technical/process solutions so organizations only build what creates measurable value.',
    plainEnglish: [
      'A Business Analyst (BA) is an investigator and translator. Businesses rarely know the exact technical solution they need—they feel pain (slow onboarding, rising refunds, manual Excel chaos). Your job is to uncover the root problem, align stakeholders, define clear requirements, and verify the solution actually solves the business need.',
      'In BABOK (Business Analysis Body of Knowledge), BA work spans 6 Knowledge Areas: Planning & Monitoring, Elicitation & Collaboration, Requirements Life Cycle Management, Strategy Analysis, Requirements Analysis & Design Definition, and Solution Evaluation.',
      'Know the boundary between roles: the Project Manager (PM) owns timeline, budget, and delivery risk ("When & How much"); the Product Owner (PO) owns backlog priority and product ROI ("What next"); the BA owns requirement clarity, process logic, edge cases, and business rules ("Why & Exactly How").'
    ],
    keyPoints: [
      'Start with the business problem ("Why"), never jump straight to UI or features ("What").',
      'Requirements Traceability ensures every feature maps back to a real business objective.',
      'A good BA prevents expensive rework—fixing a requirement mistake after coding costs 10x–100x more than catching it during discovery.',
      'BAs work across IT software projects, process optimization, compliance, and data/BI initiatives.'
    ],
    realExample: {
      companyContext: 'Mid-sized Retail Bank',
      scenario: 'Leadership asks IT to "build a new mobile loan app" because loan approvals take 9 days.',
      baAction: 'Instead of writing app screens immediately, the BA shadows loan officers and discovers 6 of the 9 days are spent manually re-keying PDF income statements into a legacy underwriting system. Adding automated OCR + API validation cut turnaround to 18 hours without rebuilding the entire mobile app.'
    },
    mermaidTitle: 'BA Value Chain (Need to Solution)',
    mermaidCode: `flowchart LR
  A["Business Pain or Opportunity"] --> B["Strategy & Root Cause"]
  B --> C["Elicitation with Stakeholders"]
  C --> D["Requirements & Process Models"]
  D --> E["Build & UAT Validation"]
  E --> F["Measured Business Outcome"]`,
    assignment: 'In your Lesson Notes below, pick an app you use daily (e.g., food delivery or banking). Write 1 business problem it solves, 2 stakeholder groups involved, and 1 hidden operational rule the BA had to define.'
  },
  {
    id: 'sdlc-agile',
    moduleId: 'delivery',
    moduleName: '2. SDLC & Agile/Scrum',
    title: 'SDLC Models, Agile, Scrum Ceremonies & Kanban Flow',
    difficulty: 'beginner',
    estimatedMinutes: 18,
    summary: 'Master how software and business changes move from idea to production across Waterfall, V-Model, Scrum, and Kanban—and what the BA delivers in each.',
    plainEnglish: [
      'The Software Development Life Cycle (SDLC) defines the phases of delivering a system: Initiation/Discovery → Requirements → Design → Build → Testing (QA & UAT) → Deployment → Maintenance.',
      'Waterfall locks scope upfront with comprehensive BRD/FRD/SRS documents—ideal when regulations, hardware, or fixed contracts make late changes risky. Agile/Scrum embraces evolving scope via 1–4 week Sprints, delivering working increments early and adapting from feedback.',
      'Inside Scrum, the BA collaborates closely with the Product Owner before and during sprints: refining the Product Backlog ("Definition of Ready"), clarifying edge cases during Daily Standups, validating outcomes in Sprint Reviews, and improving workflow in Retrospectives.'
    ],
    keyPoints: [
      'Waterfall = Fixed Scope, Variable Time/Cost; Agile = Fixed Sprint Capacity, Prioritized Scope.',
      'Definition of Ready (DoR) protects devs from starting vague stories; Definition of Done (DoD) guarantees tested, deployable quality.',
      'Kanban optimizes continuous flow (WIP limits + cycle time)—great for BA support/operations teams.',
      'User Acceptance Testing (UAT) is where the BA verifies the built software matches real business scenarios.'
    ],
    realExample: {
      companyContext: 'Healthcare SaaS Platform',
      scenario: 'Engineering complains that Sprint tickets get blocked mid-week due to missing insurance validation rules.',
      baAction: 'The BA introduces a "Three Amigos" backlog refinement session (BA + QA + Tech Lead) 4 days before Sprint Planning and enforces a Definition of Ready checklist requiring error states and edge cases before any story enters a sprint.'
    },
    mermaidTitle: 'Agile Sprint & BA Collaboration Loop',
    mermaidCode: `flowchart TD
  A["Product Backlog"] --> B["BA Backlog Refinement & DoR"]
  B --> C["Sprint Planning"]
  C --> D["2-Week Sprint Execution"]
  D --> E["QA & UAT Verification"]
  E --> F["Sprint Review Demo"]
  F --> G["Sprint Retrospective"]
  G --> A`,
    assignment: 'Compare Waterfall vs Scrum for two scenarios in your Notes: (1) A government tax compliance engine, and (2) A consumer fitness app startup. Justify which SDLC fits each.'
  },
  {
    id: 'elicitation',
    moduleId: 'elicitation',
    moduleName: '3. Elicitation & Stakeholders',
    title: 'Requirement Elicitation Techniques & Running Discovery Workshops',
    difficulty: 'beginner',
    estimatedMinutes: 16,
    summary: 'Learn how to extract unspoken rules, hidden edge cases, and real user needs—not just wishlists—using structured elicitation methods.',
    plainEnglish: [
      'Stakeholders rarely hand you clean requirements. They often tell you solutions ("Give me an Export to Excel button") instead of needs ("I spend 3 hours every Friday reconciling failed payouts"). Elicitation is the craft of uncovering the underlying need.',
      'Choose the right technique for the situation: 1-on-1 Interviews for sensitive or deep domain knowledge; Workshops (JAD) to resolve cross-team conflicts fast; Job Shadowing/Observation to catch "workarounds" people forget to mention; Document Analysis to extract legacy system rules; Surveys for large user bases; Prototyping/Wireframes to spark concrete feedback.',
      'Always separate Needs (business outcome), Wants (nice-to-have UI preferences), and Constraints (legal, budget, API limits).'
    ],
    keyPoints: [
      'Never ask "What do you want the system to do?" Ask "Walk me through the last time you handled an exception."',
      'Observation beats interviews when uncovering undocumented Excel workarounds.',
      'Prepare a workshop agenda, timebox discussions, capture a Parking Lot for off-topic ideas, and send written summary notes within 24 hours.',
      'Prototypes (even rough sketches) reduce requirement misunderstandings dramatically.'
    ],
    realExample: {
      companyContext: 'Logistics & Fleet Startup',
      scenario: 'Dispatch managers insist in interviews that assigning drivers follows a strict "nearest available driver" rule.',
      baAction: 'During 2 hours of live desk shadowing, the BA notices dispatchers manually skip certain drivers on Fridays due to regional permit expirations and maximum weekly driving hour laws. Capturing those hidden rules saved the automated routing launch from compliance fines.'
    },
    mermaidTitle: 'Choosing the Right Elicitation Technique',
    mermaidCode: `flowchart TD
  A["Need to Elicit Requirements"] --> B{"Multiple Teams Disagree?"}
  B -- Yes --> C["Facilitated JAD Workshop"]
  B -- No --> D{"Hidden Manual Steps?"}
  D -- Yes --> E["Job Shadowing / Observation"]
  D -- No --> F{"Legacy Rules or Large Audience?"}
  F -- "Legacy Rules" --> G["Document & System Analysis"]
  F -- "Large Audience" --> H["Structured Survey + Follow-up"]`,
    assignment: 'Draft 5 open-ended discovery interview questions in your Notes for a restaurant owner who complains "online delivery orders are causing kitchen delays."'
  },
  {
    id: 'stakeholders',
    moduleId: 'elicitation',
    moduleName: '3. Elicitation & Stakeholders',
    title: 'Stakeholder Management, Power-Interest Grid & RACI Matrix',
    difficulty: 'beginner',
    estimatedMinutes: 14,
    summary: 'Identify who holds decision authority, who gets impacted daily, and how to prevent late-stage vetoes with Power-Interest mapping and RACI.',
    plainEnglish: [
      'Missed stakeholders are the #1 cause of UAT rejections. You might delight the Sales VP, only for Legal or Finance to block launch two days before go-live because nobody consulted them.',
      'Use a Power-Interest Grid to plan communication: High Power + High Interest = Manage Closely (weekly workshops, sign-offs); High Power + Low Interest = Keep Satisfied (concise executive updates); Low Power + High Interest = Keep Informed (end-user previews, champion feedback); Low Power + Low Interest = Monitor.',
      'Use a RACI Matrix to eliminate confusion over ownership: Responsible (does the work), Accountable (final approver—strictly ONE person per task), Consulted (two-way input before decision), Informed (one-way update after decision).'
    ],
    keyPoints: [
      'Every row in a RACI matrix must have exactly one "A" (Accountable) to avoid diffused ownership.',
      'Frontline end-users often have Low Power but High Interest—ignoring them guarantees adoption failure.',
      'Identify silent blockers early: Security, Compliance, Tax/Finance, and Customer Support.'
    ],
    realExample: {
      companyContext: 'B2B Subscription SaaS',
      scenario: 'Product builds an instant self-serve plan downgrade flow, but Billing Operations blocks release at UAT.',
      baAction: 'The BA creates a Stakeholder Map and RACI matrix for all billing changes, placing Finance Controller as "A" on proration/credit-note rules and Support Lead as "C" on cancellation messaging.'
    },
    mermaidTitle: 'Power-Interest Stakeholder Matrix',
    mermaidCode: `flowchart LR
  subgraph HighPower["High Power"]
    A["Keep Satisfied: Exec Sponsors"]
    B["Manage Closely: Product Owner & Ops Head"]
  end
  subgraph LowPower["Low Power"]
    C["Monitor: Peripheral Teams"]
    D["Keep Informed: End Users & Support"]
  end`,
    assignment: 'In your Notes, build a 4-row RACI table (columns: BA, PM, Tech Lead, Compliance Lead) for "Approving a New Payment Gateway Integration."'
  },
  {
    id: 'brd-frd-srs',
    moduleId: 'documentation',
    moduleName: '4. Requirements & Docs',
    title: 'BRD vs FRD vs SRS: Mastering Enterprise Documentation',
    difficulty: 'intermediate',
    estimatedMinutes: 20,
    summary: 'Clearly distinguish Business Requirements (BRD), Functional Requirements (FRD), and Software Requirements (SRS)—and know how to structure each.',
    plainEnglish: [
      'Many junior BAs confuse BRD, FRD, and SRS. Think of them as zooming in from 30,000 feet down to street level.',
      'BRD (Business Requirements Document) answers "WHY & WHAT business outcome": business objectives, current pain, ROI/KPIs, high-level scope, assumptions, and constraints. Audience: Executive Sponsors and Business Heads.',
      'FRD (Functional Requirements Document) answers "WHAT the system must behave like": business rules, user workflows, screen behaviors, validations, permissions, and reports. Audience: POs, QA, UI/UX, and Business SMEs.',
      'SRS (Software Requirements Specification) adds technical precision ("HOW system components & constraints behave"): functional specs plus Non-Functional Requirements (NFRs) like latency (<200ms), 99.95% uptime, encryption, API contracts, and data retention. Audience: Architects and Engineers.'
    ],
    keyPoints: [
      'Always define Non-Functional Requirements (Performance, Security, Scalability, Availability, Auditability)—systems fail in production mostly due to missing NFRs.',
      'Never use ambiguous words like "fast", "user-friendly", or "secure". Quantify: "95th percentile search response <= 300ms under 500 concurrent users."',
      'Maintain a Requirements Traceability Matrix (RTM) linking Business Req ID → Functional Req ID → Test Case ID.'
    ],
    realExample: {
      companyContext: 'E-Commerce Marketplace',
      scenario: 'A promo-code feature passes functional tests but crashes the checkout database during a flash sale.',
      baAction: 'The BA adds an SRS Non-Functional Requirements section specifying peak load (2,000 checkouts/min), idempotent coupon redemption locking, and Redis caching SLA before relaunch.'
    },
    mermaidTitle: 'Requirements Zoom Levels & Traceability',
    mermaidCode: `flowchart TD
  A["BRD: Business Need & KPIs"] --> B["FRD: Functional Rules & Workflows"]
  B --> C["SRS: System Specs, APIs & NFRs"]
  C --> D["Test Cases & UAT Sign-off"]`,
    assignment: 'Open the Template Studio tab right after reading this lesson, inspect the BRD and SRS templates, and write 2 measurable Non-Functional Requirements in your Notes for an online exam portal.'
  },
  {
    id: 'user-stories',
    moduleId: 'documentation',
    moduleName: '4. Requirements & Docs',
    title: 'User Stories (INVEST), Gherkin Acceptance Criteria & Use Cases',
    difficulty: 'intermediate',
    estimatedMinutes: 18,
    summary: 'Write developer-ready User Stories, testable Given/When/Then Acceptance Criteria, and structured Use Cases with happy and exception paths.',
    plainEnglish: [
      'A User Story uses the format: "As a [role], I want [capability], so that [measurable value]." Crucially, the "so that" clause explains the business intent—never skip it.',
      'Validate every story with INVEST: Independent, Negotiable, Valuable, Estimable, Small (fits in one sprint), Testable.',
      'Acceptance Criteria remove guesswork using Gherkin syntax: GIVEN [precondition], WHEN [user/system action], THEN [observable outcome]. Always include negative/error scenarios—not just the happy path!',
      'When workflows involve complex system-to-system rules or multi-actor steps, supplement stories with a Use Case (Actor, Preconditions, Main Success Scenario, Alternate Flows, Exception Flows, Postconditions).'
    ],
    keyPoints: [
      'Vertical slicing: split big Epics by workflow step or business rule ("Pay by Card" first, "Pay by Wallet" next)—never horizontally ("Story 1: Build DB, Story 2: Build API, Story 3: Build UI").',
      'Every Acceptance Criterion must be binary (Pass/Fail) for QA.',
      'Use Cases shine in regulated banking, insurance, and API workflows where alternate/exception paths matter.'
    ],
    realExample: {
      companyContext: 'EdTech Subscription Checkout',
      scenario: 'A user story says "As a student, I want to apply a discount code." Developers hardcode single-use check, missing expired codes and currency rounding.',
      baAction: 'The BA rewrites Acceptance Criteria with 4 Gherkin scenarios: (1) Valid code reduces subtotal, (2) Expired code displays clear inline error, (3) Already-redeemed code blocks reuse, (4) Minimum cart value rule enforced.'
    },
    mermaidTitle: 'Epic to Vertical User Story Slicing',
    mermaidCode: `flowchart TD
  E["Epic: Checkout Payments"] --> S1["Story 1: Card Payment + Receipt"]
  E --> S2["Story 2: UPI / Wallet Payment"]
  E --> S3["Story 3: Partial Refund & Webhook"]
  S1 --> AC["Gherkin AC: Happy + Error Paths"]`,
    assignment: 'Write 1 User Story (with "so that") and 3 Gherkin (Given/When/Then) Acceptance Criteria—including 1 error case—for a "Forgot Password OTP Reset" feature.'
  },
  {
    id: 'bpmn-uml',
    moduleId: 'modeling',
    moduleName: '5. Process & System Modeling',
    title: 'Process Mapping, BPMN 2.0 Gateways & UML Diagrams',
    difficulty: 'intermediate',
    estimatedMinutes: 22,
    summary: 'Turn messy paragraphs into unambiguous visual blueprints using As-Is vs To-Be process maps, BPMN Swimlanes/Gateways, and UML Use Case/Sequence diagrams.',
    plainEnglish: [
      'Humans miss contradictions in 10-page prose, but spot them immediately in a diagram. Before optimizing any process, map the "As-Is" (current state) to expose bottlenecks, handoffs, and rework loops—then design the "To-Be" (future state).',
      'In BPMN 2.0: Swimlanes show WHO does each step (Customer, Sales, Finance, System); Circles represent Events (Start, Intermediate Timer/Message, End); Rectangles are Tasks; Diamonds are Gateways: Exclusive XOR (only ONE path taken), Parallel AND (ALL paths run simultaneously), Inclusive OR (one or more paths).',
      'In UML: Use Case Diagrams map Actors vs System Boundaries; Activity Diagrams show workflow logic; Sequence Diagrams trace exact time-ordered messages between User, Frontend, Backend, and Third-Party APIs.'
    ],
    keyPoints: [
      'Every BPMN flow must have a clear Start Event and End Event(s)—never leave dangling dead ends.',
      'Swimlane crossings reveal organizational friction and delay points.',
      'Sequence diagrams are your secret weapon when collaborating with backend API engineers.'
    ],
    realExample: {
      companyContext: 'Insurance Claims Processing',
      scenario: 'Auto claims average 14 days because Fraud Check waits for Repair Estimate even though they are independent.',
      baAction: 'Using BPMN, the BA replaces a sequential chain with a Parallel AND Gateway so Fraud Verification and Garage Estimate run simultaneously, cutting cycle time by 45%.'
    },
    mermaidTitle: 'BPMN-Style Sequence: API Order Validation',
    mermaidCode: `sequenceDiagram
  participant C as Customer
  participant App as Checkout UI
  participant Pay as Payment Gateway
  participant OMS as Order System
  C->>App: Clicks Pay Now
  App->>Pay: Authorize Card (Idempotency Key)
  alt Payment Approved
    Pay-->>App: 200 OK (Txn ID)
    App->>OMS: Create Confirmed Order
    OMS-->>C: Order Confirmation Email
  else Card Declined
    Pay-->>App: 402 Declined
    App-->>C: Show Retry / Alternate Method
  end`,
    assignment: 'Map an "As-Is" vs "To-Be" flow in bullet steps inside your Notes for returning an online purchase (highlight at least 1 Exclusive decision gateway and 1 handoff between Customer, Warehouse, and Finance).'
  },
  {
    id: 'rca-gap-swot',
    moduleId: 'analysis',
    moduleName: '6. Analysis & Decision Frameworks',
    title: 'Gap Analysis, Root Cause Analysis (5 Whys & Fishbone) & SWOT',
    difficulty: 'intermediate',
    estimatedMinutes: 17,
    summary: 'Diagnose why performance lags and evaluate strategic options rigorously using Gap Analysis, 5 Whys, Ishikawa (Fishbone), and SWOT.',
    plainEnglish: [
      'Gap Analysis is structured comparison: Current State (As-Is) vs Desired Future State (To-Be) → Identified Gaps → Actionable Remediation Plan across People, Process, Technology, and Data.',
      'Root Cause Analysis (RCA) stops teams from treating symptoms. The "5 Whys" keeps asking "Why?" until you hit a controllable process/system cause (not blaming a person). The Fishbone (Ishikawa) diagram groups causes into 6 categories: People, Process, Technology, Policy, Data, Environment.',
      'SWOT evaluates internal Strengths & Weaknesses against external Opportunities & Threats—best used during Strategy Analysis before approving major initiatives.'
    ],
    keyPoints: [
      'In 5 Whys, stop blaming individuals ("Staff forgot")—trace to the system/process flaw ("No automated validation check existed").',
      'Always examine Gaps across 4 lenses: People, Process, Technology, Data.',
      'Combine SWOT with TOWS: ask how Strengths can capture Opportunities or neutralize Threats.'
    ],
    realExample: {
      companyContext: 'B2B SaaS Onboarding',
      scenario: '38% of new enterprise customers fail to launch within 30 days.',
      baAction: 'Running a 5 Whys RCA: (1) Why delayed? Data import fails. (2) Why fails? CSV format errors. (3) Why errors? Customers export messy ERP dates. (4) Why unnoticed? Uploader fails silently without row-level error hints. Fix: Build pre-upload CSV validator + sample template—launch rate jumps from 62% to 89%.'
    },
    mermaidTitle: 'Root Cause & Gap Bridge',
    mermaidCode: `flowchart LR
  A["Symptom: 38% Onboarding Drop"] --> B["5 Whys / Fishbone RCA"]
  B --> C["Root Cause: Silent CSV Errors"]
  D["Current State: 62% Launch"] --> E["Gap: People / Process / Tech"]
  E --> F["Target State: 90% Launch"]`,
    assignment: 'Perform a 5 Whys RCA in your Notes for this problem: "Customer support tickets doubled last month right after a mobile app redesign."'
  },
  {
    id: 'risk-prioritization',
    moduleId: 'analysis',
    moduleName: '6. Analysis & Decision Frameworks',
    title: 'Prioritization (MoSCoW, RICE) & Quantitative Risk Management',
    difficulty: 'advanced',
    estimatedMinutes: 18,
    summary: 'Say "no" diplomatically using objective scoring frameworks (MoSCoW, RICE, Value vs Effort) and build actionable Risk Registers.',
    plainEnglish: [
      'When every stakeholder says their feature is "Priority 1", BAs bring objective structure. MoSCoW categorizes scope into Must Have (non-negotiable for launch), Should Have (important, workaround exists), Could Have (nice-to-have), Won\'t Have this time (explicitly out of scope).',
      'RICE scores features numerically: (Reach × Impact × Confidence) ÷ Effort. This exposes pet projects that have huge engineering effort but tiny user reach.',
      'Risk Management identifies uncertain events before they derail delivery. Score each risk by Probability (1–5) × Impact (1–5) and assign a response strategy: Avoid, Mitigate (reduce likelihood/impact), Transfer (insurance/vendor SLA), or Accept.'
    ],
    keyPoints: [
      'Keep "Must Have" features under 60% of sprint/release effort so risk buffers remain intact.',
      'Explicitly documenting "Won\'t Have" prevents scope creep later.',
      'Risks are future possibilities ("May happen"); Issues are problems happening right now.'
    ],
    realExample: {
      companyContext: 'FinTech Wallet Launch',
      scenario: 'Marketing wants animated badges, while Compliance requires AML transaction limits and Ops wants manual freeze tools.',
      baAction: 'Using MoSCoW + RICE, the BA places AML limits and freeze tools in "Must Have" (launch blockers) and moves animated badges to "Could Have" (Phase 2), ensuring an on-time regulatory launch.'
    },
    mermaidTitle: 'Risk Response Decision Tree',
    mermaidCode: `flowchart TD
  R["Identified Project Risk"] --> S["Score = Probability x Impact"]
  S --> H{"High Score?"}
  H -- Yes --> M["Mitigate or Avoid Immediately + Owner"]
  H -- No --> L["Monitor or Transfer / Accept"]`,
    assignment: 'Rank 3 features for a new Learning App using RICE in your Notes (assign plausible numbers for Reach, Impact, Confidence %, Effort person-weeks) and explain the winner.'
  },
  {
    id: 'case-communication',
    moduleId: 'cases',
    moduleName: '7. Communication & Case Studies',
    title: 'Executive Storytelling & Real-World BA Case Walkthroughs',
    difficulty: 'advanced',
    estimatedMinutes: 25,
    summary: 'Synthesize complex analysis into crisp executive recommendations and walk through two end-to-end BA case studies (E-Commerce & FinTech).',
    plainEnglish: [
      'Senior BAs communicate using the Pyramid Principle (BLUF — Bottom Line Up Front): start with the recommendation and business impact, then present 3 supporting data pillars, and keep raw tables in the appendix.',
      'Case Study 1 — E-Commerce Checkout Drop-off (28% abandonment at payment step): Funnel data + session logs revealed hidden shipping fees appeared only at the final step AND 3DS OTP timed out on mobile networks. BA recommended upfront shipping estimator on cart page + fallback UPI/Apple Pay + retry-safe payment webhook → checkout conversion rose +11%.',
      'Case Study 2 — FinTech KYC Verification Delay: Manual review queue grew 4x. BA segmented applications via SQL, found 72% were low-risk auto-approvable mismatches (middle initial vs full name), designed fuzzy-match threshold rules + Audit Log SRS → cleared backlog by 65% in 3 weeks.'
    ],
    keyPoints: [
      'Always tailor altitude: Executives want ROI, Risk, and Decision needed; Engineers want edge cases, payloads, and NFRs; Ops wants SOPs and training impact.',
      'Resolve stakeholder conflicts by returning to shared KPIs and data—not opinions.',
      'End every BA presentation with clear Next Steps, Owners, and Dates.'
    ],
    realExample: {
      companyContext: 'Cross-Functional Steering Committee',
      scenario: 'Sales and Engineering are deadlocked over building a custom PDF report builder.',
      baAction: 'The BA queries usage logs (SQL) showing only 4% of accounts export custom layouts, while 82% simply want scheduled weekly CSV/PDF summaries. Presenting this 3-slide data deck wins unanimous agreement to build scheduled exports in 1 sprint instead of a 3-month builder.'
    },
    mermaidTitle: 'Pyramid Principle Presentation Flow',
    mermaidCode: `flowchart TD
  T["Lead with Recommendation & $ Impact"] --> P1["Pillar 1: Data / Funnel Evidence"]
  T --> P2["Pillar 2: Proposed Process / System Change"]
  T --> P3["Pillar 3: Risks, Effort & Timeline"]`,
    assignment: 'Write a 5-sentence BLUF (Bottom Line Up Front) executive summary in your Notes recommending one improvement from either the E-Commerce or FinTech KYC case study.'
  }
];
