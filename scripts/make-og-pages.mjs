/**
 * PER-PAGE OPEN GRAPH CARDS
 *
 * Writes one 1200x630 JPEG per indexable route into public/og/, composed from
 * that page's own title and its own artwork.
 *
 * ── WHY THIS EXISTS ─────────────────────────────────────────────────────────
 *
 * Every URL on the site shared the same image. Sixty-five pages, one card: a
 * link to an article, a link to a service and a link to the homepage all
 * unfurled identically in Slack, LinkedIn and X. For a business whose
 * acquisition argument is seventeen articles and twenty-four service pages,
 * that is the single largest distribution loss on the site — the card is the
 * whole advertisement, and it was saying nothing about what was behind it.
 *
 * scripts/make-og.mjs, which produces the fallback, documents the reason it
 * carried no text: rasterising a headline needs a font rasteriser, which is a
 * real dependency. That reasoning stands, and this does not overturn it.
 *
 * ── WHY IT IS NOT PART OF `npm run build` ───────────────────────────────────
 *
 * It drives headless Chrome over the DevTools protocol, and a build that
 * requires a browser on the machine is a build that fails on any machine
 * without one — including a CI container that has never needed it. So the cards
 * are generated here, on demand, and committed as static assets. The build
 * simply references them, and scripts/prerender.mjs falls back to the default
 * card for any route whose file is missing, so a stale or partial run degrades
 * to today's behaviour rather than to a broken one.
 *
 * Re-run it when a title changes, a plate changes, or a route is added:
 *
 *     npm run og:pages
 *
 * ── THE CARD ────────────────────────────────────────────────────────────────
 *
 * Split rather than overlaid: type on the brand ground at left, the page's own
 * photograph bleeding off the right edge. Nothing is laid over the picture, so
 * nothing needs a scrim to stay legible — the same rule the site itself now
 * holds to.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { join } from "node:path";

import { allRoutes } from "../src/lib/routes.ts";
import { SITE } from "../src/lib/site.ts";
import { cardName } from "./lib/og-name.mjs";

const OUT_DIR = "public/og";
const WIDTH = 1200;
const HEIGHT = 630;
const PORT = 9522;

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);

const chromePath = CHROME_CANDIDATES.find((p) => existsSync(p));
if (!chromePath) {
  console.error(
    "og:pages — no Chrome found. Set CHROME_PATH, or skip: the build falls\n" +
      "           back to public/og-default.png for every route.",
  );
  process.exit(1);
}

/* --- the card ------------------------------------------------------------ */

const ACCENT = {
  "/capabilities/01-wide.webp": "#1f5bff",
  "/capabilities/02-wide.webp": "#7a3bff",
  "/capabilities/03-wide.webp": "#ff6a15",
  "/capabilities/04-wide.webp": "#06be72",
  "/capabilities/05-wide.webp": "#00bedc",
  "/groups/intelligence.webp": "#1f5bff",
  "/groups/software.webp": "#7a3bff",
  "/groups/experience.webp": "#ff6a15",
  "/groups/growth.webp": "#06be72",
  "/groups/continuous.webp": "#00bedc",
};

function accentFor(plate) {
  if (ACCENT[plate]) return ACCENT[plate];
  if (plate?.includes("sys-01") || plate?.includes("sys-08")) return "#1f5bff";
  if (plate?.includes("sys-02") || plate?.includes("sys-06")) return "#7a3bff";
  if (plate?.includes("sys-04") || plate?.includes("sys-09")) return "#ff6a15";
  if (plate?.includes("sys-03")) return "#06be72";
  if (plate?.includes("sys-05") || plate?.includes("sys-07")) return "#00bedc";
  return "#1f5bff";
}

