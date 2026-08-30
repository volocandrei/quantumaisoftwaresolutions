# Multi-locale Infrastructure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Serve the site at `/de/...` and `/fr/...` with correct routing, `<head>`, prerendered files and a language switcher, while the German and French pages stay invisible to crawlers until their content is translated.

**Architecture:** `src/lib/locale.ts` already maps paths to locales. This plan makes three things consume it: the router (via `basename`, chosen once at bootstrap, so no link call site changes), the `<head>` (canonical, `og:locale`, `hreflang`, `<html lang>`), and the prerenderer (one static file per locale per route). A `LOCALE_STATUS` gate keeps everything crawler-facing off until a locale is declared live.

**Tech Stack:** React 19, React Router 7, TypeScript 7 (strict), Vite 8, Vitest 4, Node 24 (native TS stripping in build scripts).

**Spec:** `docs/superpowers/specs/2026-08-30-multi-locale-design.md`

## Global Constraints

- **This directory is not a git repository.** Every task ends with a checkpoint step running `npm run typecheck && npx vitest run`. If a repo is initialised first, the checkpoint is also the commit point and the given `git commit` line applies; otherwise skip the commit and keep the verification.
- **No new dependencies.** Everything here is standard library, React Router and the existing toolchain.
- **Node `>=24.0.0`** — build scripts import `.ts` modules directly and rely on native type stripping. Do not add a compile step for `scripts/`.
- **`src/lib/locale.ts` stays free of React and of content.** It is imported by the browser bundle and by `scripts/prerender.mjs` under Node. No JSX, no imports from `src/data/`, no `window` at module scope.
- **The default locale is `en` and is never prefixed.** `localePath(path, "en") === path` for every route — this is already asserted by an existing test and must keep passing.
- **The no-op property:** while `en` is the only live locale, the emitted HTML for the sixty-seven existing routes must be byte-identical to what is emitted today. No `hreflang`, no `x-default`, no new sitemap entries, no changed canonical.
- **Copy rules for all German and French strings:** no invented facts, no marketing filler ("cutting-edge", "leverage", "revolutionary"). Formal register in German (`Sie`, not `du`). Every string is site furniture — never a service name, article title or company claim.
- **Enquiry values are never translated.** `ENQUIRY_INTENTS`, `BUDGETS` and `TIMELINES` in `src/lib/enquiry.ts` are submitted in the enquiry and validated against an allow-list that saved drafts are read back through.
- **Formatting:** `npm run format` (Prettier) and `npm run lint` (oxlint) must pass. Comments are English, and follow the existing house style — explain *why*, not *what*.

---

### Task 1: The locale gate

Adds the launch switch and the two derived maps the rest of the plan reads. Pure additions to a module that already exists and is already tested; nothing consumes them yet.

**Files:**
- Modify: `src/lib/locale.ts` (append after `alternates`, and add `OG_LOCALES` beside `LOCALE_TAGS` around line 66)
- Test: `src/__tests__/locale.test.ts` (append new `describe` blocks)

**Interfaces:**
- Consumes: `LOCALES`, `Locale`, `DEFAULT_LOCALE`, `LOCALE_TAGS`, `alternates` — all existing exports of `src/lib/locale.ts`.
- Produces:
  - `LOCALE_STATUS: Record<Locale, "live" | "draft">`
  - `LIVE_LOCALES: readonly Locale[]`
  - `OG_LOCALES: Record<Locale, string>`
  - `isLive(locale: Locale): boolean`
  - `basenameFor(locale: Locale): string | undefined`
  - `liveAlternates(path: string, live?: readonly Locale[]): { hreflang: string; path: string }[]`

- [ ] **Step 1: Write the failing tests**

Append to `src/__tests__/locale.test.ts`. Add `LIVE_LOCALES`, `LOCALE_STATUS`, `LOCALE_TAGS`, `OG_LOCALES`, `basenameFor`, `isLive` and `liveAlternates` to the existing import block from `../lib/locale`.

```ts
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
    for (const l of LOCALES) expect(OG_LOCALES[l]).toMatch(/^[a-z]{2}_[A-Z]{2}$/);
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
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/__tests__/locale.test.ts`
Expected: FAIL — `LOCALE_STATUS is not defined` and the other five missing exports.

- [ ] **Step 3: Add `OG_LOCALES` beside `LOCALE_TAGS`**

In `src/lib/locale.ts`, immediately after the `LOCALE_TAGS` declaration:

```ts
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
```

- [ ] **Step 4: Add the gate at the end of the file**

Append to `src/lib/locale.ts`:

```ts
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
    ...live.map((l) => ({ hreflang: LOCALE_TAGS[l], path: localePath(bare, l) })),
    { hreflang: "x-default", path: localePath(bare, DEFAULT_LOCALE) },
  ];
}
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npx vitest run src/__tests__/locale.test.ts`
Expected: PASS — the existing blocks plus the three new ones.

- [ ] **Step 6: Checkpoint**

Run: `npm run typecheck && npx vitest run`
Expected: no type errors; all suites pass.

```bash
git add src/lib/locale.ts src/__tests__/locale.test.ts
git commit -m "feat(i18n): add the locale launch gate"
```

---

### Task 2: Active locale and the router basename

Makes `/de/anything` route. After this task the German URL space works end to end in the browser, rendering English content, with every existing link staying inside the locale.

**Files:**
- Create: `src/lib/activeLocale.ts`
- Modify: `src/main.tsx:52-58` (the `<BrowserRouter>` element)
- Test: `src/__tests__/locale.test.ts` (append one `describe`)

**Interfaces:**
- Consumes: `localeFromPath`, `DEFAULT_LOCALE`, `basenameFor`, `Locale` from `src/lib/locale.ts` (Task 1).
- Produces: `ACTIVE_LOCALE: Locale` from `src/lib/activeLocale.ts` — read by `useSeo` (Task 3), the chrome dictionary (Task 6) and the switcher (Task 8).

- [ ] **Step 1: Write the failing test**

Append to `src/__tests__/locale.test.ts`, and add `import { ACTIVE_LOCALE } from "../lib/activeLocale";` to the imports.

