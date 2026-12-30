import { BATemplate, GlossaryTerm, ReferenceSheet } from '../types/academy';

export const BA_TEMPLATES: BATemplate[] = [
  {
    id: 'tpl-brd',
    code: 'BRD',
    title: 'Business Requirements Document (BRD)',
    purpose: 'Defines the WHY, business objectives, KPIs, scope boundaries, and ROI for executive approval.',
    whenToUse: 'Project initiation / discovery sign-off before engineering design begins.',
    content: `# Business Requirements Document (BRD)
**Project Name:** [Insert Project Name]
**Author (BA):** [Your Name] | **Date:** [YYYY-MM-DD] | **Version:** 1.0

## 1. Executive Summary & Problem Statement
- **Current Pain Point:** Describe the measurable operational or customer bottleneck.
- **Proposed Initiative:** High-level summary of the business/process/system change.

## 2. Business Objectives & Success Metrics (KPIs)
| Objective | Baseline Metric | Target Metric | Target Date |
|---|---|---|---|
| Reduce checkout abandonment | 28% | <= 18% | Q3 |
| Cut manual ops review time | 45 mins/case | <= 10 mins/case | Q3 |

## 3. Scope Definition
- **In Scope:** [List core capabilities & impacted departments]
- **Out of Scope (Phase 1):** [Explicitly state what will NOT be built yet]

## 4. Key Stakeholders & RACI
- **Sponsor (Accountable):** [Name / Role]
- **Business Analyst (Responsible):** [Name]
- **Consulted:** Finance, Compliance, Engineering, Support

## 5. High-Level Business Requirements
- **BR-01:** The organization must allow verified users to complete checkout within 3 steps.
- **BR-02:** All refund adjustments above $500 must require supervisor audit approval.

## 6. Assumptions, Constraints & Risks
- **Assumptions:** Payment vendor API supports idempotency keys.
- **Constraints:** Must comply with PCI-DSS and launch before peak holiday traffic.
- **Key Risks:** Legacy ERP sync latency; mitigate via async retry queue.`
  },
  {
    id: 'tpl-frd',
    code: 'FRD',
    title: 'Functional Requirements Document (FRD)',
    purpose: 'Translates business needs into exact system behaviors, business rules, validations, and screen flows.',
    whenToUse: 'During detailed design so UX, Engineering, and QA share one source of truth.',
    content: `# Functional Requirements Document (FRD)
**System / Module:** [Insert Module Name] | **Linked BRD:** BRD-v1.0

## 1. Actors & Role-Based Permissions (RBAC)
| Role | View | Create | Approve | Export |
|---|---|---|---|---|
| Standard User | Own records | Yes | No | No |
| Team Manager | Team records | Yes | Yes | CSV |
| Admin | All records | Yes | Yes | Full Audit |

## 2. Functional Requirements & Business Rules
- **FR-01 (Input Validation):** Tax ID must be alphanumeric, 10-15 characters; show inline error \`ERR_TAX_INVALID\` on blur.
- **FR-02 (Workflow State Transitions):** Draft -> Pending Approval -> Approved / Rejected -> Settled.
- **FR-03 (Notifications):** Trigger email + webhook within 30 seconds of state change to \`Approved\`.

## 3. Edge Cases & Exception Handling
- **Duplicate Submission:** Lock submit button after click; honor idempotency key for 24 hours.
- **Session Timeout:** Auto-save draft form state every 60 seconds.

## 4. Reporting & Audit Trail
- Log User ID, Timestamp (UTC), Field Changed, Old Value, New Value for all approval actions.`
  },
  {
    id: 'tpl-srs',
    code: 'SRS',
    title: 'Software Requirements Specification (SRS)',
    purpose: 'IEEE-aligned technical & system specification covering functional specs, interfaces, APIs, and Non-Functional Requirements.',
    whenToUse: 'Complex integrations, compliance-heavy platforms, or external vendor builds.',
    content: `# Software Requirements Specification (SRS)
**System:** [System Name] | **Version:** 1.0

## 1. System Overview & External Interfaces
- **User Interfaces:** Responsive Web + Android PWA (min 360px viewport).
- **API Interfaces:** REST JSON over HTTPS (TLS 1.3), OAuth2 Bearer Auth.
- **Error Payload Standard:** \`{ "errorCode": string, "message": string, "traceId": string }\`

## 2. Functional Specifications (Summary)
- **SRS-F-01:** Idempotent payment authorization endpoint \`POST /v1/payments/authorize\`.

## 3. Non-Functional Requirements (NFRs)
- **Performance:** P95 API response time <= 250ms at 500 RPS.
- **Availability:** 99.95% uptime SLA (max ~21 mins downtime/month).
- **Security:** AES-256 encryption at rest; passwords hashed via PBKDF2/Argon2; PII masked in logs.
- **Scalability:** Horizontal auto-scaling from 2 to 20 containers at 70% CPU.
- **Data Retention:** Financial transaction logs retained for 7 years per regulatory mandate.`
  },
  {
    id: 'tpl-stories',
    code: 'STORIES',
    title: 'User Stories & Gherkin Acceptance Criteria Pack',
    purpose: 'Sprint-ready Agile backlog template combining INVEST User Stories and testable Given/When/Then scenarios.',
    whenToUse: 'Agile / Scrum backlog refinement prior to Sprint Planning.',
    content: `# Sprint-Ready User Story & Acceptance Criteria

## Story ID: US-104 — Instant Refund Status Visibility
**Story:**
As a **Customer Support Agent**,
I want **to view real-time payment gateway refund statuses inside the order timeline**,
so that **I can answer customer refund inquiries without escalating to Finance**.

**Priority:** Must Have | **Story Points:** 3 | **Linked BR:** BR-04

### Acceptance Criteria (Gherkin)
**Scenario 1: Refund Completed (Happy Path)**
- **GIVEN** an order has an initiated refund with gateway txn ID
- **WHEN** the gateway emits a \`refund.settled\` webhook
- **THEN** the order timeline updates status to \`Refund Settled\` with settlement timestamp within 10 seconds.

**Scenario 2: Refund Failed / Bank Rejected (Exception Path)**
- **GIVEN** a refund attempt fails due to closed customer card
- **WHEN** the gateway returns status \`failed\`
- **THEN** display reason code in Support UI AND flag the ticket in the Finance Exception Queue.

### Definition of Done Checklist
- [ ] Unit & integration tests pass (>= 85% coverage)
- [ ] API error codes documented
- [ ] QA & BA UAT sign-off complete`
  },
  {
    id: 'tpl-raci-risk',
    code: 'RACI',
    title: 'RACI Matrix & Project Risk Register',
    purpose: 'Clarifies decision ownership and tracks high-priority delivery/business risks with owners and mitigations.',
    whenToUse: 'Kickoff and ongoing governance for multi-team initiatives.',
    content: `# RACI Matrix & Risk Register

## 1. RACI Ownership Matrix
*(R = Responsible, A = Accountable [Max 1], C = Consulted, I = Informed)*
| Deliverable / Decision | BA | Product Owner | Tech Lead | Finance/Legal |
|---|---|---|---|---|
| Business Case & KPIs | R | A | C | C |
| Functional & Acceptance Criteria | R | A | C | I |
| Architecture & API Design | C | I | A / R | I |
| Compliance & Tax Sign-off | C | I | I | A / R |

## 2. Risk Register
| ID | Risk Description | Prob (1-5) | Impact (1-5) | Score | Mitigation Plan | Owner |
|---|---|---|---|---|---|---|
| R-01 | Legacy ERP API rate limit slows sync | 4 | 4 | 16 (High) | Implement batch queue + caching | Tech Lead |
| R-02 | Tax rules vary by state | 3 | 5 | 15 (High) | Engage Tax SME before Sprint 2 | BA |`
  }
];

