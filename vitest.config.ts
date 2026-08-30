import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

/**
 * Test configuration.
 *
 * Separate from vite.config.ts so the production build never carries test
 * plugins or a jsdom environment into its dependency graph.
 *
 * The suite is deliberately weighted toward DATA INVARIANTS rather than
 * component snapshots. This site's failure modes are almost entirely in the
 * content layer — a service that links to a slug that no longer exists, a
 * duplicate meta description, an article whose `related` points at nothing, a
 * route in the sitemap that is also marked noindex. Those are silent in a
 * browser, invisible in a build, and expensive in search results. A snapshot
 * test of a card component would catch none of them.
 */
export default defineConfig({
  plugins: [react()],
  /*
   * Load .env files from a directory that has none.
   *
   * Vitest is a Vite command, so by default it loads the project .env into
   * import.meta.env — and readEnv in lib/site.ts checks import.meta.env before
   * process.env. The moment a developer creates a .env, which
   * docs/DEPLOYMENT.md now tells them to do, their own VITE_SITE_ORIGIN
   * outranked the value origin.test.ts was setting, and five assertions failed
   * on their machine and on no one else's.
   *
   * test.env does not help: it is merged under the loaded .env, not over it.
   * Pointing envDir somewhere empty is what actually stops the load, and it
   * states the intent plainly — the suite asserts the resolution logic, and
   * must not read the machine it happens to be running on.
   */
  envDir: "./src/__tests__",
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/__tests__/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: ["src/lib/**", "src/data/**"],
    },
  },
});
