import { useEffect } from "react";

/**
 * The reveal driver.
 *
 * Every element carrying `data-reveal="<variant>"` gets `data-shown="true"` the
 * first time it crosses into view; CSS owns the actual transition (see the
 * MOTION SYSTEM block in base.css). Elements are observed once and then
 * unobserved, because a section that re-animates every time you scroll back up
 * is noise rather than choreography.
 *
 * TWO THINGS THIS HAD TO SURVIVE, both found in the browser rather than
 * reasoned about:
 *
 * 1. Routes are lazy. A one-shot querySelectorAll on mount finds nothing when
 *    the page itself is still inside Suspense, and re-running on pathname
 *    change does not help — the pathname is already correct while the chunk is
 *    still loading. So a MutationObserver picks up nodes as they arrive, which
 *    also covers filtered lists and anything else rendered later.
 *
 * 2. IntersectionObserver accounts for clip-path and transforms. An element
 *    clipped or scaled to zero reports intersectionRatio 0 forever, so a reveal
 *    that hides its own observed element can never fire. Every variant in
 *    base.css therefore keeps its box intact and animates a child or a cover.
 *
 * One IntersectionObserver serves the whole document; the page carries several
 * hundred revealable nodes and per-component observers would cost more than the
 * animation they drive.
 */
export function useReveal() {
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // The CSS already neutralises the transforms under reduced motion; marking
    // nodes shown keeps the DOM in one consistent state either way.
    const showImmediately = (el: HTMLElement) =>
      el.setAttribute("data-shown", "true");

    const io = reduced
      ? null
      : new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;

              const el = entry.target as HTMLElement;
              const delay = el.dataset.revealDelay;
              if (delay) el.style.setProperty("--reveal-delay", `${delay}ms`);

              el.setAttribute("data-shown", "true");
              io?.unobserve(el);
            }
          },
          // Fire slightly before the element is fully on screen, so the motion
          // is already underway by the time the reader's eye arrives.
          { rootMargin: "0px 0px -10% 0px", threshold: 0.05 },
        );

    const take = (root: ParentNode) => {
      const nodes = root.querySelectorAll<HTMLElement>(
        "[data-reveal]:not([data-shown])",
      );
      nodes.forEach((n) => (io ? io.observe(n) : showImmediately(n)));
    };

    take(document);

    // Catch anything React renders after this effect runs: lazy route chunks,
    // filtered lists, expanded panels.
    const mo = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof HTMLElement)) continue;
          if (node.matches("[data-reveal]:not([data-shown])")) {
            if (io) io.observe(node);
            else showImmediately(node);
          }
          take(node);
        }
      }
    });

    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io?.disconnect();
      mo.disconnect();
    };
  }, []);
}
