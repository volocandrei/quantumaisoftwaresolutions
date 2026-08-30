/**
 * FREQUENTLY ASKED QUESTIONS
 *
 * Feeds /faq, the FAQPage JSON-LD in lib/routes.ts, and the per-service FAQ
 * blocks (a service page pulls the entries tagged with its slug).
 *
 * Two rules held throughout:
 *
 * 1. No invented numbers. Where an honest answer requires a figure we have not
 *    established — day rates, retainer floors, typical durations — the entry is
 *    marked `needsFigure` and the copy explains the shape of the answer rather
 *    than inventing the value. Search for `needsFigure: true` before launch.
 *
 * 2. Answers argue. A FAQ that restates the service description is decoration;
 *    these are written to be genuinely useful to someone deciding whether to
 *    get in touch, including where that means talking them out of it.
 */

export type FaqCategory =
  "engagement" | "ai" | "systems" | "build" | "security" | "commercial";

export type Faq = {
  id: string;
  category: FaqCategory;
  q: string;
  a: string[];
  /** Service slugs this answer should also appear on. */
  services?: string[];
  /** True where a real figure has to replace the placeholder before launch. */
  needsFigure?: boolean;
};

export const FAQ_CATEGORIES: {
  id: FaqCategory;
  name: string;
  blurb: string;
}[] = [
  {
    id: "engagement",
    name: "Working together",
    blurb: "How an engagement starts, runs and ends.",
  },
  {
    id: "ai",
    name: "AI, honestly",
    blurb: "What the technology can and cannot do for you right now.",
  },
  {
    id: "systems",
    name: "LLM OS & agents",
    blurb: "The intelligence layer, and the things that act inside it.",
  },
  {
    id: "build",
    name: "Software & integration",
    blurb: "What we build, and how it meets what you already run.",
  },
  {
    id: "security",
    name: "Security & governance",
    blurb: "Data handling, permissions and accountability.",
  },
  {
    id: "commercial",
    name: "Commercial",
    blurb: "Pricing shape, contracts and ownership.",
  },
];

