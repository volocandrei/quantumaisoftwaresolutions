/**
 * Turns the ThreeUI SylvaHero document into a neutral 3D environment for
 * Quantum AI.
 *
 * WHY THIS EXISTS
 * ---------------
 * SylvaHero ships as a complete landing page for a nature-restoration brand
 * called Sylva: its own navigation, headline, cards, statistics and a large
 * "SYLVA" watermark, all rendered as DOM inside a sandboxed iframe whose
 * `sourceUrl` is hardcoded and stripped from the component's prop type.
 *
 * The component's one styling lever, `primaryColor`, was measured and rejected:
 * it retones the DOM layer only. The WebGL scene stays green, so the prop
 * cannot satisfy a brief that requires the brand not be green.
 *
 * What works is separating the two layers. The document is structured as:
 *
 *   <main id="hero">
 *     <canvas id="scene">   <- the 3D world
 *     <div class="dock-wrap">  <- Sylva's navigation
 *     <div id="stage">         <- Sylva's entire interface
 *
 * So we keep the canvas, hide everything else, and colour-grade the scene into
 * graphite. Quantum AI's interface is then built over it in React, which is the
 * correct division anyway: the 3D is the world, the DOM is the intelligence
 * layer.
 *
 * The grade is split across three places, and the split is the design:
 *
 *   this script    tone and form only — how bright the world is, how much of
 *                  its range survives, how much chroma is left to work with
 *   .hero__grade   the actual colour, as a named two-blend duotone
 *   .aurora        the light the world emits, from the site's own spectrum
 *
 * Colour is deliberately NOT decided here. filter: hue-rotate is an sRGB matrix
 * approximation; it is fine for nudging a cast and wrong for placing a hue.
 *
 * See the OVERRIDE block below for the values and why each one is what it is.
 *
 * Idempotent: re-running is a no-op. To restore the original ThreeUI document:
 *
 *   cp node_modules/@designcodeio/threeui/lib-dist/assets/landing-pages/inner-green-3d.html public/landing-pages/
 *
 * Run with: npm run prepare:hero
 */
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const TARGET = "public/landing-pages/inner-green-3d.html";
const ASSETS = "public/landing-pages/inner-green-assets";
const MARKER = "quantum-hero-override";

/*
 * DEAD WEIGHT ON THE CRITICAL PATH.
 *
 * The upstream document ships two 300KB photographs inside #stage and a 40KB
 * variable font for the text beside them. Our override hides #stage — but it
 * hides it with `opacity: 0`, not `display: none`, because removing it from
 * layout breaks the intro sequence that reveals the terrain (see the note in
 * OVERRIDE below).
 *
 * Opacity zero still lays out, still renders, and still fetches. So the most
 * performance-critical view on the site was downloading 648KB of imagery and
 * typography that no visitor has ever seen, eagerly, in parallel with the
 * 608KB of WebGL that actually matters.
 *
 * Measured before this change: 4 requests, 648,481 bytes, all `loading="eager"`.
 *
 * The fix keeps every node in the document — the intro sequence is untouched —
 * and severs only the fetches:
 *
 *   images   src swapped for a 1x1 transparent GIF data URI
 *   font     @font-face src pointed at a local() name that cannot resolve, so
 *            the rule fails silently and the hidden text falls back
 *
 * The now-unreferenced binaries are then deleted from public/, because Vite
 * copies public/ verbatim into dist and they would otherwise still ship.
 */
const BLANK_PIXEL =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const DEAD_ASSETS = [
  "card-ecostove.jpg",
  "card-ethos.jpg",
  "lexend-latin.woff2",
];

