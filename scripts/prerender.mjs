/**
 * STATIC HEAD PRERENDER + SITEMAP
 *
 * THE PROBLEM THIS SOLVES
 * -----------------------
 * lib/useSeo.ts writes correct per-page metadata, but it writes it *after*
 * JavaScript runs. Google renders JS and sees it. Nothing else does: every
 * social-card unfurler (Slack, LinkedIn, X, iMessage, WhatsApp) and every
 * simpler crawler reads the raw HTML response and stops there. For a site whose
 * entire /ai and /insights architecture exists to earn search traffic, shipping
 * one generic <head> to all 39 URLs is a hard ceiling on the whole strategy.
 *
 * THE APPROACH
 * ------------
 * Rather than pull in a headless browser to render React at build time, this
 * writes one static HTML file per route: the same built SPA shell, with the
 * block between the SEO:START / SEO:END markers replaced by that page's real
 * title, description, canonical, OpenGraph, Twitter and JSON-LD.
 *
 * The body is still the SPA shell, so React hydrates and the page behaves
 * exactly as before. What changes is that the *first byte* of every URL now
 * carries the truth about that URL.
 *
 * Costs nothing at runtime, adds no dependency, and takes milliseconds — a
 * headless-browser prerender would buy server-rendered body content on top,
 * which matters for crawlers that do not execute JS at all. If that becomes a
 * requirement, this is the point to replace with SSR.
 *
 * Route data comes from src/lib/routes.ts — the same module the running app
 * reads — so a page and its static head cannot disagree. Node 24 strips
 * TypeScript natively, which is what makes importing it here possible.
 *
 * DEPLOY REQUIREMENT
 * ------------------
 * The host must serve directory index files (`/services/llm-os/` →
 * `/services/llm-os/index.html`). Vercel, Netlify and Cloudflare Pages all do
 * by default. This also removes the need for a catch-all SPA rewrite on every
 * known route — only genuinely unknown URLs need to fall through to the 404.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { ALIASES, allRoutes, STATIC_SEO } from "../src/lib/routes.ts";
import { INSIGHTS } from "../src/data/knowledge.ts";
import { cardName } from "./lib/og-name.mjs";
import {
  DEFAULT_LOCALE,
  LIVE_LOCALES,
  LOCALES,
  LOCALE_TAGS,
  OG_LOCALES,
  indexableRoutes,
  isLive,
  liveAlternates,
  localePath,
  stripLocale,
} from "../src/lib/locale.ts";
import {
  CONTACT_IS_PLACEHOLDER,
  ORIGIN_IS_PLACEHOLDER,
  SITE,
  canonicalUrl,
} from "../src/lib/site.ts";

const DIST = "dist";
const SHELL = join(DIST, "index.html");
const START = "<!-- SEO:START";
const END = "<!-- SEO:END -->";

/** Attribute-safe. The descriptions contain quotes, dashes and ampersands. */
function attr(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/** JSON-LD is script content, so only the closing-tag sequence is dangerous. */
function ld(value) {
  return JSON.stringify(value).replaceAll("</", "<\\/");
}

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
function crumbsFor(path, title, locale) {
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

function headFor(path, seo, locale) {
  const url = canonicalUrl(path, locale);
  const full =
    path === "/"
      ? `${SITE.short} — ${seo.title}`
      : `${seo.title} — ${SITE.short}`;
  /*
   * The page's own share card, where one has been generated.
   *
   * Every URL used to unfurl with the same image: a link to an article, a link
   * to a service and a link to the homepage looked identical in Slack, on
   * LinkedIn and on X. The card is the entire advertisement for a link, and it
   * was saying nothing about what was behind it.
   *
   * Checked on disk rather than assumed, so a partial or skipped run of
   * `npm run og:pages` degrades to the old single card instead of pointing at a
   * 404 — which unfurls worse than the generic image it replaced. See that
   * script for why it is not part of the build.
   */
  const card = `public/og/${cardName(path)}.jpg`;
  const hasCard = existsSync(card);
  const ogImage = hasCard
    ? `${SITE.origin}/og/${cardName(path)}.jpg`
    : `${SITE.origin}/og-default.png`;

  const graph = [
    {
      "@type": "Organization",
      "@id": `${SITE.origin}#org`,
      name: SITE.name,
      alternateName: SITE.short,
      url: SITE.origin,
      description: SITE.tagline,
    },
    {
      "@type": "WebPage",
      "@id": `${url}#page`,
      url,
      name: full,
      description: seo.description,
      isPartOf: { "@id": `${SITE.origin}#org` },
    },
  ];

  // Page-specific structured data (Service, Article, HowTo, DefinedTermSet)
  // joins the site-level graph, so rich-result eligibility does not depend on
  // the crawler executing JavaScript.
  if (seo.schema) graph.push(seo.schema);

  // Breadcrumbs, where the path is deep enough for them to say anything.
  const crumbs = crumbsFor(path, seo.title, locale);
  if (crumbs) graph.push(crumbs);

  const tags = [
    `<title>${attr(full)}</title>`,
    `<meta name="description" content="${attr(seo.description)}" />`,
    `<link rel="canonical" href="${attr(url)}" />`,
    // Feed discovery. A reader, a bot or a browser extension finds /feed.xml
    // from any page rather than only from /insights, which is what this link
    // relation is for.
    `<link rel="alternate" type="application/rss+xml" title="${attr(`${SITE.short} — Insights`)}" href="${attr(`${SITE.origin}/feed.xml`)}" />`,
    `<meta property="og:site_name" content="${attr(SITE.name)}" />`,
    `<meta property="og:type" content="${seo.kind ?? "website"}" />`,
    `<meta property="og:url" content="${attr(url)}" />`,
    `<meta property="og:title" content="${attr(full)}" />`,
    `<meta property="og:description" content="${attr(seo.description)}" />`,
    // og:image
    //
    // Previously absent while twitter:card claimed summary_large_image, which
    // renders as an empty grey panel on X, Slack and LinkedIn — worse than a
    // plain text card. The image is generated by scripts/make-og.mjs.
    //
    // Absolute URL, and it has to be: relative og:image values are not resolved
    // by most unfurlers, which fetch the page and read the tag without a base.
    `<meta property="og:image" content="${attr(ogImage)}" />`,
    `<meta property="og:image:type" content="${hasCard ? "image/jpeg" : "image/png"}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${attr(hasCard ? `${seo.title} — ${SITE.short}` : `${SITE.short} — ${SITE.tagline}`)}" />`,
    `<meta property="og:locale" content="${attr(OG_LOCALES[locale])}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${attr(full)}" />`,
    `<meta name="twitter:description" content="${attr(seo.description)}" />`,
    `<meta name="twitter:image" content="${attr(ogImage)}" />`,
  ];

  if (seo.section) {
    tags.push(
      `<meta property="article:section" content="${attr(seo.section)}" />`,
    );
  }
  // A draft locale is not for crawlers. The page is written and served — a
  // reviewer needs to be able to open it — but it renders untranslated prose,
  // which is duplicate content wearing another URL.
  if (seo.noindex || !isLive(locale)) {
    tags.push(`<meta name="robots" content="noindex, follow" />`);
  }

  for (const alt of liveAlternates(path)) {
    tags.push(
      `<link rel="alternate" hreflang="${attr(alt.hreflang)}" href="${attr(`${SITE.origin}${alt.path}`)}" />`,
    );
  }

  tags.push(
    `<script type="application/ld+json" data-seo="ld">${ld({
      "@context": "https://schema.org",
      "@graph": graph,
    })}</script>`,
  );

  return tags.map((tag) => `    ${tag}`).join("\n");
}

/* --- run ------------------------------------------------------------------ */

let shell;
try {
  shell = readFileSync(SHELL, "utf8");
} catch {
  console.error(
    "prerender — dist/index.html not found. Run the Vite build first.",
  );
  process.exit(1);
}

const start = shell.indexOf(START);
const end = shell.indexOf(END);

if (start === -1 || end === -1) {
  console.error(
    "prerender — SEO:START / SEO:END markers missing from the built shell.\n" +
      "  index.html must keep them; without them there is nothing to replace and\n" +
      "  every route would ship the homepage's metadata.",
  );
  process.exit(1);
}

const before = shell.slice(0, start);
const after = shell.slice(end + END.length);

/**
 * The shell's own <html lang>, per locale.
 *
 * `before` is everything up to the SEO marker, which includes the opening
 * <html> tag from index.html. Rewriting it here is what puts the right language
 * in the served bytes rather than leaving it to useSeo after hydration — which
 * is too late for a crawler and for the browser's own text handling.
 */
function shellFor(locale) {
  return before.replace(
    '<html lang="en"',
    `<html lang="${LOCALE_TAGS[locale]}"`,
  );
}

const routes = allRoutes();
let written = 0;

for (const locale of LOCALES) {
  const head = shellFor(locale);

  for (const { path, seo } of routes) {
    const at = localePath(path, locale);
    const html = `${head}${headFor(path, seo, locale).trimStart()}${after}`;
    const target =
      at === "/" ? join(DIST, "index.html") : join(DIST, at, "index.html");
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, html);
    written += 1;
  }
}

// The 404 is written as a plain file rather than a directory, which is the
// filename most static hosts look for when nothing matches — and once, in the
// default locale, because a static host serves a single root 404.html.
writeFileSync(
  join(DIST, "404.html"),
  `${shellFor(DEFAULT_LOCALE)}${headFor("/404", STATIC_SEO["/404"], DEFAULT_LOCALE).trimStart()}${after}`,
);

/* --- alias stubs -----------------------------------------------------------
   Aliases are not in `allRoutes()` and so are neither indexed nor listed in the
   sitemap — only the canonical URL is offered to a crawler. But they still need
   a file on disk, because relying on the host's SPA fallback would make a
   direct request to /services/ai-software depend on configuration this
   repository does not own.

   Each stub is the ordinary SPA shell — React Router redirects on hydration —
   plus a canonical pointing at the target and a meta refresh so the redirect
   still happens with JavaScript disabled. Both are marked noindex, which is the
   correct signal for a URL that is deliberately a duplicate. */

let aliases = 0;

for (const [from, to] of Object.entries(ALIASES)) {
  const head = [
    `    <title>Redirecting — ${attr(SITE.name)}</title>`,
    `    <meta name="robots" content="noindex, follow" />`,
    `    <link rel="canonical" href="${attr(`${SITE.origin}${to}`)}" />`,
    `    <meta http-equiv="refresh" content="0; url=${attr(to)}" />`,
    "",
  ].join("\n");

  const target = join(DIST, from, "index.html");
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${before}${head}${after}`);
  aliases += 1;
}

/* --- sitemap + robots ----------------------------------------------------- */

/* Live locales only. A draft locale's files exist on disk so they can be
   reviewed, and are offered to nobody — not to a crawler through the sitemap,
   and not to an agent through llms.txt, which are the same judgement. */
const indexable = indexableRoutes(routes, LIVE_LOCALES);
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemap.org/schemas/sitemap/0.9">'.replace(
    "www.sitemap.org",
    "www.sitemaps.org",
  ),
  ...indexable.map(({ path, seo }) =>
    [
      "  <url>",
      `    <loc>${attr(`${SITE.origin}${path}`)}</loc>`,
      `    <priority>${(seo.priority ?? 0.5).toFixed(1)}</priority>`,
      "  </url>",
    ].join("\n"),
  ),
  "</urlset>",
  "",
].join("\n");

writeFileSync(join(DIST, "sitemap.xml"), sitemap);

/* --- the feed -------------------------------------------------------------
   /feed.xml — the seventeen insights, as RSS 2.0.

   WHY RSS 2.0 AND NOT ATOM. Atom is the stricter and generally better format,
   and it requires an <updated> timestamp on every entry. Article.published is
   still "TODO" across the board, so an Atom feed could only be produced by
   inventing seventeen publication dates — which is the one thing the content
   layer of this site refuses to do. RSS 2.0 makes <pubDate> optional, so the
   feed is valid without them.

   The consequence is real and worth stating: a dateless feed sorts arbitrarily
   in most readers. That is the honest cost of not having published yet, and it
   corrects itself — <pubDate> is emitted per item as soon as `published` holds
   something a Date can parse, with no further change here.

   lastBuildDate is a genuine fact rather than a stand-in: it is when this build
   ran, which is exactly what the element means.
   ------------------------------------------------------------------------- */

const feedItems = INSIGHTS.map((article) => {
  const link = `${SITE.origin}/insights/${article.slug}`;
  const stamp = Date.parse(article.published);
  return [
    "  <item>",
    `    <title>${attr(article.title)}</title>`,
    `    <link>${attr(link)}</link>`,
    `    <guid isPermaLink="true">${attr(link)}</guid>`,
    `    <description>${attr(article.standfirst)}</description>`,
    `    <category>${attr(article.topic)}</category>`,
    ...(Number.isNaN(stamp)
      ? []
      : [`    <pubDate>${new Date(stamp).toUTCString()}</pubDate>`]),
    "  </item>",
  ].join("\n");
});

writeFileSync(
  join(DIST, "feed.xml"),
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "<channel>",
    `  <title>${attr(`${SITE.short} — Insights`)}</title>`,
    `  <link>${attr(`${SITE.origin}/insights`)}</link>`,
    `  <description>${attr(STATIC_SEO["/insights"].description)}</description>`,
    "  <language>en</language>",
    `  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>`,
    `  <atom:link href="${attr(`${SITE.origin}/feed.xml`)}" rel="self" type="application/rss+xml" />`,
    ...feedItems,
    "</channel>",
    "</rss>",
    "",
  ].join("\n"),
);

writeFileSync(
  join(DIST, "robots.txt"),
  [
    "User-agent: *",
    "Allow: /",
    "",
    `Sitemap: ${SITE.origin}/sitemap.xml`,
    "",
  ].join("\n"),
);

/* --- llms.txt --------------------------------------------------------------
   An agent-readable index of the site, at /llms.txt.

   WHAT IT IS. A proposed convention (llmstxt.org) for the same problem
   robots.txt solved for crawlers: a model reading a page gets navigation,
   cookie banners and markup noise along with the content, and has a context
   window to spend. A single markdown file listing what exists and what each
   page is for costs one request and no parsing.

   IT IS A CONVENTION, NOT A STANDARD. It is not ratified, and no crawler is
   obliged to read it. It is here because the cost is one generated file, the
   audit tooling has started checking for it, and a company that sells AI
   systems and does not publish an agent-readable index of its own site is
   making an argument it does not believe.

   GENERATED, NOT WRITTEN, and that is the point. Hand-maintaining a list of
   fifty-six URLs alongside a sitemap that is already generated from the route
   table guarantees the two disagree within a month — and the one nobody looks
   at is the one that rots. Titles and descriptions here are the same strings
   the <head> and the sitemap use, from src/lib/routes.ts.

   Noindex routes are excluded on the same reasoning as the sitemap: a URL we
   are asking search engines not to list is not one to hand an agent either. */

/* Order is editorial. An agent reads top-down and its context is finite, so
   the sections are ranked by what someone is most likely to have come for,
   not alphabetically. A segment absent here still appears, after these. */
const SEGMENT_ORDER = [
  ["", "Start here"],
  ["services", "Services"],
  ["technology", "Technology"],
  ["ai", "AI reference"],
  ["process", "How we work"],
  ["work", "Work"],
  ["insights", "Insights"],
  ["about", "About"],
  ["faq", "Questions"],
  ["contact", "Contact"],
];

/*
 * `indexableRoutes` hands back paths with a locale prefix attached — /de/services
 * next to /services. A locale prefix is not a topic, so it has to come off before
 * segmenting or every German page piles into one catch-all "de" group instead of
 * sitting inside Services, Technology and the rest next to their English twins.
 */
function segmentOf(path) {
  const bare = stripLocale(path);
  return bare === "/" ? "" : bare.split("/")[1];
}

function buildLlmsTxt(entries) {
  const bySegment = new Map();
  for (const { path, seo } of entries) {
    const key = segmentOf(path);
    if (!bySegment.has(key)) bySegment.set(key, []);
    bySegment.get(key).push({ path, seo });
  }

  const known = new Set(SEGMENT_ORDER.map(([k]) => k));
  const ordered = [
    ...SEGMENT_ORDER.filter(([k]) => bySegment.has(k)),
    ...[...bySegment.keys()]
      .filter((k) => !known.has(k))
      .sort()
      .map((k) => [
        k,
        k.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()),
      ]),
  ];

  const lines = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.tagline}`,
    "",
    "We design and engineer AI systems, intelligent software and automation,",
    "and hand them over running. This file is a map of the site for automated",
    "readers; every link below is a real page with the description its own",
    "<head> carries.",
    "",
  ];

  for (const [key, label] of ordered) {
    const group = bySegment.get(key);
    if (!group || group.length === 0) continue;

    // Shallow before deep, so an index page introduces the pages beneath it.
    group.sort(
      (a, b) =>
        a.path.split("/").length - b.path.split("/").length ||
        a.path.localeCompare(b.path),
    );

    lines.push(`## ${label}`, "");
    for (const { path, seo } of group) {
      lines.push(`- [${seo.title}](${SITE.origin}${path}): ${seo.description}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

writeFileSync(join(DIST, "llms.txt"), buildLlmsTxt(indexable));

console.log(
  `prerender — ${written} routes + ${aliases} alias stubs + 404.html, ` +
    `sitemap.xml (${indexable.length} urls), robots.txt, feed.xml, llms.txt`,
);

/*
 * Say it out loud, at the end, where it cannot be missed.
 *
 * Every canonical, og:url, sitemap entry and the feed's self-link is built from
 * this one string. When it is still the unconfirmed domain, the build has just
 * written that hostname into sixty-five sitemap entries and every page head —
 * so this is the last moment anyone can notice before it ships.
 *
 * A comment in site.ts said the same thing and the placeholder shipped anyway,
 * twice. Warnings that only exist in source are warnings nobody reads.
 */
if (ORIGIN_IS_PLACEHOLDER) {
  console.warn(
    `
  ⚠  SITE ORIGIN IS UNCONFIRMED — ${SITE.origin}
` +
      `     Every canonical URL, og:url, sitemap entry and the feed self-link
` +
      `     now points there. Set VITE_SITE_ORIGIN to the real domain.
`,
  );
}

if (CONTACT_IS_PLACEHOLDER) {
  console.warn(
    `
  ⚠  NO CONTACT ADDRESS IS CONFIGURED
` +
      `     The enquiry form will tell visitors plainly that nothing was sent
` +
      `     rather than opening a mail client addressed to a reserved domain.
` +
      `     Set VITE_CONTACT_EMAIL to a real inbox.
`,
  );
}
