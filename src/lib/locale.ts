/**
 * LOCALES
 *
 * English at the root, German and French on a path prefix.
 *
 * ── WHY ENGLISH IS NOT PREFIXED ─────────────────────────────────────────────
 *
 * Moving the existing pages to /en/ would change all sixty-seven URLs at once.
 * Every one of them is already canonical somewhere: in sitemap.xml, in
 * feed.xml, in llms.txt, in sixty-five Open Graph cards named after their
 * paths, and in whatever has begun to index them. A redirect can carry a link
 * across, but it cannot carry back the weeks of indexing that would be spent
 * re-establishing pages that were already fine.
 *
 * So the default locale is the site as it stands, and the other two are added
 * beside it. Nothing that exists today moves.
 *
 * ── WHY `de` AND `fr`, NOT `de-DE` AND `fr-FR` ──────────────────────────────
 *
 * The market these were chosen for is DACH and French-speaking Europe, and
 * both are several countries. `de-DE` tells a crawler the page is for Germany,
 * which leaves Austria and Switzerland without an alternate; `fr-FR` does the
 * same to Belgium and Switzerland. The bare language code covers all of them,
 * which is what is wanted until there is a reason to write different copy for
 * one country than for another — at which point the region can be added
 * without invalidating anything here.
 *
 * ── WHAT THIS FILE IS AND IS NOT ────────────────────────────────────────────
 *
 * It is the mapping between a path and a locale, in both directions, and
 * nothing else. No content, no strings, no React. The prerenderer runs it under
 * Node and the browser runs it in the bundle, so it stays free of both.
 */

export const LOCALES = ["en", "de", "fr"] as const;

export type Locale = (typeof LOCALES)[number];

/** The locale served without a path prefix. */
export const DEFAULT_LOCALE: Locale = "en";

/** Locales that carry a prefix, in the order they should be listed. */
export const PREFIXED_LOCALES: readonly Locale[] = LOCALES.filter(
  (l) => l !== DEFAULT_LOCALE,
);

/**
 * What each locale calls itself.
 *
 * Endonyms rather than English names: a language switcher that says "German"
 * to a German speaker is written for somebody else.
 */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  de: "Deutsch",
  fr: "Français",
};

/**
 * The `hreflang` value for each locale, and the BCP-47 tag for `<html lang>`.
 * Identical today; separate constants because they answer different questions
 * and will diverge the moment a region is added.
 */
export const LOCALE_TAGS: Record<Locale, string> = {
  en: "en",
  de: "de",
  fr: "fr",
};

/**
 * The `og:locale` value for each locale.
 *
 * Separate from LOCALE_TAGS because the two answer different questions. Open
 * Graph wants language_TERRITORY and treats the territory as a rendering hint;
 * hreflang wants a bare tag, where a territory would be a claim that this page
 * is for Germany and would leave Austria and Switzerland without an alternate.
 * Writing `de_DE` here costs nothing and `de-DE` there would cost coverage.
 */
export const OG_LOCALES: Record<Locale, string> = {
  en: "en_GB",
  de: "de_DE",
  fr: "fr_FR",
};

const PREFIX_RE = new RegExp(`^/(${PREFIXED_LOCALES.join("|")})(?=/|$)`);

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/**
 * The locale a path is served in.
 *
 * Anything without a known prefix is the default locale, including paths that
 * do not exist — a 404 is served in English rather than in nothing.
 */
export function localeFromPath(path: string): Locale {
  const m = PREFIX_RE.exec(path);
  return m && isLocale(m[1]) ? m[1] : DEFAULT_LOCALE;
}

/**
 * The path with any locale prefix removed, always beginning with "/".
 *
 * `/de/services/llm-os` → `/services/llm-os`
 * `/de`                 → `/`
 */
export function stripLocale(path: string): string {
  const bare = path.replace(PREFIX_RE, "");
  return bare === "" ? "/" : bare;
}

/**
 * The same page in another locale.
 *
 * Takes any path, in any locale, so callers never have to strip first — the
 * one-argument form is what a language switcher needs and the two-argument
 * form is what the prerenderer needs, and they must not be able to disagree.
 */
export function localePath(path: string, locale: Locale): string {
  const bare = stripLocale(path);
  if (locale === DEFAULT_LOCALE) return bare;
  return bare === "/" ? `/${locale}` : `/${locale}${bare}`;
}

