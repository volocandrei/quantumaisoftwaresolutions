# QA Audit

A production-launch audit of QuantumAISoftwareSolutions.

Every item below was **found by measurement, not by reading code**, and every
item marked Fixed was **re-measured after the fix**. Where something is not
fixed, it says so and says why.

Verification tooling used:

- `npm run serve` — the production-shaped static server. Resolves routes the way
  Netlify, Cloudflare Pages and Vercel do and applies the real `public/_headers`
  CSP. **`npm run preview` must not be used for verification**: it is an SPA
  server that answers every path with the root `index.html`, so each route
  reports the homepage's `<head>` and every audit silently measures the
  homepage.
- Chrome DevTools protocol for viewport emulation, layout measurement and
  Lighthouse.
- `npm run verify` — typecheck, lint, test, build, prerender.

---

## Scope

| Item                      |                              Count |
| ------------------------- | ---------------------------------: |
| Routes prerendered        |          58 (+6 alias stubs, +404) |
| Indexable URLs in sitemap |                                 56 |
| Pages / route components  |                                 19 |
| Data modules              |                                  9 |
| Stylesheets               | 10, load-ordered in `src/main.tsx` |
| Production dependencies   |                                  4 |
| Tests                     |                                 57 |

---

## Critical

| #   | Issue                                                        | Location                                                                            | Severity | Status    |
| --- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------- | -------- | --------- |
| C1  | Internal `TODO` notes rendered to visitors on 7 of 19 routes | `faq.ts`, `work.ts`, `knowledge.ts`, `About`, `Work`, `WorkDetail`, `InsightDetail` | Critical | **Fixed** |
| C2  | Horizontal scroll on 8 of 17 routes at 320px                 | 13 grids across 4 stylesheets                                                       | Critical | **Fixed** |
| C3  | `.exrow` layout broken by `:nth-child` drift                 | `components.css`, `Home.tsx`                                                        | Critical | **Fixed** |

### C1 — Placeholder text visible to users

**Problem.** Three FAQ answers began with the literal string `"TODO — replace
with real typical durations…"`. The work archive rendered `Year TODO`, articles
rendered `Date TODO`, the about page rendered `TODO`.

**Why it matters.** The editorial position behind them was correct — never
publish a figure that has not been verified — but the _presentation_ was an
internal note. A visitor does not read "TODO" as integrity; they read it as an
unfinished website. This is the single most damaging thing that was live.

**Fix.** The `Pending` primitive now defaults to "Not published", a statement a
reader can act on. Call sites use "Year not published" / "Undated". The three
FAQ answers were rewritten as publishable prose that still declines to give a
number — the position is kept, the note is gone.

**Verified.** Sweep of 19 routes for `/TODO|Lorem|placeholder/i` in rendered
text, with accordions opened and reveals forced: **7 routes before, 0 after.**

### C2 — Horizontal scroll at 320px

**Problem.** `repeat(auto-fit, minmax(24rem, 1fr))` and twelve siblings. A
`minmax()` whose _minimum_ exceeds its container does not shrink to fit — the
track keeps that width and the document scrolls sideways. At 320px, inside a
shell with gutters, the content box is ~280px; the offending minima were up to
384px.

**Fix.** Every auto-fit grid minimum capped: `minmax(min(100%, X), 1fr)`. This
removes the floor exactly when the container is narrower than it and changes
nothing at any width where the floor already fits. 13 grids across
`components.css`, `doctrine.css`, `refine.css`, `systems.css`.

Also fixed: the nav wordmark measured 247px at 320px, which with the right-hand
cluster and bar padding needed 371px in a 320px window. `.mark__sub`
("SOFTWARE SOLUTIONS") is now dropped below 420px — the descriptor goes, the
identity stays. The accessible name is unaffected and still satisfies WCAG 2.5.3.

**Verified.** 20 routes × 320px: **0 overflowing.** Re-checked at 375px (12
routes) and 768px (11 routes): **0 overflowing.**

### C3 — `:nth-child` placement drifted

**Problem.** `.exrow`'s narrow-screen layout placed four children by
`:nth-child`. Adding `<SurfaceGlow />` as the row's first child shifted every
index by one, dropping the note-and-tags block into the 2.5rem arrow column. Its
tags could not shrink to fit and pushed the homepage wider than the viewport.

**Why it happened.** Grid placement ignores absolutely positioned children;
`:nth-child` counts them. The CSS comment directly above the rule warned about
this exact failure — the selector written to prevent it caused it.

