import { DEFAULT_LOCALE, localeFromPath } from "./locale";
import type { Locale } from "./locale";

/**
 * THE LOCALE OF THIS DOCUMENT.
 *
 * A constant, not state — and that is a fact about the design rather than a
 * shortcut. The locale is the router's basename, fixed when the document is
 * created, so it cannot change without a navigation. Nothing can re-render it,
 * so nothing needs a context, a provider or a prop.
 *
 * Which is also why the language switcher is an <a> and not a <Link>: changing
 * locale means fetching that locale's prerendered file, which already exists on
 * disk with the right <html lang> in its bytes.
 *
 * THE NODE FALLBACK. scripts/prerender.mjs imports the module graph under Node,
 * where there is no window. It never relies on the value below — it passes the
 * locale it is writing explicitly — but a module that throws here would break
 * the build, and one that guessed silently would be worse than one that
 * documents its default.
 */
export const ACTIVE_LOCALE: Locale =
  typeof window === "undefined"
    ? DEFAULT_LOCALE
    : localeFromPath(window.location.pathname);
