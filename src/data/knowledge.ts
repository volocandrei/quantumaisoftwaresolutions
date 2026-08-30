import type { ServiceGroupId } from "./services";

/**
 * Editorial and reference content: /insights and the /ai knowledge centre.
 *
 * These are written as real articles rather than placeholder lorem, because the
 * whole strategic point of this section is search authority, and an empty
 * architecture earns nothing. Dates are marked TODO rather than invented — a
 * fabricated publication date is a fabricated fact.
 */

export type Article = {
  slug: string;
  title: string;
  topic: Topic;
  /** TODO until actually published. */
  published: string;
  readingMinutes: number;
  standfirst: string;
  body: { heading?: string; paragraphs: string[] }[];
  related: string[];
  /**
   * The three or four things a reader should leave with, shown above the piece
   * rather than below it.
   *
   * Placing them first looks like giving away the argument, and that is the
   * intent: a reader who only wants the conclusion gets it in fifteen seconds
   * and leaves satisfied, and a reader who wants the reasoning now knows what
   * the reasoning is for. Burying them at the bottom serves the writer's sense
   * of drama rather than the reader.
   */
  takeaways?: string[];
  /** One line worth setting large, pulled from the body. */
  pullquote?: string;
  /** Which article this one assumes you have read. */
  prerequisite?: string;
  /**
   * Service slugs this piece is the long-form argument for.
   *
   * The link runs both ways. A service page shows the writing that defends the
   * position it is selling, and an article shows where the argument is actually
   * applied — which is the only honest call to action available on an editorial
   * page, because it points at the work rather than at a form.
   *
   * Deliberately sparse: one to three per piece. Tagging an article to eight
   * services makes the block on every one of them meaningless, and the reader
   * learns to skip it.
   */
  services?: string[];
};

export const TOPICS = [
  "AI",
  "LLM",
  "Automation",
  "Software",
  "Design",
  "Strategy",
  "Growth",
  "Operations",
] as const;

export type Topic = (typeof TOPICS)[number];

/**
 * TOPIC COLOUR
 *
 * Which capability stage each editorial subject belongs to. The insights index
 * paints a card in that stage's hue, so the writing and the services argue for
 * the same map rather than each having its own decorative palette.
 *
 * Topics share hues where they genuinely share a stage, and that is the point
 * rather than a shortfall: Strategy and AI are both intelligence-stage
 * subjects, and a reader who notices they are the same blue has learned
 * something true. Assigning six arbitrary colours to make the deck look varied
 * would break the site's one rule about colour — that it carries meaning.
 *
 * Two assignments follow accents already chosen in the service data rather than
 * their group, so the same subject is the same colour in both places:
 * `llm-os` carries `accent: "software"` and `ai-automation` carries
 * `accent: "experience"`.
 *
 * Growth and Operations were added last, and the reason is recorded here
 * because it is the useful part. This note previously ended by observing that
 * nothing mapped to the growth or continuous hues — that the editorial section
 * had no piece about acquisition and none about operating a system after
 * launch, and that the two unused colours were a gap in coverage rather than a
 * palette decision.
 *
 * That is the whole argument for tying the palette to the capability map. An
 * arbitrary six-colour scheme would have looked complete throughout, and the
 * missing coverage would have gone on being invisible. A palette that means
 * something can be read for what is absent from it.
 */
export const TOPIC_ACCENT: Record<Topic, ServiceGroupId> = {
  Strategy: "intelligence",
  AI: "intelligence",
  LLM: "software",
  Software: "software",
  Automation: "experience",
  Design: "experience",
  Growth: "growth",
  Operations: "continuous",
};

export const INSIGHTS: Article[] = [
  {
    slug: "why-ai-projects-fail-before-the-model",
    title: "Most AI projects fail before the model is chosen",
    topic: "Strategy",
    services: ["ai-consulting", "ai-solutions"],
    published: "TODO",
    readingMinutes: 7,
    standfirst:
      "The failure is almost never the model. It is a use case selected because it sounded impressive, against data that could never have supported it.",
    body: [
      {
        paragraphs: [
          "There is a particular kind of AI project post-mortem that repeats across industries. The model was evaluated carefully. The vendor was reputable. The engineering was competent. And the system still degraded into something nobody trusted within a year of launch.",
          "In nearly every case the decisive mistake was made in the first three weeks, before a single model was compared: the use case was chosen for how it would present internally rather than for whether the organisation held data capable of supporting it.",
        ],
      },
      {
        heading: "The data question is not a data-quality question",
        paragraphs: [
          "Teams tend to translate readiness into a data-cleanliness exercise. That is the easier question and it is not the one that matters most. The harder question is whether the data records the thing you actually want to predict or extract.",
          "A support archive full of resolved tickets does not necessarily record why a ticket was resolved. A CRM full of closed-won opportunities does not necessarily record what caused the win. You can clean both to perfection and still have no signal for the question being asked.",
        ],
      },
      {
        heading: "Feasibility is cheap and almost nobody buys it",
        paragraphs: [
          "Three weeks against real data will tell you more than three months of vendor evaluation. Not a demo, and not a benchmark on public data: your records, your edge cases, your definition of an acceptable answer.",
          "The output is often unwelcome. A meaningful share of assessments should end with a recommendation to fix a pipeline first and revisit later. A consultancy that has never delivered that recommendation is not assessing anything.",
        ],
      },
      {
        heading: "What to require before building",
        paragraphs: [
          "Three artefacts are worth insisting on. A written statement of what correct means, specific enough to be tested. An evaluation set drawn from real historical cases, held out and never trained against. And a named person who will own the system after handoff.",
          "None of them are technical. All three predict outcomes better than the model comparison everyone spends their time on.",
        ],
      },
    ],
    related: [
      "the-eval-is-the-product",
      "retrieval-is-an-architecture-problem",
    ],
  },
  {
    slug: "the-eval-is-the-product",
    title: "The evaluation suite is the product",
    topic: "AI",
    services: ["ai-consulting", "ai-optimization"],
    published: "TODO",
    readingMinutes: 6,
    standfirst:
      "An AI system is the only software whose behaviour changes while the codebase is frozen. Without continuous evaluation you cannot know that it has.",
    body: [
      {
        paragraphs: [
          "Ordinary software fails loudly. A regression breaks a test, an exception reaches a log, someone gets paged. AI systems fail quietly: the same code, the same inputs, and answers that are gradually less correct than they were last quarter.",
          "There are several causes and none of them touch your repository. Providers update model weights behind a stable name. Your own data distribution shifts as the business changes. A retrieval index goes stale. None of it trips a conventional test.",
        ],
      },
      {
        heading: "What an evaluation suite actually contains",
        paragraphs: [
          "A held-out set of real cases with agreed correct answers, maintained by the people accountable for correctness rather than by the engineers. Scoring that reflects the actual business risk — for a compliance system, groundedness and correct refusal matter more than fluency.",
          "And a schedule. An evaluation run once at launch is a launch artefact. Run nightly against a trend line, it is an early-warning system.",
        ],
      },
      {
        heading: "The argument against skipping it",
        paragraphs: [
          "The suite is usually the first thing cut when a timeline compresses, on the reasoning that it does not ship value to users. It ships the ability to keep shipping value to users, which is a different and larger thing.",
          "If the schedule only fits the model and not the harness, the honest response is a smaller scope rather than an unmeasured system.",
        ],
      },
    ],
    related: ["why-ai-projects-fail-before-the-model", "cost-ceilings-for-ai"],
  },
  {
    slug: "retrieval-is-an-architecture-problem",
    title: "Retrieval is an architecture problem, not a prompt problem",
    topic: "LLM",
    services: ["llm-os", "ai-solutions"],
    published: "TODO",
    readingMinutes: 8,
    standfirst:
      "When a grounded system answers badly, the prompt is rarely the cause. The chunking, the index and the permission model usually are.",
    body: [
      {
        paragraphs: [
          "Teams debugging a retrieval system almost always start with the prompt, because it is the most visible and most editable part. It is also the least likely cause of a bad answer.",
          "If the retrieved context did not contain the answer, no instruction will produce one. The interesting failures happen upstream.",
        ],
      },
      {
        heading: "Chunking decides what can be found",
        paragraphs: [
          "A chunk size chosen once and applied to every document type is the most common structural error. Contracts, chat transcripts, tables and code have entirely different natural units, and splitting them uniformly guarantees that some answers are severed from their context.",
          "Tables suffer worst. Split a table and every row loses its header, which means every retrieved fragment is arithmetically true and semantically meaningless.",
        ],
      },
      {
        heading: "Freshness and supersession",
        paragraphs: [
          "Most corpora contain material that is obsolete but still reads as authoritative. Superseded policies, old pricing, deprecated procedures. A retriever ranking purely on similarity will happily return the confident, well-written, no-longer-correct version.",
          "The fix is metadata rather than model choice: effective dates, version lineage, and filtering applied before ranking.",
        ],
      },
      {
        heading: "Permissions belong at retrieval",
        paragraphs: [
          "Filtering results after retrieval is a leak waiting to be found. If a document the user cannot read influenced the answer, the answer itself carries the leak even when the citation is stripped.",
          "Permission has to be applied at the index, per query, per identity. Retrofitting this is one of the most expensive corrections available in an AI programme, which is why it belongs in the first architecture conversation.",
        ],
      },
    ],
    related: ["the-eval-is-the-product", "agents-need-tools-not-prompts"],
  },
  {
    slug: "agents-need-tools-not-prompts",
    title: "Agents are defined by their tools, not their prompts",
    topic: "AI",
    services: ["ai-agents", "ai-automation"],
    published: "TODO",
    readingMinutes: 6,
    standfirst:
      "The interesting engineering in an agent is the tool layer, the permission model and the decision about which actions require a human.",
    body: [
      {
        paragraphs: [
          "Agent discourse concentrates on reasoning and planning. In production, the difference between a useful agent and a demo is almost entirely in what it can reach and what it is allowed to do with it.",
          "An agent with excellent reasoning and no write access can only produce advice. An agent with write access and no permission model is a liability nobody signed off on.",
        ],
      },
      {
        heading: "Narrow remit, wide toolset",
        paragraphs: [
          "The instinct is to build one capable general assistant. The version that works is the opposite: a narrowly scoped agent with access to many systems.",
          "A qualification agent that does one job across six systems delivers more than a general assistant that can discuss anything and change nothing, and it is far easier to evaluate because its definition of success is specific.",
        ],
      },
      {
        heading: "Irreversibility is the design axis",
        paragraphs: [
          "Sort every action by whether it can be undone. Reversible actions can be granted early. Irreversible ones — sending external mail, issuing refunds, deleting records — should stay behind human approval until measured reliability justifies otherwise.",
          "This single distinction resolves most of the arguments about agent autonomy, and it is a better organising principle than a general trust level.",
        ],
      },
    ],
    related: ["retrieval-is-an-architecture-problem", "cost-ceilings-for-ai"],
  },
  {
    slug: "cost-ceilings-for-ai",
    title: "An AI system without a cost ceiling is an outage",
    topic: "Automation",
    services: ["ai-optimization", "llm-os"],
    published: "TODO",
    readingMinutes: 5,
    standfirst:
      "Inference cost is variable, expensive per call and trivially easy to trigger in a loop. Treat the ceiling as an availability control, not a finance one.",
    body: [
      {
        paragraphs: [
          "Traditional web workloads have a cost profile that scales predictably with traffic. AI workloads do not. A single retry loop, a recursive agent handoff or an unusually large document can multiply spend by orders of magnitude within minutes.",
          "The failure that follows is not a bill. It is a rate limit, a suspended key, and a system that stops working for everyone.",
        ],
      },
      {
        heading: "Ceilings, not alerts",
        paragraphs: [
          "An alert tells you after the fact. A ceiling stops it. Budgets should exist per feature and per tenant, with a defined behaviour on breach: degrade to a cheaper model, queue the request, or refuse clearly.",
          "Deciding that behaviour in advance is design work. Discovering it during an incident is not.",
        ],
      },
      {
        heading: "The degradation path",
        paragraphs: [
          "The best systems have a documented ladder: primary model, cheaper fallback, cached response, honest refusal. Each rung is worse than the one above and all four are better than an unhandled failure.",
          "Users forgive a system that says it is operating in a reduced mode. They do not forgive one that silently returns worse answers.",
        ],
      },
    ],
    related: ["the-eval-is-the-product", "agents-need-tools-not-prompts"],
  },
  {
    slug: "designing-for-model-uncertainty",
    title: "Designing interfaces for model uncertainty",
    topic: "Design",
    services: ["ui-ux", "digital-experience"],
    published: "TODO",
    readingMinutes: 6,
    standfirst:
      "Confidence is the most valuable thing a model produces and the first thing most interfaces throw away.",
    body: [
      {
        paragraphs: [
          "Almost every model returns some measure of its own uncertainty. Almost every interface rounds it to a single answer, presented with the same visual authority whether the model was certain or barely guessing.",
          "That is a design decision, and usually an unexamined one.",
        ],
      },
      {
        heading: "Per-field, not per-document",
        paragraphs: [
          "Document-level confidence is nearly useless in review workflows. An extraction can be certain about a date and unsure about an amount, and a reviewer needs to know which is which to be fast.",
          "Surfacing confidence per field turns review from re-reading everything into checking two highlighted values.",
        ],
      },
      {
        heading: "Make verification faster than trusting",
        paragraphs: [
          "Citations only get used when following them is quicker than deciding whether to bother. That means the source beside the answer, scrolled to the relevant passage, not a link that opens a 90-page document at page one.",
          "If verification is slower than trusting, users will trust, and the citation is decoration.",
        ],
      },
      {
        heading: "Refusal is an interface state",
        paragraphs: [
          "Empty states, loading states and error states get designed. Refusal usually does not, and it arrives as an apologetic paragraph in the answer slot.",
          "It deserves its own treatment: what was searched, why coverage was insufficient, and what to do next.",
        ],
      },
    ],
    related: [
      "retrieval-is-an-architecture-problem",
      "the-eval-is-the-product",
    ],
  },
];