**Fix.** The two bare wrapper spans are named (`.exrow__head`, `.exrow__body`)
and placement is by class. Class-based placement cannot drift when a child is
added.

---

## High

| #   | Issue                                                           | Location        | Severity | Status    |
| --- | --------------------------------------------------------------- | --------------- | -------- | --------- |
| H1  | CSP violation on every page load from an unused embedded font   | `main.tsx`      | High     | **Fixed** |
| H2  | CLS 0.18 on every route                                         | `refine.css`    | High     | **Fixed** |
| H3  | WCAG AA contrast failures in both themes                        | `tokens.css`    | High     | **Fixed** |
| H4  | Vivid cards rendered white-on-white                             | `colour.css`    | High     | **Fixed** |
| H5  | Accent labels failed contrast on 3 of 5 taxonomy colours        | 6 stylesheets   | High     | **Fixed** |
| H6  | `engines` declared a Node version that cannot build the project | `package.json`  | High     | **Fixed** |
| H7  | Hover bar detached from its card on every tilting surface       | `chromatic.css` | High     | **Fixed** |
| H8  | `color-scheme: dark` caused a dark flash on every page load     | `index.html`    | High     | **Fixed** |

- **H1.** `@designcodeio/threeui/style.css` carried a 20KB `ThreeUI Fragment
Mono` woff2 as a base64 `data:` URI — blocked by `font-src`, logging a
  security error every load — plus 213 rules for components never rendered. Six
  declarations were in use; they now sit beside the hero. **CSS 166.0 → 116.6 KB
  raw, 42.5 → 20.6 KB gzipped.**
- **H2.** Every route is `lazy()`, so the shell painted and then a page
  thousands of pixels tall swapped in, moving the footer while it was still in
  the viewport. The route skeleton now reserves `100svh` — enough to push the
  footer past the fold, which is all CLS requires. **0.1835 → 0.**
- **H3.** `--d-mute-2` measured 4.44:1 on dark bands (the colour of every
  `.meta` and `.micro` in them, including every footer). `--n-ink-3` passed at
  4.51:1 — a margin of one hundredth on 11px tracked mono. Now 5.25 and 5.14.
- **H4.** `colour.css`'s neutral tint matched `.mesh__cell` at equal specificity
  and loaded later, replacing the vivid accent fill with a 2.4% wash — leaving
  white type on white paper. Vivid variants are now excluded by name.
- **H5.** Orange 2.53, green 2.15, cyan 1.97 against a 4.5 requirement, while
  blue and violet passed — so the failure followed the taxonomy and appeared on
  some cards and not others. `--color-primary-text` added per accent per theme;
  38 `color:` declarations repointed. All five now 4.93–5.06.
- **H6.** `prerender.mjs` imports `routes.ts` directly and needs unflagged type
  stripping (Node 23.6+). `engines` said `>=22`, so Node 22 passed the check,
  installed cleanly and then failed at build with a parse error that looks like
  a code fault. Floor raised to 24; `.nvmrc` added.
- **H7.** `.accent-edge::before` sat at `top: 0` inside a `preserve-3d` card
  lifted `translateZ(10px)`; the 3D projection pushed it clear of the card's
  silhouette on hover. Removed rather than shrunk — the separation is vertical,
  so a smaller bar is a smaller line in the same wrong place, and hover was
  already answered five other ways.
- **H8.** `lib/useTheme.ts` boots light for everyone and deliberately ignores
  `prefers-color-scheme`; `index.html` declared `dark`. `theme-color` now
  follows the toggle, read from `--color-background`.

---

## Medium

| #   | Issue                                               | Location         | Severity | Status    |
| --- | --------------------------------------------------- | ---------------- | -------- | --------- |
| M1  | No favicon — `/favicon.ico` 404 on every page load  | `index.html`     | Medium   | **Fixed** |
| M2  | Every `mesh--N` rendered N+1 columns                | `components.css` | Medium   | **Fixed** |
| M3  | `npm run verify` existed but nothing enforced it    | —                | Medium   | **Fixed** |
| M4  | Enquiry form dead-ended with no endpoint configured | `Contact.tsx`    | Medium   | **Fixed** |
| M5  | PNG encoder about to be duplicated                  | `scripts/`       | Medium   | **Fixed** |
| M6  | `.vscode/` referenced by `.gitignore` but absent    | —                | Medium   | **Fixed** |
| M7  | Tile images rasterised at 41px and upscaled 4.8×    | `systems.css`    | Medium   | **Fixed** |

