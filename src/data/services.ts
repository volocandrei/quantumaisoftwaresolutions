/**
 * The complete service architecture.
 *
 * One record drives: the mega menu, the services index, the capability
 * explorer, every /services/:slug page, the command palette and the footer.
 * Adding a service here makes it appear in all six.
 *
 * Copy rules followed throughout: no invented clients, metrics, partnerships or
 * certifications; no "cutting-edge", "leverage", "revolutionary"; every
 * deliverable is a thing that can actually be handed over.
 */

export type ServiceGroupId =
  "intelligence" | "software" | "experience" | "growth" | "continuous";

export type ServiceGroup = {
  id: ServiceGroupId;
  index: string;
  name: string;
  blurb: string;
};

export const SERVICE_GROUPS: ServiceGroup[] = [
  {
    id: "intelligence",
    index: "01",
    name: "AI & Intelligence",
    blurb:
      "Strategy, architecture and the systems that make a model useful inside a real company.",
  },
  {
    id: "software",
    index: "02",
    name: "Software",
    blurb:
      "Production software: the platforms, services and integrations the intelligence has to live in.",
  },
  {
    id: "experience",
    index: "03",
    name: "Experience",
    blurb:
      "Brand, interface and digital experience — how the system presents itself to the people using it.",
  },
  {
    id: "growth",
    index: "04",
    name: "Growth",
    blurb:
      "Search, demand and conversion, connected to the same data the rest of the system runs on.",
  },
  {
    id: "continuous",
    index: "05",
    name: "Continuous",
    blurb:
      "What happens after launch, which is where most AI systems quietly stop working.",
  },
];

export type Service = {
  slug: string;
  name: string;
  group: ServiceGroupId;
  /** One line for menus and cards. */
  short: string;
  /** The positioning statement at the top of the service page. */
  headline: string;
  /** The page lede. */
  summary: string;
  /** Two or three paragraphs of real argument. */
  body: string[];
  /** Concrete things that get handed over. */
  deliverables: string[];
  /** What the engagement is for. */
  outcomes: string[];
  /** Short labels for cards. */
  tags: string[];
  /** Slugs of adjacent services. */
  related: string[];
  /** Flagship pages get an interactive system diagram. */
  flagship?: "readiness" | "architecture" | "agents" | "workflow";
  /**
   * Optional colour override. Defaults to the group's colour. The four flagship
   * services carry their own so each reads as a distinct product: consulting
   * blue, LLM OS violet, agents green, automation orange.
   */
  accent?: ServiceGroupId;
};

