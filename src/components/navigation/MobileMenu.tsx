import { useEffect } from "react";
import { Link } from "react-router-dom";

import { PRIMARY_NAV } from "../../data/company";
import { SERVICE_GROUPS, servicesInGroup } from "../../data/services";
import { navLabel, t } from "../../i18n/chrome";
import { Arrow } from "../system/Primitives";

/**
 * Full-screen mobile menu.
 *
 * Not a drawer: the brief rules out a generic hamburger panel, and a full-screen
 * sheet is also the honest answer for a menu carrying 24 services. It wipes open
 * from the top rather than fading, so the motion has a direction.
 *
 * Body scroll is locked while open, and Escape closes.
 */
export default function MobileMenu({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    document.body.dataset.locked = "true";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKey);
    return () => {
      delete document.body.dataset.locked;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={t.menu}>
      <nav>
        {PRIMARY_NAV.map((item, i) => (
          <Link
            key={item.to}
            to={item.to}
            className="sheet__link"
            onClick={onClose}
          >
            <span>{navLabel(item.to, item.label)}</span>
            <span className="micro">{String(i + 1).padStart(2, "0")}</span>
          </Link>
        ))}
      </nav>

      <div className="sheet__sub">
        <p className="meta meta--signal" style={{ marginBottom: "0.5rem" }}>
          {t.servicesRegion}
        </p>
        {SERVICE_GROUPS.map((group) => (
          <div key={group.id} style={{ marginBottom: "0.75rem" }}>
            <p className="micro" style={{ marginBottom: "0.35rem" }}>
              {group.name}
            </p>
            {servicesInGroup(group.id).map((service) => (
              <Link
                key={service.slug}
                to={`/services/${service.slug}`}
                className="sheet__subitem"
                onClick={onClose}
                style={{ display: "block", padding: "0.2rem 0" }}
              >
                {service.name}
              </Link>
            ))}
          </div>
        ))}

        <Link to="/ai" className="sheet__subitem" onClick={onClose}>
          AI Knowledge Centre
        </Link>
      </div>

      <div className="sheet__foot">
        <Link
          to="/contact"
          className="btn chroma btn--chromatic"
          onClick={onClose}
        >
          {t.startProject}
          <Arrow />
        </Link>
      </div>
    </div>
  );
}
