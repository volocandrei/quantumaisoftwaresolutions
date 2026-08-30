/**
 * A PRODUCTION-SHAPED STATIC SERVER
 *
 * WHY THIS EXISTS
 * ---------------
 * `npm run preview` does not serve this site the way any host will, and the
 * difference silently invalidates exactly the checks people run it for.
 *
 * `vite preview` is an SPA server: it answers every unmatched path with the
 * root index.html. This project's whole SEO strategy is the opposite — the
 * prerenderer writes a real file per route with that route's own <head>, and
 * docs/DEPLOYMENT.md says in as many words that a blanket rewrite must never be
 * added because it would serve the homepage's metadata everywhere.
 *
 * So `vite preview` does, locally, the precise thing the deployment guide
 * forbids in production. Ask it for /faq and it returns
 * "Quantum AI — Intelligent systems, software and automation", not
 * "Questions — Quantum AI". Every alias stub comes back canonicalised to the
 * homepage. Run Lighthouse against a route through it and you have audited the
 * homepage with a different URL in the address bar.
 *
 * Netlify, Cloudflare Pages and Vercel (cleanUrls, no rewrite) all resolve
 * /faq to dist/faq/index.html. This does the same, so what you check locally is
 * what ships.
 *
 * IT ALSO APPLIES THE REAL HEADERS. public/_headers is parsed and served, which
 * makes the CSP live locally instead of a file nobody can test until after a
 * deploy. That matters here: the site-wide policy once blocked its own hero
 * iframe, and the only reason that was caught before launch was serving the
 * build behind the real headers.
 *
 * Run with: npm run serve
 */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";

const DIST = resolve("dist");
const HEADERS_FILE = resolve("public/_headers");
const PORT = Number(process.argv[2] || process.env.PORT || 4173);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json",
};

/* --- _headers ------------------------------------------------------------
   The format is a path pattern in column zero followed by indented
   `Key: value` lines. Comments and blank lines are skipped. Only `*` is
   supported as a wildcard, which is all the file uses. */
function parseHeaders() {
  if (!existsSync(HEADERS_FILE)) return [];

  const blocks = [];
  let current = null;

  for (const raw of readFileSync(HEADERS_FILE, "utf8").split("\n")) {
    const line = raw.replace(/\s+$/, "");
    if (!line || line.trimStart().startsWith("#")) continue;

    if (!/^\s/.test(line)) {
      current = { pattern: line.trim(), headers: [] };
      blocks.push(current);
      continue;
    }

    const at = line.indexOf(":");
    if (current && at > 0) {
      current.headers.push([
        line.slice(0, at).trim(),
        line.slice(at + 1).trim(),
      ]);
    }
  }

  return blocks.map((b) => ({
    test: toMatcher(b.pattern),
    headers: b.headers,
  }));
}

function toMatcher(pattern) {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  const source = `^${escaped.replaceAll("*", ".*")}$`;
  const re = new RegExp(source);
  return (path) => re.test(path);
}

const HEADER_RULES = parseHeaders();

/* --- routing -------------------------------------------------------------
   The production resolution order, and nothing else:

     1. the exact file            /sitemap.xml -> dist/sitemap.xml
     2. the directory index       /faq         -> dist/faq/index.html
     3. 404.html, with a 404      /nope        -> dist/404.html

   Note what is absent: there is no step that falls back to the root
   index.html. That absence is the entire point of this file. */
function resolveFile(pathname) {
  const clean = decodeURIComponent(pathname.split("?")[0]);

  // Contain the path inside dist. A static server that can be walked out of
  // with ../ is a file disclosure bug even in a dev tool.
  const safe = normalize(clean).replace(/^(\.\.[/\\])+/, "");
  const base = join(DIST, safe);
  if (base !== DIST && !base.startsWith(DIST + sep)) return null;

  if (existsSync(base) && statSync(base).isFile()) {
    return { file: base, status: 200 };
  }

  const index = join(base, "index.html");
  if (existsSync(index)) return { file: index, status: 200 };

  const notFound = join(DIST, "404.html");
  if (existsSync(notFound)) return { file: notFound, status: 404 };

  return null;
}

const server = createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const found = resolveFile(url.pathname);

  if (!found) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found, and dist/404.html is missing. Run npm run build.");
    return;
  }

  const body = readFileSync(found.file);
  const headers = {
    "Content-Type": TYPES[extname(found.file)] ?? "application/octet-stream",
    "Content-Length": body.length,
  };

  for (const rule of HEADER_RULES) {
    if (!rule.test(url.pathname)) continue;
    for (const [key, value] of rule.headers) headers[key] = value;
  }

  res.writeHead(found.status, headers);
  res.end(req.method === "HEAD" ? undefined : body);
});

if (!existsSync(DIST)) {
  console.error("serve — dist/ does not exist. Run `npm run build` first.");
  process.exit(1);
}

server.listen(PORT, () => {
  console.log(
    `serve — dist/ on http://localhost:${PORT} ` +
      `(production routing, ${HEADER_RULES.length} header rules from public/_headers)`,
  );
});
