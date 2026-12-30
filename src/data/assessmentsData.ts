import { Difficulty } from '../types/academy';

export interface QuizQuestion {
  id: string;
  topicId: string;
  topicName: string;
  difficulty: Difficulty;
  kind: 'concept' | 'scenario' | 'interview';
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  reasoning: string;
  optionExplanations: [string, string, string, string];
}

export interface FlashcardItem {
  id: string;
  topicId: string;
  topicName: string;
  front: string;
  back: string;
}

export interface InterviewQA {
  id: string;
  category: string;
  question: string;
  whatTheyLookFor: string;
  sampleAnswer: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-1',
    topicId: 'fundamentals',
    topicName: 'BA Fundamentals',
    difficulty: 'beginner',
    kind: 'concept',
    question: 'Which statement best distinguishes a Business Analyst (BA) from a Project Manager (PM) and Product Owner (PO)?',
    options: [
      'The BA owns the sprint budget while the PM writes Gherkin acceptance criteria.',
      'The BA owns requirement clarity, business rules, and edge cases; the PO owns backlog priority and ROI; the PM owns schedule, budget, and delivery risk.',
      'The BA manages engineering HR appraisals while the PO handles database migrations.',
      'There is no difference; BA and PM are interchangeable titles in BABOK.'
    ],
    correctIndex: 1,
    reasoning: 'Per BABOK and modern Agile delivery, the BA drives requirement clarity and process rules, the PO maximizes product ROI via prioritization, and the PM orchestrates schedule, budget, and delivery risk.',
    optionExplanations: [
      'Incorrect: Budgets belong to the PM or sponsor, while Gherkin acceptance criteria are authored by the BA/PO.',
      'Correct: Cleanly separates requirements clarity (BA), value prioritization (PO), and schedule/budget governance (PM).',
      'Incorrect: Engineering management and DB migrations belong to Engineering Managers and Tech Leads.',
      'Incorrect: BABOK explicitly distinguishes Business Analysis from Project Management.'
    ]
  },
  {
    id: 'q-2',
    topicId: 'elicitation',
    topicName: 'Elicitation & Stakeholders',
    difficulty: 'beginner',
    kind: 'scenario',
    question: 'During interviews, warehouse supervisors claim orders are packed strictly First-In-First-Out. You suspect hidden workarounds exist. Which elicitation technique uncovers them best?',
    options: [
      'Send a 30-question survey to executives.',
      'Job Shadowing / Observation on the warehouse floor.',
      'Ask the IT Architect to guess the rule from table names.',
      'Skip discovery and write the BRD from the supervisor interview alone.'
    ],
    correctIndex: 1,
    reasoning: 'Observation (job shadowing) reveals tacit rules, sticky-note overrides, and spreadsheet workarounds that staff perform automatically and forget to mention in interviews.',
    optionExplanations: [
      'Incorrect: Executives rarely know floor-level packing workarounds.',
      'Correct: Watching real work exposes unwritten exceptions and manual workarounds immediately.',
      'Incorrect: Legacy database names often reflect outdated logic rather than real operations.',
      'Incorrect: Building on unverified assumptions causes expensive UAT failures.'
    ]
  },
  {
    id: 'q-3',
    topicId: 'elicitation',
    topicName: 'Elicitation & Stakeholders',
    difficulty: 'beginner',
    kind: 'concept',
    question: 'In a RACI matrix, how many people should be marked Accountable (A) for a single deliverable?',
    options: [
      'Zero, so teams share blame equally.',
      'Strictly ONE person, so final decision ownership is unambiguous.',
      'At least three executives for consensus.',
      'Everyone marked Consulted must also be marked Accountable.'
    ],
    correctIndex: 1,
    reasoning: 'A RACI row must have strictly one Accountable (A) owner who holds final sign-off authority; multiple A owners diffuse responsibility and stall decisions.',
    optionExplanations: [
      'Incorrect: Zero Accountable owners leaves decisions unapproved.',
      'Correct: One Accountable owner ensures clear final sign-off.',
      'Incorrect: Multiple A owners create conflicting approvals and delays.',
      'Incorrect: Consulted gives two-way input before a decision; Accountable owns the final yes or no.'
    ]
  },
  {
    id: 'q-4',
    topicId: 'delivery',
    topicName: 'SDLC & Agile/Scrum',
    difficulty: 'beginner',
    kind: 'concept',
    question: 'What is the main purpose of a Definition of Ready (DoR) in Scrum?',
    options: [
      'To confirm production deployment monitoring is active.',
      'To ensure a User Story is small, clear, and has testable Acceptance Criteria before Sprint Planning.',
      'To calculate annual company revenue.',
      'To replace User Acceptance Testing (UAT) completely.'
    ],
    correctIndex: 1,
    reasoning: 'Definition of Ready protects engineering velocity by ensuring stories entering a sprint have clear business rules, resolved dependencies, and testable Acceptance Criteria.',
    optionExplanations: [
      'Incorrect: Production readiness belongs to Definition of Done (DoD) and release checklists.',
      'Correct: DoR verifies a story is genuinely ready for developers to pick up.',
      'Incorrect: Financial forecasting is unrelated to sprint story readiness.',
      'Incorrect: DoR happens before development; UAT happens after development.'
    ]
  },
  {
    id: 'q-5',
    topicId: 'documentation',
    topicName: 'BRD, FRD & SRS',
    difficulty: 'intermediate',
    kind: 'concept',
    question: 'Which requirement is a properly written Non-Functional Requirement (NFR)?',
    options: [
      'The search bar should be super fast and user-friendly.',
      'Users can export invoices as CSV.',
      'The 95th percentile checkout API response time shall be <= 250ms under 500 concurrent requests.',
      'The Finance Manager must approve refunds over $500.'
    ],
    correctIndex: 2,
    reasoning: 'Good NFRs specify measurable system quality attributes (performance, availability, security, scalability) with concrete thresholds.',
    optionExplanations: [
      'Incorrect: Words like "super fast" and "user-friendly" are vague and untestable.',
      'Incorrect: Exporting invoices is a Functional Requirement (what the system does).',
      'Correct: Quantifies latency (<=250ms), percentile (P95), and load (500 concurrent requests).',
      'Incorrect: Refund approval threshold is a Functional Business Rule.'
    ]
  },
  {
    id: 'q-6',
    topicId: 'documentation',
    topicName: 'User Stories & AC',
    difficulty: 'intermediate',
    kind: 'scenario',
    question: 'A team splits a Checkout Epic into: Story 1 Build DB Tables, Story 2 Build Payment API, Story 3 Build Checkout UI. What is wrong with this split?',
    options: [
      'Nothing; horizontal technical layers follow INVEST best practices.',
      'It splits horizontally by tech layer instead of vertically by user value, delaying end-to-end testable value.',
      'DB tables should always be built in the final sprint.',
      'User stories cannot include API work.'
    ],
    correctIndex: 1,
    reasoning: 'Horizontal slicing produces zero usable customer value until all three stories finish. Vertical slicing (Card Checkout end-to-end first, then Wallet Checkout) delivers testable value every sprint.',
    optionExplanations: [
      'Incorrect: Horizontal slicing violates the Valuable (V) criterion of INVEST.',
      'Correct: Vertical slices deliver thin, complete, testable user value in a single sprint.',
      'Incorrect: Schema changes happen incrementally as vertical slices need them.',
      'Incorrect: Full-stack vertical stories routinely include DB, API, and UI work together.'
    ]
  },
  {
    id: 'q-7',
    topicId: 'modeling',
    topicName: 'BPMN & UML',
    difficulty: 'intermediate',
    kind: 'concept',
    question: 'In BPMN 2.0, when Fraud Verification and Credit Scoring must BOTH execute simultaneously before moving forward, which gateway should you draw?',
    options: [
      'Exclusive Gateway (XOR)',
      'Parallel Gateway (AND)',
      'Start Message Event',
      'Terminate End Event'
    ],
    correctIndex: 1,
    reasoning: 'A Parallel (AND) Gateway splits flow into concurrent branches that run simultaneously and synchronizes them at a matching join gateway.',
    optionExplanations: [
      'Incorrect: Exclusive (XOR) picks only ONE outgoing path based on a condition.',
      'Correct: Parallel (AND) executes all outgoing paths concurrently.',
      'Incorrect: A Start Event initiates a process; it does not split parallel branches.',
      'Incorrect: A Terminate End Event immediately stops the entire process instance.'
    ]
  },
  {
    id: 'q-8',
    topicId: 'analysis',
    topicName: 'RCA, Gap & Risk',
    difficulty: 'intermediate',
    kind: 'scenario',
    question: 'During UAT, Operations rejects an invoicing release because B2B export tax exemptions were missed, even though every Jira story passed QA. What broke down?',
    options: [
      'QA engineers failed to write React unit tests.',
      'Requirements Elicitation & Stakeholder Sign-off missed Finance/Tax edge-case rules in the BRD and Acceptance Criteria.',
      'Sprint velocity was miscalculated by 2 story points.',
      'The Product Owner should have skipped UAT.'
    ],
    correctIndex: 1,
    reasoning: 'QA verifies software against written Acceptance Criteria. Missing domain compliance rules indicate an upstream elicitation and stakeholder coverage gap.',
    optionExplanations: [
      'Incorrect: Unit tests check developer code logic, not missing tax regulations.',
      'Correct: Finance/Tax SMEs were missed during discovery, leaving critical rules undocumented.',
      'Incorrect: Velocity measures capacity, not requirement completeness.',
      'Incorrect: Skipping UAT would ship a non-compliant tax bug to live customers.'
    ]
  },
  {
    id: 'q-9',
    topicId: 'sql',
    topicName: 'SQL & Data Analysis',
    difficulty: 'intermediate',
    kind: 'concept',
    question: "You write: SELECT c.name FROM customers c LEFT JOIN orders o ON c.id = o.customer_id WHERE o.status = 'paid'. Why does this fail to return customers with zero paid orders?",
    options: [
      'LEFT JOIN does not work on text columns.',
      'Filtering o.status in the WHERE clause turns the LEFT JOIN into an effective INNER JOIN, dropping NULL order rows.',
      'SELECT must include COUNT(*) for LEFT JOIN to work.',
      'SQLite ignores WHERE clauses after LEFT JOIN.'
    ],
    correctIndex: 1,
    reasoning: "Unmatched customers have NULL for o.status. Checking o.status = 'paid' in WHERE evaluates NULL = 'paid' as unknown and drops them. Put o.status = 'paid' inside the ON clause instead.",
    optionExplanations: [
      'Incorrect: JOIN works on any comparable data type.',
      'Correct: Filtering the right-hand table in WHERE eliminates unmatched NULL rows.',
      'Incorrect: Aggregates are not required for LEFT JOIN.',
      'Incorrect: SQLite strictly enforces WHERE clauses after joins.'
    ]
  },
  {
    id: 'q-10',
    topicId: 'sql',
    topicName: 'SQL & Data Analysis',
    difficulty: 'advanced',
    kind: 'concept',
    question: 'How does DENSE_RANK() differ from RANK() when two products tie for 1st place in revenue?',
    options: [
      'DENSE_RANK() assigns 1, 1, 2; RANK() assigns 1, 1, 3 (leaving a gap).',
      'DENSE_RANK() collapses tied rows into one row.',
      'RANK() only works without PARTITION BY.',
      'They are identical aliases in SQL.'
    ],
    correctIndex: 0,
    reasoning: 'Both assign the same rank (1, 1) to ties, but RANK() skips the next number (1, 1, 3) whereas DENSE_RANK() keeps consecutive ranks (1, 1, 2).',
    optionExplanations: [
      'Correct: DENSE_RANK produces gapless consecutive rankings after ties.',
      'Incorrect: Window functions never collapse rows.',
      'Incorrect: Both RANK() and DENSE_RANK() support PARTITION BY.',
      'Incorrect: They differ specifically in whether rank numbers skip after ties.'
    ]
  },
  {
    id: 'q-11',
    topicId: 'tech',
    topicName: 'Power BI, Excel & Stats',
    difficulty: 'intermediate',
    kind: 'scenario',
    question: 'An A/B test on 120 visitors shows Variant B conversion is +22% higher after 18 hours, though p-value is 0.34. What should the BA recommend?',
    options: [
      'Stop the test immediately and ship Variant B.',
      'Continue running until the pre-calculated sample size is reached; p = 0.34 means high risk of random noise.',
      'Delete the Control group data so Variant B wins.',
      'Replace conversion rate with page font size.'
    ],
    correctIndex: 1,
    reasoning: 'A p-value of 0.34 means there is a 34% chance the observed difference is pure random luck (well above the 0.05 threshold), and peeking at 120 visitors causes false positives.',
    optionExplanations: [
      'Incorrect: Stopping early on small samples with p=0.34 ships noisy false winners.',
      'Correct: Enforce statistical power, pre-set sample size, and p < 0.05.',
      'Incorrect: Manipulating control data invalidates the experiment.',
      'Incorrect: Changing the primary KPI mid-test invalidates hypothesis testing.'
    ]
  },
  {
    id: 'q-12',
    topicId: 'tech',
    topicName: 'APIs & Integrations',
    difficulty: 'advanced',
    kind: 'scenario',
    question: 'Mobile users on flaky 4G tap Pay twice and get double-charged. Which API requirement should the BA specify?',
    options: [
      'Switch the endpoint from POST to GET.',
      'Require an Idempotency-Key header on payment requests so retries return the original result instead of charging twice.',
      'Return HTTP 500 on all mobile requests.',
      'Disable HTTPS encryption to speed up requests.'
    ],
    correctIndex: 1,
    reasoning: 'Idempotency keys let the server recognize retried payment POST requests safely and return the original transaction state without executing a duplicate charge.',
    optionExplanations: [
      'Incorrect: GET is for reading data and should never trigger state-changing payments.',
      'Correct: Idempotency-Key guarantees at-most-once charge execution on network retries.',
      'Incorrect: Returning 500 breaks checkout for every mobile customer.',
      'Incorrect: Removing HTTPS violates PCI-DSS and exposes cardholder data.'
    ]
  },
  {
    id: 'q-13',
    topicId: 'analysis',
    topicName: 'Prioritization & Risk',
    difficulty: 'advanced',
    kind: 'concept',
    question: 'In RICE prioritization, Feature A has Reach=1000, Impact=2, Confidence=80%, Effort=2. Feature B has Reach=200, Impact=3, Confidence=100%, Effort=1. Which scores higher?',
    options: [
      'Feature A (800 vs 600)',
      'Feature B (600 vs 800)',
      'Both tie at 400.',
      'RICE ignores Effort completely.'
    ],
    correctIndex: 0,
    reasoning: 'RICE = (Reach * Impact * Confidence) / Effort. Feature A = (1000 * 2 * 0.8) / 2 = 800. Feature B = (200 * 3 * 1.0) / 1 = 600.',
    optionExplanations: [
      'Correct: Feature A yields 800, outscoring Feature B at 600.',
      'Incorrect: 600 is lower than 800.',
      'Incorrect: Check the math: (1000 * 2 * 0.8) / 2 = 800.',
      'Incorrect: Effort is the denominator in RICE.'
    ]
  },
  {
    id: 'q-14',
    topicId: 'acumen',
    topicName: 'Business Acumen',
    difficulty: 'advanced',
    kind: 'scenario',
    question: 'A SaaS product has Monthly ARPU = $100, Gross Margin = 80%, and CAC = $1,200. How many months does it take to pay back CAC?',
    options: [
      '10 months',
      '12 months',
      '15 months',
      '24 months'
    ],
    correctIndex: 2,
    reasoning: 'Monthly Gross Profit per customer = $100 * 80% = $80/month. CAC Payback = $1,200 / $80 = 15 months (never divide CAC by raw revenue without gross margin!).',
    optionExplanations: [
      'Incorrect: $1,200 / $120 would be 10, which matches neither revenue nor gross profit.',
      'Incorrect: $1,200 / $100 = 12 ignores the 20% COGS cost of serving the customer.',
      'Correct: $1,200 / ($100 * 0.80) = 15 months.',
      'Incorrect: 24 months corresponds to $50/month gross profit.'
    ]
  },
  {
    id: 'q-15',
    topicId: 'cases',
    topicName: 'Communication & Cases',
    difficulty: 'advanced',
    kind: 'interview',
    question: 'Two senior VPs demand conflicting priority on a shared engineering team. As the BA, what is your strongest first move?',
    options: [
      'Pick whichever VP spoke loudest in the meeting.',
      'Facilitate a structured alignment session comparing both initiatives against agreed business KPIs, revenue/risk impact, and effort.',
      'Build both features secretly without telling either VP.',
      'Escalate immediately to HR.'
    ],
    correctIndex: 1,
    reasoning: 'Senior BAs depersonalize conflict by anchoring decisions to shared strategic KPIs, quantified ROI/risk, and transparent capacity trade-offs.',
    optionExplanations: [
      'Incorrect: Favoring politics erodes trust and builds low-value work.',
      'Correct: Objective data + shared KPIs turn interpersonal conflict into a rational trade-off.',
      'Incorrect: Working in secret destroys capacity and governance.',
      'Incorrect: Scope prioritization disputes are business alignment issues, not HR violations.'
    ]
  },
  {
    id: 'q-16',
    topicId: 'tech',
    topicName: 'Power BI, Excel & Stats',
    difficulty: 'beginner',
    kind: 'concept',
    question: 'In Power BI, why should ratios like Gross Margin % be written as DAX Measures rather than Calculated Columns?',
    options: [
      'Calculated Columns cannot divide numbers.',
      'Measures calculate dynamically over the active filter/slicer context, whereas averaging row-level Calculated Columns produces incorrect totals.',
      'Measures do not use DAX syntax.',
      'Calculated Columns are deleted every midnight.'
    ],
    correctIndex: 1,
    reasoning: 'A ratio of sums (SUM(Profit)/SUM(Revenue)) differs mathematically from the average of row ratios; Measures evaluate sums across the current filter context accurately.',
    optionExplanations: [
      'Incorrect: Calculated Columns can divide, but only row-by-row at refresh time.',
      'Correct: Measures compute accurate weighted aggregates dynamically as users slice data.',
      'Incorrect: Measures are written in DAX.',
      'Incorrect: Calculated Columns persist in the model until refreshed.'
    ]
  }
];

