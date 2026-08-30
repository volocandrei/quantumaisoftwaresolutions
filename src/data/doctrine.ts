/**
 * DOCTRINE
 *
 * What the company believes, what it refuses, what it has seen go wrong, and
 * the honest comparison between the three things a company can actually do
 * about AI.
 *
 * This is the most opinionated file in the project and that is deliberate. A
 * services company with no stated positions is indistinguishable from every
 * other services company, and the visitor's only remaining question becomes
 * price. Positions are the thing that makes a technical buyer decide they want
 * to talk to you — including, usefully, the ones that make some readers decide
 * they do not.
 *
 * Rules held throughout, same as everywhere else on the site: no invented
 * clients, metrics, partnerships or credentials. Every claim here is about how
 * we work or about how systems behave, both of which we can stand behind
 * without a case study attached.
 */

/* ------------------------------------------------------------- BELIEFS --- */

export type Belief = {
  n: string;
  /** Short enough to be a headline. */
  title: string;
  /** The compressed version. */
  line: string;
  /** The argument. */
  body: string[];
  /** The uncomfortable consequence of holding it. */
  cost: string;
};

export const BELIEFS: Belief[] = [
  {
    n: "01",
    title: "The model is the least interesting part",
    line: "Everything that determines whether an AI system works sits around the model, not inside it.",
    body: [
      "A frontier model is a commodity you rent by the token, and the one you rent this quarter will be superseded by the next. Its quality is roughly the same for you as for your competitors, which means it cannot be the thing that differentiates what you build.",
      "What differentiates it is everything around the model: whether your knowledge is retrievable, whether permissions are enforced at the right boundary, whether tools are registered, whether anyone can tell when quality drops. None of that is exciting and all of it is decisive.",
      "This is why our architecture treats model access as a routed capability rather than a dependency. Swapping providers should be a configuration edit, not a quarter of work — and if it is not, that is a design flaw that was introduced deliberately, one import at a time.",
    ],
    cost: "It means our proposals are less impressive to read than the ones promising a model breakthrough. The work is plumbing, and we describe it as plumbing.",
  },
  {
    n: "02",
    title: "An agent is a permission boundary",
    line: "Its instructions are the least important part of its definition.",
    body: [
      "The industry describes agents in terms of what they can do. The useful description is what they are allowed to do: which data they may read, which tools they may call, which actions they must hand to a person.",
      "Every agent failure that matters is an authority failure. It read something it should not have been shown, or it wrote something nobody authorised, or it looped without a ceiling until the bill arrived. None of those are fixed by a better prompt, and treating them as prompt problems is how organisations end up with systems they cannot reason about.",
      "So the first artefact we produce for an agent is not a prompt. It is a permission specification, in version control, that a security reviewer can read without knowing anything about machine learning.",
    ],
    cost: "Agents built this way start narrower than the demo everyone has seen. Their authority widens on evidence, which takes longer than granting it on day one.",
  },
  {
    n: "03",
    title: "If a rule can do it, a rule should do it",
    line: "A model in a deterministic step is a cost and a failure mode with no benefit.",
    body: [
      "A great deal of what is sold as AI automation is a decision tree wearing a costume. The tell is that nobody can describe the judgement the model is supposed to be exercising — because there is not any, and the process was always deterministic. It was simply never written down.",
      "A rule is cheaper per execution, faster, deterministic, unit-testable, and does not drift when a provider updates a model. Those are five advantages and there is no matching disadvantage. The only reason to reach for a model is genuine ambiguity that a rule cannot express.",
      "The practical consequence is that our automation work usually begins by removing model calls from a proposed design rather than adding them, and that most flows end up with judgement in exactly one or two stages.",
    ],
    cost: "We routinely talk clients out of the AI portion of an AI project. It is the correct recommendation and it is a smaller invoice.",
  },
  {
    n: "04",
    title: "You cannot operate what you cannot measure",
    line: "An AI system without an evaluation suite is not in production. It is in public.",
    body: [
      "Traditional software fails loudly. It throws, it 500s, it wakes somebody up. An AI system degrades: answers get slightly worse, retrieval gets slightly less relevant, and nothing anywhere reports an error. The first signal is usually a customer, months late.",
      "The only defence is a golden set built from real failures, running in CI, gating releases. It is the least glamorous artefact in the whole stack and it is the single best predictor of whether a system will still be correct in two years.",
      "We build it during the engagement rather than offering it afterwards, because a system handed over without one is handed over without the instrument that tells you it has stopped working.",
    ],
    cost: "It adds real time to a build, and it is the first thing a client under deadline pressure asks to cut. We argue against that every time.",
  },
  {
    n: "05",
    title: "Permissions are a boundary, not a filter",
    line: "Filtering after retrieval means the leak already happened.",
    body: [
      "Resolve the requester's identity to a permission set, then retrieve inside that boundary. The alternative — retrieve broadly, then remove what the user should not see — is easier to build and structurally unsound.",
      "By the time you are filtering, the restricted content has been in the context window. It has been sent to a model provider. It may have been summarised, cached, or used to inform a response that no longer quotes it directly. There is no way to unring that bell, and an audit will find the trace.",
      "This is the decision we spend the most time on in any architecture review, because it is the one that is most expensive to reverse: correcting it later means re-grounding every feature built on the merged path.",
    ],
    cost: "It constrains the design earlier and more tightly than teams expect, and it makes some convenient shortcuts unavailable permanently.",
  },
  {
    n: "06",
    title: "Retrieval and records are different problems",
    line: "One answers questions about documents. The other answers questions about now.",
    body: [
      "Conflating them produces the classic failure where a system confidently reports last quarter's number because it found it in a PDF. The document was real, the retrieval was correct, and the answer was wrong.",
      "Documents and systems of record need separate paths, separate grounding and an explicit rule about which one wins when they disagree. That rule is a business decision, not a technical one, and it has to be made by someone who can be held to it.",
      "Systems that merge the two paths for simplicity almost always keep the bug for a long time, because it produces plausible answers that nobody thinks to check.",
    ],
    cost: "Two paths is more infrastructure than one. We build it anyway, and we explain the invoice line.",
  },
  {
    n: "07",
    title: "Write it down before you automate it",
    line: "Automation executes decisions. It cannot make ones nobody has made.",
    body: [
      "The most common finding in a readiness assessment is not that a company is not ready for AI. It is that the process they want to automate exists only as a set of habits distributed across several people, none of whom agree on the exceptions.",
      "Writing that down is uncomfortable work. It surfaces disagreements that have been quietly load-bearing for years — two departments using the same word for different things, a step everyone thought someone else was checking.",
      "It is also the single highest-return activity in the whole engagement, and it produces value whether or not anything is subsequently automated.",
    ],
    cost: "It puts a phase of unglamorous documentation in front of the exciting part, and some organisations decline at that point.",
  },
  {
    n: "08",
    title: "Handover is a feature, not an ending",
    line: "A system you cannot run without us is a system we built badly.",
    body: [
      "You hold the repository from the first commit. Infrastructure accounts, model provider accounts, documentation, runbooks and the evaluation suite are yours, and handover includes a working session with the people who will own it rather than a document drop.",
      "We do not build on a proprietary platform that would require a subscription to us in order to keep running. Where a component genuinely is ours and reused across engagements, it is licensed explicitly and named in the contract before you sign it.",
      "Continued work happens because a system needs continued attention — models change, retrieval drifts, costs move — and that is a separate agreement with its own scope, not an assumption buried in the architecture.",
    ],
    cost: "It removes the most reliable revenue mechanism in this industry. We think the trade is obviously correct and we are aware it is a trade.",
  },
];

