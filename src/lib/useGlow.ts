import { useEffect } from "react";

/**
 * THE GLOW DRIVER
 *
 * Points an arc of the chromatic spectrum at the cursor, on any surface that
 * asks for one.
 *
 * This is a port of Aceternity's GlowingEffect, rebuilt on the machinery this
 * site already has. Three things changed in the process, and each one is a
 * correction rather than a preference:
 *
 * ONE DRIVER, NOT ONE PER INSTANCE. The original attaches a `pointermove`
 * listener to document.body from inside every mounted component. On a grid that
 * is one listener per card, all firing on the same event, each doing its own
 * rAF and its own layout read. useSpatial.ts already rejected that pattern for
 * the tilt effect and the reasoning is unchanged, so this registers elements
 * with a single module-level driver that attaches when the first one mounts and
 * detaches when the last one unmounts.
 *
 * RECTS ARE CACHED, NOT RE-READ PER MOVE. getBoundingClientRect forces layout.
 * The original calls it on every pointer frame, per element, which is the
 * expensive half of the effect and the half that scales worst. A rect only
 * changes on scroll or resize, so it is measured there — and pointermove, the
 * high-frequency event, becomes pure arithmetic.
 *
 * THE SHORT-PATH MATH IS FIXED. The original computes
 *
 *     ((target - current + 180) % 360) - 180
 *
 * to find the shorter of the two ways round the circle. JavaScript's % is
 * remainder, not modulo, so it returns a negative for a negative left-hand
 * side: at target - current = -200 that expression yields -200 rather than
 * +160, and the arc travels 200 degrees the wrong way instead of 160 the right
 * way. Visible as an occasional full-circle lurch when the cursor crosses the
 * card's vertical axis. The wrap below is the standard positive-modulo form.
 *
 * The animation itself is not JavaScript at all. --glow-start is a registered
 * custom property (see tokens.css), which means CSS can interpolate it — so the
 * driver writes a target angle and a transition carries it there, rather than
 * a library stepping the value on the main thread. That is also why this needs
 * no animation dependency.
 */

type GlowEntry = {
  /** Distance past the element's edge at which it starts responding, in px. */
  proximity: number;
  /** Dead zone at the centre, as a fraction of the smaller dimension. */
  inactiveZone: number;
  /** Last written angle, accumulated so the arc never takes the long way. */
  angle: number;
  /** Cached viewport rect. Refreshed on scroll and resize, not on move. */
  rect: DOMRect | null;
  /** Near the viewport. Off-screen entries are neither measured nor painted. */
  visible: boolean;
};

const registry = new Map<HTMLElement, GlowEntry>();

/**
 * VISIBILITY GATE.
 *
 * Added when this went from four instances on one grid to every interactive
 * card on the site — around fifty on the services index alone.
 *
 * Without it the cost is structural rather than incidental: measure() reads
 * getBoundingClientRect for every registered element, that read forces layout,
 * and it runs on scroll. Fifty elements is fifty forced layouts per scrolled
 * frame, for forty-odd cards that are not on screen and cannot be glowing.
 *
 * The margin is generous on purpose. An entry is measured slightly before it
 * scrolls into view, so its first painted frame already has a real rect instead
 * of a stale one — which would otherwise show as a card lighting up at the
 * angle it held the last time it was visible.
 */
const nearViewport =
  typeof IntersectionObserver === "undefined"
    ? null
    : new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            const entry = registry.get(e.target as HTMLElement);
            if (!entry) continue;
            entry.visible = e.isIntersecting;
            if (!e.isIntersecting) {
              // Leave nothing lit behind. A card scrolled past while active
              // would otherwise keep its arc for the rest of the session.
              (e.target as HTMLElement).style.setProperty("--glow-active", "0");
            } else {
              entry.rect = null;
              stale = true;
            }
          }
          kick();
        },
        { rootMargin: "25%" },
      );

