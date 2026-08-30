import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

/**
 * SCROLL EXPAND
 *
 * A chapter opener. A small plate sits in the middle of the screen; as you
 * scroll it opens to full bleed, the field behind it fades away, the title
 * parts to either side, and the section underneath is uncovered.
 *
 * Ported from a Next.js + Tailwind + framer-motion component. Four things about
 * that original could not come across, and each one is a fact about this
 * codebase rather than a preference.
 *
 * ── IT HIJACKED THE SCROLL. THIS DOES NOT ────────────────────────────────────
 *
 * The original binds `wheel` and `touchmove` with `preventDefault()`, forces
 * `window.scrollTo(0, 0)` on every scroll event, and advances its own progress
 * counter instead. The page cannot move until the animation has been fed
 * enough wheel delta.
 *
 * That is a trap, and worse for some people than others. It handles no keys at
 * all — so Page Down, Space, Home, End and the arrow keys do nothing, and a
 * visitor navigating by keyboard cannot get past the section at all. A screen
 * reader's own scroll is discarded the same way. It is a WCAG 2.1.1 failure on
 * a site that currently passes.
 *
 * Here the section is simply tall, and the stage inside it is `position:
 * sticky`. Progress is READ from where the page already is rather than being
 * spent to move it. Every input works because none of them are touched: wheel,
 * trackpad, keyboard, scrollbar, find-in-page, and a browser restoring your
 * position on reload.
 *
 * ── THE PLATE IS CLIPPED OPEN, NOT SCALED UP ─────────────────────────────────
 *
 * The original animates width and height in pixels from 300x400 upward, which
 * is a layout pass on every frame, and resamples the image the whole way.
 *
 * This holds the image at full-bleed size and reveals more of it with
 * `clip-path: inset(... round ...)`, which composites and keeps the rounded
 * corners exact at every step. The image is never drawn at a size it was not
 * rasterised for — the failure that made the capability tiles blurry before
 * they were rebuilt the same way. A slight counter-scale rides along so the
 * composition still opens up rather than merely being uncovered.
 *
 * ── THE RESTING STATE IS THE FINISHED STATE ──────────────────────────────────
 *
 * CSS leaves `--p` at 1: plate open, title settled, content readable. The
 * driver's job is to take that away at the top of the range and give it back.
 * So reduced motion, or a failed script, or a browser with no JavaScript, all
 * land on the finished composition rather than a blank screen waiting for an
 * event that will never arrive — and the frame drops its extra height so the
 * section does not reserve empty screens for an animation that will not run.
 *
 * ── NO REMOTE MEDIA ──────────────────────────────────────────────────────────
 *
 * The original loads from Unsplash and an uploadthing bucket. This site's CSP
 * is `img-src 'self' data:`; every one of those URLs is blocked in production.
 * Not a styling problem — they do not load. Widening the policy to admit
 * decorative stock would be a security downgrade bought with nothing.
 */

export interface ScrollExpandProps {
  eyebrow?: string;
  /** Split on the first space; the two halves part in opposite directions. */
  title: string;
  lede?: string;
  /** Shown under the closed plate, as the invitation to keep scrolling. */
  hint?: string;
  /**
   * One source, and deliberately no srcset.
   *
   * The narrow files beside these are 640x640 SQUARE crops made for the
   * capability tiles, not smaller copies of the wide image. srcset candidates
   * have to be the same picture at different widths — feeding it a different
   * crop lets the browser silently pick a differently-composed image at some
   * viewport widths and not others.
   */
  src: string;
  alt: string;
  children?: ReactNode;
}

export default function ScrollExpand({
  eyebrow,
  title,
  lede,
  hint,
  src,
  alt,
  children,
}: ScrollExpandProps) {
  const frame = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frameEl = frame.current;
    const stageEl = stage.current;
    if (!frameEl || !stageEl) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Already finished in CSS. Drop the scroll runway so the section is only
      // as tall as its content.
      frameEl.dataset.static = "";
      return;
    }

    let queued = false;

    const paint = () => {
      queued = false;

      const rect = frameEl.getBoundingClientRect();
      const travel = frameEl.offsetHeight - window.innerHeight;
      const p = travel <= 0 ? 1 : Math.max(0, Math.min(1, -rect.top / travel));

      /*
       * Smoothstep, not ease-out.
       *
       * The first version used `1 - (1 - open)**3`, which reached 80% open in
       * the first third of the range — so the closed plate, which is the whole
       * premise of the section, was gone before most people had finished the
       * first flick of the wheel, and the remaining two thirds had nothing left
       * to do. Smoothstep holds the closed state long enough to be seen, moves
       * through the middle, and settles instead of arriving.
       */
      const open = Math.min(1, p / 0.78);
      const eased = open * open * (3 - 2 * open);

      frameEl.style.setProperty("--p", eased.toFixed(4));
      // The lede arrives only once the plate has finished opening.
      frameEl.style.setProperty(
        "--reveal",
        Math.max(0, Math.min(1, (p - 0.78) / 0.16)).toFixed(4),
      );
    };

    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const [first, ...rest] = title.split(" ");
  const tail = rest.join(" ");

  return (
    <div className="sxpand" ref={frame}>
      <div className="sxpand__stage" ref={stage}>
        {/* The field behind the plate. A gradient rather than a second
            photograph: one image is a moment, two is a slideshow, and the
            chromatic field is what this site uses for air. */}
        <div className="sxpand__field" aria-hidden="true" />

        <div className="sxpand__plate">
          <img
            className="sxpand__img"
            src={src}
            alt={alt}
            width={1600}
            height={1000}
            decoding="async"
            loading="lazy"
          />
          <span className="sxpand__wash" aria-hidden="true" />
        </div>

        <div className="sxpand__type">
          {eyebrow && <p className="sxpand__eyebrow">{eyebrow}</p>}
          <h2 className="sxpand__title">
            <span className="sxpand__word sxpand__word--a">{first}</span>
            {tail && (
              <span className="sxpand__word sxpand__word--b">{tail}</span>
            )}
          </h2>
          {(lede || children) && (
            <div className="sxpand__after">
              {lede && <p className="sxpand__lede">{lede}</p>}
              {children}
            </div>
          )}

          {hint && (
            <p className="sxpand__hint" aria-hidden="true">
              {hint}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
