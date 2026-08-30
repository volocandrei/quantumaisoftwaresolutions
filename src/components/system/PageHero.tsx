import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import HeroArt from "./HeroArt";
import type { ArtKind } from "./HeroArt";
import { Arrow, Chip, Mask } from "./Primitives";

/**
 * PAGE HERO
 *
 * Every page below the homepage opens through here. Shared skeleton — chips,
 * masked headline, lede, actions — with a per-page diagram in the right column
 * and an optional accent that re-points the whole subtree's colour.
 *
 * The composition intentionally does NOT copy the homepage hero. That one owns
 * a live WebGL environment and a full viewport; repeating it thirty times would
 * flatten it into wallpaper. These are quieter and denser, and the 3D stays
 * where it means something.
 *
 * `art` is optional. Editorial pages — About, Insights, an article — are
 * stronger as pure type, and adding a diagram to them purely for consistency
 * would be decoration rather than information.
 */

export type HeroAction = { to: string; label: string; chromatic?: boolean };

export default function PageHero({
  eyebrow,
  chips,
  title,
  lede,
  art,
  actions,
  accent,
  dark = false,
  aside,
  size = "xxl",
  image,
}: {
  eyebrow: string;
  /** Extra chips beside the eyebrow. `live` chips pulse. */
  chips?: { label: string; live?: boolean }[];
  title: ReactNode;
  lede?: ReactNode;
  art?: ArtKind;
  actions?: HeroAction[];
  accent?: string;
  dark?: boolean;
  /** Small technical readout under the lede — coordinates, counts, labels. */
  aside?: { k: string; v: string }[];
  size?: "xl" | "xxl" | "mega";
  /**
   * A wide plate beneath the opener.
   *
   * Every page below the homepage used to open on type alone, or on type plus
   * a line diagram. That is defensible per page and wrong across seventeen of
   * them: the site's whole argument is that it makes things worth looking at,
   * and every page except the first opened by not doing that.
   *
   * The plate is generated artwork already in the repository — the same set the
   * capability map, the archive and the service pages draw from — so this costs
   * no new assets and keeps one visual family across the site. `alt` describes
   * the picture rather than restating the heading beside it.
   */
  image?: { src: string; alt: string };
}) {
  return (
    <section
      className={`shell phead phero has-aurora${art ? " phero--art" : ""}`}

      data-accent={accent}
      data-theme={dark ? "dark" : undefined}
    >
      {/* Colour in the room rather than colour on the page. Three very slow
          lobes behind the type, tinted by this page's accent. */}
      <span className="aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      {/*
        THE HEADLINE OWNS THE PAGE WIDTH.

        Previously the label and the H1 lived inside the narrow left column of
        the two-column art layout — about 700px of a 1216px shell. At the new
        display scale that gives a heading roughly seven characters per line,
        which turned "Your company's intelligence layer." into four lines with
        "Your" alone on the first.

        The eyebrow and the headline now span the full width, and only the
        supporting block — lede, readout, actions — shares a row with the
        diagram. Same components, and the H1 gets twice the measure.
      */}
      <div className="phero__top">
        <div className="hero__label">
          <Chip>{eyebrow}</Chip>
          {chips?.map((c) => (
            <Chip key={c.label} live={c.live}>
              {c.label}
            </Chip>
          ))}
        </div>

        <Mask as="h1" className={`t-${size}`}>
          {title}
        </Mask>
      </div>

      <div className="phero__body">
        <div className="phero__copy">
          {lede && (
            <p className="lede" data-reveal="rise" data-reveal-delay="100">
              {lede}
            </p>
          )}

          {aside && (
            <dl className="readout" data-reveal="rise" data-reveal-delay="180">
              {aside.map((r) => (
                <div key={r.k}>
                  <dt className="readout__k">{r.k}</dt>
                  <dd className="readout__v">{r.v}</dd>
                </div>
              ))}
            </dl>
          )}

          {actions && actions.length > 0 && (
            <div className="actions">
              {actions.map((a) => (
                <Link
                  key={a.to + a.label}
                  to={a.to}
                  className={
                    a.chromatic ? "btn chroma btn--chromatic" : "btn btn--quiet"
                  }
                >
                  {a.label}
                  <Arrow />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* `par` drifts the diagram against the scroll, so the type leaves the
            screen slightly ahead of the artwork behind it. */}
        {art && (
          <div
            className="phero__art par"
            style={{ "--par": 0.055 } as React.CSSProperties}
            data-reveal="settle"
            data-reveal-delay="220"
          >
            <HeroArt kind={art} />
          </div>
        )}
      </div>

      {/* The plate drifts against the scroll at roughly half the rate of the
          page, using the --scroll-y that lib/useScroll already publishes on the
          root. No per-component listener, no React state, and it composites. */}
      {image && (
        <figure
          className="phero__plate"
          data-reveal="settle"
          data-reveal-delay="260"
        >
          <img
            src={image.src}
            alt={image.alt}
            width={1600}
            height={1000}
            /*
             * Eager, but NOT high priority.
             *
             * Measured on the deployed site at 1440x900: the plate's top edge
             * sits at 776px against an 860px viewport, so about a tenth of it
             * is in the first screen — enough that lazy-loading would show a
             * blank rectangle, and nowhere near enough to deserve bandwidth
             * ahead of the fonts and the bundle. The LCP element is the masked
             * headline, not this, so the only thing fetchPriority="high" bought
             * was competition with the thing that actually paints first.
             */
            loading="eager"
            decoding="async"
          />
        </figure>
      )}
    </section>
  );
}