export const SERVICES: Service[] = [
  /* ---------------------------------------------------------- INTELLIGENCE */
  {
    slug: "ai-consulting",
    name: "AI Consulting",
    group: "intelligence",
    short: "Where AI belongs in your business, and where it does not.",
    headline: "AI strategy for real businesses.",
    summary:
      "Before anything is built, someone has to answer whether it should be. We map your processes and your data against what current models can actually do, and produce a roadmap you could hand to a different vendor and still get a working system.",
    body: [
      "Most AI projects fail long before the model does. They fail at the point where a use case was chosen because it sounded impressive, not because the data existed to support it. Our first job is to separate those two categories, in writing, with reasons.",
      "The work is unglamorous and it saves the most money. We read your systems, interview the people doing the process by hand, and quantify what a model would need to see in order to be right often enough to matter. Sometimes that produces a roadmap. Sometimes it produces a recommendation to fix a data pipeline first and revisit in two quarters.",
      "You get the honest version either way. We would rather lose the build than deliver a system that quietly degrades six months after handoff.",
    ],
    deliverables: [
      "AI readiness assessment across data, process and organisation",
      "Use case inventory, scored by feasibility and value",
      "Opportunity map tied to specific processes and owners",
      "Technology and model selection, with the reasoning written down",
      "Implementation roadmap, sequenced by dependency",
      "Governance, security and data-handling framework",
      "Change management plan for the teams whose work changes",
    ],
    outcomes: [
      "A decision you can defend to a board",
      "A sequence that does not require everything at once",
      "Clear criteria for what success would look like",
    ],
    tags: ["Strategy", "Readiness", "Roadmap", "Governance"],
    related: ["llm-os", "ai-solutions", "ai-automation"],
    flagship: "readiness",
  },
  {
    slug: "llm-os",
    accent: "software",
    name: "LLM OS",
    group: "intelligence",
    short: "Your company's intelligence layer.",
    headline: "Your company's intelligence layer.",
    summary:
      "One coherent system where your knowledge, data, models, tools and agents live together — with memory, permissions and interfaces — instead of a dozen disconnected AI features that each solve a fragment of the problem.",
    body: [
      "Most organisations arrive at AI the same way: a chatbot here, a summariser there, a copilot bolted onto one tool. Each works in isolation. None of them share what they know, none of them enforce the same permissions, and nothing accumulates.",
      "LLM OS is the alternative architecture. Knowledge is ingested once and serves everything. Memory persists across sessions and across agents. Tools are registered in one place with one permission model. Workflows compose the pieces. Interfaces sit on top rather than owning their own private stack.",
      "The result is that the second use case costs a fraction of the first, and the tenth is close to free. That compounding is the entire argument for building a layer instead of a feature.",
    ],
    deliverables: [
      "Knowledge ingestion and retrieval architecture",
      "Persistent memory design, scoped per user and per team",
      "Model routing and fallback strategy across providers",
      "Tool registry with a single permission model",
      "Agent runtime and orchestration layer",
      "Workflow engine connecting agents, tools and humans",
      "Interfaces: chat, embedded, API and internal consoles",
      "Evaluation harness covering every path in the system",
    ],
    outcomes: [
      "One place where organisational knowledge lives",
      "New use cases in days rather than quarters",
      "Permissions and audit that survive a security review",
    ],
    tags: ["Architecture", "Knowledge", "Agents", "Memory"],
    related: ["ai-agents", "ai-solutions", "api-integration"],
    flagship: "architecture",
  },
  {
    slug: "ai-solutions",
    name: "AI Solutions",
    group: "intelligence",
    short: "Custom AI systems built for one company's actual problem.",
    headline: "Systems, not demos.",
    summary:
      "Custom AI built against your data, your constraints and your definition of correct — including the parts nobody demos, like what happens when the model is unsure and who sees it when it is wrong.",
    body: [
      "A demo has to work once. A system has to work on the worst input it will ever see, at the end of a quarter, when the person reviewing it is busy. Those are different engineering problems and only one of them is interesting to build.",
      "We build the second kind. That means confidence carried through to the interface instead of rounded away, review queues for the cases the system should not decide alone, and an evaluation suite that tells you the day behaviour changes.",
    ],
    deliverables: [
      "Custom AI systems designed around a specific process",
      "Document intelligence and structured extraction",
      "Intelligent search over corpora that exceed a context window",
      "Decision support systems with confidence surfaced, not hidden",
      "Internal AI tooling for named teams",
      "AI features embedded in existing products",
      "Evaluation suites your engineers own and run",
    ],
    outcomes: [
      "A system that degrades visibly rather than silently",
      "Human review concentrated where it earns its cost",
      "Measurable behaviour you can regression-test",
    ],
    tags: ["Custom", "Extraction", "Search", "Evaluation"],
    related: ["llm-os", "ai-agents", "software-development"],
  },
  {
    slug: "ai-agents",
    accent: "growth",
    name: "AI Agents",
    group: "intelligence",
    short: "Agents that use real tools against real systems.",
    headline: "Agents with hands, not just opinions.",
    summary:
      "Agents that read your CRM, draft in your templates, query your databases and know when to stop and ask a person. Scoped narrowly, permissioned properly, and evaluated before they touch anything that matters.",
    body: [
      "An agent is only as useful as the tools it can reach and only as safe as the permissions around them. The interesting engineering is not the prompt. It is the tool layer, the failure handling, and the decision about which actions are irreversible enough to require a human.",
      "We build agents with a narrow remit and a wide toolset, rather than the reverse. A qualification agent that does one job against six systems is worth more than a general assistant that can discuss anything and change nothing.",
    ],
    deliverables: [
      "Sales and lead qualification agents wired to your CRM",
      "Support agents grounded in your documentation, with refusal paths",
      "Research agents that cite what they read",
      "Operations agents for scheduled and triggered work",
      "Internal agents over private knowledge, permissioned per team",
      "Multi-agent systems with explicit handoff contracts",
      "Tool integration layer: CRM, email, documents, databases, APIs",
    ],
    outcomes: [
      "Work completed, not just drafted",
      "A clear boundary between what the agent may and may not do",
      "Traces you can audit when someone asks what happened",
    ],
    tags: ["Agents", "Tools", "CRM", "Multi-agent"],
    related: ["llm-os", "ai-automation", "api-integration"],
    flagship: "agents",
  },
  {
    slug: "ai-automation",
    accent: "experience",
    name: "AI Automation",
    group: "intelligence",
    short: "Processes that run themselves, and tell you when they cannot.",
    headline: "Automation that knows its own limits.",
    summary:
      "Business processes rebuilt so the routine cases complete without a person, the ambiguous ones route to the right desk with context attached, and every path is logged.",
    body: [
      "Automating the happy path is straightforward and rarely the point. The value is in handling the twenty percent that does not fit, without silently guessing. A process that auto-clears seventy percent and escalates thirty with good context beats one that claims a hundred and is wrong on a tenth.",
      "So we design the exception path first, then automate inward from it. That order sounds backwards and consistently produces systems people trust enough to actually leave running.",
    ],
    deliverables: [
      "Process mapping with current-state timing and volume",
      "Workflow automation across existing tools",
      "Document and intake automation with confidence thresholds",
      "CRM and lead lifecycle automation",
      "Reporting automation from source systems",
      "Exception routing with full context attached",
      "Operational dashboards showing what ran and what did not",
    ],
    outcomes: [
      "Routine volume handled without a queue",
      "Exceptions arriving with the context to resolve them",
      "A log that answers what happened and why",
    ],
    tags: ["Workflow", "Process", "Routing", "Ops"],
    related: ["ai-agents", "api-integration", "growth-systems"],
    flagship: "workflow",
  },

  /* -------------------------------------------------------------- SOFTWARE */
  {
    slug: "software-development",
    name: "Custom Software",
    group: "software",
    short: "Production systems, not prototypes handed over as products.",
    headline: "We build production software.",
    summary:
      "Internal platforms, customer-facing applications and the services underneath them — built to be operated by your team, with the tests, docs and observability that implies.",
    body: [
      "Quantum AI is not only an AI consultancy. Most intelligent systems fail for ordinary software reasons: no migrations story, no observability, no test suite, one person who understands the deployment.",
      "We build the ordinary parts properly, because they are what determines whether the interesting parts survive contact with production.",
    ],
    deliverables: [
      "Custom applications and internal platforms",
      "Backend services, data models and migrations",
      "Dashboards and operational consoles",
      "Enterprise system integration",
      "Test suites, CI and deployment pipelines",
      "Runbooks and architecture documentation",
    ],
    outcomes: [
      "Software your engineers can change without fear",
      "Deployment that does not depend on one person",
      "A codebase that reads like it expects a successor",
    ],
    tags: ["Platforms", "Services", "CI/CD", "Observability"],
    related: ["saas-development", "api-integration", "ai-solutions"],
  },
  {
    slug: "saas-development",
    name: "SaaS Development",
    group: "software",
    short: "Multi-tenant products, from first release to scale.",
    headline: "Products, with the boring parts solved.",
    summary:
      "Multi-tenancy, billing, roles, onboarding, usage metering and the admin tooling your own team needs — the infrastructure every SaaS requires and nobody wants to build twice.",
    body: [
      "The distance between an application and a product is mostly unglamorous: tenant isolation, plan limits, invoices that reconcile, an admin panel support can actually use, and a signup flow that survives edge cases.",
      "We build that layer deliberately rather than accreting it, because retrofitting tenancy into a single-tenant codebase is one of the most expensive rewrites a company can undertake.",
    ],
    deliverables: [
      "Multi-tenant architecture and data isolation",
      "Subscription billing, plans and usage metering",
      "Authentication, roles and permission models",
      "Onboarding and activation flows",
      "Internal admin and support tooling",
      "Analytics instrumentation from day one",
    ],
    outcomes: [
      "A product that can take a second customer without a rewrite",
      "Support able to resolve issues without an engineer",
      "Usage data available before you need it for pricing",
    ],
    tags: ["Multi-tenant", "Billing", "Auth", "Admin"],
    related: ["software-development", "api-integration", "ui-ux"],
  },
  {
    slug: "api-integration",
    name: "API & Systems Integration",
    group: "software",
    short: "Connecting the systems that were never meant to meet.",
    headline: "The layer between everything.",
    summary:
      "Integration work across CRMs, ERPs, warehouses, payment systems and internal services — with retries, idempotency and reconciliation, because integrations fail on ordinary Tuesdays.",
    body: [
      "Every intelligent system is downstream of an integration, and integrations are where data quality is won or lost. A model fed by a sync that silently drops records will be confidently wrong in a way nobody traces back to the pipeline.",
      "We treat integration as a first-class engineering problem: explicit contracts, idempotent writes, dead-letter handling, and reconciliation that proves the two sides still agree.",
    ],
    deliverables: [
      "Integration architecture and data contracts",
      "API design, versioning and documentation",
      "Event pipelines with retry and dead-letter handling",
      "Idempotent sync between systems of record",
      "Reconciliation jobs and drift alerting",
      "Webhook infrastructure that survives downtime",
    ],
    outcomes: [
      "Data that agrees across systems",
      "Failures that surface instead of accumulating",
      "Contracts that let teams change independently",
    ],
    tags: ["APIs", "Events", "Sync", "Reconciliation"],
    related: ["software-development", "ai-automation", "hosting"],
  },
  {
    slug: "web-development",
    name: "Web Development",
    group: "software",
    short: "Fast, accessible, and built to be maintained.",
    headline: "Engineering the front line.",
    summary:
      "Web applications and marketing platforms built for performance and accessibility from the first commit, on a stack your team can hire for.",
    body: [
      "Performance is a design constraint, not a phase at the end. So is accessibility. Both are cheap to build in and expensive to retrofit, which is why they belong in the first week rather than the last.",
      "This site is the working example: a graded WebGL environment, a command palette, an interactive architecture diagram, and a JavaScript bundle small enough that none of it is an excuse.",
    ],
    deliverables: [
      "React and TypeScript application development",
      "Three.js and WebGL integration where it earns its weight",
      "Content modelling and CMS integration",
      "Core Web Vitals budgets, enforced in CI",
      "WCAG-conformant markup, keyboard paths and focus management",
      "Analytics and error monitoring",
    ],
    outcomes: [
      "Pages that are interactive quickly on real devices",
      "A site usable without a mouse",
      "A codebase a new developer can join",
    ],
    tags: ["React", "TypeScript", "WebGL", "Performance"],
    related: ["web-design", "ui-ux", "e-commerce"],
  },
  {
    slug: "e-commerce",
    name: "E-Commerce",
    group: "software",
    short: "Storefronts judged on revenue, not on how they look in a deck.",
    headline: "Commerce that converts.",
    summary:
      "Storefront experience, checkout, payments and the operational integrations behind them — measured on completed orders rather than on impressions.",
    body: [
      "Commerce is the one discipline where the scoreboard is unambiguous. That makes it the easiest place to tell design opinion from design evidence, and we build to be measured.",
      "The work is usually split between the storefront people see and the operational plumbing they never do: inventory, fulfilment, tax, returns. Both determine whether the number goes up.",
    ],
    deliverables: [
      "Storefront design and build",
      "Checkout and payment integration",
      "Catalogue, search and merchandising",
      "Inventory, fulfilment and returns integration",
      "Analytics, funnels and cohort reporting",
      "Ongoing conversion testing programme",
    ],
    outcomes: [
      "A checkout that stops losing people",
      "Operations that keep up with the storefront",
      "Decisions made on measured results",
    ],
    tags: ["Storefront", "Checkout", "Payments", "Analytics"],
    related: ["conversion-optimization", "web-development", "growth-systems"],
  },

  /* ------------------------------------------------------------ EXPERIENCE */
  {
    slug: "web-design",
    name: "Web Design",
    group: "experience",
    short: "Digital experiences engineered for impact.",
    headline: "Design that survives engineering.",
    summary:
      "Art direction, interface and motion designed alongside the build rather than thrown over a wall — so what ships is what was designed.",
    body: [
      "The gap between a design file and a live site is where most ambition dies. We close it by designing in the same room as the engineering, and by treating motion, states and edge cases as design work rather than implementation details.",
      "Every screen gets its empty state, its loading state, its error state and its longest-possible-string state. Those four are where a design either holds together or falls apart.",
    ],
    deliverables: [
      "Art direction and visual language",
      "Interface design across breakpoints",
      "Motion design with defined easing and hierarchy",
      "Component library aligned to the built code",
      "Empty, loading, error and overflow states",
      "Design handoff paired with implementation review",
    ],
    outcomes: [
      "A site that looks designed on every screen, not just the hero",
      "Motion with intent rather than decoration",
      "A visual language the team can extend",
    ],
    tags: ["Art direction", "Interface", "Motion", "Systems"],
    related: ["ui-ux", "creative-direction", "web-development"],
  },
  {
    slug: "ui-ux",
    name: "UI/UX Design",
    group: "experience",
    short: "Research, architecture and interaction for complex products.",
    headline: "Complexity, made operable.",
    summary:
      "The design discipline for products with real depth: information architecture, interaction design and design systems that hold up across hundreds of screens.",
    body: [
      "Consumer design patterns break down when a product has forty entity types and six user roles. Density becomes a feature, navigation becomes architecture, and the design system stops being a colour palette and starts being a contract.",
      "We work on that kind of product: internal platforms, operational tools, and the interfaces where AI output has to be reviewed by someone accountable for it.",
    ],
    deliverables: [
      "User research and task analysis",
      "Information architecture and navigation models",
      "Interaction design and prototypes",
      "Design system: tokens, components, usage rules",
      "Usability testing and findings",
      "Accessibility review against WCAG",
    ],
    outcomes: [
      "Fewer steps for the tasks people do most",
      "A system that keeps 200 screens consistent",
      "Interfaces that make model uncertainty legible",
    ],
    tags: ["Research", "IA", "Systems", "Accessibility"],
    related: ["web-design", "saas-development", "ai-solutions"],
  },
  {
    slug: "branding",
    name: "Branding",
    group: "experience",
    short: "Identity systems built for digital first.",
    headline: "An identity that works at 16 pixels.",
    summary:
      "Visual identity designed where it will actually live — interfaces, motion, small sizes and dark backgrounds — rather than on a poster that nobody will ever print.",
    body: [
      "A brand for a technology company is mostly used in software: a favicon, an avatar, a loading state, a dense table header. Identity work that only resolves at billboard scale fails quietly every day.",
      "We design the system at the sizes and in the contexts it will live in, and we define how it behaves in motion, because that is now part of the identity too.",
    ],
    deliverables: [
      "Logotype and mark, tested at interface sizes",
      "Typographic system with a licensing path",
      "Colour system defined for light and dark",
      "Motion principles for the identity",
      "Iconography and illustrative direction",
      "Brand guidelines written for engineers as well as designers",
    ],
    outcomes: [
      "An identity that survives a product interface",
      "Guidelines specific enough to settle arguments",
      "Consistency without a bottleneck",
    ],
    tags: ["Identity", "Type", "Colour", "Guidelines"],
    related: ["brand-strategy", "creative-direction", "web-design"],
  },
  {
    slug: "brand-strategy",
    name: "Brand Strategy",
    group: "experience",
    short: "Positioning, message and the argument underneath both.",
    headline: "Say the true thing, precisely.",
    summary:
      "Positioning and messaging built from what the company actually does better, expressed in language a specific buyer recognises as being about them.",
    body: [
      "Most technology positioning is interchangeable because it was written to be unobjectionable. The useful version takes a position someone could disagree with, and is therefore worth agreeing with.",
      "We get there by interviewing the people who buy, the people who nearly bought, and the engineers who know which claims will not survive a technical evaluation.",
    ],
    deliverables: [
      "Positioning statement and competitive frame",
      "Audience definition and buying-committee map",
      "Messaging hierarchy by audience and stage",
      "Proof architecture: which claim is supported by what",
      "Naming and portfolio architecture",
      "Narrative for sales, site and recruiting",
    ],
    outcomes: [
      "Language your sales team already recognises",
      "Claims that hold up under scrutiny",
      "A position a competitor cannot copy in a week",
    ],
    tags: ["Positioning", "Messaging", "Audience", "Narrative"],
    related: ["branding", "creative-direction", "digital-marketing"],
  },
  {
    slug: "creative-direction",
    name: "Creative Direction",
    group: "experience",
    short: "One point of view, held across every surface.",
    headline: "Coherence is the deliverable.",
    summary:
      "Creative leadership across campaigns, product and digital experience, so the twentieth touchpoint looks like it came from the same company as the first.",
    body: [
      "Coherence is not achieved by a document. It is achieved by someone with authority reviewing the work and saying no. That is the service.",
      "We take that role on campaigns, launches and long-running programmes, including work produced by your internal team and other partners.",
    ],
    deliverables: [
      "Creative direction across campaigns and product",
      "Art direction for photography, motion and 3D",
      "Concept development and campaign platforms",
      "Review of work produced by internal and external teams",
      "Production oversight through delivery",
    ],
    outcomes: [
      "Work that accumulates into a recognisable body",
      "Fewer rounds, because the standard is explicit",
      "A point of view that outlasts one campaign",
    ],
    tags: ["Direction", "Campaign", "Motion", "3D"],
    related: ["branding", "digital-experience", "web-design"],
  },
  {
    slug: "digital-experience",
    name: "Digital Experience Design",
    group: "experience",
    short: "Immersive work where it earns its cost.",
    headline: "Spectacle with a reason.",
    summary:
      "Real-time 3D, scroll-driven narrative and interactive environments — used where they explain something a static page cannot, and left out where they would only slow the page down.",
    body: [
      "Immersive work is expensive in bytes, battery and build time. That cost is worth paying when the experience communicates something structural — a system's shape, a product's scale, a process's flow — and is indefensible when it is texture.",
      "So the first question is always what the interaction is for. This site's architecture diagram is interactive because the relationships are the point. The hero is a graded environment rather than a video because it has to respond.",
    ],
    deliverables: [
      "Real-time 3D and WebGL experiences",
      "Scroll-driven narrative sequences",
      "Interactive data and system visualisation",
      "Performance budgets set before design begins",
      "Mobile and reduced-motion fallbacks designed, not generated",
    ],
    outcomes: [
      "An experience that explains, not just impresses",
      "Frame rates that hold on mid-range devices",
      "A graceful version for everyone else",
    ],
    tags: ["WebGL", "3D", "Scroll", "Narrative"],
    related: ["web-design", "creative-direction", "web-development"],
  },

  /* ---------------------------------------------------------------- GROWTH */
  {
    slug: "seo",
    name: "SEO",
    group: "growth",
    short: "Technical search architecture, not keyword decoration.",
    headline: "Architecture first, content second.",
    summary:
      "Crawlability, rendering, structure and internal linking treated as engineering problems — then a content architecture built on top of them.",
    body: [
      "Most SEO problems on modern sites are rendering and architecture problems. A client-rendered application that returns an empty shell to a crawler cannot be fixed with better headings.",
      "We start with what a crawler actually receives, fix that, then design the content architecture — topic clusters, internal linking, and the templates that let a single page type scale to hundreds without becoming thin.",
    ],
    deliverables: [
      "Technical audit: rendering, crawl, indexation, Core Web Vitals",
      "Server rendering or prerendering strategy",
      "Structured data implementation",
      "Site and topic architecture",
      "Internal linking model",
      "Programmatic template design where volume justifies it",
      "Measurement and reporting setup",
    ],
    outcomes: [
      "Pages that are actually indexable",
      "An architecture that compounds as content grows",
      "Reporting that separates brand from non-brand",
    ],
    tags: ["Technical", "Architecture", "Schema", "Content"],
    related: [
      "digital-marketing",
      "conversion-optimization",
      "web-development",
    ],
  },
  {
    slug: "digital-marketing",
    name: "Digital Marketing",
    group: "growth",
    short: "Demand generation wired to the same data as everything else.",
    headline: "Campaigns that report honestly.",
    summary:
      "Paid, content, social and lifecycle programmes connected to your CRM and warehouse, so performance is measured against pipeline rather than against platform-reported conversions.",
    body: [
      "Every advertising platform reports a flattering number, and the numbers do not reconcile with each other or with your CRM. Until attribution is settled, campaign decisions are being made on fiction.",
      "So we connect the measurement first. Then the campaign work has something to optimise against that survives a finance review.",
    ],
    deliverables: [
      "Channel strategy and budget allocation",
      "Paid media planning and management",
      "Content and editorial programmes",
      "Lifecycle and email automation",
      "CRM and warehouse attribution wiring",
      "Reporting against pipeline, not platform metrics",
    ],
    outcomes: [
      "One number everyone agrees on",
      "Spend moved on evidence",
      "Campaigns that feed the same system as everything else",
    ],
    tags: ["Paid", "Content", "Lifecycle", "Attribution"],
    related: ["seo", "growth-systems", "conversion-optimization"],
  },
  {
    slug: "conversion-optimization",
    name: "Conversion Optimization",
    group: "growth",
    short: "Finding where people leave, and fixing that.",
    headline: "The cheapest growth you have.",
    summary:
      "Behavioural analysis, funnel instrumentation and disciplined testing on the traffic you already pay for.",
    body: [
      "Conversion work is the highest-leverage growth spend available, because it compounds against every other channel. It is also the easiest to do badly: underpowered tests, peeking at results, and shipping changes that were noise.",
      "We run it with the statistics taken seriously, which sometimes means telling you a test was inconclusive and the change should not ship.",
    ],
    deliverables: [
      "Funnel instrumentation and event design",
      "Behavioural analysis: session review, heatmaps, drop-off",
      "Prioritised hypothesis backlog",
      "A/B and multivariate testing with pre-registered sample sizes",
      "Landing page design and build",
      "Result documentation, including the failures",
    ],
    outcomes: [
      "More from the traffic you already have",
      "A record of what has been tried and what happened",
      "Fewer changes shipped on a hunch",
    ],
    tags: ["Funnels", "Testing", "Analytics", "Landing"],
    related: ["e-commerce", "digital-marketing", "ui-ux"],
  },
  {
    slug: "growth-systems",
    name: "Growth Systems",
    group: "growth",
    short: "Marketing, data and automation as one machine.",
    headline: "Growth as infrastructure.",
    summary:
      "Connecting acquisition, product data, CRM and automation into a system where a signal in one place triggers the right action in another, without a person copying between tabs.",
    body: [
      "Most growth stacks are a set of tools that each hold part of the truth. The compounding only starts when they share state: when product usage informs sales outreach, and campaign response informs onboarding.",
      "This is where the AI work and the marketing work meet, and it is the reason we do both.",
    ],
    deliverables: [
      "Data model spanning product, CRM and marketing",
      "Lifecycle automation across systems",
      "Lead scoring built from behaviour, not guesses",
      "Warehouse and reverse-ETL setup",
      "Operational dashboards for revenue teams",
      "AI agents embedded in the growth loop",
    ],
    outcomes: [
      "Signals that reach the team who can act on them",
      "Less manual work between systems",
      "A stack that compounds instead of fragmenting",
    ],
    tags: ["Lifecycle", "Data", "Scoring", "Automation"],
    related: ["ai-automation", "digital-marketing", "api-integration"],
  },

  /* ------------------------------------------------------------ CONTINUOUS */
  {
    slug: "maintenance",
    name: "Maintenance",
    group: "continuous",
    short: "Keeping shipped systems shipped.",
    headline: "The unglamorous half of the lifetime.",
    summary:
      "Dependency updates, security patching, monitoring and the small fixes that keep a system from decaying into the thing nobody wants to touch.",
    body: [
      "Software rots on a schedule. Dependencies acquire vulnerabilities, APIs deprecate, certificates expire, and the cost of catching up grows non-linearly with how long you wait.",
      "Maintenance is a subscription to not having that problem.",
    ],
    deliverables: [
      "Dependency and security update cadence",
      "Uptime, error and performance monitoring",
      "Incident response with defined severities",
      "Backup verification and restore rehearsal",
      "Scheduled reporting on system health",
    ],
    outcomes: [
      "Fewer emergencies",
      "Upgrades that stay routine",
      "Restores that have actually been tested",
    ],
    tags: ["Patching", "Monitoring", "Incidents", "Backups"],
    related: ["hosting", "continuous-development", "ai-optimization"],
  },
  {
    slug: "hosting",
    name: "Hosting & Infrastructure",
    group: "continuous",
    short: "Infrastructure sized to the traffic you have.",
    headline: "Infrastructure without a surprise bill.",
    summary:
      "Deployment, scaling, observability and cost control — including the ceilings that stop an AI workload turning a busy week into an incident.",
    body: [
      "AI workloads have a cost profile most infrastructure was not designed for: expensive per call, highly variable, and easy to trigger in a loop. A system without a spend ceiling is an outage waiting for a busy week.",
      "We set the ceilings, the alerts and the degradation path before launch rather than after the invoice.",
    ],
    deliverables: [
      "Infrastructure as code and environment parity",
      "CI/CD pipelines with rollback",
      "Observability: logs, traces, metrics, alerting",
      "Cost budgets, ceilings and anomaly alerts",
      "Scaling and graceful degradation strategy",
      "Security posture and access review",
    ],
    outcomes: [
      "Deploys that are boring",
      "Costs that are known in advance",
      "Degradation instead of collapse under load",
    ],
    tags: ["IaC", "CI/CD", "Observability", "Cost"],
    related: ["maintenance", "api-integration", "software-development"],
  },
  {
    slug: "continuous-development",
    name: "Continuous Development",
    group: "continuous",
    short: "A standing team, not a rebuilt one every time.",
    headline: "Momentum, retained.",
    summary:
      "An ongoing engineering and design capacity that already knows your systems, so the next thing does not start with three weeks of re-learning.",
    body: [
      "Project-based work has a hidden cost: every engagement pays the onboarding tax again. For companies shipping continuously, a standing team amortises that away.",
      "We run these as a retained capacity with a visible backlog and a regular release cadence, not as an open-ended hourly arrangement.",
    ],
    deliverables: [
      "Retained engineering and design capacity",
      "Shared backlog with visible prioritisation",
      "Regular release cadence",
      "Quarterly technical review and roadmap",
      "Knowledge transfer as a standing practice",
    ],
    outcomes: [
      "No re-onboarding between initiatives",
      "Predictable throughput",
      "Institutional memory that stays available",
    ],
    tags: ["Retained", "Cadence", "Backlog", "Review"],
    related: ["maintenance", "software-development", "ai-optimization"],
  },
  {
    slug: "ai-optimization",
    name: "AI Optimization",
    group: "continuous",
    short: "Models drift. Someone has to be watching.",
    headline: "The part everyone skips.",
    summary:
      "Ongoing evaluation, prompt and retrieval tuning, model migration and cost reduction — because an AI system's behaviour changes even when your code does not.",
    body: [
      "An AI system is the only kind of software whose behaviour can change while the codebase is frozen. Providers update models, your data distribution shifts, and quality degrades without a single failing test.",
      "Continuous evaluation is the only defence. We run the harness, watch the trend, and tell you when something moved.",
    ],
    deliverables: [
      "Continuous evaluation against a maintained test set",
      "Quality regression alerting",
      "Prompt, retrieval and chunking iteration",
      "Model migration when a better or cheaper option lands",
      "Token and inference cost reduction",
      "Latency profiling and caching strategy",
    ],
    outcomes: [
      "Drift caught by a dashboard, not by a customer",
      "Costs that fall as the field matures",
      "Confidence that today's answers match last quarter's",
    ],
    tags: ["Evaluation", "Drift", "Cost", "Latency"],
    related: ["llm-os", "ai-solutions", "continuous-development"],
  },
];

