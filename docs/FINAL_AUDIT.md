# Final audit

A record of the production-hardening pass: what was inspected, what was found,
what was fixed, and what remains.

> **Accuracy note.** This describes work done and verified in this repository.
> It does not claim the platform is secure, fast or accessible in the absolute —
> several of those properties depend on infrastructure and review that this
> repository does not own, and those are listed as **REQUIRES REVIEW**.

---

## 1. What was inspected

| Area                    | Method                                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------ |
| Repository hygiene      | Root listing, `package.json`, ignore files                                                 |
| Secrets                 | grep across `src/`, `scripts/`, `index.html`, `vite.config.ts`; inspection of built bundle |
| Dependencies            | `npm audit`, dependency tree review, peer-range analysis                                   |
| Dangerous DOM APIs      | grep for `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `document.write`  |
| External origins        | grep for every `http(s)://` in source and in the vendored hero                             |
| The vendored 3D package | Read `SylvaHero` through to its iframe implementation; extracted the sandbox value         |
| Bundle and assets       | Raw and gzipped sizes; per-file audit of `public/`                                         |
| CSP and headers         | **Built the site and served it behind the real headers**, then read the console            |
| Accessibility           | In-browser audit of heading order, accessible names, labels, `lang`; manual keyboard pass  |
| SEO                     | Inspection of prerendered `<head>` and JSON-LD across sample routes                        |
| Content integrity       | Wrote 50 assertions over the data layer and ran them                                       |
| Code quality            | Full lint pass, triaged rule by rule                                                       |
| Design                  | Visual pass at 390 / 500 / 1440 across every page family, light and dark                   |

---

## 2. What was fixed

### Critical — would have shipped broken

| Finding                                                                                                                                                                                                                                 | Fix                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **`.stray { display: none }` hid the entire 404 page.** A previous pass assumed the class was a leftover decorative mark. It is the layout class on `NotFound.tsx`, and nothing else uses it — which is why the name read as decorative | Reverted, with a note in place of the deletion so it is not repeated                                                                   |
| **`frame-ancestors 'none'` blocked the site's own hero iframe.** The header applies to every response, including the 3D document our homepage frames                                                                                    | `'self'` — full clickjacking protection, permits the one case the site needs. `X-Frame-Options` matched to `SAMEORIGIN`                |
| **`script-src 'self'` killed the 3D intro sequence.** The page rendered, the canvas existed, and the terrain never appeared — a silent degradation to an empty sky                                                                      | Path-scoped CSP for `/landing-pages/*`. Hashes rejected: the file is vendored, so every upstream update would silently invalidate them |
| **No error boundary anywhere.** A single render throw unmounted the app to a white page                                                                                                                                                 | `ErrorBoundary` inside `<main>`, outside `<Routes>`. Navigation, palette and footer survive a page error                               |

### Security

| Finding                                                                                                                                                                                                                       | Fix                                                                                                                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`.gitignore` did not exist.** Nothing prevented committing `.env`                                                                                                                                                           | Full ignore file; `.env*` excluded, `.env.example` explicitly kept                                                                                                       |
| **The enquiry form logged visitor PII to the console.** `console.info("Enquiry ready to send:", enquiry)` wrote name, email, company and message to the visitor's browser console, where it is a persistent, shareable record | Removed. A test now asserts `console.log/info/debug` are never called during submission                                                                                  |
| **The form never submitted.** It simulated a round trip and reported success                                                                                                                                                  | Real transport in `src/lib/enquiry.ts`. Three distinct states, including an explicit "not configured" that tells the visitor nothing was sent rather than faking success |
| **No input length limits.** An unbounded `detail` field is how a form becomes a way to write a megabyte per request                                                                                                           | Ceilings on every field, as `maxLength` **and** re-checked in validation                                                                                                 |
| **No bot protection**                                                                                                                                                                                                         | Off-canvas honeypot, `aria-hidden`, `tabIndex={-1}`, `autoComplete="off"`. A hit resolves silently — telling a bot it was caught teaches whoever wrote it to adapt       |
| **No security headers**                                                                                                                                                                                                       | Full set for Netlify/Cloudflare (`public/_headers`) and Vercel (`vercel.json`), with every directive justified                                                           |
| **No environment documentation**                                                                                                                                                                                              | `.env.example` with an explicit warning that every `VITE_` variable is public                                                                                            |
| **`SITE.origin` hardcoded**                                                                                                                                                                                                   | Configurable via `VITE_SITE_ORIGIN`, with a Node fallback so build scripts and tests can read it                                                                         |

### Performance

