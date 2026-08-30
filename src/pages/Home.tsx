import { Link } from "react-router-dom";

import FooterCta from "../components/FooterCta";
import { ANTI_PATTERNS, BELIEFS } from "../data/doctrine";
import Hero from "../components/Hero";
import SystemDiagram from "../components/SystemDiagram";
import CapabilityReveal from "../components/system/CapabilityReveal";
import Intake from "../components/system/Intake";
import ScrollExpand from "../components/system/ScrollExpand";
import {
  Arrow,
  Chip,
  Mask,
  SectionHead,
} from "../components/system/Primitives";
import {
  SERVICE_BY_SLUG,
  SERVICE_GROUPS,
  servicesInGroup,
} from "../data/services";
import { ARCHITECTURE } from "../data/systems";
import { METHOD, POSITIONS, TECHNOLOGY } from "../data/company";
import { PROJECTS, SYSTEM_ART } from "../data/work";
import { INSIGHTS } from "../data/knowledge";
import { useSeo } from "../lib/useSeo";
import { STATIC_SEO } from "../lib/routes";
import { SurfaceGlow } from "../components/system/GlowingEffect";

/**
 * The homepage is a narrative, not a stack of marketing modules.
 *
 * SECTION RHYTHM — the reason this file is structured the way it is.
 * White is the canvas, so the page is light by default. Darkness is deployed
 * three times only, where the subject genuinely is the machinery:
 *
 *   hero            light
 *   thesis          light
 *   capabilities    light
 *   AI consulting   light + vivid
 *   LLM OS          DARK      the engine room
 *   agents          light + vivid
 *   software        DARK      production systems
 *   work            light
 *   method          light
 *   technology      DARK      the stack
 *   positions       light
 *   insights        light
 *   intake          light + vivid
 *   footer          DARK
 *
 * A dark band is a <section data-theme="dark"> with the shell nested inside, so
 * the ground runs wider than the content and the entire component library
 * inverts with no per-component branching.
 */
