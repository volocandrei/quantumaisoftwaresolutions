import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import FooterCta from "../components/FooterCta";
import FigureBand from "../components/system/FigureBand";
import PageHero from "../components/system/PageHero";
import { Arrow } from "../components/system/Primitives";
import { INSIGHTS, TOPICS } from "../data/knowledge";
import { useSeo } from "../lib/useSeo";
import { STATIC_SEO } from "../lib/routes";
import { SurfaceGlow } from "../components/system/GlowingEffect";
import ArticleCard from "../components/system/ArticleCard";
import {
  forgetReading,
  readState,
  useReadingMemory,
} from "../lib/useReadingMemory";

/**
 * THE INSIGHTS INDEX
 *
 * The list of nine essays used to be nine identical rows. Rows are the right
 * answer when the only decision is "which title do I want", and the wrong one
 * here, because choosing an essay involves two more questions a row cannot
 * answer: how long is it, and did I already read it.
 *
 * The deck answers both, from data that is actually true — the article's own
 * length, and this browser's own furthest scroll position. See
 * lib/useReadingMemory.ts for why the progress bar measures the reader rather
 * than inventing a number about us.
 */
export default function Insights() {
  const [topic, setTopic] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  // Reading history lives in this browser and nowhere else.
  const memory = useReadingMemory();
  const remembered = Object.keys(memory).length;

  // The unread meter is a comparison, so it needs the longest piece in the set
  // rather than an arbitrary ceiling.
  const maxMinutes = useMemo(
    () => INSIGHTS.reduce((m, a) => Math.max(m, a.readingMinutes), 1),
    [],
  );

  useSeo(STATIC_SEO["/insights"]);

  const [featured, ...rest] = INSIGHTS;
  const featuredState = readState(memory[featured.slug]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rest.filter((a) => {
      if (topic && a.topic !== topic) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.standfirst.toLowerCase().includes(q)
      );
    });
  }, [rest, topic, query]);

  return (
    <>
      {/* Editorial pages carry no diagram. The writing is the artefact, and
          a chart beside a headline about writing would be arguing against
          itself. */}
      <PageHero
        eyebrow="Insights"
        chips={[{ label: `${INSIGHTS.length} pieces` }]}
        size="mega"
        title={
          <>
            What we learned <em className="chroma-text">building</em> these.
          </>
        }
        lede="Notes from the parts of AI engineering that do not appear in vendor documentation: retrieval architecture, evaluation, agent permissions, and the cost of an unmeasured system."
        actions={[
          { to: "/ai", label: "AI Knowledge Centre", chromatic: true },
          { to: "/faq", label: "Questions" },
        ]}
        image={{
          src: "/capabilities/05-wide.webp",
          alt: "A closed loop of luminous cyan liquid metal circulating through a machined channel.",
        }}
      />

      {/* Featured ----------------------------------------------------------- */}
      <section className="shell band band--tight">
        <Link
          to={`/insights/${featured.slug}`}
          className="panel panel--lift has-glow"
          style={{ display: "block" }}
          data-reveal="settle"
        >
          <SurfaceGlow />
          <div
            style={{
              display: "flex",
              gap: "var(--s-4)",
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <p className="meta meta--signal">Featured</p>
            <p className="meta">{featured.topic}</p>
            <p className="meta">{featured.readingMinutes} min read</p>
            {/* The deck below reports where this reader got to on every other
                piece; the featured card would be the one place that forgot. */}
            {featuredState !== "new" && (
              <p className="meta meta--signal">
                {featuredState === "finished"
                  ? "You have read this"
                  : `You are ${Math.round((memory[featured.slug] ?? 0) * 100)}% through`}
              </p>
            )}
          </div>
          <h2 className="t-lg" style={{ marginTop: "var(--s-5)" }}>
            {featured.title}
          </h2>
          <p className="lede">{featured.standfirst}</p>
          <span className="tlink" style={{ marginTop: "var(--s-5)" }}>
            <span>Read</span>
            <span>
              <Arrow />
            </span>
          </span>
        </Link>
      </section>

      {/* Filter + list ------------------------------------------------------ */}
      <section className="shell band band--rule">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "var(--s-4)",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "var(--s-2)",
              justifyContent: "center",
            }}
          >
            <button
              type="button"
              className="opt"
              aria-pressed={topic === null}
              onClick={() => setTopic(null)}
              style={{ padding: "0.5rem 0.9rem" }}
            >
              <span className="opt__name">All</span>
            </button>
            {TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                className="opt"
                aria-pressed={topic === t}
                onClick={() => setTopic(topic === t ? null : t)}
                style={{ padding: "0.5rem 0.9rem" }}
              >
                <span className="opt__name">{t}</span>
              </button>
            ))}
          </div>

          <input
            className="field__input"
            style={{ maxWidth: "16rem" }}
            placeholder="Search insights"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search insights"
          />
        </div>

        {filtered.length === 0 ? (
          <p className="palette__empty">
            Nothing matches that filter yet. Clear it, or try the{" "}
            <Link to="/ai" className="tlink">
              <span>AI Knowledge Centre</span>
            </Link>
            .
          </p>
        ) : (
          <div className="mesh mesh--3" style={{ marginTop: "var(--s-8)" }}>
            {filtered.map((a, i) => (
              <ArticleCard
                key={a.slug}
                article={a}
                progress={memory[a.slug]}
                maxMinutes={maxMinutes}
                index={i}
              />
            ))}
          </div>
        )}

        {/*
          Storing anything about how a person reads carries an obligation to let
          them delete it, and to say plainly where it is. One sentence and one
          button is the whole of it — there is no account, no sync and nothing
          sent anywhere, so there is nothing else to offer.

          Rendered only when there is something to forget, so a first-time
          visitor is not told about a store that is empty.
        */}
        {remembered > 0 && (
          <p className="readnote">
            <span>
              This browser remembers how far you got through {remembered}{" "}
              {remembered === 1 ? "piece" : "pieces"}. It is stored here and
              sent nowhere.
            </span>
            <button
              type="button"
              className="readnote__clear"
              onClick={forgetReading}
            >
              Forget it
            </button>
          </p>
        )}
      </section>

      <FigureBand
        src="/systems/sys-01.webp"
        alt="Stacked translucent blue sheets, with one sheet drawn clear of the stack."
        eyebrow="Why we publish"
        caption="Written from work rather than for search — which is why some of it argues against us."
        accent="intelligence"
      />

      <FooterCta
        eyebrow="Beyond the writing"
        title={
          <>
            Have this applied to your <em className="chroma-text">system</em>.
          </>
        }
        body="Everything here comes out of work we have actually done. If a piece describes a problem you recognise, the conversation about your version of it is a short one."
        primary={{ to: "/contact", label: "Start a project" }}
        secondary={{ to: "/ai/guides", label: "The longer guides" }}
      />
    </>
  );
}
