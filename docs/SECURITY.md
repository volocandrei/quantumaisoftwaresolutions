# Security

The security model for the Quantum AI platform, what it actually protects
against, and — as importantly — what it does not.

> **Accuracy note.** Nothing here claims the site is secure. It describes
> controls that exist, controls that are absent and why, and the residual risks
> that remain. Sections marked **REQUIRES REVIEW** need work by someone with
> access to infrastructure this repository does not own.

---

## 1. What this application is

A **static site**. No server, no database, no sessions, no authentication, no
user accounts, no admin surface, no file uploads, no API routes.

That shape removes most of the categories a security review normally covers,
and it is worth stating plainly so the remaining surface is easy to see:

| Category                | Status                                                       |
| ----------------------- | ------------------------------------------------------------ |
| Authentication          | **None.** No login exists                                    |
| Authorisation           | **None.** No protected resources exist                       |
| Sessions / cookies      | **None set by this application**                             |
| CSRF                    | **Not applicable.** No authenticated state-changing endpoint |
| SQL / NoSQL injection   | **Not applicable.** No database                              |
| File uploads            | **None**                                                     |
| Server-side rendering   | **None at runtime.** Prerendering is build time              |
| Local / session storage | **Not used**                                                 |
| Analytics / tracking    | **None installed**                                           |

**The actual attack surface is three things:** the enquiry form, the vendored
3D iframe, and the dependency tree.

---

## 2. Secrets

**There are none in this repository.** Verified by grep across `src/`,
`scripts/`, `index.html` and `vite.config.ts` for key/secret/token/password
patterns, and by inspecting the built bundle.

### The rule

Vite inlines any `VITE_`-prefixed variable into the client bundle **at build
time**. It is not "sent to the client at runtime" — it is a string literal in a
file anyone can read with view-source.

> **There is no such thing as a private `VITE_` variable.**

If a value would be a problem in view-source, it does not belong in a `VITE_`
variable, and the feature needing it belongs behind a server endpoint that holds
the secret.

The three variables in use (`VITE_SITE_ORIGIN`, `VITE_CONTACT_ENDPOINT`,
`VITE_CONTACT_EMAIL`) are all deliberately public. See
[`CONFIGURATION.md`](CONFIGURATION.md).

### Hygiene

`.gitignore` excludes `.env` and `.env.*` while explicitly committing
`.env.example`. The negation is ordered last so the broad pattern does not
shadow it.

---

## 3. Content Security Policy

Shipped in `public/_headers` (Netlify, Cloudflare Pages) and `vercel.json`
(Vercel). **The two files carry the same policy and must be changed together.**

### Site-wide

```
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com;
img-src 'self' data:;
media-src 'self';
frame-src 'self';
connect-src 'self';
worker-src 'self' blob:;
object-src 'none';
base-uri 'self';
form-action 'self';
frame-ancestors 'self';
upgrade-insecure-requests
```

**`script-src 'self'` with no `'unsafe-inline'`.** The prerenderer emits JSON-LD
as `<script type="application/ld+json">`, which is _data_, not script —
`script-src` does not apply to it. This was verified before writing the policy;
getting it wrong would have meant either broken structured data or a needlessly
loose `script-src`.

**`style-src` needs `'unsafe-inline'` and cannot currently lose it.** React
writes inline `style` attributes for the CSS custom properties that drive the 3D
scenes, the tilt system and the reading progress bar — `--tx`, `--ty`, `--read`,
`--depth`, written per element thousands of times per page. A nonce cannot cover
style _attributes_, only `<style>` elements. The residual risk is narrow:
style-src injection permits exfiltration through crafted selectors, not code
execution, and `script-src` is strict.

**`connect-src 'self'`.** If `VITE_CONTACT_ENDPOINT` points at a third-party
form service, **its origin must be added here** or the request is blocked. That
is deliberate — changing where enquiries go should require an explicit policy
edit.

### The 3D document — a narrower, path-scoped policy

`/landing-pages/*` gets its own policy permitting inline scripts:

```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
img-src 'self' data:; font-src 'self' data:; connect-src 'none'; object-src 'none';
base-uri 'none'; form-action 'none'; frame-ancestors 'self'
```

The vendored document contains three inline `<script>` blocks: a
feature-detection one-liner and the intro sequence that ends by setting
`is-ready intro-done` on its body — which is what reveals the terrain.