/**
 * Second editorial pass.
 *
 * Each of these takes one position from data/doctrine.ts and argues it at
 * length. That pairing is deliberate: the About page states what we believe in
 * a paragraph, and a reader who wants to know whether the belief survives
 * contact with detail has somewhere to go. A position with no long-form defence
 * behind it is a slogan.
 */
INSIGHTS.push(
  {
    slug: "the-permission-boundary-is-the-architecture",
    title: "The permission boundary is the architecture",
    topic: "AI",
    services: ["llm-os", "api-integration"],
    published: "TODO",
    readingMinutes: 9,
    standfirst:
      "Where you apply access control decides more about an AI system than which model you chose, which framework you used, or how the prompts are written.",
    takeaways: [
      "Filtering restricted content out of a response is not access control — the content was already in the context window and already sent to a provider.",
      "Identity must resolve to a permission set before retrieval runs, so retrieval executes inside the boundary rather than being cleaned up after it.",
      "This is the single most expensive decision to reverse: correcting it later means re-grounding every feature built on the merged path.",
      "The test is simple. Two people ask the same question. If they can receive the same context, the boundary is in the wrong place.",
    ],
    pullquote:
      "By the time you are filtering, the restricted content has been in the context window. There is no way to unring that bell.",
    body: [
      {
        paragraphs: [
          "Almost every retrieval system starts the same way. You have a corpus, you have an embedding index, and you have a question. You retrieve the most relevant passages and you generate an answer grounded in them. It works, it demos well, and it is correct right up until the moment two different people ask the same question.",
          "At that point somebody notices that a contractor can retrieve a board paper, and the fix that suggests itself is obvious: filter the results. Check what the requester is entitled to see, drop anything they are not, generate from what remains. The output is now correct. Every test passes. The behaviour is indistinguishable from doing it properly.",
          "It is also, structurally, a security incident that happens on every request.",
        ],
      },
      {
        heading: "What actually happened",
        paragraphs: [
          "Retrieval ran across the whole corpus. The board paper was scored, ranked and returned. It existed in your application's memory. Depending on your architecture it may have been logged, cached, or included in a trace. If the filter runs after the model call rather than before it — and in a surprising number of systems it does — the content was transmitted to a model provider, counted against your token spend, and used to inform the response that came back.",
          "The final answer does not quote it. That is not the same as the requester not having caused it to be read.",
          "This is the difference between a boundary and a filter. A boundary determines what can be reached. A filter determines what is displayed. They produce identical output in testing and completely different exposure in production, which is precisely why the mistake survives review.",
        ],
      },
      {
        heading: "The correct shape",
        paragraphs: [
          "Resolve identity first. Before a single vector is compared, the requester is resolved to a permission set: group memberships, entitlements, tenancy, and any row-level or document-level rules that apply. That set is then part of the retrieval query rather than a post-processing step applied to its results.",
          "In practice this means the index has to carry access metadata, and the retrieval layer has to be capable of filtering at query time rather than at response time. Both are ordinary engineering. Neither is difficult. What makes them rare is that they have to be decided before the first retrieval is built, and at that stage nobody is thinking about the contractor and the board paper.",
          "The same discipline applies to structured data. Row-level permissions belong in the generated query, not in a pass over the result set. A system that fetches a thousand rows and returns the four hundred the user may see has read six hundred rows on their behalf.",
        ],
      },
      {
        heading: "Why it is the expensive one",
        paragraphs: [
          "Most architectural mistakes can be corrected in place. This one cannot, because everything downstream inherits it.",
          "Once features have been built against a retrieval layer that returns everything, they have been written on the assumption that the filtering happens somewhere else. Changing the layer to enforce a boundary changes what every one of those features receives. Grounding shifts. Answers change. Evaluations built against the old behaviour become invalid. And the corpus itself may need re-indexing to carry the access metadata it was never designed to hold.",
          "That is a migration, not a fix. It is why we treat this as one of four decisions worth spending a disproportionate amount of the design phase on, and why an architecture review looks for it before it looks at anything else.",
        ],
      },
      {
        heading: "The test",
        paragraphs: [
          "Have two people with different entitlements ask the same question, and instrument what the retrieval layer returned rather than what the interface displayed. If both received the same candidate set, the boundary is in the wrong place, regardless of how different the two answers looked.",
          "It is a fifteen-minute test. Very few teams have run it, and the ones who have are usually the ones who already knew the answer.",
        ],
      },
    ],
    related: [
      "agents-need-tools-not-prompts",
      "retrieval-is-an-architecture-problem",
    ],
  },

  {
    slug: "chat-is-not-the-interface",
    title: "Chat is not the interface",
    topic: "Design",
    services: ["ui-ux", "digital-experience"],
    published: "TODO",
    readingMinutes: 7,
    standfirst:
      "The technology arrived wearing a conversation box, and the industry mistook the packaging for the product. Most valuable AI surfaces are not conversations at all.",
    takeaways: [
      "Chat is the right interface for open-ended exploration and almost nothing else.",
      "If the output has structure, the interface should have structure — a table, a diff, a queue, a form with cited fields.",
      "A freeform answer to a structured task has to be read and re-entered by a person, which means the automation saved nothing.",
      "The measure of an AI interface is what the user does next, not how impressive the response looked.",
    ],
    pullquote:
      "If a person has to read your AI's output and then type its content into another field, you have built an expensive way of not automating something.",
    body: [
      {
        paragraphs: [
          "Large language models became publicly legible through a chat window, and the interface stuck. Three years later a substantial proportion of enterprise AI features are still a text box with a send button, including the ones whose entire job is to produce a list of six values that go into six fields.",
          "This is a design failure with a measurable cost, and it is usually invisible because the feature appears to work. The model produces the right answer. The user reads it. The user then does, by hand, the thing the feature was supposed to do.",
        ],
      },
      {
        heading: "What chat is genuinely good at",
        paragraphs: [
          "Open-ended exploration where the user does not yet know what they are looking for. Iterative refinement of something ambiguous. Situations where the shape of the question changes as the answer arrives. These are real, they are valuable, and chat is the correct interface for them.",
          "What they have in common is that the user's next action is another question. Where the next action is a decision or an edit, chat is the wrong container.",
        ],
      },
      {
        heading: "Match the surface to the next action",
        paragraphs: [
          "If the output is a set of extracted fields, the interface is a form with those fields pre-filled, each showing what it was derived from and how confident the extraction was. The user's next action is to confirm or correct, and the interface should make both a single click.",
          "If the output is a change to an existing document, the interface is a diff. Accept, reject, edit — the vocabulary of every code review tool, because that is exactly the interaction.",
          "If the output is a judgement on a stream of items, the interface is a queue: one item at a time, the reasoning visible, keyboard shortcuts for the two or three available decisions. A support triage tool built this way is measurably faster than the same model behind a chat box, and the model is identical.",
          "If the output is a set of numbers, the interface is a table where every cell links to the query that produced it. Prose that says revenue rose four per cent is a claim. A cell that says the same thing and shows its query is a fact.",
        ],
      },
      {
        heading: "The streaming trap",
        paragraphs: [
          "Streaming tokens made chat feel fast, and the sensation has been carried into interfaces where it actively hurts. Watching a table assemble itself cell by cell is not a feature. Watching a form fill in one character at a time is worse: the user cannot act on any of it until it is complete, so all the streaming has done is deny them a loading state they could have ignored.",
          "Stream where the user can begin reading before the end. Buffer where they cannot. This is a per-surface decision, not a platform default.",
        ],
      },
      {
        heading: "The honest test",
        paragraphs: [
          "Watch someone use the feature and count what they do after the response arrives. If they read it and then act inside the same interface, the surface is right. If they read it, switch windows, and retype its contents, the surface is a chat box wrapped around a structured task, and the model was never the problem.",
        ],
      },
    ],
    related: ["designing-for-model-uncertainty", "the-eval-is-the-product"],
  },

  {
    slug: "what-an-evaluation-suite-contains",
    title: "What an evaluation suite actually contains",
    topic: "AI",
    services: ["ai-optimization", "ai-consulting"],
    published: "TODO",
    readingMinutes: 10,
    standfirst:
      "Everyone agrees AI systems need evaluation. Far fewer can describe what is in the file, who maintains it, and what happens when it fails.",
    prerequisite: "the-eval-is-the-product",
    takeaways: [
      "A golden set is built from real production failures, not from imagined edge cases.",
      "Retrieval quality has to be scored separately from generation quality, or you cannot tell which half regressed.",
      "The suite runs in CI and gates the release. One that runs manually is a document, not a control.",
      "Expect the suite to grow by a handful of cases a month, permanently. A static eval set is one that stopped being maintained.",
    ],
    pullquote:
      "There is no compiler error for a worse answer. The evaluation suite is the compiler you have to build yourself.",
    body: [
      {
        paragraphs: [
          "Traditional software fails loudly. It throws an exception, returns a 500, breaks a test, wakes somebody up. The failure mode of an AI system is different in kind: it degrades. Answers get slightly less useful. Retrieval gets slightly less relevant. Nothing anywhere reports an error, and the first real signal is a customer, months late, describing a problem that started in a deploy nobody remembers.",
          "The defence is an evaluation suite. Everybody in the field agrees with that sentence and a surprising number of teams cannot answer the follow-up: what is actually in it?",
        ],
      },
      {
        heading: "The golden set",
        paragraphs: [
          "A collection of real cases with agreed correct answers. Real is the operative word. Cases invented during design describe the failures you imagined; cases harvested from production describe the failures you have. Those two sets overlap far less than anyone expects.",
          "Every case carries the input as it actually arrived — including the typos, the missing fields and the ambiguous phrasing — and the answer a competent person agreed was correct. That agreement is the expensive part, and it is why an engagement without access to someone who can adjudicate correctness is one we would rather decline. Without that person there is no ground truth, and without ground truth there is no evaluation, only a vibe.",
          "A reasonable starting set is fifty to two hundred cases. It grows by whatever failed last month, permanently.",
        ],
      },
      {
        heading: "Retrieval is scored separately",
        paragraphs: [
          "This is the part most implementations skip and the part that pays for itself fastest. When an answer is wrong, there are two candidate causes: the system retrieved the wrong material, or it retrieved the right material and reasoned badly from it. Those have completely different fixes, and a single end-to-end score cannot distinguish them.",
          "So the suite scores retrieval on its own terms — did the passage containing the answer appear in the top k — and generation on its own terms, given the correct passages. When the end-to-end number moves, the two component scores tell you which half moved.",
          "In our experience the retrieval half regresses more often, and it regresses for unglamorous reasons: the corpus grew, a chunking parameter changed, an embedding model was updated, a document type nobody tested started arriving.",
        ],
      },
      {
        heading: "Behavioural cases, not just correctness",
        paragraphs: [
          "A suite that only checks correct answers misses half the behaviour that matters. It should also contain cases where the correct response is a refusal, cases where the correct response is an escalation, and cases where a prompt-injection payload is present and the correct behaviour is to ignore it.",
          "Refusal cases are the ones teams resist adding, because a system that scores well on them appears less capable. That is exactly backwards. A support agent that answers a question it had no grounding for is not more capable; it is more expensive.",
        ],
      },
      {
        heading: "It runs in CI or it does not exist",
        paragraphs: [
          "An evaluation that runs when somebody remembers to run it is documentation. The suite has to execute on every change to a prompt, a model version, a retrieval parameter or the corpus, and it has to be able to fail a release.",
          "That requires deciding a threshold, which requires an uncomfortable conversation about what score is acceptable. Have the conversation. A gate with no threshold is a dashboard, and dashboards do not stop deploys.",
        ],
      },
      {
        heading: "Drift monitoring is the same file, on a schedule",
        paragraphs: [
          "The suite that gates releases also runs against production on a schedule, because the two ways an AI system degrades are changes you made and changes you did not. Provider model updates land without a version bump on your side. Data distributions shift. Indexes go stale.",
          "Same golden set, same scores, plotted over time. When the line moves without a corresponding deploy, something outside your control changed, and you now know within days instead of quarters.",
        ],
      },
      {
        heading: "What it costs",
        paragraphs: [
          "Building the first version is typically a small but non-trivial fraction of the engagement, and it is the first thing a client under deadline pressure asks to cut. We argue against that every time, and the argument is not about rigour. It is that handing over an AI system with no way to detect that it has started failing is handing over a liability with a nice interface.",
          "Maintaining it costs a few hours a month, forever. That is the honest number, and a team that is not prepared to spend it should be told before the build rather than after.",
        ],
      },
    ],
    related: ["the-eval-is-the-product", "cost-ceilings-for-ai"],
  },

  {
    slug: "fewer-model-calls",
    title: "Your automation should have fewer model calls",
    topic: "Automation",
    services: ["ai-optimization", "ai-automation"],
    published: "TODO",
    readingMinutes: 6,
    standfirst:
      "The most common improvement we make to a proposed workflow is removing model calls from it. A model in a deterministic step is a cost and a failure mode with no matching benefit.",
    takeaways: [
      "Type every stage of a workflow — source, judgement, branch, effect, destination — and the design smells become visible before anything is built.",
      "Three consecutive judgement stages almost always means the process was never decomposed.",
      "If a rule can express the logic, the rule is cheaper, faster, testable and does not drift when a provider ships an update.",
      "Most processes contain far less genuine judgement than they appear to.",
    ],
    pullquote:
      "A rule has five advantages over a model in a deterministic step and no matching disadvantage. The only reason to reach for a model is ambiguity a rule cannot express.",
    body: [
      {
        paragraphs: [
          "A workflow arrives as a diagram with six boxes, and four of them contain a model. It is presented as an AI automation, it is budgeted as one, and it will be operated as one — with the per-call cost, the latency variance, the evaluation burden and the drift exposure that implies.",
          "Then somebody asks what judgement the model is exercising in box two, and there is a pause, because there is not any. Box two applies a rule. It was always a rule. It was simply never written down, and a model was the fastest way to avoid writing it down.",
        ],
      },
      {
        heading: "Type the stages",
        paragraphs: [
          "Give every stage in a flow one of five types. A source produces data. A judgement makes a call that a rule cannot express. A branch chooses a path on a condition. An effect changes something. A destination is where the result lands.",
          "The moment a flow is typed this way its shape becomes readable from across the room. Three judgements in a row is a design that has not been decomposed — nobody makes three unrelated ambiguous decisions in sequence, so at least two of those stages are branches wearing a costume. A flow with no branch at all is a script, and calling it an agent does not change that.",
          "This costs an afternoon and it routinely removes half the model calls from a proposed design.",
        ],
      },
      {
        heading: "What a rule buys you",
        paragraphs: [
          "It is cheaper per execution, by orders of magnitude. It is faster, with no tail latency. It is deterministic, so the same input produces the same output today and in eighteen months. It is unit-testable in the ordinary way, by ordinary engineers, with no golden set required. And it does not change behaviour when a provider updates a model version without telling you.",
          "Five advantages. The matching disadvantage would be an inability to handle ambiguity, and in a stage that has no ambiguity that is not a disadvantage at all.",
        ],
      },
      {
        heading: "Where the judgement actually is",
        paragraphs: [
          "In lead qualification it is the scoring, and only if the rubric genuinely contains subjective criteria. Everything else — normalisation, deduplication, routing by territory and load, drafting from a template — is deterministic.",
          "In document processing it is the extraction, because layouts vary unboundedly. The three-way match against purchase orders afterwards is arithmetic.",
          "In support triage it is the classification of intent from a thread. Whether the retrieved material is sufficient to answer is a threshold. What to do when it is not is a rule.",
          "In each case the honest design has judgement in one or two stages and rules everywhere else, and it is both cheaper and more reliable than the version with a model in every box.",
        ],
      },
      {
        heading: "The uncomfortable version",
        paragraphs: [
          "Sometimes typing the stages reveals that there is no judgement anywhere, and the whole flow is a deterministic process that was never documented. At that point the correct recommendation is a piece of ordinary software, and the AI budget is not needed.",
          "We give that recommendation regularly. It is a smaller invoice and it is the right answer, and a firm that has never delivered it is not looking hard enough at the second box.",
        ],
      },
    ],
    related: [
      "agents-need-tools-not-prompts",
      "why-ai-projects-fail-before-the-model",
    ],
  },

  {
    slug: "the-compounding-case-for-a-layer",
    title: "The compounding case for a layer",
    topic: "Strategy",
    services: ["llm-os", "ai-consulting"],
    published: "TODO",
    readingMinutes: 8,
    standfirst:
      "The argument for building an intelligence layer instead of AI features is not architectural elegance. It is that the tenth use case should be nearly free, and with point solutions it never is.",
    takeaways: [
      "With point solutions, the fifth AI feature costs roughly what the first did. That flatness is the diagnostic.",
      "A layer front-loads the cost of knowledge, permissions, tools, routing and evaluation so the marginal feature does not repeat it.",
      "If you can only name one thing you want AI to do, you do not need a layer, and anyone telling you otherwise is selling.",
      "Migration is incremental: build the spine alongside, move one existing feature onto it, then the rest.",
    ],
    pullquote:
      "If your fifth AI feature costs what your first one did, you do not have an AI strategy. You have five AI projects.",
    body: [
      {
        paragraphs: [
          "Most organisations arrive at AI the same way and in the same order. A chatbot on the website. A summariser in the support tool. A copilot bolted onto one internal system. Each was justified on its own, each was built by whoever was closest to the problem, and each works.",
          "None of them share anything. Three separate ingestions of overlapping documents. Three permission models, implemented by three people with three interpretations. Three sets of prompts, three provider integrations, and — in the common case — no evaluation on any of them.",
          "The organisation now has AI. What it does not have is a position from which the fourth thing is easier than the first three were.",
        ],
      },
      {
        heading: "The diagnostic question",
        paragraphs: [
          "Ask what the next AI feature will cost, and compare it honestly to what the first one cost. If the two numbers are similar, nothing is accumulating.",
          "That flatness is not a sign of bad engineering. Each of those features was built competently and quickly, precisely because it did not stop to build shared infrastructure. The cost is not visible in any individual project; it is visible only in the slope, and slopes are hard to see from inside a quarter.",
        ],
      },
      {
        heading: "What a layer front-loads",
        paragraphs: [
          "Knowledge is ingested once, with connectors, incremental sync, freshness tracking and per-type chunking, and it then serves everything downstream. The second feature does not rebuild the corpus.",
          "Permissions are resolved in one place, as a boundary before retrieval, and audited in one place. This is a compliance argument as much as an engineering one: three divergent permission implementations is a finding waiting to be written.",
          "Tools are registered once, with schemas, permission requirements and side-effect classification. Rate limiting and dry-run modes are implemented against the registry rather than per tool, which means they get implemented at all.",
          "Model access is routed rather than imported, so a provider change is configuration. Evaluation, tracing and cost attribution exist by default rather than being a per-feature decision that always loses to the deadline.",
        ],
      },
      {
        heading: "The honest counter-argument",
        paragraphs: [
          "All of that is front-loaded cost, and the first use case carries most of it. If the second use case never arrives, the layer was over-engineering and the point-solution route was correct.",
          "So the question is not which approach is better in the abstract. It is whether you can name three things. Not aspirationally — three specific processes, with owners, whose data you believe exists. If you can name one, build one, and we will tell you that. The compounding argument is the whole argument, and with a single use case there is nothing to compound.",
        ],
      },
      {
        heading: "You do not have to start over",
        paragraphs: [
          "The most common fear about this is that it means throwing away the features that already work. It does not, and a proposal that says otherwise on day one is worth being suspicious of.",
          "The pattern that works is incremental. Build the spine — ingestion, retrieval, permissions, the tool registry — alongside what exists. Migrate one existing feature onto it, which is what proves the seams are real rather than theoretical. Then move the others as they need work anyway.",
          "The migrated feature usually gets better in the process, because it inherits the evaluation and the tracing it never had.",
        ],
      },
      {
        heading: "What it feels like when it is working",
        paragraphs: [
          "The signal is that somebody proposes an AI feature in a meeting and the engineering answer is a fortnight rather than a quarter, because the knowledge is already indexed, the permissions already resolve, the tools are already registered and the evaluation harness already exists.",
          "That is the whole return. It does not show up in the first project and it is not visible in any single invoice. It shows up in the slope.",
        ],
      },
    ],
    related: [
      "why-ai-projects-fail-before-the-model",
      "retrieval-is-an-architecture-problem",
    ],
  },
);