```ts
describe("the active locale", () => {
  it("is the locale of the document's own URL", () => {
    // jsdom serves the suite from "/", so this is the default locale. The
    // mapping itself is covered above; what this pins down is that the module
    // reads the real URL and does not throw when imported.
    expect(ACTIVE_LOCALE).toBe(DEFAULT_LOCALE);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/__tests__/locale.test.ts`
Expected: FAIL — `Failed to resolve import "../lib/activeLocale"`.

- [ ] **Step 3: Create `src/lib/activeLocale.ts`**

```ts
import { DEFAULT_LOCALE, localeFromPath } from "./locale";
import type { Locale } from "./locale";

/**
 * THE LOCALE OF THIS DOCUMENT.
 *
 * A constant, not state — and that is a fact about the design rather than a
 * shortcut. The locale is the router's basename, fixed when the document is
 * created, so it cannot change without a navigation. Nothing can re-render it,
 * so nothing needs a context, a provider or a prop.
 *
 * Which is also why the language switcher is an <a> and not a <Link>: changing
 * locale means fetching that locale's prerendered file, which already exists on
 * disk with the right <html lang> in its bytes.
 *
 * THE NODE FALLBACK. scripts/prerender.mjs imports the module graph under Node,
 * where there is no window. It never relies on the value below — it passes the
 * locale it is writing explicitly — but a module that throws here would break
 * the build, and one that guessed silently would be worse than one that
 * documents its default.
 */
export const ACTIVE_LOCALE: Locale =
  typeof window === "undefined"
    ? DEFAULT_LOCALE
    : localeFromPath(window.location.pathname);
```

- [ ] **Step 4: Wire the basename in `src/main.tsx`**

Add to the imports, below the existing `import App from "./App";`:

```tsx
import { basenameFor } from "./lib/locale";
import { ACTIVE_LOCALE } from "./lib/activeLocale";
```

Replace the `<BrowserRouter>` opening tag:

```tsx
    {/*
      The locale is the basename, so every <Link to="/services"> in the app
      resolves to /de/services under German without one of them being touched.
      The alternative — a locale-aware link wrapper — would put the same rule in
      eighty-nine call sites, where forgetting it once drops a visitor back into
      English mid-session, silently.
    */}
    <BrowserRouter basename={basenameFor(ACTIVE_LOCALE)}>
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run src/__tests__/locale.test.ts`
Expected: PASS.

- [ ] **Step 6: Verify in the browser**

Run: `npm run dev`

Open `http://localhost:5173/de/services`. Expected: the services page renders (in English). Hover any navigation link and confirm the status bar shows `/de/...`. Click through two pages and confirm the prefix survives. Open `http://localhost:5173/services` and confirm it still works unprefixed.

- [ ] **Step 7: Checkpoint**

Run: `npm run typecheck && npx vitest run && npm run lint`

```bash
git add src/lib/activeLocale.ts src/main.tsx src/__tests__/locale.test.ts
git commit -m "feat(i18n): route /de and /fr through the router basename"
```

---

### Task 3: Locale-aware `<head>` in the running app

`useSeo` currently builds the canonical from `useLocation().pathname`, which under a basename excludes the prefix — so `/de/services` would claim `/services` as its canonical and point every German page at its English twin. This fixes that and adds `<html lang>` and the `hreflang` links.

**Files:**
- Modify: `src/lib/site.ts` (append `canonicalUrl`)
- Modify: `src/lib/useSeo.ts:69` (the `url` line), and the effect body
- Test: `src/__tests__/locale.test.ts` (append one `describe`)

**Interfaces:**
- Consumes: `ACTIVE_LOCALE` (Task 2); `localePath`, `LOCALE_TAGS`, `liveAlternates` (Task 1); `SITE` from `src/lib/site.ts`.
- Produces: `canonicalUrl(path: string, locale: Locale): string` from `src/lib/site.ts` — also used by `scripts/prerender.mjs` in Task 4, which is why it lives in the React-free module rather than in `useSeo`.

- [ ] **Step 1: Write the failing test**

Append to `src/__tests__/locale.test.ts`, adding `import { SITE, canonicalUrl } from "../lib/site";`:

```ts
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
    expect(canonicalUrl("/de/services", "de")).toBe(`${SITE.origin}/de/services`);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/__tests__/locale.test.ts`
Expected: FAIL — `canonicalUrl is not a function`.

- [ ] **Step 3: Add `canonicalUrl` to `src/lib/site.ts`**

Append to `src/lib/site.ts`:

```ts
import { localePath } from "./locale";
import type { Locale } from "./locale";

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
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/__tests__/locale.test.ts`
Expected: PASS.

- [ ] **Step 5: Use it in `useSeo`, and manage `lang` and `hreflang`**

In `src/lib/useSeo.ts`, add to the imports:

```ts
import { ACTIVE_LOCALE } from "./activeLocale";
import { LOCALE_TAGS, liveAlternates } from "./locale";
import { SITE, canonicalUrl } from "./site";
```

Remove the now-duplicated `import { SITE } from "./site";` line, keeping the existing `export { SITE } from "./site";` re-export.

Replace the `url` line inside the effect:

```ts
    const url = canonicalUrl(pathname, ACTIVE_LOCALE);
```

Add, immediately after `document.title = full;`:

```ts
    // Correct in the prerendered bytes already; set here for `vite dev`, where
    // no prerendered file exists, and for parity with everything else in this
    // effect.
    document.documentElement.lang = LOCALE_TAGS[ACTIVE_LOCALE];
```

Add, immediately before the JSON-LD block at the end of the effect:

```ts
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
```

- [ ] **Step 6: Checkpoint**

Run: `npm run typecheck && npx vitest run && npm run lint`

Then `npm run dev`, open `/de/work`, and confirm in DevTools that `<html lang="de">` and that the canonical reads `.../de/work`. Confirm there is no `link[hreflang]` in the head — German is still a draft.

```bash
git add src/lib/site.ts src/lib/useSeo.ts src/__tests__/locale.test.ts
git commit -m "feat(i18n): make the runtime head locale-aware"
```

---

### Task 4: Prerender one file per locale

