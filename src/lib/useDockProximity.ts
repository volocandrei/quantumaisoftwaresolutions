import { useEffect } from "react";
import type { RefObject } from "react";

/**
 * Proximity response for the navigation bar, adapted from the ThreeUI Sylva
 * dock's `data-near` state.
 *
 * As the pointer travels along the bar, the item nearest to it is marked
 * `data-near="true"` and lifts slightly. It is not macOS-style magnification —
 * no geometry changes, so nothing reflows and the items never shove each other
 * around. Only paint-only properties respond, which keeps the whole effect on
 * the compositor.
 *
 * Written straight to the DOM rather than through React state, for the same
 * reason as usePointer: a state update per pointer move would re-render the
 * entire navigation subtree many times a second to change one attribute.
 *
 * Skipped entirely on coarse pointers — there is no hover to anticipate on a
 * touchscreen — and under reduced motion.
 */
export function useDockProximity(
  ref: RefObject<HTMLElement | null>,
  selector = "[data-dock-item]",
) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (coarse || reduced) return;

    // How close the pointer has to be, in px, for an item to respond. Roughly
    // one item's width — near enough to feel causal, far enough to arrive
    // before the cursor does.
    const RANGE = 88;

    let queued = false;
    let pointerX = 0;
    let items: HTMLElement[] = [];
    let centres: number[] = [];

    // Positions are measured once per pointer entry rather than per move: the
    // bar does not reflow while the pointer is inside it, so re-reading layout
    // on every move would be a forced synchronous layout for no new data.
    const measure = () => {
      items = Array.from(root.querySelectorAll<HTMLElement>(selector));
      centres = items.map((el) => {
        const r = el.getBoundingClientRect();
        return r.left + r.width / 2;
      });
    };

    const paint = () => {
      queued = false;
      let nearestIndex = -1;
      let nearestDistance = RANGE;

      for (let i = 0; i < centres.length; i += 1) {
        const distance = Math.abs(pointerX - centres[i]);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = i;
        }
      }

      items.forEach((el, i) => {
        if (i === nearestIndex) el.setAttribute("data-near", "true");
        else el.removeAttribute("data-near");
      });
    };

    const move = (e: PointerEvent) => {
      pointerX = e.clientX;
      if (queued) return;
      queued = true;
      requestAnimationFrame(paint);
    };

    const enter = () => measure();

    const leave = () => {
      items.forEach((el) => el.removeAttribute("data-near"));
    };

    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerleave", leave);
    window.addEventListener("resize", measure, { passive: true });

    return () => {
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      window.removeEventListener("resize", measure);
      leave();
    };
  }, [ref, selector]);
}
