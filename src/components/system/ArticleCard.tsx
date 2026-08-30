import { Link } from "react-router-dom";

import { INSIGHT_BY_SLUG, TOPIC_ACCENT } from "../../data/knowledge";
import type { Article } from "../../data/knowledge";
import { readState } from "../../lib/useReadingMemory";
import { SurfaceGlow } from "./GlowingEffect";
import { Arrow } from "./Primitives";

/**
 * THE ARTICLE CARD
 *
 * A project-status card, rebuilt around facts this site actually holds.
 *
 * The donated design had five slots: a date, a coloured category, a progress
 * bar, a stack of contributor avatars, and a countdown pill. Three of those
 * would have been fabrications here — we do not publish dates we have not
 * verified, we are not tracking a percentage of anything, and there are no
 * photographed contributors to stack. Filling them with stock faces and
 * invented percentages is what the layout invites and it is the one thing the
 * brief forbids.
 *
 * So each slot keeps its shape and changes what it measures:
 *
 *   category    -> the topic, painted in its capability stage's hue, so the
 *                  writing and the services share one colour map
 *   date        -> a finished marker. Nothing here is dated yet, and a badge
 *                  reading "Undated" on all ten cards is ten badges carrying
 *                  no information; the article page states it once, where a
 *                  reader wondering when something was written actually is
 *   progress    -> how far THE READER got, from localStorage. The only number
 *                  in that slot that is both true and worth knowing
 *   avatars     -> the pieces this one is linked to, one disc per related
 *                  article in that article's own topic hue
 *   countdown   -> minutes of reading left, derived from the progress above
 *
 * The result is the same card at a glance and a different card on inspection,
 * which is the correct outcome: the design was good, the data behind it was
 * decoration.
 *
 * ── THE THREE STATES ─────────────────────────────────────────────────────────
 *
 * Unread, the meter has nothing to report, so it reports the article's LENGTH
 * against the longest piece in the deck — genuinely useful when choosing what
 * to open, and drawn hatched rather than solid so it can never be mistaken for
 * progress. Once you start reading it becomes solid and means you. Finished, it
 * fills and the pill turns into an invitation to re-read.
 */
/** The only new glyph this card needs; everything else reuses Primitives. */
function Tick() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 6.4 4.7 9 10 3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ArticleCard({
  article,
  progress,
  maxMinutes,
  index = 0,
}: {
  article: Article;
  /** Furthest fraction read, from useReadingMemory. Undefined if never opened. */
  progress?: number;
  /** Longest article in the deck, for the unread length meter. */
  maxMinutes: number;
  index?: number;
}) {
  const state = readState(progress);
  const read = progress ?? 0;

  // Unread: the bar is a comparison against the longest piece. Reading: the bar
  // is the reader. `maxMinutes` is guarded because a deck of one would divide
  // by its own length and a deck of none would divide by zero.
  const fill =
    state === "new"
      ? article.readingMinutes / Math.max(1, maxMinutes)
      : state === "finished"
        ? 1
        : read;

  const left = Math.max(1, Math.round(article.readingMinutes * (1 - read)));

  const related = article.related
    .map((slug) => INSIGHT_BY_SLUG.get(slug))
    .filter((a): a is Article => Boolean(a));

  const discs = related.slice(0, 3);
  const overflow = related.length - discs.length;

  return (
    <Link
      to={`/insights/${article.slug}`}
      className="acard has-glow"
      data-tilt
      data-accent={TOPIC_ACCENT[article.topic]}
      data-state={state}
      data-reveal="rise"
      data-reveal-delay={String((index % 3) * 70)}
    >
      <SurfaceGlow />

      <span className="acard__head">
        <span className="acard__topic">{article.topic}</span>
        {state === "finished" && (
          <span className="acard__done">
            <Tick />
            Read
          </span>
        )}
      </span>

      <span className="acard__title">{article.title}</span>
      <span className="acard__note">{article.standfirst}</span>

      <span className="acard__meter">
        <span className="acard__meter-k">
          {state === "new" ? "Length" : "You read"}
        </span>
        <span className="acard__track">
          {/* Width, not scaleX. The unread state fills this element with a
              45-degree hatch, and scaling it horizontally shears the hatch
              flatter the shorter the bar gets — so the pattern silently
              encoded the value twice, once correctly and once as a distortion.
              A 4px bar that changes value about once per page load is not
              worth defending from layout. */}
          <span
            className="acard__fill"
            style={{ width: `${(fill * 100).toFixed(2)}%` }}
          />
        </span>
        <span className="acard__meter-v">
          {state === "new"
            ? `${article.readingMinutes} min`
            : state === "finished"
              ? "All of it"
              : `${Math.round(read * 100)}%`}
        </span>
      </span>

      <span className="acard__foot">
        {related.length > 0 && (
          <span className="acard__links">
            {/* The discs are a count, drawn the way the avatar stack was drawn.
                They are not identifiable things, so they are hidden from
                assistive technology and the text beside them carries the
                meaning instead. */}
            <span className="acard__discs" aria-hidden="true">
              {discs.map((r) => (
                <span
                  key={r.slug}
                  className="acard__disc"
                  data-accent={TOPIC_ACCENT[r.topic]}
                />
              ))}
              {overflow > 0 && (
                <span className="acard__disc acard__disc--more">
                  +{overflow}
                </span>
              )}
            </span>
            <span className="acard__links-k">
              {related.length} linked{" "}
              {related.length === 1 ? "piece" : "pieces"}
            </span>
          </span>
        )}

        <span className="acard__pill">
          {state === "new" && (
            <>
              Read <Arrow />
            </>
          )}
          {state === "started" && `${left} min left`}
          {state === "finished" && (
            <>
              Read again <Arrow />
            </>
          )}
        </span>
      </span>
    </Link>
  );
}