/**
 * Every alternate for a page, for the `hreflang` block.
 *
 * Includes the page's own locale: a set of alternates that omits the current
 * page is a common and quiet mistake — the spec expects each page in a set to
 * list every page in that set, itself included, or crawlers may treat the
 * relationship as unconfirmed.
 *
 * `x-default` points at the default locale rather than at a language selector,
 * because there is no selector page here and English is what an unmatched
 * visitor should be given.
 */
export function alternates(path: string): { hreflang: string; path: string }[] {
  const bare = stripLocale(path);
  return [
    ...LOCALES.map((l) => ({
      hreflang: LOCALE_TAGS[l],
      path: localePath(bare, l),
    })),
    { hreflang: "x-default", path: localePath(bare, DEFAULT_LOCALE) },
  ];
}

/* --- The launch gate ------------------------------------------------------ */

/**
 * Whether a locale is published.
 *
 * The infrastructure for German and French is complete before their content
 * is. A page that renders English prose under /de is fine for a visitor who
 * asked for it and wrong to hand a crawler: it is duplicate content, and an
 * hreflang pointing at it promises a translation that does not exist. Both
 * failure modes land on the pages that are already ranking.
 *
 * So the pages are built and served, and nothing crawler-facing mentions them
 * until this says otherwise. Launching a locale is this one field.
 */
export const LOCALE_STATUS: Record<Locale, "live" | "draft"> = {
  en: "live",
  de: "draft",
  fr: "draft",
};

export const LIVE_LOCALES: readonly Locale[] = LOCALES.filter(
  (l) => LOCALE_STATUS[l] === "live",
);

export function isLive(locale: Locale): boolean {
  return LOCALE_STATUS[locale] === "live";
}

/**
 * The router prefix for a locale, or nothing for the unprefixed default.
 *
 * Passed straight to <BrowserRouter basename>, which is what makes every
 * existing <Link to="/x"> resolve inside the current locale without being
 * touched.
 */
export function basenameFor(locale: Locale): string | undefined {
  return locale === DEFAULT_LOCALE ? undefined : `/${locale}`;
}

/**
 * The alternates that may actually be published, for the `hreflang` block.
 *
 * Empty below two live locales, and that emptiness is the point: a set of one
 * says nothing a canonical does not already say, and emitting it would change
 * the head of every existing page for no gain.
 *
 * `live` is a parameter rather than a direct read of LIVE_LOCALES so the
 * behaviour can be tested at every stage of a launch without a test that
 * starts failing on the day German ships.
 */
export function liveAlternates(
  path: string,
  live: readonly Locale[] = LIVE_LOCALES,
): { hreflang: string; path: string }[] {
  if (live.length < 2) return [];

  const bare = stripLocale(path);
  return [
    ...live.map((l) => ({
      hreflang: LOCALE_TAGS[l],
      path: localePath(bare, l),
    })),
    { hreflang: "x-default", path: localePath(bare, DEFAULT_LOCALE) },
  ];
}

/**
 * Every URL that may be listed for a crawler or an agent, across live locales.
 *
 * One list feeds sitemap.xml and llms.txt, which is what stops the two
 * disagreeing — and a URL asked to stay out of the index does not earn its way
 * back in by being translated, so `noindex` is checked before the locale is.
 *
 * Typed structurally rather than importing RouteEntry, so this module keeps its
 * promise of depending on nothing: routes.ts imports eleven content files.
 */
export function indexableRoutes<
  T extends { path: string; seo: { noindex?: boolean } },
>(routes: readonly T[], live: readonly Locale[] = LIVE_LOCALES): T[] {
  const out: T[] = [];

  for (const locale of live) {
    for (const route of routes) {
      if (route.seo.noindex) continue;
      out.push({ ...route, path: localePath(route.path, locale) });
    }
  }

  return out;
}

/**
 * Where the language switcher can send somebody, from where they are.
 *
 * Excludes the current locale, because an entry that reloads the same page is
 * a control that does nothing, and excludes draft locales, because a switcher
 * is the one place a visitor could otherwise discover an unpublished
 * translation and conclude the site is half-built.
 */
export function switchTargets(
  path: string,
  current: Locale,
  live: readonly Locale[] = LIVE_LOCALES,
): { locale: Locale; path: string }[] {
  if (live.length < 2) return [];

  const bare = stripLocale(path);
  return live
    .filter((l) => l !== current)
    .map((l) => ({ locale: l, path: localePath(bare, l) }));
}
