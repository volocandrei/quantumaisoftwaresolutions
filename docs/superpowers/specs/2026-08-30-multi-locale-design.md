# Multi-locale: German and French beside English

Status: approved design, not yet implemented
Date: 2026-08-30

## What this is

The site is served in English at sixty-seven URLs. This adds German and French
as prefixed locales — `/de/...` and `/fr/...` — with the routing, the `<head>`,
the prerenderer, the sitemap and a language switcher all built and working,
while the editorial content stays English and stays hidden from crawlers until
somebody translates it.

`src/lib/locale.ts` already exists and is tested: it maps a path to a locale and
back, in both directions, with no React and no content. Nothing consumes it yet.
This design is what consumes it.

## The constraint everything else answers to

The sixty-seven existing URLs are canonical somewhere: in `sitemap.xml`, in
`feed.xml`, in `llms.txt`, in sixty-five Open Graph cards named after their
paths, and in whatever has begun to index them. None of them move — English
stays unprefixed, which is why `locale.ts` was written with `DEFAULT_LOCALE`
unprefixed in the first place.

The second half of that constraint is newer. Infrastructure lands before
translations, so for a period `/de/services` will render English prose. Told to
a crawler, that is duplicate content plus an `hreflang` promising a translation
that does not exist — the two failure modes most likely to damage the pages that
are already ranking. So the crawler is told nothing until the content is real.

## 1. Locale status: the gate

`src/lib/locale.ts` gains:

```ts
export const LOCALE_STATUS: Record<Locale, "live" | "draft"> = {
  en: "live",
  de: "draft",
  fr: "draft",
};

export const LIVE_LOCALES: readonly Locale[] = LOCALES.filter(
  (l) => LOCALE_STATUS[l] === "live",
);
```

Every crawler-facing consumer reads `LIVE_LOCALES`. Nothing crawler-facing reads
`LOCALES`.

The property this buys, stated so it can be tested: **while `en` is the only
live locale, the emitted HTML for all sixty-seven existing routes is
byte-identical to what is emitted today** — no `hreflang` block, no `x-default`,
no new sitemap entries, no changed canonical. Launching German is one field.

`alternates()` keeps returning every locale; filtering to live ones is the
caller's job. The function answers "what is the full alternate set for this
page", which is a different question from "what may be published today", and
collapsing the two would make the eventual launch a rewrite rather than a flag.

## 2. Routing: basename, chosen once at bootstrap

`src/main.tsx` reads the locale from the URL before mounting and passes it as
the router's `basename`:

```ts
const locale = localeFromPath(window.location.pathname);
// <BrowserRouter basename={locale === DEFAULT_LOCALE ? undefined : `/${locale}`}>
```

**`src/App.tsx`'s route table is not modified** — no locale segment, no second
mounted tree, no wrapper. (Two of its strings are localised in section 5; its
routing is untouched.) React Router resolves every `<Link to="/x">` and
every `navigate("/x")` against the basename, so all eighty-nine link and
navigation call sites across eighteen files become locale-correct without being
touched — and, more importantly, without a convention that every future link has
to remember. A forgotten wrapper in the alternative design would drop a German
visitor back into English silently, mid-session, in a way no test catches and no
visitor reports.

The consequence to accept deliberately: **the locale cannot change without a
navigation.** The basename is fixed for the life of the document. This is the
right behaviour rather than a limitation to work around — changing locale
changes every string on the page, and with prerendering the correct HTML for
`/de/services` already exists on disk. A real navigation fetches it, with
`<html lang="de">` already in the served bytes; a client-side switch would
rebuild the page from the English bundle instead.

### Active locale without a provider

Because the locale is a constant of the document rather than React state, it
needs no context, no provider and no prop drilling. `src/lib/activeLocale.ts`:

```ts
export const ACTIVE_LOCALE: Locale =
  typeof window === "undefined"
    ? DEFAULT_LOCALE
    : localeFromPath(window.location.pathname);
```

The `typeof window` guard is for `scripts/prerender.mjs`, which imports the
module graph under Node. The prerenderer never relies on that fallback — it
passes the locale it is currently writing explicitly — but a module that throws
under Node would break the build, and a module that silently guesses wrong would
be worse than one that documents its default.

## 3. The `<head>`

`src/lib/useSeo.ts` is the client half; `scripts/prerender.mjs` is the build
half. Both read `src/lib/routes.ts` today and must keep agreeing.

