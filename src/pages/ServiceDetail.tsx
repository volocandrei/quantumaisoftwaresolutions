import { Link, useParams } from "react-router-dom";

import AgentConstellation from "../components/AgentConstellation";
import Compare from "../components/Compare";
import FooterCta from "../components/FooterCta";
import SystemDiagram from "../components/SystemDiagram";
import WorkflowDiagram from "../components/WorkflowDiagram";
import FaqAccordion from "../components/system/FaqAccordion";
import PageHero from "../components/system/PageHero";
import Phases from "../components/system/Phases";
import { Arrow, SectionHead } from "../components/system/Primitives";
import type { ArtKind } from "../components/system/HeroArt";
import { faqsForService } from "../data/faq";
import { TOPIC_ACCENT, articlesForService } from "../data/knowledge";
/* Aliased: this file already has a local GROUP_ART mapping stages to line
   diagrams, and the one in the data layer maps them to photographs. */
import {
  GROUP_ART as GROUP_PLATE,
  SERVICE_BY_SLUG,
  groupOf,
} from "../data/services";
import type { ServiceGroupId } from "../data/services";
import { depthFor, hasOwnDepth } from "../data/serviceDepth";
import { SYSTEMS } from "../data/systems";
import { serviceSchema, serviceSeo } from "../lib/routes";
import { useSeo } from "../lib/useSeo";
import NotFound from "./NotFound";
import { SurfaceGlow } from "../components/system/GlowingEffect";

/**
 * ONE TEMPLATE, TWENTY-FOUR PAGES — and they still feel like different rooms.
 *
 * The shared skeleton answers the seven questions every service page has to
 * answer: what is it, why does it matter, who needs it, what do we build, how
 * does it work, what do you get, what happens next. That order is the page.
 *
 * What differentiates the pages is composition rather than layout:
 *
 *   - a per-service hero diagram, chosen by subject rather than by rotation
 *   - a group or service accent that re-points every colour in the subtree
 *   - flagship modules that only appear where they are genuinely earned: the
 *     agent constellation on AI Agents, the workflow diagram on AI Automation,
 *     the system diagram on the four flagship services
 *   - LLM OS rendered dark, alone, because a second dark page would halve the
 *     effect of the first
 *
 * That is the difference between consistency and repetition. Everything shares
 * a design system; nothing shares a screenshot.
 */

/* Hero diagram per group, overridden per service where the subject has an
   obviously better match. Deliberately not a rotation — the agent page gets a
   constellation because agents are peers around a shared core, not because it
   was next in the list. */
const GROUP_ART: Record<ServiceGroupId, ArtKind> = {
  intelligence: "orbit",
  software: "stack",
  experience: "frame",
  growth: "compass",
  continuous: "flow",
};

const SERVICE_ART: Record<string, ArtKind> = {
  "ai-consulting": "compass",
  "ai-agents": "constellation",
  "ai-automation": "flow",
  "ai-solutions": "frame",
  "software-development": "frame",
  "saas-development": "frame",
  "web-development": "frame",
  "e-commerce": "frame",
  "api-integration": "stack",
  "ai-optimization": "compass",
  "continuous-development": "stack",
  hosting: "stack",
};