/**
 * Third editorial pass — the two stages the section never covered.
 *
 * The note on TOPIC_ACCENT used to end by pointing out that nothing mapped to
 * growth or continuous: there was no piece about acquisition and none about
 * operating a system after launch. That was recorded as a content gap rather
 * than a palette decision, and this block closes it — two pieces on each.
 *
 * The other two are the arguments the rest of the site keeps gesturing at
 * without making. `/process` promises a handover packet; `the-handover-is-the-
 * deliverable` says what is in one and how to test it. Every page here says
 * some assessments should end in a no; `buy-build-or-wait` is the piece that
 * says what a no looks like when it is written down properly.
 */
INSIGHTS.push(
  {
    slug: "nobody-owns-it-on-day-ninety",
    title: "Nobody owns it on day ninety",
    topic: "Operations",
    services: ["continuous-development", "maintenance", "ai-optimization"],
    published: "TODO",
    readingMinutes: 7,
    standfirst:
      "The system works at launch. It works at day thirty. Somewhere around day ninety it starts being wrong in ways nobody is watching for, and the reason is usually the org chart rather than the code.",
    takeaways: [
      "An AI system degrades without a defect. No test fails, no alert fires, and the first person to notice is usually a customer.",
      "Ownership means a named person, a budget line and a scheduled evaluation run. A team name on a slide is not ownership.",
      "The operating cost belongs in the first proposal. A system nobody funds after launch was a prototype with a launch party.",
      "Ask who runs the evaluation suite in month six. If the answer takes more than a sentence, the answer is nobody.",
    ],
    pullquote:
      "A system that degrades without an error is the hardest kind to fix, because nothing ever told you to start.",
    body: [
      {
        paragraphs: [
          "Conventional software fails loudly. A dependency breaks, a migration fails, an exception reaches a dashboard and somebody is paged. The failure announces itself, which is why the discipline around it is mature: on-call rotations, error budgets, runbooks, post-mortems.",
          "A system with a model in it does not have the courtesy to break. It carries on answering. The answers simply get worse, gradually, in a subset of cases nobody happens to be looking at — and every piece of instrumentation the team already owns reports that the service is healthy, because by every measure those tools understand, it is.",
        ],
      },
      {
        heading: "Degradation without a defect",
        paragraphs: [
          "There are at least four ways for behaviour to move while the code stands still. The provider updates the model behind a version you did not pin. The distribution of incoming cases shifts, because the business changed something upstream and nobody thought to mention it. The index goes stale against a corpus that is still being amended. Or a document format changes and extraction starts silently returning the wrong field.",
          "None of these produce a stack trace. All of them produce a system that is quietly less correct than the one that was signed off, and the gap widens for as long as nobody measures it.",
          "This is the entire argument for an evaluation harness that runs on a schedule rather than at the end of a project. It is not a quality gate for the build. It is the smoke detector for the years afterwards.",
        ],
      },
      {
        heading: "The org chart is the failure mode",
        paragraphs: [
          "Most of the time the technical answer is understood and the organisational one is not. The build had a project team. The project ended. The team dispersed to the next thing, and the system now belongs to a shared inbox.",
          "Ask a specific question of any organisation running an AI system in production: who receives the alert when accuracy on the held-out set drops four points? Not which team — which person. In our experience, the length of the pause before the answer predicts more about the system's future than anything in its architecture.",
          "The failure is not negligence. It is that nobody was ever asked to accept the job, so nobody declined it either.",
        ],
      },
      {
        heading: "What ownership actually consists of",
        paragraphs: [
          "A named individual who has agreed, out loud, to be the person. Not a group alias, because a group alias is a place messages go to be nobody's problem.",
          "A funded line for the operating cost — inference, evaluation runs, re-indexing, and the hours to act on what they surface. If that line does not exist, the system is being run on goodwill, and goodwill has a shorter half-life than an embedding model.",
          "A scheduled evaluation run against a held-out set, with a trend line somebody actually reads, and a threshold that means something happens rather than being noted.",
          "A route back to whoever built it, for the case where the answer is a change rather than an adjustment. That route needs to survive the original team moving on, which means it is written down rather than remembered.",
        ],
      },
      {
        heading: "The budget conversation nobody wants to have first",
        paragraphs: [
          "Operating cost is easiest to agree before anything is built and nearly impossible to agree afterwards, because afterwards it reads as a request for more money for something that was supposed to be finished.",
          "So it belongs in the first proposal, itemised, next to the build. Not as a maintenance retainer with a vague description, but as the specific things that have to keep happening: this many evaluation runs, this re-indexing cadence, this much capacity to act on a regression.",
          "A supplier who does not raise it is either not planning to be there or has not thought about it. Neither is a reason to feel reassured about the quote being lower.",
        ],
      },
      {
        heading: "The test to run before launch",
        paragraphs: [
          "Take the evaluation suite and deliberately degrade something — swap in an older index, or point a step at a weaker model. Then see how long it takes the organisation to notice through its own instrumentation, without anyone being told.",
          "If the answer is that nothing would have surfaced it, the system is not ready to be launched, regardless of how well it performs on the day. What you have measured is not the model. It is whether anyone is watching.",
        ],
      },
    ],
    prerequisite: "the-eval-is-the-product",
    related: ["the-eval-is-the-product", "what-an-evaluation-suite-contains"],
  },

  {
    slug: "what-to-log-when-a-model-decides",
    title: "What to log when a model decides",
    topic: "Operations",
    services: ["hosting", "continuous-development", "llm-os"],
    published: "TODO",
    readingMinutes: 8,
    standfirst:
      "Ordinary application logging tells you that a request succeeded. Once a model is involved that is almost nothing, because the question you will actually be asked is why this answer, for this person, on that date.",
    takeaways: [
      "Logging the prompt and the response is simultaneously not enough to reconstruct a decision and more than you are usually allowed to keep.",
      "Record the inputs by identifier and version — model, template, retrieved documents, effective dates, permission set — rather than by copying their text.",
      "Debugging and audit are different systems with different retention, different access and different lifetimes. Merging them fails both.",
      "Never log credentials, personal data or the contents of a form by default. A trace that leaks is worse than the bug it was capturing.",
    ],
    pullquote:
      "The question an auditor asks is never whether it worked. It is why this answer, for this person, on that date.",
    body: [
      {
        paragraphs: [
          "The instinct on a first AI system is to log the prompt and the completion, because those are the two visible artefacts and both are strings. It feels thorough. It is the worst of both available options.",
          "It is not enough to reconstruct anything, because the prompt is an output rather than an input — it was assembled from a template, a set of retrieved passages, a user identity and whatever state the conversation carried. And it is frequently more than you are permitted to retain, because those retrieved passages may contain exactly the material your retention policy is about.",
        ],
      },
      {
        heading: "Success is not the interesting event",
        paragraphs: [
          "Conventional observability is built around failure. A request either completed or it did not, and the log exists to explain the ones that did not.",
          "In a system where a model decides something, the requests that completed are the interesting ones. The extraction returned a value; you need to be able to say where it came from. The assistant answered; you need to be able to show which clause it answered from and whether that clause was in effect. The agent took an action; you need to know which permission set allowed it.",
          "None of that is failure handling. It is the ordinary path, and it has to be recorded on the ordinary path or it is not recorded at all.",
        ],
      },
      {
        heading: "Reconstruct, do not replay",
        paragraphs: [
          "The goal is not to keep a copy of everything that happened. It is to keep enough that the state can be rebuilt on demand from things you were already storing anyway.",
          "That means identifiers and versions: which model and which exact version, which prompt template at which revision, which documents were retrieved with their identifiers and effective dates, which tools were called with which arguments, which permission set the request resolved to, and which policy version was in force.",
          "Stored that way, a decision from eight months ago can be explained without your log store having become a shadow copy of the corpus — and without the retention question becoming unanswerable because the answer is in a hundred million rows of free text.",
          "It also survives a re-index. Text copied into a log is a snapshot of something that has since changed; a document identifier plus a version is a pointer to a thing you can still look at.",
        ],
      },
      {
        heading: "Two stores, not one",
        paragraphs: [
          "Debugging wants high-detail traces, kept for days, readable by engineers, and thrown away quickly because volume is the enemy.",
          "Audit wants a narrow, structured record, kept for years, access-controlled, immutable, and specifically designed to be shown to somebody outside the team.",
          "These are different requirements in every dimension, and a single store tuned for one is wrong for the other. The common failure is an audit trail that lives in the debugging system, where it is deleted by a retention policy written for a different purpose — usually discovered at the moment it is first needed.",
        ],
      },
      {
        heading: "What must never be written down",
        paragraphs: [
          "Credentials and tokens, obviously and without exception, including inside captured request bodies where they are easy to miss.",
          "Personal data beyond what the audit record genuinely requires. The temptation is to log the whole object because it is easier than choosing fields; the consequence is that a debugging trace becomes a regulated data store nobody classified as one.",
          "The contents of forms and enquiries. Somebody writing a paragraph about their business into a contact form has not consented to it sitting in a log aggregator, and the operational value of having it there is close to zero.",
          "The rule that holds up: if a log line would be embarrassing in a breach notification, it should not be written. Log the reference, not the material.",
        ],
      },
      {
        heading: "The drill",
        paragraphs: [
          "Pick a real request from three months ago and explain it end to end using only what was retained. Which model, which template, which sources, which permissions, which policy version, what the alternatives were and why this one was returned.",
          "If that takes more than an afternoon, it will not be possible at all under the conditions where it is genuinely required — a complaint, an incident, a regulator. Running the drill while nothing is wrong is the cheapest version of that discovery.",
        ],
      },
    ],
    related: [
      "the-permission-boundary-is-the-architecture",
      "nobody-owns-it-on-day-ninety",
    ],
  },

  {
    slug: "buy-build-or-wait",
    title: "Buy, build, or wait",
    topic: "Strategy",
    services: ["ai-consulting"],
    published: "TODO",
    readingMinutes: 6,
    standfirst:
      "Every vendor conversation offers two doors. The third one — do nothing yet, and fix the pipeline instead — is correct often enough that its absence tells you something about who you are talking to.",
    takeaways: [
      "Waiting is a decision with a cost, and it should be written down like the other two rather than treated as the absence of one.",
      "Wait when the data does not yet record the thing you want to predict. No model recovers a signal that was never captured.",
      "Do not wait for the technology to settle. That has no exit condition, which makes it a refusal rather than a plan.",
      "A wait without a trigger, a date and an owner is a way of not deciding with a calendar attached.",
    ],
    pullquote:
      "Wait is only a strategy if it has a trigger. Otherwise it is a way of not deciding, with a calendar attached.",
    body: [
      {
        paragraphs: [
          "The framing arrives pre-installed. Do we buy something off the shelf, or do we build it ourselves? Both options are offered by people who are paid if one of them is chosen, which is worth holding in mind while the comparison table is being drawn up.",
          "There is a third option, and for a meaningful share of the AI work we are asked about it is the right one: not yet. Fix the thing underneath, and revisit in two quarters with a clearer question.",
        ],
      },
      {
        heading: "Why waiting is invisible",
        paragraphs: [
          "Nobody's incentives point at it. A vendor does not propose it. An internal team that proposes it is proposing to have less budget and a smaller remit. A consultancy that proposes it is proposing to invoice less.",
          "It also has no artefact. Buy produces a contract, build produces a roadmap, and wait produces a paragraph in a document that nobody revisits — which is exactly why it fails when it is chosen. The problem is not that waiting is wrong. It is that it is almost never written down properly, so it decays into drift.",
        ],
      },
      {
        heading: "The conditions that justify it",
        paragraphs: [
          "The data does not record the outcome you want to predict. This is the most common one and the most often misdiagnosed as a data-quality problem. A closed ticket that does not record why it was resolved cannot teach a system to resolve tickets, no matter how clean the rest of the row is.",
          "The process is about to change. Automating a workflow three months before it is redesigned means paying twice and getting a system that encodes the old shape.",
          "There is no one to own it afterwards. If you cannot name the person who runs it in month six, waiting until you can is cheaper than launching and discovering it.",
          "The volume does not justify the surface. Some processes are genuinely better served by three people and a checklist, and saying so is not defeatism.",
        ],
      },
      {
        heading: "The conditions that do not",
        paragraphs: [
          "Waiting for the technology to settle. It will not, on any timescale that helps you, and the phrase has no test attached — there is no observation that would end the wait, which is what distinguishes a plan from a reluctance.",
          "Waiting for the next model generation. The systems that have gone wrong around us mostly did not go wrong because the model was insufficient. They went wrong at the seams: retrieval, permissions, ownership, evaluation. A better model does not repair any of those, and in several cases makes a bad seam harder to notice.",
          "Waiting for a competitor to do it first. That converts a decision you control into one you do not, and you will still have the same data problem when you start.",
        ],
      },
      {
        heading: "How to write a wait down",
        paragraphs: [
          "Four things, and if any of them is missing it is not a wait. The specific condition that has to become true. The observation that will tell you it has. A date on which somebody checks. And a named person who does the checking.",
          "Written that way it becomes a piece of work — usually a pipeline change, an instrumentation change, or a process decision — with a review attached. Written any other way it becomes the reason someone asks the same question again in eighteen months with nothing having moved.",
        ],
      },
      {
        heading: "What happens in the meantime",
        paragraphs: [
          "The waiting period is rarely idle if it is honest. Instrumenting the process so it starts recording the outcome. Building the held-out set from history while somebody still remembers how the historical cases were decided. Fixing the identity model so permissions will resolve when they are needed.",
          "All of that is work that has to be done regardless of which door is eventually chosen, which is the practical argument for doing it first: it is the only part of the decision that is not wasted whichever way it goes.",
        ],
      },
    ],
    related: [
      "why-ai-projects-fail-before-the-model",
      "the-compounding-case-for-a-layer",
    ],
  },

  {
    slug: "the-handover-is-the-deliverable",
    title: "The handover is the deliverable",
    topic: "Software",
    services: ["software-development", "continuous-development"],
    published: "TODO",
    readingMinutes: 7,
    standfirst:
      "A working system that cannot be operated, changed or reasoned about without the people who built it is not finished. It is a dependency with a demo attached.",
    takeaways: [
      "It works and your team can run it are different completion criteria, and only one of them is worth paying for.",
      "A handover packet has contents: the runbook, the decisions with their rejected alternatives, the evaluation harness, and access that does not route through the supplier.",
      "Rejected alternatives matter more than chosen ones. Without them the next team re-litigates every decision from zero.",
      "Test it by leaving. If nothing needs us for a fortnight, the handover was real.",
    ],
    pullquote:
      "Write down what you rejected. Otherwise the next team spends a quarter rediscovering why.",
    body: [
      {
        paragraphs: [
          "There is a version of project completion where the system passes its acceptance tests, the invoice is issued, and every question about the system for the next two years arrives as a message to whoever built it. Everyone involved describes that project as a success, and by the terms it was written under, it was.",
          "It is also the mechanism by which an organisation ends up unable to change its own software. Not through any single decision — through a series of handovers that were never actually handovers.",
        ],
      },
      {
        heading: "Two definitions of done",
        paragraphs: [
          "The first is that the system does what was specified. It is testable, it is what acceptance criteria are for, and it is the one most contracts encode.",
          "The second is that the receiving organisation can operate it, diagnose it, extend it and — if it comes to it — replace the people who built it. That one is harder to write into a contract, which is precisely why it tends not to be, and why it is the one that decides whether the money was well spent.",
          "The gap between the two is not laziness. Handover work is invisible on a demo, produces nothing anyone can look at in a steering meeting, and is always the first thing compressed when a date moves.",
        ],
      },
      {
        heading: "What is in the packet",
        paragraphs: [
          "A runbook that covers the ordinary operations rather than the heroic ones: deploying, rolling back, rotating credentials, re-indexing, restoring from backup, and what to do when the provider has an incident. Written to be followed by a competent person who was not there.",
          "The evaluation harness, with its held-out set, its scoring, its schedule and its thresholds — plus the instructions for adding a case, because a suite nobody extends stops representing the system within a year.",
          "The architecture decisions, each one stating what was chosen, what it costs, and what was rejected.",
          "A map of the seams: every external system touched, what happens when each is unavailable, and which failures are safe to retry against.",
        ],
      },
      {
        heading: "Decisions, including the ones not taken",
        paragraphs: [
          "This is the part that gets dropped, and it is the part with the longest half-life. A record that says we chose Postgres is nearly worthless. A record that says we chose Postgres over a vector-native store because the corpus is small enough that hybrid search on one system beat operating two, and here is the size at which that stops being true, is worth more than the code it explains.",
          "Without it, the next team — which may be the same team in three years, having genuinely forgotten — treats every settled question as open. Some of those questions were settled for reasons that are still valid, and re-opening them costs a quarter to arrive back where the project already was.",
          "It also protects the decision from being reversed for the wrong reason. A documented trade-off with its condition attached can be revisited deliberately when the condition changes, which is the only kind of revisiting worth doing.",
        ],
      },
      {
        heading: "Access is part of the deliverable",
        paragraphs: [
          "Cloud accounts, provider consoles, DNS, repositories, secret stores, monitoring, the domain registrar. Owned by the client, with the supplier holding delegated access that can be revoked without anything breaking.",
          "The reverse arrangement is common and it is not always malicious — often it is just how the first month went, and nobody revisited it. It has the same effect either way: the cost of changing supplier includes rebuilding the parts of the estate nobody can get into.",
        ],
      },
      {
        heading: "The only test that counts",
        paragraphs: [
          "Stop answering. Agree a fortnight where the build team is unavailable except for a genuine production incident, while the system is under real load, and see what the receiving team hits.",
          "Whatever they escalate is the actual gap in the handover, and it is nearly always something nobody would have predicted — one undocumented manual step, one credential that expires, one dashboard only one person knew about. Finding those while the original team is still under contract is the entire point of running it early.",
        ],
      },
    ],
    related: ["nobody-owns-it-on-day-ninety", "the-eval-is-the-product"],
  },

  {
    slug: "ai-content-will-not-rank-for-you",
    title: "AI content will not rank for you",
    topic: "Growth",
    services: ["seo", "digital-marketing"],
    published: "TODO",
    readingMinutes: 6,
    standfirst:
      "Producing a hundred articles a month became trivial, which is exactly why it stopped working. When production cost falls to nothing, volume stops being evidence of anything and everything else has to carry the weight.",
    takeaways: [
      "Page count was only ever a proxy for effort. Once anyone can produce a thousand pages, it proves nothing about any of them.",
      "What survives is what a model cannot generate for you: your own data, your own decisions, and positions you are willing to be wrong about in public.",
      "Publishing at volume against a thin subject creates an index of pages competing with each other for the same intent.",
      "Use generation for the parts that were always mechanical, and spend what it saves on the parts that never were.",
    ],
    pullquote:
      "Scale was a moat while production was expensive. It is a liability now that it is free.",
    body: [
      {
        paragraphs: [
          "The content strategy that worked for a decade had a simple engine underneath it. Producing a well-researched article was expensive, so the number of them was a reasonable signal that somebody had invested in the subject. Ranking systems used that signal because it was, on average, informative.",
          "The cost went to approximately zero. The signal went with it. Everything downstream of that assumption — publish more, cover every long-tail variation, get to a thousand pages — is now advice about a mechanism that no longer operates the way it did when the advice was formed.",
        ],
      },
      {
        heading: "The economics changed under the tactic",
        paragraphs: [
          "This is worth stating carefully, because it is easy to hear as a claim about detection. The argument here is not that generated text is identified and penalised. It is simpler and more durable than that: an attribute that everyone can now have at no cost cannot distinguish anyone.",
          "Whatever ends up being rewarded, it will not be the thing that is free to produce in unlimited quantity. That holds regardless of what any specific ranking system does next, which is why it is a better thing to plan against than any particular tactic.",
        ],
      },
      {
        heading: "What a model cannot produce for you",
        paragraphs: [
          "Your own data. Not industry statistics — what you observe, from work you have actually done, that nobody outside your organisation is in a position to write. This is the most defensible material there is, and the reason most companies do not publish it is that gathering it is work rather than that it is secret.",
          "Your decisions, with their costs. A page explaining what you chose, what you gave up, and the conditions under which you would choose differently cannot be synthesised from public text, because the trade-off happened inside your engagement.",
          "Positions you are prepared to defend. A model will produce the balanced version of any argument, because that is the centre of what it was trained on. Taking a side that costs you something is not a stylistic choice; it is information about you, and it is not available any other way.",
        ],
      },
      {
        heading: "The self-competition problem",
        paragraphs: [
          "A more immediate and less philosophical problem with publishing at volume: past a certain point the pages start competing with each other. Twelve near-identical treatments of one subject do not give you twelve chances at an intent. They split the signal, and none of them accumulates enough to matter.",
          "It is also a maintenance liability. Every page is a thing that can go out of date, contradict a newer page, or state something the company no longer believes. Small, accurate and current beats large and drifting — and large and drifting is the default state of anything published faster than it can be reviewed.",
        ],
      },
      {
        heading: "Where generation genuinely helps",
        paragraphs: [
          "The mechanical parts, which were always mechanical. First-draft translations for review by someone fluent. Structured summaries of material you wrote. Draft alt text for a human to correct. Metadata, variants, and the repetitive transformations that used to consume the hours that should have gone into the argument.",
          "That is a real gain and worth taking. It is a gain in production cost on the parts that were never the point — which is only worth anything if the saved time is spent on the parts that are.",
        ],
      },
      {
        heading: "The honest measure",
        paragraphs: [
          "Stop counting pages published. Count the pieces a person outside the company could not have written, and be strict about it.",
          "For most organisations that number is small and the honest response is to raise it slowly rather than to compensate with volume. A dozen pages of genuine substance is a position. Nine hundred pages of competent summary is an operating cost.",
        ],
      },
    ],
    related: [
      "demand-is-a-data-problem",
      "why-ai-projects-fail-before-the-model",
    ],
  },

  {
    slug: "demand-is-a-data-problem",
    title: "Demand is a data problem",
    topic: "Growth",
    services: ["growth-systems", "conversion-optimization", "seo"],
    published: "TODO",
    readingMinutes: 7,
    standfirst:
      "Acquisition usually runs on a separate stack from everything else the company knows, which is how it manages to report a good month while the systems downstream of it report the opposite.",
    takeaways: [
      "Marketing systems routinely hold a different definition of a customer than the systems that deliver the work.",
      "A lead score built on data the delivery side never sees will optimise for volume that cannot be served.",
      "Close the feedback loop before increasing spend. What happened after the conversion is what makes the number mean anything.",
      "When two dashboards disagree, the problem is not the dashboards.",
    ],
    pullquote:
      "A conversion nobody downstream can service is a cost that arrived looking like a result.",
    body: [
      {
        paragraphs: [
          "In most organisations of any size, the acquisition stack and the delivery stack were bought at different times, by different people, to answer different questions. They are connected by an export, a nightly job, or a person with a spreadsheet.",
          "This is not usually presented as a data architecture problem. It is presented as a disagreement between two teams about whether the quarter went well — which it is, in the same way that a disagreement about the time is a disagreement about clocks.",
        ],
      },
      {
        heading: "Two definitions of a customer",
        paragraphs: [
          "Ask both sides what counts as a customer and you will often get two answers that are each internally consistent. One counts a converted signup. The other counts an account that got through onboarding and is still active. Both are defensible, and every downstream number inherits whichever one it was built on.",
          "The reconciliation is usually done by hand, once a quarter, by whoever is least able to refuse. That is the tell: a manual reconciliation is a schema disagreement with a person standing in for the missing join.",
        ],
      },
      {
        heading: "Optimising a number nobody validated",
        paragraphs: [
          "Now add a model. Lead scoring, channel attribution, budget allocation, a next-best-action engine — all of them trained or tuned against whichever definition the marketing stack holds, because that is the data that was reachable.",
          "The system will optimise the number it is given, faithfully and at scale. If that number counts conversions that delivery cannot service, the result is more of them: a genuine improvement in the metric, and a worse quarter for the company. Nothing in the model is broken. It was pointed at a target that was never checked against reality.",
          "This is the acquisition-side version of the failure the rest of this section describes elsewhere. The data recorded something adjacent to what mattered, and the system learned the adjacent thing perfectly.",
        ],
      },
      {
        heading: "Closing the loop",
        paragraphs: [
          "The fix is unglamorous and it is nearly always the highest-value thing available: make the outcome visible to the system that generated the lead. Not the conversion — what happened afterwards. Did it onboard, did it stay, was it profitable to serve, did it churn in ninety days.",
          "That single join changes what every model above it can be trained on, and it usually changes the ranking of channels immediately, because the channels that convert cheaply and the channels that produce accounts worth having are frequently not the same channels.",
          "It also gives the disagreement between the two dashboards somewhere to be resolved other than a meeting.",
        ],
      },
      {
        heading: "What this has to do with the intelligence layer",
        paragraphs: [
          "This is the argument for a shared spine, arriving from the direction nobody expects. Growth work is usually the last thing anyone imagines connecting to an internal knowledge and data layer, and it is often the place where the disconnection is costing the most measurable money.",
          "A layer that resolves identity once, holds one definition of an account, and makes outcomes queryable by whatever needs them is not an AI feature. It is the precondition for the acquisition side being able to learn anything at all.",
        ],
      },
      {
        heading: "Where to start",
        paragraphs: [
          "Before any new spend, any new tool, or any model: write down both definitions of a customer, side by side, and get the two teams to agree which one every shared number will use. Then find out how a delivery outcome would reach the acquisition system today, and how long that takes.",
          "If the honest answer is a quarterly spreadsheet, that is the project. It is less interesting than the one that was proposed and it is worth more than all of them.",
        ],
      },
    ],
    related: [
      "ai-content-will-not-rank-for-you",
      "the-compounding-case-for-a-layer",
    ],
  },
);

