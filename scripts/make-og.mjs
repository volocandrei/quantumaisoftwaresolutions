/**
 * OPEN GRAPH IMAGE GENERATOR
 *
 * THE PROBLEM
 * -----------
 * Every prerendered page declared `twitter:card = summary_large_image` and no
 * `og:image`. A large-image card with no image does not degrade gracefully — X,
 * Slack and LinkedIn render an empty grey panel with the title crammed
 * underneath, which looks worse than a plain text card and considerably worse
 * than nothing.
 *
 * THE APPROACH, AND ITS LIMIT
 * ---------------------------
 * This writes a real 1200x630 PNG with no dependencies, using only `zlib` from
 * the Node standard library. It is the brand field — the chromatic spectrum
 * over the near-black used by the dark sections — and it is universally
 * supported by every unfurler.
 *
 * It carries NO TEXT, and that is a deliberate limit rather than an oversight.
 * Rasterising a headline requires a font rasteriser (satori + resvg, or a
 * headless browser), which is a real dependency and a real build-time cost. The
 * honest trade today is one strong branded image on every page instead of a
 * broken panel on every page.
 *
 * Per-page images with the page title set in Geist are a genuine improvement
 * and are listed as a launch task in docs/PRODUCTION_READINESS.md.
 *
 * WHY HAND-ROLL A PNG ENCODER
 * ---------------------------
 * Because a PNG is a CRC-checked container around a zlib stream, and zlib is
 * already in Node. Adding `sharp` or `canvas` to draw a gradient would pull a
 * native binary and a multi-megabyte install into a build that currently has
 * five production dependencies. See docs/SECURITY.md §Supply chain.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import { encodePng } from "./lib/png.mjs";

const WIDTH = 1200;
const HEIGHT = 630;
const OUT = "public/og-default.png";

/* --- palette -------------------------------------------------------------
   The eight chromatic stops from styles/tokens.css, over the dark background.
   Kept in sync by hand; if the spectrum changes there, change it here. */
const SPECTRUM = [
  [0x3b, 0x6b, 0xff],
  [0x00, 0xc8, 0xf0],
  [0x21, 0xd6, 0xa8],
  [0xa8, 0xe0, 0x5f],
  [0xff, 0xd1, 0x66],
  [0xff, 0x7a, 0x5c],
  [0xff, 0x4d, 0x97],
  [0x8b, 0x5c, 0xf6],
];

/** Linear interpolation across the spectrum, wrapping at the end. */
function spectrumAt(t) {
  const scaled = (t % 1) * SPECTRUM.length;
  const i = Math.floor(scaled);
  const f = scaled - i;
  const a = SPECTRUM[i % SPECTRUM.length];
  const b = SPECTRUM[(i + 1) % SPECTRUM.length];
  return [
    a[0] + (b[0] - a[0]) * f,
    a[1] + (b[1] - a[1]) * f,
    a[2] + (b[2] - a[2]) * f,
  ];
}

/*
 * WHITE IS THE CANVAS.
 *
 * The first version of this drew the chromatic lobes over the dark background
 * used by the engine-room sections. It rendered muddy — the lobes at low gain
 * over near-black desaturate into brown, and it stated the wrong thing about a
 * brand whose whole art direction is white foundation, vivid accent.
 *
 * This is the light field with the orbit motif on it: the same composition as
 * the LLM OS hero, drawn with geometry only. Recognisably the product, no font
 * rasteriser required.
 */
const BACKDROP = [0xf6, 0xf8, 0xfb];

/* --- the composition -----------------------------------------------------
   Soft aurora lobes for atmosphere, then the orbit: three elliptical rings on
   different planes with satellites riding them, and a lit core. */

const LOBES = [
  { x: 0.16, y: 0.22, r: 0.6, t: 0.02, gain: 0.3 },
  { x: 0.86, y: 0.24, r: 0.5, t: 0.78, gain: 0.26 },
  { x: 0.6, y: 0.92, r: 0.62, t: 0.3, gain: 0.24 },
];

const CENTRE = { x: 0.5, y: 0.5 };

/* Rings as ellipses: rx, ry and the stroke half-width, all in normalised
   height units so the aspect correction below is the only place the 1200x630
   canvas is accounted for. */
const RINGS = [
  { rx: 0.5, ry: 0.17, w: 0.0035, t: 0.02 },
  { rx: 0.38, ry: 0.3, w: 0.0035, t: 0.3 },
  { rx: 0.46, ry: 0.09, w: 0.0035, t: 0.66 },
];

/* Satellites, placed by hand so the composition is balanced rather than
   procedurally even. Positions are normalised to the full canvas. */
