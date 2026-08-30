/**
 * THE AGENT ECOSYSTEM
 *
 * Seven archetypes for the /services/ai-agents page. These are role shapes we
 * design, not products with a price list, and the copy is written that way on
 * purpose — an agent is defined by what it is permitted to do, not by a feature
 * bullet.
 *
 * Every record carries the same five-part anatomy because that anatomy IS the
 * argument of the page: an agent without declared inputs, tools, outputs and a
 * named escalation path is a demo, not a system.
 */

export type Agent = {
  id: string;
  name: string;
  /** The job title a human would hold if they did this instead. */
  role: string;
  /** One line for the card face. */
  short: string;
  /** The real explanation, shown when the card opens. */
  body: string;
  /** What it can decide on its own. */
  capabilities: string[];
  /** What it reads. */
  inputs: string[];
  /** What it is allowed to call. */
  tools: string[];
  /** What it produces. */
  outputs: string[];
  /** A concrete run, start to finish. */
  workflow: string[];
  /** The condition under which it must stop and ask a person. */
  escalation: string;
  /** Which accent this agent carries in the constellation. */
  accent: "intelligence" | "software" | "experience" | "growth" | "continuous";
};

export const AGENTS: Agent[] = [
  {
    id: "sales",
    name: "Sales Agent",
    role: "Qualification and pipeline hygiene",
    short: "Reads every inbound lead the way your best rep would, at 3am.",
    body: "Inbound qualification is a research task disguised as a data-entry task. A person has to read the enquiry, look the company up, work out whether it resembles anything you have sold before, and decide who should see it. All four steps are legible to a model — provided it can reach the CRM and the enrichment sources, and provided the scoring rubric was written down rather than held in one person's head.",
    capabilities: [
      "Score an enquiry against a written qualification rubric",
      "Enrich a company record from public sources",
      "Route to the right owner by territory, segment and load",
      "Draft a first reply in the sender's own register",
      "Flag duplicates against existing open opportunities",
    ],
    inputs: [
      "Form submissions and inbound email",
      "CRM account and opportunity history",
      "Public company data",
      "The qualification rubric, as a versioned document",
    ],
    tools: [
      "CRM read and scoped write",
      "Enrichment API",
      "Calendar availability",
      "Draft-only email composition",
    ],
    outputs: [
      "A scored lead with the reasoning attached",
      "A routed owner assignment",
      "A drafted reply, unsent",
      "A daily digest of anything it declined to score",
    ],
    workflow: [
      "Enquiry arrives and is normalised into a single record shape",
      "Existing CRM history is checked for a duplicate or open deal",
      "Company is enriched; missing fields are marked missing, not guessed",
      "Rubric is applied and a score produced with per-criterion reasoning",
      "Owner is assigned; a reply is drafted and left in that owner's queue",
      "Anything the rubric does not cover is escalated rather than scored",
    ],
    escalation:
      "Any enquiry the rubric cannot score, or any account with an open opportunity, goes to a person untouched.",
    accent: "growth",
  },
  {
    id: "research",
    name: "Research Agent",
    role: "Structured investigation with citations",
    short: "Answers questions that need twelve sources read, not one.",
    body: "The failure mode of research agents is confident synthesis of nothing. The fix is architectural rather than prompt-level: the agent is required to return a claim graph in which every assertion is bound to a retrieved span, and any assertion it cannot bind is either dropped or surfaced as an open question. That constraint makes the output slower and considerably more useful.",
    capabilities: [
      "Decompose a question into sub-questions before searching",
      "Retrieve across internal corpora and permitted external sources",
      "Bind every claim to a citation span or drop it",
      "Identify where sources disagree instead of averaging them",
      "Return open questions as first-class output",
    ],
    inputs: [
      "The question, and the decision it is meant to inform",
      "Internal document corpus, scoped to the requester's permissions",
      "Approved external sources",
      "Prior research on the same topic",
    ],
    tools: [
      "Vector and keyword retrieval",
      "Web fetch, restricted to an allowlist",
      "Document parsing",
      "Structured note storage",
    ],
    outputs: [
      "A memo with inline citations to retrievable spans",
      "A disagreement log where sources conflict",
      "An explicit list of what could not be established",
    ],
    workflow: [
      "Question is restated and the underlying decision named",
      "Decomposition into sub-questions, shown to the requester first",
      "Parallel retrieval per sub-question, internal corpus before external",
      "Claims extracted and each bound to a span, unbound claims discarded",
      "Conflicts between sources surfaced rather than resolved silently",
      "Memo assembled with an explicit unknowns section",
    ],
    escalation:
      "If the decomposition returns sub-questions the corpus cannot cover, it reports the gap before spending the retrieval budget.",
    accent: "intelligence",
  },
  {
    id: "support",
    name: "Customer Support Agent",
    role: "Deflection with a hard honesty constraint",
    short: "Resolves what it can prove, hands over what it cannot.",
    body: "Support is the use case where a wrong answer is most expensive, because it is delivered directly to a customer in your company's voice. The design constraint is therefore inverted from the usual: the agent is optimised to hand over early. Confidence is measured against retrieval quality, not model certainty, and an unanswerable ticket is a success condition rather than a failure.",
    capabilities: [
      "Resolve tickets that are grounded in retrievable documentation",
      "Ask one clarifying question before escalating an ambiguous ticket",
      "Match against previously resolved tickets",
      "Detect frustration and shorten the path to a person",
      "Log every gap it hits as a documentation defect",
    ],
    inputs: [
      "The ticket and its full thread",
      "Product documentation and release notes",
      "The customer's account state and entitlement",
      "Historical resolutions for similar tickets",
    ],
    tools: [
      "Documentation retrieval",
      "Ticket system read and scoped write",
      "Account state lookup, read-only",
      "Handover to a human queue",
    ],
    outputs: [
      "A resolved ticket with the sources it relied on",
      "A handover packet summarising what was already established",
      "A running list of documentation gaps",
    ],
    workflow: [
      "Ticket is classified and account entitlement checked",
      "Retrieval runs; grounding quality is scored before any drafting",
      "Below threshold, it stops and hands over with context attached",
      "Above threshold, a reply is drafted and cited internally",
      "Customer sentiment is re-checked after each exchange",
      "Any documentation gap is filed regardless of the outcome",
    ],
    escalation:
      "Low retrieval grounding, billing and account changes, and any sign of escalating frustration all route to a person immediately.",
    accent: "experience",
  },
  {
    id: "operations",
    name: "Operations Agent",
    role: "The recurring work nobody has time to fix",
    short: "Runs the process that lives in a spreadsheet and someone's memory.",
    body: "Most operational processes are already deterministic — they were simply never written down in a form software could execute. The agent's real job is the judgement in the gaps: the exception the runbook does not cover, the record that does not match, the step that needs a person's approval. Everything else should be plain automation, and we say so rather than routing it through a model for effect.",
    capabilities: [
      "Execute a written runbook step by step, with a trace",
      "Reconcile records across two systems that disagree",
      "Apply exception rules and name which rule fired",
      "Hold a step for approval and resume from where it stopped",
      "Retry idempotently without duplicating side effects",
    ],
    inputs: [
      "The runbook, as a versioned document",
      "The systems of record involved",
      "The exception policy",
      "The current queue state",
    ],
    tools: [
      "Internal API access, scoped per step",
      "Database read and audited write",
      "Notification and approval channels",
      "Job scheduler",
    ],
    outputs: [
      "A completed run with a per-step execution trace",
      "An exception report naming rules and records",
      "Approval requests with the decision context attached",
    ],
    workflow: [
      "Queue is read and each item locked to prevent double-processing",
      "Runbook executes step by step; every call is written to the trace",
      "A mismatch triggers the exception policy rather than a guess",
      "Steps marked approval-required pause and notify the named owner",
      "On resume, the run continues from the recorded step, not the start",
      "Run closes with a trace a human can audit line by line",
    ],
    escalation:
      "Any record mismatch outside the exception policy, and any step whose side effects are not idempotent, stops the run.",
    accent: "continuous",
  },
  {
    id: "finance",
    name: "Finance Agent",
    role: "Document intelligence under audit constraints",
    short: "Extracts, matches and flags — and never posts on its own.",
    body: "Finance is where the permission model matters more than the model. Extraction from invoices, contracts and statements is well within reach; posting a journal entry is not something an agent should hold the authority to do. We build these with a hard write boundary: the agent prepares, a person commits, and the trace shows exactly which extracted field produced which proposed line.",
    capabilities: [
      "Extract structured fields from invoices, POs and statements",
      "Three-way match against purchase orders and receipts",
      "Flag variance against policy thresholds",
      "Prepare journal entries for human commit",
      "Explain every extracted value by pointing at the source region",
    ],
    inputs: [
      "Invoice, receipt and contract documents",
      "Purchase orders and the vendor master",
      "Approval policy and variance thresholds",
      "Prior period entries for comparison",
    ],
    tools: [
      "Document parsing with layout retention",
      "ERP read access",
      "Proposal queue, write-only to a staging table",
      "Policy engine",
    ],
    outputs: [
      "Extracted records with per-field source coordinates",
      "Match results with variance called out",
      "Draft entries staged for approval, never posted",
    ],
    workflow: [
      "Document is parsed with layout preserved so fields keep their position",
      "Fields extracted; each retains a pointer back to its region",
      "Three-way match runs against PO and receipt records",
      "Variance is measured against policy and classified",
      "A draft entry is staged with the full extraction trace attached",
      "A person reviews and commits; the agent's write access ends at staging",
    ],
    escalation:
      "Any variance above threshold, any vendor not in the master, and every commit without exception.",
    accent: "software",
  },
  {
    id: "knowledge",
    name: "Knowledge Agent",
    role: "The institution's working memory",
    short: "Answers from what your company actually knows, with receipts.",
    body: "The question 'how do we do this' is answered a hundred times a week by people who happen to remember. A knowledge agent makes that retrievable, but only if the permission model is right — which is the part most implementations skip. Access is resolved per-requester at query time, so two people asking the same question correctly receive different answers.",
    capabilities: [
      "Answer from internal documentation with citations",
      "Resolve permissions per requester at query time",
      "Detect stale sources and say so in the answer",
      "Surface the owner of a document alongside its content",
      "Route unanswerable questions to the team that owns the gap",
    ],
    inputs: [
      "Wikis, handbooks, decision records and ticket history",
      "The requester's group memberships",
      "Document ownership and freshness metadata",
      "Prior answers on the same question",
    ],
    tools: [
      "Permission-filtered retrieval",
      "Identity and group lookup",
      "Document metadata service",
      "Gap-reporting channel",
    ],
    outputs: [
      "An answer with links to the exact sections used",
      "A freshness warning when the source is past its review date",
      "A gap report when nothing authoritative exists",
    ],
    workflow: [
      "Requester identity resolved to a permission set before retrieval",
      "Retrieval runs inside that permission boundary, not filtered after",
      "Candidate sources checked for review date and ownership",
      "Answer composed with section-level links, not document-level",
      "Stale sources produce a visible warning rather than a silent answer",
      "No authoritative source produces a gap report, not a guess",
    ],
    escalation:
      "Anything with no authoritative source, and anything where the only source is past its review date by more than a set margin.",
    accent: "intelligence",
  },
  {
    id: "executive",
    name: "Executive Agent",
    role: "Synthesis across systems that do not talk",
    short: "Assembles the picture that currently takes four people a morning.",
    body: "The weekly picture of a business usually exists in five systems and one person's inference. This agent does the assembly — pulling the same numbers from the same places on the same schedule — and, critically, refuses to characterise a change it cannot attribute. A dashboard that says 'up 4%' is easy. One that says 'up 4%, and here is the query that produced it' is the useful version.",
    capabilities: [
      "Pull the same metrics from the same sources on a schedule",
      "Attribute a movement to an underlying record set, or decline to",
      "Compare against the prior period and the plan",
      "Draft a narrative summary that cites its own queries",
      "Flag data-quality problems ahead of conclusions",
    ],
    inputs: [
      "Warehouse and BI queries, versioned",
      "The plan or forecast being measured against",
      "Prior period reports",
      "Data-freshness signals from each source",
    ],
    tools: [
      "Warehouse query execution, read-only",
      "BI metric definitions",
      "Document generation",
      "Scheduled delivery",
    ],
    outputs: [
      "A briefing with every figure linked to the query that produced it",
      "A variance section against plan and prior period",
      "A data-quality section listing anything stale or incomplete",
    ],
    workflow: [
      "Freshness is checked for every source before a single query runs",
      "Versioned queries execute; results stored with their query hash",
      "Movements computed against prior period and plan",
      "Attribution attempted per movement; unattributable ones say so",
      "Narrative drafted with each figure linked to its query",
      "Stale or incomplete sources are reported above the conclusions",
    ],
    escalation:
      "A stale or failed source blocks the briefing rather than producing a partial one without saying so.",
    accent: "growth",
  },
];

export const AGENT_BY_ID = new Map(AGENTS.map((a) => [a.id, a]));
