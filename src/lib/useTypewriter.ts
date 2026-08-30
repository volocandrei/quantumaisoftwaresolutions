import { useEffect, useState } from "react";
import type { RefObject } from "react";

/**
 * THE TYPE-ON HEADLINE
 *
 * A headline that writes itself out one character at a time, with a blinking
 * caret while it is still going.
 *
 * ── WHY THIS IS A MODE RATHER THAN A BOOLEAN ────────────────────────────────
 *
 * The obvious API is `useTypewriter(text)` plus an `enabled` flag, and it is
 * wrong in a way that only shows up in the browser. There are three distinct
 * situations, not two:
 *
 *   instant  Show the finished sentence and never animate. Reduced motion, no
 *            IntersectionObserver, a static render, a test environment — any
 *            case where the animation cannot be trusted to run. The text must
 *            be readable regardless, which is the same contract lib/useReveal
 *            holds itself to.
 *
 *   hold     Show nothing yet. Only legitimate while the element is known to
 *            be off screen, because an empty heading is a broken heading if
 *            anyone can see it.
 *
 *   play     Animate.
 *
 * Collapsing `instant` and `hold` into one falsy state is what produces the
 * two failure modes this API exists to prevent: a heading that stays blank
 * forever when the observer never fires, or a heading that renders complete,
 * blanks itself as it scrolls into view, and retypes in front of the reader.
 *
 * useTypeGate below decides which of the three applies.
 */
export type TypewriterMode = "instant" | "hold" | "play";

export interface TypewriterOptions {
  /** Milliseconds per character. */
  speed?: number;
  /** Milliseconds of stillness before the first character. */
  delay?: number;
}

export function useTypewriter(
  text: string,
  mode: TypewriterMode = "play",
  { speed = 38, delay = 600 }: TypewriterOptions = {},
): { displayed: string; done: boolean } {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (mode !== "play") return;

    setCount(0);

    // The cursor is a closure variable rather than the state value, so the
    // interval never has to read state it might not have re-rendered with, and
    // the updater stays a pure `setCount(n)`.
    let i = 0;
    let interval = 0;

    const opening = window.setTimeout(() => {
      interval = window.setInterval(() => {
        i += 1;
        setCount(i);
        if (i >= text.length) window.clearInterval(interval);
      }, speed);
    }, delay);

    return () => {
      window.clearTimeout(opening);
      window.clearInterval(interval);
    };
  }, [text, mode, speed, delay]);

  if (mode === "instant") return { displayed: text, done: true };
  if (mode === "hold") return { displayed: "", done: false };

  const n = Math.min(count, text.length);
  return { displayed: text.slice(0, n), done: n >= text.length };
}

/**
 * Decides when the typing may start.
 *
 * Without this the animation is pointless on a page of this length: the
 * headline sits ten sections down, the typing finishes within a second of
 * mount, and by the time anyone scrolls to it there is nothing left to watch.
 *
 * Three rules, in order:
 *
 *   1. Reduced motion, or no IntersectionObserver at all — "instant". Nothing
 *      animates and the sentence is simply there.
 *
 *   2. The observer's FIRST report says the element is already on screen —
 *      also "instant". Typing out a sentence the reader is already looking at
 *      means blanking it first, which is a worse experience than not animating.
 *
 *   3. The first report says it is off screen — "hold" until it arrives, then
 *      "play". The blanking happens where nobody can see it, which is the only
 *      place it is allowed to happen.
 *
 * An observer that is present but never reports leaves the mode at "instant",
 * so the headline is readable rather than empty. That covers jsdom's stub in
 * the test suite and any renderer that does not run the callback.
 */
export function useTypeGate(ref: RefObject<Element | null>): TypewriterMode {
  const [mode, setMode] = useState<TypewriterMode>("instant");

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (typeof IntersectionObserver !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const el = ref.current;
    if (!el) return;

    let first = true;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;

        if (first) {
          first = false;
          if (entry.isIntersecting) {
            // Rule 2 — already visible, so leave it finished and stop watching.
            observer.disconnect();
            return;
          }
          setMode("hold");
          return;
        }

        if (entry.isIntersecting) {
          setMode("play");
          observer.disconnect();
        }
      },
      { threshold: 0 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return mode;
}