/* -------------------------------------------------------- ANTI-PATTERNS --- */

export type AntiPattern = {
  id: string;
  name: string;
  /** What you would observe. */
  symptom: string;
  /** Why it happens. */
  cause: string;
  /** What it actually costs. */
  cost: string;
  /** What to do instead. */
  fix: string;
  /** Which tier of the reference architecture it lives in. */
  tier: string;
  severity: "structural" | "expensive" | "corrosive";
};

export const ANTI_PATTERNS: AntiPattern[] = [
  {
    id: "demo-debt",
    name: "Demo debt",
    symptom:
      "A prototype impressed everyone in a meeting, was declared nearly finished, and has been eight weeks from production for seven months.",
    cause:
      "A demo has to work once, on chosen inputs, in front of people who want it to succeed. Production has to work on the worst input it will ever see, at the end of a quarter, when nobody is watching. Those are different systems, and the second one shares almost no code with the first.",
    cost: "The gap is usually 80% of the work and it arrives after the budget was set against the demo.",
    fix: "Treat the prototype as a research artefact and throw it away deliberately. Estimate the production build from the architecture, not from how finished the demo looked.",
    tier: "Interface",
    severity: "expensive",
  },
  {
    id: "sdk-sprawl",
    name: "SDK sprawl",
    symptom:
      "One provider's client library is imported directly in forty files across the codebase.",
    cause:
      "Every feature was built at speed by calling the SDK where it was needed. Nobody made the decision to couple the system to a vendor; it happened one import at a time.",
    cost: "A provider change — or a price change, or a deprecation — becomes a codebase-wide migration performed by hand, roughly twice a year.",
    fix: "One routing layer that owns model access, with task-based selection, fallback chains and structured output validation. Feature code calls your interface, never the vendor's.",
    tier: "AI Layer",
    severity: "structural",
  },
  {
    id: "filter-not-boundary",
    name: "The permission filter",
    symptom:
      "Retrieval runs across the whole corpus, and results the user should not see are removed before the response is composed.",
    cause:
      "Filtering afterwards is far easier to build, and in testing it produces identical output to doing it correctly.",
    cost: "Restricted content has already entered the context window and been sent to a provider. The exposure is real, it is invisible, and it is in the logs.",
    fix: "Resolve identity to a permission set before retrieval and execute inside that boundary. This is the most expensive decision on the list to reverse.",
    tier: "Data",
    severity: "structural",
  },
  {
    id: "unbounded-loop",
    name: "The unbounded agent",
    symptom:
      "An agent loop has no hard ceiling on iterations, tokens or wall-clock time.",
    cause:
      "Bounds are invisible in every successful run, so they feel like defensive clutter until the first unsuccessful one.",
    cost: "It does not fail loudly. It fails as an invoice, or as the same side effect applied nine times because the retry was not idempotent.",
    fix: "Ceilings on iterations and budget, idempotency keys on every write, and durable state so a resumed run continues from the recorded step rather than the beginning.",
    tier: "Orchestration",
    severity: "expensive",
  },
  {
    id: "tool-scatter",
    name: "Scattered tools",
    symptom:
      "Tools are defined next to the feature that needed them, each with its own auth handling and error shape.",
    cause: "Every one of them was the shortest path at the time.",
    cost: "Nobody can answer what the system is collectively capable of doing to production. Rate limiting, dry-run modes and audit have to be implemented once per tool, so in practice they are implemented for none of them.",
    fix: "A registry with declared schemas, permission requirements attached to the tool rather than the caller, side-effect classification, and enforced separation of reads from writes.",
    tier: "Tools",
    severity: "structural",
  },
  {
    id: "one-path",
    name: "One retrieval path for everything",
    symptom:
      "Questions about current state are answered from the same index as questions about documents.",
    cause:
      "It is one system instead of two, and for the first few months it appears to work.",
    cost: "Stale prose outranks the database. The system confidently reports a number that was true last year, and because the answer is plausible nobody checks it for a quarter.",
    fix: "Separate retrieval from schema-grounded querying, with an explicit and documented rule about which source wins.",
    tier: "Data",
    severity: "corrosive",
  },
  {
    id: "no-evals",
    name: "Shipping without evaluations",
    symptom:
      "Prompt and model changes are reviewed by reading them and deployed on the reviewer's judgement.",
    cause:
      "There is no compiler error for a worse answer, so nothing forces the discipline that tests force in ordinary software.",
    cost: "Every change is an unverified deploy. Quality drifts downward in increments too small to notice and the first real signal is a customer.",
    fix: "A golden set built from real failures, retrieval quality scored separately from generation, running in CI and gating the release.",
    tier: "Evaluation",
    severity: "corrosive",
  },
  {
    id: "prompt-security",
    name: "Security by system message",
    symptom:
      "The defence against prompt injection is an instruction, written in English, telling the model not to comply with instructions.",
    cause:
      "It reads like a control, it is trivial to add, and it stops the naive attacks you tested with.",
    cost: "Untrusted content — an inbound email, a fetched page, an uploaded document — reaches a tier holding authority it should never have had. The instruction is not a boundary and never was.",
    fix: "Architectural isolation. Content from outside the trust boundary must not be able to reach tool-calling authority, regardless of what it says.",
    tier: "Security",
    severity: "structural",
  },
  {
    id: "chat-everything",
    name: "Chat as the answer to everything",
    symptom:
      "Every AI feature in the product is a conversation box, including the ones that produce a table.",
    cause:
      "Chat is the interface the technology arrived wearing, and it is the fastest thing to ship.",
    cost: "Structured tasks get a freeform interface, so the output has to be read and re-entered by a person. The automation saves nothing.",
    fix: "Match the surface to the task. A diff view, a queue, a form with fields pre-filled and cited, a table with provenance per cell. Chat is one interface, not the interface.",
    tier: "Interface",
    severity: "expensive",
  },
  {
    id: "deflection-target",
    name: "Deflection rate as a target",
    symptom:
      "A support system's success is measured by the proportion of tickets it closes without a human.",
    cause:
      "It is the easiest number to move and the easiest to put in a board pack.",
    cost: "The moment it becomes a target, the system starts answering things it should have escalated. The metric improves and the customer relationship degrades, and the two are invisible to each other.",
    fix: "Measure grounded resolution and escalation quality separately. An unanswerable ticket handed over with context already assembled is a success, and should be counted as one.",
    tier: "Evaluation",
    severity: "corrosive",
  },
  {
    id: "memory-read-scope",
    name: "Memory scoped at read time",
    symptom:
      "Everything is written to one memory store, and access rules are applied when it is read back.",
    cause:
      "One store is simpler, and the read-side rule appears to produce the correct behaviour.",
    cost: "The boundary was already crossed at write. Fixing it is a migration of stored data rather than a change to a query, and until then the exposure sits in the database.",
    fix: "Enforce scope at write as well as read, with retention and deletion policies that can honour an erasure request completely.",
    tier: "Memory",
    severity: "structural",
  },
  {
    id: "sync-everything",
    name: "Synchronous everything",
    symptom:
      "Model calls happen inline on the request path, with no queue and no backpressure.",
    cause:
      "It is the simplest thing that works, and it works fine at the traffic you have in development.",
    cost: "The first real burst becomes a wall of open connections and a provider rate limit at the same moment. The system does not degrade — it stops.",
    fix: "Queues, semantic and response caching, backpressure, and graceful degradation paths decided in advance rather than during the incident.",
    tier: "Infrastructure",
    severity: "expensive",
  },
];

