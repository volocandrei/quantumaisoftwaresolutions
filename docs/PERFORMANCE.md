# Performance

What has been measured on this site, how it was measured, and what is still
unknown. Every figure below came from a run recorded in this repository's
history — nothing here is an estimate, and where a number could not be obtained
the section says so rather than guessing.

Re-measure with `npm run build && npm run serve`. **Do not use
`npm run preview`**: it is an SPA server that returns the homepage's HTML for
every path, so per-route measurements taken against it are all measurements of
the homepage. That single fact invalidated an entire earlier audit pass.

---

## Shipped weight

Measured from `dist/` after `npm run build`.

| Asset                    | Raw      | Gzip     |
| ------------------------ | -------- | -------- |
| `index.html`             | 5.9 kB   | 2.1 kB   |
| CSS (one file)           | 126.5 kB | 22.5 kB  |
| JS entry                 | 480.8 kB | 155.6 kB |
| Largest lazy route chunk | 34.0 kB  | 11.0 kB  |

`dist/` totals 3.7 MB, of which:

- **1.4 MB** is `dist/capabilities/` — five photographs at two crops each. Lazy,
  below the fold, and never on the critical path. Reducible by roughly a third
  at 1280×800 if it ever matters.
- **796 kB** is `dist/landing-pages/` — the hero's WebGL document. Loaded in an
  iframe, and **not loaded at all** when the browser cannot run WebGL (see
  below).

Four production dependencies: `@designcodeio/threeui`, `react`, `react-dom`,
`react-router-dom`. Every scroll-driven section, the glow, the parallax and the
command palette are written against the platform rather than a library.

---

## Core Web Vitals

| Metric | Value                         | Where measured              |
| ------ | ----------------------------- | --------------------------- |
| CLS    | 0.00                          | `/`, `/work` — Chrome trace |
| LCP    | not measured under throttling | —                           |
| INP    | not measured                  | —                           |

Lighthouse (mobile, `npm run serve`): **100 / 100 / 100 / 100 with 0 failed
audits** on `/`, `/work` and `/faq`.

Lighthouse's performance category is not reported here. The runs above cover
accessibility, best practices, SEO and agentic browsing; performance was
recorded through traces instead, because the local server makes network timing
meaningless.

### CLS history

CLS has been driven to zero twice, and both causes are worth remembering:

1. **0.1835 → 0.** Not fonts. Every route is `lazy()`, and the loading skeleton
   was shorter than the page it stood in for, so the footer moved while it was
   still inside the fold. The skeleton reserves `100svh`.
2. **0.12 → 0.00** on `/work`. The system wall's donated source animated a
   banner's `width` and `height` from 90vw/80vh to full bleed — a layout pass
   for the whole subtree on every frame. Rebuilt as `clip-path: inset(… round …)`
   on an element that is always full size.

The pattern in both: **CLS on this site has never been a font problem.** It has
been a layout-during-animation problem, and the fix has twice been to stop
changing box geometry over time.

---

## The hero

The homepage hero is a WebGL scene in a sandboxed iframe — the single heaviest
thing the site serves.

- **648 kB removed from its critical path.** The upstream document shipped two
  300 kB photographs and a 40 kB variable font inside a layer this site hides.
  Hidden with `opacity: 0`, they still laid out, still rendered and still
  fetched. `scripts/prepare-hero.mjs` severs the fetches without removing the
  nodes, because removing them breaks the document's intro sequence.
- **~600 kB skipped entirely when WebGL is unavailable.** `lib/webgl.ts` asks
  once, during the first render, by actually creating a context. If the answer
  is no the frame is never mounted, so the download never starts, and the hero
  paints a CSS chromatic field instead. This matters most on exactly the
  hardware least able to absorb a wasted 600 kB.
- **No `backdrop-filter` over the live canvas.** Over a surface that repaints
  every frame the backdrop is re-sampled and re-blurred every frame — the
  reference implementation measured that at roughly 20 fps off the whole page.
  The three floating readouts use a near-opaque panel instead, and the blur was
  buying nothing anyway: the surface over it is 92% opaque, so at most 8% of a
  full per-frame re-sample was ever visible. The rule is written above
  `.readout` in `components.css`.

---

## Scroll-driven sections

Three sections animate on scroll: the capability reveal, the chapter opener on
the homepage, and the system wall on `/work`. All three follow the same rules,
and the rules exist because the donated components they came from broke them.

- **Nothing hijacks the scroll.** Two of the three originals bound `wheel` and
  `touchmove` with `preventDefault()`; one wrapped itself in a nested
  `overflow-y-auto` viewport. Both patterns trap the reader and neither handles
  a single key, so Page Down, Space, Home, End and the arrows do nothing — a
  WCAG 2.1.1 failure. Here each section is simply tall with a `position: sticky`
  stage, and progress is **read** from the page's own scroll rather than spent
  to move it.
- **Nothing animates box geometry.** Growth is `clip-path: inset(… round …)` on
  an element held at its final size. It composites, the corner radius stays
  exact at every step, and no image is ever drawn at a size it was not
  rasterised for.
- **The resting state is the finished state.** CSS rests at progress 1. Reduced
  motion, a failed script and no JavaScript all land on the composed section,
  and the frame drops its scroll runway rather than reserving empty screens.

---

## The one open performance question

**Style recalculation costs about 28 ms per event at 4× CPU throttle**, measured
on `/work` at 412×915. Layout is 0.22 ms and paint 2.1 ms in the same trace, so
recalculation dominates by two orders of magnitude.

It is **not** the system wall. Removing the wall from the page entirely and
repeating the same scroll made the figure worse — a 39 ms median against 28 ms
with it — which is how the cost was established as page-wide rather than
sectional. A first attempt to fix it by declaring the wall's scroll-driven
custom properties `inherits: false` changed nothing measurable; the declaration
was kept because it is correct, not because it helped.

The cause has not been identified. It is pre-existing, it predates every
scroll-driven section, and it is the first thing to look at if this site ever
feels heavy on a mid-range phone. Candidates not yet ruled out: the reveal
driver toggling attributes as elements enter view, the glow driver's cached
rect refresh, and the scroll rail's active-node tracking.

---

## What has never been measured

Stated plainly, because a gap that is not written down reads as a pass:

- **Real hardware.** Everything above is an emulated viewport with CPU
  throttling on a machine with no GPU. Frame rate on an actual mid-range phone
  is unknown.
- **Real networks.** The server is local. Every timing that depends on transfer
  is meaningless here.
- **LCP and INP.** Neither has been recorded under throttling.
- **The hero's rendered appearance.** No browser available to this project can
  render the WebGL scene: software rendering draws only bare wireframe geometry,
  without the material passes. The grade is unverified by eye.