export default function ServiceDetail() {
  const { slug } = useParams();
  const service = slug ? SERVICE_BY_SLUG.get(slug) : undefined;

  // Hooks run unconditionally, so SEO is computed with fallbacks and the 404
  // branch is taken afterwards. Both branches read from lib/routes.ts — the same
  // source the prerenderer uses — so the crawler and the visitor are told the
  // same thing about the same URL.
  useSeo(
    service
      ? { ...serviceSeo(service), schema: serviceSchema(service) }
      : {
          title: "Service not found",
          description: "The requested service page could not be found.",
        },
  );

  if (!service) return <NotFound />;

  const group = groupOf(service.group);
  const accent = service.accent ?? service.group;
  const diagram = service.flagship ? SYSTEMS[service.flagship] : null;
  const depth = depthFor(service);
  const faqs = faqsForService(service.slug);
  const reading = articlesForService(service.slug);
  const art = SERVICE_ART[service.slug] ?? GROUP_ART[service.group];

  // LLM OS is deliberately the darkest room in the building. Everything else
  // stays on the white canvas; the contrast is what makes this page land.
  const engineRoom = service.slug === "llm-os";

  const isAgents = service.slug === "ai-agents";
  const isAutomation = service.slug === "ai-automation";
  // The comparison belongs on exactly one page. LLM OS is the service whose
  // whole argument is "a layer rather than a feature", and a module that
  // fairly presents the two alternatives is the strongest way to make it.
  const isLayer = service.slug === "llm-os";

  return (
    <div data-accent={accent} data-theme={engineRoom ? "dark" : undefined}>
      <PageHero
        eyebrow={group.name}
        chips={
          service.flagship
            ? [{ label: "Flagship", live: true }]
            : hasOwnDepth(service)
              ? [{ label: "In depth" }]
              : undefined
        }
        title={service.headline}
        lede={service.summary}
        art={art}
        aside={[
          { k: "Group", v: `${group.index} · ${group.name}` },
          { k: "Deliverables", v: String(service.deliverables.length) },
          { k: "Phases", v: String(depth.how.length) },
        ]}
        actions={[
          { to: "/contact", label: "Start a project", chromatic: true },
          { to: "/services", label: "All services" },
        ]}
        image={GROUP_PLATE[service.group]}
      />

      {/* WHY DOES IT MATTER ------------------------------------------------ */}
      <section className="shell band band--rule">
        <div className="split">
          <div>
            <div className="eyebrow">
              <p className="meta meta--signal">The argument</p>
            </div>
            <div className="prose" style={{ marginTop: 0 }}>
              {service.body.map((para, i) => (
                <p
                  key={i}
                  data-reveal="rise"
                  data-reveal-delay={String(i * 80)}
                >
                  {para}
                </p>
              ))}
            </div>
          </div>

          <div className="panel" data-reveal="settle">
            <p className="meta meta--signal">What this is for</p>
            <ul className="dpane__list" style={{ borderTop: 0, paddingTop: 0 }}>
              {service.outcomes.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.5rem",
                marginTop: "var(--s-5)",
                justifyContent: "center",
              }}
            >
              {service.tags.map((t) => (
                <span className="tag" key={t}>
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* WHO NEEDS IT ------------------------------------------------------ */}
      <section className="shell band band--tint">
        <SectionHead
          eyebrow="Who this is for"
          title="Situations, not personas."
          lede="If none of these describe you, this is probably the wrong service — and that is a more useful thing for a page to tell you than a list of benefits."
        />

        <div className="who">
          {depth.forWho.map((w, i) => (
            <p
              className="who__item has-glow"
              data-tilt
              key={w}
              data-reveal="rise"
              data-reveal-delay={String(i * 55)}
            >
              <SurfaceGlow />
              {w}
            </p>
          ))}
        </div>

        {depth.notFor && (
          <p className="notfor" data-reveal="rise">
            <strong>Not for</strong>
            {depth.notFor}
          </p>
        )}
      </section>

      {/* Flagship diagram -------------------------------------------------- */}
      {diagram && (
        <section className={`shell band ${engineRoom ? "" : "band--rule"}`}>
          <SectionHead
            eyebrow={diagram.label}
            title="Explore the architecture."
          />
          <SystemDiagram spec={diagram} />
        </section>
      )}

      {/* The agent ecosystem — AI Agents only ------------------------------ */}
      {isAgents && (
        <section className="shell band band--tint">
          <SectionHead
            eyebrow="The ecosystem"
            title="Seven roles, one permission model."
            lede="Each of these is a shape we design rather than a product we sell. Select one for its anatomy: what it decides, what it reads, what it may call, what it produces — and the condition under which it has to stop and ask a person."
          />
          <AgentConstellation />
        </section>
      )}

      {/* The honest comparison — LLM OS only -------------------------------- */}
      {isLayer && (
        <section className="shell band band--rule">
          <SectionHead
            eyebrow="The alternatives"
            title="Three things you can actually do."
            lede="Presented fairly, including the two that are not this. A comparison where one column is obviously the winner is an advertisement, and the readers this page is written for can tell."
          />
          <Compare />

          <p
            className="notfor"
            data-reveal="rise"
            style={{ marginTop: "var(--s-6)" }}
          >
            <strong>Worth saying plainly</strong>
            If you can only name one thing you want AI to do, the middle column
            is your answer and we will tell you so. The compounding argument is
            the entire case for a layer, and with a single use case there is
            nothing to compound.
          </p>
        </section>
      )}

      {/* Workflow patterns — AI Automation only ---------------------------- */}
      {isAutomation && (
        <section className="shell band band--tint">
          <SectionHead
            eyebrow="Patterns"
            title="Six flows, typed stage by stage."
            lede="Every stage is classified — source, judgement, branch, effect, destination — so the shape of a flow is readable before the labels are. Three judgements in a row is a design that has not been thought through, and you can see it from across the room."
          />
          <WorkflowDiagram />
        </section>
      )}

      {/* WHAT DO WE BUILD -------------------------------------------------- */}
      <section className="shell band band--rule">
        <SectionHead
          eyebrow="What we build"
          title="The concrete version."
          lede="Not capabilities. Things that exist in a repository when the engagement ends."
        />

        <ul className="builds">
          {depth.builds.map((b, i) => (
            <li key={b} data-reveal="rise" data-reveal-delay={String(i * 50)}>
              <span className="builds__n">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* HOW DOES IT WORK -------------------------------------------------- */}
      <section className="shell band band--rule">
        <SectionHead
          eyebrow="How it runs"
          title="Four phases, each with an artefact."
          lede="A phase that cannot name what it produces is a phase that has not been thought through. These can."
        />
        <Phases phases={depth.how} />
      </section>

      {/* WHAT DO YOU GET --------------------------------------------------- */}
      <section className="shell band band--tint">
        <SectionHead
          eyebrow="Deliverables"
          title="What actually gets handed over."
        />

        <div className="mesh mesh--2">
          {service.deliverables.map((d, i) => (
            <div
              className="mesh__cell mesh__cell--hot has-glow"
              data-tilt
              key={d}
              data-reveal="rise"
              data-reveal-delay={String(Math.min(i, 5) * 50)}
            >
              <SurfaceGlow />
              <span className="panel__index">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="panel__body" style={{ color: "var(--bone)" }}>
                {d}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Questions ---------------------------------------------------------- */}
      {faqs.length > 0 && (
        <section className="shell band band--rule">
          <SectionHead
            eyebrow="Questions"
            title="Asked often enough to answer here."
          />
          <FaqAccordion items={faqs} />

          <div className="actions">
            <Link to="/faq" className="btn btn--quiet">
              All questions
              <Arrow />
            </Link>
          </div>
        </section>
      )}

      {/* Adjacent ----------------------------------------------------------- */}
      <section className="shell band band--rule">
        <SectionHead eyebrow="Adjacent" title="Usually paired with." />

        <div className="explorer">
          {service.related.map((rel) => {
            const other = SERVICE_BY_SLUG.get(rel);
            if (!other) return null;
            return (
              <Link
                to={`/services/${other.slug}`}
                className="exrow has-glow"
                key={rel}
                data-reveal="wipe"
              >
                <SurfaceGlow size="row" />
                <span className="exrow__idx">{groupOf(other.group).index}</span>
                <span>
                  <span className="exrow__name">{other.name}</span>
                </span>
                <span>
                  <span className="exrow__note">{other.short}</span>
                </span>
                <span className="exrow__go">
                  <Arrow />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Further reading -----------------------------------------------------
          The long-form argument behind the service, where one exists.

          This is the honest call to action on a page that is otherwise asking
          for a meeting: a reader who is not ready to talk can go and check
          whether we know what we are saying. Rendered only when there is
          something to show — eight of the twenty-four services have no piece
          written for them yet, and an empty "further reading" heading is worse
          than no heading. */}
      {reading.length > 0 && (
        <section className="shell band band--tint">
          <SectionHead
            eyebrow="Further reading"
            title="The argument behind this."
            lede="Written from work rather than for search. If you disagree with it, that is worth finding out before an engagement rather than during one."
          />

          <div className="list">
            {reading.map((article) => (
              <Link
                to={`/insights/${article.slug}`}
                className="list__row has-glow"
                key={article.slug}
                data-accent={TOPIC_ACCENT[article.topic]}
                data-reveal="wipe"
              >
                <SurfaceGlow size="row" />
                <span className="meta">{article.topic}</span>
                <span>
                  <span className="list__title">{article.title}</span>
                  <span className="list__note">{article.standfirst}</span>
                </span>
                <span className="micro">{article.readingMinutes} min read</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* WHAT HAPPENS NEXT -------------------------------------------------- */}
      <FooterCta
        eyebrow="What happens next"
        title={
          <>
            Start with <em className="chroma-text">one</em> conversation.
          </>
        }
        body={depth.next}
        primary={{ to: "/contact", label: "Start a project" }}
        secondary={{ to: "/faq", label: "Read the questions first" }}
        dark={engineRoom}
      />
    </div>
  );
}
