import { memo, useRef } from "react";
import type { CSSProperties } from "react";

import { glowSupported, useGlow } from "../../lib/useGlow";

/**
 * GLOWING EFFECT
 *
 * An arc of the chromatic spectrum that points at the cursor. Drop it inside
 * any positioned surface — it fills the parent, draws on the parent's own edge,
 * and takes the parent's border-radius.
 *
 *   <Link className="mesh__cell has-glow">
 *     <GlowingEffect spread={40} proximity={64} borderWidth={2} />
 *     …
 *   </Link>
 *
 * The parent needs `position: relative`, which the `has-glow` class provides.
 *
 * ── ON THE PROP API ──────────────────────────────────────────────────────────
 *
 * The names, types and defaults match Aceternity's GlowingEffect so usage found
 * elsewhere transfers unchanged, with two deliberate exceptions:
 *
 *   disabled  defaults to FALSE here, where the original defaults to true. A
 *             component whose default state is "do nothing" fails silently for
 *             anyone who does not know to pass disabled={false}, and the
 *             original's own demo passes it on every instance. If you are
 *             copying a snippet that sets it explicitly, it still behaves
 *             exactly as written.
 *
 *   variant   gains "accent" alongside "default" and "white". The original's
 *             "white" reads a --black token from shadcn's palette, which does
 *             not exist here; "accent" reads --color-primary, so on a subtree
 *             carrying data-accent the glow takes that section's hue.
 *
 * `className` is a plain class string, not a Tailwind `cn()` merge — there is
 * no Tailwind in this project. See src/styles/chromatic.css for the material
 * and src/lib/useGlow.ts for why the pointer tracking is shared rather than
 * per-instance.
 */
export interface GlowingEffectProps {
  /** Blur radius in px. 0 keeps the element off its own compositor layer. */
  blur?: number;
  /** Dead zone at the centre, 0–1, as a fraction of the smaller dimension. */
  inactiveZone?: number;
  /** How far outside the element the cursor still counts as near, in px. */
  proximity?: number;
  /** Arc width in degrees. The visible sweep is twice this. */
  spread?: number;
  variant?: "default" | "accent" | "white";
  /**
   * Show a ring where there is no cursor to track — a touch screen, or a
   * reduced-motion preference. Has no effect while the driver is live, because
   * an arc pointed nowhere is not a resting state. Matches the original, where
   * the equivalent prop only governs the disabled fallback.
   */
  glow?: boolean;
  className?: string;
  /** Turns the effect off without unmounting it. */
  disabled?: boolean;
  /** Seconds for the arc to reach a new angle. */
  movementDuration?: number;
  /** Ring thickness in px. */
  borderWidth?: number;
}

const GlowingEffect = memo(function GlowingEffect({
  blur = 0,
  inactiveZone = 0.7,
  proximity = 0,
  spread = 20,
  variant = "default",
  glow = false,
  className,
  disabled = false,
  movementDuration = 2,
  borderWidth = 1,
}: GlowingEffectProps) {
  const ref = useRef<HTMLSpanElement>(null);

  const live = !disabled && glowSupported();
  useGlow(ref, live, proximity, inactiveZone);

  // With no cursor to track, an arc would sit frozen at twelve o'clock. The
  // static variant is the full ring instead, which is a finished state rather
  // than an unfinished one — see the note in chromatic.css.
  const isStatic = !live && glow;

  const classes = ["glow"];
  if (variant !== "default") classes.push(`glow--${variant}`);
  if (className) classes.push(className);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={classes.join(" ")}
      data-glow-static={isStatic ? "" : undefined}
      data-glow-blur={blur > 0 ? "" : undefined}
      style={
        {
          "--glow-spread": spread,
          "--glow-width": `${borderWidth}px`,
          "--glow-duration": `${movementDuration}s`,
          ...(blur > 0 ? { "--glow-blur": `${blur}px` } : null),
        } as CSSProperties
      }
    />
  );
});

export { GlowingEffect };
export default GlowingEffect;

/**
 * The site preset.
 *
 * Every surface that carries a glow uses these numbers, and that is the point:
 * the effect means "this is live and it knows where you are", and a signal that
 * means one thing should not be tuned per component. Passing the settings at
 * each of the thirty-odd call sites would guarantee they drifted.
 *
 * `size` is the only knob, because a 3px ring reads correctly on a 380px card
 * and heavily on a 44px list row. It changes the ring and the proximity, which
 * are the two values that actually scale with the surface — the arc width and
 * the travel time do not.
 *
 *   card  the default: grids, project cards, panels
 *   row   thin, dense, repeated surfaces — list rows and capability items
 */
export function SurfaceGlow({ size = "card" }: { size?: "card" | "row" }) {
  const row = size === "row";
  return (
    <GlowingEffect
      spread={38}
      proximity={row ? 40 : 72}
      inactiveZone={0.02}
      borderWidth={row ? 1 : 3}
      glow
    />
  );
}
