import {
  GROUP_ART,
  SERVICE_GROUPS,
  SERVICES,
  groupOf,
} from "../data/services.ts";
import type { Service } from "../data/services.ts";
import { ANTI_PATTERNS } from "../data/doctrine.ts";
import { FAQS } from "../data/faq.ts";
import { GLOSSARY, INSIGHTS, TOPIC_ACCENT } from "../data/knowledge.ts";
import type { Article } from "../data/knowledge.ts";
import { METHOD } from "../data/company.ts";
import { PROJECTS, SYSTEM_ART } from "../data/work.ts";
import type { Project } from "../data/work.ts";

/**
 * THE ROUTE TABLE — one source of truth for every page's metadata.
 *
 * Both consumers read from here:
 *   - the pages, at runtime, through useSeo
 *   - scripts/prerender.mjs, at build time, to write real <head> tags into a
 *     static HTML file per route
 *
 * That shared origin is the entire point. When the same strings were written
 * twice — once in a page component and once in a build script — they were one
 * careless edit away from a crawler and a visitor being told different things
 * about the same page. Node 24 strips TypeScript natively, so a build script
 * can import this file directly and the duplication is simply unnecessary.
 */

export type RouteSeo = {
  title: string;
  description: string;
  kind?: "website" | "article";
  section?: string;
  /**
   * Page-specific JSON-LD, emitted alongside the site-level Organization and
   * WebPage graph. Lives here rather than in the component so the prerenderer
   * can bake it into the static HTML — structured data that only appears after
   * hydration is invisible to most of what consumes it.
   */
  schema?: Record<string, unknown>;
  /** Excluded from sitemap.xml and marked noindex. */
  noindex?: boolean;
  /** Relative weight in the sitemap, 0–1. */
  priority?: number;
  /**
   * The artwork this page opens on, and the artwork its share card is built
   * from.
   *
   * Declared here rather than only in the page component because two very
   * different consumers need the same answer: the browser, which renders the
   * opener, and scripts/make-og-pages.mjs, which composes a 1200x630 card for
   * every URL. Held in one place, a page and its share card cannot end up
   * showing different pictures.
   */
  plate?: string;
};

/* --- Static routes ------------------------------------------------------- */

