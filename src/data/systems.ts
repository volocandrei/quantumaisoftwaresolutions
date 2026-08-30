/**
 * Data for the interactive system diagrams.
 *
 * Four flagship pages each get one. They share a component (SystemDiagram) but
 * carry different content, because the shape of the argument is the same in
 * every case: a sequence of layers, each of which is a real engineering
 * concern, each explaining what it actually contains.
 */

export type SystemNode = {
  id: string;
  name: string;
  /** One line shown under the title in the detail pane. */
  role: string;
  /** The real explanation. */
  body: string;
  /** Concrete contents of this layer. */
  contains: string[];
};

export type SystemSpec = {
  id: string;
  label: string;
  caption: string;
  nodes: SystemNode[];
};

/** LLM OS — the signature interaction of the site. */
export const ARCHITECTURE: SystemSpec = {
  id: "architecture",
  label: "LLM OS / Architecture",
  caption:
    "Nine layers. Select one to see what it holds and why it cannot be skipped.",
  nodes: [
    {
      id: "knowledge",
      name: "Knowledge",
      role: "What the organisation knows, ingested once.",
      body: "Documents, wikis, tickets, contracts, transcripts and code, parsed into a form a model can retrieve against. Ingested once and served to everything downstream, so a second use case does not rebuild the corpus.",
      contains: [
        "Source connectors with incremental sync",
        "Parsing and chunking tuned per document type",
        "Embedding pipeline with versioned indexes",
        "Freshness tracking and re-index scheduling",
      ],
    },
    {
      id: "data",
      name: "Data",
      role: "The systems of record the answers must agree with.",
      body: "Structured company data — CRM, ERP, warehouse, product database. Retrieval alone cannot answer questions about current state, so the layer that reads live records is separate from the layer that reads documents.",
      contains: [
        "Warehouse and operational database access",
        "Query generation with schema grounding",
        "Row-level permission enforcement",
        "Result caching with invalidation",
      ],
    },
    {
      id: "memory",
      name: "Memory",
      role: "What persists between sessions.",
      body: "Conversation history, user preferences, prior decisions and accumulated context, scoped correctly. Without it every interaction restarts from zero and the system never appears to learn anything about the person using it.",
      contains: [
        "Short-term conversational context",
        "Long-term user and team memory",
        "Scoping rules: private, team, organisation",
        "Retention and deletion policy",
      ],
    },
    {
      id: "models",
      name: "Models",
      role: "Routing, not a single vendor bet.",
      body: "Different tasks want different models, and the best option changes every few months. Routing at this layer means a provider change is a configuration edit rather than a migration.",
      contains: [
        "Task-based routing across providers",
        "Fallback chains for outage and rate limits",
        "Structured output and schema validation",
        "Token accounting per feature and per tenant",
      ],
    },
    {
      id: "tools",
      name: "Tools",
      role: "One registry, one permission model.",
      body: "Every action the system can take, registered in one place with a typed signature and an explicit permission. Scattering tool definitions across features is how an agent ends up with authority nobody granted it.",
      contains: [
        "Typed tool definitions with validation",
        "Per-tool permission and approval rules",
        "Rate limiting and spend caps",
        "Full call audit trail",
      ],
    },
    {
      id: "agents",
      name: "Agents",
      role: "Narrow remit, wide toolset.",
      body: "Bounded workers that pursue a goal using the registered tools, hand off to each other under explicit contracts, and stop to ask a person when an action is irreversible.",
      contains: [
        "Agent definitions with scoped objectives",
        "Handoff contracts between agents",
        "Human-in-the-loop checkpoints",
        "Execution traces for audit",
      ],
    },
    {
      id: "workflows",
      name: "Workflows",
      role: "Where the pieces become a process.",
      body: "Durable orchestration across agents, tools and human steps — with retries, timeouts and compensation, because a process that spans days cannot live in a request handler.",
      contains: [
        "Durable execution that survives restarts",
        "Scheduled and event-triggered runs",
        "Retry, timeout and compensation logic",
        "Exception routing with context attached",
      ],
    },
    {
      id: "permissions",
      name: "Permissions",
      role: "The layer that gets the system approved.",
      body: "Identity, roles and row-level access applied consistently at every layer above. Retrofitting this is the single most expensive mistake available in an AI programme, and it is the first thing a security review looks for.",
      contains: [
        "Identity federation with existing SSO",
        "Role and attribute-based access",
        "Row-level filtering applied at retrieval",
        "Audit log covering reads as well as writes",
      ],
    },
    {
      id: "interfaces",
      name: "Interfaces",
      role: "How people actually reach it.",
      body: "Chat, embedded components, internal consoles and APIs — all sitting on the same layers below rather than each owning a private stack.",
      contains: [
        "Conversational interface with citations",
        "Components embedded in existing products",
        "Internal review and operations consoles",
        "Public and internal APIs",
      ],
    },
  ],
};

