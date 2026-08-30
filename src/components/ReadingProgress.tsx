import { useEffect, useRef } from "react";

import { recordReading } from "../lib/useReadingMemory";

/**
 * READING PROGRESS
 *
 * A hairline across the top of the viewport showing how far through the article
 * body the reader is — not how far through the document, which is the version
 * almost every site ships and which is subtly wrong: it counts the footer, the
 * related-reading block and the closing CTA as things you are "reading", so the
 * bar reaches 70% at the actual end of the prose.
 *
 * Measured against the element passed in. Progress reaches 100% when the last
 * line of the body leaves the bottom of the viewport, which is the moment a
 * reader would say they had finished.
 *
 * Written as a CSS custom property on a ref rather than React state. A bar that
 * re-rendered a component on every scroll frame would be the single most
 * expensive thing on the page, and it is a decoration.
 */
export default function ReadingProgress({
  target,
  remember,
}: {
  target: React.RefObject<HTMLElement | null>;
  /**
   * Article slug to persist the furthest-read position against, so the
   * insights index can show this reader where they left off.
   *
   * It is handled here rather than in a hook of its own because this component
   * already owns the one correct measurement — progress through the BODY, not
   * the document. A separate recorder would need a second scroll listener and
   * a duplicate copy of that geometry, and the two would drift the first time
   * either was edited. `recordReading` throttles itself, so the cost inside
   * this frame loop is a comparison.
   */
  remember?: string;
}) {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = target.current;
    const node = bar.current;
    if (!el || !node) return;

    let queued = false;

    const read = () => {
      queued = false;

      const rect = el.getBoundingClientRect();
      const start = rect.top + window.scrollY;
      // The body is "read" once its final line clears the viewport bottom.
      const distance = rect.height - window.innerHeight;

      const progress =
        distance <= 0
          ? // An article shorter than the viewport is fully read on arrival;
            // showing a bar that can never move is worse than showing none.
            1
          : Math.min(1, Math.max(0, (window.scrollY - start) / distance));

      node.style.setProperty("--read", progress.toFixed(4));
      node.setAttribute("aria-valuenow", String(Math.round(progress * 100)));

      if (remember) recordReading(remember, progress);
    };

    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [target, remember]);

  return (
    <div
      ref={bar}
      className="readbar"
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    >
      <span className="readbar__fill" />
    </div>
  );
}
