import { describe, expect, it } from "vitest";

import { crumbsFor, segmentOf } from "../../scripts/lib/segments.mjs";
import { SITE } from "../lib/site";

/**
 * PATH-DERIVED HELPERS, extracted from scripts/prerender.mjs
 *
 * Both functions were found in review to be the riskiest untested code on
 * this branch: a wrong answer from either does not throw and does not break
 * the build — it ships a breadcrumb trail or an llms.txt heading naming the
 * locale ("De") instead of the topic, silently, in the one kind of output a
 * route sweep does not read. These pin the invariant that keeps that from
 * happening, following the precedent of routes.test.ts, which tests
 * routes.ts rather than running the build.
 */

describe("segmentOf", () => {
  it("returns the topic for a bare path", () => {
    expect(segmentOf("/services/llm-os")).toBe("services");
  });

  it("returns the topic for a /de-prefixed path, never the locale code", () => {
    // The bug this guards: without stripping the prefix first, this would
    // return "de" for every German page, piling all of them into one
    // catch-all llms.txt section instead of sitting next to their English
    // twins under Services, Technology and the rest.
    expect(segmentOf("/de/services/llm-os")).toBe("services");
    expect(segmentOf("/fr/technology/ai-architecture")).toBe("technology");
  });

  it("returns the empty-string segment for the root, in any locale", () => {
    expect(segmentOf("/")).toBe("");
    expect(segmentOf("/de")).toBe("");
    expect(segmentOf("/fr")).toBe("");
  });
});

describe("crumbsFor", () => {
  it("returns null for the root", () => {
    expect(crumbsFor("/", "Home", "en")).toBeNull();
  });

  it("returns null for a single-segment path", () => {
    expect(crumbsFor("/about", "About", "en")).toBeNull();
    expect(crumbsFor("/services", "Services", "en")).toBeNull();
  });

  it("names every crumb in English and prefixes every URL, for a deep path in a prefixed locale", () => {
    const crumbs = crumbsFor(
      "/technology/ai-architecture",
      "AI Architecture",
      "de",
    );
    if (!crumbs) throw new Error("expected a breadcrumb trail");

    const names = crumbs.itemListElement.map((i) => i.name);
    const urls = crumbs.itemListElement.map((i) => i.item);

    // Names come from STATIC_SEO, keyed on the bare path, and the page's own
    // title — the English titles, regardless of which locale's crumb trail
    // this is. Walking a /de-prefixed path instead of the bare one would miss
    // the STATIC_SEO lookup entirely and de-slugify the locale segment itself
    // into a crumb reading "De".
    expect(names).toEqual([SITE.short, "Technology", "AI Architecture"]);
    expect(names).not.toContain("De");

    // Every item's own URL carries the /de prefix — the trail's addresses
    // agree with the page's own canonical, which is also localised.
    for (const url of urls) {
      expect(url).toMatch(/^https?:\/\/[^/]+\/de(\/|$)/);
    }
  });
});
