/**
 * Company-level content: navigation, method, technology, positions.
 *
 * Nothing here asserts a partnership, certification, award or client. Where a
 * fact about the company would go and is not yet known, it is marked TODO
 * rather than filled with something plausible.
 */

export type NavItem = { label: string; to: string };

/**
 * Five items and a chromatic Contact action. Process used to sit here and was
 * moved into the mega menu: a top-level bar with six links plus a CTA reads as
 * a site map rather than a set of choices, and Process is a page people reach
 * from Services or About rather than one they navigate to cold.
 */
export const PRIMARY_NAV: NavItem[] = [
  { label: "Services", to: "/services" },
  { label: "Work", to: "/work" },
  { label: "Technology", to: "/technology" },
  { label: "Insights", to: "/insights" },
  { label: "About", to: "/about" },
];

export const FOOTER_NAV: { title: string; items: NavItem[] }[] = [
  {
    title: "Intelligence",
    items: [
      { label: "AI Consulting", to: "/services/ai-consulting" },
      { label: "LLM OS", to: "/services/llm-os" },
      { label: "AI Solutions", to: "/services/ai-solutions" },
      { label: "AI Agents", to: "/services/ai-agents" },
      { label: "AI Automation", to: "/services/ai-automation" },
    ],
  },
  {
    title: "Build",
    items: [
      { label: "Custom Software", to: "/services/software-development" },
      { label: "SaaS Development", to: "/services/saas-development" },
      { label: "Web Development", to: "/services/web-development" },
      { label: "Integrations", to: "/services/api-integration" },
      { label: "E-Commerce", to: "/services/e-commerce" },
      { label: "AI Architecture", to: "/technology/ai-architecture" },
    ],
  },
  {
    title: "Studio",
    items: [
      { label: "Web Design", to: "/services/web-design" },
      { label: "UI/UX", to: "/services/ui-ux" },
      { label: "Branding", to: "/services/branding" },
      { label: "Creative Direction", to: "/services/creative-direction" },
      { label: "Digital Experience", to: "/services/digital-experience" },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "About", to: "/about" },
      { label: "Process", to: "/process" },
      { label: "Technology", to: "/technology" },
      { label: "Insights", to: "/insights" },
      { label: "AI Knowledge", to: "/ai" },
      { label: "Questions", to: "/faq" },
      { label: "Anti-patterns", to: "/ai/anti-patterns" },
      { label: "Contact", to: "/contact" },
    ],
  },
];

export const LEGAL_NAV: NavItem[] = [
  // Both routes resolve to honest noindex stubs — see src/pages/Legal.tsx.
  // TODO: replace with reviewed legal text and drop `noindex` in lib/routes.ts.
  { label: "Privacy", to: "/privacy" },
  { label: "Terms", to: "/terms" },
];

export const SOCIAL: { label: string; href: string }[] = [
  // TODO: replace with real profiles. Left as internal anchors so nothing links
  // to a page that does not belong to the company.
  { label: "LinkedIn", href: "#" },
  { label: "GitHub", href: "#" },
  { label: "X", href: "#" },
];

/* --- The Quantum Method --------------------------------------------------- */

/**
 * A stage of the engagement.
 *
 * `skip` and `exit` were added in the second pass and they are the two fields
 * that make this a method rather than a list of phases.
 *
 * `skip` names the specific, predictable failure that follows from omitting the
 * stage. A process whose stages cannot each answer that question has stages
 * that exist for symmetry.
 *
 * `exit` names what the client can decide at the end of it. Every stage here
 * is a legitimate stopping point with an artefact already delivered — a process
 * you cannot leave at a stage boundary is not a process, it is a commitment
 * with milestones drawn on it.
 */
export type Stage = {
  n: string;
  name: string;
  role: string;
  body: string;
  outputs: string[];
  /** The specific failure that follows from skipping this stage. */
  skip: string;
  /** What the client can decide at the end of it, including stopping. */
  exit: string;
};

