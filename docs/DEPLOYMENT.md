# Deployment

How to get the Quantum AI platform into production, and what to check once it is
there.

---

## What ships

`npm run build` produces `dist/`:

```
dist/
├── index.html                     homepage, with its own prerendered <head>
├── 404.html                       served on any unmatched path
├── assets/                        content-hashed JS and CSS
├── landing-pages/                 the 3D hero document + three.min.js
├── og-default.png                 1200x630 OpenGraph image
├── sitemap.xml                    56 indexable URLs
├── robots.txt
├── _headers                       security headers (Netlify / Cloudflare)
└── <route>/index.html             one per route — 58 routes + 6 alias stubs
```

Roughly **2.3 MB** total, of which 796 KB is the 3D hero (mostly `three.min.js`)
and ~190 KB is the JS/CSS the browser actually parses.

---

## Host requirements

**Two hard requirements:**

1. **Directory index files.** `/services/llm-os/` must serve
   `/services/llm-os/index.html`. Vercel, Netlify and Cloudflare Pages all do
   this by default.
2. **A 404 fallback** to `404.html` for unmatched paths.

Because every known route has a real file, **no catch-all SPA rewrite is
needed** — and you should not add one. A blanket rewrite would serve the
homepage's `<head>` for every URL, undoing the entire prerendering step.

Anything else — HTTPS, HTTP/2, a CDN — is expected but not special.

---

## Build

```bash
npm ci
npm run verify     # typecheck → lint → test → build
```

`npm run verify` is the gate. It fails on any type error, any lint error, any
failing test, and any build error.

### Pipeline

```
1. prepare:hero   rewrite the vendored 3D document, strip 648 KB of dead fetches
2. og             regenerate public/og-default.png
3. typecheck      tsc --noEmit
4. vite build     bundle to dist/
5. prerender      static heads + sitemap + robots + alias stubs
```

Steps 1, 2, 3 and 5 are plain Node scripts with no dependencies. Step 5
imports `src/lib/routes.ts` directly, which relies on **native TypeScript
stripping being on by default** — Node **23.6 or later**, hence the `engines`
floor of 24 (the current LTS; 23.x is end-of-life).

This was previously documented and declared as Node 22+, which was wrong in the
direction that hurts: Node 22 satisfies the engine check, installs cleanly, and
then fails at build with a syntax error inside `routes.ts`. Set your runtime
from `.nvmrc`; the CI workflow reads the same file.

### Fresh clone

If `public/landing-pages/` is missing:

```bash
cp -r node_modules/@designcodeio/threeui/lib-dist/assets/landing-pages public/
npm run prepare:hero
```

`prepare-hero.mjs` validates the markup it depends on and **fails the build** if
the upstream package restructures — rather than shipping a hero with another
brand's navigation on it.

---

## Verifying a build before it ships

```bash
npm run build
npm run serve      # http://localhost:4173
```

**Do not verify with `npm run preview`.** Vite's preview server is an SPA
server: it returns `index.html` for every path, so each route appears to have
the homepage's `<head>` — its title, its description, its canonical URL. Any
per-route check run against it passes and means nothing. This was discovered
after an entire audit pass had been carried out against it.

`npm run serve` (`scripts/serve-dist.mjs`) behaves the way a static host does:

- exact file → directory `index.html` → `404.html` with a real **404** status
- CSP and cache headers parsed from `public/_headers`, so a policy violation
  shows up locally in the console rather than in production

Worth checking against it before every release:

```bash
curl -s -o /dev/null -w '%{http_code}
' http://localhost:4173/nope   # 404
curl -sI http://localhost:4173/ | grep -i content-security-policy      # present
curl -s http://localhost:4173/work | grep -m1 canonical                # per-route
```

## Environment

Set per deployment. See [`CONFIGURATION.md`](CONFIGURATION.md).

| Variable                | Production      | Preview                     |
| ----------------------- | --------------- | --------------------------- |
| `VITE_SITE_ORIGIN`      | the real domain | the preview URL             |
| `VITE_CONTACT_ENDPOINT` | your endpoint   | empty or a staging endpoint |
| `VITE_CONTACT_EMAIL`    | a role address  | same                        |

> **`VITE_SITE_ORIGIN` must differ per environment.** It is baked into every
> canonical URL at build time. A preview advertising the production canonical
> gets de-duplicated; a production build advertising a preview URL hands your
> ranking to a temporary host.

### Setting these on Vercel

`.env` on your machine does **not** reach the live site. The production build
runs on Vercel, and Vite inlines every `VITE_*` value into the JavaScript at
build time, so a local file is only ever read by `npm run dev` and by a local
`npm run build`.

The project started with **no environment variables at all** — `npm run env:ls`
reported none — which is why the form has never had a destination however many
times it was deployed.

```bash
npm run env:ls          # what the project has now
npm run env:set         # add one; it prompts for name, value and environments
npm run deploy          # REQUIRED: see below
```

`vercel env add` asks which environments the value belongs to. Pick
**Production** for the live site; add **Preview** too if preview deployments
should behave the same.

> **A new value does nothing until the next deployment.** Vite bakes it into
> the bundle at build time, so the running deployment keeps the value it was
> built with. Set the variable, then run `npm run deploy`. This is the step
> that is easy to miss: the dashboard shows the new value while the live site
> still serves the old one, and nothing anywhere reports a mismatch.

