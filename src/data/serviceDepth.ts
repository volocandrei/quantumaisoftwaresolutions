import type { Service, ServiceGroupId } from "./services";

/**
 * SERVICE DEPTH
 *
 * Every service page has to answer seven questions: what is it, why does it
 * matter, who needs it, what do we build, how does it work, what do you get,
 * what happens next. The Service record already answers four of them
 * (headline, body, deliverables, outcomes). This file answers the other three.
 *
 * Why a separate file rather than three more fields on Service: the questions
 * have group-level answers that are genuinely shared. An Experience engagement
 * runs the same way whether it is branding or UI design, and duplicating that
 * across six records would guarantee they drift apart. So depth resolves in two
 * steps — the group default, then any per-service override — and a service page
 * is never bare regardless of which of the twenty-four you land on.
 *
 * The seven services named in the brief carry full overrides. The rest inherit,
 * which is the correct outcome rather than a shortcut: their engagement shape
 * really is the group's.
 */

export type Phase = {
  n: string;
  name: string;
  body: string;
  /** How long this phase takes, in shape not duration — see the note below. */
  produces: string;
};

export type Depth = {
  /** Who this is for. Written as recognisable situations, not personas. */
  forWho: string[];
  /** Who it is not for. The most useful half of the question. */
  notFor?: string;
  /** Concrete things we build. */
  builds: string[];
  /** How the engagement actually runs. */
  how: Phase[];
  /** The immediate next step, stated as an action. */
  next: string;
};

/* ---------------------------------------------------------- GROUP DEFAULTS */