export const FLASHCARDS: FlashcardItem[] = [
  { id: 'fc-1', topicId: 'fundamentals', topicName: 'BA Core', front: 'What are the 6 BABOK Knowledge Areas?', back: '1. BA Planning & Monitoring, 2. Elicitation & Collaboration, 3. Requirements Life Cycle Management, 4. Strategy Analysis, 5. Requirements Analysis & Design Definition, 6. Solution Evaluation.' },
  { id: 'fc-2', topicId: 'documentation', topicName: 'Requirements', front: 'BRD vs FRD vs SRS in one line each?', back: 'BRD = WHY & business KPIs; FRD = WHAT system rules & workflows do; SRS = HOW technical specs, APIs & NFRs behave.' },
  { id: 'fc-3', topicId: 'documentation', topicName: 'Agile', front: 'What does INVEST stand for in User Stories?', back: 'Independent, Negotiable, Valuable, Estimable, Small, Testable.' },
  { id: 'fc-4', topicId: 'documentation', topicName: 'Agile', front: 'Gherkin Acceptance Criteria structure?', back: 'GIVEN [precondition/context], WHEN [trigger/action], THEN [measurable outcome]. Include happy + negative paths!' },
  { id: 'fc-5', topicId: 'elicitation', topicName: 'Stakeholders', front: 'What does RACI stand for & its golden rule?', back: 'Responsible, Accountable, Consulted, Informed. Golden rule: Strictly ONE Accountable (A) per row.' },
  { id: 'fc-6', topicId: 'modeling', topicName: 'BPMN', front: 'BPMN Exclusive (XOR) vs Parallel (AND) Gateway?', back: 'XOR = take ONE path based on condition; AND = split and run ALL paths concurrently.' },
  { id: 'fc-7', topicId: 'analysis', topicName: 'Prioritization', front: 'RICE Score Formula?', back: '(Reach × Impact × Confidence %) ÷ Effort (person-months).' },
  { id: 'fc-8', topicId: 'analysis', topicName: 'RCA', front: 'What are the 6 classic Fishbone (Ishikawa) categories?', back: 'People, Process, Technology, Policy, Data, Environment.' },
  { id: 'fc-9', topicId: 'sql', topicName: 'SQL', front: 'SQL Execution Order (not written order)?', back: 'FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT.' },
  { id: 'fc-10', topicId: 'sql', topicName: 'SQL', front: 'WHERE vs HAVING?', back: 'WHERE filters individual rows BEFORE grouping; HAVING filters aggregated groups AFTER GROUP BY.' },
  { id: 'fc-11', topicId: 'sql', topicName: 'SQL', front: 'ROW_NUMBER() vs RANK() vs DENSE_RANK()?', back: 'For ties: ROW_NUMBER = 1,2,3; RANK = 1,1,3 (skips); DENSE_RANK = 1,1,2 (no skip).' },
  { id: 'fc-12', topicId: 'tech', topicName: 'APIs', front: 'What is an Idempotency Key in REST APIs?', back: 'A unique client-generated key per action so network retries do not execute duplicate charges or orders.' },
  { id: 'fc-13', topicId: 'tech', topicName: 'Stats', front: 'When is Median better than Mean?', back: 'When data is skewed by extreme outliers (order values, API latency, salaries).' },
  { id: 'fc-14', topicId: 'acumen', topicName: 'Acumen', front: 'CAC Payback Formula?', back: 'CAC ÷ (Monthly ARPU × Gross Margin %).' },
  { id: 'fc-15', topicId: 'cases', topicName: 'Communication', front: 'What is BLUF (Pyramid Principle)?', back: 'Bottom Line Up Front: lead with recommendation & $ impact first, then 3 supporting data pillars.' }
];

