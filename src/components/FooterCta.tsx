import { Link } from "react-router-dom";

import { Arrow, Mask } from "./system/Primitives";

/**
 * THE CLOSING BLOCK
 *
 * The last thing on every page below the homepage. One line of argument, one
 * chromatic action, one quiet alternative.
 *
 * The quiet alternative matters more than it looks. A page that ends with a
 * single "start a project" button assumes every reader arrived ready to buy,
 * and the ones who are not simply leave. Giving the second route somewhere real
 * to go — the assessment, the knowledge centre, an adjacent service — keeps the
 * visitor inside the site rather than treating the footer as a dead end.
 *
 * `note` is for the honest caveat where one applies: what we will not do, what
 * we would need from them first. It reads as confidence rather than hedging,
 * and it is the register the rest of the copy is written in.
 */
/* Hoisted so the default is referentially stable across renders. */
const DEFAULT_PRIMARY = { to: "/contact", label: "Start a project" };

export default function FooterCta({
  eyebrow = "Next",
  title,
  body,
  primary = DEFAULT_PRIMARY,
  secondary,
  note,
  accent,
  dark = false,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  body?: string;
  primary?: { to: string; label: string };
  secondary?: { to: string; label: string };
  note?: string;
  accent?: string;
  dark?: boolean;
}) {
  return (
    <section
      className="shell band close"

      data-accent={accent}
      data-theme={dark ? "dark" : undefined}
    >
      <div className="close__panel">
        {/* Ambient chromatic light. Three blurred lobes behind the content —
            the same treatment as the site footer, which is what ties the two
            closing moments together. */}
        <span className="chroma-ambient" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>

        <div className="eyebrow" data-reveal="rise">
          <p className="meta meta--signal">{eyebrow}</p>
        </div>

        <Mask className="t-xl">{title}</Mask>

        {body && (
          <p
            className="lede close__lede"
            data-reveal="rise"
            data-reveal-delay="90"
          >
            {body}
          </p>
        )}

        <div className="actions">
          <Link to={primary.to} className="btn chroma btn--chromatic">
            {primary.label}
            <Arrow />
          </Link>
          {secondary && (
            <Link to={secondary.to} className="btn btn--quiet">
              {secondary.label}
              <Arrow />
            </Link>
          )}
        </div>

        {note && <p className="close__note">{note}</p>}
      </div>
    </section>
  );
}
