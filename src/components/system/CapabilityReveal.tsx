import { useEffect, useRef } from "react";

import { SERVICE_GROUPS } from "../../data/services";

/**
 * THE CAPABILITY REVEAL
 *
 * Five tiles wait in a row at the foot of the screen. As you scroll they gather
 * to the centre, shrink, and fly one by one into slots inside a sentence, which
 * then writes itself in around them.
 *
 * Ported from a GSAP + Swiper scroll component. What survived is the mechanism;
 * almost nothing else could, and the reasons are worth recording because each
 * one is a fact about this codebase rather than a preference.
 *
 * ── WHAT THE TILES ARE ───────────────────────────────────────────────────────
 *
 * The original flies five stock photographs — a gold watch, a neon street, a
 * fashion portrait — loaded from Pexels. Two problems, one of them fatal:
 *
 *   The site's CSP is `img-src 'self' data:`. Every one of those URLs is
 *   blocked in production. Not styling: they do not load. Widening the policy
 *   to a third-party CDN to admit decorative stock is a security downgrade
 *   bought with nothing.
 *
 *   And this brand has no photography anywhere. It is geometric and
 *   typographic, and five borrowed lifestyle shots would be the loudest thing
 *   on the site while saying nothing about it.
 *
 * So the tiles are the five service groups, carrying their own accent colours
 * from the taxonomy — which means the animation is not decoration over the
 * content, it IS the content: five disciplines converging into one sentence, on
 * the section that argues exactly that.
 *
 * ── NO GSAP, NO SWIPER, NO CLONED NODES ──────────────────────────────────────
 *
 * The original pins with ScrollTrigger, then at the fly-out step clones each
 * icon into document.body at `position: fixed` and drives it with page offsets.
 * That is a lot of machinery to move an element to a place another element
 * already is — and it escapes every container, so the clones float over the
 * rest of the site and have to be cleaned up by hand on unmount.
 *
 * Inverted here. The tiles are rendered INSIDE the sentence from the start, in
 * their final position, and a transform moves them from the row back to where
 * they already live. Progress 1 is `transform: none`. Nothing is cloned,
 * nothing is appended to the body, nothing escapes, and the resting state is
 * the correct state — which is what makes the two paragraphs below possible.
 *
 * Pinning is `position: sticky`, which is what it is for.
 *
 * ── WITHOUT JAVASCRIPT, OR WITH REDUCED MOTION ───────────────────────────────
 *
 * The CSS resting state is the FINISHED state: the sentence readable, the five
 * tiles seated in it. The driver moves things away from that and brings them
 * back. So a visitor who prefers reduced motion, or whose JS failed, gets the
 * finished composition rather than five invisible spans — and the section
 * collapses to its natural height instead of leaving three empty screens.
 *
 * The original animates from opacity 0 with no reduced-motion path at all,
 * which on that route means the sentence never appears.
 *
 * ── THE SCROLL BUDGET LIVES IN CSS ───────────────────────────────────────────
 *
 * The original pins for eight viewport heights: eight screens during which the
 * page does not advance, in the middle of a homepage that already has a long
 * argument to get through. This uses three, and two on a phone where the same
 * sequence costs more swipes.
 *
 * Both numbers are in systems.css and NOT passed from here, which was the first
 * attempt: setting --creveal-screens as an inline style silently killed the
 * mobile override, because an inline declaration beats a stylesheet rule and no
 * media query can outrank it. The driver reads the frame's measured height, so
 * it needs no opinion about where that height came from.
 */

/**
 * The sentence, split so each tile lands beside the discipline it belongs to.
 *
 * The order is the dependency order the rest of the site argues for, so the
 * animation is making the section's point rather than illustrating it.
 */
const CLAUSES = [
  {
    lead: "Intelligence",
    tail: "decides what to build.",
    src: "/capabilities/01.webp",
    wide: "/capabilities/01-wide.webp",
    alt: "A field of scattered blue nodes and fine filaments resolving into one decisive path.",
  },
  {
    lead: "Software",
    tail: "builds it.",
    src: "/capabilities/02.webp",
    wide: "/capabilities/02-wide.webp",
    alt: "Violet modular blocks assembling out of loose components into one solid structure.",
  },
  {
    lead: "Experience",
    tail: "makes it usable.",
    src: "/capabilities/03.webp",
    wide: "/capabilities/03-wide.webp",
    alt: "Warm light falling through a curved architectural aperture onto a clear open path.",
  },
  {
    lead: "Growth",
    tail: "makes it earn.",
    src: "/capabilities/04.webp",
    wide: "/capabilities/04-wide.webp",
    alt: "A green spiral stair compounding upward, each turn wider than the one below it.",
  },
  {
    lead: "Continuous",
    tail: "keeps it alive.",
    src: "/capabilities/05.webp",
    wide: "/capabilities/05-wide.webp",
    alt: "A cyan liquid loop circulating endlessly through a clean machined channel.",
  },
];

