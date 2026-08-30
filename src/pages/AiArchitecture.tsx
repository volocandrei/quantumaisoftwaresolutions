import { Link } from "react-router-dom";

import FooterCta from "../components/FooterCta";
import StackMap from "../components/StackMap";
import PageHero from "../components/system/PageHero";
import { Arrow, SectionHead } from "../components/system/Primitives";
import { RAILS, TIERS } from "../data/stack";
import { STATIC_SEO } from "../lib/routes";
import { useSeo } from "../lib/useSeo";
import { SurfaceGlow } from "../components/system/GlowingEffect";

/**
 * AI ARCHITECTURE — the most technical page on the site.
 *
 * Structure: the argument, then the stack, then the failure catalogue, then
 * the decisions that are expensive to reverse.
 *
 * The failure catalogue is the section that justifies the page. Nine labelled
 * boxes is a diagram anyone can draw; naming what actually goes wrong in each
 * tier is the part that requires having built one. It is also the section a
 * technical reader will scroll to first, so it comes before the reversibility
 * discussion rather than after it.
 *
 * Only the stack itself is dark. LLM OS is the engine room and owns that
 * treatment; repeating it wholesale here would make both pages weaker. A single
 * dark band gives this page a distinct centre of gravity without borrowing.
 */
export default function AiArchitecture() {
  useSeo(STATIC_SEO["/technology/ai-architecture"]);

  return (
    <div data-accent="software">
      <PageHero
        eyebrow="Technology / Architecture"
        chips={[{ label: `${TIERS.length} tiers`, live: true }]}
        title={
          <>
            Nine tiers, and what <em className="chroma-text">breaks</em> in
            each.
          </>
        }
        lede="The reference architecture we build against. Every tier is a real engineering concern with a characteristic failure, and the failures are the reason the page exists — anyone can draw the boxes."
        art="stack"
        aside={[
          { k: "Tiers", v: String(TIERS.length) },
          { k: "Cross-cutting", v: String(RAILS.length) },
          { k: "Vendor-neutral", v: "By design" },
        ]}
        actions={[
          { to: "/services/llm-os", label: "LLM OS", chromatic: true },
          { to: "/technology", label: "Technology map" },
        ]}
        image={{
          src: "/groups/software.webp",
          alt: "Violet machined plates suspended apart in exploded, ordered layers.",
        }}
      />

      {/* The argument ------------------------------------------------------ */}
      <section className="shell band band--rule">
        <div className="split">
          <div>
            <div className="eyebrow">
              <p className="meta meta--signal">Why this shape</p>
            </div>
            <div className="prose" style={{ marginTop: 0 }}>
              <p data-reveal="rise">
                An AI system is not a model with an interface on it. It is nine
                separate concerns that each fail differently, and the reason
                most production incidents are surprising is that they occur in
                the tier nobody assigned to anyone.
              </p>
              <p data-reveal="rise" data-reveal-delay="80">
                The architecture below is deliberately vendor-neutral. Every
                tier is defined by what it is responsible for rather than by
                which product occupies it, because the products will change and
                the responsibilities will not. A design that names a vendor in
                the box has already conceded the migration.
              </p>
              <p data-reveal="rise" data-reveal-delay="160">
                It is also drawn as a stack rather than a pipeline. Requests
                descend and results return, and the tiers in between hold state
                — memory persists, traces accumulate, permissions apply on both
                journeys. A left-to-right pipeline diagram quietly states that
                nothing comes back, which is the single most common
                architectural mistake in this field.
              </p>
            </div>
          </div>

          <div className="panel" data-reveal="settle">
            <p className="meta meta--signal">Read this if</p>
            <ul className="dpane__list" style={{ borderTop: 0, paddingTop: 0 }}>
              <li>You are being asked to approve an AI architecture</li>
              <li>
                Your system works and you cannot explain why it sometimes does
                not
              </li>
              <li>You are choosing what to build in-house and what to buy</li>
              <li>You inherited a system whose original builders have gone</li>
            </ul>

            <p className="prose" style={{ marginTop: "var(--s-5)" }}>
              It is written for engineers and for the people who have to sign
              off on what engineers propose. No capability claims, and no tier
              exists here because it looked good in the diagram.
            </p>
          </div>
        </div>
      </section>

      {/* The stack --------------------------------------------------------- */}
      <section
        className="shell band"
        data-theme="dark"
        style={{ background: "var(--color-background)" }}
      >
        <SectionHead
          eyebrow="The stack"
          title="Descend through it."
          lede="Select a tier for what it holds, what travels in each direction, and how it fails. The four rails beside it are not tiers — they touch every one, which is exactly why they get forgotten."
        />
        <StackMap />
      </section>

      {/* Failure catalogue -------------------------------------------------- */}
      <section className="shell band band--rule">
        <SectionHead
          eyebrow="Failure catalogue"
          title="Nine ways this goes wrong."
          lede="One per tier, in the order they are usually discovered — which is not the order they were introduced."
        />

        <div className="mesh mesh--2">
          {TIERS.map((tier, i) => (
            <div
              className="mesh__cell mesh__cell--hot has-glow"
              data-tilt
              key={tier.id}
              data-reveal="rise"
              data-reveal-delay={String(Math.min(i, 5) * 55)}
            >
              <SurfaceGlow />
              <span className="panel__index">
                {String(i + 1).padStart(2, "0")} — {tier.name}
              </span>
              <span className="panel__body" style={{ color: "var(--bone)" }}>
                {tier.fails}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Cross-cutting ------------------------------------------------------ */}
      <section className="shell band band--tint">
        <SectionHead
          eyebrow="Cross-cutting"
          title="The four that touch everything."
          lede="These are not steps in the stack. Drawing them as boxes between two tiers would state something false: security is not a stage between agents and tools, it is a property of every stage."
        />

        <div className="mesh mesh--2">
          {RAILS.map((rail, i) => (
            <div
              className="mesh__cell mesh__cell--hot has-glow"
              data-tilt
              key={rail.id}
              data-reveal="rise"
              data-reveal-delay={String(i * 60)}
            >
              <SurfaceGlow />
              <span className="panel__index">{rail.role}</span>
              <span className="cell__title panel__title">{rail.name}</span>
              <span className="panel__body">{rail.body}</span>
              <ul className="dpane__list" style={{ marginTop: "var(--s-4)" }}>
                {rail.touches.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Reversibility ------------------------------------------------------ */}
      <section className="shell band band--rule">
        <SectionHead
          eyebrow="Decisions"
          title="Which of these are expensive to reverse."
          lede="Architecture is mostly the management of reversibility. These are the four decisions we spend the most time on, because the rest can be changed later and these cannot."
        />

        <ol className="builds">
          {[
            "Where the permission boundary sits. Applying permissions as a filter after retrieval rather than a boundary before it is cheap to build and extremely expensive to unwind, because every tier downstream has already handled material it should never have seen.",
            "Whether document retrieval and live records share a path. Conflating them produces confident answers from stale prose, and separating them afterwards means re-grounding every feature that was built on the merged path.",
            "How memory is scoped. Scoping at read time rather than write time means the boundary was already crossed, and the fix is a migration of stored data rather than a change to a query.",
            "Whether tools are registered or scattered. A registry can gain rate limiting, dry-run modes and audit in one place. Tools defined next to the feature that needed them cannot, and nobody can answer what the system is capable of doing to production.",
          ].map((item, i) => (
            <li key={i} data-reveal="rise" data-reveal-delay={String(i * 60)}>
              <span className="builds__n">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ol>

        <div className="actions">
          <Link to="/ai/guides" className="btn btn--quiet">
            The guides behind this
            <Arrow />
          </Link>
          <Link to="/services/llm-os" className="btn btn--quiet">
            How we build it
            <Arrow />
          </Link>
        </div>
      </section>

      <FooterCta
        eyebrow="Next"
        title={
          <>
            Have this run against <em className="chroma-text">your</em> system.
          </>
        }
        body="An architecture review takes an existing build and reports it against the nine tiers — what is present, what is implicit, and which of the four irreversible decisions have already been made without anyone deciding them."
        primary={{ to: "/contact", label: "Request a review" }}
        secondary={{ to: "/services/ai-consulting", label: "AI Consulting" }}
        note="You get the written finding whether or not it leads to a build."
      />
    </div>
  );
}
