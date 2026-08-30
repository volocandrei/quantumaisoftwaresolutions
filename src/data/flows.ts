/**
 * WORKFLOW PATTERNS
 *
 * Six automation shapes for /services/ai-automation, rendered by
 * components/WorkflowDiagram.tsx as a horizontal signal path.
 *
 * Each stage carries a `kind` because the diagram draws the four kinds
 * differently: data is a source, ai is a judgement, decision is a branch,
 * action is a side effect, system is a destination. That typing is the reason
 * the diagram teaches anything — a flow with three consecutive `ai` stages is
 * visibly a flow that has not been thought through.
 */

export type StageKind = "data" | "ai" | "decision" | "action" | "system";

export type FlowStage = {
  kind: StageKind;
  name: string;
  detail: string;
};

export type Flow = {
  id: string;
  name: string;
  /** The manual version, stated plainly. */
  before: string;
  /** What changes. Never a metric — we have not measured yours. */
  after: string;
  stages: FlowStage[];
  /** The part that usually breaks, named. */
  risk: string;
};

export const STAGE_LABEL: Record<StageKind, string> = {
  data: "Source",
  ai: "Judgement",
  decision: "Branch",
  action: "Effect",
  system: "Destination",
};

export const FLOWS: Flow[] = [
  {
    id: "lead",
    name: "Lead qualification",
    before:
      "Every enquiry is read by hand, looked up manually, scored by feel, and assigned in a weekly meeting.",
    after:
      "Enquiries arrive scored, enriched and routed, with the reasoning attached so the score can be argued with.",
    stages: [
      {
        kind: "data",
        name: "Enquiry",
        detail:
          "Form, inbound email or call note, normalised to one record shape.",
      },
      {
        kind: "data",
        name: "Enrichment",
        detail:
          "Public company data and existing CRM history joined onto the record.",
      },
      {
        kind: "ai",
        name: "Score",
        detail:
          "The written rubric applied, with per-criterion reasoning retained.",
      },
      {
        kind: "decision",
        name: "Threshold",
        detail:
          "Above the line routes; below it queues; unscoreable escalates.",
      },
      {
        kind: "action",
        name: "Assign & draft",
        detail:
          "Owner set by territory and load; a first reply drafted, not sent.",
      },
      {
        kind: "system",
        name: "CRM",
        detail:
          "Written back with the score, the reasoning and the source record.",
      },
    ],
    risk: "A rubric that only exists in someone's head. The automation cannot be built until it is written down and disagreed with.",
  },
  {
    id: "support",
    name: "Support triage",
    before:
      "Tickets are read in arrival order, re-read by whoever picks them up, and the same twelve questions are answered every week.",
    after:
      "Tickets arrive classified and grounded, with well-covered ones drafted and everything else handed over with context already assembled.",
    stages: [
      {
        kind: "data",
        name: "Ticket",
        detail: "Full thread, account state and entitlement pulled together.",
      },
      {
        kind: "ai",
        name: "Classify",
        detail:
          "Intent, product area and urgency, from the thread rather than the subject line.",
      },
      {
        kind: "data",
        name: "Retrieve",
        detail:
          "Documentation and prior resolutions, scored for grounding quality.",
      },
      {
        kind: "decision",
        name: "Grounded?",
        detail:
          "Below threshold the flow stops here. That is the design, not a failure.",
      },
      {
        kind: "action",
        name: "Draft",
        detail: "A reply composed only from retrieved spans, cited internally.",
      },
      {
        kind: "system",
        name: "Helpdesk",
        detail:
          "Draft or handover packet placed in the right queue with its trace.",
      },
    ],
    risk: "Optimising for deflection rate. The moment that number becomes a target, the system starts answering things it should have escalated.",
  },
  {
    id: "documents",
    name: "Document processing",
    before:
      "Invoices, contracts and forms are keyed in by hand, and the errors are found a quarter later during reconciliation.",
    after:
      "Fields are extracted with a pointer back to the region they came from, matched against records, and staged for a person to commit.",
    stages: [
      {
        kind: "data",
        name: "Document",
        detail:
          "Parsed with layout retained, so every field keeps its coordinates.",
      },
      {
        kind: "ai",
        name: "Extract",
        detail:
          "Structured fields with a confidence and a source region per value.",
      },
      {
        kind: "data",
        name: "Match",
        detail: "Three-way match against purchase orders and receipts.",
      },
      {
        kind: "decision",
        name: "Variance",
        detail:
          "Within policy continues; outside it routes to the named approver.",
      },
      {
        kind: "action",
        name: "Stage",
        detail:
          "A draft entry prepared. The write boundary stops here, deliberately.",
      },
      {
        kind: "system",
        name: "ERP",
        detail:
          "Committed by a person, with the extraction trace attached to the entry.",
      },
    ],
    risk: "Granting write access to the ledger. Extraction is a model problem; posting is an authority problem, and they should not share a permission.",
  },
  {
    id: "reporting",
    name: "Reporting",
    before:
      "Four people spend a morning a week pulling the same numbers from the same five systems into the same deck.",
    after:
      "The briefing assembles itself on schedule, every figure linked to the versioned query that produced it.",
    stages: [
      {
        kind: "data",
        name: "Freshness",
        detail:
          "Every source checked before a single query runs. Stale blocks the run.",
      },
      {
        kind: "data",
        name: "Query",
        detail:
          "Versioned queries executed read-only; results stored with a query hash.",
      },
      {
        kind: "ai",
        name: "Attribute",
        detail:
          "Movements explained against underlying records, or explicitly not explained.",
      },
      {
        kind: "decision",
        name: "Complete?",
        detail:
          "A partial dataset produces a flagged report, never a quiet one.",
      },
      {
        kind: "action",
        name: "Compose",
        detail: "Narrative drafted with each figure linked back to its query.",
      },
      {
        kind: "system",
        name: "Delivery",
        detail:
          "Scheduled to the people who act on it, with the data-quality section first.",
      },
    ],
    risk: "Metric definitions that differ between systems. The automation exposes the disagreement rather than creating it, which is uncomfortable and correct.",
  },
  {
    id: "operations",
    name: "Internal operations",
    before:
      "A runbook lives in a document, is executed slightly differently by each person, and nobody can reconstruct what happened.",
    after:
      "The runbook executes with a per-step trace, pauses where approval is genuinely required, and resumes where it stopped.",
    stages: [
      {
        kind: "data",
        name: "Queue",
        detail:
          "Items read and locked, so two runs cannot process the same record.",
      },
      {
        kind: "action",
        name: "Execute",
        detail:
          "Steps run in order; every call is written to an auditable trace.",
      },
      {
        kind: "decision",
        name: "Exception",
        detail:
          "A mismatch fires the exception policy and names the rule that caught it.",
      },
      {
        kind: "ai",
        name: "Judge",
        detail:
          "Only where the runbook genuinely needs judgement. Everywhere else this stage is absent.",
      },
      {
        kind: "action",
        name: "Approve",
        detail:
          "Marked steps pause and notify the owner with the decision context.",
      },
      {
        kind: "system",
        name: "Systems of record",
        detail: "Idempotent writes, so a retry cannot duplicate a side effect.",
      },
    ],
    risk: "Putting a model in a step that was always deterministic. If a rule can express it, a rule should — the model is a cost and a failure mode.",
  },
  {
    id: "sales",
    name: "Sales operations",
    before:
      "Call notes are written up sometimes, CRM fields are half-populated, and forecast conversations run on recollection.",
    after:
      "Every interaction lands in the record in a consistent shape, and the gaps in the pipeline become visible rather than inferred.",
    stages: [
      {
        kind: "data",
        name: "Interaction",
        detail:
          "Call transcript, email thread or meeting note, ingested with consent recorded.",
      },
      {
        kind: "ai",
        name: "Structure",
        detail:
          "Extracted into the fields the pipeline actually uses, with quotes retained.",
      },
      {
        kind: "decision",
        name: "Confidence",
        detail:
          "Low-confidence fields are left empty and flagged, never filled with a guess.",
      },
      {
        kind: "action",
        name: "Update",
        detail:
          "Scoped CRM write; every changed field records what it was derived from.",
      },
      {
        kind: "ai",
        name: "Gap check",
        detail:
          "Stage criteria compared against what is actually evidenced in the record.",
      },
      {
        kind: "system",
        name: "Pipeline",
        detail:
          "Deals missing evidence for their stage are surfaced before the forecast call.",
      },
    ],
    risk: "Filling empty fields to make the CRM look complete. An empty field is information; a plausible invented one destroys the forecast.",
  },
];

export const FLOW_BY_ID = new Map(FLOWS.map((f) => [f.id, f]));
