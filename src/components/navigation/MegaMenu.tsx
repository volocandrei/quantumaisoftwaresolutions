import { Link } from "react-router-dom";

import { SERVICE_GROUPS, servicesInGroup } from "../../data/services";
import { navLabel, t } from "../../i18n/chrome";
import { Arrow } from "../system/Primitives";

/**
 * The services mega menu.
 *
 * Grouped by the same five categories the whole service architecture uses, so
 * the menu is a view of the data rather than a hand-maintained duplicate. Add a
 * service to data/services.ts and it appears here automatically.
 *
 * All five groups are columns. The fifth used to be demoted to a row of tag
 * chips in the menu footer, which said something untrue about the taxonomy —
 * Continuous is a peer of the other four, and rendering it in a different
 * component made it look like an afterthought. It also left the footer
 * unbalanced, with an empty left half and the "all services" link floating at
 * an arbitrary height beside it.
 */
export default function MegaMenu({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="mega" role="region" aria-label={t.servicesRegion}>
      <div className="mega__grid">
        {SERVICE_GROUPS.map((group) => (
          <div className="mega__group" key={group.id} data-accent={group.id}>
            <p className="meta meta--signal">
              {group.index} — {group.name}
            </p>
            {servicesInGroup(group.id).map((service) => (
              <Link
                key={service.slug}
                to={`/services/${service.slug}`}
                className="mega__item"
                onClick={onNavigate}
              >
                {service.name}
              </Link>
            ))}
          </div>
        ))}
      </div>

      {/* The three pages people look for from inside this menu and cannot reach
          from the top bar. Process left the primary nav when it grew past five
          items; this is where it went. */}
      <div className="mega__foot">
        <div className="mega__also">
          <p className="meta">{t.alsoLabel}</p>
          <Link to="/process" className="mega__item" onClick={onNavigate}>
            The Quantum Method
          </Link>
          <Link
            to="/technology/ai-architecture"
            className="mega__item"
            onClick={onNavigate}
          >
            AI Architecture
          </Link>
          <Link to="/faq" className="mega__item" onClick={onNavigate}>
            {navLabel("/faq", "Questions")}
          </Link>
        </div>

        <Link to="/services" className="tlink" onClick={onNavigate}>
          <span>{t.allServices}</span>
          <span>
            <Arrow />
          </span>
        </Link>
      </div>
    </div>
  );
}
