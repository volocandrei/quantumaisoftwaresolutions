import { useState } from "react";

import FooterCta from "../components/FooterCta";
import FigureBand from "../components/system/FigureBand";
import PageHero from "../components/system/PageHero";
import { Mask, SectionHead } from "../components/system/Primitives";
import { METHOD } from "../data/company";
import { STATIC_SEO } from "../lib/routes";
import { useSeo } from "../lib/useSeo";
import { SurfaceGlow } from "../components/system/GlowingEffect";

/**
 * THE QUANTUM METHOD
 *
 * Two passes over the same seven stages, and the repetition is the design.
 *
 * The first is the interactive spine: a compressed overview where a reader can
 * move between stages quickly and see the sequence as a shape. It answers
 * "what are the stages" in about fifteen seconds.
 *
 * The second is one full band per stage, scrolled through in order, each with
 * the same three questions answered: what it produces, what happens if you skip
 * it, and what you can decide at the end of it. It answers "is this a real
 * method or a diagram" — which is the question that actually matters to someone
 * deciding whether to engage.
 *
 * The `skip` field is the one that makes it a method. A stage that cannot name
 * the specific failure caused by omitting it is a stage that exists for
 * symmetry, and the exercise of writing all seven is a good way to find out
 * which ones those were.
 *
 * Alternating stage bands take alternating sides, so scrolling the page has a
 * rhythm rather than being seven identical screens. The stage number is set
 * enormous and low-contrast behind the content, which is the only place on the
 * site type is used as texture.
 */