export const FAQS: Faq[] = [
  /* ---------------------------------------------------------- ENGAGEMENT */
  {
    id: "start",
    category: "engagement",
    q: "How does an engagement actually start?",
    a: [
      "With a conversation about the process you want to change, not the technology you want to use. We ask what happens today, who does it, where the data lives and what it costs you when it goes wrong.",
      "If there is something worth building, the first paid piece of work is almost always a readiness assessment — a fixed-scope review that produces a written recommendation. That document is yours regardless of whether we build the system, and it is deliberately specific enough that a different vendor could execute from it.",
    ],
    services: ["ai-consulting", "llm-os"],
  },
  {
    id: "no",
    category: "engagement",
    q: "Will you tell us if AI is the wrong answer?",
    a: [
      "Yes, and it happens. The most common finding in a readiness assessment is not 'you are not ready for AI' — it is 'the process you want to automate is not written down, and until it is, nothing can execute it'.",
      "The second most common is that a rule can do it. If a deterministic rule expresses the logic, the rule is cheaper, faster, testable and does not drift. Putting a model there is a cost and a failure mode with no benefit, and we will say so.",
    ],
    services: ["ai-consulting", "ai-automation"],
  },
  {
    id: "timeline",
    category: "engagement",
    q: "How long does this take?",
    a: [
      "It depends on the state of your data far more than on the ambition of the system, which is why we assess before we quote. A well-documented process with clean systems of record moves quickly; the same process with the knowledge living in six people's heads does not.",
      "We are not publishing a typical range yet. Durations depend almost entirely on the state of the data and how many systems a process touches, and quoting an average across engagements we have not completed would be a number invented to fill a gap. What we can do on a first call is scope your specific case against the stages in the method and tell you where the long poles are.",
    ],
    needsFigure: true,
  },
  {
    id: "team",
    category: "engagement",
    q: "Who actually does the work?",
    a: [
      "The people you meet. We do not run a sales team that hands over to a delivery team you have not spoken to, and we do not subcontract the architecture.",
      "The people you meet in the first conversation are the people who do the work — that is the part worth committing to in writing. We are not publishing a headcount or an org chart, because describing a team structure in more detail than currently exists would be a claim rather than a fact. Ask on the call and you will get a direct answer about who would be on your engagement.",
    ],
    needsFigure: true,
  },
  {
    id: "handover",
    category: "engagement",
    q: "What happens when the engagement ends?",
    a: [
      "You hold the repository, the infrastructure accounts, the documentation and the evaluation suite. Handover includes a working session with whoever will own it, not a PDF.",
      "Where we continue, it is because the system needs continued attention — models change, retrieval quality drifts, costs move. That is a separate agreement with its own scope, not an assumption baked into the build.",
    ],
    services: ["maintenance", "continuous-development", "ai-optimization"],
  },

  /* ------------------------------------------------------------------ AI */
  {
    id: "ready",
    category: "ai",
    q: "How do we know if we are ready for AI?",
    a: [
      "Three tests. Does the process exist in a form someone could hand to a new employee? Does the data a model would need already get captured, or would you have to start capturing it? And is there someone who can say whether an output is correct?",
      "A no to the third is the hardest, because it means you cannot evaluate the system and therefore cannot know when it starts failing. That is usually the first thing worth fixing.",
    ],
    services: ["ai-consulting"],
  },
  {
    id: "hallucination",
    category: "ai",
    q: "What do you do about hallucination?",
    a: [
      "Treat it as an architecture problem rather than a prompt problem. A model asked to answer from its own weights will sometimes invent; a model constrained to answer only from retrieved spans, with grounding quality scored before generation, has a much narrower window in which to do so.",
      "The rest is knowing when to stop. Our support agents, for instance, are built to hand over when retrieval grounding falls below a threshold — an unanswerable ticket is a success condition, not a failure.",
    ],
    services: ["llm-os", "ai-agents", "ai-solutions"],
  },
  {
    id: "model",
    category: "ai",
    q: "Which model do you use?",
    a: [
      "Whichever one is right for the task this quarter, and the architecture assumes that answer will change. Routing sits in its own layer with fallback chains and structured output validation, so a provider change is a configuration edit.",
      "Systems that call one vendor's SDK directly from feature code have to do that migration by hand, roughly twice a year. It is a real and avoidable cost.",
    ],
    services: ["llm-os", "ai-optimization"],
  },
  {
    id: "own-data",
    category: "ai",
    q: "Will our data be used to train someone else's model?",
    a: [
      "Not by us, and provider-side we configure for zero retention where the provider offers it and tell you plainly where they do not. Which providers those are is part of the architecture recommendation, not a footnote.",
      "If your data cannot leave your infrastructure at all, that is a legitimate constraint with real consequences for which models are available. We would rather design around it from the start than discover it at integration.",
    ],
    services: ["ai-consulting", "hosting"],
  },

  /* -------------------------------------------------------------- SYSTEMS */
  {
    id: "llm-os-what",
    category: "systems",
    q: "What is an LLM OS, in plain terms?",
    a: [
      "The shared layer your AI features run on, instead of each one owning its own private stack. Knowledge is ingested once and serves everything. Memory persists across sessions and agents. Tools are registered in one place with one permission model.",
      "The argument for it is compounding: the second use case costs a fraction of the first, and the tenth is close to free. If you only ever intend to build one AI feature, you do not need this — and we will tell you that.",
    ],
    services: ["llm-os"],
  },
  {
    id: "agent-vs-automation",
    category: "systems",
    q: "What is the difference between an AI agent and automation?",
    a: [
      "Automation executes a decided path. An agent chooses the path, within declared bounds, and that difference is entirely about authority rather than sophistication.",
      "Which one you want depends on whether the judgement in the process is real. Most processes contain far less genuine judgement than they appear to, and the honest answer is often a deterministic workflow with a model in exactly one step.",
    ],
    services: ["ai-agents", "ai-automation"],
  },
  {
    id: "agent-control",
    category: "systems",
    q: "How do you stop an agent doing something it should not?",
    a: [
      "By defining it as a permission boundary rather than a personality. An agent's definition is the set of tools it may call, the data it may read and the actions it must escalate; the instructions are the least interesting part of it.",
      "Structurally: read and write access are separated and enforced, consequential writes stage rather than commit, loops carry hard ceilings and budgets, and retries are idempotent so a repeat cannot duplicate a side effect.",
    ],
    services: ["ai-agents", "llm-os"],
  },
  {
    id: "existing-ai",
    category: "systems",
    q: "We already have some AI features. Do we throw them away?",
    a: [
      "Usually not. The common pattern is that each one solved its fragment adequately and independently — separate corpora, separate permission handling, nothing accumulating.",
      "Migration is normally incremental: the shared layer is built alongside, one feature is moved onto it to prove the seams, then the rest follow. A rewrite-everything proposal on day one should make you suspicious of anyone making it.",
    ],
    services: ["llm-os", "api-integration"],
  },

  /* ----------------------------------------------------------------- BUILD */
  {
    id: "integrate",
    category: "build",
    q: "Can this work with our existing systems?",
    a: [
      "That is normally the whole job. The intelligence layer is worth very little if it cannot reach the CRM, the ERP, the warehouse and the internal tools where the actual state of the business lives.",
      "The practical question is what those systems expose. A documented API is straightforward; a database we can read is workable; a system whose vendor sells the integration separately is a cost we will identify before it surprises you.",
    ],
    services: ["api-integration", "software-development"],
  },
  {
    id: "stack",
    category: "build",
    q: "Do we have to change our technology stack?",
    a: [
      "No. We build into what you run. Recommendations happen where something in the existing stack genuinely blocks the outcome — and in that case you get the reasoning and the cost, not an assertion.",
      "Preferences we do hold: infrastructure as code, environment parity, and no component whose failure mode is a phone call to a vendor.",
    ],
    services: ["software-development", "hosting"],
  },
  {
    id: "code",
    category: "build",
    q: "Do we get the source code?",
    a: [
      "Yes. You hold the repository from the first commit, not at the end. The same is true of infrastructure accounts, model provider accounts and any data the system produces.",
      "We do not build on a proprietary platform that would require you to keep paying us to keep the system running. If a piece of the architecture is genuinely ours and reused across clients, it is licensed explicitly and named in the contract.",
    ],
    services: ["software-development", "saas-development"],
  },
  {
    id: "maintenance",
    category: "build",
    q: "What breaks after launch?",
    a: [
      "Retrieval quality drifts as the corpus grows. Model providers deprecate versions and change behaviour on the same version. Costs move as usage patterns shift. None of these announce themselves.",
      "This is why an evaluation suite is part of the build rather than an optional extra — it is the mechanism that tells you the system has started failing before your customers do.",
    ],
    services: ["ai-optimization", "maintenance", "continuous-development"],
  },

  /* -------------------------------------------------------------- SECURITY */
  {
    id: "permissions",
    category: "security",
    q: "How are permissions handled?",
    a: [
      "As a boundary on the way in, never a filter on the way out. Identity is resolved to a permission set before retrieval runs, and retrieval executes inside that boundary.",
      "The distinction matters more than it sounds. Filtering after retrieval means the context already contained material the requester was not entitled to see, and every subsequent tier had access to it.",
    ],
    services: ["llm-os", "ai-agents"],
  },
  {
    id: "injection",
    category: "security",
    q: "What about prompt injection?",
    a: [
      "It is the defining new vulnerability class, and it is not solved at the prompt. Instructions written in English inside a system message are not a security control.",
      "It is solved architecturally: untrusted content — a web page, an inbound email, an uploaded document — must never reach a tier holding authority it should not have. That is a property of how the system is wired, and it is one of the first things we look at in an existing build.",
    ],
    services: ["llm-os", "ai-agents", "ai-consulting"],
  },
  {
    id: "audit",
    category: "security",
    q: "Can we audit what the system did?",
    a: [
      "Yes, and the trace holds more than timings. It retains the resolved prompt, the retrieved spans, the tool calls with their arguments, the model version and the token counts — because when an answer is wrong, the question is always which of those changed.",
      "For anything with consequential side effects, that trace is the artefact that makes it safe to grant the system more authority over time.",
    ],
    services: ["llm-os", "ai-optimization"],
  },
  {
    id: "compliance",
    category: "security",
    q: "Do you hold any security certifications?",
    a: [
      "No, and we will not imply otherwise. If your procurement requires a specific certification from a supplier, that is a genuine constraint and you should raise it in the first conversation.",
      "We can build to a standard your own compliance function has to satisfy — data residency, retention, deletion and access controls are architectural decisions we make explicitly. That is different from holding an audited certification ourselves, and the difference matters.",
    ],
  },

  /* ------------------------------------------------------------ COMMERCIAL */
  {
    id: "pricing",
    category: "commercial",
    q: "How does pricing work?",
    a: [
      "Assessment work is fixed scope and fixed price, because it has a defined output. Build work is scoped after the assessment, when the unknowns have been reduced enough that a number means something.",
      "There is no published rate card yet, and putting a figure here before one is set would be worse than leaving it open — you would be quoted a number nobody has committed to. Pricing is discussed against a defined scope, and the readiness assessment is deliberately the smallest thing you can buy, so the first commitment is a small one.",
    ],
    needsFigure: true,
  },
  {
    id: "smallest",
    category: "commercial",
    q: "What is the smallest sensible piece of work?",
    a: [
      "A readiness assessment on one process. It is deliberately narrow, produces a document you own, and is the honest way to find out whether there is a system worth building before committing to one.",
      "We would rather run that and recommend against a build than take on a project whose failure was visible in week one.",
    ],
    services: ["ai-consulting"],
  },
  {
    id: "running-cost",
    category: "commercial",
    q: "What does it cost to run once it is live?",
    a: [
      "Three components: inference, infrastructure and attention. The first two are measurable in advance and we model them during architecture; the third is the one people forget to budget for.",
      "Inference cost is a design variable rather than a fixed input. Routing, caching and context sizing move it substantially, which is why token accounting is built in per feature from the start rather than discovered on the first invoice.",
    ],
    services: ["ai-optimization", "hosting"],
  },
  {
    id: "sector",
    category: "commercial",
    q: "Do you work in our sector?",
    a: [
      "The architecture generalises further than the domain knowledge does. Retrieval, permission models, evaluation and orchestration behave the same way in logistics as in legal services.",
      "What does not generalise is knowing which outputs are wrong, and that has to come from your side. An engagement without access to someone who can adjudicate correctness is one we would rather decline.",
    ],
  },

  {
    id: "stop",
    category: "engagement",
    q: "Can we stop partway through?",
    a: [
      "Yes, and the engagement is staged so that stopping leaves you with something rather than with a partial system. Each stage ends at a point where the work has standalone value — an assessment you can act on, a component that runs, a migration that is complete for the part it covers.",
      "That structure costs a little efficiency compared with running everything as one continuous block, and it is worth it. An engagement you cannot exit is one where the incentives stop pointing at your outcome.",
      "If we are the wrong fit, the earlier that is established the cheaper it is for both of us. We would rather find out in stage one than in month six.",
    ],
  },
  {
    id: "accuracy",
    category: "ai",
    q: "How accurate will it be?",
    a: [
      "We will not quote a number before seeing your data, and you should be wary of anyone who does. Accuracy is a property of a specific task on a specific corpus with a specific definition of correct, and every one of those three is yours rather than ours.",
      "What we will do is agree what correct means in writing, build a held-out set from your real historical cases, and report measured performance against it. That number is the honest one, and it arrives during the work rather than in the proposal.",
      "It is also normal for the first measurement to be disappointing on the cases that matter most, because those are the ambiguous ones. That is information about where the effort goes, not a reason to stop.",
    ],
    services: ["ai-consulting", "ai-solutions"],
  },
  {
    id: "replace-staff",
    category: "ai",
    q: "Is this going to replace our team?",
    a: [
      "The systems we build are almost always designed around the opposite assumption: that judgement stays with people and the repetitive work around it does not. That is not reassurance, it is what the technology is currently good at — a system that clears routine cases and escalates ambiguous ones needs the people who handle ambiguity more than before, not less.",
      "Where a role is mostly routine handling, the honest answer is that the shape of that role changes, and pretending otherwise helps nobody. We would rather that conversation happens at the start, with the people doing the work in the room, than be discovered at rollout.",
      "Practically, the projects that succeed are the ones where the people who do the work helped design the exception path. The ones that fail are the ones where they first saw the system when it arrived.",
    ],
  },
  {
    id: "build-order",
    category: "systems",
    q: "What should we build first?",
    a: [
      "Whichever piece produces something the next piece needs. In practice that is usually knowledge ingestion and the permission boundary, because everything downstream either reads from one or is constrained by the other, and both are expensive to retrofit.",
      "The instinct is to start with the most visible feature, which is understandable and usually a mistake — the demo arrives quickly and then the second feature costs as much as the first, because nothing underneath was shared.",
      "If you can only name one thing you want the system to do, none of this applies and you should build that one thing directly. The sequencing argument only pays back across several.",
    ],
    services: ["llm-os", "ai-consulting"],
  },
  {
    id: "residency",
    category: "security",
    q: "Where does our data actually go?",
    a: [
      "That is a design constraint rather than an afterthought, and it is worth stating before architecture rather than after. Which providers are acceptable, which regions, whether any data may leave your estate at all, and whether provider-side retention is permitted — those answers change what can be built.",
      "Some of the strictest versions are entirely workable, including running models inside your own infrastructure, and they cost more and perform differently. Others rule out particular capabilities, and we would rather tell you which ones at the start.",
      "What we will not do is design against the convenient assumption and raise the constraint later, when changing it means rebuilding.",
    ],
    services: ["hosting", "api-integration"],
  },
  {
    id: "lock-in",
    category: "commercial",
    q: "How do we avoid being locked into you?",
    a: [
      "By making the handover a deliverable rather than a courtesy. You own the accounts, the repositories, the provider consoles and the domain, with our access delegated and revocable — not the reverse, which is common and is how estates become unenterable.",
      "The packet includes the runbook, the architecture decisions with their rejected alternatives, the evaluation harness and how to extend it. The rejected alternatives are the part that matters most: without them, the next team re-opens every settled question.",
      "The test we suggest is to make us unavailable for a fortnight while the system is under real load, and see what your team hits. Whatever they escalate is the gap, and finding it while we are still engaged is the entire point of running it early.",
    ],
    services: ["software-development", "continuous-development"],
  },
];

export const FAQS_BY_CATEGORY = (category: FaqCategory) =>
  FAQS.filter((f) => f.category === category);

/** FAQs to show on a given service page. */
export const faqsForService = (slug: string) =>
  FAQS.filter((f) => f.services?.includes(slug));
