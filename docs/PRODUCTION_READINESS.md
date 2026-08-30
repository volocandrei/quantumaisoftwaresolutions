# Production readiness

Honest status of the Quantum AI platform against a launch gate.

**Three states are used and the distinction matters:**

- **DONE** — implemented and verified in this repository
- **REQUIRES REVIEW** — needs a decision, real content, or infrastructure this
  repository does not own
- **FUTURE** — a genuine improvement, not a launch blocker

> Nothing below claims the site is secure, fast or accessible in the absolute.
> Each line says what was checked and how.

---

## Gate

### Build and code quality

|                    | Item                         | Evidence                                                      |
| ------------------ | ---------------------------- | ------------------------------------------------------------- |
| ✅ DONE            | Production build succeeds    | `npm run build`                                               |
| ✅ DONE            | Type check passes            | `tsc --noEmit`, `strict`, no `any` in app code                |
| ✅ DONE            | Lint passes with zero errors | `oxlint` — 3 rules relaxed with recorded reasons              |
| ✅ DONE            | Tests pass                   | 50 assertions, Vitest                                         |
| ✅ DONE            | Formatter configured         | Prettier + `.prettierignore`                                  |
| ✅ DONE            | Single verification command  | `npm run verify`                                              |
| ⚠️ REQUIRES REVIEW | CI pipeline                  | Not configured. Recipe in `DEPLOYMENT.md`                     |
| 🔵 FUTURE          | Type-aware lint rules        | Blocked: no `typescript-eslint` release supports TypeScript 7 |

### Security

|                    | Item                                                | Evidence                                                                                                                                      |
| ------------------ | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| ✅ DONE            | No secrets in source or bundle                      | grep across `src/`, `scripts/`, `index.html`; bundle inspected                                                                                |
| ✅ DONE            | `.gitignore` covers `.env*`, keeps `.env.example`   | Was **missing entirely** before this pass                                                                                                     |
| ✅ DONE            | `.env.example` documents every variable             | With a warning that all are public                                                                                                            |
| ✅ DONE            | 0 dependency vulnerabilities                        | `npm audit`, 4 production dependencies                                                                                                        |
| ✅ DONE            | No `dangerouslySetInnerHTML` / `eval` / `innerHTML` | Enforced as lint errors                                                                                                                       |
| ✅ DONE            | CSP implemented **and tested**                      | Served behind real headers; **two bugs found and fixed**                                                                                      |
| ✅ DONE            | Full security header set                            | `public/_headers` + `vercel.json`                                                                                                             |
| ✅ DONE            | Form length ceilings, honeypot, no PII logging      | `src/lib/enquiry.ts`; asserted by test                                                                                                        |
| ✅ DONE            | Errors never expose stacks to visitors              | `ErrorBoundary`                                                                                                                               |
| ⚠️ REQUIRES REVIEW | Server-side validation and rate limiting            | Cannot exist until an endpoint does                                                                                                           |
| ⚠️ REQUIRES REVIEW | Security contact and `security.txt`                 | No route for a researcher to reach you                                                                                                        |
| ⚠️ REQUIRES REVIEW | 3D iframe sandbox weakness                          | `allow-scripts` plus `allow-same-origin`, hardcoded upstream. Mitigated by first-party hosting and `connect-src 'none'`. See `SECURITY.md` §4 |
| 🔵 FUTURE          | Dependabot or Renovate                              |                                                                                                                                               |
| 🔵 FUTURE          | Remove `style-src 'unsafe-inline'`                  | Needs every runtime custom property out of inline styles — not currently possible                                                             |

### Performance

