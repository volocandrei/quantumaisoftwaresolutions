import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import FooterCta from "../components/FooterCta";
import PageHero from "../components/system/PageHero";
import { Arrow, SectionHead } from "../components/system/Primitives";
import { ANTI_PATTERNS, SEVERITY_NOTE } from "../data/doctrine";
import type { AntiPattern } from "../data/doctrine";
import { STATIC_SEO } from "../lib/routes";
import { useSeo } from "../lib/useSeo";
import { SurfaceGlow } from "../components/system/GlowingEffect";

/**
 * THE ANTI-PATTERN CATALOGUE
 *
 * Twelve ways AI systems go wrong, each with the symptom you would actually
 * observe, the reason it happens, what it costs and what to do instead.
 *
 * This is the most useful page on the site for someone who already has a
 * system, and it is deliberately written so that it remains useful to a reader
 * who never contacts us. A page that is only valuable as a lead magnet is
 * transparently that, and technical readers are the audience least willing to
 * forgive it.
 *
 * Grouped by severity rather than by tier, because severity is what a reader
 * needs first: whether a thing is expensive to reverse determines whether they
 * should stop what they are doing this week or add it to a backlog.
 */

const ORDER: AntiPattern["severity"][] = [
  "structural",
  "expensive",
  "corrosive",
];

const SEVERITY_LABEL: Record<AntiPattern["severity"], string> = {
  structural: "Structural",
  expensive: "Expensive",
  corrosive: "Corrosive",
};

/* A short heading per group. The long note in SEVERITY_NOTE is the lede — it is
   a sentence, and a sentence set at display size stops being a heading and
   starts being a paragraph in the wrong typeface. */
const SEVERITY_TITLE: Record<AntiPattern["severity"], string> = {
  structural: "Fix these first.",
  expensive: "These cost money, not architecture.",
  corrosive: "These will not tell you they are there.",
};

function Card({ ap, i }: { ap: AntiPattern; i: number }) {
  return (
    <article
      className="apat has-glow"
      data-tilt
      data-severity={ap.severity}
      data-reveal="rise"
      data-reveal-delay={String(Math.min(i, 5) * 55)}
    >
      <SurfaceGlow />
      <header className="apat__head">
        <span className="apat__tier">{ap.tier}</span>
        <h3 className="apat__name">{ap.name}</h3>
        <span className={`apat__sev apat__sev--${ap.severity}`}>
          {SEVERITY_LABEL[ap.severity]}
        </span>
      </header>

      <dl className="apat__rows">
        <div>
          <dt>Symptom</dt>
          <dd>{ap.symptom}</dd>
        </div>
        <div>
          <dt>Why it happens</dt>
          <dd>{ap.cause}</dd>
        </div>
        <div>
          <dt>What it costs</dt>
          <dd>{ap.cost}</dd>
        </div>
        <div className="apat__fix">
          <dt>Instead</dt>
          <dd>{ap.fix}</dd>
        </div>
      </dl>
    </article>
  );
}

