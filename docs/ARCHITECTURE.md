# Architecture

How the Quantum AI platform is put together, and why each significant decision
went the way it did.

---

## 1. Shape

A **static site with client-side routing over prerendered shells**.

```
build time                              runtime
──────────                              ───────
data/*.ts ──┐                           first byte: correct <head>
            ├─→ lib/routes.ts ─→ prerender.mjs ─→ dist/**/index.html
pages/*.tsx ┘                                          │
                                                       ↓
                                            React hydrates, router takes over
                                                       │
                                            subsequent navigation is client-side
```

There is no server at runtime. No SSR, no API routes, no database.

### Why not SSR

Nothing on this site is per-request. Every page is the same for every visitor,
and the content changes when someone edits a file and opens a pull request.
Prerendering produces identical output to SSR for this workload with none of the
operational cost, and it can be hosted on any static CDN.

The one thing prerendering does not give us is server-rendered _body_ content
for crawlers that execute no JavaScript at all. If that becomes a requirement,
`scripts/prerender.mjs` is the seam to replace.

---

## 2. Routing

`react-router-dom` 7 with a flat route table in `src/App.tsx`.

### Code splitting

Home is eager; every other route is `lazy()`. Home owns the WebGL hero and the
largest render — splitting it would put a chunk request in front of first paint
for no benefit.

Result: 147 KB gzipped for the shell plus homepage, and 1–11 KB per subsequent
route.

### The route table is the single source of truth

`src/lib/routes.ts` holds the metadata for every URL, and it has two consumers:

- **`lib/useSeo.ts`** at runtime
- **`scripts/prerender.mjs`** at build time

That shared origin is the whole point. When the same strings were written twice
they were one careless edit away from a crawler and a visitor being told
different things about the same page.

Node 24 strips TypeScript natively, so the build script imports the `.ts` module
directly — which is why `routes.ts` imports its data with explicit `.ts`
extensions.

### Aliases

Six paths resolve to a canonical page rather than owning one
(`/services/ai-software` → `/services/ai-solutions`, and so on). Declared once
in `ALIASES` and consumed twice:

- React Router renders `<Navigate replace>` so the alias never enters history
- The prerenderer writes a `noindex` stub with a canonical link and a meta
  refresh, so a direct request resolves without depending on host SPA-fallback
  configuration

Aliases are **absent from `allRoutes()`** — not prerendered as real pages, not
in the sitemap. Only the canonical URL is offered to a crawler.

Tests assert aliases never collide with a real route, always target one that
exists, and never chain.

### Navigation side effects

`OnNavigate` resets scroll and moves focus to `#main` on every route change.
Without the focus move, a keyboard or screen-reader user stays at the end of the
previous document.

---

## 3. Content architecture

**All content is typed TypeScript in `src/data/`.** No CMS, no markdown, no
fetch at runtime.

```
services.ts ──────┬──→ mega menu, services index, 24 detail pages,
serviceDepth.ts ──┘    command palette, footer, route table, sitemap

knowledge.ts ─────────→ /insights, /insights/:slug, /ai/*, glossary
doctrine.ts ──────────→ /about, /ai/anti-patterns, LLM OS comparison, homepage
agents.ts ────────────→ /services/ai-agents constellation
flows.ts ─────────────→ /services/ai-automation workflow diagram
stack.ts ─────────────→ /technology/ai-architecture, /technology
faq.ts ───────────────→ /faq, per-service FAQ blocks, FAQPage JSON-LD
work.ts ──────────────→ /work, /work/:slug
company.ts ───────────→ navigation, method, technology, positions
systems.ts ───────────→ four interactive system diagrams
```

Adding a service to `services.ts` makes it appear in six places automatically.
Nothing is duplicated between a component and a data file.

### Why depth is a separate module

`serviceDepth.ts` answers "who is this for", "what do we build", "how does it
run" for all 24 services — but those questions have genuine **group-level**
answers. An Experience engagement runs the same way whether it is branding or
UI design, and duplicating that across six records would guarantee drift.

Depth therefore resolves in two steps: group default, then per-service override.
Eight services carry full overrides; the other sixteen inherit, and that is the
correct outcome rather than a shortcut — their engagement shape really is the
group's.

---

## 4. The 3D hero

The single most constrained part of the system.

### What the package ships

`@designcodeio/threeui`'s `SylvaHero` is a **complete landing page for another
brand**, rendered as DOM inside a sandboxed iframe, with a hardcoded `sourceUrl`
that the component's prop types strip.

### What we do with it

`scripts/prepare-hero.mjs` rewrites a local copy at
`public/landing-pages/inner-green-3d.html`:

1. **Hides the foreign interface** — with `opacity: 0`, never `display: none`.
   The document runs an intro sequence that ends by setting `is-ready
intro-done` on its body, and removing `#stage` from layout before first paint
   breaks it: the classes still land, the terrain never fades in, and the hero
   renders as an empty sky.
