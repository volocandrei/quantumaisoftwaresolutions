/**
 * Site-level constants and the public runtime configuration.
 *
 * Deliberately separate from useSeo.ts. These values are needed by
 * scripts/prerender.mjs at build time, and useSeo.ts imports React and
 * react-router-dom — pulling those into a Node build script to read three
 * strings would be absurd. A constants module has no dependencies and both
 * sides can import it freely.
 *
 * ---------------------------------------------------------------------------
 * ENVIRONMENT
 * ---------------------------------------------------------------------------
 * Everything readable here is PUBLIC. Vite inlines any variable prefixed
 * `VITE_` into the client bundle at build time, so a value in this file is a
 * value on the internet. Nothing secret may ever be added to it.
 *
 * The rule this codebase holds: if a value would be a problem in view-source,
 * it does not belong in a `VITE_` variable, and the feature that needs it
 * belongs behind a server endpoint. See docs/SECURITY.md.
 *
 * `readEnv` also has to work outside Vite, because the prerenderer and the test
 * suite import this module from plain Node where `import.meta.env` does not
 * exist. The optional-chain on `import.meta.env` is what makes that safe.
 */

import { localePath } from "./locale.ts";
import type { Locale } from "./locale.ts";

function readEnv(key: string, fallback: string): string {
  // Vite (browser + dev server).
  const viteEnv = (import.meta as { env?: Record<string, string | undefined> })
    .env;
  const fromVite = viteEnv?.[key];
  if (fromVite) return fromVite;

  // Node (prerender script, tests, CI).
  const fromNode =
    typeof process !== "undefined" ? process.env?.[key] : undefined;
  if (fromNode) return fromNode;

  return fallback;
}

/**
 * The intended production domain, once it is registered and pointed here.
 *
 * Kept as a named constant rather than inlined because two other things need to
 * be able to recognise it: `ORIGIN_IS_PLACEHOLDER` below, and the check in the
 * test suite. A magic string repeated in three places is a magic string that
 * will be updated in two.
 */
const INTENDED_DOMAIN = "https://quantumaisoftwaresolutions.com";

/**
 * The reserved address used until a real inbox is configured.
 *
 * example.com is IANA-reserved precisely so that a placeholder cannot collide
 * with somebody's real mailbox. That makes it a safe default and a useless
 * destination, which is the whole point of CONTACT_IS_PLACEHOLDER below.
 */
const PLACEHOLDER_EMAIL = "hello@example.com";

/**
 * The canonical origin, with no trailing slash.
 *
 * Baked into every canonical URL, OpenGraph tag, sitemap entry and the RSS
 * feed's self-link — which is why it is configurable rather than hardcoded. A
 * preview deployment that advertises the production domain as its canonical
 * has its pages de-duplicated away by a crawler, and a production deployment
 * that advertises a preview domain is worse.
 *
 * RESOLUTION ORDER, and the middle step is the point:
 *
 *   1. VITE_SITE_ORIGIN — set this per environment. It always wins.
 *   2. The deployment's own production hostname, where the platform tells us
 *      what it is.
 *   3. INTENDED_DOMAIN.
 *
 * Step 2 exists because step 3 was actively harmful rather than merely
 * incomplete. The site was live and serving, and every page on it declared a
 * canonical URL on a hostname that did not resolve at all — no DNS record, not
 * a 404. A canonical pointing at a non-existent host tells a crawler that the
 * authoritative copy of the page it is reading is somewhere it cannot fetch,
 * which is a far worse instruction than giving no canonical at all. The same
 * string was in all sixty-five sitemap entries, in every og:url, and in the
 * feed's self-link.
 *
 * Falling back to the real deployment hostname makes the shipped site
 * self-consistent and indexable by default, and it is self-correcting: the day
 * a custom domain is pointed here and VITE_SITE_ORIGIN is set, step 1 takes
 * over and nothing else changes.
 *
 * VERCEL_PROJECT_PRODUCTION_URL is the stable production hostname rather than
 * the per-deployment one — VERCEL_URL changes on every push and would make each
 * deployment claim a different canonical, which is the de-duplication problem
 * above in a new costume. See vite.config.ts for how it reaches the browser
 * bundle, since it carries no VITE_ prefix of its own.
 */
function resolveOrigin(): string {
  const explicit = readEnv("VITE_SITE_ORIGIN", "");
  if (explicit) return explicit;

  const platformHost = readEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
  if (platformHost) {
    return platformHost.startsWith("http")
      ? platformHost
      : `https://${platformHost}`;
  }

  return INTENDED_DOMAIN;
}

const ORIGIN = resolveOrigin().replace(/\/+$/, "");

/**
 * True while the site is still advertising a domain nobody has confirmed.
 *
 * Exported so the build can say so out loud rather than shipping quietly. A
 * placeholder that is only recorded in a comment is a placeholder that ships.
 */
export const ORIGIN_IS_PLACEHOLDER = ORIGIN === INTENDED_DOMAIN;

export const SITE = {
  name: "QuantumAISoftwareSolutions",
  short: "Quantum AI",
  origin: ORIGIN,
  tagline: "Intelligent systems, software and automation.",

  /**
   * Where the enquiry form posts.
   *
   * Empty by default, which puts the form into its documented degraded mode:
   * it validates, it tells the visitor plainly that submission is not yet
   * wired, and it does not silently pretend to have sent anything. See
   * src/pages/Contact.tsx and docs/CONFIGURATION.md.
   */
  formEndpoint: readEnv("VITE_CONTACT_ENDPOINT", ""),

  /**
   * A public address a visitor can use while the form has no transport. Also
   * the fallback shown if a submission fails.
   *
   * TODO — replace with the real address before launch.
   */
  contactEmail: readEnv("VITE_CONTACT_EMAIL", PLACEHOLDER_EMAIL),
} as const;

/**
 * True while no real address has been configured.
 *
 * Exported for the same reason as ORIGIN_IS_PLACEHOLDER, and it matters more.
 * The two form failure paths offered this address as the way to reach us, and
 * one of them opened the visitor's mail client addressed to it — so somebody
 * who wrote out an enquiry, watched their mail client open, and pressed send
 * had every reason to believe they had contacted us. example.com is reserved by
 * the IANA and accepts nothing. It bounces, and the bounce goes to them.
 *
 * A dead end the visitor can see is recoverable. A dead end dressed as a
 * working route is not, because they never come back to check.
 */
export const CONTACT_IS_PLACEHOLDER = SITE.contactEmail === PLACEHOLDER_EMAIL;

/**
 * True when the enquiry form has somewhere to post to.
 *
 * Read by the contact page so the UI can be honest about its own state rather
 * than showing a submit button that does nothing.
 */
export const FORM_ENABLED = SITE.formEndpoint.length > 0;

/**
 * The absolute, canonical URL of a page in a locale.
 *
 * Takes a path in any locale, so a caller cannot produce /de/de/services by
 * passing something already prefixed. Lives here rather than in useSeo.ts
 * because scripts/prerender.mjs needs the identical answer and cannot import
 * React — and a canonical the crawler sees differing from the one the visitor
 * sees is the exact failure this file's neighbours exist to prevent.
 */
export function canonicalUrl(path: string, locale: Locale): string {
  return `${SITE.origin}${localePath(path, locale)}`;
}