export const INSIGHT_BY_SLUG = new Map(INSIGHTS.map((a) => [a.slug, a]));

/**
 * The reverse of Article.services, built once at module load.
 *
 * A service page asking "which articles mention me" would otherwise scan all
 * seventeen on every render, and there are twenty-four service pages. Building
 * the index once is not a measurable saving at this size — it is here because
 * the alternative invites the same filter to be written slightly differently in
 * each of the three places that will eventually want it.
 */
const BY_SERVICE = new Map<string, Article[]>();
for (const article of INSIGHTS) {
  for (const slug of article.services ?? []) {
    const list = BY_SERVICE.get(slug);
    if (list) list.push(article);
    else BY_SERVICE.set(slug, [article]);
  }
}

/** The long-form writing behind one service. Empty where none exists yet. */
export function articlesForService(slug: string): Article[] {
  return BY_SERVICE.get(slug) ?? [];
}

/* ===========================================================================
   AI KNOWLEDGE CENTRE — /ai
   =========================================================================== */

export type Guide = {
  slug: string;
  title: string;
  kind: "Guide" | "Use case" | "Reference";
  summary: string;
  sections: string[];
};

export const GUIDES: Guide[] = [
  {
    slug: "llm-os-architecture",
    title: "What an LLM OS actually contains",
    kind: "Guide",
    summary:
      "The nine layers of an organisational intelligence layer, what each one is responsible for, and the order to build them in.",
    sections: [
      "Why a layer rather than a feature",
      "Knowledge ingestion and retrieval",
      "Memory and scoping",
      "Model routing and fallback",
      "The tool registry",
      "Agents and orchestration",
      "Permissions as a cross-cutting concern",
      "Build order and dependencies",
    ],
  },
  {
    slug: "ai-readiness-assessment",
    title: "How to assess AI readiness honestly",
    kind: "Guide",
    summary:
      "A seven-stage framework covering business, data, process, models, systems, automation and what compounds afterwards.",
    sections: [
      "Starting from process, not technology",
      "The data audit that ends projects",
      "Mapping where output arrives",
      "Matching use cases to real capability",
      "Integration surface and true cost",
      "Choosing an autonomy level",
      "Sequencing for compounding",
    ],
  },
  {
    slug: "building-evaluation-harnesses",
    title: "Building an evaluation harness that survives production",
    kind: "Guide",
    summary:
      "Constructing held-out sets from real cases, choosing metrics that reflect business risk, and running the whole thing on a schedule.",
    sections: [
      "What to measure and who decides",
      "Building a held-out set from history",
      "Groundedness and refusal correctness",
      "Regression alerting and trend lines",
      "Feeding corrections back in",
    ],
  },
  {
    slug: "agent-permission-models",
    title: "Permission models for tool-using agents",
    kind: "Guide",
    summary:
      "Sorting actions by reversibility, gating the irreversible ones, and keeping an audit trail that answers what happened.",
    sections: [
      "The reversibility axis",
      "Tool registries and typed definitions",
      "Approval gates and human checkpoints",
      "Spend caps and rate limits",
      "Traces that survive an audit",
    ],
  },
  {
    slug: "retrieval-tuning",
    title: "Tuning retrieval: chunking, indexes and freshness",
    kind: "Guide",
    summary:
      "The upstream decisions that determine whether a grounded system can answer at all.",
    sections: [
      "Chunking per document type",
      "Tables and structured content",
      "Effective dates and supersession",
      "Hybrid ranking",
      "Permission filtering at the index",
    ],
  },
  {
    slug: "ai-cost-control",
    title: "Cost control for inference workloads",
    kind: "Guide",
    summary:
      "Budgets, ceilings, degradation ladders and the caching strategies that make an AI feature affordable at scale.",
    sections: [
      "Why AI cost is an availability problem",
      "Per-feature and per-tenant budgets",
      "Designing the degradation ladder",
      "Caching what is safe to cache",
      "Migrating to cheaper models safely",
    ],
  },

  {
    slug: "operating-an-ai-system",
    title: "Operating an AI system after the build team leaves",
    kind: "Guide",
    summary:
      "The work that starts at launch: scheduled evaluation, drift detection, re-indexing, cost attribution, and who is named as owner.",
    sections: [
      "Why nothing pages you when it degrades",
      "Naming an owner, and what they accept",
      "The evaluation run as a scheduled job",
      "Re-indexing without a corpus rebuild",
      "Pinning model versions and testing upgrades",
      "Cost attribution per feature",
      "The quarterly review that is worth holding",
    ],
  },
  {
    slug: "securing-an-ai-system",
    title: "Security and governance for a system with a model in it",
    kind: "Guide",
    summary:
      "Where the permission boundary belongs, what to log and what never to, how prompt injection is actually contained, and what an auditor will ask for.",
    sections: [
      "Identity resolved before retrieval, not after",
      "Treating model output as untrusted input",
      "Containing injection at the tool boundary",
      "What the audit record has to contain",
      "What must never be written to a log",
      "Retention, residency and the data you did not classify",
      "The questions an assessor asks first",
    ],
  },
  {
    slug: "the-handover-packet",
    title: "The handover packet, itemised",
    kind: "Reference",
    summary:
      "Everything a receiving team needs in order to operate, diagnose and change a system without the people who built it — and the test that proves it worked.",
    sections: [
      "Runbook: the ordinary operations",
      "Architecture decisions, with rejected alternatives",
      "The evaluation harness and how to extend it",
      "The seam map and failure behaviour",
      "Access, ownership and revocation",
      "The fortnight test",
    ],
  },
];