export const BA_GLOSSARY: GlossaryTerm[] = [
  { id: 'g-1', term: 'Acceptance Criteria', category: 'Agile', definition: 'Testable conditions a product increment must satisfy to be accepted by the Product Owner/stakeholders.', example: 'GIVEN an expired promo code, WHEN applied, THEN show "Code expired" and keep total unchanged.' },
  { id: 'g-2', term: 'As-Is vs To-Be', category: 'Modeling', definition: 'Comparing the current operational workflow (As-Is) with the redesigned target workflow (To-Be) to isolate gaps.', example: 'As-Is takes 5 manual email approvals; To-Be automates approvals under $500.' },
  { id: 'g-3', term: 'BABOK', category: 'BA Core', definition: 'Business Analysis Body of Knowledge — the global standard guide by IIBA defining BA practices and 6 knowledge areas.', example: 'Using BABOK Strategy Analysis before kicking off an ERP migration.' },
  { id: 'g-4', term: 'Backlog Refinement', category: 'Agile', definition: 'Ongoing collaboration where PO, BA, and team split, clarify, and estimate upcoming backlog items.', example: 'Adding edge-case error handling to stories 1 sprint before development.' },
  { id: 'g-5', term: 'BPMN 2.0', category: 'Modeling', definition: 'Business Process Model and Notation — standardized flowchart language using Swimlanes, Tasks, Events, and Gateways.', example: 'Using a Parallel AND gateway when credit check and fraud check run concurrently.' },
  { id: 'g-6', term: 'BRD', category: 'BA Core', definition: 'Business Requirements Document detailing business problem, objectives, KPIs, scope, and ROI.', example: 'Approved by VP of Operations before funding the warehouse automation project.' },
  { id: 'g-7', term: 'Change Request (CR)', category: 'BA Core', definition: 'Formal proposal to alter agreed scope, timeline, or requirements after baseline sign-off.', example: 'Adding multi-currency invoicing mid-project via a scoped CR.' },
  { id: 'g-8', term: 'Definition of Ready (DoR)', category: 'Agile', definition: 'Checklist ensuring a User Story is clear, small, and has Acceptance Criteria before Sprint Planning.', example: 'Rejecting a vague ticket lacking API specs during refinement.' },
  { id: 'g-9', term: 'Elicitation', category: 'BA Core', definition: 'Structured activities (interviews, workshops, shadowing, document analysis) to draw out stakeholder needs.', example: 'Shadowing call-center agents to uncover undocumented lookup steps.' },
  { id: 'g-10', term: 'Fishbone (Ishikawa)', category: 'Strategy', definition: 'Visual root-cause diagram grouping causes under People, Process, Technology, Data, Policy, and Environment.', example: 'Mapping why monthly financial close takes 12 days instead of 4.' },
  { id: 'g-11', term: 'FRD', category: 'BA Core', definition: 'Functional Requirements Document specifying system rules, user interactions, validations, and permissions.', example: 'Defining exact password complexity and lockout rules for login.' },
  { id: 'g-12', term: 'Gap Analysis', category: 'Strategy', definition: 'Assessment identifying missing capabilities between current performance and desired target state.', example: 'Discovering CRM lacks consent timestamps needed for privacy compliance.' },
  { id: 'g-13', term: 'Gherkin Syntax', category: 'Agile', definition: 'Structured plain-English test format: GIVEN [context], WHEN [action], THEN [outcome].', example: 'Used in Acceptance Criteria so QA can convert specs directly into automated tests.' },
  { id: 'g-14', term: 'INVEST', category: 'Agile', definition: 'Mnemonic for high-quality User Stories: Independent, Negotiable, Valuable, Estimable, Small, Testable.', example: 'Splitting a 21-point Epic into 3 small vertical INVEST stories.' },
  { id: 'g-15', term: 'JAD Session', category: 'BA Core', definition: 'Joint Application Development — intensive facilitated workshop bringing business and IT together to decide quickly.', example: '2-day JAD workshop aligning Sales, Legal, and Engineering on contract workflows.' },
  { id: 'g-16', term: 'MoSCoW', category: 'Strategy', definition: 'Prioritization technique grouping requirements into Must, Should, Could, and Won\'t Have.', example: 'Tagging audit logging as Must Have and dark-mode PDF export as Could Have.' },
  { id: 'g-17', term: 'NFR (Non-Functional Req)', category: 'Technical', definition: 'Quality attributes of a system: performance, security, scalability, availability, usability, and compliance.', example: 'Search results must return in <= 300ms for 95% of queries.' },
  { id: 'g-18', term: 'RACI Matrix', category: 'BA Core', definition: 'Responsibility assignment chart: Responsible, Accountable (1 person), Consulted, Informed.', example: 'Clarifying that Finance Controller is Accountable for tax calculation sign-off.' },
  { id: 'g-19', term: 'RICE Score', category: 'Strategy', definition: 'Prioritization formula: (Reach × Impact × Confidence) / Effort.', example: 'Ranking onboarding fixes higher than cosmetic dashboard widgets.' },
  { id: 'g-20', term: 'RTM', category: 'BA Core', definition: 'Requirements Traceability Matrix linking Business Needs → Functional Specs → Test Cases to ensure 100% coverage.', example: 'Verifying every compliance requirement has at least 2 passing QA tests.' },
  { id: 'g-21', term: 'Scope Creep', category: 'BA Core', definition: 'Uncontrolled expansion of project requirements without adjusting timeline, budget, or resources.', example: 'Stakeholders casually asking devs to add custom charts mid-sprint.' },
  { id: 'g-22', term: 'Sequence Diagram', category: 'Modeling', definition: 'UML diagram showing time-ordered API calls and messages exchanged across actors and services.', example: 'Tracing checkout request → Payment Gateway → Webhook → Order DB.' },
  { id: 'g-23', term: 'UAT', category: 'BA Core', definition: 'User Acceptance Testing — final validation by business users/BA to confirm the software solves real-world workflows.', example: 'Running 20 real invoice edge cases in staging before production release.' },
  { id: 'g-24', term: 'Wireframe', category: 'Modeling', definition: 'Low-fidelity structural sketch of a screen focusing on layout, flow, and fields—not colors or branding.', example: 'Sharing a 5-minute wireframe in discovery to validate required filter fields.' }
];