To check a value actually landed, look at the built output rather than the
dashboard. Not at the page HTML — /contact is client-rendered, so its
prerendered markup contains no address at all. The value is inlined in the
JavaScript bundle, which is where it has to be checked:

```bash
BUNDLE=$(curl -s https://quantumaisoftwaresolutions.vercel.app/   | grep -oE "/assets/index-[A-Za-z0-9_-]+.js" | head -1)
curl -s "https://quantumaisoftwaresolutions.vercel.app$BUNDLE"   | grep -o "hello@example.com"
```

A hit means the placeholder is still live: either the variable is not set, or
it is set but the site has not been rebuilt since.

To bring the Vercel values back down to this machine, `npm run env:pull` writes
them to `.env.local`, which is also git-ignored.

---

## Vercel

`vercel.json` is committed and complete.

```
Build command      npm run build
Output directory   dist
Install command    npm ci
Node version       22.x or 24.x
```

`cleanUrls: true` and `trailingSlash: false` are set. Headers — including the
path-scoped CSP for the 3D document — come from `vercel.json`.

## Netlify / Cloudflare Pages

`public/_headers` is copied verbatim into `dist/` by Vite and read
automatically.

```
Build command      npm run build
Publish directory  dist
```

## Any other host

Translate the policy from `public/_headers` into that host's configuration.
**Nothing in this repository applies security headers at runtime** — a static
site has no server.

---

## Security headers

Full rationale in [`SECURITY.md`](SECURITY.md#3-content-security-policy).

> `public/_headers` and `vercel.json` carry the **same policy** and must be
> changed together. There is no automated check for drift between them — add
> one if this becomes a recurring problem.

Two policy bugs were found by serving the built output behind the real headers
and reading the console. Both would have shipped silently:

- `frame-ancestors 'none'` blocked the site's **own** hero iframe.
- `script-src 'self'` blocked the hero's intro sequence, so the terrain never
  appeared. The canvas existed; the scene never revealed.

**Verify after every deploy that touches the policy:**

```bash
curl -sI https://your-domain/ | grep -i content-security-policy
```

Then load the homepage and confirm zero CSP violations in the console, and that
the terrain is visible.

---

## Caching

Set in both header files:

| Path                                  | Policy                        | Why                                                                     |
| ------------------------------------- | ----------------------------- | ----------------------------------------------------------------------- |
| `/assets/*`                           | `max-age=31536000, immutable` | Vite content-hashes every filename                                      |
| `/landing-pages/inner-green-assets/*` | `max-age=31536000, immutable` | Stable vendored asset                                                   |
| `*.html`, `/`                         | `max-age=0, must-revalidate`  | **Not** fingerprinted — a stale document points at deleted asset hashes |
| `/sitemap.xml`, `/robots.txt`         | `max-age=3600`                |                                                                         |

---

## Post-deploy checklist

```
[ ] Homepage loads; the 3D terrain is visible
[ ] Zero console errors, zero CSP violations
[ ] curl -sI / shows CSP, HSTS, X-Content-Type-Options, Referrer-Policy
[ ] View source on /services/llm-os — correct title, description, canonical
[ ] Canonical URLs use the production origin, not a preview URL
[ ] /sitemap.xml — 56 URLs, all production origin
[ ] /robots.txt reachable and not blocking everything
[ ] Share a URL in Slack — the OG image renders
[ ] An unknown path renders the 404, not a blank page
[ ] Contact form: submit with an empty required field, then a valid one
[ ] Tab through the homepage — focus is always visible
[ ] Mobile: no horizontal scroll on any page
[ ] Lighthouse on the homepage
```

Fuller list in [`QA_CHECKLIST.md`](QA_CHECKLIST.md).

---

## Rollback

Every deploy is a full static build with no migrations and no persistent state,
so rollback is redeploying the previous build.

- **Vercel** — promote the previous deployment
- **Netlify** — publish the previous deploy
- **Cloudflare Pages** — roll back to the previous deployment

**Caveat:** if `Cache-Control: immutable` assets from the newer build are in a
CDN edge cache and the rolled-back HTML references different hashes, the old
hashes must still be reachable. All three hosts retain previous deployments'
assets, so this works — verify it on yours before you need it.

---

## Monitoring

Nothing is wired. Recommended, in order of value:

| What                                                       | Why                                         | Cost               |
| ---------------------------------------------------------- | ------------------------------------------- | ------------------ |
| **Uptime check** on `/`                                    | A static site fails by disappearing         | Free               |
| **Client error reporting** via `ErrorBoundary`'s `onError` | The only runtime failure mode               | Free tier          |
| **Core Web Vitals** (RUM)                                  | The hero is heavy; real-device data matters | Free               |
| **Form submission alerting**                               | A silently failing form is invisible        | Endpoint-dependent |

> **REQUIRES REVIEW:** deliberately not installed. Adding a client-side reporter
> means adding a third-party origin to `connect-src`, and probably a privacy
> policy — see [`SECURITY.md`](SECURITY.md#11-privacy).

---

## CI

Not configured. The minimum useful pipeline:

```yaml
- run: npm ci
- run: npm run verify # typecheck, lint, test, build
- run: npm audit --audit-level=high
- run: npx prettier --check .
```

`npm run verify` is deliberately a single command so CI and a developer's
pre-push check cannot diverge.