export const STATIC_SEO: Record<string, RouteSeo> = {
  "/": {
    title: "Intelligent systems, software and automation",
    description:
      "Quantum AI designs and engineers AI systems, intelligent software and automation for companies whose data was never designed to be modelled.",
    priority: 1,
    plate: "/capabilities/01-wide.webp",
  },
  "/services": {
    title: "Services",
    description:
      "Twenty-four services across AI and intelligence, software, experience, growth and continuous technology — from AI consulting and LLM OS to custom software, design and growth systems.",
    priority: 0.9,
    schema: {
      "@type": "ItemList",
      itemListElement: SERVICE_GROUPS.map((g, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: g.name,
      })),
    },
    plate: "/capabilities/02-wide.webp",
  },
  "/work": {
    title: "The Lab",
    description:
      "Project archive: AI systems, agents, automation, software and commerce work documented as engineered systems — architecture, decisions and trade-offs.",
    priority: 0.8,
    plate: "/systems/sys-06.webp",
  },
  "/about": {
    title: "About",
    description:
      "QuantumAISoftwareSolutions builds AI systems, software and automation for companies whose data was never designed to be modelled. How we think, how we build, and what we will not trade away.",
    priority: 0.7,
    plate: "/capabilities/01-wide.webp",
  },
  "/process": {
    title: "The Quantum Method",
    description:
      "Seven stages: discover, map, strategize, design, engineer, deploy, optimize. How Quantum AI runs an engagement, and what each stage produces.",
    priority: 0.7,
    schema: {
      "@type": "HowTo",
      name: "The Quantum Method",
      step: METHOD.map((s) => ({
        "@type": "HowToStep",
        position: Number(s.n),
        name: s.name,
        text: s.role,
      })),
    },
    plate: "/capabilities/04-wide.webp",
  },
  "/technology": {
    title: "Technology",
    description:
      "The Quantum AI technology map: models and inference, retrieval, agents and orchestration, data, application, experience, infrastructure and measurement.",
    priority: 0.7,
    plate: "/systems/sys-02.webp",
  },
  "/insights": {
    title: "Insights",
    description:
      "Writing on AI systems, LLM architecture, automation, software and design — what we have learned building intelligent systems that survive production.",
    priority: 0.8,
    plate: "/capabilities/05-wide.webp",
  },
  "/ai": {
    title: "AI Knowledge Centre",
    description:
      "Guides, use cases and a glossary covering LLM architecture, AI readiness, evaluation harnesses, agent permission models, retrieval tuning and inference cost control.",
    priority: 0.9,
    plate: "/groups/intelligence.webp",
  },
  "/ai/guides": {
    title: "AI Guides",
    description:
      "In-depth guides: LLM OS architecture, AI readiness assessment, building evaluation harnesses, agent permission models, retrieval tuning and cost control for inference workloads.",
    priority: 0.8,
    plate: "/systems/sys-04.webp",
  },
  "/ai/use-cases": {
    title: "AI Use Cases",
    description:
      "Document intelligence, knowledge assistants, lead qualification agents, support deflection, operations automation, intelligent search, decision support and reporting automation.",
    priority: 0.8,
    plate: "/systems/sys-09.webp",
  },
  "/ai/glossary": {
    title: "AI Glossary",
    description:
      "Plain definitions for the terms that matter in production AI: grounding, drift, chunking, re-ranking, idempotency, tool registries, prompt injection and evaluation harnesses.",
    priority: 0.8,
    schema: {
      "@type": "DefinedTermSet",
      name: "Quantum AI Glossary",
      hasDefinedTerm: GLOSSARY.map((g) => ({
        "@type": "DefinedTerm",
        name: g.term,
        description: g.definition,
      })),
    },
    plate: "/groups/continuous.webp",
  },
  "/technology/ai-architecture": {
    title: "AI Architecture",
    description:
      "The nine-tier reference architecture for production AI systems — user, interface, AI layer, orchestration, agents, tools, data, memory and infrastructure — with the characteristic failure of each tier named.",
    priority: 0.8,
    schema: {
      "@type": "TechArticle",
      headline: "AI Architecture: nine tiers and what breaks in each",
      description:
        "A vendor-neutral reference architecture for production AI systems, with the characteristic failure mode of each tier.",
      articleSection: "Technology",
    },
    plate: "/groups/software.webp",
  },
  "/faq": {
    title: "Questions",
    description:
      "Straight answers on AI consulting, LLM OS, agents, automation, software, integration, security, governance and how an engagement is priced and run.",
    priority: 0.8,
    schema: {
      "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a.join(" ") },
      })),
    },
    plate: "/groups/experience.webp",
  },
  "/ai/anti-patterns": {
    title: "AI Anti-Patterns",
    description:
      "Twelve ways production AI systems go wrong — demo debt, SDK sprawl, permission filters, unbounded agents, scattered tools, shipping without evaluations — with the symptom, the cause, the cost and the fix for each.",
    priority: 0.85,
    schema: {
      "@type": "ItemList",
      name: "AI anti-patterns",
      itemListElement: ANTI_PATTERNS.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: a.name,
        description: a.symptom,
      })),
    },
    plate: "/systems/honest-no.webp",
  },
  "/contact": {
    title: "Contact",
    description:
      "Start a project with Quantum AI. Tell us what you are building, what shape your data is in, and we will tell you whether there is a system worth building.",
    priority: 0.9,
    plate: "/capabilities/03-wide.webp",
  },
  /* Real routes so the footer links resolve, but noindex and sitemap-excluded
     until the reviewed documents exist. See src/pages/Legal.tsx. */
  "/privacy": {
    title: "Privacy",
    description:
      "How Quantum AI collects, stores and handles personal data, including enquiry form submissions.",
    noindex: true,
  },
  "/terms": {
    title: "Terms",
    description:
      "The terms governing use of this site and the basis on which Quantum AI engagements are contracted.",
    noindex: true,
  },
  "/404": {
    title: "System not found",
    description: "The requested route does not resolve.",
    noindex: true,
  },
};

