import { useMemo, useRef } from "react";
import { Link, useParams } from "react-router-dom";

import FooterCta from "../components/FooterCta";
import ReadingProgress from "../components/ReadingProgress";
import { Arrow, Chip, Mask, Pending } from "../components/system/Primitives";
import { INSIGHT_BY_SLUG, TOPIC_ACCENT } from "../data/knowledge";
import { GROUP_ART, SERVICE_BY_SLUG, groupOf } from "../data/services";
import { insightSchema, insightSeo } from "../lib/routes";
import { useSeo } from "../lib/useSeo";
import NotFound from "./NotFound";
import { SurfaceGlow } from "../components/system/GlowingEffect";

/**
 * THE ARTICLE
 *
 * Four things distinguish this from the plain version it replaces, and each one
 * exists because of how people actually read a long technical piece.
 *
 * A progress bar measured against the body rather than the document, so it
 * reaches 100% at the end of the prose instead of somewhere inside the footer.
 *
 * Takeaways at the top rather than the bottom. This looks like giving away the
 * argument and it is meant to: a reader who only wants the conclusion gets it
 * in fifteen seconds, and a reader who wants the reasoning now knows what the
 * reasoning is for. Conclusions at the end serve the writer's sense of drama.
 *
 * A contents list built from the body's own headings, so it cannot drift from
 * the article the way a hand-maintained one does. It is sticky on desktop and
 * simply absent on mobile, where a sticky sidebar is a lecture about how long
 * the article is.
 *
 * A pull quote, set large, which is the only decorative element on the page and
 * earns its place by giving the eye somewhere to land in two thousand words of
 * even grey.
 */

