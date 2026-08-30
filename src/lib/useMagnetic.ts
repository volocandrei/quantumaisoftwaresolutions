import { useEffect } from "react";
import type { RefObject } from "react";

/**
 * Magnetic pointer attraction for a single control.
 *
 * The element drifts a few pixels toward the pointer while the pointer is near
 * it, and springs back on leave. Written straight to the element's transform
 * via a CSS custom property rather than through React state, for the same
 * reason as usePointer: a state update per pointer move would re-render the
 * subtree dozens of times a second to move something two pixels.
 *
 * The strength is intentionally low. A control that tracks the cursor closely
 * stops reading as responsive and starts reading as unstable — the effect
 * should be noticed only after the fact.
 *
 * Skipped on coarse pointers and under reduced motion.
 */
export function useMagnetic(
  ref: RefObject<HTMLElement | null>,
  enabled = true,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (coarse || reduced) return;

    /** How far outside the control the pull begins, in px. */
    const FIELD = 70;
    /** Fraction of the pointer offset the control actually travels. */
    const PULL = 0.22;

    let queued = false;
    let x = 0;
    let y = 0;

    const write = () => {
      queued = false;
      el.style.setProperty("--mx", `${x.toFixed(2)}px`);
      el.style.setProperty("--my", `${y.toFixed(2)}px`);
    };

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;

      // Distance to the element's box, not its centre, so wide controls have a
      // field that follows their shape rather than a circle around the middle.
      const outX = Math.max(0, Math.abs(dx) - r.width / 2);
      const outY = Math.max(0, Math.abs(dy) - r.height / 2);
      const distance = Math.hypot(outX, outY);

      if (distance > FIELD) {
        if (x !== 0 || y !== 0) {
          x = 0;
          y = 0;
          if (!queued) {
            queued = true;
            requestAnimationFrame(write);
          }
        }
        return;
      }

      // Falls off toward the edge of the field so the control eases in and out
      // instead of snapping when the pointer crosses the boundary.
      const falloff = 1 - distance / FIELD;
      x = dx * PULL * falloff;
      y = dy * PULL * falloff;

      if (queued) return;
      queued = true;
      requestAnimationFrame(write);
    };

    const reset = () => {
      x = 0;
      y = 0;
      requestAnimationFrame(write);
    };

    el.classList.add("is-magnetic");
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", reset);

    return () => {
      el.classList.remove("is-magnetic");
      el.style.removeProperty("--mx");
      el.style.removeProperty("--my");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", reset);
    };
  }, [ref, enabled]);
}
