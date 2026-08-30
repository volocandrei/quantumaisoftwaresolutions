import type { ServiceGroupId } from "./services";

/**
 * THE LAB — project archive.
 *
 * IMPORTANT, READ BEFORE EDITING
 * ------------------------------
 * The brief forbids inventing clients, statistics, results, testimonials or
 * partnerships, and that rule is taken literally here. Every record below is a
 * *system archetype*: the shape of an engagement Quantum AI is set up to run,
 * with the architecture, stack and problem framing filled in — and every place
 * a real fact belongs left explicitly empty and flagged.
 *
 * `verified: false` makes the UI render a PENDING chip and suppress the result
 * figures rather than showing a plausible-looking number. When real case data
 * arrives, fill `outcome`, `metrics` and `client`, then flip the flag.
 *
 * Do not fill these with illustrative numbers. A fabricated metric on a case
 * study page is the single fastest way to lose a technical buyer.
 */

export type Project = {
  slug: string;
  /** Internal designation. Real client names go in `client` once cleared. */
  system: string;
  title: string;
  category: string;
  year: string;
  sector: string;
  /** Null until a client agrees to be named. */
  client: string | null;
  /** False until the numbers below are real and cleared for publication. */
  verified: boolean;
  summary: string;
  challenge: string;
  opportunity: string;
  strategy: string;
  design: string;
  technology: string;
  implementation: string;
  /** Empty until measured. Never fill with an estimate. */
  metrics: { value: string; label: string }[];
  outcome: string | null;
  services: string[];
  stack: string[];
  /** Deterministic seed for the generated plate artwork. */
  seed: number;
  /** Category colour. Each project owns an accent while staying in the system. */
  accent: ServiceGroupId;
};

