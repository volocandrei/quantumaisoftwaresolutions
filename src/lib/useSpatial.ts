import { useEffect } from "react";

/**
 * THE SPATIAL DRIVER
 *
 * One document-level pointer listener for every tilting surface on the site.
 *
 * The naive version attaches a listener per card, which on the services index
 * means twenty-four listeners competing for the same event. This delegates
 * instead: one passive listener finds the nearest `[data-tilt]` ancestor of the
 * event target and writes four custom properties onto it.
 *
 *   --tx, --ty   pointer position within the element, normalised to -1..1.
 *                Drives the rotation.
 *   --mx, --my   the same position as a percentage. Drives the specular
 *                highlight, which has to sit exactly under the cursor.
 *
 * Nothing here touches React state. A tilt that re-rendered its subtree on
 * every pointermove would cost more than the effect is worth, and writing a
 * custom property hands the transform straight to the compositor.
 *
 * Only one element is ever "live" at a time. When the pointer moves to a new
 * card the previous one is reset, so a card cannot be left holding whatever
 * angle the cursor exited on — a screen of cards frozen at random angles reads
 * as a bug, not as depth.
 *
 * Disabled entirely on coarse pointers (no hover to track) and under reduced
 * motion. In both cases the cards keep their flat resting state, which is a
 * complete design rather than a degraded one.
 */
export function useSpatial() {
  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (coarse || reduced) return;

    let live: HTMLElement | null = null;
    let queued = false;
    let pending: { el: HTMLElement; x: number; y: number } | null = null;

    const reset = (el: HTMLElement) => {
      el.style.setProperty("--tx", "0");
      el.style.setProperty("--ty", "0");
      el.removeAttribute("data-tilting");
    };

    const write = () => {
      queued = false;
      if (!pending) return;
      const { el, x, y } = pending;
      el.style.setProperty("--tx", x.toFixed(4));
      el.style.setProperty("--ty", y.toFixed(4));
      el.style.setProperty("--mx", `${(50 + x * 50).toFixed(2)}%`);
      el.style.setProperty("--my", `${(50 + y * 50).toFixed(2)}%`);
    };

    const move = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const el = target?.closest<HTMLElement>("[data-tilt]") ?? null;

      if (el !== live) {
        if (live) reset(live);
        live = el;
        if (el) el.setAttribute("data-tilting", "");
      }

      if (!el) return;

      const r = el.getBoundingClientRect();
      // Clamped because getBoundingClientRect is read before the browser has
      // necessarily updated it after a scroll, and an unclamped value produces
      // a visible snap at the edges.
      const x = Math.max(
        -1,
        Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1),
      );
      const y = Math.max(
        -1,
        Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1),
      );

      pending = { el, x, y };
      if (queued) return;
      queued = true;
      requestAnimationFrame(write);
    };

    const leave = () => {
      if (live) reset(live);
      live = null;
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);

    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      if (live) reset(live);
    };
  }, []);
}

/**
 * THE SCENE DRIVER
 *
 * Companion to the above, for elements that should respond to the pointer's
 * position in the *viewport* rather than within themselves — the 3D stack map
 * and the orbit scenes, which behave like objects sitting in the room rather
 * than surfaces being touched.
 *
 * Same delegation and the same custom properties, measured against the window,
 * and heavily damped: a scene that tracks the cursor one-to-one feels attached
 * to it, where a scene that lags and understates feels like it has mass.
 */
export function useScene() {
  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (coarse || reduced) return;

    let queued = false;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    // Scenes are found once per frame rather than once per event; the set does
    // not change often, and querySelectorAll on every pointermove would.
    let scenes: HTMLElement[] = [];
    let sceneTick = 0;

    const write = () => {
      queued = false;

      // Critically damped approach to the target. This is what gives the
      // scene weight — the difference between a 3D object and a cursor hat.
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;

      if (sceneTick % 30 === 0) {
        scenes = Array.from(
          document.querySelectorAll<HTMLElement>("[data-scene]"),
        );
      }
      sceneTick += 1;

      for (const s of scenes) {
        s.style.setProperty("--sx", cx.toFixed(4));
        s.style.setProperty("--sy", cy.toFixed(4));
      }

      // Keep animating until settled, so the scene glides home rather than
      // stopping the moment the pointer does.
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) {
        queued = true;
        requestAnimationFrame(write);
      }
    };

    const kick = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(write);
    };

    const move = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
      kick();
    };

    const leave = () => {
      tx = 0;
      ty = 0;
      kick();
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);

    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
    };
  }, []);
}