2. **Colour-grades the canvas.** The sky is CSS, not WebGL — `body` carries a
   solid colour and `#hero` layers radial gradients above the canvas. So both
   backgrounds are overridden and the canvas alone gets a filter:
   `saturate(0.26) brightness(2.35) contrast(0.55) hue-rotate(185deg)`. The
   brightness value is the one that decides whether the hero reads as bright;
   0.52 sank the terrain into the sky entirely.
3. **Severs 648 KB of dead fetches.** Two 300 KB photographs and a 40 KB variable
   font belonging to the hidden interface were downloading `loading="eager"` on
   the critical path. Opacity zero still lays out, still renders, still fetches.
   The images now point at a 1×1 transparent data URI and the `@font-face` at a
   `local()` name that cannot resolve; the orphaned binaries are deleted from
   `public/`.

The script is idempotent (guarded by a marker) and **validates that the
selectors it depends on still exist**, so an upstream restructure fails loudly
here instead of shipping a hero with another brand's navigation on it.

### Why the file is committed

`public/landing-pages/` is not gitignored. The rewritten file is the artefact
the site ships, the rewrite is not reproducible from the package alone once the
orphaned binaries are deleted, and a fresh clone must build without knowing
about a manual copy step.

### Everything else is CSS 3D

The orbit scenes and the architecture stack map are `transform-style:
preserve-3d` on ordinary elements — no second WebGL context, no library, nothing
to hydrate, and they inherit the theme.

Two hard-won constraints are recorded in `src/styles/spatial.css`:

- **`perspective` and `preserve-3d` cannot live on the same element.** Put both
  on `.tiers` and the perspective applies to that node's own transform rather
  than its children, and the stack collapses flat. Hence `.tiers__inner`.
- **A `filter` anywhere in a `preserve-3d` chain flattens everything below it.**
  The orbit's glow lives outside the 3D stage for exactly this reason.

---

## 5. Motion

Four document-level drivers, mounted once in `App`, all writing **CSS custom
properties rather than React state**:

| Hook          | Writes                | Drives                           |
| ------------- | --------------------- | -------------------------------- |
| `useReveal`   | `[data-shown]`        | Scroll-triggered reveals         |
| `useSpatial`  | `--tx --ty --mx --my` | Card tilt and specular highlight |
| `useScene`    | `--sx --sy`           | 3D scene rotation                |
| `useParallax` | `--scroll-y`          | Hero art drift                   |

A tilt that re-rendered its subtree on every `pointermove` would cost more than
the effect is worth. Writing a custom property hands the transform to the
compositor and keeps React out of the loop.

`useSpatial` **delegates**: one passive listener finds the nearest `[data-tilt]`
ancestor of the event target. The naive version attaches a listener per card,
which on the services index means twenty-four competing for the same event.

`useScene` is **critically damped** — `c += (t - c) * 0.08` per frame, continuing
until settled. One-to-one tracking feels like a cursor hat; lagging and
understating feels like an object with mass.

### The reveal deadlock

Recorded because it cost real time: `IntersectionObserver` accounts for
`clip-path`. An element that clips itself to zero can never report as
intersecting, so its own reveal never fires. **Every reveal variant therefore
animates a child or a cover, never the observed element.**

`useReveal` also runs a `MutationObserver`, because a one-shot
`querySelectorAll` on mount finds zero nodes inside a lazy route's `Suspense`
boundary.

---

## 6. Styling

Ten stylesheets, loaded in a **significant order** enforced by `src/main.tsx`:

| File             | Holds                                                     |
| ---------------- | --------------------------------------------------------- |
| `tokens.css`     | Every design token. Dual theme, `@property` registrations |
| `base.css`       | Reset, layout primitives, type scale, motion system       |
| `components.css` | The core component library                                |
| `systems.css`    | Second-wave components — diagrams, phases, stage bands    |
| `spatial.css`    | 3D: tilt, orbit, stack, aurora, parallax                  |
| `doctrine.css`   | Opinionated content modules                               |
| `colour.css`     | The tinted layer — accent bleeding into neutrals          |
| `editorial.css`  | Reading experience                                        |
| `refine.css`     | Design-QA corrections                                     |
| `chromatic.css`  | The spectrum material                                     |

**`chromatic.css` is last** because it re-points background layer stacks earlier
files have set, and the border-box spectrum ring must win.

**`refine.css` is second to last** because its corrections must beat component
defaults without specificity tricks.

### The chromatic ring

The signature material, and the technique matters. A conic gradient on a
negative-z pseudo-element inside `isolation: isolate` renders as a solid blob —
within a stacking context the element's own background paints _first_, then its
negative-z children.

The working technique needs no extra element: a transparent border with layered
backgrounds, one clipped to `padding-box` (the surface) and one to `border-box`
(the spectrum). Only the border area shows gradient.

Where a stacking context already exists — a selected option carries
`translateY`, which creates one — a **mask-composited** pseudo-element is used
instead. Both are documented at their definitions.