export default function Process() {
  const [active, setActive] = useState(0);
  const stage = METHOD[active];

  // The HowTo schema lives in the route table with everything else, so the
  // prerenderer bakes it into this page's static HTML too.
  useSeo(STATIC_SEO["/process"]);

  return (
    <>
      <PageHero
        eyebrow="The Quantum Method"
        chips={[{ label: `${METHOD.length} stages` }]}
        title={
          <>
            Seven stages, and the reason for the{" "}
            <em className="chroma-text">order</em>.
          </>
        }
        lede="Each stage exists because skipping it produces a specific, predictable failure. The order is not a preference — it is the dependency graph."
        art="flow"
        aside={[
          { k: "Stages", v: String(METHOD.length) },
          { k: "Entry point", v: "Discover" },
          { k: "Exit point", v: "End of any stage" },
        ]}
        actions={[
          { to: "/contact", label: "Start at stage one", chromatic: true },
          { to: "/services", label: "What runs through it" },
        ]}
        image={{
          src: "/capabilities/04-wide.webp",
          alt: "Sculpted green terraces spiralling upward, each level wider than the one below it.",
        }}
      />

      {/* Pass one: the spine ------------------------------------------------ */}
      <section className="shell band band--rule">
        <SectionHead
          eyebrow="Overview"
          title="The shape of it."
          lede="Select a stage for what it produces. The long version, one stage per screen, is below."
        />

        <div className="diagram" data-reveal="settle">
          <div className="dgraph">
            <div className="dgraph__spine" aria-hidden="true">
              <span
                className="dgraph__spine-lit"
                style={{ height: `${((active + 0.5) / METHOD.length) * 100}%` }}
              />
            </div>

            <div
              className="dgraph__rows"
              role="listbox"
              aria-label="Method stages"
              aria-activedescendant={`stage-${stage.n}`}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                  e.preventDefault();
                  setActive((i) => (i + 1) % METHOD.length);
                } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                  e.preventDefault();
                  setActive((i) => (i - 1 + METHOD.length) % METHOD.length);
                } else if (e.key === "Home") {
                  e.preventDefault();
                  setActive(0);
                } else if (e.key === "End") {
                  e.preventDefault();
                  setActive(METHOD.length - 1);
                }
              }}
            >
              {METHOD.map((s, i) => (
                <button
                  key={s.n}
                  id={`stage-${s.n}`}
                  type="button"
                  role="option"
                  aria-selected={i === active}
                  className="dnode"
                  data-active={i === active}
                  data-reached={i <= active}
                  tabIndex={-1}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                >
                  <span className="dnode__idx">{s.n}</span>
                  <span className="dnode__name">{s.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="dpane" aria-live="polite">
            <p className="meta meta--signal">
              {stage.n} — {stage.role}
            </p>
            <h3 className="dpane__title">{stage.name}</h3>
            <p className="dpane__body">{stage.body}</p>

            <ul className="dpane__list">
              {stage.outputs.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Pass two: one stage per screen ------------------------------------ */}
      {METHOD.map((s, i) => (
        <section
          className={`shell band stageband${i % 2 === 1 ? " band--tint" : " band--rule"}`}
          key={s.n}

          data-side={i % 2 === 1 ? "right" : "left"}
        >
          {/* Type as texture. The only place on the site it is used that way,
              and it is what turns seven near-identical screens into a sequence
              you can feel your position in. */}
          <span className="stageband__ghost" aria-hidden="true">
            {s.n}
          </span>

          <div className="stageband__inner">
            <div className="stageband__head">
              <p className="meta meta--signal">
                Stage {s.n} of {String(METHOD.length).padStart(2, "0")}
              </p>
              <Mask className="t-xl">{s.name}</Mask>
              <p className="lede" data-reveal="rise" data-reveal-delay="90">
                {s.role}
              </p>
              <p className="prose" data-reveal="rise" data-reveal-delay="150">
                {s.body}
              </p>
            </div>

            <div className="stageband__grid">
              <div className="stagecard has-glow" data-tilt data-reveal="rise">
                <SurfaceGlow />
                <p className="meta meta--signal">What it produces</p>
                <ul className="stagecard__list">
                  {s.outputs.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </div>

              <div
                className="stagecard stagecard--warn"
                data-reveal="rise"
                data-reveal-delay="70"
              >
                <p className="meta meta--signal">If you skip it</p>
                <p className="stagecard__body">{s.skip}</p>
              </div>

              <div
                className="stagecard stagecard--exit"
                data-reveal="rise"
                data-reveal-delay="140"
              >
                <p className="meta meta--signal">You can stop here</p>
                <p className="stagecard__body">{s.exit}</p>
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* The exit principle -------------------------------------------------- */}
      <section className="shell band band--rule">
        <div className="split">
          <div>
            <div className="eyebrow">
              <p className="meta meta--signal">Why every stage is an exit</p>
            </div>
            <div className="prose" style={{ marginTop: 0 }}>
              <p data-reveal="rise">
                Every stage above ends with an artefact you own and a decision
                you are free to make, including the decision to stop. That is
                not a commercial concession — it is the mechanism that keeps the
                assessment honest.
              </p>
              <p data-reveal="rise" data-reveal-delay="80">
                A process you cannot leave at a stage boundary puts the person
                running it in an impossible position: the finding that the data
                cannot support the use case is also the finding that ends the
                engagement. Under those conditions nobody delivers it, and the
                assessment stops being an assessment.
              </p>
              <p data-reveal="rise" data-reveal-delay="160">
                Structuring the work so that stopping is normal is the only way
                to make the second stage worth paying for.
              </p>
            </div>
          </div>

          <div className="panel" data-reveal="settle">
            <p className="meta meta--signal">Held throughout</p>
            <ul className="dpane__list" style={{ borderTop: 0, paddingTop: 0 }}>
              <li>You hold the repository from the first commit</li>
              <li>
                Every stage produces something you can hand to someone else
              </li>
              <li>The people you meet are the people who build it</li>
              <li>A recommendation not to build is a valid outcome</li>
            </ul>
          </div>
        </div>
      </section>

      <FigureBand
        src="/systems/sys-03.webp"
        alt="Small green forms moving in loose formation, converging on one point."
        eyebrow="The method"
        caption="Seven stages that each hand the next one something it needs."
        accent="growth"
      />

      <FooterCta
        eyebrow="Stage one"
        title={
          <>
            It begins with <em className="chroma-text">reading</em> what you
            already have.
          </>
        }
        body="Discover is fixed in scope and produces a written output, and it is deliberately possible to stop after it. A process you cannot exit at the end of a stage is not a process, it is a commitment."
        primary={{ to: "/contact", label: "Start at stage one" }}
        secondary={{
          to: "/services/ai-consulting",
          label: "What Discover produces",
        }}
      />
    </>
  );
}