**Canonical and `og:url`.** `useSeo` currently builds `${SITE.origin}${pathname}`
from `useLocation()`. Under a basename, `pathname` excludes the prefix, so
`/de/services` would claim a canonical of `/services` — pointing every German
page at its English twin and undoing the whole exercise. It becomes:

```ts
const url = `${SITE.origin}${localePath(pathname, ACTIVE_LOCALE)}`;
```

**`<html lang>`.** Set statically by the prerenderer per locale, so it is correct
in the served bytes rather than after hydration. `useSeo` also sets
`document.documentElement.lang = LOCALE_TAGS[ACTIVE_LOCALE]`, which costs one
line and covers `vite dev`, where no prerendered file exists.

**`og:locale`.** Currently the hardcoded string `en_GB` in
`scripts/prerender.mjs`. Becomes a map beside `LOCALE_TAGS`:

```ts
export const OG_LOCALES: Record<Locale, string> = {
  en: "en_GB",
  de: "de_DE",
  fr: "fr_FR",
};
```

Separate from `LOCALE_TAGS` because Open Graph wants an underscored
language_TERRITORY form and `hreflang` wants a bare BCP-47 tag; the region in
`og:locale` is a rendering hint to unfurlers, not the territory claim that
`de-DE` would make in `hreflang`.

**`hreflang`.** Emitted only when two or more locales are live. Built from
`alternates(path)` filtered to `LIVE_LOCALES`, including the page's own locale
(a set that omits itself is a common and quiet mistake) and `x-default` pointing
at the English page.

## 4. Prerender, sitemap, feed, llms.txt

The route loop in `scripts/prerender.mjs` becomes `LOCALES × allRoutes()`:
sixty-seven files become two hundred and one, written to `dist/de/...` and
`dist/fr/...`. `allRoutes()` itself does not change — it answers "what pages
exist", which is locale-independent, and multiplying it inside would put locale
knowledge into a file that six other consumers read for other reasons.

A draft locale's pages **are written to disk** — the URL works for anyone who
knows it, which is what makes the infrastructure reviewable before launch — but:

- carry `<meta name="robots" content="noindex, follow">`
- are absent from `sitemap.xml`
- are absent from `feed.xml`
- are absent from `llms.txt`

Open Graph cards are **not** regenerated per locale. `RouteSeo.plate` is the
source artwork and it is language-independent; a hundred and thirty-four
additional cards carrying English titles would be work spent producing the wrong
thing. Every locale's page points at its route's existing card.

Alias stubs stay English-only. They are already `noindex` redirects to canonical
URLs; giving each one three locale variants would triple a set of files whose
entire purpose is to disappear.

## 5. Chrome strings

`src/i18n/chrome.ts`, with English as the canonical shape:

```ts
const en = {
  skipToContent: "Skip to content",
  loadingPage: "Loading page",
  // …
};

const de: typeof en = {/* … */};
const fr: typeof en = {/* … */};

export const CHROME: Record<Locale, typeof en> = { en, de, fr };
export const t = CHROME[ACTIVE_LOCALE];
```

**Not `as const` on `en`.** It is the obvious thing to write there, and it
inverts the mechanism: with it, `skipToContent` has the type "Skip to content"
rather than `string`, so `const de: typeof en` would be required to say "Skip to
content" in German too, and every translated line becomes a type error. Plain
inference gives `string`, which is what makes `typeof en` a shape the other
locales must fill rather than a value they must repeat.

No dotted string keys. `Record<Locale, typeof en>` makes a missing German key a
**compile error** rather than an empty string discovered in production, and
makes adding a fourth locale a `tsc` failure that names exactly what is missing.

### Where the line falls: structure versus offering

The navigation labels are not component literals. `PRIMARY_NAV`, `FOOTER_NAV`
and `LEGAL_NAV` live in `src/data/company.ts`, and the menus render service
names straight out of `src/data/services.ts` — so "chrome" and "content" do not
divide along the file boundary this design first assumed.

The line that actually holds: **the chrome dictionary owns strings that describe
the site's structure; `src/data/` owns strings that name the company's
offering.** So `PRIMARY_NAV` labels (Services, Work, Technology, Insights,
About), the `FOOTER_NAV` column titles (Intelligence, Build, Studio, …) and
`LEGAL_NAV` are translated; the twenty-four service names, the article titles,
"The Quantum Method" and the `SOCIAL` brand names are not. A German visitor gets
German furniture around an English catalogue, which is what a partially launched
locale honestly is — and every one of those names becomes translatable in one
place when `src/data/` is eventually localised.

