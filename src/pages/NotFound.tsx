import { Link, useLocation } from "react-router-dom";

import { Arrow, Chip, Mask } from "../components/system/Primitives";
import { navLabel, t } from "../i18n/chrome";
import { ACTIVE_LOCALE } from "../lib/activeLocale";
import { localePath } from "../lib/locale";
import { useSeo } from "../lib/useSeo";
import { STATIC_SEO } from "../lib/routes";

/**
 * SYSTEM NOT FOUND
 *
 * Written in the interface's own voice rather than as an apology. The trace is
 * real — it reports the actual path that failed to resolve — because a fake
 * stack trace would be exactly the kind of decorative nonsense the brief warns
 * against.
 */
export default function NotFound() {
  const { pathname } = useLocation();
  const requested = localePath(pathname, ACTIVE_LOCALE);

  useSeo(STATIC_SEO["/404"]);

  return (
    <section className="shell phead stray">
      <div className="hero__label">
        <Chip>{t.notFoundStatus}</Chip>
      </div>

      <Mask as="h1" className="t-xxl">
        {t.notFoundHeading}
      </Mask>

      <p className="lede">{t.notFoundLede}</p>

      <pre className="trace" data-reveal="rise">
        {`${t.notFoundTraceResolve} ${requested}
  → ${t.notFoundTraceNoMatch}
  → ${t.notFoundTraceFallback}
`}
        <b>{t.notFoundTraceHint}</b>
        {`  ${t.notFoundHint}`}
      </pre>

      <div className="actions">
        <Link to="/" className="btn chroma btn--chromatic">
          {t.returnToStart}
          <Arrow />
        </Link>
        <Link to="/services" className="btn btn--quiet">
          {navLabel("/services", "Services")}
          <Arrow />
        </Link>
        <Link to="/ai" className="btn btn--quiet">
          AI Knowledge
          <Arrow />
        </Link>
      </div>
    </section>
  );
}
