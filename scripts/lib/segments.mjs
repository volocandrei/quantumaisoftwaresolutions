/**
 * PATH-DERIVED HELPERS FOR THE PRERENDERER
 *
 * `crumbsFor` and `segmentOf` used to live inline in scripts/prerender.mjs.
 * Both turned out to carry latent locale bugs, found in review rather than by
 * a test: walking a `/de`-prefixed path for a lookup keyed on bare paths only
 * (`crumbsFor`), and de-slugifying a locale prefix into a llms.txt topic
 * heading instead of stripping it first (`segmentOf`). Neither failure throws
 * or produces invalid HTML — the build succeeds and ships the wrong string —
 * which is exactly the class of defect that survives a green build and needs
 * a test written directly against the function, following the precedent of
 * `src/__tests__/routes.test.ts`, which tests `routes.ts` rather than running
 * the build. See `src/__tests__/segments.test.ts`.
 *
 * Extracted mechanically: same behaviour, same names, no redesign. Kept under
 * `scripts/lib/` rather than `src/lib/` for the same reason as the neighbour
 * this file is modelled on, `scripts/lib/og-name.mjs` — this is a build-time
 * concern, and putting it under `src/lib/` would wrongly imply the browser
 * bundle needs it too.
 *
 * Relative imports of a `.ts` module need the explicit extension here: Node's
 * native TypeScript stripping (what lets scripts/prerender.mjs import
 * src/lib/routes.ts directly, with no build step) resolves specifiers the
 * same way `node` always has, which is not the extensionless resolution a
 * bundler gives `import "./routes"`.
 */
import { STATIC_SEO } from "../../src/lib/routes.ts";
import { SITE, canonicalUrl } from "../../src/lib/site.ts";
import { stripLocale } from "../../src/lib/locale.ts";

/**
 * Human-readable crumbs for a path.
 *
 * Derived from the URL rather than maintained by hand, so it cannot drift from
 * the route table. Segment titles come from STATIC_SEO where a page exists at
 * that level — `/technology` and `/ai` both do — and fall back to a
 * de-slugified label where one does not.
 *
 * A single-segment path gets no breadcrumb at all: a two-item trail of
 * "Home > About" is markup for no information.
 *
 * The path walked for segment titles is always the bare, unlocalised one —
 * `STATIC_SEO` is keyed on bare paths, so walking a `/de`-prefixed path would
 * miss every lookup and de-slugify the locale segment itself into a crumb
 * reading "De". Only each `item.url` is localised, via `canonicalUrl`, so the
 * trail's names and its URLs agree with the rest of this page's own `url` and
 * `WebPage` entry without corrupting either.
 */
export function crumbsFor(path, title, locale) {
  if (path === "/") return null;

  const segments = path.split("/").filter(Boolean);
  if (segments.length < 2) return null;

  const items = [{ name: SITE.short, url: canonicalUrl("/", locale) }];
  let walked = "";

  for (const [i, segment] of segments.entries()) {
    walked += `/${segment}`;
    const last = i === segments.length - 1;
    items.push({
      name: last
        ? title
        : (STATIC_SEO[walked]?.title ??
          segment.replaceAll("-", " ").replace(/^./, (c) => c.toUpperCase())),
      url: canonicalUrl(walked, locale),
    });
  }

  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * The top-level topic a path belongs to, for grouping llms.txt.
 *
 * `indexableRoutes` hands back paths with a locale prefix attached — /de/services
 * next to /services. A locale prefix is not a topic, so it has to come off before
 * segmenting or every German page piles into one catch-all "de" group instead of
 * sitting inside Services, Technology and the rest next to their English twins.
 */
export function segmentOf(path) {
  const bare = stripLocale(path);
  return bare === "/" ? "" : bare.split("/")[1];
}