export const USE_CASES: Guide[] = [
  {
    slug: "document-intelligence",
    title: "Document intelligence",
    kind: "Use case",
    summary:
      "Turning unstructured intake into structured records with per-field confidence and a review path for the ambiguous minority.",
    sections: [
      "Intake normalisation",
      "Schema-constrained extraction",
      "Confidence thresholds",
      "Review console design",
    ],
  },
  {
    slug: "internal-knowledge-assistant",
    title: "Internal knowledge assistant",
    kind: "Use case",
    summary:
      "Grounded answers over private corpora with citations, permission filtering and a designed refusal path.",
    sections: [
      "Corpus preparation",
      "Permission-aware retrieval",
      "Citation interfaces",
      "Measuring groundedness",
    ],
  },
  {
    slug: "lead-qualification-agents",
    title: "Lead qualification agents",
    kind: "Use case",
    summary:
      "Agents that enrich, score and route inbound demand against the CRM as system of record.",
    sections: [
      "Enrichment sources",
      "Scoring from behaviour",
      "CRM write scoping",
      "Handoff to humans",
    ],
  },
  {
    slug: "support-deflection",
    title: "Support deflection",
    kind: "Use case",
    summary:
      "Answering the repetitive majority correctly, and knowing precisely when to escalate.",
    sections: [
      "Corpus quality as precondition",
      "Escalation triggers",
      "Sentiment handling",
      "Measuring true deflection",
    ],
  },
  {
    slug: "operations-automation",
    title: "Operations automation",
    kind: "Use case",
    summary:
      "Multi-system operational work automated with durable workflows and explicit exception routing.",
    sections: [
      "Process mapping",
      "Durable orchestration",
      "Exception context",
      "Operational dashboards",
    ],
  },
  {
    slug: "intelligent-search",
    title: "Intelligent search",
    kind: "Use case",
    summary:
      "Search over corpora far larger than a context window, with ranking that respects recency and permission.",
    sections: [
      "Hybrid retrieval",
      "Re-ranking",
      "Faceting and filters",
      "Relevance measurement",
    ],
  },
  {
    slug: "decision-support",
    title: "Decision support",
    kind: "Use case",
    summary:
      "Systems that inform a human decision and carry their uncertainty through to the interface.",
    sections: [
      "Surfacing confidence",
      "Explanation design",
      "Override capture",
      "Learning from overrides",
    ],
  },
  {
    slug: "reporting-automation",
    title: "Reporting automation",
    kind: "Use case",
    summary:
      "Recurring reports generated from systems of record, with figures traceable to their source.",
    sections: [
      "Source-of-truth definition",
      "Narrative generation",
      "Figure traceability",
      "Scheduled distribution",
    ],
  },

  {
    slug: "contract-and-policy-review",
    title: "Contract and policy review",
    kind: "Use case",
    summary:
      "Reading long documents against a rulebook, surfacing the clauses that need a person, and citing the rule that made each one worth surfacing.",
    sections: [
      "Encoding the rulebook as testable checks",
      "Clause-level retrieval with effective dates",
      "Ranking by consequence, not by confidence",
      "The reviewer interface: source beside finding",
      "What happens when the rulebook changes",
      "Where this stops being appropriate",
    ],
  },
  {
    slug: "multilingual-operations",
    title: "Multilingual operations",
    kind: "Use case",
    summary:
      "Running the same process across languages without maintaining a separate system per market, and without publishing translations nobody fluent has read.",
    sections: [
      "One corpus, many languages, one index",
      "Retrieval across languages rather than per language",
      "Where machine translation is sufficient",
      "Where a fluent reviewer is not optional",
      "Terminology that must never be translated",
      "Evaluating quality per language, not on average",
    ],
  },
  {
    slug: "field-service-knowledge",
    title: "Field service knowledge",
    kind: "Use case",
    summary:
      "Procedural knowledge reachable from a phone on site, offline-capable, revision-aware, and designed for one free hand and poor signal.",
    sections: [
      "Designing for the worst conditions first",
      "Caching the high-frequency corpus on device",
      "Revision awareness and withdrawn procedures",
      "Answering with the step, not with prose",
      "Queueing observations until signal returns",
      "Measuring tasks completed, not answers rated",
    ],
  },
];