---

## 7. Error handling

```
<Nav>                      ← outside the boundary, always works
<main>
  <ErrorBoundary resetKey={pathname}>   ← catches page errors
    <Suspense fallback={<Loading/>}>    ← lazy chunk loading
      <Routes/>
<Footer>                   ← outside the boundary
```

The boundary sits **inside `<main>` and outside `<Routes>`**. A throw in any page
is contained to the content area; navigation, command palette and footer keep
working, so the visitor has somewhere to go.

`resetKey={pathname}` clears the error on navigation. Without it the boundary
stays latched and every subsequent route renders the error page.

The reset is **derived** in `getDerivedStateFromProps`, not performed in
`componentDidUpdate`. The obvious implementation clears the error one render too
late — React has already committed a render of the error page for the new route
— producing a visible flash.

### Loading

The route fallback was an empty div reserving 70svh, on the reasoning that a
spinner for a 30 ms chunk is worse than nothing. True on a fast connection;
badly wrong on a slow one, where a blank screen for a second reads as a broken
link.

The skeleton now reserves the same height (protecting CLS) and becomes visible
only after a 300 ms CSS animation delay. Under 300 ms the visitor sees exactly
what they saw before: nothing. `role="status"` with a visually hidden label
makes the wait audible.

---

## 8. SEO

Three layers, all fed by `lib/routes.ts`:

1. **Prerendered `<head>`** — title, description, canonical, OG, Twitter,
   JSON-LD in the first byte.
2. **`useSeo`** — updates the same tags on client navigation.
3. **`sitemap.xml` + `robots.txt`** — generated from the same table.

### Structured data

A `@graph` per page: `Organization` and `WebPage` always; the page's own type
(`Service`, `TechArticle`, `HowTo`, `FAQPage`, `DefinedTermSet`, `ItemList`)
where one applies; and `BreadcrumbList` where the path is at least two segments
deep — a two-item "Home > About" trail is markup for no information.

Crumb labels are **derived from the URL**, using `STATIC_SEO` where a page
exists at that level and a de-slugified fallback where one does not. They cannot
drift from the route table.

### OpenGraph image

`scripts/make-og.mjs` writes a real 1200×630 PNG using only `node:zlib` — a
hand-rolled encoder rather than a native image dependency. It draws the orbit
motif on the white canvas: recognisably the product, no font rasteriser.

It carries **no text**, which is a stated limit rather than an oversight.
Per-page images with the title set in Geist need `satori` + `resvg`, and the
honest trade today is one strong branded image everywhere instead of a broken
empty panel everywhere.

---

## 9. Tooling

### TypeScript 7, and what it costs

The project runs TypeScript 7 with `strict`, `noUnusedLocals`,
`noUnusedParameters` and `verbatimModuleSyntax`. No `any` in application code;
`typescript/no-explicit-any` is a lint error.

**`typescript-eslint` declares a peer range of `>=4.8.4 <6.1.0` and no published
release supports TypeScript 7.** Installing it with `--legacy-peer-deps` would
be a fragile hack around a genuine incompatibility, so the project uses
**oxlint** — a Rust linter that parses TS and TSX natively, has no TypeScript
peer dependency, and ships React and `jsx-a11y` rule sets.

**Revisit when `typescript-eslint` supports TS 7.** Type-aware lint rules are
genuinely valuable and this is a temporary position.

### Tests

Weighted toward **data invariants**, because this site's failure modes live in
the content layer and are silent — a broken `related` slug renders a shorter
list, duplicate descriptions cost a search result, and neither throws.

The suite has already caught two duplicate glossary entries that survived
several manual reviews.

---

## 10. Directory map

```
src/
├── App.tsx              Routes, drivers, boundary, command palette
├── main.tsx             Entry. Stylesheet load order lives here
├── __tests__/           Vitest
├── components/
│   ├── configurator/    Project configurator
│   ├── navigation/      Nav, mega menu, mobile menu, command palette
│   ├── system/          Primitives, PageHero, HeroArt, OrbitScene, Button,
│   │                    Phases, FaqAccordion, ErrorBoundary
│   └── *.tsx            StackMap, WorkflowDiagram, AgentConstellation,
│                        Compare, FooterCta, ReadingProgress, Rail, PageWipe
├── data/                All content — 11 typed modules
├── lib/
│   ├── routes.ts        THE route table. Read by app and build script
│   ├── site.ts          Constants + public env
│   ├── enquiry.ts       Form validation and transport
│   ├── useSeo.ts        Runtime head management
│   ├── useReveal.ts     IntersectionObserver + MutationObserver
│   ├── useSpatial.ts    Delegated tilt + damped scene rotation
│   ├── useScroll.ts     Scroll state + parallax publisher
│   └── use*.ts          Theme, pointer, magnetic, dock proximity
├── pages/               17 route components
└── styles/              10 layered stylesheets
```