export const INTERVIEW_QA: InterviewQA[] = [
  {
    id: 'int-1',
    category: 'Behavioral (Conflict)',
    question: 'Tell me about a time stakeholders disagreed on requirements. How did you resolve it?',
    whatTheyLookFor: 'Neutral facilitation, anchoring on business KPIs/data instead of politics, clear documentation of trade-offs.',
    sampleAnswer: 'Use STAR: Situation (Sales wanted custom pricing overrides; Finance feared margin leakage) → Task (align both before sprint freeze) → Action (pulled 90-day discount SQL data showing 85% of overrides were <10%, facilitated a 45-min workshop, proposed auto-approval <=10% + Finance workflow >10%) → Result (cut deal closing time 40% while protecting gross margin).'
  },
  {
    id: 'int-2',
    category: 'Requirements & Scope',
    question: 'How do you handle scope creep when a stakeholder asks for a new feature mid-sprint?',
    whatTheyLookFor: 'Respectful pushback, impact analysis (effort/risk), Change Request / backlog trade-off discipline.',
    sampleAnswer: 'Thank the stakeholder, clarify the underlying business need, assess effort/risk with Engineering, and present the trade-off to the PO: either add it to the next sprint backlog, or swap out an equal-sized lower-priority story via formal scope change.'
  },
  {
    id: 'int-3',
    category: 'SQL & Data Thinking',
    question: 'Conversion dropped 15% this week. How do you investigate as a Business Analyst?',
    whatTheyLookFor: 'Structured segmentation (device, channel, geo, funnel step), checking data/tracking bugs first, isolating root cause.',
    sampleAnswer: '1. Verify tracking/telemetry did not break. 2. Segment the funnel by step (landing → cart → checkout → payment). 3. Slice by mobile vs desktop, browser, and region via SQL. 4. Correlate against recent deploys or payment gateway error logs (4xx/5xx) before proposing a fix.'
  },
  {
    id: 'int-4',
    category: 'Documentation & Testing',
    question: 'How do you ensure developers and QA have zero ambiguity before coding starts?',
    whatTheyLookFor: 'Three Amigos refinement, INVEST stories, Gherkin Given/When/Then with negative edge cases, visual sequence/BPMN flows.',
    sampleAnswer: 'I attach a mini flow diagram for complex logic, write Gherkin scenarios covering both happy and failure paths (timeouts, duplicates, permissions), confirm API error payloads, and run a 15-min Three Amigos review with Dev and QA before Sprint Planning.'
  }
];
