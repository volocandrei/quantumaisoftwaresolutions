import { Link } from "react-router-dom";

import FooterCta from "../components/FooterCta";
import FigureBand from "../components/system/FigureBand";
import PageHero from "../components/system/PageHero";
import {
  Arrow,
  Mask,
  Pending,
  SectionHead,
} from "../components/system/Primitives";
import { COMPANY_FACTS, METHOD, POSITIONS, TECHNOLOGY } from "../data/company";
import { BELIEFS, REFUSALS } from "../data/doctrine";
import { useSeo } from "../lib/useSeo";
import { STATIC_SEO } from "../lib/routes";
import { SurfaceGlow } from "../components/system/GlowingEffect";

export default function About() {
  useSeo(STATIC_SEO["/about"]);

  return (
    <>
      {/* No diagram here, deliberately. Every other page below the homepage
          carries one; this is the page where the argument is the composition,
          and adding a chart to it for the sake of consistency would be
          decoration rather than information. */}
      <PageHero
        eyebrow="About"
        size="mega"
        title={
          <>
            We engineer intelligent <em className="chroma-text">systems</em>.
          </>
        }
        lede="Most companies do not have a model problem. They have a data problem, an integration problem and an ownership problem, all of which arrive wearing a model costume. That is the work we are built for."
        actions={[
          { to: "/process", label: "How we work", chromatic: true },
          { to: "/work", label: "What we build" },
        ]}
        image={{
          src: "/capabilities/01-wide.webp",
          alt: "A wide field of suspended blue nodes resolving out of scattered noise into one clear path.",
        }}
      />

      {/* Why Quantum -------------------------------------------------------- */}
      <section className="shell band band--rule">
        <div className="split">
          <div>
            <div className="eyebrow">
              <p className="meta meta--signal">01 — Why Quantum</p>
            </div>
            <Mask className="t-lg">
              The distance between a demo and a system.
            </Mask>
          </div>

          <div className="prose" style={{ marginTop: 0 }} data-reveal="rise">
            <p>
              A demo has to work once, on chosen inputs, in front of people who
              want it to succeed. A system has to work on the worst input it
              will ever see, at the end of a quarter, when the person reviewing
              it is busy and nobody is watching.
            </p>
            <p>
              Those are different engineering problems, and only one of them is
              interesting to build. We build the second kind. That means
              evaluation harnesses before features, confidence carried through
              to the interface, cost ceilings before launch, and a handoff that
              leaves your team genuinely able to operate what we built.
            </p>
            <p>
              It is slower for the first two weeks and faster for the following
              two years.
            </p>
          </div>
        </div>
      </section>

      {/* What we believe ---------------------------------------------------- */}
      <section className="shell band band--tint">
        <SectionHead
          eyebrow="02 — What we believe"
          title="Six positions, held under pressure."
          lede="Not values on a wall. These are the arguments we have with clients, and the ones we do not concede when a timeline compresses. The long form is below."
        />

        <div className="mesh mesh--3">
          {POSITIONS.map((p, i) => (
            <div
              className="mesh__cell"
              key={p.title}
              data-reveal="rise"
              data-reveal-delay={String(i * 60)}
            >
              <span className="panel__index">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="cell__title panel__title">{p.title}</span>
              <span className="panel__body">{p.body}</span>
            </div>
          ))}
        </div>
      </section>

      {/* The doctrine, at length ------------------------------------------- */}
      <section className="shell band band--rule has-aurora">
        <span className="aurora" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>

        <SectionHead
          eyebrow="02.1 — The long form"
          title={
            <>
              Eight things we think are <em className="chroma-text">true</em>.
            </>
          }
          lede="Each one states what holding it costs us, because a list of principles with no price attached is a list of preferences. If you disagree with three or more of these, we are probably the wrong studio and it is cheaper to find that out here."
        />

        <div className="beliefs">
          {BELIEFS.map((b, i) => (
            <article
              className="belief has-glow"
              key={b.n}
              data-tilt
              data-reveal="rise"
              data-reveal-delay={String(Math.min(i, 4) * 60)}
            >
              <SurfaceGlow />
              <div>
                <span className="belief__n">{b.n}</span>
                <h3 className="belief__title">{b.title}</h3>
                <p className="belief__line">{b.line}</p>
              </div>

              <div className="belief__body">
                {b.body.map((para, j) => (
                  <p key={j}>{para}</p>
                ))}
                <p className="belief__cost">
                  <span>What holding this costs us</span>
                  {b.cost}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Refusals ------------------------------------------------------------ */}
      <section className="shell band band--tint">
        <SectionHead
          eyebrow="02.2 — The refusals"
          title="Five things we will not do."
          lede="Stated here so you can hold us to them. Every one of these is a decision that costs us money in at least one direction, which is the only reason any of them is worth writing down."
        />

        <div className="refuse">
          {REFUSALS.map((r, i) => (
            <div
              className="refuse__item"
              key={r.title}
              data-reveal="rise"
              data-reveal-delay={String(i * 55)}
            >
              <p className="refuse__t">{r.title}</p>
              <p className="refuse__b">{r.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How we build ------------------------------------------------------- */}
      <section className="shell band band--rule">
        <SectionHead
          eyebrow="03 — How we build"
          title="Seven stages, in the order they happen."
        />

        <div className="steps">
          {METHOD.map((stage) => (
            <div className="step" key={stage.n} data-reveal="wipe">
              <span className="step__n">{stage.n}</span>
              <span className="step__name">{stage.name}</span>
              <span className="step__body">{stage.role}</span>
            </div>
          ))}
        </div>

        <div className="actions">
          <Link to="/process" className="btn btn--quiet">
            The Quantum Method in full
            <Arrow />
          </Link>
        </div>
      </section>

      {/* What we build ------------------------------------------------------ */}
      <section className="shell band band--rule">
        <SectionHead
          eyebrow="04 — What we build"
          title="Intelligence, and everything it has to live in."
          lede="An AI system is downstream of an integration, a data model and an interface. We do all of it, because handing those seams to three vendors is where projects go to die."
        />

        <div className="mesh mesh--4">
          {TECHNOLOGY.slice(0, 8).map((t, i) => (
            <div
              className="mesh__cell mesh__cell--hot has-glow"
              data-tilt
              key={t.name}
              data-reveal="rise"
              data-reveal-delay={String(i * 50)}
            >
              <SurfaceGlow />
              <span className="panel__index">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="cell__title panel__title">{t.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* The company -------------------------------------------------------- */}
      <section className="shell band band--tint">
        <SectionHead
          eyebrow="05 — The company"
          title="Facts, once they are facts."
          lede="Team size, founding date, headquarters and engagement counts are not published here because they have not been supplied. They are not being estimated."
        />

        <div className="mesh mesh--4">
          {COMPANY_FACTS.map((fact) => (
            <div className="mesh__cell" key={fact.label}>
              <span className="meta">{fact.label}</span>
              <span className="panel__title cell__title">
                {fact.value ?? <Pending />}
              </span>
            </div>
          ))}
        </div>

        <div
          className="panel"
          style={{ marginTop: "var(--s-7)", maxWidth: "46rem" }}
        >
          <p className="meta meta--signal">A note on this page</p>
          <p className="prose" style={{ marginTop: "var(--s-4)" }}>
            Every claim on this site is either verifiable or marked pending. No
            client logos, award badges, partnership tiers, certifications or
            headcount figures appear anywhere, because none have been provided
            and inventing them would be the first dishonest thing a visitor
            encountered.
          </p>
        </div>
      </section>

      <FigureBand
        src="/systems/sys-05.webp"
        alt="Cyan channels of light branching outward from a single source."
        eyebrow="What we build"
        caption="One spine, and everything downstream inherits it."
        accent="continuous"
      />

      <FooterCta
        eyebrow="Talk to us"
        title={
          <>
            No account managers. An <em className="chroma-text">engineer</em>,
            first conversation.
          </>
        }
        body="The people you meet are the people who build it. We do not run a sales team that hands over to a delivery team you have not spoken to."
        primary={{ to: "/contact", label: "Talk to an engineer" }}
        secondary={{ to: "/faq", label: "Read the questions first" }}
      />
    </>
  );
}
