# Quantum AI Software Solutions

The marketing and knowledge platform for QuantumAISoftwareSolutions — a studio
that designs and engineers AI systems, intelligent software and automation.

56 indexable pages, prerendered to static HTML with real per-route metadata, a
real-time WebGL hero, and a design system built around a chromatic material
language. No CMS, no backend, no database.

---

## Contents

- [What this is](#what-this-is)
- [Stack](#stack)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [How the build works](#how-the-build-works)
- [Environment](#environment)
- [Content](#content)
- [Testing](#testing)
- [Code style](#code-style)
- [Security](#security)
- [Performance](#performance)
- [Deployment](#deployment)
- [Documentation](#documentation)
- [Known limitations](#known-limitations)

---

## What this is

A static site that behaves like a product. Concretely:

- **56 indexable routes.** Services (24), an AI knowledge centre with guides,
  use cases, a 46-term glossary and a 12-entry anti-pattern catalogue, 11
  long-form articles, a project archive, and the company pages.
- **Prerendered `<head>` per route.** Every URL ships correct title,
  description, canonical, OpenGraph, Twitter and JSON-LD in its first byte —
  not after hydration. See [How the build works](#how-the-build-works).
- **A real-time 3D hero.** A WebGL scene from `@designcodeio/threeui`, colour
  graded and neutralised at build time into a first-party asset.
- **Four interactive architecture diagrams**, an agent constellation, a typed
  workflow diagram and a nine-tier stack map — all keyboard operable.
- **A design system** documented in [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md):
  white canvas, near-black typography, vivid category colour, a chromatic
  spectrum reserved for actions, and CSS-3D depth.

**No invented facts.** The site publishes no client names, metrics,
partnerships, certifications or awards, because none have been established.
Where a fact would go and is not known it is visibly marked as pending. A test
enforces this — see [Testing](#testing).

---

## Stack

| Concern  | Choice                                  | Why                                              |
| -------- | --------------------------------------- | ------------------------------------------------ |
| Build    | Vite 8 (Rolldown)                       | Fast, no config, native ESM                      |
| UI       | React 19.2                              | —                                                |
| Routing  | react-router-dom 7                      | Client routing over prerendered shells           |
| Language | TypeScript 7                            | `strict`, no `any` in application code           |
| Styling  | Plain CSS, 10 layered files             | No runtime CSS-in-JS; see below                  |
| 3D       | `@designcodeio/threeui` (hero) + CSS 3D | One WebGL context, everything else composited    |
| Lint     | oxlint                                  | See [Code style](#code-style) for why not ESLint |
| Format   | Prettier                                |                                                  |
| Test     | Vitest + Testing Library                |                                                  |

**Four production dependencies.** Everything else — the PNG encoder for the
OpenGraph image, the prerenderer, the sitemap, the motion system, the diagrams —
is written against the platform. That is deliberate: every dependency is
attack surface and a maintenance obligation. See
[`docs/SECURITY.md`](docs/SECURITY.md#supply-chain).

**Why plain CSS.** The visual language depends on layered background stacks,
registered `@property` custom properties, `border-box`/`padding-box` clipping
and per-element custom properties written at 60fps. All of that is more direct
in CSS than through an abstraction, and none of it needs a runtime.

---

## Getting started

Requires **Node 24** — see `.nvmrc`. The prerender step imports
`src/lib/routes.ts` directly and needs native TypeScript stripping enabled by
default, which is Node 23.6 and later; on Node 22 it is behind
`--experimental-strip-types` and the build fails with a parse error inside
`routes.ts` that looks like a code fault and is not one.

```bash
git clone <repository>
cd QuantumAISoftwareSolutions
npm install          # runs prepare:hero automatically via postinstall
cp .env.example .env.local
npm run dev          # http://localhost:5173
```

`npm install` triggers `scripts/prepare-hero.mjs`. If it errors, read
[How the build works](#how-the-build-works) — the hero asset needs a one-time
manual copy on a fresh clone.

---

## Scripts

| Script                  | Does                                                     |
| ----------------------- | -------------------------------------------------------- |
| `npm run dev`           | Vite dev server with HMR                                 |
| `npm run build`         | Full production build (see below)                        |
| `npm run preview`       | Vite's SPA preview. **Not for verification** — see below |
| `npm run serve`         | Serve `dist/` the way a static host will                 |
| `npm run typecheck`     | `tsc --noEmit`                                           |
| `npm run lint`          | oxlint across `src/` and `scripts/`                      |
| `npm run lint:fix`      | oxlint with autofix                                      |
| `npm run format`        | Prettier write                                           |
| `npm run format:check`  | Prettier check (CI)                                      |
| `npm test`              | Vitest, single run                                       |
| `npm run test:watch`    | Vitest, watch                                            |
| `npm run test:coverage` | Coverage over `src/lib` and `src/data`                   |
| `npm run verify`        | **typecheck → lint → test → build.** Run before every PR |
| `npm run og`            | Regenerate the OpenGraph image                           |
| `npm run icons`         | Regenerate the favicon rasters                           |
| `npm run prepare:hero`  | Neutralise the vendored 3D document                      |
| `npm run prerender`     | Write static heads, sitemap and robots                   |

---

> **Verify against `npm run serve`, never `npm run preview`.**
> `preview` is an SPA server: it returns the homepage's HTML for _every_ path,
> so any per-route check against it silently measures the homepage. `npm run
serve` resolves real files, falls back to `404.html` with a real 404 status,
> and applies the CSP and cache headers from `public/_headers`.

## Project structure

```
├── docs/                      Architecture, security, design system, QA
├── public/
│   ├── _headers               Security headers (Netlify / Cloudflare)
│   ├── favicon.svg            The mark — hand-authored, edited directly
│   ├── og-default.png         Generated — do not edit by hand
│   ├── apple-touch-icon.png   Generated — do not edit by hand
│   ├── favicon-32.png         Generated — do not edit by hand
│   └── landing-pages/         Vendored 3D hero, rewritten at build time
├── scripts/
│   ├── lib/png.mjs            Minimal PNG encoder over node:zlib, shared
│   ├── prepare-hero.mjs       Neutralises and colour-grades the hero document
│   ├── make-og.mjs            The 1200x630 OpenGraph card
│   ├── make-icons.mjs         Favicon rasters, same mark as favicon.svg
│   └── prerender.mjs          Static heads + sitemap.xml + robots.txt
├── src/
│   ├── __tests__/             Vitest suite (50 assertions)
│   ├── components/
│   │   ├── configurator/      Project configurator
│   │   ├── navigation/        Nav, mega menu, mobile menu, command palette
│   │   ├── system/            Design-system primitives, hero art, buttons
│   │   └── *.tsx              Diagrams, footer CTA, reading progress, rail
│   ├── data/                  All content. 11 modules, no CMS
│   ├── lib/                   Hooks, route table, SEO, enquiry transport
│   ├── pages/                 17 route components
│   └── styles/                10 layered stylesheets, load order matters
├── vercel.json                Security headers (Vercel)
└── vitest.config.ts
```

`src/styles` load order is significant and enforced by `src/main.tsx`:

```
tokens → base → components → systems → spatial → doctrine
       → colour → editorial → refine → chromatic
```

`chromatic.css` is last because it re-points background layer stacks that
earlier files have already set, and the border-box spectrum ring must win.
`refine.css` is second to last because it carries design-QA corrections that
must beat the component defaults without specificity tricks.

---

## How the build works

```
npm run build
  1. prepare:hero   rewrite the vendored 3D document in place
  2. og             regenerate public/og-default.png
  3. typecheck      tsc --noEmit — build fails on any type error
  4. vite build     bundle to dist/
  5. prerender      write 58 static HTML files + 6 alias stubs + sitemap + robots
```

### 1. `prepare-hero.mjs`

`@designcodeio/threeui` ships `SylvaHero` as a complete landing page for another
brand, rendered inside a sandboxed iframe. This script rewrites a local copy at
`public/landing-pages/inner-green-3d.html` to:

- hide the foreign interface (**with `opacity: 0`, never `display: none`** — the
  intro sequence that reveals the terrain breaks if the stage leaves layout)
- colour-grade the canvas into the site's light palette
- **sever 648 KB of dead fetches**: two 300 KB photographs and a 40 KB font
  belonging to the hidden interface, which were downloading eagerly on the
  critical path for content nobody sees

It is idempotent and validates that the selectors it depends on still exist, so
an upstream restructure fails loudly here instead of shipping a hero with
another brand's navigation on it.

> **Fresh clone:** if `public/landing-pages/` is missing, copy it once:
>
> ```bash
> cp -r node_modules/@designcodeio/threeui/lib-dist/assets/landing-pages public/
> npm run prepare:hero
> ```

### 2. `prerender.mjs`

`src/lib/useSeo.ts` writes correct metadata — but only after JavaScript runs.
Google renders JS; almost nothing else does. Every social unfurler and simpler
crawler reads the raw HTML and stops.

So this writes one static HTML file per route: the built SPA shell with the
block between `SEO:START` / `SEO:END` replaced by that page's real head. Route
data comes from `src/lib/routes.ts` — the same module the running app reads — so
a page and its static head cannot disagree.

It also emits `sitemap.xml` (56 indexable URLs), `robots.txt`, a `404.html`, and
noindex redirect stubs for the six aliases.

---

## Environment

Every variable is **public**. Vite inlines `VITE_`-prefixed values into the
bundle at build time — they are string literals in a file anyone can read.
There is no such thing as a private `VITE_` variable.

See [`.env.example`](.env.example) for the full list and
[`docs/CONFIGURATION.md`](docs/CONFIGURATION.md) for what each one does.

| Variable                | Default           | Purpose                          |
| ----------------------- | ----------------- | -------------------------------- |
| `VITE_SITE_ORIGIN`      | production domain | Canonical URLs, OG tags, sitemap |
| `VITE_CONTACT_ENDPOINT` | _(empty)_         | Where the enquiry form POSTs     |
| `VITE_CONTACT_EMAIL`    | placeholder       | Fallback contact address         |

With `VITE_CONTACT_ENDPOINT` empty the form runs in a documented degraded mode:
it validates fully and tells the visitor plainly that nothing was sent. It does
not fake a success.

---

## Content

All content lives in `src/data/` as typed TypeScript modules. There is no CMS,
and adding content means editing a file and opening a PR.

| Module            | Holds                                                                                   |
| ----------------- | --------------------------------------------------------------------------------------- |
| `services.ts`     | 24 services in 5 groups — drives the mega menu, index, detail pages, palette and footer |
| `serviceDepth.ts` | Who it is for, what we build, how it runs — group defaults with per-service overrides   |
| `knowledge.ts`    | 11 articles, guides, use cases, 46 glossary terms                                       |
| `doctrine.ts`     | 8 beliefs, 12 anti-patterns, 3 compared approaches, 5 refusals                          |
| `agents.ts`       | 7 agent archetypes with full anatomy                                                    |
| `flows.ts`        | 6 typed automation workflows                                                            |
| `stack.ts`        | 9 architecture tiers + 4 cross-cutting rails                                            |
| `faq.ts`          | 24 questions in 6 categories                                                            |
| `work.ts`         | 6 project archetypes                                                                    |
| `company.ts`      | Navigation, method, technology, positions                                               |
| `systems.ts`      | 4 interactive system diagrams                                                           |

Adding a service to `services.ts` makes it appear in six places automatically.
The route table, sitemap and command palette all derive from the same data.

---

## Testing

```bash
npm test
```

50 assertions, weighted deliberately toward **data invariants** rather than
component snapshots. This site's failure modes live in the content layer, and
they are silent:

- a `related` slug pointing at a service somebody renamed
- two pages sharing a meta description
- an article whose prerequisite no longer exists
- a route both in the sitemap and marked noindex
- **an unverified case study publishing a metric** — the single most important
  content rule on the site, and now enforced by a test

None of that throws in a browser, fails a type check, or breaks a build. It
fails here. The suite has already caught two duplicate glossary entries that had
survived several manual reviews.

`src/lib/enquiry.ts` is covered separately: validation accepts unusual-but-valid
email addresses, the honeypot swallows bots without a network call, an
unconfigured endpoint throws a distinguishable error, and **nothing logs the
enquiry**.

---

## Code style

Prettier for formatting, oxlint for correctness and accessibility.

**Why oxlint rather than ESLint.** `typescript-eslint` declares a peer range of
`typescript >=4.8.4 <6.1.0`; this project runs TypeScript 7. No published
release supports it. Installing it with `--legacy-peer-deps` would be a fragile
hack around a genuine incompatibility. oxlint parses TS and TSX natively, has no
TypeScript peer dependency, and ships the React and `jsx-a11y` rule sets.
Revisit when `typescript-eslint` supports TS 7 — see
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md#tooling).

Three rules are deliberately relaxed, each with a reason recorded in
[`.oxlintrc.json`](.oxlintrc.json):

- `jsx-a11y/prefer-tag-over-role` — **off.** Wrong for ARIA composite widgets.
  A listbox of styled buttons cannot be a `<select>`.
- `react/no-array-index-key` — **warn.** Correct for the static, never-reordered
  arrays used here (SVG primitives, article paragraphs).
- `react/set-state-in-effect` — **warn.** Effects synchronising with route
  changes legitimately set state; each site carries a comment.

The build fails on lint errors. It does not fail on warnings.

---

## Security

Full model in [`docs/SECURITY.md`](docs/SECURITY.md). Summary:

- **No secrets in the repository.** No API keys, no tokens, no credentials.
  Audited by grep and by inspection of the built bundle.
- **No `dangerouslySetInnerHTML`, no `eval`, no `innerHTML`** anywhere.
- **Tested CSP.** `script-src 'self'`, no inline scripts, with a narrower
  path-scoped policy for the vendored 3D document. Verified by serving the built
  output behind the real headers and reading the console — which is how two
  policy bugs were found and fixed before they shipped.
- **The enquiry form** enforces length ceilings, carries a honeypot, and never
  logs its contents. Client validation is a usability feature; the endpoint must
  re-validate.
- **0 known vulnerabilities** in the dependency tree (`npm audit`, 4 production
  dependencies).

---

## Performance

Measured on the production build:

|                     | Raw    | Gzipped    |
| ------------------- | ------ | ---------- |
| Main JS chunk       | 468 KB | **147 KB** |
| CSS (all 10 files)  | 159 KB | **40 KB**  |
| Largest route chunk | 34 KB  | 11 KB      |

- **648 KB removed from the hero critical path** — two photographs and a font
  belonging to hidden DOM, downloading eagerly for content nobody sees.
- Every route below the homepage is lazily loaded. Home is eager because it owns
  the hero.
- Three font families, variable, `display=swap`, `preconnect` to both Google
  Fonts origins.
- All 3D outside the hero is CSS transforms on the compositor — no second WebGL
  context.
- Every animation is disabled under `prefers-reduced-motion`; pointer-driven
  effects are disabled on coarse pointers.

---

## Deployment

Static output in `dist/`. The host must serve directory index files
(`/services/llm-os/` → `.../index.html`) — Vercel, Netlify and Cloudflare Pages
all do by default.

Security headers are **not applied by the application**; a static site has no
server. They ship as `public/_headers` (Netlify, Cloudflare) and `vercel.json`
(Vercel). **These two files carry the same policy and must be changed
together.** Any other host needs the policy translated into its own config.

Full runbook: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

---

## Documentation

| Document                                                       | Covers                                           |
| -------------------------------------------------------------- | ------------------------------------------------ |
| [`docs/README.md`](docs/README.md)                             | Index                                            |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)                 | Application, routing, 3D, motion, error handling |
| [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md)               | Type, colour, space, motion — and why            |
| [`docs/SECURITY.md`](docs/SECURITY.md)                         | Threat model, CSP, forms, supply chain           |
| [`docs/CONFIGURATION.md`](docs/CONFIGURATION.md)               | Environment, feature flags, tuning               |
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)                     | Build, hosting, headers, caching, rollback       |
| [`docs/THIRD_PARTY_SERVICES.md`](docs/THIRD_PARTY_SERVICES.md) | Every external dependency and what it sees       |
| [`docs/QA_CHECKLIST.md`](docs/QA_CHECKLIST.md)                 | Pre-release checklist                            |
| [`docs/PRODUCTION_READINESS.md`](docs/PRODUCTION_READINESS.md) | Launch gate, with honest status                  |
| [`docs/FINAL_AUDIT.md`](docs/FINAL_AUDIT.md)                   | What was inspected, fixed and left               |
| [`CONTRIBUTING.md`](CONTRIBUTING.md)                           | How to work in this repository                   |
| [`CHANGELOG.md`](CHANGELOG.md)                                 | Meaningful changes                               |

---

## Known limitations

Stated plainly rather than buried. Full list with status in
[`docs/PRODUCTION_READINESS.md`](docs/PRODUCTION_READINESS.md).

- **The enquiry form has no endpoint.** It validates and reports honestly that
  nothing was sent. Wiring it is a product decision, not a UI one — the three
  options and their trade-offs are documented in `docs/CONFIGURATION.md`.
- **`/privacy` and `/terms` are honest noindex stubs.** Drafting them is a legal
  exercise, and a plausible-sounding placeholder would read as binding to a
  visitor and be worthless to the company.
- **Six case studies carry no client name, date or result.** They will not until
  those are real and cleared.
- **Four FAQ answers are marked `needsFigure`** — pricing, timelines, team
  composition. Search `needsFigure: true`.
- **The production domain is unconfirmed.** `VITE_SITE_ORIGIN` defaults to a
  plausible guess and is baked into every canonical URL.
- **Social links are `#` placeholders.**
- **The OpenGraph image carries no text.** Per-page images with the title set in
  Geist need a font rasteriser; the current image is a real, branded 1200×630
  PNG on every page, which is a large improvement on the broken empty panel that
  preceded it.
- **No analytics, no cookies, no tracking, no local storage.** Nothing to
  consent to today. Adding any of it changes that.

---

© 2026 QuantumAISoftwareSolutions. All rights reserved.
