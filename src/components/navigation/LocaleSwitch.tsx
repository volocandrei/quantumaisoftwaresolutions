import { useLocation } from "react-router-dom";

import { ACTIVE_LOCALE } from "../../lib/activeLocale";
import {
  LOCALE_NAMES,
  LOCALE_TAGS,
  localePath,
  switchTargets,
} from "../../lib/locale";

/**
 * THE LANGUAGE SWITCHER
 *
 * Anchors, not <Link>s, and that is the whole design.
 *
 * The locale is the router's basename, fixed when the document was created, so
 * a client-side navigation cannot change it. It would also be the wrong tool
 * if it could: the German page already exists on disk, prerendered, with
 * <html lang="de"> in its bytes and its own canonical. A real navigation
 * fetches that. A client-side one would rebuild the page from the bundle that
 * is already running, in the locale the visitor is trying to leave.
 *
 * Renders nothing while one locale is live, which is the state the site ships
 * in until a translation exists.
 */
export default function LocaleSwitch() {
  const { pathname } = useLocation();

  // useLocation is basename-relative, so this is the path within the current
  // locale. localePath re-attaches the prefix to get the address a browser
  // would actually request.
  const here = localePath(pathname, ACTIVE_LOCALE);
  const targets = switchTargets(here, ACTIVE_LOCALE);

  if (targets.length === 0) return null;

  return (
    <div className="localeswitch">
      <span className="micro localeswitch__current" aria-current="true">
        {LOCALE_NAMES[ACTIVE_LOCALE]}
      </span>
      {targets.map((target) => (
        <a
          key={target.locale}
          className="micro localeswitch__link"
          href={target.path}
          // LOCALE_TAGS, not the Locale code directly — they agree today, but
          // src/lib/locale.ts keeps them as separate maps precisely because
          // they will diverge the moment a region is added (de-AT, fr-CH…).
          // Reading the map here rather than the bare code is what makes that
          // future change a one-line edit to locale.ts instead of a second
          // hunt through every hrefLang call site.
          hrefLang={LOCALE_TAGS[target.locale]}
          lang={target.locale}
        >
          {LOCALE_NAMES[target.locale]}
        </a>
      ))}
    </div>
  );
}
