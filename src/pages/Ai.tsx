import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import FooterCta from "../components/FooterCta";
import FigureBand from "../components/system/FigureBand";
import PageHero from "../components/system/PageHero";
import { Arrow, SectionHead } from "../components/system/Primitives";
import { GLOSSARY, GUIDES, USE_CASES, termId } from "../data/knowledge";
import { useSeo } from "../lib/useSeo";
import { STATIC_SEO } from "../lib/routes";
import { SurfaceGlow } from "../components/system/GlowingEffect";

/** The four routes in this file differ only by their entry in the route table. */
const useSeoRoute = (path: keyof typeof STATIC_SEO) => useSeo(STATIC_SEO[path]);

/**
 * THE AI KNOWLEDGE CENTRE
 *
 * Four routes sharing this file because they share a shape: /ai, /ai/guides,
 * /ai/use-cases and /ai/glossary. Structurally this is the long-term search
 * asset — see the honest limitation note in lib/useSeo.ts about what has to
 * change before it can actually earn traffic.
 */

function KnowledgeList({
  items,
  base,
}: {
  items: typeof GUIDES;
  base: string;
}) {
  return (
    <div className="mesh mesh--2">
      {items.map((item, i) => (
        <div
          className="mesh__cell mesh__cell--hot has-glow"
          data-tilt
          key={item.slug}
          data-reveal="rise"
          data-reveal-delay={String(i * 50)}
          id={`${base}-${item.slug}`}
        >
          <SurfaceGlow />
          <span className="panel__index">
            {item.kind} · {String(i + 1).padStart(2, "0")}
          </span>
          <span className="cell__title panel__title">{item.title}</span>
          <span className="panel__body">{item.summary}</span>

          <ul className="dpane__list" style={{ marginTop: "var(--s-4)" }}>
            {item.sections.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function AiHub() {
  useSeoRoute("/ai");

  return (
    <>
      <PageHero
        eyebrow="AI Knowledge Centre"
        chips={[{ label: "Knowledge base", live: true }]}
        title={
          <>
            The reference we wish had <em className="chroma-text">existed</em>.
          </>
        }
        lede="Written for engineers and the people who have to approve their budgets. No vendor positioning, no capability claims — the architecture, the failure modes and the decisions that actually determine whether a system survives."
        art="constellation"
        aside={[
          { k: "Guides", v: String(GUIDES.length) },
          { k: "Use cases", v: String(USE_CASES.length) },
          { k: "Glossary terms", v: String(GLOSSARY.length) },
        ]}
        actions={[
          { to: "/ai/anti-patterns", label: "Anti-patterns", chromatic: true },
          { to: "/ai/guides", label: "Guides" },
          { to: "/ai/use-cases", label: "Use cases" },
          { to: "/ai/glossary", label: "Glossary" },
        ]}
        image={{
          src: "/groups/intelligence.webp",
          alt: "A still blue reflecting pool with a single shaft of light across it.",
        }}
      />

      <section className="shell band band--rule">
        <SectionHead eyebrow="Guides" title="How the pieces fit together." />
        <KnowledgeList items={GUIDES.slice(0, 4)} base="guide" />
        <div className="actions">
          <Link to="/ai/guides" className="btn btn--quiet">
            All {GUIDES.length} guides
            <Arrow />
          </Link>
        </div>
      </section>

      <section className="shell band band--tint">
        <SectionHead
          eyebrow="Use cases"
          title="What people actually build."
          lede="Each of these is a shape of system we have designed, with the parts that usually go wrong called out."
        />
        <KnowledgeList items={USE_CASES.slice(0, 4)} base="uc" />
        <div className="actions">
          <Link to="/ai/use-cases" className="btn btn--quiet">
            All {USE_CASES.length} use cases
            <Arrow />
          </Link>
        </div>
      </section>

      <section className="shell band band--rule">
        <SectionHead
          eyebrow="Glossary"
          title={`${GLOSSARY.length} terms, defined without marketing.`}
        />
        <div className="list">
          {GLOSSARY.slice(0, 6).map((entry) => (
            <div className="list__row" key={entry.term}>
              <span className="meta meta--bone">{entry.term}</span>
              <span>
                <span className="list__note" style={{ marginTop: 0 }}>
                  {entry.definition}
                </span>
              </span>
              <span />
            </div>
          ))}
        </div>
        <div className="actions">
          <Link to="/ai/glossary" className="btn btn--quiet">
            Full glossary
            <Arrow />
          </Link>
        </div>
      </section>

      <FigureBand
        src="/groups/growth.webp"
        alt="Green concentric rings widening outward, each brighter than the last."
        eyebrow="The knowledge centre"
        caption="Everything here is what we would tell you in the first meeting anyway."
        accent="growth"
      />

      <FooterCta
        eyebrow="Applied"
        title={
          <>
            Run this against your own <em className="chroma-text">systems</em>.
          </>
        }
        body="Everything in the knowledge centre is written from work rather than reading. The assessment is where it gets pointed at your architecture instead of the general case."
        primary={{
          to: "/services/ai-consulting",
          label: "Readiness assessment",
        }}
        secondary={{
          to: "/technology/ai-architecture",
          label: "The reference architecture",
        }}
      />
    </>
  );
}

export function AiGuides() {
  useSeoRoute("/ai/guides");

  return (
    <>
      <section className="shell phead">
        <SectionHead
          eyebrow="AI Knowledge / Guides"
          size="xxl"
          title="How the pieces fit together."
          lede="Architecture-level guides for the decisions that are expensive to reverse."
        />
      </section>

      <section className="shell band">
        <KnowledgeList items={GUIDES} base="guide" />

        <div className="actions">
          <Link
            to="/services/ai-consulting"
            className="btn chroma btn--chromatic"
          >
            Have us run this on your systems
            <Arrow />
          </Link>
        </div>
      </section>
    </>
  );
}

export function AiUseCases() {
  useSeoRoute("/ai/use-cases");

  return (
    <>
      <section className="shell phead">
        <SectionHead
          eyebrow="AI Knowledge / Use cases"
          size="xxl"
          title="What people actually build."
          lede="Eight shapes of system, with the part that usually goes wrong named in each."
        />
      </section>

      <section className="shell band">
        <KnowledgeList items={USE_CASES} base="uc" />

        <div className="actions">
          <Link to="/contact" className="btn chroma btn--chromatic">
            Discuss one of these
            <Arrow />
          </Link>
        </div>
      </section>
    </>
  );
}

export function AiGlossary() {
  const [query, setQuery] = useState("");

  useSeoRoute("/ai/glossary");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY;
    return GLOSSARY.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        g.definition.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <>
      <section className="shell phead">
        <SectionHead
          eyebrow="AI Knowledge / Glossary"
          size="xxl"
          title="Terms, defined without marketing."
          lede="If a definition here reads as a sales point rather than an explanation, it is wrong and should be rewritten."
        />

        <input
          className="field__input"
          style={{ maxWidth: "22rem", marginTop: "var(--s-6)" }}
          placeholder="Filter terms"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Filter glossary terms"
        />
      </section>

      <section className="shell band">
        {filtered.length === 0 ? (
          <p className="palette__empty">No term matches “{query}”.</p>
        ) : (
          <dl className="list">
            {filtered.map((entry) => (
              <div
                className="list__row"
                key={entry.term}
                id={termId(entry.term)}
              >
                <dt className="meta meta--bone">{entry.term}</dt>
                <dd>
                  <span className="list__note" style={{ marginTop: 0 }}>
                    {entry.definition}
                  </span>
                </dd>
                <span />
              </div>
            ))}
          </dl>
        )}
      </section>
    </>
  );
}