export default function Home() {
  useSeo(STATIC_SEO["/"]);

  /*
   * The seven layers of the intelligence layer.
   *
   * These were seven cards containing a number and a single word each. Seven
   * boxes with two words in them is a list that has been given borders,
   * shadows and hover states it does not need — and at 1216px the grid broke
   * five-and-two, leaving a hole where the eye expects structure.
   *
   * They are now a stratum: one strip, hairline separated, with a line of
   * actual content per layer. Same information, one object instead of seven,
   * and it finally says something.
   */
  const foundations = [
    {
      name: "Strategy",
      accent: "intelligence",
      note: "Which use cases the data can actually support.",
    },
    {
      name: "Knowledge",
      accent: "intelligence",
      note: "Ingested once. Retrievable with provenance.",
    },
    {
      name: "Models",
      accent: "software",
      note: "Routed by task, never imported by feature.",
    },
    {
      name: "Agents",
      accent: "growth",
      note: "Permission boundaries with instructions attached.",
    },
    {
      name: "Automation",
      accent: "experience",
      note: "Judgement in one step. Rules in the rest.",
    },
    {
      name: "Software",
      accent: "software",
      note: "The product the intelligence lives inside.",
    },
    {
      name: "Data",
      accent: "continuous",
      note: "Systems of record, kept separate from documents.",
    },
  ];

  const stepAccents = [
    "intelligence",
    "software",
    "growth",
    "experience",
    "continuous",
  ];

  return (
    <>
      <Hero />

      {/* 02 — THE THESIS ----------------------------------------- light --- */}
      <section className="shell band">
        <SectionHead
          eyebrow="The thesis"
          size="xxl"
          title={
            <>
              Intelligence is not a feature. It is{" "}
              <span className="chroma-text">infrastructure</span>.
            </>
          }
          lede="Treated as a feature, AI becomes a dozen disconnected tools that each solve a fragment and none of which accumulate. Treated as infrastructure, the second use case costs a fraction of the first and the tenth is nearly free."
        />

        <ol className="stratum">
          {foundations.map((f, i) => (
            <li
              className="stratum__item"
              key={f.name}
              data-accent={f.accent}
              data-reveal="rise"
              data-reveal-delay={String(i * 55)}
            >
              <span className="stratum__n">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="stratum__name">{f.name}</span>
              <span className="stratum__note">{f.note}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 03 — CAPABILITIES --------------------------------------- light --- */}
      {/*
        The reveal states the section's argument; the list below is the detail.

        This is the one place on the homepage where a scroll-pinned sequence
        earns its scroll: the claim is that five disciplines converge into one
        system, and the animation is five things converging into one sentence.
        Anywhere else on this page it would be an effect applied to content
        rather than the content itself moving.

        The heading that used to sit here said the same words the reveal now
        says, so it has become the list's own head rather than a second copy of
        the statement.
      */}
      <CapabilityReveal />

      <section className="shell band band--rule">
        <SectionHead
          eyebrow="What sits in each"
          title="Twenty-four services, grouped by what they depend on."
          lede="We run the strategy, the build and what happens afterwards. Most failures live in the seams between those three, which is why we do not sell them separately."
        />

        <div className="explorer">
          {SERVICE_GROUPS.map((group) => (
            <Link
              to="/services"
              className="exrow has-glow"
              key={group.id}
              data-accent={group.id}
              data-reveal="wipe"
            >
              <SurfaceGlow size="row" />
              <span className="exrow__idx">{group.index}</span>
              {/* Named rather than left bare: the narrow-screen layout places
                  these by class now, because it used to place them by
                  :nth-child and that counts absolutely positioned children —
                  adding the glow as a first child silently shifted every index
                  by one and dropped this block into the arrow column. */}
              <span className="exrow__head">
                <span className="exrow__name">{group.name}</span>
              </span>
              <span className="exrow__body">
                <span className="exrow__note">{group.blurb}</span>
                <span className="exrow__tags">
                  {servicesInGroup(group.id)
                    .slice(0, 3)
                    .map((s) => (
                      <span className="tag" key={s.slug}>
                        {s.name}
                      </span>
                    ))}
                </span>
              </span>
              <span className="exrow__go">
                <Arrow />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 04 — AI CONSULTING ------------------------------- light + vivid --- */}
      <section className="shell band band--rule" data-accent="intelligence">
        <div className="split">
          <div>
            <SectionHead
              eyebrow="01 — AI Consulting"
              title={
                <>
                  Before anything is built, someone has to answer{" "}
                  <span className="hl">whether it should be</span>.
                </>
              }
              lede="We map your processes and data against what current models can actually do, and produce a roadmap you could hand to a different vendor and still get a working system."
            />
            <div className="actions">
              <Link
                to="/services/ai-consulting"
                className="btn chroma btn--chromatic"
              >
                AI Consulting
                <Arrow />
              </Link>
            </div>
          </div>

          {/* The honest no, as a picture rather than a wall of prose. The
              same point is made on /services/ai-consulting in full; here it
              only has to land, and a barrier lowered across an open road lands
              it faster than eighty words beside a headline. */}
          <figure className="statement" data-reveal="settle">
            <img
              className="statement__art"
              src="/systems/honest-no.webp"
              alt="A single smooth barrier arm lowered across an open path, with clear ground beyond it."
              width={1280}
              height={800}
              loading="lazy"
              decoding="async"
            />
            <figcaption className="statement__cap">
              <span className="meta meta--signal">The honest no</span>
              <span className="statement__text">
                A meaningful share of assessments should end with a
                recommendation not to build. We would rather lose the build than
                deliver a system that quietly degrades six months after handoff.
              </span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 05 — LLM OS -------------------------------------- DARK, flagship -- */}
      <section
        className="band band--dark"
        data-theme="dark"
        data-accent="software"
      >
        <div className="shell">
          <div className="hero__label">
            <Chip live>Flagship</Chip>
            <p className="meta">02 — LLM OS / The engine room</p>
          </div>

          <Mask className="t-xxl">
            Your company&apos;s <span className="hl">intelligence layer</span>.
          </Mask>
          <p className="lede" data-reveal="rise">
            One coherent system where knowledge, data, models, tools and agents
            live together — with memory, permissions and interfaces — instead of
            a dozen AI features that each solve a fragment.
          </p>

          <SystemDiagram spec={ARCHITECTURE} />

          <div className="actions">
            <Link to="/services/llm-os" className="btn chroma btn--chromatic">
              Explore LLM OS
              <Arrow />
            </Link>
          </div>
        </div>
      </section>

      {/* 06 — AGENTS & AUTOMATION ------------------------- light + vivid --- */}
      <section className="shell band">
        <SectionHead
          eyebrow="03 — Agents & Automation"
          title={
            <>
              Agents with <span className="hl hl--green">hands</span>, not just
              opinions.
            </>
          }
          lede="The interesting engineering is not the prompt. It is the tool layer, the permission model, and the decision about which actions are irreversible enough to require a person."
        />

        <div className="mesh mesh--2">
          {[
            { slug: "ai-agents", accent: "growth" },
            { slug: "ai-automation", accent: "experience" },
          ].map(({ slug, accent }) => {
            const service = SERVICE_BY_SLUG.get(slug);
            // A renamed slug should drop a card, not crash the homepage. The
            // route tests assert these two exist, so this branch is a guard
            // against a future edit rather than an expected state.
            if (!service) return null;
            return (
              <Link
                to={`/services/${slug}`}
                className="mesh__cell mesh__cell--vivid has-glow"
                key={slug}
                data-accent={accent}
                data-reveal="rise"
              >
                <SurfaceGlow />
                <span className="panel__index">{service.name}</span>
                <span className="panel__title">{service.headline}</span>
                <span className="panel__body">{service.summary}</span>
                <span className="mesh__go">Open →</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 07 — SOFTWARE -------------------------------------------- DARK --- */}
      <section
        className="band band--dark"
        data-theme="dark"
        data-accent="software"
      >
        <div className="shell">
          <div className="split">
            <div>
              <SectionHead
                eyebrow="04 — Software"
                title="We build production software."
                lede="Quantum AI is not only an AI consultancy. Most intelligent systems fail for ordinary software reasons: no migrations story, no observability, no tests, one person who understands the deployment."
              />
              <div className="actions">
                <Link
                  to="/services/software-development"
                  className="btn chroma btn--chromatic"
                >
                  Custom Software
                  <Arrow />
                </Link>
                <Link
                  to="/services/saas-development"
                  className="btn btn--quiet"
                >
                  SaaS Development
                  <Arrow />
                </Link>
              </div>
            </div>

            <div className="mesh mesh--2" style={{ marginTop: 0 }}>
              {["Platforms", "APIs", "Dashboards", "Integrations"].map(
                (k, i) => (
                  <div
                    className="mesh__cell mesh__cell--hot has-glow"
                    data-tilt
                    key={k}
                    data-reveal="rise"
                    data-reveal-delay={String(i * 70)}
                  >
                    <SurfaceGlow />
                    <span className="panel__index">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="panel__title">{k}</span>
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 08 — SELECTED WORK -------------------------------------- light ---
          The section head is the expanding plate rather than a SectionHead.
          It is the one chapter break on a very long page, and it is placed
          here because the work is the thing worth stopping for — the plate
          opens onto the archive rather than onto an argument. */}
      <ScrollExpand
        eyebrow="The Lab"
        title="Systems, documented as systems."
        lede="Projects are treated as engineered systems rather than portfolio images: the architecture, the decisions and the trade-offs, written down."
        hint="Keep scrolling"
        src="/capabilities/02-wide.webp"
        alt="Violet modular blocks assembling out of loose components into one solid, layered structure."
      />

      <section className="shell band">
        <div className="archive">
          {PROJECTS.slice(0, 3).map((p) => (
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
                <h3 className="wcard__title">{p.title}</h3>
                <div className="wcard__row">
                  <span className="micro">{p.sector}</span>
                  <span className="micro">{p.stack[0]}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="actions">
          <Link to="/work" className="btn chroma btn--chromatic">
            Open the archive
            <Arrow />
          </Link>
        </div>
      </section>

      {/* 09 — THE QUANTUM METHOD --------------------------------- light --- */}
      <section className="shell band band--rule">
        <SectionHead
          eyebrow="The Quantum Method"
          title="Seven stages, in the order they actually happen."
        />

        <div className="steps">
          {METHOD.map((stage, i) => (
            <div
              className="step"
              key={stage.n}
              data-accent={stepAccents[i % stepAccents.length]}
              data-reveal="rise"
              data-reveal-delay={String(i * 50)}
            >
              <span className="step__n">{stage.n}</span>
              <span className="step__name">{stage.name}</span>
              <span className="step__body">{stage.role}</span>
            </div>
          ))}
        </div>

        <div className="actions">
          <Link to="/process" className="btn btn--quiet">
            The full method
            <Arrow />
          </Link>
        </div>
      </section>

      {/* 10 — TECHNOLOGY ------------------------------------------ DARK --- */}
      <section
        className="band band--dark"
        data-theme="dark"
        data-accent="continuous"
      >
        <div className="shell">
          <SectionHead
            eyebrow="Technology"
            title="Capability areas, not a logo wall."
            lede="These are categories of work and the technologies used in them. Nothing here claims a partnership or a certification."
          />

          <div className="mesh mesh--3">
            {TECHNOLOGY.slice(0, 6).map((group, i) => (
              <div
                className="mesh__cell mesh__cell--hot has-glow"
                data-tilt
                key={group.name}
                data-reveal="rise"
                data-reveal-delay={String(i * 60)}
              >
                <SurfaceGlow />
                <span className="panel__index">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="panel__title">{group.name}</span>
                <span className="panel__body">{group.note}</span>
              </div>
            ))}
          </div>

          <div className="actions">
            <Link to="/technology" className="btn chroma btn--chromatic">
              Full technology map
              <Arrow />
            </Link>
          </div>
        </div>
      </section>

      {/* 11 — POSITIONS ------------------------------------------ light --- */}
      <section className="shell band">
        <SectionHead
          eyebrow="Where we stand"
          title="Positions we hold under pressure."
          lede="Client results and metrics are not published here until they are real and cleared. What we can state now is how we work, and what we will not trade away."
        />

        <div className="mesh mesh--3">
          {POSITIONS.slice(0, 6).map((p, i) => (
            <div
              className={`mesh__cell${i === 0 ? " mesh__cell--vivid" : " mesh__cell--hot"}`}
              key={p.title}
              data-accent={stepAccents[i % stepAccents.length]}
              data-reveal="rise"
              data-reveal-delay={String(i * 60)}
            >
              <span className="panel__index">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="panel__title">{p.title}</span>
              <span className="panel__body">{p.body}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 11.5 — THE CATALOGUE ------------------------------------ light ---
          Positions are what we hold. This is what we have read. Putting the
          two next to each other is the point: an opinion beside the evidence
          that produced it reads very differently from an opinion on its own. */}
      <section className="shell band band--rule has-aurora">
        <span className="aurora" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>

        <SectionHead
          eyebrow="The catalogue"
          title={
            <>
              Twelve ways this goes <em className="chroma-text">wrong</em>.
            </>
          }
          lede="Written from systems we have read, inherited and repaired. Each one was the shortest sensible path at the moment it was taken, which is exactly why it survived long enough to be worth cataloguing."
        />

        <div className="mesh mesh--3">
          {ANTI_PATTERNS.filter((a) => a.severity === "structural")
            .slice(0, 3)
            .map((a, i) => (
              <Link
                to="/ai/anti-patterns"
                className="mesh__cell mesh__cell--hot has-glow"
                data-tilt
                key={a.id}
                data-accent={stepAccents[i % stepAccents.length]}
                data-reveal="rise"
                data-reveal-delay={String(i * 70)}
              >
                <SurfaceGlow />
                <span className="panel__index">{a.tier}</span>
                <span className="panel__title">{a.name}</span>
                <span className="panel__body">{a.symptom}</span>
                <span className="mesh__go">
                  Read the fix <Arrow />
                </span>
              </Link>
            ))}
        </div>

        <div className="split" style={{ marginTop: "var(--s-9)" }}>
          <div>
            <div className="eyebrow">
              <p className="meta meta--signal">
                And eight things we think are true
              </p>
            </div>
            <div className="prose" style={{ marginTop: 0 }}>
              <p data-reveal="rise">
                Each one states what holding it costs us, because a list of
                principles with no price attached is a list of preferences. If
                you disagree with three or more, we are probably the wrong
                studio — and it is cheaper for both of us to find that out on a
                web page than in month four.
              </p>
            </div>

            <div className="actions">
              <Link to="/about" className="btn btn--quiet">
                Read the long form
                <Arrow />
              </Link>
              <Link to="/ai/anti-patterns" className="btn btn--quiet">
                All twelve anti-patterns
                <Arrow />
              </Link>
            </div>
          </div>

          <ul className="builds" style={{ marginTop: 0 }}>
            {BELIEFS.slice(0, 4).map((b, i) => (
              <li
                key={b.n}
                data-reveal="rise"
                data-reveal-delay={String(i * 55)}
              >
                <span className="builds__n">{b.n}</span>
                <span>{b.title}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 12 — INSIGHTS ------------------------------------------- light --- */}
      <section className="shell band band--rule">
        <SectionHead
          eyebrow="Insights"
          title="What we have learned building these."
        />

        <div className="list">
          {INSIGHTS.slice(0, 4).map((a) => (
            <Link
              to={`/insights/${a.slug}`}
              className="list__row has-glow"
              key={a.slug}
              data-reveal="wipe"
            >
              <SurfaceGlow size="row" />
              <span className="meta">{a.topic}</span>
              <span>
                <span className="list__title">{a.title}</span>
                <span className="list__note">{a.standfirst}</span>
              </span>
              <span className="micro">{a.readingMinutes} min read</span>
            </Link>
          ))}
        </div>

        <div className="actions">
          <Link to="/insights" className="btn btn--quiet">
            All insights
            <Arrow />
          </Link>
          <Link to="/ai" className="btn btn--quiet">
            AI Knowledge Centre
            <Arrow />
          </Link>
        </div>
      </section>

      {/* 12.5 — THE INTAKE --------------------------------- light + vivid ---
          The page has spent twelve sections explaining what we do. This is
          where the reader gets to say which part of it is theirs, and the
          answer travels with them into the enquiry rather than being asked
          for a second time on the next screen.

          It sits before the close rather than replacing it: this one is for
          the reader who already knows what they want, the close underneath is
          for the one who does not, and those are different people. */}
      <Intake />

      {/* 13 — THE CLOSE ------------------------------------------ light --- */}
      <FooterCta
        eyebrow="Start"
        title={
          <>
            Tell us what your <em className="chroma-text">data</em> actually
            looks like.
          </>
        }
        body="Not the vision — the systems, the gaps, the process someone still runs by hand. That conversation determines whether there is a system worth building, and it is a short one."
        primary={{ to: "/contact", label: "Start a project" }}
        secondary={{ to: "/faq", label: "Read the questions first" }}
        note="If the honest answer is that nothing should be built yet, that is what we will tell you."
      />
    </>
  );
}