Company data keeps its English labels. Localisation happens at the render site
through a typed lookup keyed by route, so `src/data/company.ts` does not acquire
a dependency on the i18n layer.

Scope — roughly ninety short strings, all of them site furniture:

- `Nav` (`aria-label`s), `MegaMenu` ("Also", "All services"), `MobileMenu`
  ("Services", "Start a project"), `CommandPalette` affordances
- `Footer`: "Next step", the closing line, "Start a project", the tagline,
  "Press ⌘K anywhere"
- `App.tsx`: "Skip to content", the `Loading` status label
- `NotFound`: heading, lede, the trace hint, the three action labels
- `Contact` / `Intake`: field labels, the unconfigured-endpoint notice, the
  "Select" placeholder, submit, sending, sent and failed states
- `src/lib/enquiry.ts` validation messages — these are read by a visitor and
  belong with the rest of the chrome, not in a validation module

**Enquiry values are not translated.** `ENQUIRY_INTENTS`, `BUDGETS` and
`TIMELINES` are submitted in the enquiry itself and validated against an
allow-list that the saved draft is also read back through; translating them
would break restoration of a draft written before a locale switch, and would
send an enquiry nobody at this end can group. They stay canonical English.

Editorial content in `src/data/` (6,200 lines across eleven files, consumed by
thirty-seven components) is otherwise **out of scope** and is not restructured.
Reshaping it before a single translation exists risks paying for the wrong shape
twice.

## 6. The language switcher

Rendered in `Footer`, not `Nav` — the navigation is already dense, and a
switcher is a once-per-session control, not a per-page one.

It lists only live locales, so while German and French are drafts it renders
nothing at all. Each entry is an `<a href>` — not a `<Link>` — built with
`localePath(barePath, target)`, so the browser performs a real navigation and
receives that locale's prerendered file. Labels come from `LOCALE_NAMES`, which
holds endonyms: a switcher that says "German" to a German speaker was written
for somebody else.

## 7. Hosting

No `vercel.json` change. `cleanUrls` plus a real `dist/de/services/index.html`
resolves `/de/services` directly.

**Accepted limitation:** Vercel serves a single root `404.html`, so a direct hit
on `/de/nonexistent` returns the English 404 shell. The router then renders the
localised `NotFound` after hydration, but the served bytes are English. Fixing
this properly needs host-level rewrites per locale prefix; it is not worth that
for a URL that should not be reached, and it is recorded here so the next person
does not rediscover it as a bug.

## 8. Testing

Extending `src/__tests__/locale.test.ts` and adding cases:

1. `LIVE_LOCALES` reflects `LOCALE_STATUS`, and `en` is always live.
2. **The no-op property:** with one live locale, the `hreflang` set is empty —
   the test that protects the sixty-seven indexed pages from this change.
3. Canonical composition: `localePath(pathname, locale)` yields the prefixed URL
   for a prefixed locale and the bare URL for the default, for a page path, the
   root, and a deep path.
4. `alternates()` filtered to live locales always includes the page's own locale
   and exactly one `x-default`.
5. Draft locales are excluded from the sitemap set, live ones included.
6. `OG_LOCALES` and `LOCALE_TAGS` cover every entry in `LOCALES`.

Chrome dictionary completeness is enforced by the compiler, not by a test.

Sitemap and prerender assertions run against pure functions extracted from
`prerender.mjs` where needed, following the precedent of `routes.test.ts`, which
tests `routes.ts` rather than running the build.

## Out of scope

- Translating `src/data/` (deliberate; see section 5)
- Per-locale `404.html` (see section 7)
- Per-locale Open Graph cards (see section 4)
- Region-specific locales (`de-AT`, `fr-BE`) — `locale.ts` documents why the
  bare language code is correct until copy actually differs by country

## Launch checklist, for later

When a locale's translations land: flip `LOCALE_STATUS`, run `npm run build`,
confirm the sitemap grew by sixty-five URLs — sixty-seven routes minus the two
`noindex` legal stubs, which never entered the sitemap in any locale — confirm
`hreflang` appears on all three locales including `x-default`, and resubmit
the sitemap.
