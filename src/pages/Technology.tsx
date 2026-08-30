import { Link } from "react-router-dom";

import FooterCta from "../components/FooterCta";
import FigureBand from "../components/system/FigureBand";
import PageHero from "../components/system/PageHero";
import { Arrow, Mask, SectionHead } from "../components/system/Primitives";
import { TECHNOLOGY } from "../data/company";
import { RAILS, TIERS } from "../data/stack";
import { STATIC_SEO } from "../lib/routes";
import { useSeo } from "../lib/useSeo";
import { SurfaceGlow } from "../components/system/GlowingEffect";

/**
 * TECHNOLOGY
 *
 * The overview. Capability areas and what is used inside them, with the deep
 * architecture living one level down at /technology/ai-architecture.
 *
 * That split is deliberate. This page has to be readable by someone deciding
 * whether we know what we are doing; the architecture page has to be readable
 * by someone who already knows and wants to check. Putting both on one URL
 * would serve neither, and the honest signal of depth is a link to something
 * genuinely deeper rather than a longer page.
 */
export default function Technology() {
  useSeo(STATIC_SEO["/technology"]);

  const itemCount = TECHNOLOGY.reduce((n, g) => n + g.items.length, 0);

  return (
    <div data-accent="software">
      <PageHero
        eyebrow="Technology"
        chips={[{ label: `${TECHNOLOGY.length} areas` }]}
        title={
          <>
            Capability areas, not a <em className="chroma-text">logo wall</em>.
          </>
        }
        lede="These are the categories of work we do and the technologies used inside them. Nothing on this page claims a partnership, a certification or a vendor tier, because none have been established."
        art="stack"
        aside={[
          { k: "Areas", v: String(TECHNOLOGY.length) },
          { k: "Technologies", v: String(itemCount) },
          { k: "Claimed partnerships", v: "None" },
        ]}
        actions={[
          {
            to: "/technology/ai-architecture",
            label: "Go deeper: AI Architecture",
            chromatic: true,
          },
          { to: "/ai/guides", label: "Guides" },
        ]}
        image={{
          src: "/systems/sys-02.webp",
          alt: "A violet lattice receding into haze with one clear path lit through it.",
        }}
      />

      {/* The deep link ------------------------------------------------------ */}
      <section className="shell band band--rule">
        <div className="split">
          <div>
            <div className="eyebrow">
              <p className="meta meta--signal">One level down</p>
            </div>
            <Mask className="t-lg">The architecture behind all of it.</Mask>
            <div className="prose" data-reveal="rise">
              <p>
                Everything on this page is a component. The page that matters
                more is the one describing how the components are arranged —{" "}
                {TIERS.length} tiers, {RAILS.length} cross-cutting concerns, and
                the characteristic failure of each.
              </p>
              <p>
                It is written for engineers and for the people who have to
                approve what engineers propose, and it names what goes wrong
                rather than what is possible.
              </p>
            </div>

            <div className="actions">
              <Link
                to="/technology/ai-architecture"
                className="btn chroma btn--chromatic"
              >
                Open the architecture
                <Arrow />
              </Link>
            </div>
          </div>

          <div className="panel" data-reveal="settle">
            <p className="meta meta--signal">The nine tiers</p>
            <ul className="dpane__list" style={{ borderTop: 0, paddingTop: 0 }}>
              {TIERS.map((t) => (
                <li key={t.id}>
                  {t.name} — {t.role}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Capability areas ---------------------------------------------------- */}
      {TECHNOLOGY.map((group, i) => (
        <section
          className={`shell band band--rule${i % 2 === 1 ? " band--tint" : ""}`}
          key={group.name}
        >
          <div className="split">
            <div>
              <div className="eyebrow">
                <p className="meta meta--signal">
                  {String(i + 1).padStart(2, "0")} — {group.items.length}{" "}
                  technologies
                </p>
              </div>
              <Mask className="t-lg">{group.name}</Mask>
              <p className="prose" data-reveal="rise">
                {group.note}
              </p>
            </div>

            <div className="mesh mesh--2" style={{ marginTop: 0 }}>
              {group.items.map((item, j) => (
                <div
                  className="mesh__cell mesh__cell--hot has-glow"
                  data-tilt
                  key={item}
                  data-reveal="rise"
                  data-reveal-delay={String(Math.min(j, 5) * 50)}
                >
                  <SurfaceGlow />
                  <span className="panel__index">
                    {String(j + 1).padStart(2, "0")}
                  </span>
                  <span
                    className="panel__body"
                    style={{ color: "var(--bone)" }}
                  >
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* This site ----------------------------------------------------------- */}
      <section className="shell band band--rule">
        <SectionHead
          eyebrow="Worked example"
          title="This site is one of them."
          lede="The most honest technology page is one you are already using."
        />

        <div
          className="panel"
          style={{ maxWidth: "48rem" }}
          data-reveal="settle"
        >
          <p className="meta meta--signal">On this site</p>
          <p className="prose" style={{ marginTop: "var(--s-4)" }}>
            React and TypeScript, a real-time WebGL environment colour-graded
            and composited under the interface, a command palette indexed over
            the same data that renders the pages, four interactive architecture
            diagrams, and a motion system driven by a single
            IntersectionObserver.
          </p>
          <p className="prose">
            It respects reduced-motion, works from the keyboard, prerenders a
            real <code>&lt;head&gt;</code> for every route, and ships a
            JavaScript bundle small enough that none of the above is an excuse.
          </p>
        </div>

        <div className="actions">
          <Link to="/services/web-development" className="btn btn--quiet">
            Web Development
            <Arrow />
          </Link>
          <Link to="/services/digital-experience" className="btn btn--quiet">
            Digital Experience
            <Arrow />
          </Link>
        </div>
      </section>

      <FigureBand
        src="/systems/sys-08.webp"
        alt="A wide fan of pale blue ribbons gathered into one brighter line through the centre."
        eyebrow="The stack"
        caption="Chosen for what happens in year two, not for what demos well in week one."
        accent="intelligence"
      />

      <FooterCta
        title={
          <>
            Bring us a <em className="chroma-text">system</em>, not a stack.
          </>
        }
        body="The useful first conversation is about what the system has to do and what it currently cannot. The technology choices follow from that, and they follow quickly."
        primary={{ to: "/contact", label: "Start a project" }}
        secondary={{
          to: "/technology/ai-architecture",
          label: "Read the architecture",
        }}
      />
    </div>
  );
}