The build half of the same head. After this task `dist/de/services/index.html` exists, carries `<html lang="de">`, `og:locale` `de_DE`, a canonical of `/de/services` and a `noindex` — while the sixty-seven English files are unchanged.

**Files:**
- Modify: `scripts/prerender.mjs` — the import block (line ~43), `headFor` (line ~109), the shell slicing and route loop (line ~246)

**Interfaces:**
- Consumes: `LOCALES`, `LOCALE_TAGS`, `OG_LOCALES`, `localePath`, `isLive`, `liveAlternates` (Task 1); `canonicalUrl` (Task 3).
- Produces: `dist/<locale>/<route>/index.html` for every locale and route. Task 5 depends on the loop's shape.

- [ ] **Step 1: Extend the imports**

In `scripts/prerender.mjs`, alongside the existing `src/lib` imports:

```js
import {
  LOCALES,
  LOCALE_TAGS,
  OG_LOCALES,
  isLive,
  liveAlternates,
  localePath,
} from "../src/lib/locale.ts";
import {
  CONTACT_IS_PLACEHOLDER,
  ORIGIN_IS_PLACEHOLDER,
  SITE,
  canonicalUrl,
} from "../src/lib/site.ts";
```

Replace the existing `src/lib/site.ts` import with the four-name version above.

- [ ] **Step 2: Give `headFor` a locale**

Change the signature and the first two statements:

```js
function headFor(path, seo, locale) {
  const url = canonicalUrl(path, locale);
```

Leave `full`, `card`, `hasCard` and `ogImage` exactly as they are. The card is looked up by the **bare** path deliberately: `RouteSeo.plate` is artwork and artwork has no language, so all three locales of a route share one card rather than generating a hundred and thirty-four more with English titles on them.

- [ ] **Step 3: Localise the tags**

Replace the hardcoded `og:locale` line:

```js
    `<meta property="og:locale" content="${attr(OG_LOCALES[locale])}" />`,
```

Replace the `noindex` condition so a draft locale is excluded as firmly as a noindex route:

```js
  // A draft locale is not for crawlers. The page is written and served — a
  // reviewer needs to be able to open it — but it renders untranslated prose,
  // which is duplicate content wearing another URL.
  if (seo.noindex || !isLive(locale)) {
    tags.push(`<meta name="robots" content="noindex, follow" />`);
  }
```

Add the `hreflang` block immediately before the JSON-LD `tags.push`:

```js
  for (const alt of liveAlternates(path)) {
    tags.push(
      `<link rel="alternate" hreflang="${attr(alt.hreflang)}" href="${attr(`${SITE.origin}${alt.path}`)}" />`,
    );
  }
```

- [ ] **Step 4: Make the shell locale-aware and multiply the route loop**

Replace the route loop and the `before`/`after` use:

```js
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
  return before.replace('<html lang="en"', `<html lang="${LOCALE_TAGS[locale]}"`);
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
```

- [ ] **Step 5: Fix the two remaining `headFor` callers**

The 404 file, which stays English — a host serves one root `404.html`:

```js
writeFileSync(
  join(DIST, "404.html"),
  `${shellFor(DEFAULT_LOCALE)}${headFor("/404", STATIC_SEO["/404"], DEFAULT_LOCALE).trimStart()}${after}`,
);
```

Add `DEFAULT_LOCALE` to the `src/lib/locale.ts` import list in Step 1.

The alias stubs keep using `before` unchanged — they are English-only `noindex` redirects and giving each three locale variants would triple a set of files whose purpose is to disappear.

- [ ] **Step 6: Build and verify the output**

Run: `npm run build`

Expected in the console: `prerender — 201 routes + N alias stubs + 404.html, sitemap.xml (67 urls), ...` — 201 written, and the sitemap count **unchanged** from before this task.

Verify:

```bash
test -f dist/de/services/index.html && echo "de file written"
grep -o '<html lang="[a-z]*"' dist/de/services/index.html
grep -o 'rel="canonical" href="[^"]*"' dist/de/services/index.html
grep -c 'hreflang' dist/de/services/index.html
grep -o 'name="robots" content="[^"]*"' dist/de/services/index.html
```

Expected: `<html lang="de"`; a canonical ending `/de/services`; **0** hreflang occurrences; `noindex, follow`.

- [ ] **Step 7: Verify the English files did not move**

```bash
grep -c 'hreflang' dist/services/index.html
grep -o 'rel="canonical" href="[^"]*"' dist/services/index.html
grep -o 'og:locale" content="[^"]*"' dist/services/index.html
```

Expected: `0`; a canonical ending `/services` with no prefix; `en_GB`. If any of the three differs, the no-op property is broken — stop and fix before continuing.

- [ ] **Step 8: Checkpoint**

Run: `npm run typecheck && npx vitest run`

```bash
git add scripts/prerender.mjs
git commit -m "feat(i18n): prerender one static file per locale"
```

---

### Task 5: Keep draft locales out of the sitemap and llms.txt

Task 4 wrote the files; this decides which of them are advertised. The sitemap, `robots.txt` and `llms.txt` are generated from one `indexable` list, so this is a change to how that list is built.

**Files:**
- Modify: `scripts/prerender.mjs` — the `indexable` declaration (line ~296) and the sitemap `map`
- Test: `src/__tests__/locale.test.ts` (append one `describe`)

**Interfaces:**
- Consumes: `LIVE_LOCALES`, `localePath` (Task 1); `allRoutes` from `src/lib/routes.ts`.
- Produces: `indexableRoutes(routes, live)` exported from `src/lib/locale.ts` so the rule is testable without running a build — matching how `routes.test.ts` tests `routes.ts` rather than the build script.

- [ ] **Step 1: Write the failing test**

Append to `src/__tests__/locale.test.ts`, adding `indexableRoutes` to the `../lib/locale` imports:

```ts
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/__tests__/locale.test.ts`
Expected: FAIL — `indexableRoutes is not a function`.

- [ ] **Step 3: Add `indexableRoutes` to `src/lib/locale.ts`**

Append, after `liveAlternates`:

