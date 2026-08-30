import { Link, useLocation } from "react-router-dom";

import { Arrow, Chip, Mask } from "../components/system/Primitives";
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

  useSeo(STATIC_SEO["/404"]);

  return (
    <section className="shell phead stray">
      <div className="hero__label">
        <Chip>Status 404</Chip>
      </div>

      <Mask as="h1" className="t-xxl">
        System not found.
      </Mask>

      <p className="lede">
        That route does not resolve. The link may be old, or the address may
        have a typo in it.
      </p>

      <pre className="trace" data-reveal="rise">
        {`resolve ${pathname}
  → route table: no match
  → fallback: 404
`}
        <b>hint</b>
        {`  press ⌘K to search every page, service and article`}
      </pre>

      <div className="actions">
        <Link to="/" className="btn chroma btn--chromatic">
          Return to start
          <Arrow />
        </Link>
        <Link to="/services" className="btn btn--quiet">
          Services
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
