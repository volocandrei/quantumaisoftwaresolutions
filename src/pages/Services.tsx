import { Link } from "react-router-dom";

import FooterCta from "../components/FooterCta";
import GlowingEffect from "../components/system/GlowingEffect";
import PageHero from "../components/system/PageHero";
import { Arrow, SectionHead } from "../components/system/Primitives";
import {
  GROUP_ART,
  SERVICES,
  SERVICE_GROUPS,
  servicesInGroup,
} from "../data/services";
import { STATIC_SEO } from "../lib/routes";
import { useSeo } from "../lib/useSeo";
import { SurfaceGlow } from "../components/system/GlowingEffect";

/**
 * THE CAPABILITY MAP
 *
 * The services index is a system rather than a grid. Five stages in the order
 * an engagement actually moves through them, connected by a visible line, with
 * all twenty-four services readable at once.
 *
 * The sequence is real, not decorative: intelligence work produces the
 * architecture the software is built to, the software is what experience design
 * is applied to, growth runs on what the software captures, and continuous work
 * is what keeps all four alive. Reordering the rows would state something false
 * about how the work depends on itself, which is the test for whether a
 * numbered sequence has earned its numbers.
 *
 * The alternative — a card grid — would have been faster to build and would
 * have told the visitor nothing except that we offer many things.
 */

/** A connector between two stages of the map. */
function Join() {
  return (
    <div className="capjoin" aria-hidden="true">
      <svg width="12" height="18" viewBox="0 0 12 18" fill="none">
        <path
          d="M6 0v12"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="2 3"
        />
        <path
          d="M2 11l4 5 4-5"
          stroke="var(--color-primary)"
          strokeWidth="1.25"
          fill="none"
        />
      </svg>
    </div>
  );
}

export default function Services() {
  useSeo(STATIC_SEO["/services"]);

  const flagships = SERVICES.filter((s) => s.flagship);

  return (
    <>
      <PageHero
        eyebrow="Services"
        chips={[{ label: `${SERVICES.length} services` }]}
        title={
          <>
            Strategy, build, and what happens{" "}
            <em className="chroma-text">afterwards</em>.
          </>
        }
        lede="Twenty-four services in five stages. Most AI failures live in the seams between strategy, engineering and operation, which is why we do not sell those three separately."
        aside={[
          { k: "Stages", v: String(SERVICE_GROUPS.length) },
          { k: "Flagship", v: String(flagships.length) },
          { k: "Entry point", v: "Readiness assessment" },
        ]}
        actions={[
          { to: "/contact", label: "Start a project", chromatic: true },
          { to: "/process", label: "How we work" },
        ]}
        image={{
          src: "/capabilities/02-wide.webp",
          alt: "Violet modular blocks assembling out of loose components into one solid, layered structure.",
        }}
      />

      {/* The map ------------------------------------------------------------ */}
      <section className="shell band band--rule">
        <SectionHead
          eyebrow="Capability map"
          title="How the work depends on itself."
          lede="Read downward. Each stage produces what the next one needs, which is why an engagement that starts halfway down usually has to come back up."
        />

        <div className="capmap">
          {SERVICE_GROUPS.map((group, gi) => (
            <div key={group.id}>
              <div
                className="caprow"
                data-accent={group.id}
                data-reveal="rise"
                data-reveal-delay={String(gi * 70)}
              >
                <div className="caprow__head">
                  {/* The plate names the stage visually before the text does.
                      See GROUP_ART for why the alt describes the picture rather
                      than repeating the heading beside it. */}
                  <img
                    className="caprow__art"
                    src={GROUP_ART[group.id].src}
                    alt={GROUP_ART[group.id].alt}
                    width={1280}
                    height={800}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="caprow__n">
                    {group.index} — Stage {gi + 1} of {SERVICE_GROUPS.length}
                  </span>
                  <h3 className="caprow__name">{group.name}</h3>
                  <p className="caprow__blurb">{group.blurb}</p>
                </div>

                <div className="caprow__items">
                  {servicesInGroup(group.id).map((service) => (
                    <Link
                      to={`/services/${service.slug}`}
                      className="capitem has-glow"
                      data-tilt
                      key={service.slug}
                      data-flagship={Boolean(service.flagship)}
                    >
                      <SurfaceGlow size="row" />
                      <span className="capitem__n">{service.name}</span>
                      <span className="capitem__s">{service.short}</span>
                    </Link>
                  ))}
                </div>
              </div>

              {gi < SERVICE_GROUPS.length - 1 && <Join />}
            </div>
          ))}
        </div>
      </section>

      {/* Flagships ---------------------------------------------------------- */}
      <section className="shell band band--tint">
        <SectionHead
          eyebrow="Flagship"
          title="The four with an architecture behind them."
          lede="These pages carry an interactive system diagram rather than a description, because the architecture is the thing being bought."
        />

        <div className="mesh mesh--2">
          {flagships.map((service, i) => (
            <Link
              to={`/services/${service.slug}`}
              className="mesh__cell mesh__cell--hot has-glow"
              data-tilt
              key={service.slug}
              data-accent={service.accent ?? service.group}
              data-reveal="rise"
              data-reveal-delay={String(i * 60)}
            >
              {/* Four cards, two columns, and the cursor crosses all of them on
                  the way to picking one — which is the only situation where a
                  pointer-following glow says something a hover state could not:
                  it shows the reader that the whole set is live while they are
                  still deciding. Given a spread wide enough to overlap, two
                  adjacent cards light at once and the grid reads as one
                  surface rather than four buttons.

                  variant="accent" is available and would take each card's own
                  taxonomy hue from data-accent above. The spectrum is used here
                  instead because these are the page's primary actions, and on
                  this site the spectrum is what an action looks like. */}
              <GlowingEffect
                spread={38}
                proximity={72}
                inactiveZone={0.02}
                borderWidth={3}
                glow
              />

              <span className="panel__index">
                {String(i + 1).padStart(2, "0")} — Flagship
              </span>
              <span className="cell__title panel__title">{service.name}</span>
              <span className="panel__body">{service.summary}</span>
              <span className="mesh__go">
                Open <Arrow />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <FooterCta
        title={
          <>
            Not sure which <em className="chroma-text">stage</em> you are at?
          </>
        }
        body="Most people are further up the map than they think. The readiness assessment exists precisely to answer that, and it is deliberately narrow enough to be worth doing before committing to anything."
        primary={{ to: "/contact", label: "Start a project" }}
        secondary={{
          to: "/services/ai-consulting",
          label: "Readiness assessment",
        }}
        note="If the honest answer is that nothing should be built yet, that is what the assessment will say."
      />
    </>
  );
}
