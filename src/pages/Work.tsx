import { Link } from "react-router-dom";

import FooterCta from "../components/FooterCta";
import PageHero from "../components/system/PageHero";
import { PROJECTS, SYSTEM_ART } from "../data/work";
import SystemWall from "../components/system/SystemWall";
import { useSeo } from "../lib/useSeo";
import { STATIC_SEO } from "../lib/routes";
import { SurfaceGlow } from "../components/system/GlowingEffect";

/**
 * THE LAB — the project archive.
 *
 * Every record is a system archetype with its architecture and decisions
 * documented, and its client, dates and results explicitly marked pending. The
 * brief forbids inventing those, and a fabricated metric on a case study is the
 * fastest way to lose a technical buyer.
 */
export default function Work() {
  useSeo(STATIC_SEO["/work"]);

  return (
    <>
      <PageHero
        eyebrow="The Lab"
        chips={[{ label: `${PROJECTS.length} systems` }]}
        title={
          <>
            Projects, documented as <em className="chroma-text">systems</em>.
          </>
        }
        lede="Each entry records the architecture, the decisions and the trade-offs rather than a screenshot. Client names and outcome figures appear only once they are real and cleared for publication."
        art="frame"
        aside={[
          { k: "Entries", v: String(PROJECTS.length) },
          { k: "Named clients", v: "None yet" },
          { k: "Invented metrics", v: "None, ever" },
        ]}
        actions={[
          {
            to: "/contact",
            label: "Discuss a system like these",
            chromatic: true,
          },
          { to: "/services", label: "Services" },
        ]}
        image={{
          src: "/systems/sys-06.webp",
          alt: "Separate violet towers merged into one monolith, the seams still faintly visible.",
        }}
      />

      <section className="shell band band--tight">
        <p className="notfor" data-reveal="rise">
          <strong>Read this first</strong>
          Every entry below is a real system archetype with its architecture and
          decisions documented. None of them carry a client name, a date or an
          outcome figure, because none have been verified and cleared for
          publication. A fabricated metric on a case study is the fastest way to
          lose a technical reader, and it is the one thing this archive will not
          do to earn a conversation.
        </p>
      </section>

      {/* The wall, then the entries. The archive seen all at once and the
          archive read one at a time are different jobs, and the second one is
          the page — so the wall is decorative and aria-hidden, and everything
          in it is reachable in the grid immediately below. */}
      <SystemWall />

      <section className="shell band">
        <div className="archive">
          {PROJECTS.map((p) => (
            <Link
              to={`/work/${p.slug}`}
              className="wcard has-glow"
              key={p.slug}
              data-accent={p.accent}
              data-reveal="settle"
            >
              <SurfaceGlow />
              <div className="wcard__plate">
                <img
                  className="wcard__art"
                  src={SYSTEM_ART[p.system].src}
                  alt={SYSTEM_ART[p.system].alt}
                  width={1280}
                  height={800}
                  loading="lazy"
                  decoding="async"
                />
                <div className="wcard__meta">
                  <span className="micro">{p.system}</span>
                  <span className="micro">{p.category}</span>
                </div>
              </div>

              <div className="wcard__body">
                <h2 className="wcard__title">{p.title}</h2>
                <p className="panel__body">{p.summary}</p>

                <div className="wcard__row">
                  <span className="micro">{p.sector}</span>
                  <span className="micro">
                    {p.client ?? "Client not disclosed"}
                  </span>
                  <span className="micro">
                    {p.verified ? p.year : "Year not published"}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <FooterCta
        eyebrow="Proof"
        title={
          <>
            The honest version of a <em className="chroma-text">case study</em>.
          </>
        }
        body="Six archetypes with real architecture and no borrowed credibility. When results are measured and cleared for publication they will appear here — and not one day before."
        primary={{ to: "/contact", label: "Discuss a system like these" }}
        secondary={{
          to: "/technology/ai-architecture",
          label: "The architecture behind them",
        }}
        note="No client logos, no award badges, no partnership tiers. None have been established."
      />
    </>
  );
}