export type GlossaryEntry = {
  term: string;
  definition: string;
};

/**
 * The anchor id for a glossary term.
 *
 * Derived rather than stored, so a term and its URL can never drift apart —
 * and so adding an entry does not mean remembering to invent a second field.
 * Prefixed because a bare "memory" or "routing" is a plausible id for
 * something else on a page that also carries guides and use cases.
 */
export function termId(term: string): string {
  return `term-${term
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;
}

export const GLOSSARY: GlossaryEntry[] = [
  {
    term: "Agent",
    definition:
      "A bounded system that pursues a goal by calling tools, rather than only producing text. Defined in practice by which tools it can reach and which actions require human approval.",
  },
  {
    term: "Drift",
    definition:
      "Degradation in system behaviour without a code change, caused by provider model updates, shifting data distributions or stale indexes. Only continuous evaluation detects it.",
  },
  {
    term: "Embedding",
    definition:
      "A numeric representation of text used to find semantically similar passages. Changing the embedding model invalidates an existing index.",
  },
  {
    term: "Evaluation harness",
    definition:
      "A maintained set of real cases with agreed correct answers, plus the scoring and scheduling that turns it into an early-warning system.",
  },
  {
    term: "Fine-tuning",
    definition:
      "Further training of a model on task-specific examples. Usually the wrong first answer to a problem that is actually about retrieval or data quality.",
  },
  {
    term: "Grounding",
    definition:
      "Constraining an answer to retrieved source material, so claims can be cited and verified rather than trusted.",
  },
  {
    term: "Hallucination",
    definition:
      "Fluent output unsupported by any source. Mitigated by grounding and by designing a refusal path, not by instructing the model to be accurate.",
  },
  {
    term: "Human in the loop",
    definition:
      "A checkpoint where a person approves an action before it takes effect. Correctly applied to irreversible actions rather than uniformly.",
  },
  {
    term: "Idempotency",
    definition:
      "The property that repeating an operation produces the same result as performing it once. Essential for agent and integration writes, which will be retried.",
  },
  {
    term: "Inference cost",
    definition:
      "The per-call cost of running a model. Highly variable and easy to multiply accidentally, which makes it an availability concern as well as a financial one.",
  },
  {
    term: "LLM OS",
    definition:
      "An organisational intelligence layer: knowledge, data, memory, models, tools, agents, workflows, permissions and interfaces built once and shared across use cases.",
  },
  {
    term: "Memory",
    definition:
      "State persisting between sessions — conversation history, preferences, prior decisions — scoped per user, team or organisation.",
  },
  {
    term: "Model routing",
    definition:
      "Directing different tasks to different models based on requirements, with fallbacks for outage and rate limiting. Turns a provider change into a configuration edit.",
  },
  {
    term: "Prompt injection",
    definition:
      "An attack where instructions embedded in retrieved or user-supplied content are followed by the model. Mitigated architecturally through privilege separation, not by asking the model to ignore instructions.",
  },
  {
    term: "RAG",
    definition:
      "Retrieval-augmented generation. Fetching relevant source material and generating an answer constrained to it. Its quality is decided upstream by chunking, indexing and permission filtering.",
  },
  {
    term: "Re-ranking",
    definition:
      "A second scoring pass over retrieved candidates using a more precise model, materially improving relevance at modest cost.",
  },
  {
    term: "Refusal",
    definition:
      "Declining to answer when retrieved context is insufficient. A designed interface state and a measurable behaviour, not a failure.",
  },
  {
    term: "Structured output",
    definition:
      "Constraining generation to a schema so results can be validated and stored rather than parsed hopefully.",
  },
  {
    term: "Tool registry",
    definition:
      "A single place where every action a system can take is defined, typed and permissioned. Scattering definitions across features is how agents acquire ungranted authority.",
  },
  {
    term: "Vector index",
    definition:
      "The datastore holding embeddings for similarity search. Requires versioning, because re-embedding a corpus is a migration.",
  },

  /* --- Added in the second pass. Entries are declared in whatever order
     they were written and sorted below, so appending a term no longer means
     finding its alphabetical slot by hand — which is how the previous list
     would eventually have drifted out of order. --- */
  {
    term: "Attribution",
    definition:
      "Tying a reported movement in a metric back to the underlying records that caused it. A figure that cannot be attributed should be reported as unattributed rather than explained.",
  },
  {
    term: "Backpressure",
    definition:
      "The mechanism by which a system under load tells its callers to slow down instead of accepting work it cannot complete. Its absence is why AI features fail all at once rather than gradually.",
  },
  {
    term: "Chunking",
    definition:
      "Splitting documents into retrievable passages. The single most under-considered decision in retrieval: chunk too small and context is lost, too large and precision collapses, and the right size differs per document type.",
  },
  {
    term: "Circuit breaker",
    definition:
      "A guard that stops calling a failing dependency after a threshold, rather than queueing requests against something already down. Applied per tool, not per system.",
  },
  {
    term: "Context window",
    definition:
      "The amount of text a model can consider at once. Treating it as free space rather than a budget is how cost and latency escalate without anyone changing a feature.",
  },
  {
    term: "Corpus",
    definition:
      "The body of documents a system retrieves against. Its coverage and freshness set a hard ceiling on answer quality that no model choice can raise.",
  },
  {
    term: "Dry run",
    definition:
      "Executing a tool call with side effects disabled, to see what would happen. A tool registry that cannot dry-run is a registry you cannot safely test against production.",
  },
  {
    term: "Escalation path",
    definition:
      "The named condition under which an automated system must stop and hand to a person, and the queue it hands to. An agent without one has unbounded authority by omission.",
  },
  {
    term: "Freshness",
    definition:
      "How recently a source was re-indexed relative to how often it changes. Tracked per source, because a policy document and a price list have completely different tolerances.",
  },
  {
    term: "Golden set",
    definition:
      "A fixed collection of real cases with agreed correct answers, used as the reference for detecting regression. Built from actual failures rather than imagined ones.",
  },
  {
    term: "Guardrail",
    definition:
      "A constraint applied to model input or output. Useful for content and format; not a security control, because an instruction is not a boundary.",
  },
  {
    term: "Handover packet",
    definition:
      "The context an automated system assembles before passing a task to a person: what it established, what it could not, and what it already tried. The difference between an escalation and a dropped ticket.",
  },
  {
    term: "Hybrid retrieval",
    definition:
      "Combining vector similarity with keyword search. Materially better than either alone, because embeddings miss exact identifiers and keywords miss paraphrase.",
  },
  {
    term: "Observability",
    definition:
      "The ability to reconstruct why a system produced a specific output. For AI this requires retaining resolved prompts, retrieved spans, tool calls, model version and token counts — timings alone answer nothing.",
  },
  {
    term: "Orchestration",
    definition:
      "The control plane deciding what runs, in what order, with what budget, and when to abandon a run. Most production agent incidents are orchestration incidents.",
  },
  {
    term: "Permission boundary",
    definition:
      "The point at which access rules are applied. Applied before retrieval it is a boundary; applied after, it is a filter, and the material has already crossed.",
  },
  {
    term: "Provenance",
    definition:
      "The record of where a piece of information came from, retained alongside it. Without it, a correct answer and a fabricated one are indistinguishable at review time.",
  },
  {
    term: "Readiness assessment",
    definition:
      "A fixed-scope review of whether a use case is supportable by the data and processes that actually exist. Its most valuable output is often a recommendation not to build yet.",
  },
  {
    term: "Retention policy",
    definition:
      "The rules governing how long stored context, memory and traces are kept, and how completely they can be deleted. Decided before storage begins, or it becomes a migration.",
  },
  {
    term: "Routing",
    definition:
      "Selecting which model handles a given task, based on requirements rather than habit. The layer that turns a provider change from a migration into a configuration edit.",
  },
  {
    term: "Runbook",
    definition:
      "A written procedure precise enough that a new person could execute it. Automation cannot execute a process that has not been written down, which is why writing it is usually the first phase of the work.",
  },
  {
    term: "Semantic cache",
    definition:
      "Reusing a previous response for a request that is close enough in meaning, rather than identical in text. Substantial cost savings, and a correctness risk if the tolerance is set carelessly.",
  },
  {
    term: "Source of truth",
    definition:
      "The system designated as authoritative for a given entity or field. Most integration pain is two systems both believing they hold it.",
  },
  {
    term: "Span",
    definition:
      "A retrieved passage, tracked with enough positional information to cite back to its exact location in a source. Citing a document rather than a span is citing nothing a reader can check.",
  },
  {
    term: "Staging boundary",
    definition:
      "The line past which an automated system prepares an action but does not commit it. Extraction is a model problem; committing to the ledger is an authority problem, and they should not share a permission.",
  },
  {
    term: "Trace",
    definition:
      "The complete record of one request through every tier. The artefact that makes it safe to grant a system more authority over time, because it is the only way to audit what it actually did.",
  },

  {
    term: "Anti-corruption layer",
    definition:
      "A translation boundary between a legacy system's vocabulary and the one used by everything built afterwards. Without it, the old schema's assumptions spread into every new component that touches it.",
  },
  {
    term: "Audit trail",
    definition:
      "The narrow, long-lived, access-controlled record of what a system decided and on what basis. A different store from debugging traces, with different retention — merging the two usually deletes the audit trail by accident.",
  },
  {
    term: "Calibration",
    definition:
      "Whether stated confidence matches observed accuracy. A range that is described as right nine times in ten has to be wrong one time in ten; a system that is never wrong when it claims uncertainty is not calibrated, it is miscommunicating.",
  },
  {
    term: "Change data capture",
    definition:
      "Reading a source system's changes as they happen rather than re-querying it on a schedule. The usual way to build a read model beside a system you are not permitted to modify.",
  },
  {
    term: "Cutover",
    definition:
      "The moment a process moves from the old system to the new one. Risk concentrates here, which is why incremental migration behind a shared surface is preferred to a single dated switch.",
  },
  {
    term: "Effective date",
    definition:
      "The period during which a document or clause is in force. Retrieval that ignores it will answer confidently from superseded material, which is the failure mode that matters most in regulated corpora.",
  },
  {
    term: "Latency budget",
    definition:
      "The total time a response is allowed to take, allocated across retrieval, model calls and tools. Written down in advance it constrains design; discovered afterwards it becomes a rewrite.",
  },
  {
    term: "Offline-first",
    definition:
      "Designed to work without connectivity and to reconcile when it returns, rather than treating the offline case as an error state. Necessary wherever the system is used somewhere signal is not guaranteed.",
  },
  {
    term: "Pinning",
    definition:
      "Fixing the exact model version a system calls, so a provider update cannot change behaviour without a deliberate upgrade and a test run. Unpinned systems drift for reasons that never appear in their own change history.",
  },
  {
    term: "Read model",
    definition:
      "A queryable copy shaped for how it will be read, kept alongside a system of record that cannot be changed. Only as trustworthy as its recorded freshness, which is why the age belongs beside the value.",
  },
  {
    term: "Shadow mode",
    definition:
      "Running a new system in parallel with the existing process, producing outputs that are recorded and compared but never acted on. The cheapest way to find out what it does on real cases before anything depends on it.",
  },
].sort((a, b) => a.term.localeCompare(b.term));