/**
 * Reveal order for the clauses.
 *
 * Fixed rather than shuffled per mount, which the original does with a
 * Fisher-Yates on every render. Random here would mean the same visitor sees a
 * different composition on every visit and no two screenshots ever match — and
 * the point of an out-of-order reveal is that the sentence assembles rather
 * than types, which one good ordering delivers and randomness only risks.
 */
const REVEAL_ORDER = [2, 0, 4, 1, 3];

/** Degrees each tile carries while it travels, unwound to zero as it seats. */
const SPIN = [-7, 5, -3.5, 8, -5.5];

type Geometry = {
  /** Tile centre in its resting slot, relative to the stage. */
  restX: number;
  restY: number;
  restSize: number;
};

export default function CapabilityReveal() {
  const frame = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const tiles = useRef<(HTMLSpanElement | null)[]>([]);
  const clauses = useRef<(HTMLSpanElement | null)[]>([]);
  const backdrop = useRef<HTMLDivElement>(null);
  const plates = useRef<(HTMLImageElement | null)[]>([]);
  /* Written by the driver, read by the slideshow: there is no point paying for
     a cross-fade behind a backdrop that has already scrolled away. */
  const backdropLive = useRef(true);

  useEffect(() => {
    const frameEl = frame.current;
    const stageEl = stage.current;
    if (!frameEl || !stageEl) return;

    /* Captured here rather than read as `tiles.current` in the cleanup. The ref
       callbacks have already populated both arrays by the time an effect runs,
       and the array identities are stable — but reading `.current` at teardown
       would be reading it after React may have swapped it, which is the exact
       case the exhaustive-deps rule flags. Holding the reference keeps later
       fills visible without that. */
    const tileEls = tiles.current;
    const clauseEls = clauses.current;
    const backdropEl = backdrop.current;
    const eyebrowEl = stageEl.querySelector<HTMLElement>(".creveal__eyebrow");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // The resting state is already the finished one, so there is nothing to
      // do but leave it alone. The frame's height is dropped so the section
      // does not reserve three screens for an animation that will not run.
      frameEl.dataset.static = "";
      return;
    }

    let geometry: Geometry[] = [];
    let queued = false;

    /*
     * Measured in STAGE-LOCAL coordinates, not viewport ones.
     *
     * The stage is sticky, so its viewport position changes at both ends of the
     * scroll range and is constant only while pinned. Caching viewport rects
     * would therefore be correct in the middle and wrong at the edges — the
     * tiles would visibly slip as the pin engaged. Offsets relative to the
     * stage hold everywhere, because the tiles move with it.
     *
     * Transforms are cleared before reading: getBoundingClientRect returns the
     * transformed box, so measuring mid-animation would feed each frame's
     * output back in as the next frame's input.
     */
    const measure = () => {
      const stageRect = stageEl.getBoundingClientRect();
      geometry = tileEls.map((tile) => {
        if (!tile) return { restX: 0, restY: 0, restSize: 1 };
        tile.style.transform = "";
        const r = tile.getBoundingClientRect();
        return {
          restX: r.left - stageRect.left + r.width / 2,
          restY: r.top - stageRect.top + r.height / 2,
          restSize: r.width || 1,
        };
      });
    };

    const paint = () => {
      queued = false;

      const rect = frameEl.getBoundingClientRect();
      const travel = frameEl.offsetHeight - window.innerHeight;
      const p = travel <= 0 ? 1 : Math.max(0, Math.min(1, -rect.top / travel));

      /*
       * THE BACKDROP LEAVES FIRST.
       *
       * A full-bleed photograph fills the stage at rest, and the first fifteen
       * percent of the scroll lifts it away and fades it out — which is what
       * uncovers the pale stage the tiles then gather on. Without it the
       * section opens on an empty screen with five thumbnails parked at the
       * bottom edge, which is a sequence that has lost its first shot.
       *
       * The travel is small on purpose: 5% of the stage, not a full screen. It
       * reads as the image releasing rather than being pushed off, and the
       * opacity is doing the work.
       */
      const exit = span(p, 0, 0.15);
      if (backdropEl) {
        backdropEl.style.opacity = String(1 - exit);
        backdropEl.style.transform = `translate3d(0, ${-exit * 5}%, 0)`;
        backdropEl.style.visibility = exit >= 1 ? "hidden" : "visible";
      }
      backdropLive.current = exit < 1;

      // The eyebrow arrives as the photograph leaves, so the opening frame is
      // the picture alone rather than the picture with a label on it.
      if (eyebrowEl) eyebrowEl.style.opacity = String(exit);

      const stageRect = stageEl.getBoundingClientRect();
      const w = stageRect.width;
      const h = stageRect.height;

      /* The row: five tiles across the foot of the stage. Derived from the
         stage box rather than from a second element, so there is no hidden
         layout to keep in step with this. */
      const rowW = Math.min(w * 0.86, 1080);
      const gap = rowW * 0.02;
      const rowSize = (rowW - gap * 4) / 5;
      const rowLeft = (w - rowW) / 2;
      const rowY = h - rowSize / 2 - h * 0.08;

      /* The gathered state: the same row, drawn in toward the centre and shrunk
         two thirds of the way to slot size. It is the beat that makes the
         fly-out read as release rather than as a jump. */
      const gatherSize = rowSize * 0.34;
      const gatherGap = gatherSize * 0.35;
      const gatherW = gatherSize * 5 + gatherGap * 4;
      const gatherLeft = (w - gatherW) / 2;
      const gatherY = h * 0.5;

      tileEls.forEach((tile, i) => {
        if (!tile) return;
        const g = geometry[i];
        if (!g) return;

        const rowX = rowLeft + i * (rowSize + gap) + rowSize / 2;
        const gatherX =
          gatherLeft + i * (gatherSize + gatherGap) + gatherSize / 2;

        // Entrance, gather and release each get their own window, and the last
        // two are staggered so the tiles leave the row in order rather than
        // as a block.
        const enter = span(p, 0, 0.2 + i * 0.02);
        const gather = span(p, 0.22, 0.48);
        const release = span(p, 0.5 + i * 0.05, 0.78 + i * 0.05);

        const x = mix(mix(rowX, gatherX, gather), g.restX, release);
        const y = mix(mix(rowY, gatherY, gather), g.restY, release);
        const size = mix(mix(rowSize, gatherSize, gather), g.restSize, release);

        // Below the fold at p 0, so the row arrives rather than being there.
        const entryDrop = (1 - enter) * (h * 0.28);

        const scale = size / g.restSize;

        /*
         * A little rotation, resolving to zero as the tile seats.
         *
         * Pure translate-and-scale reads as five rectangles sliding on rails.
         * A few degrees, different per tile and unwinding on the way home, is
         * what makes them read as objects being carried rather than positions
         * being interpolated. The angles are hand-set rather than derived —
         * a formula would produce a pattern, and the point is that it does not
         * look patterned.
         */
        const spin = SPIN[i] * (1 - release) * enter;

        tile.style.transform = `translate3d(${x - g.restX}px, ${y - g.restY + entryDrop}px, 0) rotate(${spin.toFixed(2)}deg) scale(${scale})`;
        tile.style.opacity = String(enter);

        /* Published so the index can cancel it out. Everything inside the tile
           is scaled by the transform above, which is right for the photograph
           and wrong for the number: at row size a proportional badge grew to
           nearly 60px and became the subject of a tile whose subject is the
           picture. The index counter-scales in CSS and stays a constant mark. */
        tile.style.setProperty("--tile-scale", scale.toFixed(4));
      });

      // The sentence writes itself in once the tiles are on their way home.
      clauseEls.forEach((clause, i) => {
        if (!clause) return;
        const slot = REVEAL_ORDER.indexOf(i);
        const start = 0.66 + slot * 0.055;
        clause.style.opacity = String(span(p, start, start + 0.05));
      });
    };

    const kick = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(paint);
    };

    const remeasure = () => {
      measure();
      kick();
    };

    measure();
    paint();

    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", remeasure, { passive: true });

    // Web fonts land after first paint and change the slot positions, so the
    // geometry measured before they arrive is stale by a few pixels.
    document.fonts?.ready.then(remeasure).catch(() => {});

    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", remeasure);
      for (const tile of tileEls) {
        if (tile) {
          tile.style.transform = "";
          tile.style.opacity = "";
        }
      }
      for (const clause of clauseEls) {
        if (clause) clause.style.opacity = "";
      }
      if (backdropEl) {
        backdropEl.style.opacity = "";
        backdropEl.style.transform = "";
        backdropEl.style.visibility = "";
      }
      if (eyebrowEl) eyebrowEl.style.opacity = "";
    };
  }, []);

  /*
   * THE CROSS-FADE.
   *
   * All five photographs cycle behind the stage while the backdrop is still up,
   * which is the whole reason there are five of them and not one.
   *
   * Written straight to the DOM rather than held in state. Five images swapping
   * a data attribute every few seconds does not need a React render, and this
   * component already writes transforms outside React for the same reason —
   * mixing the two would mean one animation on the compositor and one going
   * through reconciliation.
   *
   * The tick is skipped entirely once the backdrop has scrolled away.
   * `backdropLive` is set by the driver, so the slideshow stops the moment the
   * image it belongs to is gone, rather than running for the life of the page.
   */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const imgs = plates.current;
    let at = 0;
    const id = window.setInterval(() => {
      if (!backdropLive.current) return;
      const from = at;
      at = (at + 1) % imgs.length;
      imgs.forEach((img, i) => {
        if (!img) return;
        // The outgoing plate is held opaque underneath while the incoming one
        // fades in over it, so coverage never drops — see the note in
        // systems.css.
        img.dataset.active = String(i === at);
        img.dataset.under = String(i === from);
      });
    }, 3600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="creveal" ref={frame}>
      <div className="creveal__stage" ref={stage}>
        {/*
          The opening frame: a full-bleed photograph that the first stretch of
          scroll lifts away. aria-hidden because the same five pictures are
          described where they matter — on the tiles inside the sentence — and
          announcing each of them twice would be worse than not announcing the
          backdrop at all.

          lazy on every plate: this section sits several screens down the
          homepage, so the browser fetches them on approach rather than
          competing with the hero for the first megabyte.
        */}
        <div className="creveal__backdrop" ref={backdrop} aria-hidden="true">
          {CLAUSES.map((clause, i) => (
            <img
              key={clause.wide}
              className="creveal__plate"
              src={clause.wide}
              alt=""
              width={1600}
              height={1000}
              loading="lazy"
              decoding="async"
              draggable={false}
              data-active={i === 0}
              ref={(el) => {
                plates.current[i] = el;
              }}
            />
          ))}
          <span className="creveal__veil" />
        </div>

        <p className="meta meta--signal creveal__eyebrow">Capabilities</p>

        <p className="creveal__line">
          {/*
            The tile is a SIBLING of the words, not a child of them, and that is
            load-bearing rather than tidy markup.

            Nested inside, the tile inherited the clause's animated opacity — so
            the driver fading a clause in from zero was also holding its tile
            invisible for the entire row and gather phases, and the effect
            simply did not appear. Opacity applies to a subtree; there is no
            opting a child out of its parent's.

            The tile still sits in the sentence's inline flow, which is what
            makes its resting position the right one to fly home to.
          */}
          {CLAUSES.map((clause, i) => (
            <span
              className="creveal__clause"
              key={clause.lead}
              data-accent={SERVICE_GROUPS[i]?.id}
            >
              <span
                className="creveal__tile"
                data-accent={SERVICE_GROUPS[i]?.id}
                ref={(el) => {
                  tiles.current[i] = el;
                }}
              >
                {/*
                  Not aria-hidden, and not decorative. These are the only
                  photographs on the site and each one is the subject of the
                  clause beside it, so the alt text describes what is in the
                  frame rather than repeating the sentence a screen reader has
                  just read.

                  eager, not lazy: the tiles start in a row at the foot of a
                  pinned stage and are the first thing the section animates. A
                  lazily-loaded tile would pop in mid-flight, and there are only
                  five of them at 640px.

                  The index rides on top rather than beside, because at rest the
                  tile is about a capital letter tall and there is no room for
                  two things.
                */}
                <img
                  className="creveal__img"
                  src={clause.src}
                  alt={clause.alt}
                  width={640}
                  height={640}
                  decoding="async"
                  draggable={false}
                />
              </span>{" "}
              <span
                className="creveal__words"
                ref={(el) => {
                  clauses.current[i] = el;
                }}
              >
                {/* The discipline is named in its own taxonomy colour, so the
                    finished sentence carries the same five hues the tiles do
                    and the pairing is legible without the numbers that used to
                    do that job. --color-primary-text is the contrast-safe
                    variant; three of the five accents fail as small text on
                    paper. */}
                <span className="creveal__lead">{clause.lead}</span>{" "}
                {clause.tail}
              </span>{" "}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}

/** Progress through [from, to], clamped to 0–1. */
function span(p: number, from: number, to: number) {
  if (to <= from) return p >= to ? 1 : 0;
  return Math.max(0, Math.min(1, (p - from) / (to - from)));
}

/** Linear interpolation. */
function mix(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
