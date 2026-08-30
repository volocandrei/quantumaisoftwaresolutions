# Third-party services

Every external dependency, what it sees, and what happens when it fails.

**Summary: one external origin is contacted at runtime.** No analytics, no
tracking, no embeds, no CDN scripts, no fonts beyond the one entry below.

---

## Runtime

### Google Fonts

|                 |                                                                |
| --------------- | -------------------------------------------------------------- |
| **Origins**     | `fonts.googleapis.com` (CSS), `fonts.gstatic.com` (font files) |
| **Purpose**     | Geist, Geist Mono, Newsreader                                  |
| **When**        | Every page load                                                |
| **Data sent**   | Visitor IP, User-Agent, `Referer`                              |
| **Cookies**     | None set on these origins                                      |
| **Credentials** | None. `<link crossorigin>` on the font origin                  |
| **CSP**         | Allowed in `style-src` and `font-src`                          |

**Failure behaviour:** the stylesheet fails to load, the browser falls back to
`system-ui` / `ui-monospace` / `Georgia`. The site remains fully usable and
laid out — the fallback stacks are declared in `--display`, `--ui`, `--machine`
and `--editorial`. Metrics differ, so line counts shift slightly.

**Privacy note:** Google receives an IP and User-Agent on the font request.
Some jurisdictions and privacy postures treat that as a transfer requiring
disclosure.

**To remove it:** download the three families, serve from `public/fonts/`,
replace the `<link>` in `index.html` with local `@font-face` declarations, and
drop both Google origins from the CSP in `public/_headers` **and**
`vercel.json`. Cost: roughly 150–250 KB of font files in the repository and
manual subsetting. Benefit: one fewer origin, one fewer disclosure.

---

## Build time

### npm registry

Standard. Pinned by `package-lock.json`; `npm ci` in CI.

**Four production dependencies:**

| Package                 | Purpose     | Risk notes    |
| ----------------------- | ----------- | ------------- |
| `react`, `react-dom`    | UI          |               |
| `react-router-dom`      | Routing     |               |
| `@designcodeio/threeui` | The 3D hero | **See below** |

`npm audit`: **0 vulnerabilities** at the time of writing.

### `@designcodeio/threeui`

The only dependency with a meaningful security profile.

|                |                                                                                     |
| -------------- | ----------------------------------------------------------------------------------- |
| **Used for**   | `SylvaHero` only, imported by subpath (`/components/SylvaHero`) not the barrel      |
| **Ships**      | A complete landing page for another brand, plus `three.min.js` and assets           |
| **At runtime** | Renders an iframe pointing at a **first-party** document in `public/landing-pages/` |
| **Network**    | The vendored document makes **no external requests** — verified by grep             |

**Why the subpath import.** The barrel re-exports ~100 components. Importing it
made the build ten times slower and emitted encoding warnings from renderers
this site never uses.

**Known weakness.** The iframe's sandbox is hardcoded to
`allow-scripts allow-same-origin`, which together permit the framed document to
remove its own sandbox and escape. The browser warns about this. Mitigations and
the decision record are in
[`SECURITY.md`](SECURITY.md#4-the-3d-iframe).

**Failure behaviour:** if the package restructures,
`scripts/prepare-hero.mjs` validates the selectors it depends on and **fails the
build** rather than shipping a hero with another brand's navigation on it.

> **REQUIRES REVIEW on every upgrade:** re-check the vendored document for
> external requests. The prepare script validates structure, not network
> behaviour.

---

## Not used

Stated explicitly so their absence is a decision rather than an oversight:

|                         |                                              |
| ----------------------- | -------------------------------------------- |
| Analytics               | None. No GA, Plausible, Fathom, PostHog      |
| Error reporting         | None. `ErrorBoundary.onError` is the seam    |
| Tag managers            | None                                         |
| Session recording       | None                                         |
| A/B testing             | None                                         |
| Chat widgets            | None                                         |
| CDN-hosted scripts      | None. `script-src 'self'`                    |
| Embedded video          | None                                         |
| Maps                    | None                                         |
| Social embeds           | None                                         |
| Consent management      | **Not needed today** — nothing to consent to |
| Cookies                 | **None set**                                 |
| Local / session storage | **Not used**                                 |
| Form service            | None. `VITE_CONTACT_ENDPOINT` is unset       |

---

## Adding a third party

The checklist, in order:

1. **Is the platform sufficient?** The OpenGraph image is a hand-written PNG
   encoder over `node:zlib` rather than `sharp`, for exactly this reason.
2. **What origin does it contact?** It must be added to the correct CSP
   directive in **both** `public/_headers` and `vercel.json`.
3. **What data does it see?** IP and User-Agent at minimum. More if it runs
   script.
4. **Does it set cookies or use storage?** If yes, the privacy position changes
   and `/privacy` becomes a prerequisite rather than a stub.
5. **What happens when it fails?** Slow or unreachable third parties are the
   most common cause of a slow page.
6. **Document it here** before merging.