export const PROJECTS: Project[] = [
  {
    slug: "document-intake-intelligence",
    system: "SYS-01",
    title: "Document intelligence for a regulated intake process",
    category: "AI Solutions",
    year: "TODO",
    sector: "Regulated services",
    client: null,
    verified: false,
    summary:
      "A high-volume intake process where documents arrive in every format a person can produce, and a regulator expects every decision to be explainable.",
    challenge:
      "Intake arrives as email attachments, scans, photographs of paper and occasional dictation. No schema, inconsistent terminology across decades of internal convention, and a review team whose throughput sets the ceiling for the whole operation. Any automation has to be auditable, because the regulator can ask why a specific case was handled the way it was.",
    opportunity:
      "The distribution is heavily skewed: a large majority of cases are routine and structurally similar, while a minority carry all the genuine ambiguity. Separating the two reliably frees the review team to spend its time where judgement actually matters.",
    strategy:
      "Design the exception path first. Establish what a reviewer needs to see to resolve an ambiguous case quickly, build that interface, then automate inward from it — raising the auto-clear threshold only as measured accuracy supports it.",
    design:
      "A review console showing the extraction, the source document and the specific reason for flagging in a single view, with single-keystroke accept and correct. Confidence is shown per field rather than per document, because a certain address and an uncertain amount are different situations.",
    technology:
      "Schema-constrained extraction with per-field confidence, retrieval grounded in the internal policy corpus, and a durable workflow engine so a case that spans days survives a deployment.",
    implementation:
      "Delivered in stages against a held-out evaluation set built from historical cases. Each threshold increase was gated on measured accuracy rather than scheduled, and every reviewer correction was captured as labelled data feeding the regression suite.",
    metrics: [],
    outcome: null,
    services: ["ai-solutions", "ai-automation", "ui-ux"],
    stack: [
      "TypeScript",
      "Python",
      "Postgres",
      "Durable workflows",
      "Eval harness",
    ],
    seed: 17,
    accent: "intelligence",
  },
  {
    slug: "grounded-knowledge-retrieval",
    system: "SYS-02",
    title: "Grounded retrieval where a wrong answer is a liability",
    category: "LLM OS",
    year: "TODO",
    sector: "Financial services",
    client: null,
    verified: false,
    summary:
      "An internal answering system for policy and compliance questions, where refusing to answer is a feature and confident invention is a serious failure.",
    challenge:
      "Staff need answers from a large, frequently amended policy corpus. The corpus contains superseded material that reads as authoritative. A system that answers fluently from an outdated clause is worse than no system, because it carries institutional weight.",
    opportunity:
      "The corpus is well-structured underneath its volume, with version history and effective dates already recorded. That metadata makes it possible to ground answers in the currently-effective text and to refuse when coverage is absent.",
    strategy:
      "Build the refusal path before the answer path. Define precisely what constitutes sufficient grounding, and make the system decline and route to a human whenever the retrieved context does not meet it.",
    design:
      "Every answer arrives with its citations inline, at clause level, with effective dates shown. The interface makes verification faster than trusting, which is the only way citation actually gets used.",
    technology:
      "Version-aware retrieval filtered to effective-dated content, permission filtering applied at retrieval rather than after, and an evaluation suite that scores groundedness and refusal correctness alongside answer quality.",
    implementation:
      "Evaluated continuously against a question set maintained by the compliance team themselves, so the people accountable for correctness own the definition of correct.",
    metrics: [],
    outcome: null,
    services: ["llm-os", "ai-solutions", "ai-optimization"],
    stack: ["TypeScript", "Vector search", "Postgres", "SSO", "Audit logging"],
    seed: 42,
    accent: "software",
  },
  {
    slug: "multi-agent-operations",
    system: "SYS-03",
    title: "Multi-agent operations across disconnected systems",
    category: "AI Agents",
    year: "TODO",
    sector: "B2B operations",
    client: null,
    verified: false,
    summary:
      "Operational work spanning a CRM, a ticketing system, a warehouse and a mailbox, performed by bounded agents with explicit handoffs.",
    challenge:
      "The work itself is not complicated, but it lives across four systems that do not share state. Staff spend their day as the integration layer, copying context between tabs and losing it at every boundary.",
    opportunity:
      "Because every step is already documented in a runbook, the boundaries between steps are unusually clear — which makes them good handoff points between narrowly-scoped agents rather than one general assistant.",
    strategy:
      "One agent per bounded responsibility, connected through explicit handoff contracts, with irreversible actions gated behind human approval until measured reliability justified widening the leash.",
    design:
      "An operations console showing every run as a trace: which agent acted, which tool it called, what it received back, and where a person intervened. Legibility of the trace was treated as a primary design requirement, not a debugging afterthought.",
    technology:
      "A shared tool registry with per-tool permissions and spend caps, idempotency keys on every write, and durable orchestration so a multi-day process survives restarts.",
    implementation:
      "Rolled out one agent at a time, each running in shadow mode against live traffic before being permitted to act, with the shadow comparison used as the promotion criterion.",
    metrics: [],
    outcome: null,
    services: ["ai-agents", "ai-automation", "api-integration"],
    stack: [
      "TypeScript",
      "Tool registry",
      "Durable workflows",
      "Postgres",
      "Tracing",
    ],
    seed: 91,
    accent: "growth",
  },
  {
    slug: "commerce-experience-rebuild",
    system: "SYS-04",
    title: "Commerce experience rebuilt around measured behaviour",
    category: "Experience",
    year: "TODO",
    sector: "Direct-to-consumer",
    client: null,
    verified: false,
    summary:
      "A storefront and checkout rebuild where every significant decision was settled by a test rather than by opinion.",
    challenge:
      "A storefront that performed acceptably on aggregate numbers while losing a measurable share of sessions at two specific points, neither of which was visible without proper funnel instrumentation.",
    opportunity:
      "Traffic volume was sufficient to reach statistical power quickly, which meant the rebuild could be run as a sequence of decided questions instead of one large redesign gamble.",
    strategy:
      "Instrument first, then test the two known drop-off points, then extend the winning patterns outward across the rest of the experience.",
    design:
      "Art direction and interface built alongside the engineering, with every screen specified in its empty, loading, error and longest-string states — the four conditions where commerce interfaces usually fall apart.",
    technology:
      "A performance budget enforced in CI, image and font strategy set before design began, and analytics events designed as a schema rather than added ad hoc.",
    implementation:
      "Shipped continuously behind flags, with each test pre-registered for sample size so results could not be read early and called a win.",
    metrics: [],
    outcome: null,
    services: ["e-commerce", "conversion-optimization", "web-design"],
    stack: [
      "React",
      "TypeScript",
      "Edge rendering",
      "Analytics",
      "Feature flags",
    ],
    seed: 63,
    accent: "experience",
  },
  {
    slug: "growth-system-integration",
    system: "SYS-05",
    title: "Growth stack unified into one reporting truth",
    category: "Growth Systems",
    year: "TODO",
    sector: "SaaS",
    client: null,
    verified: false,
    summary:
      "Acquisition, product usage and CRM connected into a single model, so campaign decisions could be argued from one number.",
    challenge:
      "Four platforms each reporting a flattering and mutually incompatible conversion figure, none of which reconciled with the CRM. Budget decisions were being made on whichever number was quoted in the meeting.",
    opportunity:
      "The underlying events already existed in the product and the CRM. The problem was that nothing joined them, not that the data was missing.",
    strategy:
      "Settle measurement before touching campaign execution. Build the shared data model, reconcile it against finance, and only then optimise spend against it.",
    design:
      "Operational dashboards designed for the revenue team rather than for analysts, showing the one agreed number prominently and the platform-reported figures as clearly secondary.",
    technology:
      "Warehouse-centred model with reverse-ETL back into the operational tools, lead scoring derived from behaviour, and lifecycle automation triggered from the same model everything else reads.",
    implementation:
      "Delivered alongside a documented definition of every metric, agreed with finance before the dashboards were built, so the first disagreement had a written answer.",
    metrics: [],
    outcome: null,
    services: ["growth-systems", "digital-marketing", "api-integration"],
    stack: ["Warehouse", "Reverse-ETL", "TypeScript", "CRM APIs", "Dashboards"],
    seed: 28,
    accent: "continuous",
  },
  {
    slug: "internal-platform-consolidation",
    system: "SYS-06",
    title: "Internal tools consolidated into one operable platform",
    category: "Custom Software",
    year: "TODO",
    sector: "Logistics",
    client: null,
    verified: false,
    summary:
      "Years of accumulated internal tooling replaced by one platform with tests, migrations and a deployment path that does not depend on one person.",
    challenge:
      "Six internal tools built by different people at different times, sharing no conventions, no test coverage and no documented deploy. Institutional knowledge concentrated in one engineer, which is a business risk before it is a technical one.",
    opportunity:
      "The domain model underneath was largely consistent even though the implementations were not, which made consolidation a design problem rather than a re-derivation of the business rules.",
    strategy:
      "Consolidate onto one platform incrementally, moving one tool at a time behind a shared shell so the organisation never faced a single high-risk cutover.",
    design:
      "A dense operational interface designed for people who use it all day: keyboard-first, high information density, and a component system disciplined enough to keep a large surface consistent.",
    technology:
      "One codebase, one deployment pipeline, migrations with a rollback path, and observability from the first release rather than after the first incident.",
    implementation:
      "Each migrated tool shipped with its runbook and its tests, and knowledge transfer was treated as a deliverable with a named recipient rather than a final meeting.",
    metrics: [],
    outcome: null,
    services: ["software-development", "ui-ux", "continuous-development"],
    stack: ["TypeScript", "React", "Postgres", "CI/CD", "Observability"],
    seed: 55,
    accent: "software",
  },

  {
    slug: "legacy-system-augmentation",
    system: "SYS-07",
    title: "Intelligence added to a system nobody is allowed to replace",
    category: "API & Systems Integration",
    year: "TODO",
    sector: "Manufacturing",
    client: null,
    verified: false,
    summary:
      "A system of record that is twenty years old, business-critical, and out of scope for replacement — so the work is everything that can be built around it without touching it.",
    challenge:
      "The system holds the authoritative data and cannot be modified: no supported extension points, an integration surface that predates the conventions everyone now assumes, and a change process measured in quarters. Meanwhile every proposal in the organisation begins by assuming that data is reachable in real time, which it is not.",
    opportunity:
      "Nothing about the value depends on changing the system of record. The constraint is real and permanent, and designing to it deliberately produces a cleaner architecture than the half-migration that gets proposed instead — because a boundary you are forced to respect is a boundary that stays respected.",
    strategy:
      "Treat the legacy system as an upstream source with a contract, never as a component. Build a read model beside it, define exactly how stale each field is allowed to be, and route every write back through the existing process rather than around it.",
    design:
      "Interfaces state the age of what they are showing. A number sourced from an overnight extract is labelled as such, because a stale value presented as live is the specific failure that destroys confidence in a system that is otherwise working correctly.",
    technology:
      "Change capture where the source permits it and scheduled reconciliation where it does not, a read model with per-field freshness recorded alongside the value, and an anti-corruption layer so the legacy schema's vocabulary does not leak into everything built afterwards.",
    implementation:
      "Delivered strictly additively — no change to the system of record at any point, so the risk of the programme never touched the risk of the business. Reconciliation discrepancies were treated as first-class defects rather than as noise, because a drifting read model is worse than no read model.",
    metrics: [],
    outcome: null,
    services: ["api-integration", "software-development", "hosting"],
    stack: [
      "TypeScript",
      "Change data capture",
      "Postgres",
      "Anti-corruption layer",
      "Scheduled reconciliation",
    ],
    seed: 61,
    accent: "software",
  },

  {
    slug: "decision-support-under-uncertainty",
    system: "SYS-08",
    title: "Decision support where the system advises and a person decides",
    category: "AI Solutions",
    year: "TODO",
    sector: "Energy and utilities",
    client: null,
    verified: false,
    summary:
      "Forecasting and scenario work feeding decisions with real consequences, designed so the recommendation is always legible enough to be overruled.",
    challenge:
      "Decisions are made under genuine uncertainty, on a mix of historical series, external signals and operational judgement that has never been written down. A confident single number is not merely unhelpful here; it is actively dangerous, because it invites a decision to be delegated to a system that has no way to be accountable for it.",
    opportunity:
      "The people making these calls already reason in ranges and scenarios. A system that speaks in the same terms is adopted, and one that hands down a point estimate is quietly worked around — so the interface question and the modelling question are the same question.",
    strategy:
      "Automate the analysis, never the decision. Produce ranges with the assumptions attached and make the sensitivity visible, so a reviewer can see which input actually moved the answer.",
    design:
      "Every recommendation shows its range, the two or three inputs it is most sensitive to, and the comparable historical cases it resembles. Disagreeing with the system is a first-class action that records a reason, which is what turns overrides into a dataset instead of a workaround.",
    technology:
      "Statistical baselines kept alongside learned components, because a baseline nobody can beat is a finding rather than a failure. Assumptions are versioned with the outputs so a recommendation from six months ago can be reconstructed as it stood.",
    implementation:
      "Run in parallel with the existing process before informing anything, and evaluated on calibration rather than accuracy alone — a range that is right nine times in ten needs to be wrong one time in ten, or it is not a range.",
    metrics: [],
    outcome: null,
    services: ["ai-solutions", "ai-consulting", "ui-ux"],
    stack: [
      "Python",
      "Time series",
      "Postgres",
      "Calibration testing",
      "Scenario modelling",
    ],
    seed: 73,
    accent: "intelligence",
  },

  {
    slug: "field-operations-assistant",
    system: "SYS-09",
    title: "An assistant for people who are not at a desk",
    category: "AI Automation",
    year: "TODO",
    sector: "Field services",
    client: null,
    verified: false,
    summary:
      "Procedural knowledge made reachable from a phone on a job site, where connectivity is unreliable and the cost of a wrong answer is measured in a return visit.",
    challenge:
      "The knowledge exists — manuals, bulletins, revision notices, and the accumulated experience of engineers who have seen the failure before. It is unreachable in the moment it is needed: one hand free, poor signal, bright sun, and a customer waiting. The existing intranet is unusable under all four conditions simultaneously.",
    opportunity:
      "Field questions are far more repetitive than the archive's size suggests. A comparatively small set of procedures accounts for most of what is asked, which makes aggressive caching viable and makes the offline case tractable rather than theoretical.",
    strategy:
      "Design for the worst conditions first and let the good conditions inherit. Offline-capable by default, with the high-frequency corpus resident on the device and the long tail fetched when there is signal to fetch it with.",
    design:
      "Large targets, high contrast for outdoor use, one-handed operation, and answers that lead with the procedure step rather than with prose. Every answer carries the document and revision it came from, because a superseded bulletin is the failure mode that matters in a regulated trade.",
    technology:
      "On-device retrieval over a cached subset, revision-aware indexing so a withdrawn procedure can never be returned, and a queue that holds field-recorded observations until connectivity returns.",
    implementation:
      "Built with engineers rather than for them, and evaluated on tasks completed in realistic conditions rather than on answer quality in an office. The refusal path was specified first: with no confident, current source, the assistant says so and offers the escalation route.",
    metrics: [],
    outcome: null,
    services: ["ai-automation", "ui-ux", "software-development"],
    stack: [
      "TypeScript",
      "Offline-first sync",
      "On-device retrieval",
      "Revision-aware index",
      "Observability",
    ],
    seed: 89,
    accent: "experience",
  },
];