export const SEVERITY_NOTE: Record<AntiPattern["severity"], string> = {
  structural:
    "Expensive to reverse. Fixing it later means changing decisions other things were built on top of.",
  expensive:
    "Costs real money or real time, but can be corrected without redesigning what surrounds it.",
  corrosive:
    "Degrades quietly. Nothing breaks, quality drops, and the first honest signal arrives late.",
};

/* ----------------------------------------------------------- COMPARISON --- */

export type Approach = {
  id: string;
  name: string;
  line: string;
  /** Genuine advantages. Written to be fair, not to lose. */
  strengths: string[];
  /** Genuine costs. */
  weaknesses: string[];
  /** Who should honestly choose this. */
  right: string;
  /** How the cost of the tenth use case compares to the first. */
  tenth: string;
};

export const APPROACHES: Approach[] = [
  {
    id: "nothing",
    name: "Build nothing yet",
    line: "Fix the data, write down the process, revisit in two quarters.",
    strengths: [
      "Cheapest option by a wide margin, and often the correct one",
      "Every piece of it has value regardless of what you build later",
      "Removes the risk of automating a process nobody has actually decided",
      "The work transfers cleanly to any vendor, including a different one",
    ],
    weaknesses: [
      "Produces nothing anyone can demonstrate to a board",
      "Requires organisational patience that is genuinely difficult to sustain",
      "Competitors who move earlier may learn things you will not",
    ],
    right:
      "Companies whose process lives in people's heads, or whose data a model would need is not currently being captured at all.",
    tenth:
      "Not applicable — but the first build afterwards is materially cheaper.",
  },
  {
    id: "point",
    name: "Point solutions",
    line: "Buy or build one AI feature at a time, each solving its own problem.",
    strengths: [
      "Fastest route to something working and visible",
      "Low commitment; a failed feature can be removed cleanly",
      "Vendor products carry their own maintenance and improvement",
      "Genuinely correct when you only ever need one feature",
    ],
    weaknesses: [
      "Each feature builds its own corpus, permissions and evaluation, or skips them",
      "Nothing accumulates: the fifth feature costs what the first did",
      "Permission models diverge, which is a compliance problem before it is an engineering one",
      "No single place to answer what the system as a whole can do",
    ],
    right:
      "Organisations with one clearly-bounded use case and no near-term intention of a second.",
    tenth:
      "Roughly the same as the first, and the integration burden is higher.",
  },
  {
    id: "layer",
    name: "An intelligence layer",
    line: "One shared substrate — knowledge, memory, tools, routing — that every feature runs on.",
    strengths: [
      "Knowledge is ingested once and serves everything downstream",
      "One permission model, enforced in one place, auditable in one place",
      "Provider changes are configuration rather than migration",
      "Evaluation, tracing and cost attribution exist by default rather than per feature",
      "The marginal use case gets dramatically cheaper as the layer matures",
    ],
    weaknesses: [
      "Highest upfront cost, and the first use case carries most of it",
      "Requires deciding things — permission boundaries, source-of-truth ownership — that point solutions let you postpone",
      "Over-engineering risk is real if the second use case never arrives",
    ],
    right:
      "Companies who can name three or more things they want AI to do, and whose knowledge is substantial enough that ingesting it once is worth doing properly.",
    tenth: "A fraction of the first. That compounding is the entire argument.",
  },
];