/** Stable, readable anchors derived from the heading text itself. */
function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function InsightDetail() {
  const { slug } = useParams();
  const article = slug ? INSIGHT_BY_SLUG.get(slug) : undefined;
  const body = useRef<HTMLDivElement>(null);

  useSeo(
    article
      ? { ...insightSeo(article), schema: insightSchema(article) }
      : {
          title: "Article not found",
          description: "The requested article could not be found.",
        },
  );

  const sections = useMemo(
    () =>
      (article?.body ?? [])
        .map((block, i) => ({ heading: block.heading, i }))
        .filter((s): s is { heading: string; i: number } => Boolean(s.heading)),
    [article],
  );

  if (!article) return <NotFound />;

  const prerequisite = article.prerequisite
    ? INSIGHT_BY_SLUG.get(article.prerequisite)
    : undefined;

  /* Resolved rather than trusted: a renamed service slug should drop a row,
     not throw on an article page. The test suite asserts none are dead, so
     this filter is a guard against a future edit rather than an expected
     state. */
  const applied = (article.services ?? [])
    .map((slug) => SERVICE_BY_SLUG.get(slug))
    .filter((s) => s !== undefined);

  return (
    <>
      <ReadingProgress target={body} remember={article.slug} />

      <article>
        <section className="shell phead has-aurora">
          <span className="aurora" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>

          <div className="hero__label">
            <Chip>{article.topic}</Chip>
            <p className="meta">{article.readingMinutes} min read</p>
            {/* Publication dates are not invented. */}
            <Pending>Undated</Pending>
          </div>

          <Mask as="h1" className="t-xl">
            {article.title}
          </Mask>
          <p className="lede" data-reveal="rise">
            {article.standfirst}
          </p>

          {prerequisite && (
            <p className="prereq" data-reveal="rise" data-reveal-delay="120">
              <span className="prereq__k">Assumes you have read</span>
              <Link to={`/insights/${prerequisite.slug}`}>
                {prerequisite.title}
                <Arrow />
              </Link>
            </p>
          )}

          {/*
            The article opens on the plate for its own topic's stage.

            Not a picture chosen per article — there is no honest way to
            illustrate a specific argument with generated abstract artwork, and
            trying would produce seventeen images that each imply something they
            do not contain. The stage plate says something true instead: this is
            an Operations piece, or a Growth one, and it is the same picture the
            reader met on the capability map and the service pages. The topic
            colour and the picture now agree.
          */}
          <figure
            className="phero__plate"
            data-reveal="settle"
            data-reveal-delay="200"
          >
            <img
              src={GROUP_ART[TOPIC_ACCENT[article.topic]].src}
              alt={GROUP_ART[TOPIC_ACCENT[article.topic]].alt}
              width={1280}
              height={800}
              loading="eager"
              decoding="async"
            />
          </figure>
        </section>

        {/* Takeaways, deliberately before the argument ---------------------- */}
        {article.takeaways && (
          <section className="shell band band--tight">
            <div className="tkw has-glow" data-tilt data-reveal="settle">
              <SurfaceGlow />
              <p className="meta meta--signal">
                What you should leave with — {article.takeaways.length} points
              </p>
              <ul className="tkw__list">
                {article.takeaways.map((t, i) => (
                  <li key={i}>
                    <span className="tkw__n">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section className="shell band band--rule reading">
          {/* Contents. Built from the headings, so it cannot go stale. */}
          {sections.length > 2 && (
            <nav className="toc" aria-label="On this page">
              <p className="meta meta--signal">On this page</p>
              <ol>
                {sections.map((s) => (
                  <li key={s.i}>
                    <a href={`#${slugify(s.heading)}`}>{s.heading}</a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div className="reading__body" ref={body}>
            {article.body.map((block, i) => (
              <div
                key={i}
                style={{ marginTop: i === 0 ? 0 : "var(--s-8)" }}
                data-reveal="rise"
              >
                {block.heading && (
                  <h2
                    className="t-md reading__h"
                    id={slugify(block.heading)}
                    style={{ marginBottom: "var(--s-4)" }}
                  >
                    {block.heading}
                  </h2>
                )}
                <div className="prose" style={{ marginTop: 0 }}>
                  {block.paragraphs.map((p, j) => (
                    <p key={j}>{p}</p>
                  ))}
                </div>

                {/* The pull quote lands after the second block — far enough in
                    that the reader has committed, early enough to still be
                    doing work. */}
                {article.pullquote && i === 1 && (
                  <blockquote className="pull" data-reveal="rise">
                    <span className="pull__mark" aria-hidden="true" />
                    {article.pullquote}
                  </blockquote>
                )}
              </div>
            ))}
          </div>
        </section>
      </article>

      {/* Where this applies ---------------------------------------------------
          The other half of Article.services.

          An editorial page's only honest call to action is the work the piece
          came out of. Sending a reader who has just finished eight minutes on
          evaluation harnesses straight to a contact form asks them to jump two
          steps; sending them to the service that does the thing they have just
          read about is one. */}
      {applied.length > 0 && (
        <section className="shell band band--tint">
          <div className="eyebrow">
            <p className="meta meta--signal">Where this applies</p>
          </div>

          <div className="explorer">
            {applied.map((service) => (
              <Link
                to={`/services/${service.slug}`}
                className="exrow has-glow"
                key={service.slug}
                data-accent={service.accent ?? service.group}
                data-reveal="wipe"
              >
                <SurfaceGlow size="row" />
                <span className="exrow__idx">
                  {groupOf(service.group).index}
                </span>
                <span>
                  <span className="exrow__name">{service.name}</span>
                </span>
                <span>
                  <span className="exrow__note">{service.short}</span>
                </span>
                <span className="exrow__go">
                  <Arrow />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="shell band band--rule">
        <div className="eyebrow">
          <p className="meta meta--signal">Read next</p>
        </div>

        <div className="list">
          {article.related.map((rel) => {
            const other = INSIGHT_BY_SLUG.get(rel);
            if (!other) return null;
            return (
              <Link
                to={`/insights/${other.slug}`}
                className="list__row has-glow"
                key={rel}
              >
                <SurfaceGlow size="row" />
                <span className="meta">{other.topic}</span>
                <span>
                  <span className="list__title">{other.title}</span>
                  <span className="list__note">{other.standfirst}</span>
                </span>
                <span className="micro">{other.readingMinutes} min read</span>
              </Link>
            );
          })}
        </div>

        <div className="actions">
          <Link to="/insights" className="btn btn--quiet">
            All insights
            <Arrow />
          </Link>
          <Link to="/ai/anti-patterns" className="btn btn--quiet">
            Anti-patterns
            <Arrow />
          </Link>
        </div>
      </section>

      <FooterCta
        eyebrow="From reading to building"
        title={
          <>
            Have this applied to your <em className="chroma-text">system</em>.
          </>
        }
        body="Everything here comes out of work rather than reading. If this describes a problem you recognise, the conversation about your version of it is a short one."
        primary={{ to: "/contact", label: "Start a project" }}
        secondary={{
          to: "/services/ai-consulting",
          label: "Readiness assessment",
        }}
      />
    </>
  );
}