/* --- Aliases -------------------------------------------------------------
   Paths that resolve to a canonical page rather than owning one.

   Two of the URLs named in the brief describe services this site already has
   under a different slug: "AI software" is AI Solutions, and "AI integration"
   is API & Systems Integration. Creating duplicate pages for them would split
   the same content across two URLs — the exact thing canonical tags exist to
   undo — so they redirect instead.

   Aliases are deliberately absent from `allRoutes()`, which means they are not
   prerendered and not in the sitemap. Only the canonical URL is offered to a
   crawler; the alias exists so a typed or linked address still lands somewhere
   correct. */

export const ALIASES: Record<string, string> = {
  "/services/ai-software": "/services/ai-solutions",
  "/services/ai-integration": "/services/api-integration",
  /* AI Strategy is not a separate service in this business model — the brief
     says to merge rather than create a page for page-count's sake, and the
     strategy work is what AI Consulting is. */
  "/services/ai-strategy": "/services/ai-consulting",
  "/questions": "/faq",
  "/anti-patterns": "/ai/anti-patterns",
  "/architecture": "/technology/ai-architecture",
};

/* --- Dynamic routes ------------------------------------------------------
   One function per family, used by the page component AND the prerenderer, so
   a detail page and its static head can never disagree. */

export function serviceSeo(service: Service): RouteSeo {
  return {
    title: service.name,
    description: service.summary,
    priority: service.flagship ? 0.9 : 0.7,
    plate: GROUP_ART[service.group].src,
  };
}

export function projectSeo(project: Project): RouteSeo {
  return {
    title: project.title,
    description: project.summary,
    kind: "article",
    section: project.category,
    priority: 0.6,
    plate: SYSTEM_ART[project.system].src,
  };
}

export function insightSeo(article: Article): RouteSeo {
  return {
    title: article.title,
    description: article.standfirst,
    kind: "article",
    section: article.topic,
    priority: 0.7,
    plate: GROUP_ART[TOPIC_ACCENT[article.topic]].src,
  };
}

/** JSON-LD emitted per page, beyond the site-level Organization/WebPage graph. */
export function serviceSchema(service: Service) {
  return {
    "@type": "Service",
    name: service.name,
    description: service.summary,
    serviceType: groupOf(service.group).name,
  };
}

export function insightSchema(article: Article) {
  return {
    "@type": "Article",
    headline: article.title,
    description: article.standfirst,
    articleSection: article.topic,
  };
}

/* --- The full list ------------------------------------------------------- */

export type RouteEntry = { path: string; seo: RouteSeo };

/**
 * Every routable URL on the site. Consumed by the prerenderer and the sitemap;
 * adding a service or an article puts it in both automatically.
 */
export function allRoutes(): RouteEntry[] {
  const entries: RouteEntry[] = Object.entries(STATIC_SEO)
    .filter(([path]) => path !== "/404")
    .map(([path, seo]) => ({ path, seo }));

  for (const service of SERVICES) {
    entries.push({
      path: `/services/${service.slug}`,
      seo: { ...serviceSeo(service), schema: serviceSchema(service) },
    });
  }

  for (const project of PROJECTS) {
    entries.push({ path: `/work/${project.slug}`, seo: projectSeo(project) });
  }

  for (const article of INSIGHTS) {
    entries.push({
      path: `/insights/${article.slug}`,
      seo: { ...insightSeo(article), schema: insightSchema(article) },
    });
  }

  return entries;
}
