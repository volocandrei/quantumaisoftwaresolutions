import { useRef, useState } from "react";
import { Link } from "react-router-dom";

// Subpath import rather than the "@designcodeio/threeui" barrel. The barrel
// re-exports all 100 components; importing it made the build 10x slower and
// emitted sRGBEncoding warnings from renderers this site never uses.
import { SylvaHero } from "@designcodeio/threeui/components/SylvaHero";

import { usePointer } from "../lib/usePointer";
import { hasWebGL } from "../lib/webgl";
import { Arrow, Mask } from "./system/Primitives";

/**
 * THE HERO
 *
 * The 3D is the world. Everything else on this screen is ours.
 *
 * SylvaHero ships as a complete landing page for another brand, rendered as DOM
 * inside a sandboxed iframe. scripts/prepare-hero.mjs hides that entire DOM
 * layer and grades the remaining canvas for tone and form, which leaves a
 * real-time environment and nothing else. See that script for why the
 * component's own `primaryColor` prop could not do this job.
 *
 * The colour is applied out here, in three layers that stack over the render:
 * a duotone on .hero__world, the aurora field, and a scrim weighted toward the
 * type column. The reason for that division — and it is the interesting part of
 * this component — is in the DUOTONE comment in components.css.
 *
 * The parallax is written as CSS custom properties by usePointer rather than
 * held in React state — at 60fps a state update per pointer move would
 * re-render this whole subtree for a transform the compositor can do alone.
 */
/** The five service groups, in the order the navigation uses them. Each
 *  carries its category colour, which is the quiet bridge between the site
 *  taxonomy and the colour system. */
const COORDS = [
  { id: "intelligence", label: "01 / Intelligence" },
  { id: "software", label: "02 / Software" },
  { id: "experience", label: "03 / Experience" },
  { id: "growth", label: "04 / Growth" },
  { id: "continuous", label: "05 / Continuous" },
];

export default function Hero() {
  const worldRef = useRef<HTMLDivElement>(null);
  usePointer(worldRef);

  /*
   * Asked once, during the first render, so the fallback is what paints rather
   * than what replaces something. Deciding in an effect would mount the frame,
   * start the 600KB download, and only then swap it out — a flash of empty sky
   * on exactly the machines least able to absorb the wasted fetch.
   *
   * The lazy initialiser form matters: useState(hasWebGL()) would run the probe
   * on every render and throw away the result.
   */
  const [sceneLive] = useState(hasWebGL);

  return (
    <section
      className="hero"
      aria-labelledby="hero-title"
      data-scene={sceneLive ? "live" : "unavailable"}
    >
      <div className="hero__world" ref={worldRef} aria-hidden="true">
        {/*
         * No frame at all when the browser cannot draw it. The world layer
         * paints a chromatic field instead — see the FALLBACK note in
         * components.css for why it is a colour field rather than an imitation
         * of the terrain.
         */}
        {sceneLive && <SylvaHero style={{ height: "100%" }} />}
      </div>

      {/*
        THE AURORA IS GONE FROM THE HERO, and it took the entry flash with it.

        It was three blurred lobes over the scene with mix-blend-mode:
        soft-light. A blend mode composites against whatever the group has
        already painted — and for the first two seconds of a cold load the
        group has painted nothing, because the iframe is still booting and the
        canvas inside it sits at opacity 0 until the scene declares itself
        ready. Blending a saturated blue against an empty backdrop resolves to
        near black, so the page opened with a dark wash sweeping in from the
        right and then cleared once the render arrived. Measured on a cold GPU
        load: mean frame luminance 0.97 at 307ms, 0.33 at 846ms, back to 0.90
        by 3.1s. Removing this element removes that frame entirely.

        It was also the last thing standing between the reader and the world.
        Once the canvas grade came off, the same soft-light lobes stopped
        reading as coloured air and started reading as haze over a photograph —
        which is exactly what they were.

        The aurora is unchanged everywhere else on the site. On a content band
        it sits on white and is colour in empty space; here it sat on an image.
      */}

      {/* The world is graded bright and carries real colour now, which is
          exactly what a black headline cannot sit on unprotected. The scrim is
          weighted to the type column rather than applied evenly, so it buys
          that legibility without flattening the right half of the scene. */}
      <div className="hero__scrim" />

      <div className="shell hero__inner">
        <div className="hero__label">
          <span className="chroma-badge chroma">
            <span className="chip__dot chip__dot--live" />
            System online
          </span>
          <p className="meta">Intelligent systems / Software / Automation</p>
        </div>

        <Mask as="h1" className="hero__title" id="hero-title">
          Build what <em className="chroma-text">intelligence</em> makes
          possible.
        </Mask>

        <div className="hero__grid">
          <div>
            <p
              className="hero__copy"
              data-reveal="rise"
              data-reveal-delay="180"
            >
              We design and engineer AI systems, intelligent software and
              automation that turn complex operations into scalable advantage —
              and we hand them over running.
            </p>

            <div className="actions" data-reveal="rise" data-reveal-delay="280">
              <Link to="/services" className="btn chroma btn--chromatic">
                Explore our capabilities
                <Arrow />
              </Link>
              <Link to="/contact" className="btn">
                Start a project
                <Arrow />
              </Link>
            </div>
          </div>

          <div
            className="hero__panel"
            data-reveal="settle"
            data-reveal-delay="380"
          >
            <div className="readout">
              <span className="readout__k">Intelligence layer</span>
              <span className="readout__v">LLM OS</span>
            </div>
            <div className="readout">
              <span className="readout__k">Engagement floor</span>
              <span className="readout__v">Evaluation first</span>
            </div>
            <div className="readout">
              <span className="readout__k">Handoff</span>
              <span className="readout__v">Your team owns it</span>
            </div>
          </div>
        </div>

        <div className="hero__foot">
          <div className="hero__coords">
            {COORDS.map((c) => (
              <span className="micro" key={c.id} data-accent={c.id}>
                {c.label}
              </span>
            ))}
          </div>
          <span className="micro">Scroll to enter</span>
        </div>
      </div>
    </section>
  );
}