export const METHOD: Stage[] = [
  {
    n: "01",
    name: "Discover",
    role: "Understand the operation before proposing anything.",
    body: "We read the systems and interview the people doing the work by hand. Most of what determines success is discovered here, and most of it is not technical.",
    outputs: [
      "Process inventory",
      "Stakeholder map",
      "System and data inventory",
    ],
    skip: "You automate a process that was never agreed. Two departments were using the same word for different things, nobody had written down the exceptions, and the system encodes one person's version of the work as though it were the company's.",
    exit: "Stop with a documented process — including the parts that only existed in people's heads. That document has value whether or not anything is ever built on it, and it transfers cleanly to a different vendor.",
  },
  {
    n: "02",
    name: "Map",
    role: "Establish what the data can actually support.",
    body: "The audit that ends some projects honestly. What is collected, how consistent it is, who owns it, and whether it can legally be used for the proposed purpose.",
    outputs: ["Data audit", "Gap analysis", "Feasibility per use case"],
    skip: "You build against data that cannot support the question. The corpus is clean, the pipeline is sound, and the records simply never captured the thing you want to predict. This is the most expensive failure on the list because it is invisible until the system is live.",
    exit: "Stop with a written feasibility finding per use case. A meaningful share of engagements should end here, and ending here is a success — it is the cheapest possible way to discover that the answer is not yet.",
  },
  {
    n: "03",
    name: "Strategize",
    role: "Decide what to build, and in what order.",
    body: "Use cases scored by feasibility and value, sequenced by dependency, with the shared layers identified so the second system costs less than the first.",
    outputs: [
      "Scored use case inventory",
      "Sequenced roadmap",
      "Success criteria",
    ],
    skip: "You build in the wrong order. The second system rebuilds what the first one should have shared, the fourth is blocked on a dependency nobody sequenced, and the roadmap becomes a list of things that each need everything else first.",
    exit: "Stop with a scored inventory and a sequenced roadmap you own. It is specific enough that a different vendor could execute from it, which is the test we hold it to.",
  },
  {
    n: "04",
    name: "Design",
    role: "Design the exception path first.",
    body: "Interfaces, states and the human review path, designed before the automation that feeds them. Review speed determines whether an automated system is worth having.",
    outputs: [
      "Interface design",
      "Component system",
      "Review and exception flows",
    ],
    skip: "The exception path is designed last, so it is designed badly. Review becomes slower than doing the work by hand, the humans route around the system, and the automation quietly stops being used while continuing to cost money.",
    exit: "Stop with a component system and the review and exception flows specified. Your own team can build from it, or the next stage can.",
  },
  {
    n: "05",
    name: "Engineer",
    role: "Build it so someone else can operate it.",
    body: "Production engineering with tests, migrations, observability and documentation. The unglamorous parts determine whether the interesting parts survive.",
    outputs: ["Working system", "Test and evaluation suites", "Runbooks"],
    skip: "It works and nobody else can operate it. No tests, no runbooks, no evaluation suite — so the first model deprecation, the first traffic burst or the first departure of the person who built it becomes an outage nobody can diagnose.",
    exit: "Stop with a working system, its tests, its evaluation suite and its runbooks, in a repository you have held since the first commit.",
  },
  {
    n: "06",
    name: "Deploy",
    role: "Ship in stages, gated on evidence.",
    body: "Shadow mode against live traffic, then limited release, then full. Each promotion gated on measured behaviour rather than on the calendar.",
    outputs: ["Staged rollout", "Monitoring and alerting", "Rollback path"],
    skip: "Everything ships at once. A problem appears and there is no way to tell which of eleven simultaneous changes caused it, so the rollback is total and the diagnosis is guesswork.",
    exit: "Stop with the system live, in stages, with the gates and rollback paths documented. Continued work becomes optional rather than assumed.",
  },
  {
    n: "07",
    name: "Optimize",
    role: "Watch for the drift nobody else will notice.",
    body: "Continuous evaluation, cost reduction and model migration. An AI system changes behaviour without a code change, so someone has to be measuring.",
    outputs: [
      "Evaluation trend line",
      "Cost reduction",
      "Quarterly technical review",
    ],
    skip: "Quality drifts and nothing reports it. Provider models change under you, retrieval degrades as the corpus grows, costs move with usage patterns — and the first honest signal is a customer, quarters late.",
    exit: "This stage does not end. It is a separate agreement with its own scope, and it exists because the alternative is a system that was correct at launch and is not correct now.",
  },
];

/* --- Technology ----------------------------------------------------------- */

export type TechGroup = {
  name: string;
  note: string;
  items: string[];
};