Under the site-wide policy those were blocked. **The page still rendered, the
canvas still existed, and the terrain never appeared.** The hero degraded
silently to an empty sky. Found by serving the built output behind the real
headers and reading the console.

Two ways to fix it, and why this one:

| Option                           | Verdict                                                                                                                                                                                                                           |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sha256-` hashes in `script-src` | **Rejected.** The file is vendored — every upstream package update silently invalidates the hashes and breaks the hero again, with no build-time signal. A control that fails open on upgrade is worse than one scoped correctly. |
| Path-scoped `'unsafe-inline'`    | **Chosen.** One directory, one first-party-hosted document, no user input, no network calls of its own.                                                                                                                           |

Everything else in that scope is **tighter** than site-wide: it may not connect
anywhere (`connect-src 'none'`), may not navigate the top-level page, and may
not load anything outside its own directory.

### Other headers

| Header                         | Value                                          | Purpose                                                                        |
| ------------------------------ | ---------------------------------------------- | ------------------------------------------------------------------------------ |
| `Strict-Transport-Security`    | `max-age=63072000; includeSubDomains; preload` | **Only enable `preload` once every subdomain is HTTPS** — difficult to reverse |
| `X-Content-Type-Options`       | `nosniff`                                      |                                                                                |
| `X-Frame-Options`              | `SAMEORIGIN`                                   | Matches `frame-ancestors 'self'`                                               |
| `Referrer-Policy`              | `strict-origin-when-cross-origin`              |                                                                                |
| `Permissions-Policy`           | all denied except `fullscreen=(self)`          | A compromised dependency cannot ask on our behalf                              |
| `Cross-Origin-Opener-Policy`   | `same-origin`                                  |                                                                                |
| `Cross-Origin-Resource-Policy` | `same-origin`                                  |                                                                                |

**COEP is deliberately not set to `require-corp`.** The hero iframe and Google
Fonts would both need CORP headers we do not control. Breaking the hero to gain
cross-origin isolation the site has no use for is a bad trade.

### Two bugs this testing caught

Recorded because they are exactly the failure mode of an untested policy:

1. **`frame-ancestors 'none'` broke the hero.** The header applies to _every_
   response including the 3D document our own page frames. `'self'` keeps the
   full clickjacking protection while permitting the one case the site needs.
2. **`script-src 'self'` killed the intro sequence.** Fixed with the path-scoped
   policy above.

> **REQUIRES REVIEW:** re-verify against <https://securityheaders.com> after the
> first production deploy, and watch the console for violations.

---

## 4. The 3D iframe

The hero renders `@designcodeio/threeui`'s `SylvaHero`, which mounts an iframe
with a hardcoded sandbox:

```
allow-downloads allow-forms allow-modals allow-popups allow-same-origin allow-scripts
```

**`allow-scripts` + `allow-same-origin` together mean the framed document can
remove its own sandbox attribute and escape.** The browser warns about this in
the console. The sandbox value is hardcoded inside the vendored component and
cannot be overridden by a prop.

### Why the residual risk is low, and what actually mitigates it

- **The framed document is first-party.** It is served from our own origin at
  `public/landing-pages/`, not fetched from a third party. Verified: it makes no
  external requests — no CDN scripts, no analytics, no remote fonts, no images
  from anywhere but its own directory.
- **`scripts/prepare-hero.mjs` rewrites it at build time** and validates that
  the markup it depends on is present, so an upstream restructure fails the
  build rather than shipping silently.
- **The path-scoped CSP constrains it** far more tightly than the sandbox does:
  `connect-src 'none'` means it cannot exfiltrate anywhere regardless of what
  scripts run inside it.
- **`frame-ancestors 'self'`** means nobody else can frame it.

### If the risk profile changes

If `@designcodeio/threeui` ever pointed at a remote `sourceUrl`, or if the
vendored document began making network calls, this becomes a genuine problem.
The mitigations, in order of preference:

1. Vendor the WebGL scene directly and drop the iframe.
2. Serve the hero from a separate origin so `allow-same-origin` is meaningless.
3. Remove `allow-same-origin` by patching the component.

> **REQUIRES REVIEW:** re-check the vendored document for external requests on
> every `@designcodeio/threeui` upgrade. `scripts/prepare-hero.mjs` validates
> structure, not network behaviour.

---

## 5. Forms

One form: the enquiry form at `/contact`. Logic in `src/lib/enquiry.ts`,
separated from the page so it can be tested and audited in one screen.

### The client validation is not a security control

It runs in the browser. Anyone can skip it by POSTing to the endpoint directly
with `curl`. It exists so a person filling in the form is told about a mistake
before submitting — that is usability.

> **The endpoint MUST re-validate every field, re-enforce every length limit,
> and rate-limit by IP.** If it does not, this form is an open relay into
> whatever it writes to.

### What the client does do

| Control              | Detail                                                                                                                                                                                                                                                                       |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Length ceilings**  | `name` 120, `company` 160, `email` 254 (RFC 5321), `detail` 4000, `intents` 10. Enforced as `maxLength` on the input _and_ re-checked in `validateEnquiry` — the attribute is courtesy, the check runs when someone pastes past it                                           |
| **Honeypot**         | A `website` field, positioned off-canvas, `aria-hidden`, `tabIndex={-1}`, `autoComplete="off"`. Not `display: none` — that is what the more capable bots check for. Non-empty on submit resolves **silently**; telling a bot it was caught teaches whoever wrote it to adapt |
| **Payload trimming** | Every string is trimmed and hard-sliced to its limit before serialisation, so a DOM edit cannot inflate the request                                                                                                                                                          |
| **No credentials**   | `credentials: "omit"` — the request carries no session and needs none                                                                                                                                                                                                        |
| **No logging**       | See below                                                                                                                                                                                                                                                                    |

### Email validation is deliberately permissive

`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`. A stricter pattern rejects more real addresses.
Tests assert that `alex+quantum@…`, `a.b.c@sub.domain.example` and
`o'brien@…` all pass — every one is deliverable, and a validator that turns them
away loses enquiries invisibly. Confirming an address is the job of sending mail
to it.