export default function AntiPatterns() {
  const [filter, setFilter] = useState<AntiPattern["severity"] | "all">("all");

  useSeo(STATIC_SEO["/ai/anti-patterns"]);

  const groups = useMemo(
    () =>
      ORDER.filter((s) => filter === "all" || s === filter).map((severity) => ({
        severity,
        items: ANTI_PATTERNS.filter((a) => a.severity === severity),
      })),
    [filter],
  );

  return (
    <div data-accent="experience">
      <PageHero
        eyebrow="AI Knowledge / Anti-patterns"
        chips={[{ label: `${ANTI_PATTERNS.length} catalogued` }]}
        title={
          <>
            Twelve ways this goes <em className="chroma-text">wrong</em>.
          </>
        }
        lede="Written from systems we have read, inherited and repaired. Each entry names the symptom you would actually observe rather than the mistake in the abstract, because nobody recognises their own architecture from a description of the mistake."
        art="branch"
        aside={[
          {
            k: "Structural",
            v: String(
              ANTI_PATTERNS.filter((a) => a.severity === "structural").length,
            ),
          },
          {
            k: "Expensive",
            v: String(
              ANTI_PATTERNS.filter((a) => a.severity === "expensive").length,
            ),
          },
          {
            k: "Corrosive",
            v: String(
              ANTI_PATTERNS.filter((a) => a.severity === "corrosive").length,
            ),
          },
        ]}
        actions={[
          {
            to: "/contact",
            label: "Have us review your system",
            chromatic: true,
          },
          {
            to: "/technology/ai-architecture",
            label: "The reference architecture",
          },
        ]}
        image={{
          src: "/systems/honest-no.webp",
          alt: "A single smooth barrier arm lowered across an open path, with clear ground beyond it.",
        }}
      />

      {/* How to read it ------------------------------------------------------ */}
      <section className="shell band band--rule">
        <div className="split">
          <div>
            <div className="eyebrow">
              <p className="meta meta--signal">How to read this</p>
            </div>
            <div className="prose" style={{ marginTop: 0 }}>
              <p data-reveal="rise">
                Almost none of these are the result of anybody being careless.
                Each one was the shortest sensible path at the moment it was
                taken, and most of them work correctly for months before the
                cost arrives. That is precisely what makes them worth
                cataloguing: a mistake that failed immediately would have been
                fixed immediately.
              </p>
              <p data-reveal="rise" data-reveal-delay="80">
                They are grouped by how expensive they are to reverse rather
                than by which tier they live in, because that is the question a
                reader needs answered first. A structural entry is worth
                interrupting your week for. A corrosive one will not announce
                itself and needs a measurement you probably do not have yet.
              </p>
              <p data-reveal="rise" data-reveal-delay="160">
                If several of these describe your system, that is unremarkable.
                We have not read a production AI system that had none of them,
                including our own earlier ones.
              </p>
            </div>
          </div>

          <div className="panel" data-reveal="settle">
            <p className="meta meta--signal">Three severities</p>
            <div className="sevkey">
              {ORDER.map((s) => (
                <div className="sevkey__row" key={s}>
                  <span className={`apat__sev apat__sev--${s}`}>
                    {SEVERITY_LABEL[s]}
                  </span>
                  <p>{SEVERITY_NOTE[s]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* The catalogue -------------------------------------------------------- */}
      <section className="shell band band--rule has-aurora">
        <span className="aurora" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>

        <div className="ftabs" role="tablist" aria-label="Filter by severity">
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            className="ftab"
            data-active={filter === "all"}
            onClick={() => setFilter("all")}
          >
            All {ANTI_PATTERNS.length}
          </button>
          {ORDER.map((s) => (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={filter === s}
              className="ftab"
              data-active={filter === s}
              onClick={() => setFilter(s)}
            >
              {SEVERITY_LABEL[s]}
            </button>
          ))}
        </div>

        {groups.map((group, gi) => (
          <div
            key={group.severity}
            style={{ marginTop: gi === 0 ? "var(--s-8)" : "var(--s-10)" }}
          >
            <SectionHead
              eyebrow={`${SEVERITY_LABEL[group.severity]} — ${group.items.length} entries`}
              size="lg"
              title={SEVERITY_TITLE[group.severity]}
              lede={SEVERITY_NOTE[group.severity]}
            />

            <div className="apats">
              {group.items.map((ap, i) => (
                <Card ap={ap} i={i} key={ap.id} />
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Adjacent ------------------------------------------------------------- */}
      <section className="shell band band--tint">
        <SectionHead
          eyebrow="Adjacent"
          title="Where these come from."
          lede="Each anti-pattern maps to a tier of the reference architecture, and most of them are a decision made early in the wrong place."
        />

        <div className="actions">
          <Link to="/technology/ai-architecture" className="btn btn--quiet">
            The nine tiers
            <Arrow />
          </Link>
          <Link to="/ai/guides" className="btn btn--quiet">
            Guides
            <Arrow />
          </Link>
          <Link to="/about" className="btn btn--quiet">
            What we believe
            <Arrow />
          </Link>
        </div>
      </section>

      <FooterCta
        eyebrow="Diagnosis"
        title={
          <>
            Which of these are in <em className="chroma-text">your</em> system?
          </>
        }
        body="An architecture review reads an existing build against the nine tiers and this catalogue, and reports what is present, what is implicit and which irreversible decisions have already been made without anyone deciding them."
        primary={{ to: "/contact", label: "Request a review" }}
        secondary={{ to: "/services/ai-consulting", label: "AI Consulting" }}
        note="You get the written finding whether or not it leads to a build."
      />
    </div>
  );
}