/**
 * Capability areas, not vendor endorsements. The brief forbids claiming
 * partnerships or certifications, so nothing here implies one — these are
 * categories of work with the technologies actually used in them.
 */
export const TECHNOLOGY: TechGroup[] = [
  {
    name: "Models & Inference",
    note: "Routed per task rather than standardised on one vendor, because the best option changes and a migration should be a config edit.",
    items: [
      "Frontier hosted models",
      "Open-weight models, self-hosted",
      "Structured output and schema validation",
      "Routing, fallback and rate-limit handling",
      "Token accounting per feature and tenant",
    ],
  },
  {
    name: "Retrieval & Knowledge",
    note: "Where grounded systems are actually won or lost.",
    items: [
      "Vector and hybrid search",
      "Re-ranking",
      "Per-type chunking strategies",
      "Effective-dated and version-aware indexes",
      "Permission filtering applied at the index",
    ],
  },
  {
    name: "Agents & Orchestration",
    note: "Durable execution, because processes that span days cannot live in a request handler.",
    items: [
      "Typed tool registries",
      "Multi-agent handoff contracts",
      "Durable workflow engines",
      "Human-in-the-loop checkpoints",
      "Execution tracing and audit",
    ],
  },
  {
    name: "Data",
    note: "Everything upstream of the intelligence.",
    items: [
      "Postgres and relational modelling",
      "Warehouses and reverse-ETL",
      "Event pipelines with dead-letter handling",
      "Reconciliation and drift alerting",
      "Row-level security",
    ],
  },
  {
    name: "Application",
    note: "The stack this site is built on, among others.",
    items: [
      "TypeScript",
      "React",
      "Node",
      "Python",
      "REST and typed API contracts",
    ],
  },
  {
    name: "Experience",
    note: "Used where it explains something a static page cannot.",
    items: [
      "Three.js and WebGL",
      "Real-time and scroll-driven interaction",
      "Design systems and tokens",
      "Motion systems with defined hierarchy",
      "WCAG-conformant interaction patterns",
    ],
  },
  {
    name: "Infrastructure",
    note: "Boring on purpose.",
    items: [
      "Infrastructure as code",
      "CI/CD with rollback",
      "Logs, traces and metrics",
      "Cost budgets and anomaly alerting",
      "Environment parity",
    ],
  },
  {
    name: "Measurement",
    note: "If it is not measured it is not maintained.",
    items: [
      "Evaluation harnesses",
      "Regression alerting on model behaviour",
      "Funnel and product analytics",
      "Attribution reconciled with CRM",
      "Core Web Vitals budgets in CI",
    ],
  },
];

/* --- Positions ------------------------------------------------------------ */

export type Position = { title: string; body: string };

export const POSITIONS: Position[] = [
  {
    title: "The evaluation comes before the system",
    body: "We write the test that proves a system works before we write the system. It is slower for two weeks and faster for two years, and it is the difference between a system that can be maintained and one that can only be replaced.",
  },
  {
    title: "Uncertainty is information, not noise",
    body: "A model that reports low confidence is telling you something valuable. We carry that signal all the way to the interface instead of rounding it into a single confident-looking answer.",
  },
  {
    title: "Irreversibility decides autonomy",
    body: "Actions that can be undone can be automated early. Actions that cannot stay behind a human until measured reliability earns them a longer leash. This one distinction settles most arguments about how much an agent should be trusted.",
  },
  {
    title: "We are not the last team here",
    body: "Everything is written for the engineer who inherits it. If a decision needs us in the room to explain it, the decision is not finished.",
  },
  {
    title: "The honest no is part of the service",
    body: "Some assessments should end with a recommendation not to build. A partner who has never delivered that recommendation is not assessing anything, they are selling.",
  },
  {
    title: "Integration is most of the cost",
    body: "The intelligence is rarely the expensive part. Connecting it to systems that were never designed to be connected is. We price and plan accordingly instead of discovering it in month three.",
  },
];

/**
 * Company facts. Deliberately empty where unknown — the brief forbids inventing
 * team size, revenue, client counts and founding dates, and a website is the
 * worst possible place to guess at them.
 */
export const COMPANY_FACTS: { label: string; value: string | null }[] = [
  { label: "Founded", value: null },
  { label: "Team", value: null },
  { label: "Headquarters", value: null },
  { label: "Engagements", value: null },
];