| Finding                                                                                                                                                                                                                                                                                                                                             | Fix                                                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **648 KB downloaded for content nobody sees.** The vendored hero ships two 300 KB photographs and a 40 KB font inside `#stage`, which our override hides with `opacity: 0` — because `display: none` breaks the intro sequence. Opacity zero still lays out, still renders, and **still fetches**, eagerly, in parallel with the WebGL that matters | `prepare-hero.mjs` now points the images at a 1×1 data URI, points the `@font-face` at an unresolvable `local()` name, and deletes the orphaned binaries. Hero payload 1.5 MB → 796 KB |
| **Blank screen during lazy route loads**                                                                                                                                                                                                                                                                                                            | Skeleton that reserves the same height (protecting CLS) and is invisible for the first 300 ms, so nothing flashes on a fast connection                                                 |
| **No OpenGraph image** while every page claimed `summary_large_image` — which renders as an empty grey panel on X, Slack and LinkedIn                                                                                                                                                                                                               | `scripts/make-og.mjs`: a real 1200×630 PNG, encoded with a hand-written encoder over `node:zlib` rather than adding a native image dependency                                          |

### Code quality

| Finding                                                                              | Fix                                                                                                                         |
| ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| **No linter, no formatter, no tests**                                                | oxlint, Prettier, Vitest — all wired into `npm run verify`                                                                  |
| `useMemo(buildIndex, [])` passed a bare function reference                           | Inline expression. React's contract is that the factory takes no arguments; the previous form relied on that never changing |
| `Array#sort()` mutating the array `map()` just produced                              | `toSorted()`                                                                                                                |
| PRNG mutating a closure variable during render                                       | State threaded through the loop. Byte-identical output, nothing reassigned after render                                     |
| Non-null assertion on `SERVICES.find(...)` — a renamed slug would crash the homepage | Map lookup with a guard that drops the card                                                                                 |
| Object literal as a default prop                                                     | Hoisted to a stable reference                                                                                               |
| Shadowed variable in `WorkDetail`                                                    | Renamed                                                                                                                     |
| Unused expression in `useReveal`                                                     | `void` with an explanatory comment                                                                                          |
| Empty `src/content/` directory                                                       | Removed                                                                                                                     |
| Dead `font-stretch` declarations across two stylesheets                              | Removed — Geist has no width axis, so they were inert and misleading                                                        |
| **Two duplicate glossary terms** that had survived several manual reviews            | Removed. Found by the test suite on its first run                                                                           |

### Accessibility

| Finding                                                                                                                    | Fix                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| **Command palette backdrop was a `div` with a click handler** — invisible to assistive technology, unreachable by keyboard | A real `<button>` with an accessible label                                              |
| **Modal keyboard handling was on the dialog element**, so Escape only worked while focus was inside that subtree           | Moved to `document` in capture phase, attached only while open. Escape now always works |
| Dialog was not programmatically focusable                                                                                  | `tabIndex={-1}`                                                                         |

### Design

| Finding                                                             | Fix                                                                                                                                          |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 404 page hidden by a CSS regression                                 | See Critical                                                                                                                                 |
| `.opt` selection controls used a full pill radius at 237 px wide    | `--r-md`. A pill is the shape for a control you press once; these are toggles                                                                |
| Contact form sat at 736 px in a 1344 px shell with an empty half    | The "after you send" steps moved up to become the form's companion column, answering the question a visitor actually has while filling it in |
| Mega menu demoted one of five service groups to tag chips           | All five are columns. The previous treatment said something untrue about the taxonomy                                                        |
| Low-contrast capability-map and list notes, especially in dark mode | Raised a step in size and lifted to a 72 % text mix on dark                                                                                  |

---

## 3. Documentation created

| File                           | Purpose                                                                            |
| ------------------------------ | ---------------------------------------------------------------------------------- |
| `README.md`                    | Rewritten. Stack, structure, build, content, testing, limitations                  |
| `CONTRIBUTING.md`              | Code style, design-system rules, security rules, PR checklist                      |
| `CHANGELOG.md`                 | Started, Keep a Changelog format                                                   |
| `.env.example`                 | Every variable, with the public-by-construction warning                            |
| `docs/README.md`               | Index                                                                              |
| `docs/ARCHITECTURE.md`         | Shape, routing, content, 3D, motion, styling, error handling, SEO                  |
| `docs/DESIGN_SYSTEM.md`        | Type, colour, space, grid, radii, shadows, buttons, cards, motion, depth — and why |
| `docs/SECURITY.md`             | Threat model, CSP with decision records, forms, supply chain, privacy              |
| `docs/CONFIGURATION.md`        | Every variable and tuning knob, with failure modes                                 |
| `docs/DEPLOYMENT.md`           | Build, hosts, headers, caching, rollback, monitoring, CI                           |
| `docs/THIRD_PARTY_SERVICES.md` | Every external dependency and what it sees                                         |
| `docs/QA_CHECklist.md`         | Pre-release checklist, auto vs manual marked                                       |
| `docs/PRODUCTION_READINESS.md` | Launch gate with DONE / REQUIRES REVIEW / FUTURE                                   |
| `docs/FINAL_AUDIT.md`          | This document                                                                      |

