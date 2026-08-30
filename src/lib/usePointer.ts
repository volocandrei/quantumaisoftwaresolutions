import { useEffect } from "react";
import type { RefObject } from "react";

/**
 * Writes normalised pointer position (-1..1 on both axes) onto an element as
 * the CSS custom properties --px and --py.
 *
 * Deliberately NOT React state: the hero parallax would otherwise re-render the
 * whole hero subtree on every mouse move. Writing a custom property lets the
 * compositor handle the transform and keeps React out of the loop entirely.
 *
 * Skipped on coarse pointers (there is no hover to track on a touchscreen) and
 * under reduced motion.
 */
export function usePointer(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (coarse || reduced) return;

    let queued = false;
    let nx = 0;
    let ny = 0;

    const write = () => {
      queued = false;
      el.style.setProperty("--px", nx.toFixed(4));
      el.style.setProperty("--py", ny.toFixed(4));
    };

    const move = (e: PointerEvent) => {
      nx = (e.clientX / window.innerWidth) * 2 - 1;
      ny = (e.clientY / window.innerHeight) * 2 - 1;
      if (queued) return;
      queued = true;
      requestAnimationFrame(write);
    };

    // Return to centre when the pointer leaves, so the scene settles rather
    // than holding whatever angle the cursor happened to exit on.
    const leave = () => {
      nx = 0;
      ny = 0;
      requestAnimationFrame(write);
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);

    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, [ref]);
}
