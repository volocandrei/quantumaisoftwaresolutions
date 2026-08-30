import { Link } from "react-router-dom";

import { FOOTER_NAV, LEGAL_NAV, SOCIAL } from "../data/company";
import { navLabel, t } from "../i18n/chrome";
import { SITE } from "../lib/useSeo";
import LocaleSwitch from "./navigation/LocaleSwitch";
import { Arrow, Chip } from "./system/Primitives";

/**
 * The footer is the last section of the experience, not a sitemap dumped below
 * it: it opens with the closing argument and a single action, then resolves
 * into navigation.
 *
 * The full legal name appears here deliberately — the brief keeps
 * QuantumAISoftwareSolutions as the formal identity while "Quantum AI" is the
 * visual lockup used everywhere else.
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="foot" data-theme="dark">
      <div className="shell">
        <div className="foot__cta">
          <div>
            <Chip>{t.nextStep}</Chip>
            <p className="foot__line" style={{ marginTop: "var(--s-5)" }}>
              {t.closingLead}
              <span className="chroma-text">{t.closingHighlight}</span>
              {t.closingTail}
            </p>
          </div>
          <Link to="/contact" className="btn chroma btn--chromatic">
            {t.startProject}
            <Arrow />
          </Link>
        </div>

        <div className="foot__cols">
          <div className="foot__col">
            <Link to="/" className="mark">
              <span>
                Quantum<span className="mark__q">AI</span>
              </span>
            </Link>
            <p
              className="meta"
              style={{
                maxWidth: "22ch",
                lineHeight: 1.7,
                marginTop: "var(--s-2)",
              }}
            >
              {t.tagline}
            </p>
            <div
              style={{
                display: "flex",
                gap: "var(--s-4)",
                marginTop: "var(--s-4)",
              }}
            >
              {SOCIAL.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  className="micro"
                  rel="noreferrer"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          {FOOTER_NAV.map((col) => (
            <div className="foot__col" key={col.title}>
              <p className="meta meta--signal">
                {t.footerColumns[col.title] ?? col.title}
              </p>
              {col.items.map((item) => (
                <Link key={item.to} to={item.to} className="foot__link">
                  {navLabel(item.to, item.label)}
                </Link>
              ))}
            </div>
          ))}
        </div>

        <div className="foot__bar">
          <span className="micro">
            © {year} {SITE.name}
          </span>
          <div className="foot__legal">
            {LEGAL_NAV.map((item) => (
              <Link key={item.to} to={item.to} className="micro">
                {navLabel(item.to, item.label)}
              </Link>
            ))}
          </div>
          <LocaleSwitch />
          <span className="micro">{t.commandHint}</span>
        </div>
      </div>
    </footer>
  );
}
