import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * BRIDGING THE PLATFORM HOSTNAME INTO THE CLIENT BUNDLE
 *
 * src/lib/site.ts resolves the canonical origin from VITE_SITE_ORIGIN, then
 * from the deployment's own production hostname, then from the intended
 * domain. The middle step works for free in Node — the prerenderer, the sitemap
 * and the feed all read `process.env` directly — and does not work at all in
 * the browser, because Vite only inlines variables prefixed `VITE_` and
 * `VERCEL_PROJECT_PRODUCTION_URL` carries no prefix.
 *
 * Left unbridged, the static <head> written at build time would name one
 * canonical and the hydrated page would name another. Two disagreeing
 * canonicals for the same URL is worse than either of them alone, so the value
 * is copied onto the prefixed name here, before Vite reads the environment.
 *
 * Copied only when VITE_SITE_ORIGIN is unset, so an explicit setting always
 * wins — which is what makes this self-correcting rather than something to undo
 * on the day a real domain is pointed at the deployment.
 */
if (
  !process.env.VITE_SITE_ORIGIN &&
  process.env.VERCEL_PROJECT_PRODUCTION_URL
) {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  process.env.VITE_SITE_ORIGIN = host.startsWith("http")
    ? host
    : `https://${host}`;
}

export default defineConfig({
  plugins: [react()],
});
