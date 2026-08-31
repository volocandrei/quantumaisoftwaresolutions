import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Head management for the running app.
 *
 * This keeps the head correct during client-side navigation, when no new HTML
 * is fetched and the tags baked into the delivered file are no longer the ones
 * for the page being viewed.
 *
 * FIRST LOAD IS NOT THIS FILE'S JOB. scripts/prerender.mjs writes a static HTML
 * file per route at build time with that page's real title, description,
 * canonical and JSON-LD already in it, which is what crawlers and social
 * unfurlers read — they take the raw response and never run this code.
 *
 * Both sides read src/lib/routes.ts, so what a crawler is told and what a
 * visitor is told cannot drift apart.
 *
 * REMAINING LIMIT: the prerendered files carry a real <head> but the SPA shell
 * as <body>. A crawler that executes no JavaScript at all sees correct metadata
 * and an empty page. Google renders JS, so this is fine for search; if a
 * non-rendering consumer ever needs body content, that is the point to move to
 * real SSR rather than to extend this.
 */

// Lives in its own module so scripts/prerender.mjs can read it without
// importing React. Re-exported here because components already import it.
export { SITE } from "./site";
import { ACTIVE_LOCALE } from "./activeLocale";
import { LOCALE_TAGS, liveAlternates } from "./locale";
import { SITE, canonicalUrl } from "./site";

type Seo = {
  title: string;
  description: string;
  /** Page type for OpenGraph. Articles get published/section metadata. */
  kind?: "website" | "article";
  section?: string;
  published?: string;
  /** Extra JSON-LD to emit alongside the site-level graph. */
  schema?: Record<string, unknown>;
};

function tag(selector: string, create: () => HTMLElement): HTMLElement {
  const found = document.head.querySelector<HTMLElement>(selector);
  if (found) return found;
  const made = create();
  document.head.appendChild(made);
  return made;
}

function meta(attr: "name" | "property", key: string, content: string) {
  const el = tag(`meta[${attr}="${key}"]`, () => {
    const m = document.createElement("meta");
    m.setAttribute(attr, key);
    return m;
  });
  el.setAttribute("content", content);
}

export function useSeo({
  title,
  description,
  kind = "website",
  section,
  published,
  schema,
}: Seo) {
  const { pathname } = useLocation();

  useEffect(() => {
    const full =
      pathname === "/"
        ? `${SITE.short} — ${title}`
        : `${title} — ${SITE.short}`;
    const url = canonicalUrl(pathname, ACTIVE_LOCALE);

    document.title = full;

    // Correct in the prerendered bytes already; set here for `vite dev`, where
    // no prerendered file exists, and for parity with everything else in this
    // effect.
    document.documentElement.lang = LOCALE_TAGS[ACTIVE_LOCALE];

    meta("name", "description", description);
    meta("property", "og:title", full);
    meta("property", "og:description", description);
    meta("property", "og:type", kind);
    meta("property", "og:url", url);
    meta("property", "og:site_name", SITE.name);
    meta("name", "twitter:card", "summary_large_image");
    meta("name", "twitter:title", full);
    meta("name", "twitter:description", description);

    if (section) meta("property", "article:section", section);
    if (published) meta("property", "article:published_time", published);

    const canonical = tag('link[rel="canonical"]', () => {
      const l = document.createElement("link");
      l.rel = "canonical";
      return l;
    }) as HTMLLinkElement;
    canonical.href = url;

    /*
     * hreflang.
     *
     * Rebuilt rather than patched, because the set is a set: a stale <link>
     * left behind from the previous page advertises an alternate for a URL the
     * visitor has left. The selector is deliberately narrow — [hreflang] — so
     * it cannot take the RSS <link rel="alternate"> with it.
     *
     * Below two live locales this loop removes nothing and adds nothing, which
     * is what keeps the head identical to the pre-locale one.
     */
    for (const stale of document.head.querySelectorAll(
      'link[rel="alternate"][hreflang]',
    )) {
      stale.remove();
    }

    for (const alt of liveAlternates(pathname)) {
      const link = document.createElement("link");
      link.rel = "alternate";
      link.hreflang = alt.hreflang;
      link.href = `${SITE.origin}${alt.path}`;
      document.head.appendChild(link);
    }

    // Site-level graph on every page, plus whatever the page adds.
    const graph: Record<string, unknown>[] = [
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
        description,
        isPartOf: { "@id": `${SITE.origin}#org` },
      },
    ];

    if (schema) graph.push(schema);

    const ld = tag('script[data-seo="ld"]', () => {
      const s = document.createElement("script");
      s.type = "application/ld+json";
      s.setAttribute("data-seo", "ld");
      return s;
    });
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": graph,
    });
  }, [pathname, title, description, kind, section, published, schema]);
}