### Failure states are honest

Three distinct outcomes, and the distinction matters:

- **Sent** — the endpoint returned 2xx.
- **Failed** — the endpoint returned non-2xx or the request threw. The visitor
  is offered an email address.
- **Not configured** — no endpoint exists. The visitor is told plainly that
  nothing was sent.

> A form that reports success while discarding the message is worse than no
> form. A form that reports a generic failure when nobody wired up an endpoint
> sends the visitor away thinking the company is broken.

The HTTP status appears in the thrown `Error` for a developer reading the
network tab. It is never shown to the visitor.

> **REQUIRES REVIEW:** rate limiting, spam scoring and storage all live at the
> endpoint. None of it exists yet because the endpoint does not.

---

## 6. XSS and injection

| Vector                    | Status                                                                                                                  |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `dangerouslySetInnerHTML` | **Not used anywhere.** Enforced by `react/no-danger` as a lint error                                                    |
| `innerHTML` / `outerHTML` | **Not used**                                                                                                            |
| `eval`, `new Function`    | **Not used.** Lint errors                                                                                               |
| `document.write`          | **Not used**                                                                                                            |
| `javascript:` URLs        | **Not used.** `no-script-url` lint error                                                                                |
| User-controlled routing   | The only user input reaching a route is the URL slug, matched against a fixed table; anything unmatched renders the 404 |

All rendered content originates in typed modules under `src/data/`. React
escapes every interpolation by default.

**JSON-LD is escaped explicitly.** `scripts/prerender.mjs` runs
`JSON.stringify(...).replaceAll("</", "<\\/")` before embedding, because inside
a `<script>` block the closing-tag sequence is the only dangerous string. HTML
attributes go through an `attr()` escaper covering `& " < >`.

---

## 7. Logging

**Nothing about an enquiry is logged, anywhere.**

The previous implementation ran `console.info("Enquiry ready to send:", enquiry)`
— writing the visitor's name, email address, company and message description to
their browser console, where it is a persistent and shareable record on their
machine. That was removed and a test now asserts `console.log`, `console.info`
and `console.debug` are never called during submission.

The error boundary logs the full error and component stack **in development
only**, behind `import.meta.env.DEV`, which Vite statically replaces — the call
is removed from the production bundle rather than shipped behind a runtime
branch.

`no-console` is a lint warning in `src/`, off in `scripts/` where build output is
the point.

---

## 8. Error handling and information disclosure

`src/components/system/ErrorBoundary.tsx` catches render errors and shows a
designed page in the Quantum AI system with two real routes out.