let frame = 0;
let pointerX = 0;
let pointerY = 0;
let stale = true;
let listening = false;

function measure() {
  for (const [el, entry] of registry) {
    if (!entry.visible) continue;
    entry.rect = el.getBoundingClientRect();
  }
  stale = false;
}

function paint() {
  frame = 0;
  if (stale) measure();

  for (const [el, entry] of registry) {
    if (!entry.visible) continue;
    const r = entry.rect;
    if (!r || r.width === 0) continue;

    const cx = r.left + r.width * 0.5;
    const cy = r.top + r.height * 0.5;

    // The dead zone. Without it the arc spins wildly as the cursor crosses the
    // centre, because the angle to a point you are standing on is undefined.
    const dead = 0.5 * Math.min(r.width, r.height) * entry.inactiveZone;
    if (Math.hypot(pointerX - cx, pointerY - cy) < dead) {
      el.style.setProperty("--glow-active", "0");
      continue;
    }

    const near =
      pointerX > r.left - entry.proximity &&
      pointerX < r.right + entry.proximity &&
      pointerY > r.top - entry.proximity &&
      pointerY < r.bottom + entry.proximity;

    el.style.setProperty("--glow-active", near ? "1" : "0");
    if (!near) continue;

    // +90 because a conic-gradient's zero is at twelve o'clock and atan2's is
    // at three.
    const target =
      (180 * Math.atan2(pointerY - cy, pointerX - cx)) / Math.PI + 90;

    // Positive modulo: see the note above on why the original's remainder is
    // not equivalent.
    const delta = ((((target - entry.angle) % 360) + 540) % 360) - 180;
    entry.angle += delta;

    el.style.setProperty("--glow-start", String(entry.angle));
  }
}

function kick() {
  if (frame) return;
  frame = requestAnimationFrame(paint);
}

function onMove(e: PointerEvent) {
  pointerX = e.clientX;
  pointerY = e.clientY;
  kick();
}

function invalidate() {
  stale = true;
  kick();
}

function listen() {
  if (listening) return;
  listening = true;
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("scroll", invalidate, { passive: true });
  window.addEventListener("resize", invalidate, { passive: true });
}

function unlisten() {
  if (!listening) return;
  listening = false;
  window.removeEventListener("pointermove", onMove);
  window.removeEventListener("scroll", invalidate);
  window.removeEventListener("resize", invalidate);
  if (frame) {
    cancelAnimationFrame(frame);
    frame = 0;
  }
}

/**
 * True when a pointer-following glow is meaningful on this device. On a touch
 * screen there is no cursor to follow, and under reduced motion a two-second
 * easing chase is exactly the kind of thing the preference is asking for less
 * of. In both cases the surface keeps whatever resting ring it was given, which
 * is a complete state rather than a degraded one.
 */
export function glowSupported() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return (
    window.matchMedia("(pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Registers one element with the shared driver for as long as it is mounted.
 * `enabled` is read on every render so a surface can be switched off without
 * unmounting it.
 */
export function useGlow(
  ref: React.RefObject<HTMLElement | null>,
  enabled: boolean,
  proximity: number,
  inactiveZone: number,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || !glowSupported()) return;

    registry.set(el, {
      proximity,
      inactiveZone,
      angle: 0,
      rect: null,
      // Assumed visible until the observer says otherwise, so an element that
      // mounts already on screen paints on its first frame rather than waiting
      // for the first intersection callback.
      visible: true,
    });
    nearViewport?.observe(el);
    stale = true;
    listen();
    // The cursor may already be over this element when it mounts — on a route
    // change it usually is, because the pointer has not moved since the click.
    kick();

    return () => {
      nearViewport?.unobserve(el);
      registry.delete(el);
      el.style.removeProperty("--glow-active");
      el.style.removeProperty("--glow-start");
      if (registry.size === 0) unlisten();
    };
  }, [ref, enabled, proximity, inactiveZone]);
}