const SATELLITES = [
  { x: 0.5 - 0.5 * (HEIGHT / WIDTH), y: 0.5, t: 0.02, r: 0.026 },
  { x: 0.5 + 0.5 * (HEIGHT / WIDTH), y: 0.5, t: 0.14, r: 0.026 },
  { x: 0.5, y: 0.5 - 0.3, t: 0.3, r: 0.03 },
  { x: 0.5, y: 0.5 + 0.3, t: 0.44, r: 0.024 },
  { x: 0.5 - 0.32 * (HEIGHT / WIDTH), y: 0.5 - 0.2, t: 0.56, r: 0.022 },
  { x: 0.5 + 0.34 * (HEIGHT / WIDTH), y: 0.5 + 0.18, t: 0.72, r: 0.028 },
  { x: 0.5 - 0.4 * (HEIGHT / WIDTH), y: 0.5 + 0.14, t: 0.86, r: 0.022 },
];

/** Aspect-corrected offset from a normalised point, in height units. */
function offset(nx, ny, cx, cy) {
  return [(nx - cx) * (WIDTH / HEIGHT), ny - cy];
}

/** Blend `src` over `dst` at alpha `a`, in place on the destination tuple. */
function over(dst, src, a) {
  dst[0] += (src[0] - dst[0]) * a;
  dst[1] += (src[1] - dst[1]) * a;
  dst[2] += (src[2] - dst[2]) * a;
}

function pixel(x, y) {
  // Half-pixel sample offset so circles are centred rather than a pixel off.
  const nx = (x + 0.5) / WIDTH;
  const ny = (y + 0.5) / HEIGHT;

  const rgb = [BACKDROP[0], BACKDROP[1], BACKDROP[2]];

  /* Atmosphere. Blended toward the hue rather than added, so overlapping lobes
     stay in the pastel range instead of clipping to white. */
  for (const lobe of LOBES) {
    const [dx, dy] = offset(nx, ny, lobe.x, lobe.y);
    const d = Math.sqrt(dx * dx + dy * dy) / lobe.r;
    if (d >= 1) continue;
    const e = 1 - d;
    over(rgb, spectrumAt(lobe.t), e * e * (3 - 2 * e) * lobe.gain);
  }

  const [ox, oy] = offset(nx, ny, CENTRE.x, CENTRE.y);

  /* Rings. The implicit ellipse function gives a signed distance cheaply
     enough to antialias with a smoothstep across one stroke width. */
  for (const ring of RINGS) {
    const k = Math.sqrt(
      (ox / ring.rx) * (ox / ring.rx) + (oy / ring.ry) * (oy / ring.ry),
    );
    const edge = Math.abs(k - 1) * Math.min(ring.rx, ring.ry);
    if (edge > ring.w * 2) continue;
    const a = Math.max(0, 1 - edge / (ring.w * 2)) * 0.55;
    over(rgb, spectrumAt(ring.t), a);
  }

  /* Core: a lit disc with a soft bloom around it. */
  const coreD = Math.sqrt(ox * ox + oy * oy);
  if (coreD < 0.2) {
    const bloom = Math.max(0, 1 - coreD / 0.2);
    over(rgb, spectrumAt(0.86), bloom * bloom * 0.42);
  }
  if (coreD < 0.062) {
    over(rgb, spectrumAt(0.86), smoothEdge(coreD, 0.062, 0.004));
  }

  /* Satellites: rounded squares, drawn as discs at this size. */
  for (const sat of SATELLITES) {
    const [sx, sy] = offset(nx, ny, sat.x, sat.y);
    const d = Math.sqrt(sx * sx + sy * sy);
    if (d > sat.r) continue;
    over(rgb, spectrumAt(sat.t), smoothEdge(d, sat.r, 0.003));
  }

  return [
    Math.max(0, Math.min(255, Math.round(rgb[0]))),
    Math.max(0, Math.min(255, Math.round(rgb[1]))),
    Math.max(0, Math.min(255, Math.round(rgb[2]))),
  ];
}

/** 1 inside the shape, 0 outside, smoothly across `feather`. */
function smoothEdge(d, radius, feather) {
  if (d <= radius - feather) return 1;
  if (d >= radius) return 0;
  const t = (radius - d) / feather;
  return t * t * (3 - 2 * t);
}

/* --- run ------------------------------------------------------------------ */

const rgb = Buffer.alloc(WIDTH * HEIGHT * 3);
for (let y = 0; y < HEIGHT; y += 1) {
  for (let x = 0; x < WIDTH; x += 1) {
    const [r, g, b] = pixel(x, y);
    const i = (y * WIDTH + x) * 3;
    rgb[i] = r;
    rgb[i + 1] = g;
    rgb[i + 2] = b;
  }
}

const png = encodePng(WIDTH, HEIGHT, rgb);
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, png);

console.log(
  `make-og — wrote ${OUT} (${WIDTH}x${HEIGHT}, ${(png.length / 1024).toFixed(1)}KB)`,
);
