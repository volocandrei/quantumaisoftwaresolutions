import { useEffect, useRef } from "react";

import { PROJECTS, SYSTEM_ART } from "../../data/work";

/**
 * THE SYSTEM WALL
 *
 * Every system in the archive at once, on a wall receding into depth. It
 * unfurls to full bleed, then rotates toward the reader as you scroll, its
 * columns drifting past each other.
 *
 * Ported from a Next.js + Tailwind + framer-motion gallery. Four things about
 * that original could not come across.
 *
 * ── IT CONTAINED ITS OWN SCROLLBAR ───────────────────────────────────────────
 *
 * The original wraps everything in `h-screen overflow-y-auto` and puts a 600vh
 * section inside it, then tells the animation to watch that inner container.
 * Dropped into a page, it is a second scrollable viewport inside the first:
 * you scroll the page, reach the gallery, and your wheel now drives something
 * else — six screens of it — before the page moves again. Nested scroll
 * regions are also where keyboard and screen-reader navigation quietly break,
 * because focus and scroll no longer live in the same box.
 *
 * Here there is no inner scroller. The section is tall, the stage inside it is
 * `position: sticky`, and progress is read from the page's own scroll. Six
 * screens is also cut to three: the original spends the last three on a matrix
 * that has almost finished moving.
 *
 * ── THE CARDS ARE THE ARCHIVE, NOT STOCK PHOTOGRAPHS ─────────────────────────
 *
 * The original loads fourteen Unsplash portraits. This site's CSP is
 * `img-src 'self' data:` — every one of them is blocked in production, and
 * widening the policy to admit decorative stock would be a security downgrade
 * bought with nothing.
 *
 * The cards are the six systems in the archive, drawn with the same generative
 * plate their entries carry. So the wall is the thing the page is about rather
 * than atmosphere over it, it needs no new bytes, and it stays sharp at every
 * depth because a plate is SVG.
 *
 * ── IT IS DECORATIVE, AND SAYS SO ────────────────────────────────────────────
 *
 * Each system appears three times so the columns have something to drift past.
 * The original makes every copy clickable, which on this page would put
 * eighteen duplicate links in the tab order ahead of the six real ones
 * immediately below.
 *
 * So the wall is `aria-hidden` and holds no links. The readable archive is the
 * next thing on the page, which is where a keyboard lands and what a screen
 * reader announces. Nothing here is available only through the animation.
 *
 * ── THE RESTING STATE IS THE FINISHED STATE ──────────────────────────────────
 *
 * CSS leaves both progress values at 1 — unfurled, matrix settled. Reduced
 * motion and a failed script land on the composed wall rather than a blank
 * screen, and the frame drops its runway instead of reserving three empty
 * screens for an animation that will not run.
 */

/**
 * Four columns, each holding every system in a different rotation, so a column
 * never shows the same plate twice in a row and no two columns line up.
 *
 * Four rather than three because of the yaw. The matrix is rotated about its
 * own centre, so three columns of content inside a wider box swing away and
 * leave a third of the frame empty on the left. Four fills it.
 */
const COLUMN_OFFSETS = [0, 2, 4, 1];
const COLUMNS = COLUMN_OFFSETS.map((offset) => ({
  offset,
  // A rotation, so every column holds each system exactly once — which is also
  // what makes the slug a valid key inside it.
  items: PROJECTS.map((_, i) => PROJECTS[(i + offset) % PROJECTS.length]),
}));

function smoothstep(t: number) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export default function SystemWall() {
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frameEl = frame.current;
    if (!frameEl) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      frameEl.dataset.static = "";
      return;
    }

    /*
     * The two values are written onto the elements that actually read them,
     * not onto the frame. See the @property note in systems.css: they are
     * declared `inherits: false`, so setting one here touches six elements
     * rather than invalidating the seven hundred beneath the frame — though
     * measurement showed that was not what made this page's style
     * recalculation expensive. The note records what was actually found.
     */
    const banner = frameEl.querySelector<HTMLElement>(".wall__banner");
    const depthTargets = [
      ...frameEl.querySelectorAll<HTMLElement>(".wall__matrix, .wall__col"),
    ];

    /*
     * Geometry is measured, not read every frame.
     *
     * getBoundingClientRect and offsetHeight are layout reads, and the previous
     * frame has just invalidated style by writing a custom property — so asking
     * for them forces a synchronous reflow on every scroll event. A trace
     * flagged exactly that across the whole scroll. Both values only change on
     * resize or reflow, so they are cached and refreshed when that happens;
     * window.scrollY needs no layout at all.
     */
    let top = 0;
    let travel = 1;

    const measure = () => {
      const rect = frameEl.getBoundingClientRect();
      top = rect.top + window.scrollY;
      travel = Math.max(1, frameEl.offsetHeight - window.innerHeight);
    };

    let queued = false;

    const paint = () => {
      queued = false;

      const p = Math.max(0, Math.min(1, (window.scrollY - top) / travel));

      // Two phases, as in the original: the banner unfurls first, and only then
      // does the matrix start rotating toward the reader.
      if (banner) {
        banner.style.setProperty("--unfurl", smoothstep(p / 0.18).toFixed(4));
      }
      const depth = smoothstep((p - 0.18) / 0.72).toFixed(4);
      for (const el of depthTargets) el.style.setProperty("--depth", depth);
    };

    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(paint);
    };

    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    /* Lazy content above this section changes where it starts. Without this the
       cached offset would be right on first paint and wrong ever after. */
    const observer = new ResizeObserver(onResize);
    observer.observe(document.body);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div className="wall" ref={frame} aria-hidden="true">
      <div className="wall__stage">
        <div className="wall__banner">
          <div className="wall__space">
            <div className="wall__matrix">
              {COLUMNS.map((column) => (
                <div className="wall__col" key={column.offset}>
                  {column.items.map((project) => (
                    <span
                      className="wall__card"
                      key={project.slug}
                      data-accent={project.accent}
                    >
                      <img
                        className="wall__art"
                        src={SYSTEM_ART[project.system].src}
                        alt=""
                        width={1280}
                        height={800}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="wall__code">{project.system}</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <span className="wall__vignette" />
        </div>
      </div>
    </div>
  );
}