export const SERVICE_BY_SLUG = new Map(SERVICES.map((s) => [s.slug, s]));

export function servicesInGroup(group: ServiceGroupId): Service[] {
  return SERVICES.filter((s) => s.group === group);
}

export function groupOf(id: ServiceGroupId): ServiceGroup {
  const found = SERVICE_GROUPS.find((g) => g.id === id);
  if (!found) throw new Error(`Unknown service group: ${id}`);
  return found;
}

/**
 * ARTWORK PER STAGE
 *
 * One plate per stage of the capability map. Each carries its stage's accent,
 * so the map reads as five distinct disciplines at a glance rather than five
 * identical text blocks.
 *
 * As everywhere else on this site, the images contain no text, no numbers and
 * no interfaces — a page that lists twenty-four services should not have a
 * picture quietly implying a twenty-fifth.
 *
 * `alt` describes the artwork rather than the stage: the heading and blurb
 * beside it already carry the meaning, and a screen-reader user gains nothing
 * from hearing the same sentence twice.
 */
export const GROUP_ART: Record<ServiceGroupId, { src: string; alt: string }> = {
  intelligence: {
    src: "/groups/intelligence.webp",
    alt: "A still blue reflecting pool with one shaft of light across it.",
  },
  software: {
    src: "/groups/software.webp",
    alt: "Violet machined plates suspended apart in exploded, ordered layers.",
  },
  experience: {
    src: "/groups/experience.webp",
    alt: "A curved orange surface in raking light with one worn handhold.",
  },
  growth: {
    src: "/groups/growth.webp",
    alt: "Green concentric rings widening outward, each brighter than the last.",
  },
  continuous: {
    src: "/groups/continuous.webp",
    alt: "A cyan spiral of polished tubing turning back through itself.",
  },
};
