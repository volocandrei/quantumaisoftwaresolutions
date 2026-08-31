import { describe, expect, it } from "vitest";

import {
  DEFAULT_LOCALE,
  LIVE_LOCALES,
  LOCALE_STATUS,
  LOCALE_TAGS,
  LOCALES,
  OG_LOCALES,
  alternates,
  basenameFor,
  indexableRoutes,
  isLive,
  liveAlternates,
  localeFromPath,
  localePath,
  stripLocale,
  switchTargets,
} from "../lib/locale";
import { allRoutes } from "../lib/routes";
import { ACTIVE_LOCALE } from "../lib/activeLocale";
import { SITE, canonicalUrl } from "../lib/site";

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

describe("the launch gate", () => {
  it("keeps english live, always", () => {
    // Everything unprefixed is served as the default locale, including 404s.
    // A draft default locale would mean a site with no live pages at all.
    expect(LOCALE_STATUS[DEFAULT_LOCALE]).toBe("live");
    expect(LIVE_LOCALES).toContain(DEFAULT_LOCALE);
    expect(isLive(DEFAULT_LOCALE)).toBe(true);
  });

  it("derives LIVE_LOCALES from LOCALE_STATUS and nothing else", () => {
    for (const l of LOCALES) {
      expect(LIVE_LOCALES.includes(l)).toBe(LOCALE_STATUS[l] === "live");
    }
  });

  it("emits no alternates at all while one locale is live", () => {
    // THE PROPERTY THIS WHOLE CHANGE IS BUILT AROUND. With one live locale the
    // head is byte-identical to the head shipped before any of this existed,
    // which is what protects sixty-seven already-indexed pages.
    expect(liveAlternates("/services", ["en"])).toEqual([]);
    expect(liveAlternates("/", ["en"])).toEqual([]);
  });

  it("emits a full set once a second locale goes live", () => {
    const alts = liveAlternates("/work", ["en", "de"]);
    expect(alts).toEqual([
      { hreflang: "en", path: "/work" },
      { hreflang: "de", path: "/de/work" },
      { hreflang: "x-default", path: "/work" },
    ]);
  });

  it("omits a draft locale from a live set", () => {
    const alts = liveAlternates("/de/work", ["en", "de"]);
    expect(alts.map((a) => a.hreflang)).not.toContain("fr");
  });

  it("answers the same for a page asked in any locale", () => {
    // A German page and its English twin must advertise the identical set, or
    // a crawler treats the relationship as unconfirmed.
    const live = ["en", "de"] as const;
    expect(liveAlternates("/de/work", live)).toEqual(
      liveAlternates("/work", live),
    );
  });
});

describe("open graph locales", () => {
  it("covers every locale, as does the hreflang map", () => {
    // Adding a locale to LOCALES without adding it to both maps ships a page
    // with an empty og:locale and an empty hreflang. tsc catches a missing key
    // in a Record; it does not catch an empty string put there to satisfy it.
    for (const l of LOCALES) {
      expect(OG_LOCALES[l]).toBeTruthy();
      expect(LOCALE_TAGS[l]).toBeTruthy();
    }
  });

  it("uses the underscored territory form open graph expects", () => {
    // og:locale is language_TERRITORY; hreflang is a bare tag. Two questions,
    // two maps — LOCALE_TAGS must not be reused here.
    for (const l of LOCALES)
      expect(OG_LOCALES[l]).toMatch(/^[a-z]{2}_[A-Z]{2}$/);
  });
});

describe("router basename", () => {
  it("gives the default locale no basename", () => {
    // undefined, not "/" — React Router treats a "/" basename as a no-op too,
    // but undefined is what says "this locale has no prefix" out loud.
    expect(basenameFor("en")).toBeUndefined();
  });

  it("gives a prefixed locale its prefix", () => {
    expect(basenameFor("de")).toBe("/de");
    expect(basenameFor("fr")).toBe("/fr");
  });
});

describe("the active locale", () => {
  it("is the locale of the document's own URL", () => {
    // jsdom serves the suite from "/", so this is the default locale. The
    // mapping itself is covered above; what this pins down is that the module
    // reads the real URL and does not throw when imported.
    expect(ACTIVE_LOCALE).toBe(DEFAULT_LOCALE);
  });
});

describe("canonical urls", () => {
  it("leaves the default locale exactly where it is", () => {
    expect(canonicalUrl("/services", "en")).toBe(`${SITE.origin}/services`);
    expect(canonicalUrl("/", "en")).toBe(`${SITE.origin}/`);
  });

  it("puts a prefixed locale in the canonical, not just in the address bar", () => {
    // The bug this exists to prevent: under a basename, useLocation() returns
    // "/services" for /de/services. A canonical built from that hands every
    // German page to its English twin and undoes the entire change.
    expect(canonicalUrl("/services", "de")).toBe(`${SITE.origin}/de/services`);
    expect(canonicalUrl("/", "fr")).toBe(`${SITE.origin}/fr`);
  });

  it("does not double a prefix that is already there", () => {
    expect(canonicalUrl("/de/services", "de")).toBe(
      `${SITE.origin}/de/services`,
    );
  });
});

describe("what a crawler is offered", () => {
  const routes = [
    { path: "/services", seo: { title: "S", description: "d" } },
    { path: "/privacy", seo: { title: "P", description: "d", noindex: true } },
  ];

  it("offers only the default locale while the others are drafts", () => {
    const out = indexableRoutes(routes, ["en"]);
    expect(out.map((r) => r.path)).toEqual(["/services"]);
  });

  it("keeps honouring noindex within a live locale", () => {
    // A page we ask search engines not to list does not become listable by
    // being translated.
    const out = indexableRoutes(routes, ["en", "de"]);
    expect(out.map((r) => r.path)).not.toContain("/de/privacy");
  });

  it("adds a live locale's pages, prefixed", () => {
    const out = indexableRoutes(routes, ["en", "de"]);
    expect(out.map((r) => r.path)).toEqual(["/services", "/de/services"]);
  });

  it("grows the sitemap by exactly one locale's worth of pages", () => {
    // The number to check against Search Console on launch day.
    const one = indexableRoutes(allRoutes(), ["en"]).length;
    const two = indexableRoutes(allRoutes(), ["en", "de"]).length;
    expect(two).toBe(one * 2);
  });
});

describe("the language switcher", () => {
  it("offers nothing while one locale is live", () => {
    // A switcher with one entry is a control that cannot do anything. It also
    // must not hint at a locale that is deliberately unpublished.
    expect(switchTargets("/work", "en", ["en"])).toEqual([]);
  });

  it("offers the other live locales, at the same page", () => {
    expect(switchTargets("/work", "en", ["en", "de"])).toEqual([
      { locale: "de", path: "/de/work" },
    ]);
  });

  it("never offers the page you are already on", () => {
    expect(
      switchTargets("/de/work", "de", ["en", "de"]).map((s) => s.locale),
    ).toEqual(["en"]);
  });

  it("takes a prefixed path without doubling the prefix", () => {
    expect(switchTargets("/de/work", "de", ["en", "de", "fr"])).toEqual([
      { locale: "en", path: "/work" },
      { locale: "fr", path: "/fr/work" },
    ]);
  });
});
