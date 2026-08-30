/**
 * RASTER ICONS
 *
 * public/favicon.svg is the icon every modern browser actually uses. This
 * writes the two rasters that an SVG cannot cover:
 *
 *   apple-touch-icon.png  180x180, for an iOS home-screen bookmark. iOS does
 *                         not accept an SVG here; without this file it saves a
 *                         screenshot of the page instead.
 *   favicon-32.png        the fallback for browsers predating SVG favicons
 *                         (Safari below 16.4, older Edge).
 *
 * It draws the SAME geometry as favicon.svg — a lit core inside a tilted orbit
 * on a blue-into-violet field — in pixels. The two definitions are coupled and
 * can drift; the SVG says so, and so does this. Three shapes was judged a
 * smaller cost to keep in sync than a rasteriser dependency would be. See
 * lib/png.mjs for why there is no image library in this build.
 *
 * Run with: npm run icons
 */
import { mkdirSync, writeFileSync } from "node:fs";

import { encodePng } from "./lib/png.mjs";

const OUT_DIR = "public";

/* --- the mark, in the SVG's 64-unit coordinate space ---------------------- */

const VIEW = 64;
const CENTRE = 32;

/** Blue into violet, matching the `field` gradient in favicon.svg. */
const FIELD = [
  { at: 0, rgb: [0x3b, 0x6b, 0xff] },
  { at: 0.55, rgb: [0x5a, 0x5c, 0xf8] },
  { at: 1, rgb: [0x8b, 0x5c, 0xf6] },
];

const RING = { rx: 23, ry: 10.5, width: 4, tilt: -27, alpha: 0.9 };
const CORE = { r: 8, gap: 11 };

const COS = Math.cos((RING.tilt * Math.PI) / 180);
const SIN = Math.sin((RING.tilt * Math.PI) / 180);

/** The gradient, sampled along the top-left to bottom-right diagonal. */
function field(u, v) {
  const t = Math.min(1, Math.max(0, (u + v) / 2));
  let lo = FIELD[0];
  let hi = FIELD[FIELD.length - 1];
  for (let i = 0; i < FIELD.length - 1; i += 1) {
    if (t >= FIELD[i].at && t <= FIELD[i + 1].at) {
      lo = FIELD[i];
      hi = FIELD[i + 1];
      break;
    }
  }
  const span = hi.at - lo.at || 1;
  const f = (t - lo.at) / span;
  return [
    lo.rgb[0] + (hi.rgb[0] - lo.rgb[0]) * f,
    lo.rgb[1] + (hi.rgb[1] - lo.rgb[1]) * f,
    lo.rgb[2] + (hi.rgb[2] - lo.rgb[2]) * f,
  ];
}

/** Coverage of a shape whose signed distance is `d`, feathered over one pixel. */
function coverage(d, feather) {
  if (d <= -feather) return 1;
  if (d >= feather) return 0;
  const t = (feather - d) / (2 * feather);
  return t * t * (3 - 2 * t);
}

/**
 * Signed distance to a tilted ellipse's outline.
 *
 * The exact distance to an ellipse has no closed form, so this is the standard
 * first-order estimate: evaluate the implicit function and divide by the
 * magnitude of its gradient. Accurate to well under a pixel near the curve,
 * which is the only place it is read.
 */
function ellipseDistance(x, y, rx, ry) {
  const u = x * COS + y * SIN;
  const v = -x * SIN + y * COS;
  const f = (u / rx) ** 2 + (v / ry) ** 2 - 1;
  const gx = (2 * u) / (rx * rx);
  const gy = (2 * v) / (ry * ry);
  const grad = Math.hypot(gx, gy) || 1e-6;
  return f / grad;
}

function render(size) {
  const rgb = Buffer.alloc(size * size * 3);
  const scale = VIEW / size;
  // One output pixel, expressed in the 64-unit space, is the feather width.
  const feather = scale * 0.6;

  for (let py = 0; py < size; py += 1) {
    for (let px = 0; px < size; px += 1) {
      const x = (px + 0.5) * scale;
      const y = (py + 0.5) * scale;

      /* The field. No rounded corners: iOS masks the touch icon with its own
         squircle, and a 32px favicon is rounded by the browser chrome or not at
         all. Baking a radius in would show as a dark fringe inside the mask. */
      const out = field(x / VIEW, y / VIEW);

      const dx = x - CENTRE;
      const dy = y - CENTRE;

      // The ring: inside the stroke band around the ellipse outline.
      const ringD = Math.abs(ellipseDistance(dx, dy, RING.rx, RING.ry));
      const onRing = coverage(ringD - RING.width / 2, feather) * RING.alpha;

      // The gap. Punched by re-laying the field over the ring, so the core
      // reads as a separate body rather than a bulge — same trick as the SVG.
      const inGap = coverage(Math.hypot(dx, dy) - CORE.gap, feather);
      const ring = onRing * (1 - inGap);

      out[0] += (255 - out[0]) * ring;
      out[1] += (255 - out[1]) * ring;
      out[2] += (255 - out[2]) * ring;

      const core = coverage(Math.hypot(dx, dy) - CORE.r, feather);
      out[0] += (255 - out[0]) * core;
      out[1] += (255 - out[1]) * core;
      out[2] += (255 - out[2]) * core;

      const i = (py * size + px) * 3;
      rgb[i] = Math.round(out[0]);
      rgb[i + 1] = Math.round(out[1]);
      rgb[i + 2] = Math.round(out[2]);
    }
  }

  return encodePng(size, size, rgb);
}

/* --- run ------------------------------------------------------------------ */

mkdirSync(OUT_DIR, { recursive: true });

const written = [];
for (const [name, size] of [
  ["apple-touch-icon.png", 180],
  ["favicon-32.png", 32],
]) {
  const png = render(size);
  writeFileSync(`${OUT_DIR}/${name}`, png);
  written.push(
    `${name} (${size}x${size}, ${(png.length / 1024).toFixed(1)}KB)`,
  );
}

console.log(`make-icons — wrote ${written.join(", ")}`);
