/**
 * THE FULL STACK — data for /technology/ai-architecture.
 *
 * Deliberately a different structure from data/systems.ts. A SystemSpec is a
 * sequence of peer layers explored one at a time; this is a *stack*, drawn as
 * bands with a request descending through them and a response returning, plus
 * cross-cutting rails that touch every tier.
 *
 * The `fails` field is the reason this page exists. Any vendor can draw nine
 * boxes; the useful version names what goes wrong in each one, because that is
 * what determines whether the system is alive in eighteen months.
 */

export type Tier = {
  id: string;
  name: string;
  /** One line: what this tier is responsible for. */
  role: string;
  /** The real explanation. */
  body: string;
  /** Concrete components. */
  holds: string[];
  /** The characteristic failure of this tier. */
  fails: string;
  /** What travels downward into the next tier. */
  down: string;
  /** What travels back up. */
  up: string;
};

export const TIERS: Tier[] = [
  {
    id: "user",
    name: "User",
    role: "A person with a task and an authority level.",
    body: "The tier most architecture diagrams draw as a stick figure and then ignore. Identity is not decoration here: it determines which documents are retrievable, which tools are callable and which actions require an approval. Resolve it first, or every tier below inherits a permission bug.",
    holds: [
      "Identity, group membership and role",
      "The task, stated in the user's own terms",
      "Entitlement and tenancy scope",
      "Consent and data-handling preferences",
    ],
    fails:
      "Permissions applied as a filter on the way out instead of a boundary on the way in. The retrieved context has already leaked by then.",
    down: "An authenticated principal and an intent",
    up: "An answer the person can act on, or an honest refusal",
  },
  {
    id: "interface",
    name: "Interface",
    role: "Where intent becomes a request.",
    body: "Chat is one interface, not the interface. Most of the useful surface area is a table, a form, a diff view, a queue — places where the model's output has structure and the person's next action is obvious. The interface tier is also where latency is felt, which makes streaming and optimistic state architectural concerns rather than polish.",
    holds: [
      "Conversational, embedded and headless surfaces",
      "Streaming transport and partial rendering",
      "Citation and provenance display",
      "Feedback capture bound to a specific response id",
    ],
    fails:
      "A chat box shipped as the answer to every problem, so structured tasks get a freeform interface and the output has to be re-read by a human anyway.",
    down: "A structured request with session and trace identifiers",
    up: "Tokens, citations, tool-call status and errors",
  },
  {
    id: "ai",
    name: "AI Layer",
    role: "Model access as a routed capability, not a vendor.",
    body: "The model is the most replaceable component in the system and should be wired that way. Routing by task, with fallback chains, structured output validation and per-feature token accounting, turns a provider migration into a configuration change. Systems that call one SDK directly from feature code get to do that migration by hand, twice a year.",
    holds: [
      "Task-based routing across providers and sizes",
      "Fallback chains for outage, rate limit and refusal",
      "Structured output with schema validation and repair",
      "Prompt and template versioning",
      "Token, latency and cost accounting per feature",
    ],
    fails:
      "One provider's SDK imported in forty files. The lock-in is not commercial, it is architectural, and it surfaces the week a better model ships.",
    down: "A validated prompt with a resolved model and budget",
    up: "A validated structure, or a typed failure",
  },
  {
    id: "orchestration",
    name: "Orchestration",
    role: "Deciding what runs, in what order, and when to stop.",
    body: "The control plane. It holds the plan, the loop bounds, the retry policy and the point at which a run is abandoned. Most production incidents in agentic systems are orchestration incidents — an unbounded loop, a retry that was not idempotent, a step that resumed from the beginning. This tier is where those are prevented, not in the prompt.",
    holds: [
      "Plan construction and step sequencing",
      "Loop bounds and budget enforcement",
      "Idempotency keys and safe retry",
      "Durable state so a run resumes where it stopped",
      "Human-in-the-loop checkpoints",
    ],
    fails:
      "An agent loop with no ceiling. It does not fail loudly — it fails as a bill, or as the same side effect applied nine times.",
    down: "A bounded step with a budget and an idempotency key",
    up: "A step result, a checkpoint request or a terminal state",
  },
  {
    id: "agents",
    name: "Agents",
    role: "Scoped roles with declared authority.",
    body: "An agent is a permission boundary with a prompt attached. Its definition is the set of tools it may call, the data it may read and the actions it must escalate — the instructions are the least interesting part. Agents that share one permission set are not multiple agents; they are one agent with several personalities.",
    holds: [
      "Role definitions with explicit tool grants",
      "Per-agent data scoping",
      "Escalation conditions as configuration, not prose",
      "Inter-agent handoff with context transfer",
      "Per-agent evaluation suites",
    ],
    fails:
      "Multi-agent systems where every agent has every tool. The topology looks sophisticated and the blast radius is identical to one agent.",
    down: "A tool call the agent is provably permitted to make",
    up: "A result, or a refusal naming the missing permission",
  },
  {
    id: "tools",
    name: "Tools",
    role: "The system's hands, and its liability.",
    body: "Every tool is a place where a model's mistake becomes someone's real problem. The registry treats them accordingly: declared schemas, permission requirements attached to the tool rather than the caller, side-effect classification, and a hard separation between reads and writes. A well-designed registry is the difference between a system that can be trusted with production and one that can only be demoed.",
    holds: [
      "A registry with schemas and permission requirements",
      "Read and write separation, enforced not conventional",
      "Side-effect classification and dry-run modes",
      "Rate limiting and circuit breakers per tool",
      "Full call logging with arguments and outcomes",
    ],
    fails:
      "Tools defined next to the feature that needed them. Six months later nobody can answer what the system is capable of doing to production.",
    down: "An authorised, rate-limited, logged call",
    up: "A typed result or a typed error — never a string that looks like both",
  },
  {
    id: "data",
    name: "Data",
    role: "Retrieval and systems of record, kept distinct.",
    body: "Two different problems wearing one name. Retrieval answers questions about documents; queries answer questions about current state. Conflating them produces the classic failure where a system confidently reports last quarter's number because it found it in a PDF. Separate paths, separate grounding, and an explicit rule about which one wins.",
    holds: [
      "Ingestion with incremental sync and freshness tracking",
      "Chunking and embedding tuned per document type",
      "Hybrid retrieval with re-ranking",
      "Schema-grounded query generation against systems of record",
      "Row-level permission enforcement at query time",
    ],
    fails:
      "A single retrieval path for both documents and live records, so stale prose outranks the database and nobody notices for a quarter.",
    down: "A permission-scoped query or retrieval request",
    up: "Spans with provenance, or rows with a query hash",
  },
  {
    id: "memory",
    name: "Memory",
    role: "What persists, scoped to who may see it.",
    body: "Without memory, every interaction restarts from zero and the system never appears to learn anything. With badly scoped memory, one user's context leaks into another's session, which is worse than having none. The design work is almost entirely in the scoping rules and the retention policy — the storage is the easy part.",
    holds: [
      "Short-term conversational context with compaction",
      "Long-term user, team and organisation memory",
      "Scoping rules enforced at write as well as read",
      "Retention, expiry and deletion honouring erasure requests",
      "Decision records: what was concluded, and on what basis",
    ],
    fails:
      "Memory scoped at read time only. The write already crossed the boundary, and the audit will find it.",
    down: "Scoped context, sized to the budget",
    up: "New facts, decisions and preferences to persist",
  },
  {
    id: "infrastructure",
    name: "Infrastructure",
    role: "Where it runs, and what it costs to keep running.",
    body: "AI workloads have an unusual cost profile: variable per-request spend, long-tail latency, and traffic that arrives in bursts shaped like the working day. Queues, caching and backpressure are not optimisations here — they are the difference between a system that degrades gracefully and one that falls over at 9am on a Monday.",
    holds: [
      "Compute, queues and backpressure",
      "Caching at the semantic and the response layer",
      "Secrets, key rotation and tenancy isolation",
      "Deployment, rollback and environment parity",
      "Cost attribution per feature, per tenant",
    ],
    fails:
      "Synchronous everything. The first traffic burst becomes a queue of open connections and a provider rate limit at the same moment.",
    down: "Executed work, with resources actually accounted for",
    up: "Results, and the signals the tiers above need to slow down",
  },
];