/** AI Consulting — the readiness journey. */
export const READINESS: SystemSpec = {
  id: "readiness",
  label: "AI Readiness / Journey",
  caption:
    "The seven questions an assessment answers, in the order they have to be answered.",
  nodes: [
    {
      id: "business",
      name: "Business",
      role: "Which decisions actually cost you money.",
      body: "We start from the operational reality rather than the technology: which processes are slow, which decisions are inconsistent, and what a better answer would be worth in a year.",
      contains: [
        "Process inventory with volume and cycle time",
        "Cost of current manual effort",
        "Decision quality and consistency review",
        "Stakeholder and ownership map",
      ],
    },
    {
      id: "data",
      name: "Data",
      role: "What exists, and whether it is usable.",
      body: "The stage that ends most projects honestly. We audit what is collected, how consistent it is, who owns it, and whether it can legally be used for the purpose being proposed.",
      contains: [
        "Source inventory and lineage",
        "Quality, completeness and consistency audit",
        "Access, licensing and residency constraints",
        "Gap analysis against each candidate use case",
      ],
    },
    {
      id: "processes",
      name: "Processes",
      role: "Where a system would actually sit.",
      body: "A model has to enter a workflow someone already performs. Mapping that workflow shows where output arrives, who reviews it, and what happens when it is wrong.",
      contains: [
        "Current-state process mapping",
        "Handoff and review points",
        "Exception handling as it works today",
        "Change impact on the people involved",
      ],
    },
    {
      id: "models",
      name: "Models",
      role: "What today's capability can and cannot do.",
      body: "Matching each use case against real capability, with the failure modes named. This is where ambitions get separated into now, later, and not with this technology.",
      contains: [
        "Capability match per use case",
        "Build, buy or fine-tune assessment",
        "Accuracy targets that reflect the business risk",
        "Named failure modes and their consequences",
      ],
    },
    {
      id: "systems",
      name: "Systems",
      role: "What has to be integrated.",
      body: "The engineering reality: which systems hold the data, what their APIs allow, and how much of the cost is integration rather than intelligence. It is usually most of it.",
      contains: [
        "Integration surface and API constraints",
        "Authentication and permission propagation",
        "Latency and throughput requirements",
        "Build sequence ordered by dependency",
      ],
    },
    {
      id: "automation",
      name: "Automation",
      role: "How much can safely run unattended.",
      body: "Deciding the autonomy level per use case: fully automatic, automatic with sampling, or assistive with review. Getting this wrong in either direction is expensive.",
      contains: [
        "Autonomy level per use case",
        "Confidence thresholds and routing rules",
        "Review capacity planning",
        "Rollback and manual override paths",
      ],
    },
    {
      id: "intelligence",
      name: "Intelligence",
      role: "What compounds after the first system.",
      body: "The roadmap beyond use case one: which shared layers to build first so the second and third arrive faster, and what governance has to exist before scale.",
      contains: [
        "Sequenced roadmap with dependencies",
        "Shared platform investment plan",
        "Governance and review cadence",
        "Success criteria and measurement plan",
      ],
    },
  ],
};

