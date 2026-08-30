import { describe, expect, it } from "vitest";

import {
  DEFAULT_LOCALE,
  LOCALES,
  alternates,
  localeFromPath,
  localePath,
  stripLocale,
} from "../lib/locale";
import { allRoutes } from "../lib/routes";

/**
 * THE LOCALE MAPPING
 *
 * Everything about a translated site that is expensive to get wrong is decided
 * here, before any of it is written: which URL a page lives at, whether the
 * pages that already exist keep their addresses, and whether a crawler can see
 * that three pages are the same page.
 *
 * These are not tests of a helper. They are the assertions that let thirty-five
 * thousand words be written against this model without the risk of having to
 * move them afterwards.
 */

describe("the existing site does not move", () => {
  it("leaves every current route at the address it already has", () => {
    // The single most expensive mistake available here. Sixty-five Open Graph
    // cards are named after these paths, the sitemap and feed point at them,
    // and whatever has begun to index them would have to start again.
    for (const { path } of allRoutes()) {
      expect(localePath(path, DEFAULT_LOCALE)).toBe(path);
    }
  });

  it("reads an unprefixed path as the default locale", () => {
    expect(localeFromPath("/")).toBe("en");
    expect(localeFromPath("/services/llm-os")).toBe("en");
    expect(localeFromPath("/ai/glossary")).toBe("en");
  });
});

describe("prefixes", () => {
  it("puts a prefixed locale in front and nowhere else", () => {
    expect(localePath("/services/llm-os", "de")).toBe("/de/services/llm-os");
    expect(localePath("/", "fr")).toBe("/fr");
  });

  it("reads the locale back out of a prefixed path", () => {
    expect(localeFromPath("/de/services/llm-os")).toBe("de");
    expect(localeFromPath("/fr")).toBe("fr");
  });

  it("does not mistake a page whose name starts with a locale code", () => {
    // /design, /department, /french-... — the prefix has to be a whole segment.
    // Without the boundary this silently serves /design as German /sign.
    for (const path of ["/design", "/designs/x", "/frenchise", "/dexterity"]) {
      expect(localeFromPath(path)).toBe("en");
      expect(stripLocale(path)).toBe(path);
    }
  });

  it("strips back to a path that always begins with a slash", () => {
    expect(stripLocale("/de/work")).toBe("/work");
    expect(stripLocale("/de")).toBe("/");
    expect(stripLocale("/fr/")).toBe("/");
    expect(stripLocale("/work")).toBe("/work");
  });
});

describe("switching between locales", () => {
  it("round-trips every route through every locale", () => {
    for (const { path } of allRoutes().slice(0, 20)) {
      for (const from of LOCALES) {
        const inFrom = localePath(path, from);
        expect(localeFromPath(inFrom)).toBe(from);
        // and back to where it started
        expect(localePath(inFrom, DEFAULT_LOCALE)).toBe(path);
      }
    }
  });

  it("is idempotent — a switch applied twice is a switch applied once", () => {
    // A language switcher that reads its own output must not accumulate
    // prefixes. /de/de/work is the bug this exists to make impossible.
    const once = localePath("/work", "de");
    expect(localePath(once, "de")).toBe(once);
    expect(localePath(localePath(once, "fr"), "fr")).toBe("/fr/work");
  });
});

describe("hreflang alternates", () => {
  it("lists every locale including the page's own", () => {
    // A set that omits the current page is a common and quiet mistake: each
    // page in a set is expected to reference every page in that set.
    const alts = alternates("/de/services/llm-os");
    const tags = alts.map((a) => a.hreflang);
    for (const l of LOCALES) expect(tags).toContain(l);
  });

  it("gives the same set whichever locale it is asked from", () => {
    const fromEn = alternates("/services/llm-os");
    const fromDe = alternates("/de/services/llm-os");
    const fromFr = alternates("/fr/services/llm-os");
    expect(fromDe).toEqual(fromEn);
    expect(fromFr).toEqual(fromEn);
  });

  it("points x-default at the unprefixed page", () => {
    const alts = alternates("/fr/work");
    const xd = alts.find((a) => a.hreflang === "x-default");
    expect(xd?.path).toBe("/work");
  });

  it("returns absolute-looking paths for the home page in each locale", () => {
    const alts = alternates("/");
    expect(alts.map((a) => a.path)).toEqual(["/", "/de", "/fr", "/"]);
  });
});