export const PROJECT_BY_SLUG = new Map(PROJECTS.map((p) => [p.slug, p]));

/**
 * ARTWORK PER SYSTEM
 *
 * Each archive entry carries a generated plate instead of the seeded dot field
 * it used to draw. The dot field was honest — it invented nothing — but it also
 * said nothing, and six near-identical grids read as a placeholder rather than
 * as six different systems.
 *
 * The images carry no text, no numbers and no interfaces, so an archive that
 * refuses to publish unverified figures cannot accidentally publish one inside
 * a picture. `alt` describes the artwork, not the project: the entry's own
 * heading and summary carry the meaning, and a decorative render should not
 * pretend to be a screenshot of the system.
 */
export const SYSTEM_ART: Record<string, { src: string; alt: string }> = {
  "SYS-01": {
    src: "/systems/sys-01.webp",
    alt: "Stacked translucent blue sheets, with one sheet drawn clear of the stack.",
  },
  "SYS-02": {
    src: "/systems/sys-02.webp",
    alt: "A violet lattice receding into haze, one clear path lit through it.",
  },
  "SYS-03": {
    src: "/systems/sys-03.webp",
    alt: "Small green forms moving in loose formation, converging on one point.",
  },
  "SYS-04": {
    src: "/systems/sys-04.webp",
    alt: "A polished orange counter curving toward the viewer, objects in calm order.",
  },
  "SYS-05": {
    src: "/systems/sys-05.webp",
    alt: "Cyan channels of light branching outward from a single source.",
  },
  "SYS-06": {
    src: "/systems/sys-06.webp",
    alt: "Separate violet towers merged into one monolith, the seams still visible.",
  },
  "SYS-07": {
    src: "/systems/sys-07.webp",
    alt: "A weathered stone block standing untouched inside a precise new violet-jointed frame built around it.",
  },
  "SYS-08": {
    src: "/systems/sys-08.webp",
    alt: "A wide fan of pale blue ribbons gathered into one brighter blue line running through the centre.",
  },
  "SYS-09": {
    src: "/systems/sys-09.webp",
    alt: "A single glowing orange marker standing in deep fog, lighting the ground for a few steps around itself.",
  },
};
