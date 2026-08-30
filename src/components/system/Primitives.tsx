import type { ReactNode } from "react";

/* ---------------------------------------------------------------------------
   Shared primitives. Every page is assembled from these, which is what keeps
   200 screens looking like one system.
   --------------------------------------------------------------------------- */

/** Section eyebrow with a rule that runs to the edge of the column. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="eyebrow">
      <p className="meta meta--signal">{children}</p>
    </div>
  );
}

/** Technical metadata chip. `live` adds the slow pulse. */
export function Chip({
  children,
  live = false,
}: {
  children: ReactNode;
  live?: boolean;
}) {
  return (
    <span className="chip">
      <span className={`chip__dot${live ? " chip__dot--live" : ""}`} />
      {children}
    </span>
  );
}

/**
 * Marks content that is structurally real but factually unverified.
 *
 * This exists because the brief forbids inventing clients, metrics, results and
 * partnerships. Rather than omitting those sections — which would leave the
 * architecture looking thinner than it is — the structure is built and the
 * missing fact is labelled. Search for `<Pending` to find everything awaiting
 * real input before launch.
 */
/**
 * Marks a fact the site does not yet have and will not invent.
 *
 * The mechanism was always right — never publish a figure that has not been
 * verified — but the label was developer shorthand. Seven of nineteen routes
 * were rendering the literal word "TODO" to visitors: on the work archive, on
 * every article, on the about page. The intent read as an unfinished website
 * rather than as an editorial position, which is the opposite of what it was
 * for.
 *
 * `children` is optional now and defaults to "Not published", which is a real
 * statement a reader can act on. Callers that need a different phrasing — "Not
 * disclosed" for a client name — pass their own.
 */
export function Pending({ children }: { children?: ReactNode }) {
  return (
    <span className="todo" title="Not published until it can be verified">
      {children ?? "Not published"}
    </span>
  );
}

/**
 * Masked type reveal.
 *
 * The wrapper is what gets observed and the inner span is what moves. This is
 * not stylistic: IntersectionObserver accounts for clip-path, so an element
 * that clips itself to zero height can never report as intersecting and its
 * own reveal never fires. See the note in base.css.
 */
export function Mask({
  as: Tag = "h2",
  className,
  delay,
  id,
  children,
}: {
  as?: "h1" | "h2" | "h3" | "p" | "div";
  className?: string;
  delay?: number;
  id?: string;
  children: ReactNode;
}) {
  return (
    <Tag
      className={className}
      id={id}
      data-reveal="mask"
      data-reveal-delay={delay ? String(delay) : undefined}
    >
      <span className="mask__i">{children}</span>
    </Tag>
  );
}

/** Standard section opener: eyebrow, title, optional lede. */
export function SectionHead({
  eyebrow,
  title,
  lede,
  size = "xl",
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  size?: "xl" | "xxl" | "lg";
}) {
  return (
    <>
      <div data-reveal="rise">
        <Eyebrow>{eyebrow}</Eyebrow>
      </div>
      <Mask className={`t-${size}`}>{title}</Mask>
      {lede && (
        <p className="lede" data-reveal="rise" data-reveal-delay="120">
          {lede}
        </p>
      )}
    </>
  );
}

export function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <span className="metric__v">{value}</span>
      <span className="metric__k">{label}</span>
    </div>
  );
}

/**
 * Generated plate artwork for project cards.
 *
 * Deliberately procedural. A stock photograph on a case study for work that
 * cannot be shown is a small lie, and the brief rules out fabricated proof.
 * A deterministic field derived from the project seed is honest: it is
 * obviously a generated mark, it is unique per project, and it costs no
 * network request.
 */
export function Plate({
  seed,
  /**
   * How much of the grid is filled, 0–1.
   *
   * Defaults to the value every existing plate was drawn with, so the archive
   * is untouched. The system wall passes a lower one: twenty-four plates at
   * full density put about eleven hundred rects on the page, which a trace
   * flags as an excessive DOM before anything has moved. At wall scale the
   * field reads the same either way.
   */
  density = 0.55,
}: {
  seed: number;
  density?: number;
}) {
  /*
   * A tiny deterministic PRNG so the same project always draws the same field.
   *
   * The state is threaded through the loop rather than held in a mutable
   * closure. The output is byte-identical; what changes is that nothing is
   * reassigned after render completes, which is both a React 19 rule and a
   * real hazard if this component is ever memoised or replayed.
   */
  const step = (state: number) => (state * 9301 + 49297) % 233280;
  let cursor = seed * 9301 + 49297;

  const cols = 14;
  const rows = 9;
  const cells: { x: number; y: number; o: number; lit: boolean }[] = [];

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      cursor = step(cursor);
      const r = cursor / 233280;
      // Density falls off toward the bottom-right, giving every plate a
      // diagonal weighting rather than an even scatter.
      const bias = 1 - (x / cols) * 0.45 - (y / rows) * 0.35;
      if (r < bias * density) {
        cells.push({ x, y, o: 0.15 + r * 0.5, lit: r < bias * 0.06 });
      }
    }
  }

  return (
    <svg viewBox={`0 0 ${cols * 10} ${rows * 10}`} aria-hidden="true">
      {cells.map((c, i) => (
        <rect
          key={i}
          x={c.x * 10 + 2}
          y={c.y * 10 + 2}
          width={6}
          height={6}
          rx={1}
          fill={c.lit ? "var(--signal)" : "var(--edge-lit)"}
          opacity={c.lit ? 0.9 : c.o}
        />
      ))}
    </svg>
  );
}

/** Right-pointing arrow used across buttons and links. */
export function Arrow() {
  return (
    <svg
      className="btn__arrow"
      width="14"
      height="10"
      viewBox="0 0 14 10"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M9 1l4 4-4 4M13 5H1"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="square"
      />
    </svg>
  );
}