|                    | Item                                                   | Evidence                                                                  |
| ------------------ | ------------------------------------------------------ | ------------------------------------------------------------------------- |
| ✅ DONE            | **648 KB removed from the hero critical path**         | Two 300 KB photos and a 40 KB font loading eagerly for hidden DOM         |
| ✅ DONE            | Main chunk 147 KB gzipped                              | Measured on the production build                                          |
| ✅ DONE            | CSS 41 KB gzipped across 10 files                      |                                                                           |
| ✅ DONE            | Route-level code splitting                             | 1–11 KB per route; Home eager because it owns the hero                    |
| ✅ DONE            | Fonts: 3 variable families, `swap`, preconnected       |                                                                           |
| ✅ DONE            | Immutable caching on hashed assets, revalidate on HTML | Both header files                                                         |
| ✅ DONE            | Loading skeleton reserves height                       | Protects CLS; invisible under 300 ms                                      |
| ✅ DONE            | All non-hero 3D is compositor-only CSS                 | No second WebGL context                                                   |
| ⚠️ REQUIRES REVIEW | Lighthouse and field data on production hardware       | Only local measurement so far                                             |
| ⚠️ REQUIRES REVIEW | Hero on low-end mobile                                 | `three.min.js` is 608 KB and unavoidable while the hero is this component |
| 🔵 FUTURE          | Adaptive 3D quality by device                          |                                                                           |
| 🔵 FUTURE          | Self-host fonts                                        | Removes one origin and one privacy disclosure                             |

### Accessibility

|                    | Item                                                  | Evidence                                        |
| ------------------ | ----------------------------------------------------- | ----------------------------------------------- |
| ✅ DONE            | Semantic HTML, one `h1`, no heading skips             | Verified in-browser                             |
| ✅ DONE            | Every interactive element named; every input labelled | Verified in-browser                             |
| ✅ DONE            | Keyboard operable throughout                          | Nav, mega menu, palette, accordions, 4 diagrams |
| ✅ DONE            | Modal keyboard handling on `document`                 | Escape works regardless of focus position       |
| ✅ DONE            | Palette backdrop is a real `<button>`                 | Was a `div` with a click handler                |
| ✅ DONE            | Focus ring with halo, visible on same-hue cards       |                                                 |
| ✅ DONE            | `prefers-reduced-motion` disables everything          |                                                 |
| ✅ DONE            | `pointer: coarse` disables pointer-driven effects     |                                                 |
| ⚠️ REQUIRES REVIEW | Screen-reader pass (NVDA / VoiceOver)                 | Automated checks are not a substitute           |
| ⚠️ REQUIRES REVIEW | Contrast audit at every accent                        | Spot-checked, not exhaustive                    |
| 🔵 FUTURE          | `axe-core` in CI                                      |                                                 |

### SEO

|                    | Item                                                      | Evidence                                                          |
| ------------------ | --------------------------------------------------------- | ----------------------------------------------------------------- |
| ✅ DONE            | 56 indexable routes, unique title and description each    | Asserted by test                                                  |
| ✅ DONE            | Prerendered `<head>` per route                            | Not dependent on JS execution                                     |
| ✅ DONE            | Canonical on every page                                   |                                                                   |
| ✅ DONE            | OpenGraph and Twitter, **with a real image**              | Was `summary_large_image` with no image — a broken grey panel     |
| ✅ DONE            | JSON-LD: Organization, WebPage, page type, BreadcrumbList | Validated by inspection                                           |
| ✅ DONE            | `sitemap.xml` excludes noindex pages and aliases          |                                                                   |
| ✅ DONE            | `robots.txt` with sitemap reference                       |                                                                   |
| ✅ DONE            | Clean, predictable URLs                                   |                                                                   |
| ✅ DONE            | Dense internal linking                                    | Every service, article and case study cross-links                 |
| ⚠️ REQUIRES REVIEW | **Production domain unconfirmed**                         | `VITE_SITE_ORIGIN` default is a guess, baked into every canonical |
| 🔵 FUTURE          | Per-page OG images with the title rendered                | Needs a font rasteriser                                           |

### Content