```ts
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
export function indexableRoutes<T extends { path: string; seo: { noindex?: boolean } }>(
  routes: readonly T[],
  live: readonly Locale[] = LIVE_LOCALES,
): T[] {
  const out: T[] = [];

  for (const locale of live) {
    for (const route of routes) {
      if (route.seo.noindex) continue;
      out.push({ ...route, path: localePath(route.path, locale) });
    }
  }

  return out;
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/__tests__/locale.test.ts`
Expected: PASS.

- [ ] **Step 5: Use it in the prerenderer**

In `scripts/prerender.mjs`, add `LIVE_LOCALES` and `indexableRoutes` to the locale import, and replace the `indexable` line:

```js
/* Live locales only. A draft locale's files exist on disk so they can be
   reviewed, and are offered to nobody — not to a crawler through the sitemap,
   and not to an agent through llms.txt, which are the same judgement. */
const indexable = indexableRoutes(routes, LIVE_LOCALES);
```

The sitemap `map` and `buildLlmsTxt(indexable)` both already read `path` and `seo` from each entry and need no further change.

The feed stays default-locale-only: it carries the seventeen English insights and `<language>en</language>`, and a per-locale feed is a decision for the day those articles exist in German, not an artefact of this change.

- [ ] **Step 6: Build and verify nothing moved**

Run: `npm run build`

```bash
grep -c '<loc>' dist/sitemap.xml
grep -c '/de/' dist/sitemap.xml
grep -c '/de/' dist/llms.txt
```

Expected: the same `<loc>` count as before this plan started (67 minus noindex routes); `0` for both `/de/` checks.

- [ ] **Step 7: Prove the launch works, then undo it**

Temporarily set `de: "live"` in `LOCALE_STATUS`, run `npm run build`, and check:

```bash
grep -c '/de/' dist/sitemap.xml
grep -c 'hreflang' dist/services/index.html
grep -o 'hreflang="x-default" href="[^"]*"' dist/services/index.html
```

Expected: a non-zero `/de/` count; **3** hreflang links on the English page — `en`, `de` and `x-default`, which is what `liveAlternates` returns for two live locales; `x-default` pointing at the unprefixed URL. (The page carries a fourth `rel="alternate"` link, the RSS feed, but it has no `hreflang` attribute and the grep above does not count it.)

**Then set `de` back to `"draft"`, rebuild, and confirm the three checks in Step 6 pass again.** Do not commit with German live.

- [ ] **Step 8: Checkpoint**

Run: `npm run typecheck && npx vitest run && npm run lint`

```bash
git add scripts/prerender.mjs src/lib/locale.ts src/__tests__/locale.test.ts
git commit -m "feat(i18n): keep draft locales out of the sitemap and llms.txt"
```

---

### Task 6: The chrome dictionary and the shell

The mechanism for translated strings, exercised end to end on the site's furniture. English is the canonical shape, so a missing German key is a compile error rather than an empty string found in production.

**Files:**
- Create: `src/i18n/chrome.ts`
- Modify: `src/App.tsx` (the skip link, `Loading`), `src/pages/NotFound.tsx`, `src/components/Footer.tsx`, `src/components/navigation/Nav.tsx`, `src/components/navigation/MobileMenu.tsx`, `src/components/navigation/MegaMenu.tsx`