/**
 * Cross-cutting concerns. These are not tiers — they touch every tier, which is
 * exactly why they get forgotten. Drawn as vertical rails beside the stack.
 */
export type Rail = {
  id: string;
  name: string;
  role: string;
  body: string;
  touches: string[];
};

export const RAILS: Rail[] = [
  {
    id: "security",
    name: "Security",
    role: "Boundaries, not filters.",
    body: "Prompt injection is the defining new class of vulnerability, and it is not solved at the prompt. It is solved by ensuring untrusted content can never reach a tier with authority it should not have — which is a property of the architecture, not of instructions written in English inside a system message.",
    touches: [
      "Identity resolved before retrieval, never after",
      "Untrusted content isolated from tool-calling authority",
      "Secrets never resident in model context",
      "Output encoding at every interface boundary",
    ],
  },
  {
    id: "observability",
    name: "Observability",
    role: "You cannot debug what you did not record.",
    body: "A trace for an AI system needs more than timings. It needs the resolved prompt, the retrieved spans, the tool calls with arguments, the model version and the token counts — because when an answer is wrong, the question is always which of those changed.",
    touches: [
      "Trace per request, spanning every tier",
      "Resolved prompts and retrieved spans retained",
      "Tool arguments and outcomes logged",
      "Model version and token counts on every span",
    ],
  },
  {
    id: "evaluation",
    name: "Evaluation",
    role: "The regression test suite for behaviour.",
    body: "Software has tests; AI systems have evaluations, and skipping them means every prompt change is an unverified deploy. The set is built from real failures, runs in CI, and gates releases. It is the least glamorous artefact in the stack and the one that determines whether the system survives its second year.",
    touches: [
      "Golden sets built from real failures",
      "Retrieval quality measured separately from generation",
      "Runs in CI, gates the release",
      "Drift monitored against a fixed baseline",
    ],
  },
  {
    id: "governance",
    name: "Governance",
    role: "Who is accountable when it is wrong.",
    body: "Every consequential action needs a named owner, a record of the decision and a route to reverse it. This is usually treated as a compliance exercise; it is better understood as the mechanism that makes it safe to give the system more authority over time.",
    touches: [
      "Named owner per automated decision type",
      "Decision records with inputs retained",
      "Reversal path for every consequential action",
      "Data residency and retention honoured end to end",
    ],
  },
];
