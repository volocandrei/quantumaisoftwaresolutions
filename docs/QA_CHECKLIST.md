# QA checklist

Run before any release. Items marked **[auto]** are covered by `npm run verify`
and need no manual work unless it fails.

```bash
npm run verify   # typecheck → lint → test → build
npm run serve    # then verify against THIS, not `npm run preview`
```

> **`npm run preview` is an SPA server.** It returns the homepage's HTML for
> every path, so per-route checks against it always pass and always mean
> nothing. An entire audit pass was invalidated by this once; it is at the top
> of this file so it is not repeated.

---

## Build and code

- [ ] **[auto]** `npm run typecheck` — no errors
- [ ] **[auto]** `npm run lint` — no errors (warnings are acceptable)
- [ ] **[auto]** `npm test` — the suite passes (77 assertions at time of writing)
- [ ] **[auto]** `npm run build` — succeeds
- [ ] `npx prettier --check .` — no drift
- [ ] `npm audit` — no high or critical
- [ ] No `console.log` left in `src/`
- [ ] No `TODO(you)` that should have been resolved this release

## Content integrity

- [ ] **[auto]** No duplicate titles or meta descriptions
- [ ] **[auto]** Every `related` / `prerequisite` slug resolves
- [ ] **[auto]** No unverified project publishes a metric, client or outcome
- [ ] **[auto]** Glossary is alphabetical and free of duplicates
- [ ] **[auto]** No alias collides with, or chains to, a real route
- [ ] `grep -rn "needsFigure: true" src/data/` — every remaining one is intended
- [ ] `grep -rn "<Pending" src/` — every marker is intended
- [ ] No invented client name, metric, partnership, certification or award

## Design

- [ ] Headings are near-black on light, near-white on dark
- [ ] No heading wraps to an orphan word or a one-word final line
- [ ] One clear focal point per section
- [ ] Card radii, shadows and padding are consistent within a screen
- [ ] Primary CTA is chromatic; secondary is neutral
- [ ] `.accent-edge` bars are invisible at rest, drawn on hover
- [ ] No decorative line, dot or glow that marks nothing
- [ ] Whitespace reads as composition, not as a missing element

## Responsive

Check **390, 768, 1024, 1440, 1920**:

- [ ] `document.documentElement.scrollWidth <= window.innerWidth` on every page
- [ ] Hero headline still commanding at 390 px
- [ ] Buttons full-width and full-height on mobile
- [ ] Workflow rail rotates to vertical below 820 px
- [ ] Mega menu collapses to three columns below 1180 px
- [ ] Article contents sidebar absent below 1040 px
- [ ] No text below 15 px anywhere except deliberate `--t-micro` labels

## Accessibility

- [ ] Exactly one `h1` per page; no heading-level skips
- [ ] Every interactive element has an accessible name
- [ ] Every input has a label
- [ ] Full keyboard pass: nav → mega menu → page → form → footer
- [ ] Focus visible at every step, including on same-hue cards
- [ ] `⌘K` opens the palette; arrows navigate; Enter goes; Escape closes
- [ ] All four diagrams operable with arrows / Home / End
- [ ] FAQ accordion operable and announces state
- [ ] With `prefers-reduced-motion: reduce`, **nothing** animates
- [ ] Text contrast passes AA on light and dark
- [ ] `<html lang>` present

## Security

- [ ] `curl -sI /` shows CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`
- [ ] Zero CSP violations in the console on the homepage
- [ ] **The 3D terrain is visible** — the canary for the hero's CSP scope
- [ ] `public/_headers` and `vercel.json` carry the same policy
- [ ] No secret in the bundle: `grep -riE "(api[_-]?key|secret|token)" dist/assets/*.js`
- [ ] Form: length ceilings hold when text is pasted past them
- [ ] Form: nothing logged to the console on submit
- [ ] `.env.local` is not committed

## Performance

- [ ] Main JS chunk ≤ ~150 KB gzipped
- [ ] CSS ≤ ~45 KB gzipped
- [ ] `dist/landing-pages/inner-green-assets/` contains **only** `three.min.js`
      — the 648 KB of dead imagery has not returned
- [ ] No layout shift as fonts swap in
- [ ] Lighthouse performance ≥ 85 on the homepage, ≥ 95 elsewhere
- [ ] Hero renders on a mid-range phone without dropping the page

## SEO

- [ ] Every page has a unique title and description
- [ ] Canonical URLs use the **production** origin
- [ ] `sitemap.xml` — 56 URLs, no `noindex` page among them
- [ ] `robots.txt` reachable and not blocking everything
- [ ] `/privacy` and `/terms` are still `noindex` while stubs
- [ ] JSON-LD validates — Google Rich Results Test
- [ ] Breadcrumbs present on paths two segments deep or more
- [ ] Sharing a URL in Slack renders the OG image

## Routes

- [ ] Every route in the sitemap returns 200
- [ ] All six aliases redirect to their canonical
- [ ] An unknown path renders the 404, not a blank page
- [ ] Browser back and forward behave after an alias redirect
- [ ] Deep-linking directly to a lazy route works

## Forms

- [ ] Submitting empty shows errors and focuses the first invalid field
- [ ] Errors clear as the visitor starts fixing them
- [ ] With no endpoint configured, the visitor is told **nothing was sent**
- [ ] With an endpoint, success and failure are both reported accurately
- [ ] The honeypot is unreachable by keyboard and by screen reader

## States

- [ ] Loading skeleton appears on a throttled connection, not on a fast one
- [ ] Error boundary shows the designed page, no stack trace
- [ ] Navigating away from the error page clears it with no flash
- [ ] Glossary and insights filters have a real empty state
- [ ] Dark mode: every section, including diagrams and forms

## Sign-off

```
Version    ______   Date ______   By ______
Notes      ______________________________________________
```