const GROUP_DEPTH: Record<ServiceGroupId, Depth> = {
  intelligence: {
    forWho: [
      "Companies with a process that works, run by people, at a cost that has stopped being acceptable",
      "Teams who have run an AI pilot that impressed everyone and shipped to nobody",
      "Organisations holding a decade of documents nobody can search",
    ],
    notFor:
      "Anyone who needs a demo for a board meeting next month. That is a different kind of work and we are not good at it.",
    builds: [
      "Architecture that survives a model provider change",
      "Retrieval grounded in your own corpus, with provenance",
      "Permission boundaries enforced before retrieval, not after",
      "Evaluation suites that gate releases",
    ],
    how: [
      {
        n: "01",
        name: "Read the system",
        body: "We work through what exists — the processes, the data, the systems of record, and the parts that only live in people's heads.",
        produces: "A map of the current state, with the gaps named",
      },
      {
        n: "02",
        name: "Establish feasibility",
        body: "Each candidate use case is tested against what the data can actually support. Some survive. The ones that do not are more valuable to know about.",
        produces: "A scored inventory with reasoning per item",
      },
      {
        n: "03",
        name: "Architect",
        body: "The design work: retrieval, routing, permissions, memory, tools and the evaluation approach that will tell you it is still working.",
        produces: "An architecture you could hand to another vendor",
      },
      {
        n: "04",
        name: "Build and prove",
        body: "Delivered in slices that each reach production. The evaluation suite is built alongside, not after.",
        produces: "A running system with a passing eval suite",
      },
    ],
    next: "A readiness assessment on one process — fixed scope, and the document is yours either way.",
  },

  software: {
    forWho: [
      "Teams whose internal tools are a spreadsheet with a person attached",
      "Companies whose systems each hold a different version of the truth",
      "Products that outgrew the stack they were prototyped on",
    ],
    builds: [
      "Production applications with real deployment and rollback",
      "Integration layers between systems that were never designed to meet",
      "Internal tools that replace the spreadsheet rather than exporting to it",
      "Infrastructure as code, with environment parity",
    ],
    how: [
      {
        n: "01",
        name: "Scope the seams",
        body: "Most of the risk in a software engagement lives at the boundaries with systems we do not control. We find them first.",
        produces: "An integration inventory with the unknowns priced",
      },
      {
        n: "02",
        name: "Design the data",
        body: "The schema outlives the interface. It gets the attention first.",
        produces: "A data model and the migration path to it",
      },
      {
        n: "03",
        name: "Build in slices",
        body: "Each slice reaches production. Nothing waits for a big-bang release, because big-bang releases are where estimates go to die.",
        produces: "Working software, deployed, every iteration",
      },
      {
        n: "04",
        name: "Hand over properly",
        body: "Repository, infrastructure, documentation and a working session with whoever will own it.",
        produces: "A system your team can run without us",
      },
    ],
    next: "Send us the shape of the problem and what you already run. We will tell you where the hard part is.",
  },

  experience: {
    forWho: [
      "Companies whose product is good and whose interface is undermining it",
      "Technical organisations that have never had a coherent visual system",
      "Teams shipping features faster than the design language can absorb them",
    ],
    builds: [
      "Design systems that engineers can actually implement",
      "Interfaces designed against real data, not lorem ipsum",
      "Brand systems with the rules written down",
      "Motion and interaction specified, not left to interpretation",
    ],
    how: [
      {
        n: "01",
        name: "Audit what exists",
        body: "Every interface already has a design system; most are just undocumented and contradictory. We start by writing down what is actually there.",
        produces: "An inventory of the real components and their divergences",
      },
      {
        n: "02",
        name: "Set the direction",
        body: "Type, colour, space and motion, decided together and defended against the alternatives.",
        produces: "A direction with the reasoning attached",
      },
      {
        n: "03",
        name: "Build the system",
        body: "Tokens, components and the rules for composing them — delivered as code where the engagement includes engineering.",
        produces: "A documented system, in design and in code",
      },
      {
        n: "04",
        name: "Apply and pressure-test",
        body: "The system meets the real screens, including the ugly ones. Empty states, errors and the table with nine hundred rows.",
        produces: "Applied screens and the amendments they forced",
      },
    ],
    next: "Show us the interface you are least happy with. That conversation is more useful than a capability deck.",
  },

  growth: {
    forWho: [
      "Companies whose search traffic does not reflect what they actually know",
      "Teams measuring channels separately and unable to see the whole path",
      "Businesses with good conversion instincts and no instrumentation",
    ],
    builds: [
      "Technical search foundations: architecture, rendering, structured data",
      "Content systems tied to real expertise rather than keyword lists",
      "Measurement that survives its own attribution assumptions",
      "Conversion work grounded in recorded behaviour, not opinion",
    ],
    how: [
      {
        n: "01",
        name: "Instrument first",
        body: "Nothing here is worth doing before the measurement is trustworthy, because every subsequent decision depends on it.",
        produces: "Measurement you can act on without caveats",
      },
      {
        n: "02",
        name: "Fix the foundation",
        body: "Architecture, rendering, indexation and speed. Unglamorous, and the ceiling on everything after it.",
        produces: "A technically sound surface",
      },
      {
        n: "03",
        name: "Build the surface area",
        body: "Content that reflects what the company actually knows. This is the part that compounds and the part that cannot be rushed.",
        produces: "Published work with a reason to rank",
      },
      {
        n: "04",
        name: "Iterate on evidence",
        body: "Changes tested against recorded behaviour, with the losing variants documented too.",
        produces: "A record of what worked and what did not",
      },
    ],
    next: "Send us a domain. We will tell you what is structurally holding it back before any commercial conversation.",
  },

  continuous: {
    forWho: [
      "Teams running a system whose original builders have moved on",
      "Companies whose AI features worked at launch and quietly stopped",
      "Organisations with no way to tell whether quality is drifting",
    ],
    builds: [
      "Evaluation suites built from real failures, running in CI",
      "Cost and latency instrumentation per feature",
      "Dependency and model-version upgrade paths",
      "Runbooks for the failures that have actually occurred",
    ],
    how: [
      {
        n: "01",
        name: "Establish a baseline",
        body: "You cannot detect drift without a fixed reference. The first job is creating one from real traffic.",
        produces: "A golden set and a measured starting point",
      },
      {
        n: "02",
        name: "Instrument",
        body: "Traces that retain resolved prompts, retrieved spans, tool calls, model versions and token counts.",
        produces: "Observability that can answer why, not just when",
      },
      {
        n: "03",
        name: "Close the loop",
        body: "Failures become evaluation cases. The suite grows from production rather than from imagination.",
        produces: "A regression suite that gates releases",
      },
      {
        n: "04",
        name: "Operate",
        body: "Scheduled review of quality, cost and latency, with changes proposed against evidence.",
        produces: "A system that is still correct next year",
      },
    ],
    next: "Give us access to an existing system and we will tell you what it is doing that you do not know about.",
  },
};

