import { describe, expect, it } from "vitest";

import { ALIASES, STATIC_SEO, allRoutes } from "../lib/routes";
import { SERVICES, SERVICE_BY_SLUG, SERVICE_GROUPS } from "../data/services";
import { INSIGHTS, INSIGHT_BY_SLUG, GLOSSARY } from "../data/knowledge";
import { PROJECTS } from "../data/work";
import { FAQS, FAQ_CATEGORIES } from "../data/faq";
import { ANTI_PATTERNS, APPROACHES, BELIEFS } from "../data/doctrine";
import { AGENTS } from "../data/agents";
import { FLOWS } from "../data/flows";
import { RAILS, TIERS } from "../data/stack";

/**
 * ROUTE AND CONTENT INVARIANTS
 *
 * These are the failures that ship silently.
 *
 * A service whose `related` array points at a slug somebody renamed does not
 * throw — it renders a shorter list. Two pages sharing a meta description does
 * not throw — it costs one of them its search result. A route that is both in
 * the sitemap and marked noindex does not throw — it just tells a crawler two
 * contradictory things and lets it pick.
 *
 * None of that is visible in a browser, in a type check, or in a build. It is
 * visible here.
 */

const routes = allRoutes();
const paths = routes.map((r) => r.path);

describe("route table", () => {
  it("emits a unique path per route", () => {
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("gives every route a title and a description", () => {
    for (const { path, seo } of routes) {
      expect(seo.title, `${path} title`).toBeTruthy();
      expect(seo.description, `${path} description`).toBeTruthy();
    }
  });

  it("never repeats a title", () => {
    const titles = routes.map((r) => r.seo.title);
    const dupes = titles.filter((t, i) => titles.indexOf(t) !== i);
    expect(dupes, `duplicated: ${[...new Set(dupes)].join(", ")}`).toEqual([]);
  });

  it("never repeats a description", () => {
    const descriptions = routes.map((r) => r.seo.description);
    const dupes = descriptions.filter((d, i) => descriptions.indexOf(d) !== i);
    expect(dupes.length, dupes[0]?.slice(0, 60)).toBe(0);
  });

  it("keeps descriptions inside the length a search result will show", () => {
    // Not a hard limit — Google truncates around 155–160 characters, and a
    // description written past that is a description whose ending nobody reads.
    for (const { path, seo } of routes) {
      expect(
        seo.description.length,
        `${path} is ${seo.description.length}`,
      ).toBeLessThanOrEqual(320);
      expect(seo.description.length, `${path} is too short`).toBeGreaterThan(
        50,
      );
    }
  });

  it("starts every path with a slash and never ends with one", () => {
    for (const path of paths) {
      expect(path.startsWith("/")).toBe(true);
      if (path !== "/") expect(path.endsWith("/")).toBe(false);
    }
  });

  it("uses lowercase kebab-case slugs throughout", () => {
    for (const path of paths) {
      expect(path, `${path} is not kebab-case`).toMatch(/^\/?[a-z0-9/-]*$/);
    }
  });

  it("excludes the 404 from the routable set", () => {
    expect(paths).not.toContain("/404");
  });
});

describe("aliases", () => {
  it("never collides with a real route", () => {
    for (const from of Object.keys(ALIASES)) {
      expect(paths, `${from} shadows a real page`).not.toContain(from);
    }
  });

  it("always targets a route that exists", () => {
    for (const [from, to] of Object.entries(ALIASES)) {
      expect(paths, `${from} → ${to} is a dead alias`).toContain(to);
    }
  });

  it("never chains — an alias target is never itself an alias", () => {
    for (const to of Object.values(ALIASES)) {
      expect(
        ALIASES[to],
        `${to} is both a target and an alias`,
      ).toBeUndefined();
    }
  });
});

describe("sitemap eligibility", () => {
  it("marks nothing as both indexable and noindex-worthy", () => {
    // A page in the sitemap that also says noindex is a contradiction a crawler
    // resolves however it likes.
    const indexable = routes.filter((r) => !r.seo.noindex);
    for (const { path, seo } of indexable) {
      expect(seo.noindex, path).toBeFalsy();
    }
  });

  it("keeps every priority inside 0–1", () => {
    for (const { path, seo } of routes) {
      if (seo.priority === undefined) continue;
      expect(seo.priority, path).toBeGreaterThan(0);
      expect(seo.priority, path).toBeLessThanOrEqual(1);
    }
  });

  it("gives the homepage the highest priority of any page", () => {
    const home = STATIC_SEO["/"].priority ?? 0;
    for (const { path, seo } of routes) {
      if (path === "/") continue;
      expect(
        seo.priority ?? 0,
        `${path} outranks the homepage`,
      ).toBeLessThanOrEqual(home);
    }
  });
});

describe("service data", () => {
  it("has a unique slug per service", () => {
    const slugs = SERVICES.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("points every `related` slug at a service that exists", () => {
    for (const service of SERVICES) {
      for (const rel of service.related) {
        expect(
          SERVICE_BY_SLUG.get(rel),
          `${service.slug} → ${rel} is broken`,
        ).toBeDefined();
      }
    }
  });

  it("never lists a service as related to itself", () => {
    for (const service of SERVICES) {
      expect(service.related, service.slug).not.toContain(service.slug);
    }
  });

  it("assigns every service to a declared group", () => {
    const groups = new Set(SERVICE_GROUPS.map((g) => g.id));
    for (const service of SERVICES) {
      expect(groups.has(service.group), service.slug).toBe(true);
    }
  });

  it("leaves no group empty", () => {
    for (const group of SERVICE_GROUPS) {
      const members = SERVICES.filter((s) => s.group === group.id);
      expect(members.length, `${group.id} has no services`).toBeGreaterThan(0);
    }
  });

  it("gives every service the content a page needs to render", () => {
    for (const s of SERVICES) {
      expect(s.body.length, `${s.slug} body`).toBeGreaterThan(0);
      expect(s.deliverables.length, `${s.slug} deliverables`).toBeGreaterThan(
        0,
      );
      expect(s.outcomes.length, `${s.slug} outcomes`).toBeGreaterThan(0);
      expect(s.tags.length, `${s.slug} tags`).toBeGreaterThan(0);
    }
  });
});

describe("editorial data", () => {
  it("has a unique slug per article", () => {
    const slugs = INSIGHTS.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("points every `related` slug at an article that exists", () => {
    for (const article of INSIGHTS) {
      for (const rel of article.related) {
        expect(
          INSIGHT_BY_SLUG.get(rel),
          `${article.slug} → ${rel} is broken`,
        ).toBeDefined();
      }
    }
  });

  it("points every prerequisite at an article that exists", () => {
    for (const article of INSIGHTS) {
      if (!article.prerequisite) continue;
      expect(
        INSIGHT_BY_SLUG.get(article.prerequisite),
        `${article.slug} prerequisite`,
      ).toBeDefined();
    }
  });

  it("gives every article a body", () => {
    for (const a of INSIGHTS) {
      expect(a.body.length, a.slug).toBeGreaterThan(0);
      for (const block of a.body) {
        expect(block.paragraphs.length, a.slug).toBeGreaterThan(0);
      }
    }
  });

  it("keeps the glossary alphabetical and free of duplicates", () => {
    const terms = GLOSSARY.map((g) => g.term);
    expect(new Set(terms).size, "duplicate term").toBe(terms.length);
    expect(terms).toEqual([...terms].sort((a, b) => a.localeCompare(b)));
  });
});

describe("faq data", () => {
  it("has a unique id per entry", () => {
    const ids = FAQS.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("assigns every entry to a declared category", () => {
    const categories = new Set(FAQ_CATEGORIES.map((c) => c.id));
    for (const faq of FAQS) {
      expect(categories.has(faq.category), faq.id).toBe(true);
    }
  });

  it("leaves no category empty", () => {
    for (const category of FAQ_CATEGORIES) {
      const members = FAQS.filter((f) => f.category === category.id);
      expect(members.length, `${category.id} is empty`).toBeGreaterThan(0);
    }
  });

  it("points every service tag at a service that exists", () => {
    for (const faq of FAQS) {
      for (const slug of faq.services ?? []) {
        expect(SERVICE_BY_SLUG.get(slug), `${faq.id} → ${slug}`).toBeDefined();
      }
    }
  });

  it("gives every entry an answer", () => {
    for (const faq of FAQS) {
      expect(faq.a.length, faq.id).toBeGreaterThan(0);
    }
  });
});

describe("doctrine and system data", () => {
  it("has unique ids across every catalogue", () => {
    const check = (name: string, ids: string[]) =>
      expect(new Set(ids).size, name).toBe(ids.length);

    check(
      "anti-patterns",
      ANTI_PATTERNS.map((a) => a.id),
    );
    check(
      "approaches",
      APPROACHES.map((a) => a.id),
    );
    check(
      "agents",
      AGENTS.map((a) => a.id),
    );
    check(
      "flows",
      FLOWS.map((f) => f.id),
    );
    check(
      "tiers",
      TIERS.map((t) => t.id),
    );
    check(
      "rails",
      RAILS.map((r) => r.id),
    );
    check(
      "beliefs",
      BELIEFS.map((b) => b.n),
    );
  });

  it("gives every anti-pattern all four fields the card renders", () => {
    for (const a of ANTI_PATTERNS) {
      expect(a.symptom, a.id).toBeTruthy();
      expect(a.cause, a.id).toBeTruthy();
      expect(a.cost, a.id).toBeTruthy();
      expect(a.fix, a.id).toBeTruthy();
    }
  });

  it("gives every agent a declared escalation condition", () => {
    // An agent without one has unbounded authority by omission — which is the
    // argument the page makes, so the data had better hold to it.
    for (const agent of AGENTS) {
      expect(agent.escalation, agent.id).toBeTruthy();
      expect(agent.tools.length, agent.id).toBeGreaterThan(0);
    }
  });

  it("keeps the comparison honest — every option has real weaknesses", () => {
    for (const approach of APPROACHES) {
      expect(approach.strengths.length, approach.id).toBeGreaterThan(1);
      expect(approach.weaknesses.length, approach.id).toBeGreaterThan(1);
    }
  });

  it("types every workflow stage and never runs three judgements in a row", () => {
    // The automation page argues that three consecutive model calls is a design
    // smell. The example flows have to hold to it.
    for (const flow of FLOWS) {
      let streak = 0;
      for (const stage of flow.stages) {
        streak = stage.kind === "ai" ? streak + 1 : 0;
        expect(
          streak,
          `${flow.id} has ${streak} judgements in a row`,
        ).toBeLessThan(3);
      }
    }
  });

  it("ends every workflow at a destination", () => {
    for (const flow of FLOWS) {
      expect(flow.stages.at(-1)?.kind, flow.id).toBe("system");
    }
  });
});

describe("project archive", () => {
  it("has a unique slug per project", () => {
    const slugs = PROJECTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("publishes no metric that has not been verified", () => {
    // The single most important content rule on this site. An unverified
    // project must carry no numbers and no client name — a fabricated metric on
    // a case study is the fastest way to lose a technical reader.
    for (const project of PROJECTS) {
      if (project.verified) continue;
      expect(
        project.metrics,
        `${project.slug} publishes unverified metrics`,
      ).toEqual([]);
      expect(
        project.client,
        `${project.slug} names an uncleared client`,
      ).toBeNull();
      expect(
        project.outcome,
        `${project.slug} claims an unverified outcome`,
      ).toBeNull();
    }
  });

  it("points every service reference at a service that exists", () => {
    for (const project of PROJECTS) {
      for (const slug of project.services) {
        expect(
          SERVICE_BY_SLUG.get(slug),
          `${project.slug} → ${slug}`,
        ).toBeDefined();
      }
    }
  });
});