|                    | Item                                                            | Evidence                            |
| ------------------ | --------------------------------------------------------------- | ----------------------------------- |
| ✅ DONE            | No invented client, metric, partnership, certification or award | Asserted by test for projects       |
| ✅ DONE            | Pending facts visibly marked                                    | `<Pending>` and `needsFigure`       |
| ⚠️ REQUIRES REVIEW | Six case studies await client names, dates, results             |                                     |
| ⚠️ REQUIRES REVIEW | Four FAQ answers await real figures                             | `grep -rn "needsFigure: true"`      |
| ⚠️ REQUIRES REVIEW | `/privacy` and `/terms` are honest noindex stubs                | A legal exercise, not a writing one |
| ⚠️ REQUIRES REVIEW | Social links are `#` placeholders                               |                                     |
| ⚠️ REQUIRES REVIEW | `VITE_CONTACT_EMAIL` is a placeholder                           |                                     |
| ⚠️ REQUIRES REVIEW | Team composition unstated                                       | Two FAQ answers say so explicitly   |

### Operations

|                    | Item                                                    | Evidence                                            |
| ------------------ | ------------------------------------------------------- | --------------------------------------------------- |
| ✅ DONE            | Error boundary with a designed fallback                 |                                                     |
| ✅ DONE            | 404 in the design system                                |                                                     |
| ✅ DONE            | Deployment documented for 3 host families               | `DEPLOYMENT.md`                                     |
| ✅ DONE            | Rollback documented, with its caveat                    |                                                     |
| ⚠️ REQUIRES REVIEW | **Enquiry form has no endpoint**                        | Degraded mode is honest, but the form does not work |
| ⚠️ REQUIRES REVIEW | No monitoring                                           | `ErrorBoundary.onError` is the seam                 |
| ⚠️ REQUIRES REVIEW | No uptime check                                         |                                                     |
| 🔵 FUTURE          | Header-drift check between `_headers` and `vercel.json` |                                                     |

---

## Blocking for launch

Everything else can ship. These cannot:

1. **Confirm the production domain** and set `VITE_SITE_ORIGIN`. Every canonical
   URL, OG tag and sitemap entry is currently a guess.
2. **Wire the enquiry form, or remove it.** Today it validates and honestly
   reports that nothing was sent — defensible for a soft launch, not for a site
   whose primary conversion is that form.
3. **Replace `VITE_CONTACT_EMAIL`.** It is the only route in while the form has
   no endpoint.
4. **Publish `/privacy`** if anything is added that sets a cookie, stores data,
   or transmits an enquiry. Not required by the current build, which collects
   nothing.
5. **Verify security headers on the real host.** They are tested locally against
   the exact policy; they are not tested on your CDN.

## Recommended before launch

6. Real social profile URLs, or remove the links.
7. A screen-reader pass.
8. Lighthouse on production hardware, especially mobile.
9. CI running `npm run verify`.
10. Uptime monitoring.

## Recommended soon after

11. Client error reporting via `ErrorBoundary.onError`.
12. Dependabot or Renovate.
13. Self-hosted fonts.
14. The first real case study with cleared metrics — the six archetypes are
    honest, but a named result is what the archive is for.

---

## Measured baselines

Record these so regressions are visible.

| Metric                     | Value                          | Where                       |
| -------------------------- | ------------------------------ | --------------------------- |
| Main JS chunk              | 469 KB raw / **147 KB gzip**   | `dist/assets/index-*.js`    |
| CSS                        | 160 KB raw / **41 KB gzip**    | `dist/assets/index-*.css`   |
| Largest route chunk        | 34 KB raw / 11 KB gzip         | `ServiceDetail`             |
| Total `dist/`              | 2.3 MB                         | of which 796 KB is the hero |
| Hero payload               | **796 KB**, down from 1.5 MB   | `three.min.js` only         |
| Indexable routes           | 56                             | `sitemap.xml`               |
| Prerendered files          | 58 plus 6 alias stubs plus 404 |                             |
| Test assertions            | 50                             |                             |
| Lint errors                | 0                              |                             |
| Dependency vulnerabilities | 0                              | `npm audit`                 |
| Production dependencies    | 4                              |                             |
