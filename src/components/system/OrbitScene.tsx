/**
 * THE ORBIT — a real 3D scene, not an SVG of one.
 *
 * Three rings on genuinely different planes, each carrying satellites that
 * revolve around it in three dimensions, all inside one perspective that leans
 * toward the pointer. The difference from the flat SVG version is not
 * decorative: satellites pass behind the core and come back in front of it,
 * which is what makes it read as a system with an inside rather than a
 * diagram of one.
 *
 * Built from CSS 3D transforms rather than WebGL, deliberately:
 *
 *   - The homepage already owns a real-time WebGL environment. A second GL
 *     context on a service page would compete for the same budget and buy
 *     nothing the compositor cannot do.
 *   - Every element here is a div the browser composites on the GPU. There is
 *     no render loop, no canvas, no library, and nothing to hydrate.
 *   - It inherits the theme. The satellites take their colour from the same
 *     spectrum tokens as everything else, so the scene re-themes with the page
 *     instead of being an image pasted onto it.
 *
 * `preserve-3d` has to run unbroken from the scene down to the satellites —
 * any element in that chain that creates its own flattening context (overflow,
 * filter, opacity on the wrong node) collapses the whole thing to a flat ring.
 * That is why the glow lives outside the 3D chain rather than on the core.
 */

export type OrbitRing = {
  /** Radius in scene units. */
  r: number;
  /** How many satellites ride this ring. */
  n: number;
  /** Seconds per revolution. */
  dur: number;
  /** Ring plane tilt away from the core, in degrees. */
  tilt: number;
  /** Ring plane yaw, in degrees. */
  yaw: number;
  /** Which spectrum stop this ring's lit satellite takes. */
  hue: number;
  reverse?: boolean;
};

const RINGS: OrbitRing[] = [
  { r: 74, n: 3, dur: 26, tilt: 74, yaw: 0, hue: 1 },
  { r: 112, n: 5, dur: 38, tilt: 66, yaw: 32, hue: 3, reverse: true },
  { r: 150, n: 7, dur: 54, tilt: 80, yaw: -26, hue: 7 },
];

export default function OrbitScene({
  label,
  rings = RINGS,
}: {
  /** Screen-reader description. The scene itself is decorative. */
  label?: string;
  rings?: OrbitRing[];
}) {
  return (
    <div className="orbit" data-scene aria-hidden={label ? undefined : true}>
      {label && <span className="sr-only">{label}</span>}

      {/* Outside the 3D chain: a filter here would flatten everything below. */}
      <span className="orbit__glow" aria-hidden="true" />

      <div className="orbit__stage">
        <div className="orbit__core">
          <span className="orbit__core-i" />
        </div>

        {rings.map((ring, ri) => (
          <div
            className="orbit__ring"
            key={ri}
            style={
              {
                "--r": `${ring.r}px`,
                "--tilt": `${ring.tilt}deg`,
                "--yaw": `${ring.yaw}deg`,
                "--dur": `${ring.dur}s`,
                "--dir": ring.reverse ? "reverse" : "normal",
              } as React.CSSProperties
            }
          >
            <span className="orbit__band" />

            <div className="orbit__spin">
              {Array.from({ length: ring.n }, (_, i) => (
                <span
                  className="orbit__sat"
                  key={i}
                  style={
                    {
                      "--a": `${(i / ring.n) * 360}deg`,
                      "--c":
                        i === 0
                          ? `var(--c-${ring.hue})`
                          : `var(--c-${((ring.hue + i * 2) % 8) + 1})`,
                      "--lit": i === 0 ? 1 : 0.62,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
