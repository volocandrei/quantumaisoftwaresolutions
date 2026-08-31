import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

/*
 * THE THREEUI STYLESHEET IS NOT IMPORTED, and that is deliberate.
 *
 * The package documentation says to import it once from the entrypoint. Doing
 * so costs 50KB of CSS, of which this site needs six declarations: the ones
 * that size `.threeui-background`, the wrapper LandingPages.js puts on the
 * SylvaHero iframe. They now live beside the hero in styles/components.css.
 *
 * What the other 49KB brought with it:
 *
 *   A 20KB `ThreeUI Fragment Mono` woff2, embedded as a base64 data: URI —
 *   12.2% of the render-blocking stylesheet, for a face this site never sets.
 *   Worse, it was a Content-Security-Policy violation on every page load: our
 *   font-src is 'self' plus fonts.gstatic.com, so the browser blocked the font
 *   and logged a security error each time. Caught by auditing a route through
 *   scripts/serve-dist.mjs, which applies the real headers.
 *
 *   A Mulish family reference, also unused, and 213 rules for components this
 *   site does not render — bookshelves, docks, typography vortices.
 *
 * The trade is that the copied rules can drift if the package changes what
 * `.threeui-background` means. They are six lines, they are marked, and the
 * alternative was shipping a CSP violation and a spare font to every visitor.
 */

import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/systems.css";
import "./styles/spatial.css";
import "./styles/doctrine.css";
import "./styles/colour.css";
import "./styles/editorial.css";
// The design QA pass. Loads after every component sheet so its corrections
// win without needing specificity tricks. See the file header.
import "./styles/refine.css";
// Chromatic loads last: it re-points background layers on elements the two
// files above have already styled, and the border-box ring must win.
import "./styles/chromatic.css";
// The centred composition. Loads after every other sheet because it corrects
// alignment on elements all of them have already positioned. See the header.
import "./styles/center.css";

import App from "./App";
import { basenameFor } from "./lib/locale";
import { ACTIVE_LOCALE } from "./lib/activeLocale";

const container = document.getElementById("root");
if (!container) throw new Error("Missing #root element in index.html");

createRoot(container).render(
  <StrictMode>
    {/*
      The locale is the basename, so every <Link to="/services"> in the app
      resolves to /de/services under German without one of them being touched.
      The alternative — a locale-aware link wrapper — would put the same rule in
      eighty-nine call sites, where forgetting it once drops a visitor back into
      English mid-session, silently.
    */}
    <BrowserRouter basename={basenameFor(ACTIVE_LOCALE)}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
