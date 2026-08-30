import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

import { PRIMARY_NAV } from "../../data/company";
import { navLabel, t } from "../../i18n/chrome";
import { useDockProximity } from "../../lib/useDockProximity";
import { useNavState } from "../../lib/useScroll";
import { Arrow } from "../system/Primitives";
import MegaMenu from "./MegaMenu";
import MobileMenu from "./MobileMenu";

/**
 * The floating navigation.
 *
 * Two behaviours worth knowing about:
 *
 * 1. On the home route it stays hidden while the hero owns the viewport. The
 *    hero is a full-bleed 3D environment with its own composition; a bar across
 *    the top of it would undo the thing that makes it work.
 *
 * 2. Everywhere else it is direction-aware — it retreats as you move down the
 *    page and returns the moment you move up. A fixed bar that overlaps content
 *    has to earn its space continuously.
 */
function MoonIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 9.3A6.2 6.2 0 1 1 6.7 2a5 5 0 0 0 7.3 7.3Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="3.1" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="M8 1v1.6M8 13.4V15M15 8h-1.6M2.6 8H1M12.9 3.1l-1.1 1.1M4.2 11.8l-1.1 1.1M12.9 12.9l-1.1-1.1M4.2 4.2 3.1 3.1"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Nav({
  onOpenCommand,
  theme,
  onToggleTheme,
}: {
  onOpenCommand: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}) {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const [mega, setMega] = useState(false);
  const [sheet, setSheet] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  // Proximity response along the bar, adapted from the Sylva dock.
  useDockProximity(barRef);

  // A full viewport, not 0.75. The bar carries a backdrop-filter, and revealing
  // it while any of the hero canvas is still on screen puts a blurred layer the
  // width of the page over a surface that repaints every frame — the exact case
  // the ThreeUI reference documents as costing ~20fps. Waiting for a full
  // viewport also reads better: the nav arrives precisely as the world leaves.
  const { past, up } = useNavState(
    typeof window === "undefined" ? 0 : window.innerHeight,
  );

  const hidden = isHome ? !past : past && !up;

  // Any route change closes everything.
  useEffect(() => {
    setMega(false);
    setSheet(false);
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

  // A short grace period on leaving: without it, the diagonal travel from the
  // trigger to the first menu item closes the menu under the cursor.
  const scheduleClose = () => {
    closeTimer.current = window.setTimeout(() => setMega(false), 180);
  };

  const cancelClose = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  return (
    <>
      <header
        className="nav"
        data-hidden={hidden && !sheet}
        onMouseLeave={scheduleClose}
      >
        <div className="nav__bar" ref={barRef}>
          {/*
            The accessible name must START WITH the visible text, which reads
            "QuantumAI Software Solutions".

            It was "Quantum AI, home" — a different string, and one that does not
            contain the visible one. That fails WCAG 2.5.3 Label in Name, and the
            failure is concrete rather than technical: speech-control software
            matches what a user reads off the screen, so "click QuantumAI" found
            nothing on this link. The space in "Quantum AI" was enough to break
            it on its own.

            ", home" is appended rather than substituted, so the destination is
            still announced to a screen reader without displacing the name.
          */}
          <Link to="/" className="mark" aria-label={t.homeLabel}>
            <span>
              Quantum<span className="mark__q">AI</span>
            </span>
            {/* An explicit space, because JSX drops the newline between these
                two spans and the DOM text came out as "QuantumAISoftware
                Solutions". CSS makes the sub a block, so it LOOKED spaced and
                innerText reported one — but the underlying text node did not
                have it, which is what a copy-paste, a text-only reader and
                axe's Label-in-Name check all see. */}{" "}
            <span className="mark__sub">Software Solutions</span>
          </Link>

          <nav className="nav__links" aria-label={t.primaryNav}>
            <NavLink
              to="/services"
              className="nav__link"
              data-dock-item
              data-open={mega}
              aria-expanded={mega}
              onMouseEnter={() => {
                cancelClose();
                setMega(true);
              }}
              onFocus={() => setMega(true)}
            >
              {navLabel("/services", "Services")}
            </NavLink>

            {PRIMARY_NAV.filter((n) => n.to !== "/services").map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className="nav__link"
                data-dock-item
                onMouseEnter={scheduleClose}
              >
                {navLabel(item.to, item.label)}
              </NavLink>
            ))}
          </nav>

          <div className="nav__right">
            <button
              type="button"
              className="themetoggle"
              data-dock-item
              onClick={onToggleTheme}
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              title={theme === "dark" ? "Light mode" : "Dark mode"}
            >
              {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>

            <button
              type="button"
              className="cmdkey"
              data-dock-item
              onClick={onOpenCommand}
              aria-label={t.openCommandPalette}
            >
              <span className="cmdkey__q">Q</span>
              <span>⌘K</span>
            </button>

            <Link to="/contact" className="btn chroma btn--chromatic btn--sm">
              {t.startProject}
              <Arrow />
            </Link>

            <button
              type="button"
              className="nav__burger"
              aria-expanded={sheet}
              aria-label={sheet ? t.closeMenu : t.openMenu}
              onClick={() => setSheet((s) => !s)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>

        {mega && (
          <div onMouseEnter={cancelClose}>
            <MegaMenu onNavigate={() => setMega(false)} />
          </div>
        )}
      </header>

      {sheet && <MobileMenu onClose={() => setSheet(false)} />}
    </>
  );
}
