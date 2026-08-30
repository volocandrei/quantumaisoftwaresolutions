import { useMemo, useState } from "react";

import FooterCta from "../components/FooterCta";
import FaqAccordion from "../components/system/FaqAccordion";
import PageHero from "../components/system/PageHero";
import { SectionHead } from "../components/system/Primitives";
import { FAQS, FAQ_CATEGORIES, FAQS_BY_CATEGORY } from "../data/faq";
import type { FaqCategory } from "../data/faq";
import { STATIC_SEO } from "../lib/routes";
import { useSeo } from "../lib/useSeo";

/**
 * QUESTIONS
 *
 * A filter rather than a search box. Twenty-odd questions is too few to justify
 * a search field — the filter is faster, shows the shape of the whole set, and
 * cannot return zero results by typo.
 *
 * The "all" state renders grouped by category rather than as one flat list, so
 * the page still has structure when nothing is selected. That is the common
 * case, and a page whose default state is its worst state is a page designed
 * for the wrong reader.
 */
export default function Faq() {
  const [filter, setFilter] = useState<FaqCategory | "all">("all");

  useSeo(STATIC_SEO["/faq"]);

  const groups = useMemo(
    () =>
      FAQ_CATEGORIES.filter((c) => filter === "all" || c.id === filter).map(
        (c) => ({ ...c, items: FAQS_BY_CATEGORY(c.id) }),
      ),
    [filter],
  );

  return (
    <>
      <PageHero
        eyebrow="Questions"
        chips={[{ label: `${FAQS.length} answers` }]}
        title={
          <>
            The questions worth <em className="chroma-text">asking us</em>.
          </>
        }
        lede="Including the ones that talk people out of a project. If an answer here reads as a sales point rather than an explanation, it is wrong and should be rewritten."
        art="branch"
        actions={[
          { to: "/contact", label: "Ask something else", chromatic: true },
          { to: "/ai/glossary", label: "Glossary" },
        ]}
        image={{
          src: "/groups/experience.webp",
          alt: "A curved orange surface in raking light with one worn handhold.",
        }}
      />

      <section className="shell band band--rule">
        <div className="ftabs" role="tablist" aria-label="Filter questions">
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            className="ftab"
            data-active={filter === "all"}
            onClick={() => setFilter("all")}
          >
            Everything
          </button>
          {FAQ_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={filter === c.id}
              className="ftab"
              data-active={filter === c.id}
              onClick={() => setFilter(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>

        {groups.map((group, i) => (
          <div
            key={group.id}
            style={{ marginTop: i === 0 ? "var(--s-8)" : "var(--s-10)" }}
          >
            <SectionHead
              eyebrow={`${String(i + 1).padStart(2, "0")} — ${group.items.length} questions`}
              size="lg"
              title={group.name}
              lede={group.blurb}
            />
            <FaqAccordion items={group.items} allowMultiple />
          </div>
        ))}
      </section>

      <FooterCta
        title={
          <>
            Still the wrong <em className="chroma-text">question</em>?
          </>
        }
        body="The most useful first conversation is usually about a process rather than a technology. Tell us what happens today and who does it."
        primary={{ to: "/contact", label: "Start a project" }}
        secondary={{
          to: "/services/ai-consulting",
          label: "Readiness assessment",
        }}
        note="We answer directly, and we will say if we think the answer is no."
      />
    </>
  );
}