export const REFERENCE_SHEETS: ReferenceSheet[] = [
  {
    id: 'ref-babok',
    title: 'BABOK® 6 Knowledge Areas',
    subtitle: 'Core competency map for BA interviews & real projects',
    items: [
      { label: '1. BA Planning & Monitoring', detail: 'Choose approach (Agile vs Predictive), stakeholder engagement plan, governance.' },
      { label: '2. Elicitation & Collaboration', detail: 'Prepare, conduct interviews/workshops, confirm results, manage ongoing communication.' },
      { label: '3. Requirements Life Cycle', detail: 'Traceability (RTM), prioritization, change assessment, and formal approvals.' },
      { label: '4. Strategy Analysis', detail: 'Analyze current state, define future state, assess risks, define change strategy.' },
      { label: '5. Requirements Analysis & Design', detail: 'Model processes (BPMN/UML), specify & verify reqs, validate value, evaluate design options.' },
      { label: '6. Solution Evaluation', detail: 'Measure post-launch performance KPIs, uncover adoption bottlenecks, recommend improvements.' }
    ]
  },
  {
    id: 'ref-metrics',
    title: 'Essential BA & Business Formulas',
    subtitle: 'High-frequency formulas used in analytics & case interviews',
    items: [
      { label: 'Conversion Rate', detail: '(Conversions ÷ Total Visitors or Funnel Entrants) × 100' },
      { label: 'Churn Rate (Monthly)', detail: '(Customers Lost in Period ÷ Customers at Start of Period) × 100' },
      { label: 'Gross Margin %', detail: '((Revenue − COGS) ÷ Revenue) × 100' },
      { label: 'Customer Lifetime Value (LTV)', detail: '(ARPU × Gross Margin %) ÷ Monthly Churn Rate' },
      { label: 'CAC Payback (Months)', detail: 'Customer Acquisition Cost ÷ (ARPU × Gross Margin %)' },
      { label: 'RICE Priority Score', detail: '(Reach × Impact × Confidence %) ÷ Person-Months Effort' }
    ]
  },
  {
    id: 'ref-bpmn',
    title: 'BPMN 2.0 Quick Symbol Guide',
    subtitle: 'Read and draw process diagrams accurately',
    items: [
      { label: 'Start / Intermediate / End Event', detail: 'Thin Circle (Start) → Double Circle (Wait/Message/Timer) → Thick Circle (End).' },
      { label: 'Exclusive Gateway (XOR ◆ / X)', detail: 'Exactly ONE outgoing path is chosen based on a condition (e.g., Amount > $500?).' },
      { label: 'Parallel Gateway (AND ◆ / +)', detail: 'ALL outgoing branches execute simultaneously and synchronize before continuing.' },
      { label: 'Pool & Swimlanes', detail: 'Pool = Organization/System; Lanes = Specific Roles/Departments performing tasks.' }
    ]
  }
];
