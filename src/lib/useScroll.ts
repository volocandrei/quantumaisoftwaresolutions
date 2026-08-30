import { useEffect, useState } from "react";

/**
 * Scroll events fire far more often than frames render, so every reader here
 * coalesces into one rAF callback. Listeners are passive: none of them call
 * preventDefault, and marking them so keeps scrolling off the main thread.
 */
function onFrame(read: () => void) {
  let queued = false;

  const handle = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      read();
    });
  };

  read();
  window.addEventListener("scroll", handle, { passive: true });
  window.addEventListener("resize", handle, { passive: true });

  return () => {
    window.removeEventListener("scroll", handle);
    window.removeEventListener("resize", handle);
  };
}

/** True once the page has scrolled past `threshold` pixels. */
export function useScrolledPast(threshold: number): boolean {
  const [past, setPast] = useState(false);
  useEffect(
    () => onFrame(() => setPast(window.scrollY > threshold)),
    [threshold],
  );
  return past;
}

/** Document scroll position as a 0–1 fraction. */
export function useScrollFraction(): number {
  const [fraction, setFraction] = useState(0);

  useEffect(
    () =>
      onFrame(() => {
        const scrollable =
          document.documentElement.scrollHeight - window.innerHeight;
        // A page shorter than the viewport is fully read the moment it loads.
        setFraction(scrollable <= 0 ? 1 : window.scrollY / scrollable);
      }),
    [],
  );

  return fraction;
}

/**
 * Direction-aware scroll state for the floating navigation: it retreats while
 * you move down the page and returns the moment you move up, which is what a
 * bar that overlaps content has to do to stay out of the way.
 */
export function useNavState(revealAfter: number) {
  const [state, setState] = useState({ past: false, up: true });

  useEffect(() => {
    let last = window.scrollY;

    return onFrame(() => {
      const y = window.scrollY;
      // Ignore sub-pixel jitter and rubber-band overscroll at the top.
      if (Math.abs(y - last) > 4) {
        setState({ past: y > revealAfter, up: y < last });
        last = y;
      } else {
        setState((prev) => ({ ...prev, past: y > revealAfter }));
      }
    });
  }, [revealAfter]);

  return state;
}

/**
 * Publishes the document scroll position as `--scroll-y` on the root element,
 * for the CSS parallax in styles/spatial.css.
 *
 * A custom property rather than React state, for the same reason usePointer
 * writes one: a hero that re-rendered on every scroll frame would cost more
 * than the parallax is worth, and a property change on :root is handled by the
 * compositor for every element reading it.
 *
 * Clamped to two viewport heights. Past that the hero has long left the screen
 * and an unbounded value would keep translating elements that nobody can see,
 * which is real work for no result.
 */
export function useParallax() {
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;

    const root = document.documentElement;
    const stop = onFrame(() => {
      const cap = window.innerHeight * 2;
      root.style.setProperty(
        "--scroll-y",
        String(Math.min(window.scrollY, cap)),
      );
    });

    return () => {
      stop();
      root.style.removeProperty("--scroll-y");
    };
  }, []);
}