---

## 4. Verification

```
npm run verify        typecheck → lint → test → build
```

| Check                                | Result                                                   |
| ------------------------------------ | -------------------------------------------------------- |
| `tsc --noEmit`                       | **Pass**, strict, no `any` in application code           |
| `oxlint`                             | **0 errors**, 3 rules relaxed with recorded reasons      |
| `vitest run`                         | **50 / 50 pass**                                         |
| `vite build`                         | **Pass**                                                 |
| `prerender`                          | 58 routes, 6 alias stubs, 404, sitemap (56 URLs), robots |
| `npm audit`                          | **0 vulnerabilities**                                    |
| Duplicate titles / descriptions      | **0**                                                    |
| Internal links resolving             | **All**                                                  |
| CSP served behind real headers       | **0 violations**, hero renders                           |
| Heading order, names, labels, `lang` | **No issues found**                                      |

---

## 5. Remaining issues

### Blocking launch

1. **Production domain unconfirmed.** `VITE_SITE_ORIGIN` defaults to a guess
   baked into every canonical URL, OG tag and sitemap entry.
2. **Enquiry form has no endpoint.** It validates and honestly reports that
   nothing was sent. Defensible for a soft launch; not for a site whose primary
   conversion is that form.
3. **`VITE_CONTACT_EMAIL` is a placeholder** — the only route in while the form
   has no transport.
4. **Security headers untested on the real host.** Verified locally against the
   exact policy; not verified on your CDN.

### Known weaknesses, mitigated but not eliminated

5. **The 3D iframe sandbox.** `allow-scripts` plus `allow-same-origin` is
   hardcoded in the vendored component and permits sandbox escape. Mitigated by
   first-party hosting, a path-scoped CSP with `connect-src 'none'`, and a
   build-time validator. Not removable without patching or replacing the
   component.
6. **`style-src 'unsafe-inline'` cannot currently be removed.** React writes
   inline `style` attributes for the custom properties that drive the 3D
   scenes. A nonce cannot cover style attributes. Residual risk is narrow —
   style-src injection permits exfiltration via crafted selectors, not code
   execution, and `script-src` is strict.
7. **No type-aware lint rules.** No `typescript-eslint` release supports
   TypeScript 7. oxlint covers correctness and accessibility; type-aware rules
   return when the ecosystem catches up.

### Content awaiting real facts

8. Six case studies with no client name, date or result.
9. Four FAQ answers marked `needsFigure` — pricing, timelines, team.
10. `/privacy` and `/terms` are honest `noindex` stubs.
11. Social links are `#` placeholders.

### Not done, not blocking

12. No CI pipeline.
13. No monitoring or uptime checks.
14. No screen-reader pass.
15. No Lighthouse run on production hardware.
16. Fonts are not self-hosted.
17. OpenGraph images carry no text.

---

## 6. Recommended future work

| Priority | Item                                                    | Why                                                               |
| -------- | ------------------------------------------------------- | ----------------------------------------------------------------- |
| High     | CI running `npm run verify`                             | The suite already caught content bugs that survived manual review |
| High     | Uptime check plus client error reporting                | A static site fails by disappearing                               |
| High     | Screen-reader pass                                      | Automated checks are not a substitute                             |
| Medium   | Dependabot or Renovate, plus `npm audit` in CI          | Turns a new advisory into a failing build                         |
| Medium   | Self-host fonts                                         | Removes an origin, a privacy disclosure, and a render dependency  |
| Medium   | Per-page OG images with the title rendered              | Needs `satori` plus `resvg`                                       |
| Medium   | Adaptive 3D quality by device                           | `three.min.js` is 608 KB and unavoidable today                    |
| Low      | Header-drift check between `_headers` and `vercel.json` | Currently a manual discipline                                     |
| Low      | Visual regression testing                               | The design system is now stable enough to lock                    |
| Low      | Replace the vendored hero with a first-party scene      | Removes the sandbox weakness and 608 KB                           |

---

## 7. Assessment

**What is genuinely production-grade:** the build pipeline, the type safety, the
content-integrity tests, the security header configuration, the error handling,
the SEO architecture, the accessibility of the interactive components, and the
documentation.

**What is not yet a product:** the enquiry form has nowhere to send an enquiry,
and the site does not know its own domain. Both are decisions rather than
engineering, and both are named as blocking.

**What was most valuable in this pass:** testing the CSP by actually serving the
site behind it. Two of the three critical findings came from that single step,
and both would have shipped as silent visual failures — a hero that renders an
empty sky is not an error anyone reports, it is just a worse website.

**The most instructive finding:** 648 KB on the critical path for content hidden
by `opacity: 0`. It had been there through several performance-conscious passes
because the hiding was correct, the reasoning behind it was documented, and
nobody thought to ask what the hidden thing was still downloading.