- **M4.** The unconfigured message was honest but arrived _after_ someone typed
  a full brief, stranding their text. Submitting now composes the enquiry into
  their mail client and the button says `Email this enquiry` up front. Seven
  tests cover it, including truncation to a length mail clients accept.
- **M7.** Two unrelated causes of one symptom: a browser rasterises an image at
  its _layout_ size (fixed by laying out at 600% and scaling back), and
  `will-change: transform` pins a composited layer's texture at the scale it had
  when promoted (fixed by removing the hint). Neither had anything to do with
  source resolution.

---

## Low

| #   | Issue                                           | Location           | Severity | Status    |
| --- | ----------------------------------------------- | ------------------ | -------- | --------- |
| L1  | `llms.txt` absent                               | prerender          | Low      | **Fixed** |
| L2  | `PageHero` no-art layout had no measure         | `systems.css`      | Low      | **Fixed** |
| L3  | Reveal scroll budget unreachable by media query | `CapabilityReveal` | Low      | **Fixed** |
| L4  | Cross-fade dipped, showing the page through     | `systems.css`      | Low      | **Fixed** |

---

## Verified clean

Measured, not assumed.

| Check                                             | Result                          |
| ------------------------------------------------- | ------------------------------- |
| Horizontal scroll, 20 routes @ 320px              | 0                               |
| Horizontal scroll, 12 routes @ 375px              | 0                               |
| Horizontal scroll, 11 routes @ 768px              | 0                               |
| Placeholder text in rendered output, 19 routes    | 0                               |
| Runtime console errors, 15 routes                 | 0                               |
| Routes serving with their own `<head>`            | 64 / 64                         |
| Alias stubs with correct canonical + meta refresh | 6 / 6                           |
| Unknown URL returns HTTP 404                      | yes                             |
| Lighthouse `/faq` mobile                          | 100 / 100 / 100 / 100, 0 failed |
| Lighthouse `/work` mobile                         | 100 / 100 / 100 / 100, 0 failed |
| `npm audit`                                       | 0 vulnerabilities               |
| TypeScript                                        | 0 errors                        |
| oxlint                                            | 0 errors                        |
| Prettier                                          | clean                           |
| Tests                                             | 57 / 57                         |

---

## Known open — not defects, decisions

These are **not fixed**, and each needs a decision or a fact this project does
not have. None is a bug.

| Item                         | Why it is open                                                                                                                  |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_SITE_ORIGIN`           | The production domain is a guess baked into every canonical URL. Set it before launch.                                          |
| `VITE_CONTACT_ENDPOINT`      | No endpoint. The mailto fallback works and is honest, but it cannot confirm delivery.                                           |
| `VITE_CONTACT_EMAIL`         | Still `hello@example.com`. The mailto fallback depends on it, so it is now load-bearing.                                        |
| Case study details           | Client names, dates and results are marked "Not published" rather than invented. Six projects await verified content.           |
| `/privacy`, `/terms`         | Honest `noindex` stubs. Legal text requires review, not authoring.                                                              |
| Four FAQ answers             | Marked `needsFigure` — they describe a figure that does not exist yet.                                                          |
| CI is inert                  | `.github/workflows/verify.yml` is correct but this directory is not a git repository. It runs on the first push.                |
| `dist/capabilities` = 1.4 MB | Five photographs, lazy and below the fold, so no effect on first paint. Reducible by ~⅓ at 1280×800 with no visible difference. |
| No real-device testing       | Emulated viewports only. Touch behaviour on actual hardware is unverified.                                                      |
| No screen-reader pass        | Lighthouse a11y is 100, which is a floor and not a substitute for NVDA/VoiceOver.                                               |

---

## Method notes worth keeping

Two mistakes made _during_ this audit, recorded because both would recur.

**Clamping `document.body.width` does not emulate a viewport.** It reported 69
overflows across 110 route/width combinations. Every one was a false positive:
`position: fixed` elements size to the viewport, not the body, so they appear to
overflow a narrowed body. Real viewport emulation reported 8 — and those 8 were
real.

**Sorting overflow culprits by DOM order finds the wrong element.** The first
sweep blamed the navigation on every route. Sorting by how far right an element
actually extends, and excluding `position: fixed`, found the real causes:
`.exrow__tags`, `.wcard`, and the grid minima behind both.