const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function cardHtml({ title, eyebrow, plateDataUri, accent }) {
  // Titles run from two words to twelve. Rather than pick one size and let the
  // long ones overflow or the short ones look lost, the size steps down by
  // length — the same judgement a designer makes by eye, written down.
  const n = title.length;
  const size = n < 26 ? 78 : n < 44 ? 64 : n < 66 ? 54 : 46;

  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400..700&family=Geist+Mono:wght@500&display=block" rel="stylesheet">
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:${WIDTH}px;height:${HEIGHT}px;display:flex;background:#f6f8fb;
       font-family:'Geist',system-ui,sans-serif;overflow:hidden;position:relative}
  .spectrum{position:absolute;top:0;left:0;right:0;height:8px;
    background:linear-gradient(90deg,#3b6bff,#00c8f0,#21d6a8,#a8e05f,#ffd166,#ff7a5c,#ff4d97,#8b5cf6)}
  .copy{flex:0 0 60%;padding:74px 56px 56px 72px;display:flex;flex-direction:column;justify-content:space-between}
  .eyebrow{font-family:'Geist Mono',monospace;font-size:19px;font-weight:500;
    letter-spacing:.16em;text-transform:uppercase;color:${accent}}
  h1{font-size:${size}px;line-height:1.06;letter-spacing:-.035em;font-weight:600;
     color:#0a0e16;margin-top:26px;text-wrap:balance}
  .mark{font-size:25px;font-weight:600;letter-spacing:-.02em;color:#0a0e16}
  .mark span{color:${accent}}
  .mark small{display:block;font-family:'Geist Mono',monospace;font-size:14px;
    font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:#5d6a80;margin-top:7px}
  .art{flex:1 1 auto;position:relative;overflow:hidden}
  .art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
</style></head><body>
  <div class="spectrum"></div>
  <div class="copy">
    <div>
      <div class="eyebrow">${esc(eyebrow)}</div>
      <h1>${esc(title)}</h1>
    </div>
    <div class="mark">Quantum<span>AI</span><small>Software Solutions</small></div>
  </div>
  <div class="art"><img src="${plateDataUri}" alt=""></div>
</body></html>`;
}

/* --- CDP ----------------------------------------------------------------- */

const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--no-first-run",
    "--no-default-browser-check",
    `--user-data-dir=${process.env.TEMP || "/tmp"}/qai-og-profile`,
    `--remote-debugging-port=${PORT}`,
    "about:blank",
  ],
  { stdio: "ignore" },
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function target() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
      const page = list.find((t) => t.type === "page");
      if (page) return page;
    } catch {
      /* not up yet */
    }
    await sleep(250);
  }
  throw new Error("Chrome did not expose a debugging target");
}

const page = await target();
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => {
  ws.onopen = res;
  ws.onerror = rej;
});

let id = 0;
const pending = new Map();
ws.onmessage = (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
};
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const n = ++id;
    pending.set(n, resolve);
    ws.send(JSON.stringify({ id: n, method, params }));
  });

await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", {
  width: WIDTH,
  height: HEIGHT,
  deviceScaleFactor: 1,
  mobile: false,
});

/* Plates are read from disk and inlined as data URIs, so the card never depends
   on a server being up while this runs. */
const plateCache = new Map();
function plateDataUri(plate) {
  if (!plateCache.has(plate)) {
    const file = join("public", plate.replace(/^\//, ""));
    const b64 = readFileSync(file).toString("base64");
    plateCache.set(plate, `data:image/webp;base64,${b64}`);
  }
  return plateCache.get(plate);
}

mkdirSync(OUT_DIR, { recursive: true });

const routes = allRoutes().filter(({ seo }) => !seo.noindex && seo.plate);
let written = 0;
let bytes = 0;

for (const { path, seo } of routes) {
  const html = cardHtml({
    title: seo.title,
    eyebrow: seo.section ?? SITE.short,
    plateDataUri: plateDataUri(seo.plate),
    accent: accentFor(seo.plate),
  });

  await send("Page.navigate", {
    url: "data:text/html;charset=utf-8," + encodeURIComponent(html),
  });
  // Fonts are declared `display: block`, so the text does not paint until Geist
  // has loaded. Waiting on document.fonts is what stops a card shipping in the
  // fallback face.
  await send("Runtime.evaluate", {
    expression: "document.fonts.ready.then(() => true)",
    awaitPromise: true,
  });
  await sleep(120);

  const shot = await send("Page.captureScreenshot", {
    format: "jpeg",
    quality: 86,
  });
  if (!shot?.result?.data) {
    console.error(`og:pages — FAILED ${path}`);
    continue;
  }

  const buf = Buffer.from(shot.result.data, "base64");
  writeFileSync(join(OUT_DIR, `${cardName(path)}.jpg`), buf);
  written += 1;
  bytes += buf.length;
}

console.log(
  `og:pages — ${written} cards into ${OUT_DIR}/ ` +
    `(${(bytes / 1024 / 1024).toFixed(2)} MB, ${Math.round(bytes / written / 1024)} kB average)`,
);

ws.close();
chrome.kill();
process.exit(0);