**Interfaces:**
- Consumes: `ACTIVE_LOCALE` (Task 2), `Locale`, `LOCALES` (existing).
- Produces: `CHROME: Record<Locale, typeof en>`, `t` (the active locale's dictionary), and `navLabel(to: string, fallback: string): string` — used by Task 8's switcher and by Task 7's form.

- [ ] **Step 1: Create `src/i18n/chrome.ts`**

```ts
import { ACTIVE_LOCALE } from "../lib/activeLocale";
import type { Locale } from "../lib/locale";

/**
 * THE CHROME DICTIONARY
 *
 * ── WHAT IS IN HERE AND WHAT IS NOT ─────────────────────────────────────────
 *
 * Strings that describe the site's structure. Not strings that name the
 * company's offering — the twenty-four service names, the article titles, "The
 * Quantum Method" — which live in src/data/ and are translated when that layer
 * is, in one place, by somebody writing rather than mapping.
 *
 * A German visitor therefore gets German furniture around an English
 * catalogue. That is what a partially launched locale honestly is, and it is
 * only ever seen by somebody who typed the URL: draft locales are noindex and
 * absent from the sitemap. See src/lib/locale.ts.
 *
 * ── WHY THERE ARE NO KEYS ───────────────────────────────────────────────────
 *
 * No t("nav.menu.open"). English is the type, so `Record<Locale, typeof en>`
 * makes a missing German string a compile error naming the exact field, and
 * adding a fourth locale a tsc failure rather than a page with holes in it. A
 * dotted-key lookup moves both of those discoveries to runtime, in front of a
 * visitor, in a language the person who broke it does not read.
 */
const en = {
  skipToContent: "Skip to content",
  loadingPage: "Loading page",

  homeLabel: "QuantumAI Software Solutions, home",
  primaryNav: "Primary",
  openCommandPalette: "Open command palette",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  menu: "Menu",

  servicesRegion: "Services",
  alsoLabel: "Also",
  allServices: "All services",

  nextStep: "Next step",
  closingLead: "Tell us what your ",
  closingHighlight: "data",
  closingTail: " actually looks like.",
  startProject: "Start a project",
  tagline: "Intelligent systems, software and automation.",
  commandHint: "Press ⌘K anywhere",

  notFoundStatus: "Status 404",
  notFoundHeading: "System not found.",
  notFoundLede:
    "That route does not resolve. The link may be old, or the address may have a typo in it.",
  notFoundTraceNoMatch: "route table: no match",
  notFoundTraceFallback: "fallback: 404",
  notFoundHint: "press ⌘K to search every page, service and article",
  returnToStart: "Return to start",

  /**
   * Navigation labels, keyed by the route they point at.
   *
   * The labels themselves live in src/data/company.ts and stay English there —
   * localising at the render site keeps a content module free of a dependency
   * on the i18n layer. Only structural destinations appear here; a service page
   * is named by its service, not by its navigation entry.
   */
  nav: {
    "/services": "Services",
    "/work": "Work",
    "/technology": "Technology",
    "/insights": "Insights",
    "/about": "About",
    "/privacy": "Privacy",
    "/terms": "Terms",
  } as Record<string, string>,

  /** Footer column headings. The items beneath them are offering names. */
  footerColumns: {
    Intelligence: "Intelligence",
    Build: "Build",
    Studio: "Studio",
    Company: "Company",
  } as Record<string, string>,
};
// NOT `as const`. It is the obvious thing to write here and it inverts the
// whole mechanism: with it, `skipToContent` has the type "Skip to content"
// rather than string, so `const de: typeof en` would be required to say "Skip
// to content" in German too, and every translated line becomes a type error.
// Plain inference gives `string`, which is what makes typeof en a shape that
// German and French must fill rather than a value they must repeat.

const de: typeof en = {
  skipToContent: "Zum Inhalt springen",
  loadingPage: "Seite wird geladen",

  homeLabel: "QuantumAI Software Solutions, Startseite",
  primaryNav: "Hauptnavigation",
  openCommandPalette: "Befehlspalette öffnen",
  openMenu: "Menü öffnen",
  closeMenu: "Menü schließen",
  menu: "Menü",

  servicesRegion: "Leistungen",
  alsoLabel: "Außerdem",
  allServices: "Alle Leistungen",

  nextStep: "Nächster Schritt",
  closingLead: "Sagen Sie uns, wie Ihre ",
  closingHighlight: "Daten",
  closingTail: " wirklich aussehen.",
  startProject: "Projekt starten",
  tagline: "Intelligente Systeme, Software und Automatisierung.",
  commandHint: "Überall ⌘K drücken",

  notFoundStatus: "Status 404",
  notFoundHeading: "System nicht gefunden.",
  notFoundLede:
    "Diese Adresse führt nirgendwohin. Der Link ist möglicherweise veraltet, oder die Adresse enthält einen Tippfehler.",
  notFoundTraceNoMatch: "Routentabelle: kein Treffer",
  notFoundTraceFallback: "Rückfall: 404",
  notFoundHint: "⌘K drücken, um alle Seiten, Leistungen und Artikel zu durchsuchen",
  returnToStart: "Zurück zum Anfang",

  nav: {
    "/services": "Leistungen",
    "/work": "Arbeiten",
    "/technology": "Technologie",
    "/insights": "Einblicke",
    "/about": "Über uns",
    "/privacy": "Datenschutz",
    "/terms": "AGB",
  },

  footerColumns: {
    Intelligence: "Intelligenz",
    Build: "Entwicklung",
    Studio: "Studio",
    Company: "Unternehmen",
  },
};

const fr: typeof en = {
  skipToContent: "Aller au contenu",
  loadingPage: "Chargement de la page",

  homeLabel: "QuantumAI Software Solutions, accueil",
  primaryNav: "Principale",
  openCommandPalette: "Ouvrir la palette de commandes",
  openMenu: "Ouvrir le menu",
  closeMenu: "Fermer le menu",
  menu: "Menu",

  servicesRegion: "Services",
  alsoLabel: "Également",
  allServices: "Tous les services",

  nextStep: "Prochaine étape",
  closingLead: "Dites-nous à quoi ressemblent vraiment vos ",
  closingHighlight: "données",
  closingTail: ".",
  startProject: "Démarrer un projet",
  tagline: "Systèmes intelligents, logiciels et automatisation.",
  commandHint: "Appuyez sur ⌘K partout",

  notFoundStatus: "Statut 404",
  notFoundHeading: "Système introuvable.",
  notFoundLede:
    "Cette adresse ne mène nulle part. Le lien est peut-être ancien, ou l'adresse contient une faute de frappe.",
  notFoundTraceNoMatch: "table de routage : aucune correspondance",
  notFoundTraceFallback: "repli : 404",
  notFoundHint: "appuyez sur ⌘K pour chercher dans toutes les pages, services et articles",
  returnToStart: "Retour à l'accueil",

  nav: {
    "/services": "Services",
    "/work": "Réalisations",
    "/technology": "Technologie",
    "/insights": "Analyses",
    "/about": "À propos",
    "/privacy": "Confidentialité",
    "/terms": "Conditions",
  },

  footerColumns: {
    Intelligence: "Intelligence",
    Build: "Développement",
    Studio: "Studio",
    Company: "Entreprise",
  },
};

export const CHROME: Record<Locale, typeof en> = { en, de, fr };

/** The active locale's strings. A constant, for the reason ACTIVE_LOCALE is. */
export const t = CHROME[ACTIVE_LOCALE];

/**
 * A navigation label for a route, falling back to the English one in the data.
 *
 * The fallback is not defensive padding: it is what lets a new entry be added
 * to PRIMARY_NAV or FOOTER_NAV without this file, appearing in English
 * everywhere until somebody translates it — which is the same rule the
 * offering names already follow.
 */
export function navLabel(to: string, fallback: string): string {
  return t.nav[to] ?? fallback;
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npm run typecheck`
Expected: no errors. If a key is missing from `de` or `fr`, `tsc` names it — add it before continuing. This is the mechanism working.

- [ ] **Step 3: Wire `src/App.tsx`**

Add `import { t } from "./i18n/chrome";`. Replace the skip link text and the `Loading` label:

```tsx
      <a className="skip" href="#main">
        {t.skipToContent}
      </a>
```

```tsx
      <span className="sr-only">{t.loadingPage}</span>
```

- [ ] **Step 4: Wire `src/pages/NotFound.tsx`**

Add `import { navLabel, t } from "../i18n/chrome";` — both are used below. Replace the visible strings:

```tsx
        <Chip>{t.notFoundStatus}</Chip>
```

```tsx
      <Mask as="h1" className="t-xxl">
        {t.notFoundHeading}
      </Mask>

      <p className="lede">{t.notFoundLede}</p>

      <pre className="trace" data-reveal="rise">
        {`resolve ${pathname}
  → ${t.notFoundTraceNoMatch}
  → ${t.notFoundTraceFallback}
`}
        <b>hint</b>
        {`  ${t.notFoundHint}`}
      </pre>
```

```tsx
        <Link to="/" className="btn chroma btn--chromatic">
          {t.returnToStart}
          <Arrow />
        </Link>
        <Link to="/services" className="btn btn--quiet">
          {navLabel("/services", "Services")}
          <Arrow />
        </Link>
```

Leave the third action, `AI Knowledge`, in English: it names the `/ai` section, which is offering.

- [ ] **Step 5: Wire `src/components/Footer.tsx`**

Add `import { navLabel, t } from "../i18n/chrome";`:

```tsx
            <Chip>{t.nextStep}</Chip>
            <p className="foot__line" style={{ marginTop: "var(--s-5)" }}>
              {t.closingLead}
              <span className="chroma-text">{t.closingHighlight}</span>
              {t.closingTail}
            </p>
```

```tsx
          <Link to="/contact" className="btn chroma btn--chromatic">
            {t.startProject}
            <Arrow />
          </Link>
```

```tsx
              {t.tagline}
```

```tsx
              <p className="meta meta--signal">
                {t.footerColumns[col.title] ?? col.title}
              </p>
```

```tsx
              <Link key={item.to} to={item.to} className="micro">
                {navLabel(item.to, item.label)}
              </Link>
```

```tsx
          <span className="micro">{t.commandHint}</span>
```

Leave the `FOOTER_NAV` **items** (`AI Consulting`, `LLM OS`, …) reading `item.label` unchanged — they are service names — and leave `SOCIAL` alone, which is brand names.

- [ ] **Step 6: Wire the three navigation components**

`src/components/navigation/Nav.tsx` — add `import { navLabel, t } from "../../i18n/chrome";` and replace the aria labels at lines 143, 157, 207 and 222 with `t.homeLabel`, `t.primaryNav`, `t.openCommandPalette` and `sheet ? t.closeMenu : t.openMenu`. Where it renders `PRIMARY_NAV`, replace `item.label` with `navLabel(item.to, item.label)`.

`src/components/navigation/MobileMenu.tsx` — add the same import; `aria-label={t.menu}` on the dialog, `{t.servicesRegion}` for the "Services" heading, `navLabel(item.to, item.label)` in the `PRIMARY_NAV` map, and `{t.startProject}` on the button. `AI Knowledge Centre` and the service names stay English.

`src/components/navigation/MegaMenu.tsx` — add the same import; `aria-label={t.servicesRegion}` on the region, `{t.alsoLabel}` for "Also", `{t.allServices}` for "All services". The three links beneath "Also" name pages and stay English.

- [ ] **Step 7: Verify in the browser**

Run: `npm run dev`

Open `/de` and `/fr`. Expected: navigation, footer headings, the closing line and the buttons in German and French; service names and article titles in English. Open `/de/nothing-here` and confirm the 404 page is German. Tab once from the top of `/fr` and confirm the skip link reads "Aller au contenu".

- [ ] **Step 8: Checkpoint**

Run: `npm run typecheck && npx vitest run && npm run lint && npm run format`

```bash
git add src/i18n/chrome.ts src/App.tsx src/pages/NotFound.tsx src/components/Footer.tsx src/components/navigation
git commit -m "feat(i18n): add the chrome dictionary and translate the shell"
```

---

### Task 7: The enquiry form

The one place a visitor writes rather than reads, and the one place an untranslated string costs something concrete.

**Files:**
- Modify: `src/i18n/chrome.ts` (add a `form` section to all three dictionaries)
- Modify: `src/pages/Contact.tsx`, `src/components/system/Intake.tsx`, `src/lib/enquiry.ts`

**Interfaces:**
- Consumes: `t` from `src/i18n/chrome.ts` (Task 6).
- Produces: `t.form` — no other task depends on it.

- [ ] **Step 1: Add the `form` section to `en` in `src/i18n/chrome.ts`**

Insert as the last field of the `en` object, before its closing `};` and the comment explaining why there is no `as const`:

```ts
  form: {
    intentsLabel: "Select everything that applies",
    name: "Name",
    company: "Company",
    email: "Email",
    budget: "Budget range",
    timeline: "Timeline",
    detail: "What does your data look like?",
    selectPlaceholder: "Select",
    submit: "Send enquiry",
    submitByEmail: "Email this enquiry",
    sending: "Sending",
    sent: "Sent. We reply within two working days, from an engineer.",
    failed:
      "That did not send. Your answers are still in the form above — try again in a moment.",
    beforeYouWrite: "Before you write",
    beforeYouWriteAnything: "Before you write anything",
    carryingForward: "Carrying forward",
    whichStages: "Which stages does it touch?",
    selectAllThatApply: "Select all that apply.",

    errIntentsEmpty: "Pick at least one.",
    errIntentsAll: "That is everything we do. Narrow it down.",
    errNameEmpty: "Tell us who you are.",
    errNameLong: "That is longer than a name.",
    errCompanyLong: "Shorten this to the company name.",
    errEmailEmpty: "We need somewhere to reply.",
    errEmailLong: "That address is too long to be real.",
    errEmailShape: "That address is missing something.",
    errDetailShort: "A sentence or two about the data, at minimum.",
  },
```

- [ ] **Step 2: Add the German `form` section**

```ts
  form: {
    intentsLabel: "Wählen Sie alles aus, was zutrifft",
    name: "Name",
    company: "Unternehmen",
    email: "E-Mail",
    budget: "Budgetrahmen",
    timeline: "Zeitrahmen",
    detail: "Wie sehen Ihre Daten aus?",
    selectPlaceholder: "Bitte wählen",
    submit: "Anfrage senden",
    submitByEmail: "Anfrage per E-Mail senden",
    sending: "Wird gesendet",
    sent: "Gesendet. Wir antworten innerhalb von zwei Werktagen, von einem Ingenieur.",
    failed:
      "Das wurde nicht gesendet. Ihre Angaben stehen noch im Formular — versuchen Sie es gleich noch einmal.",
    beforeYouWrite: "Bevor Sie schreiben",
    beforeYouWriteAnything: "Bevor Sie etwas schreiben",
    carryingForward: "Wird übernommen",
    whichStages: "Welche Phasen betrifft es?",
    selectAllThatApply: "Mehrfachauswahl möglich.",

    errIntentsEmpty: "Wählen Sie mindestens eines aus.",
    errIntentsAll: "Das ist alles, was wir tun. Grenzen Sie es ein.",
    errNameEmpty: "Sagen Sie uns, wer Sie sind.",
    errNameLong: "Das ist länger als ein Name.",
    errCompanyLong: "Kürzen Sie dies auf den Firmennamen.",
    errEmailEmpty: "Wir brauchen eine Adresse für die Antwort.",
    errEmailLong: "Diese Adresse ist zu lang, um echt zu sein.",
    errEmailShape: "Dieser Adresse fehlt etwas.",
    errDetailShort: "Mindestens ein, zwei Sätze über die Daten.",
  },
```

- [ ] **Step 3: Add the French `form` section**

```ts
  form: {
    intentsLabel: "Sélectionnez tout ce qui s'applique",
    name: "Nom",
    company: "Entreprise",
    email: "E-mail",
    budget: "Budget",
    timeline: "Délai",
    detail: "À quoi ressemblent vos données ?",
    selectPlaceholder: "Choisir",
    submit: "Envoyer la demande",
    submitByEmail: "Envoyer cette demande par e-mail",
    sending: "Envoi en cours",
    sent: "Envoyé. Nous répondons sous deux jours ouvrés, par un ingénieur.",
    failed:
      "L'envoi a échoué. Vos réponses sont toujours dans le formulaire — réessayez dans un instant.",
    beforeYouWrite: "Avant d'écrire",
    beforeYouWriteAnything: "Avant d'écrire quoi que ce soit",
    carryingForward: "Repris",
    whichStages: "Quelles étapes sont concernées ?",
    selectAllThatApply: "Plusieurs choix possibles.",

    errIntentsEmpty: "Choisissez-en au moins un.",
    errIntentsAll: "C'est tout ce que nous faisons. Précisez.",
    errNameEmpty: "Dites-nous qui vous êtes.",
    errNameLong: "C'est plus long qu'un nom.",
    errCompanyLong: "Réduisez ceci au nom de l'entreprise.",
    errEmailEmpty: "Il nous faut une adresse pour répondre.",
    errEmailLong: "Cette adresse est trop longue pour être réelle.",
    errEmailShape: "Il manque quelque chose à cette adresse.",
    errDetailShort: "Une ou deux phrases sur les données, au minimum.",
  },
```

- [ ] **Step 4: Verify the three dictionaries still agree**

Run: `npm run typecheck`
Expected: no errors. A key present in `en` and missing in `de` fails here, by name.

- [ ] **Step 5: Use the dictionary in `src/lib/enquiry.ts`**

Add `import { t } from "../i18n/chrome";` and replace the nine message literals in the validation block (lines 82–106) with their `t.form.err*` equivalents, one for one. For example:

```ts
  if (e.intents.length === 0) errors.intents = t.form.errIntentsEmpty;
```

**Change the nine validation messages and nothing else in this file.** In particular, leave the `line("Name", …)`, `line("Company", …)`, `line("Email", …)`, `line("Interested in", …)`, `line("Budget", …)` and `line("Timeline", …)` labels that compose the enquiry email exactly as they are. They are read by whoever answers the enquiry, not by the visitor who sent it — a German label there translates the message for the wrong audience — and `src/__tests__/enquiry.test.ts` asserts on them directly, so changing them breaks the suite.

Do **not** touch `ENQUIRY_INTENTS`, `BUDGETS`, `TIMELINES` or the allow-list they feed. Those values are submitted in the enquiry and are what a saved draft is validated against on restore; translating them would discard the draft of anyone who switched language, and would send an enquiry nobody at this end can group.

- [ ] **Step 6: Use the dictionary in `src/pages/Contact.tsx`**

Add `import { t } from "../i18n/chrome";` and replace: the `Before you write` eyebrow, `Select everything that applies`, the four `field__label` texts (`Name`, `Company`, `Email`, `Budget range`, `Timeline`), both `<option value="">Select</option>` placeholders, the `What does your data look like?` label, the submit button's three states, and the `sent` and `failed` status strings.

Leave the honeypot's `Website` label in English — it is `aria-hidden`, out of the tab order, and named for what a bot expects to find.

Leave the `unreachable` and `unconfigured` status paragraphs, and the unconfigured-endpoint notice, in English for now: they are three long paragraphs that only appear when no contact address is configured, and translating a message about a placeholder inbox before there is a real one is work that may never be read. Note this in the CHANGELOG entry in Task 8.

- [ ] **Step 7: Use the dictionary in `src/components/system/Intake.tsx`**

Add `import { t } from "../../i18n/chrome";` and replace `Before you write anything` (line 148), `Which stages does it touch?` (line ~211), `Select all that apply.` (line 214) and `Carrying forward` (line ~255). The group names rendered from `SERVICE_GROUPS` stay English.

- [ ] **Step 8: Verify the form**

Run: `npm run dev`, open `/de/contact`.

- Submit the empty form. Expected: German validation messages.
- Confirm the intent buttons still read `AI Strategy`, `LLM OS`, … in English.
- Fill two fields, reload the page, and confirm the draft is restored — this is what proves the enquiry values were not translated.
- Confirm the budget and timeline placeholders read "Bitte wählen".

- [ ] **Step 9: Checkpoint**

Run: `npm run typecheck && npx vitest run && npm run lint && npm run format`

```bash
git add src/i18n/chrome.ts src/pages/Contact.tsx src/components/system/Intake.tsx src/lib/enquiry.ts
git commit -m "feat(i18n): translate the enquiry form chrome"
```

---

### Task 8: The language switcher, documentation, and the full verification

**Files:**
- Create: `src/components/navigation/LocaleSwitch.tsx`
- Modify: `src/components/Footer.tsx` (render it in `foot__bar`)
- Modify: `src/styles/components.css` (append the switcher's rules)
- Modify: `CHANGELOG.md`, `docs/SEO.md`
- Test: `src/__tests__/locale.test.ts`

**Interfaces:**
- Consumes: `LIVE_LOCALES`, `LOCALE_NAMES`, `localePath`, `stripLocale` (Task 1); `ACTIVE_LOCALE` (Task 2).
- Produces: a default-exported `LocaleSwitch` component. Nothing depends on it.

- [ ] **Step 1: Write the failing test**

Append to `src/__tests__/locale.test.ts`, adding `switchTargets` to the `../lib/locale` imports:

```ts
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/__tests__/locale.test.ts`
Expected: FAIL — `switchTargets is not a function`.

- [ ] **Step 3: Add `switchTargets` to `src/lib/locale.ts`**

```ts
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
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/__tests__/locale.test.ts`
Expected: PASS.

- [ ] **Step 5: Create `src/components/navigation/LocaleSwitch.tsx`**

```tsx
import { useLocation } from "react-router-dom";

import { ACTIVE_LOCALE } from "../../lib/activeLocale";
import { LOCALE_NAMES, localePath, switchTargets } from "../../lib/locale";

/**
 * THE LANGUAGE SWITCHER
 *
 * Anchors, not <Link>s, and that is the whole design.
 *
 * The locale is the router's basename, fixed when the document was created, so
 * a client-side navigation cannot change it. It would also be the wrong tool
 * if it could: the German page already exists on disk, prerendered, with
 * <html lang="de"> in its bytes and its own canonical. A real navigation
 * fetches that. A client-side one would rebuild the page from the bundle that
 * is already running, in the locale the visitor is trying to leave.
 *
 * Renders nothing while one locale is live, which is the state the site ships
 * in until a translation exists.
 */
export default function LocaleSwitch() {
  const { pathname } = useLocation();

  // useLocation is basename-relative, so this is the path within the current
  // locale. localePath re-attaches the prefix to get the address a browser
  // would actually request.
  const here = localePath(pathname, ACTIVE_LOCALE);
  const targets = switchTargets(here, ACTIVE_LOCALE);

  if (targets.length === 0) return null;

  return (
    <div className="localeswitch">
      <span className="micro localeswitch__current" aria-current="true">
        {LOCALE_NAMES[ACTIVE_LOCALE]}
      </span>
      {targets.map((target) => (
        <a
          key={target.locale}
          className="micro localeswitch__link"
          href={target.path}
          hrefLang={target.locale}
          lang={target.locale}
        >
          {LOCALE_NAMES[target.locale]}
        </a>
      ))}
    </div>
  );
}
```

`lang` on each anchor matters: without it a screen reader announces "Deutsch" with an English voice.

- [ ] **Step 6: Render it in the footer**

In `src/components/Footer.tsx`, add `import LocaleSwitch from "./navigation/LocaleSwitch";` and place it in `foot__bar`, between the legal links and the command hint:

```tsx
          <LocaleSwitch />
          <span className="micro">{t.commandHint}</span>
```

- [ ] **Step 7: Style it**

Append to `src/styles/components.css`:

```css
/* The language switcher. Renders only when a second locale is live, so these
   rules describe an element the site does not currently show. */
.localeswitch {
  display: flex;
  align-items: center;
  gap: var(--s-3);
}

.localeswitch__current {
  opacity: 0.5;
}

.localeswitch__link {
  text-decoration: none;
  transition: opacity 0.2s ease;
}

.localeswitch__link:hover {
  opacity: 0.7;
}
```

- [ ] **Step 8: See it, then hide it again**

Set `de: "live"` in `LOCALE_STATUS`, run `npm run dev`, and confirm the footer shows "English · Deutsch" on `/` and that clicking "Deutsch" lands on `/de` with a full page load and a German footer. Then **set `de` back to `"draft"`** and confirm the switcher disappears.

- [ ] **Step 9: Write the CHANGELOG entry**

Add to the `### Added` section under `## [Unreleased]` in `CHANGELOG.md`, in the file's established voice — what the change is, and why it was done this way. Cover: English staying unprefixed and why; the `LOCALE_STATUS` gate and the byte-identical property it buys; the basename decision and the eighty-nine call sites it did not touch; the structure-versus-offering line in the chrome dictionary; and the two things deliberately left English (the three placeholder-endpoint paragraphs in `Contact.tsx`, and the `/de/404` shell).

- [ ] **Step 10: Document the launch procedure**

Append a "Locales" section to `docs/SEO.md` containing the spec's launch checklist: flip `LOCALE_STATUS`, run `npm run build`, confirm the sitemap grew by exactly one locale's worth of URLs, confirm `hreflang` appears on all live locales including `x-default`, resubmit the sitemap.

- [ ] **Step 11: Full verification**

Run: `npm run verify`

Expected: typecheck clean, oxlint clean, all suites pass, build completes. Then confirm the no-op property one final time:

```bash
grep -c '<loc>' dist/sitemap.xml
grep -c 'hreflang' dist/services/index.html
grep -c '/de/' dist/sitemap.xml dist/llms.txt dist/feed.xml
test -f dist/fr/insights/index.html && echo "fr prerendered"
```

Expected: the sitemap `<loc>` count unchanged from before this plan; `0` hreflang on the English page; `0` for every `/de/` check; the French file present on disk.

- [ ] **Step 12: Checkpoint**

```bash
git add src/components/navigation/LocaleSwitch.tsx src/components/Footer.tsx src/styles/components.css src/lib/locale.ts src/__tests__/locale.test.ts CHANGELOG.md docs/SEO.md
git commit -m "feat(i18n): add the language switcher and document the launch"
```

---

## What this plan does not do

- Translate `src/data/` — the twenty-four service names, seventeen articles, the FAQ, the method, the anti-patterns. German and French stay `draft` until that happens.
- Give `/de` and `/fr` their own `404.html`. Vercel serves one root `404.html`; a direct hit on an unknown German URL returns the English shell and the router renders the German `NotFound` after hydration.
- Generate per-locale Open Graph cards, or a per-locale RSS feed.
- Add region locales (`de-AT`, `fr-BE`). `src/lib/locale.ts` documents why the bare language code is correct until copy differs by country.