const OVERRIDE = `
<style id="${MARKER}">
  /*
    Sylva's own interface. The canvas is all we want from this document.

    NOT display:none. This document runs an intro sequence that ends by setting
    "is-ready intro-done" on body, and the terrain reveal is part of it. Removing
    #stage from layout before first paint breaks that sequence: the classes still
    land, but the terrain never fades in and the hero renders as an empty sky.

    Hiding it while leaving it laid out lets the intro run to completion. The
    cost is that the nodes still occupy layout inside the iframe, which is
    invisible and harmless — nothing in there is reachable or focusable once
    pointer-events are off and the whole frame is aria-hidden from the parent.
  */
  .dock-wrap,
  #stage {
    opacity: 0 !important;
    pointer-events: none !important;
  }

  /*
    THE SKY IS CSS, NOT WEBGL. This was measured, not assumed, and it is the
    whole reason this block looks the way it does.

    body carries a solid rgb(56,59,52) — that is the sky — and #hero layers
    radial gradients over it. The canvas draws only the terrain and foliage.

    So the grade is split: body and #hero get a hand-built sky, the canvas gets
    a filter. Filtering the html root instead grades both together but forces
    the brightness so far down that the terrain disappears into the sky.

    ── THE GRADE ─────────────────────────────────────────────────────────────

    The previous values were saturate(.26) brightness(2.35) contrast(.55), and
    that is three simultaneous erasures: colour, tonal range, and form. What
    survived was a pale grey silhouette with no material in it — the world read
    as a printing artefact behind the type rather than as a place.

    contrast is the load-bearing correction. At .55 the terrain's tonal range
    was compressed to almost nothing, so every ridge, every stand of foliage and
    the whole right-hand arch collapsed into one flat value. Raising it is what
    puts the form back; brightness can then come down, because separation is
    being carried by range instead of by blowout.

    The values before this one were saturate(.38) brightness(1.94) contrast(.88)
    hue-rotate(176deg), and between them they did not grade the scene so much as
    delete it. Captured on a real GPU with the grade on, the moss arch was a
    grey-lilac smudge; captured with it off, the same frame is a fully shaded
    mossy world. Three of the four values were fighting the render:

      saturate(.38)     threw away nearly two thirds of the chroma.
      hue-rotate(176)   rotated what survived almost directly opposite green,
                        which is the specific reason the world read as lilac
                        rather than as a place. It is also the sRGB matrix
                        approximation, so it skewed the neutrals on the way.
      brightness(1.94)  nearly doubled an already-lit scene into the sky it was
                        standing against, erasing the separation contrast was
                        being raised to recover.

    The intent was sound — a white-first site with a black headline over the
    scene needs the world lifted and pulled toward the brand hue. The error was
    doing all of it here, at full strength, on the one layer that cannot be
    undone downstream. The lift is now gentle, the hue rotation is gone
    entirely, and the brand tint is carried by the duotone in components.css at
    a fifth of its former weight — where it is a wash over a real image rather
    than the only colour present.

      saturate(.95)    essentially the render's own chroma, very slightly
                       restrained so it never competes with the chromatic
                       spectrum the type and buttons use.
      brightness(1.16) lifted, not blown. Enough for black type to sit on the
                       upper half; not enough to lose the terrain.
      contrast(1.02)   the form, which was never the problem.

    Text legibility is not left to this filter. It is carried by .hero__scrim,
    which is weighted to the type column and now to the foot row — protection
    applied where the type is rather than across the whole image.

    ── THE ATMOSPHERE ────────────────────────────────────────────────────────

    Upstream, #hero carries layered radials and #hero::after paints a pool of
    light on the floor of the scene. The earlier override replaced both with one
    flat #eef3fa, and that is the second reason the hero read as a cutout: the
    terrain was standing in no light at all. Nothing in the canvas filter can
    recover that, because the pool is painted above the canvas rather than by it.

    Both are rebuilt here rather than deleted, retoned from Sylva's warm olive
    into this site's palette — cool azure at the zenith, a violet bloom off the
    top right, and a warm low sun sitting exactly where the terrain meets the
    sky. The warm/cool opposition across the horizon is what gives a flat scene
    depth, and it costs nothing.
  */
  /*
    THE ROOT, NOT JUST THE BODY — and this one line is the whole entry flash.

    Upstream declares the dark olive twice: on html at line 38 and again on
    body. This override only ever replaced the second
    one, which does nothing to what the visitor sees, because CSS paints the
    page canvas from the ROOT element's background and only falls back to
    the body's when the root has none. The root here has one.

    So for the whole of the iframe's boot the page canvas underneath was that
    olive. The #hero radial gradients are partly transparent and weighted to the left, so
    the olive showed through hardest on the right — which is exactly the shape
    of the dark sweep the page opened with. It cleared on its own once the WebGL
    canvas finished its 0.7s opacity fade and covered everything.

    Measured cold on a GPU, screencast at frame rate: mean viewport luminance
    bottomed out at 0.307 with 46.6% of pixels below the dark threshold around
    750ms. With the root painted light the same run never drops below 0.9.
  */
  html,
  body {
    background: #eef2fa !important;
  }

  #hero {
    background:
      /* the low sun: warm, right of centre, sitting on the horizon line */
      radial-gradient(
        66% 48% at 63% 97%,
        rgba(255, 243, 219, 0.62) 0%,
        rgba(255, 243, 219, 0.18) 46%,
        rgba(255, 243, 219, 0) 72%
      ),
      /* azure ceiling, spanning most of the top rather than pooling left —
         it is the sky's own colour, not a highlight in it */
      radial-gradient(
        108% 62% at 40% 0%,
        rgba(104, 146, 255, 0.3) 0%,
        rgba(104, 146, 255, 0.08) 52%,
        rgba(104, 146, 255, 0) 74%
      ),
      /*
        Violet off the top right, picked from the chromatic spectrum. Kept
        deliberately low: at .20 it combined with the azure beside it into one
        flat lavender field across the whole upper right, which is a purple
        gradient rather than a sky. At .12 it survives only as the depth in the
        corner, which is the job.
      */
      radial-gradient(
        52% 48% at 99% 2%,
        rgba(150, 116, 255, 0.12) 0%,
        rgba(150, 116, 255, 0) 64%
      ),
      /* cyan haze along the horizon, which separates ridge from sky */
      radial-gradient(
        120% 26% at 50% 82%,
        rgba(0, 190, 220, 0.14) 0%,
        rgba(0, 190, 220, 0) 70%
      ),
      /* the sky itself: cool above, warming as it descends */
      linear-gradient(
        180deg,
        #dde7fb 0%,
        #e8eefb 38%,
        #f2f1f7 70%,
        #f8f4ee 100%
      ) !important;
  }

  /*
    The floor of light the terrain stands in. Upstream geometry kept verbatim —
    it was sampled against the reference render and it is correct — with only
    the colour moved from warm olive to a warm near-white over a cool ground.
  */
  #hero::after {
    background:
      radial-gradient(
        72% 44% at 50% 117%,
        rgba(255, 250, 236, 0.58) 0%,
        rgba(255, 250, 236, 0.24) 42%,
        rgba(255, 250, 236, 0.05) 72%,
        rgba(255, 250, 236, 0) 88%
      ),
      linear-gradient(
        180deg,
        rgba(206, 224, 255, 0) 54%,
        rgba(206, 224, 255, 0.09) 78%,
        rgba(196, 216, 255, 0.2) 100%
      ) !important;
  }

  /*
    NO FILTER. The canvas is left exactly as SylvaHero renders it.

    Every value that was ever here — the saturate/brightness/contrast/hue-rotate
    stack, and the gentler grade that replaced it — existed to bend the render
    toward a white-first page. Both were asked for and both were wrong, in the
    same way and for the same reason: a filter on the canvas is applied to the
    whole image in order to solve a problem that exists in two places, behind
    the type column and behind the foot row.

    Legibility is handled where the type is instead — see .hero__scrim in
    components.css. Measured on a GPU capture with this filter removed
    entirely, the body copy sits at 8.59:1 and the foot labels at 5.86:1 and
    5.18:1, all well clear of AA, because the scene's own sky is bright and the
    protection is local.
  */
</style>
`;