/* ------------------------------------------------------ SERVICE OVERRIDES */

const OVERRIDES: Record<string, Partial<Depth>> = {
  "ai-consulting": {
    forWho: [
      "A leadership team being asked for an AI strategy and unwilling to invent one",
      "Companies with several AI pilots and no coherent picture of which to pursue",
      "Organisations where the honest constraint is data quality, not ambition",
      "Boards that need a recommendation they can defend, including the option to wait",
    ],
    notFor:
      "Anyone who has already decided what to build and wants the decision endorsed. The assessment is worth nothing if the conclusion is fixed in advance.",
    builds: [
      "An AI readiness assessment across data, process and organisation",
      "A use case inventory scored by feasibility against value",
      "Model and technology selection with the reasoning written down",
      "A sequenced roadmap where each phase has a defensible stopping point",
      "The governance and data-handling framework the build will need",
    ],
    how: [
      {
        n: "01",
        name: "Interview the process",
        body: "We sit with the people doing the work by hand. This surfaces the exceptions, and the exceptions are what determine feasibility.",
        produces: "A documented process including its undocumented parts",
      },
      {
        n: "02",
        name: "Audit the data",
        body: "Does the data a model would need already get captured? In what shape, with what gaps, and who owns it?",
        produces: "A data readiness finding per use case",
      },
      {
        n: "03",
        name: "Score and sequence",
        body: "Every candidate use case scored on feasibility and value, then sequenced by dependency rather than enthusiasm.",
        produces: "A scored inventory and a build order",
      },
      {
        n: "04",
        name: "Recommend, including against",
        body: "The output is a recommendation with reasoning. Sometimes it is a roadmap. Sometimes it is 'fix this pipeline and revisit in two quarters'.",
        produces: "A written recommendation you own outright",
      },
    ],
    next: "One process, one assessment, fixed scope. The document is yours whether or not we build anything.",
  },

  "llm-os": {
    forWho: [
      "Companies with three or more AI features that share nothing with each other",
      "Organisations where each new AI use case costs as much as the first one did",
      "Teams that need permissions, memory and audit handled once rather than per feature",
      "Businesses whose knowledge is real, substantial and currently unreachable",
    ],
    notFor:
      "A company that intends to build exactly one AI feature. The compounding argument is the whole argument, and with a single use case there is nothing to compound.",
    builds: [
      "An ingestion layer that serves every downstream use case",
      "A tool registry with schemas, permissions and side-effect classification",
      "Memory with scoping enforced at write as well as read",
      "Model routing with fallback chains and structured output validation",
      "Orchestration with loop bounds, budgets and durable resume",
      "Observability retaining prompts, spans, tool calls and token counts",
    ],
    how: [
      {
        n: "01",
        name: "Map the fragments",
        body: "Existing AI features are inventoried: what corpus each one built, how each handles permissions, what none of them share.",
        produces: "The real current architecture, drawn",
      },
      {
        n: "02",
        name: "Design the layer",
        body: "Knowledge, data, memory, models, tools, orchestration, agents, interface, observability. Nine concerns, decided explicitly.",
        produces: "An architecture with each boundary justified",
      },
      {
        n: "03",
        name: "Build the spine",
        body: "Ingestion, retrieval, permissions and the tool registry first. Nothing above them is trustworthy until they are right.",
        produces: "A working spine with evaluation attached",
      },
      {
        n: "04",
        name: "Migrate one feature",
        body: "An existing feature moves onto the layer, which is what proves the seams. The rest follow once it has.",
        produces: "One migrated feature and a validated pattern",
      },
    ],
    next: "Bring us the AI features you already have. The first useful output is an honest map of what they do and do not share.",
  },

  "ai-agents": {
    forWho: [
      "Teams doing repetitive research, triage or qualification by hand",
      "Companies where a process needs judgement in three steps and none in the other twelve",
      "Organisations that tried an agent and could not explain what it did",
      "Anyone who needs to grant software authority and needs to be able to revoke it",
    ],
    notFor:
      "Processes with no real judgement in them. If a rule expresses the logic, the rule is cheaper, testable and does not drift — and we will say so rather than sell an agent.",
    builds: [
      "Role definitions expressed as permission boundaries, not personalities",
      "A tool registry with read and write separated and enforced",
      "Escalation conditions as configuration, testable and version-controlled",
      "Staging boundaries so consequential writes are prepared, not committed",
      "Per-agent evaluation suites built from real runs",
      "Traces that reconstruct any run, argument by argument",
    ],
    how: [
      {
        n: "01",
        name: "Find the judgement",
        body: "We separate the steps that genuinely need a decision from the steps that only look like they do. Usually there are fewer than expected.",
        produces: "A process map with judgement points marked",
      },
      {
        n: "02",
        name: "Draw the boundary",
        body: "What may it read, what may it call, what must it escalate. This is the agent's definition; the prompt is downstream of it.",
        produces: "A permission specification per role",
      },
      {
        n: "03",
        name: "Build with the brakes first",
        body: "Loop ceilings, budgets, idempotency and the escalation path are built before the capability, not bolted on after it.",
        produces: "An agent that fails safely before it works well",
      },
      {
        n: "04",
        name: "Widen authority on evidence",
        body: "It starts drafting and staging. Authority expands only where the trace record supports it.",
        produces: "A documented widening of scope over time",
      },
    ],
    next: "Name the process. We will tell you where the judgement actually is, and whether it needs an agent at all.",
  },

  "ai-automation": {
    forWho: [
      "Teams whose recurring work is documented but executed differently by each person",
      "Companies where the same twelve questions are answered manually every week",
      "Operations running on a spreadsheet, a calendar reminder and institutional memory",
      "Anyone who cannot reconstruct what happened in a process last Tuesday",
    ],
    notFor:
      "A process that has never been written down. Automation cannot execute what has not been decided, and the writing-down is the actual work.",
    builds: [
      "Workflows with a typed stage for every step: source, judgement, branch, effect, destination",
      "Idempotent execution so a retry cannot duplicate a side effect",
      "Exception policies that name the rule that fired",
      "Approval checkpoints that pause and resume where they stopped",
      "Per-step traces a person can audit line by line",
    ],
    how: [
      {
        n: "01",
        name: "Write the runbook",
        body: "Before anything executes, the process has to exist in a form someone could hand to a new employee. This step is usually the whole difficulty.",
        produces: "A runbook including its exceptions",
      },
      {
        n: "02",
        name: "Type every stage",
        body: "Each step is classified: is it a source, a judgement, a branch, an effect or a destination? Three consecutive judgements is a design smell, visible immediately.",
        produces: "A typed flow with the model steps isolated",
      },
      {
        n: "03",
        name: "Build the boring parts properly",
        body: "Locking, idempotency, retry and resume. This is where automation projects actually fail.",
        produces: "An execution engine that survives a retry",
      },
      {
        n: "04",
        name: "Run alongside",
        body: "The automation runs in parallel with the manual process until the exception log stops surprising anyone.",
        produces: "A comparison record, then a cutover",
      },
    ],
    next: "Send us the process that is costing you the most hours. The first thing we produce is the runbook it never had.",
  },

  "ai-solutions": {
    forWho: [
      "Companies who know the outcome they want and not the architecture that reaches it",
      "Teams whose off-the-shelf AI tool solves 60% and blocks the other 40%",
      "Businesses whose competitive advantage is in the part no vendor sells",
    ],
    builds: [
      "AI-native applications where the intelligence is the product, not a feature",
      "Internal copilots grounded in your corpus with your permission model",
      "Document intelligence pipelines with provenance retained per field",
      "Knowledge systems that resolve access per requester at query time",
      "Dashboards where every figure links to the query that produced it",
    ],
    how: [
      {
        n: "01",
        name: "Define correctness",
        body: "Before design: what does a right answer look like, and who can adjudicate it? An engagement without that person is one we would rather decline.",
        produces: "A written definition of correct, and its owner",
      },
      {
        n: "02",
        name: "Prove the hard part first",
        body: "Every AI product has one component that determines whether it works. We build that before the interface around it.",
        produces: "The risky component, measured",
      },
      {
        n: "03",
        name: "Build the product",
        body: "Interface, state, error handling and the unglamorous surfaces — the empty state, the failure, the nine-hundred-row table.",
        produces: "A product, not a prototype",
      },
      {
        n: "04",
        name: "Instrument and hand over",
        body: "Evaluation, cost attribution and traces, plus a working session with whoever will own it.",
        produces: "A system your team can operate",
      },
    ],
    next: "Describe the outcome rather than the feature. The architecture conversation is more useful in that direction.",
  },

  "api-integration": {
    forWho: [
      "Companies whose systems each hold a different version of the same customer",
      "Teams doing daily CSV exports between two products that should talk",
      "Organisations adding an intelligence layer over systems that were never designed to be read",
    ],
    builds: [
      "Integration layers with retry, backpressure and idempotency handled once",
      "Schema-grounded access to systems of record, with row-level permissions",
      "Event pipelines where state changes propagate rather than being polled",
      "Reconciliation that surfaces disagreement instead of picking a winner",
      "Connectors with incremental sync and freshness tracking",
    ],
    how: [
      {
        n: "01",
        name: "Inventory the surface",
        body: "What each system exposes, what it does not, and where the vendor sells the integration separately. That last category is a cost, and we find it early.",
        produces: "An integration inventory with the unknowns priced",
      },
      {
        n: "02",
        name: "Decide the source of truth",
        body: "Per entity, per field. Most integration pain is two systems both believing they own the same record.",
        produces: "An ownership map, agreed rather than assumed",
      },
      {
        n: "03",
        name: "Build the layer",
        body: "One place that handles auth, retry, rate limits, idempotency and logging — instead of each feature reimplementing them slightly differently.",
        produces: "A single integration layer with real observability",
      },
      {
        n: "04",
        name: "Reconcile continuously",
        body: "Disagreements between systems are surfaced as a report, not silently resolved in favour of whichever wrote last.",
        produces: "A running reconciliation with a named owner",
      },
    ],
    next: "List the systems and which one you consider authoritative. The disagreements in that list are the project.",
  },

  "software-development": {
    forWho: [
      "Teams whose critical process runs on a spreadsheet with one person maintaining it",
      "Companies whose prototype found its market and cannot carry it",
      "Organisations buying five SaaS products to approximate one internal tool",
    ],
    builds: [
      "Internal platforms that replace the spreadsheet rather than exporting to it",
      "Customer-facing products with real deployment, rollback and observability",
      "Services and APIs designed for the systems that will consume them",
      "Data models that outlive the first interface built on them",
    ],
    how: [
      {
        n: "01",
        name: "Find the real requirement",
        body: "The stated requirement is usually a solution someone already chose. We work backwards to the constraint underneath it.",
        produces: "A problem statement, not a feature list",
      },
      {
        n: "02",
        name: "Design the data",
        body: "The schema outlives every interface built on it, and every expensive migration starts as a shortcut taken here.",
        produces: "A data model and its migration path",
      },
      {
        n: "03",
        name: "Ship slices",
        body: "Each slice reaches production. Nothing accumulates behind a release date.",
        produces: "Deployed software, every iteration",
      },
      {
        n: "04",
        name: "Hand over",
        body: "Repository, infrastructure, documentation, runbooks and a session with the team taking it on.",
        produces: "Software your team can run without us",
      },
    ],
    next: "Tell us what the spreadsheet does. It is a surprisingly good specification.",
  },
};

/** Group default, with any per-service override merged over it. */
export function depthFor(service: Service): Depth {
  const base = GROUP_DEPTH[service.group];
  const over = OVERRIDES[service.slug];
  return over ? { ...base, ...over } : base;
}

/** True where the page carries a bespoke engagement description. */
export function hasOwnDepth(service: Service): boolean {
  return service.slug in OVERRIDES;
}