/** AI Agents — what an agent is connected to. */
export const AGENTS: SystemSpec = {
  id: "agents",
  label: "Agents / Connected systems",
  caption:
    "An agent is defined by what it can reach. These are the connections.",
  nodes: [
    {
      id: "crm",
      name: "CRM",
      role: "Read and write the customer record.",
      body: "Qualification, enrichment, note-writing and stage updates against the CRM as system of record — with writes scoped so an agent can update a field but not delete an account.",
      contains: [
        "Contact and account read with permission filtering",
        "Scoped writes: notes, stages, custom fields",
        "Duplicate detection before create",
        "Every write attributed to the agent that made it",
      ],
    },
    {
      id: "email",
      name: "Email & Calendar",
      role: "Draft, schedule, and know when not to send.",
      body: "Drafting in your templates and voice, proposing times against real availability, and holding anything outbound for approval until the agent has earned a longer leash.",
      contains: [
        "Threaded context from prior correspondence",
        "Draft-only mode with human approval",
        "Availability-aware scheduling",
        "Escalation when sentiment shifts",
      ],
    },
    {
      id: "documents",
      name: "Documents",
      role: "Read the corpus, cite the source.",
      body: "Retrieval over contracts, proposals, policies and reports, with citations returned so a person can verify the claim rather than trust it.",
      contains: [
        "Permission-filtered retrieval",
        "Citation with page and section",
        "Refusal when the corpus does not cover the question",
        "Freshness signals on retrieved content",
      ],
    },
    {
      id: "databases",
      name: "Databases",
      role: "Answer questions about current state.",
      body: "Generated queries against a grounded schema, run read-only, with row-level permissions applied before results are returned rather than filtered afterwards.",
      contains: [
        "Schema-grounded query generation",
        "Read-only execution with statement timeouts",
        "Row-level security enforced at source",
        "Result explanation in plain language",
      ],
    },
    {
      id: "apis",
      name: "Internal APIs",
      role: "Take action in your own systems.",
      body: "Your services exposed to the agent as typed tools with explicit permissions, so the agent can complete work rather than describe it.",
      contains: [
        "Typed tool definitions per endpoint",
        "Idempotency keys on every write",
        "Approval gates on irreversible actions",
        "Full request and response audit",
      ],
    },
    {
      id: "web",
      name: "Web",
      role: "Look things up, and say where from.",
      body: "External research with sources retained, domain allowlists where policy requires, and results that are traceable back to what was actually read.",
      contains: [
        "Search and fetch with source retention",
        "Domain allow and deny lists",
        "Content extraction and summarisation",
        "Recency handling for time-sensitive claims",
      ],
    },
  ],
};

/** AI Automation — a process moving through the system. */
export const WORKFLOW: SystemSpec = {
  id: "workflow",
  label: "Automation / Process path",
  caption:
    "The exception path is designed first. Everything else automates inward from it.",
  nodes: [
    {
      id: "intake",
      name: "Intake",
      role: "Whatever arrives, in whatever shape.",
      body: "Email, upload, form, API call, scanned document or dictation. Normalising the entry point is the precondition for automating anything after it.",
      contains: [
        "Multi-channel capture",
        "Format normalisation and OCR",
        "Deduplication against prior intake",
        "Provenance recorded for audit",
      ],
    },
    {
      id: "extract",
      name: "Extract",
      role: "Turn it into fields.",
      body: "Structured extraction against a defined schema, producing a confidence score per field rather than one score per document — because the address can be certain while the amount is not.",
      contains: [
        "Schema-constrained extraction",
        "Per-field confidence scoring",
        "Validation against reference data",
        "Original retained alongside the extraction",
      ],
    },
    {
      id: "decide",
      name: "Decide",
      role: "Auto-clear, or route.",
      body: "The threshold logic that determines what completes unattended and what goes to a person. Tuned against real outcomes, not chosen once and forgotten.",
      contains: [
        "Confidence thresholds per field and per case type",
        "Business rules applied alongside model output",
        "Auto-clear for the routine majority",
        "Routing rules for everything else",
      ],
    },
    {
      id: "review",
      name: "Review",
      role: "The human path, made fast.",
      body: "The queue where ambiguous cases land, designed so a reviewer sees the extraction, the source and the reason it was flagged in one view. Review speed determines whether the automation is worth having.",
      contains: [
        "Queue with the flagged reason surfaced",
        "Source document beside the extraction",
        "Single-keystroke accept and correct",
        "Corrections captured as evaluation data",
      ],
    },
    {
      id: "act",
      name: "Act",
      role: "Write it into the systems of record.",
      body: "The completed case pushed into the CRM, ERP or database, idempotently, with compensation defined for the step that fails after the one before it succeeded.",
      contains: [
        "Idempotent writes to systems of record",
        "Compensation for partial failure",
        "Notification to the owning team",
        "Completion recorded with full trace",
      ],
    },
    {
      id: "learn",
      name: "Learn",
      role: "Corrections become the test set.",
      body: "Every reviewer correction is a labelled example. Fed back, they raise the auto-clear rate over time and form the regression suite that proves the system has not drifted.",
      contains: [
        "Corrections captured as labelled data",
        "Threshold tuning against real outcomes",
        "Regression suite built from live cases",
        "Auto-clear rate tracked over time",
      ],
    },
  ],
};

export const SYSTEMS: Record<string, SystemSpec> = {
  architecture: ARCHITECTURE,
  readiness: READINESS,
  agents: AGENTS,
  workflow: WORKFLOW,
};