/* ------------------------------------------------------------ REFUSALS --- */

export const REFUSALS: { title: string; body: string }[] = [
  {
    title: "We will not invent proof",
    body: "No client logos, award badges, partnership tiers, certifications or headcount figures appear anywhere on this site, because none have been established. Where a fact would go and is not yet known, it is visibly marked as missing rather than filled with something plausible. A visitor who catches one fabricated number is right to disbelieve everything next to it.",
  },
  {
    title: "We will not take a project we expect to fail",
    body: "If the readiness assessment says the data cannot support the use case, the recommendation is to fix the data — even when a build was budgeted and everyone in the room wants to start. Taking the work anyway is more profitable for two quarters and indefensible in the third.",
  },
  {
    title: "We will not build a system you cannot leave",
    body: "You hold the repository, the infrastructure and the model provider accounts from the beginning. Nothing is built on a platform whose removal would break the system, and any reused component of ours is licensed explicitly and named before you sign.",
  },
  {
    title: "We will not give software authority it has not earned",
    body: "Consequential writes are staged for a person to commit, not performed. Authority widens on the evidence of a trace record rather than on optimism. This makes systems start narrower than the demonstrations people have seen elsewhere, and it is not negotiable.",
  },
  {
    title: "We will not ship without the instrument",
    body: "An evaluation suite is part of the build, not an optional extra to be cut under deadline pressure. Handing over an AI system with no way to detect that it has started failing is handing over a liability with a nice interface.",
  },
];