**The visitor never sees the message, the stack or the component trace.** An
error string can carry a file path, an internal endpoint, a query fragment or a
token, and none of that is theirs to read.

The `onError` prop is the seam a real error reporter wires into — deliberately a
prop rather than an import, so adding monitoring does not mean editing the
boundary.

The boundary sits **inside** `<main>` and outside `<Routes>`: a throw in any page
is contained to the content area, and the navigation, command palette and footer
keep working.

---

## 9. Supply chain

**Four production dependencies:**

| Package                 | Purpose     | Notes                                                                                                                                          |
| ----------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `react`, `react-dom`    | UI          |                                                                                                                                                |
| `react-router-dom`      | Routing     |                                                                                                                                                |
| `@designcodeio/threeui` | The 3D hero | Only `SylvaHero` is imported, via a subpath rather than the barrel — the barrel re-exports ~100 components and made the build ten times slower |

`npm audit`: **0 vulnerabilities** across all severities at the time of writing.

### The standing rule

> Do not add a dependency when the platform is sufficient.

Applied concretely: the OpenGraph image is produced by a hand-written PNG
encoder using only `node:zlib`, rather than pulling in `sharp` or `canvas` — a
native binary and a multi-megabyte install to draw some circles. The
prerenderer, sitemap, motion system and every diagram are written the same way.

> **REQUIRES REVIEW:** enable Dependabot or Renovate. Run `npm audit` in CI so a
> new advisory fails a build rather than waiting to be noticed.

---

## 10. Third parties

Exactly one external origin is contacted at runtime: **Google Fonts**
(`fonts.googleapis.com`, `fonts.gstatic.com`), for Geist, Geist Mono and
Newsreader.

Google receives the visitor's IP and User-Agent on the font request. It sets no
cookies on these origins. If that is unacceptable under your privacy posture,
self-host the three families and remove both entries from the CSP.

Full detail in [`THIRD_PARTY_SERVICES.md`](THIRD_PARTY_SERVICES.md).

---

## 11. Privacy

**No analytics. No cookies. No local storage. No session storage. No
fingerprinting. No third-party embeds beyond the fonts.**

The only personal data the site can receive is what someone types into the
enquiry form, and today that goes nowhere because no endpoint is configured.

> **REQUIRES REVIEW:** `/privacy` and `/terms` are honest, `noindex` stubs.
> Drafting them is a legal exercise, not a writing one — a plausible-sounding
> placeholder reads as binding to a visitor and is worthless to the company.
> Adding analytics or wiring the form changes the privacy position and both
> documents become prerequisites.

---

## 12. Accessibility as a security-adjacent concern

Not security, but it belongs in the same review because both are properties
people assume rather than verify:

- Semantic HTML throughout; one `h1` per page; no heading-level skips (asserted
  in the browser during audit).
- Every interactive element has an accessible name; every input has a label.
- Keyboard operable end to end, including the mega menu, command palette,
  accordions and all four diagrams.
- Focus rings take the page accent with a halo, so they remain visible against a
  card of the same hue.
- `prefers-reduced-motion` disables every animation; `pointer: coarse` disables
  every pointer-driven effect.

---

## 13. Reporting a vulnerability

> **REQUIRES REVIEW:** establish a security contact address and a disclosure
> policy before launch, and publish `/.well-known/security.txt`. Until then
> there is no route for a researcher to reach you, which is itself a gap.

---

## Summary

| Area                       | Status                                                       |
| -------------------------- | ------------------------------------------------------------ |
| Secrets in source          | **None found**                                               |
| Dependency vulnerabilities | **0** (`npm audit`)                                          |
| Dangerous DOM APIs         | **None used**, enforced by lint                              |
| CSP                        | **Implemented and tested** — two bugs found and fixed        |
| Security headers           | **Implemented** for Netlify/Cloudflare and Vercel            |
| Form hardening             | **Client side done.** Server side does not exist yet         |
| PII logging                | **Removed**, and asserted by test                            |
| Error disclosure           | **Contained** by the error boundary                          |
| 3D iframe sandbox          | **Known weakness**, mitigated by CSP and first-party hosting |
| Rate limiting              | **Absent** — requires the endpoint                           |
| Legal documents            | **Absent** — requires legal review                           |
| Security contact           | **Absent** — requires a decision                             |

Last reviewed against the codebase during the production-hardening pass. This
document should be revisited whenever a dependency is added, the form gains an
endpoint, or analytics are introduced.
