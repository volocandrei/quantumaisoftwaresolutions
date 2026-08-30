import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

/**
 * PAGE TRANSITION
 *
 * A panel led by a thin chromatic band sweeps up across the viewport and off
 * the top; the incoming page is revealed beneath it. Deliberately not a
 * cross-fade of the whole document — a fade tells you something changed, a
 * directional wipe tells you where you went.
 *
 * The panel is a single fixed element animated by one keyframe, so the cost is
 * one compositor layer for 720ms rather than anything touching layout. It is
 * pointer-events:none throughout, so it never intercepts a click mid-sweep.
 *
 * Skipped on the first render — a transition on initial load is a loading
 * screen, which is a different thing and not one this site needs.
 */
export default function PageWipe() {
  const { pathname } = useLocation();
  const first = useRef(true);
  const [run, setRun] = useState(false);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;

    setRun(true);
    const done = window.setTimeout(() => setRun(false), 760);
    return () => window.clearTimeout(done);
  }, [pathname]);

  return (
    <div className="pagewipe" data-run={run} aria-hidden="true">
      <span />
    </div>
  );
}