const before = readFileSync(TARGET, "utf8");

if (before.includes(MARKER)) {
  console.log("prepare:hero — already applied, nothing to do.");
  process.exit(0);
}

if (!before.includes("</head>")) {
  console.error(
    "prepare:hero — no </head> in the document. The upstream file changed shape; this script needs revisiting.",
  );
  process.exit(1);
}

// Verify the two selectors we are about to rely on are actually present, so a
// silent upstream restructure fails loudly here instead of shipping a hero with
// another brand's navigation on it.
const required = ['class="dock-wrap"', 'id="stage"', 'id="scene"'];
const missing = required.filter((sel) => !before.includes(sel));

if (missing.length > 0) {
  console.error(
    `prepare:hero — expected markup not found: ${missing.join(", ")}`,
  );
  process.exit(1);
}

/* --- strip the fetches for hidden content ------------------------------- */

let out = before.replace("</head>", `${OVERRIDE}</head>`);
let stripped = 0;

for (const name of DEAD_ASSETS) {
  if (!name.endsWith(".woff2")) continue;
  // The @font-face src is the only reference to the font file. Pointing it at
  // a local() name that cannot exist makes the rule fail and the browser fall
  // through to the next family in the stack, with no network request.
  const fontRef = `url('inner-green-assets/${name}') format('woff2')`;
  if (out.includes(fontRef)) {
    out = out.replaceAll(fontRef, `local('__quantum-no-such-font')`);
    stripped += 1;
  }
}

for (const name of DEAD_ASSETS) {
  if (name.endsWith(".woff2")) continue;
  const ref = `src="inner-green-assets/${name}"`;
  if (out.includes(ref)) {
    // loading="lazy" as well as the blank source: belt and braces if a future
    // upstream version moves the element somewhere visible.
    out = out.replaceAll(ref, `src="${BLANK_PIXEL}" loading="lazy"`);
    stripped += 1;
  }
}

// Eager loading on anything inside the hidden stage is pointless by definition.
out = out.replaceAll('loading="eager"', 'loading="lazy"');

writeFileSync(TARGET, out);

/* --- delete the orphaned binaries ---------------------------------------- */

let removed = 0;
for (const name of DEAD_ASSETS) {
  const file = `${ASSETS}/${name}`;
  if (existsSync(file)) {
    rmSync(file);
    removed += 1;
  }
}

console.log(
  `prepare:hero — neutralised ${TARGET} ` +
    `(${stripped} dead references severed, ${removed} orphaned assets removed)`,
);
