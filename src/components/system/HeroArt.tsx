/**
 * HERO ART
 *
 * Seven compositions, one per kind of page. The brief asks that every important
 * page have its own visual identity rather than a copy-pasted hero, and this is
 * the mechanism: same layout, same type, same chromatic language — different
 * diagram.
 *
 * All seven are procedural SVG rather than image assets, for three reasons.
 * They inherit `currentColor` and the accent tokens, so they re-theme with the
 * page rather than fighting it. They cost no network request, which matters
 * because the homepage already spends its budget on a WebGL scene. And they are
 * genuinely derived from the subject: the agent page gets a constellation
 * because agents are peers around a shared core, the automation page gets a
 * signal path because a workflow is a path, and the architecture page gets a
 * stack because a stack is what it is.
 *
 * Motion is CSS, defined in styles/systems.css, and every animation is dropped
 * under prefers-reduced-motion. Nothing here conveys information that is only
 * available through movement.
 */

import OrbitScene from "./OrbitScene";

export type ArtKind =
  "orbit" | "constellation" | "flow" | "stack" | "compass" | "frame" | "branch";

/* Deterministic PRNG so a given composition is identical on every render and
   between server prerender and hydration. */
function prng(seed: number) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/* ------------------------------------------------------------------ ORBIT */
/* LLM OS and anything that is a layer rather than a thing: a core with
   concentric shells, each holding satellites that belong to that shell. */
function Orbit() {
  const shells = [
    { r: 34, n: 3, dur: "38s", dir: 1 },
    { r: 54, n: 5, dur: "56s", dir: -1 },
    { r: 74, n: 7, dur: "78s", dir: 1 },
  ];

  return (
    <svg viewBox="0 0 200 200" className="art art--orbit" aria-hidden="true">
      <defs>
        <radialGradient id="orbit-core">
          <stop offset="0%" stopColor="var(--signal)" stopOpacity="0.85" />
          <stop offset="70%" stopColor="var(--signal)" stopOpacity="0.12" />
          <stop offset="100%" stopColor="var(--signal)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="100" cy="100" r="26" fill="url(#orbit-core)" />
      <circle cx="100" cy="100" r="7" fill="var(--signal)" />

      {shells.map((shell, si) => {
        const rand = prng(si + 3);
        return (
          <g key={shell.r}>
            <circle
              cx="100"
              cy="100"
              r={shell.r}
              fill="none"
              stroke="var(--edge-lit)"
              strokeWidth="0.75"
            />
            <g
              className="art__spin"
              style={{
                animationDuration: shell.dur,
                animationDirection: shell.dir === 1 ? "normal" : "reverse",
              }}
            >
              {Array.from({ length: shell.n }, (_, i) => {
                const a = (i / shell.n) * Math.PI * 2 + rand() * 0.5;
                const x = 100 + Math.cos(a) * shell.r;
                const y = 100 + Math.sin(a) * shell.r;
                return (
                  <rect
                    key={i}
                    x={x - 2.6}
                    y={y - 2.6}
                    width="5.2"
                    height="5.2"
                    rx="1"
                    fill={i === 0 ? `var(--c-${si * 2 + 2})` : "var(--steel)"}
                    opacity={i === 0 ? 0.95 : 0.5}
                  />
                );
              })}
            </g>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------------------------------------------------------- CONSTELLATION */
/* Agents: peers around a shared core, connected to it and sparsely to each
   other. The links are what makes it a system rather than seven tools. */
function Constellation() {
  const n = 7;
  const nodes = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const r = 62 + (i % 3) * 9;
    return { x: 100 + Math.cos(a) * r, y: 100 + Math.sin(a) * r, i };
  });

  return (
    <svg
      viewBox="0 0 200 200"
      className="art art--constellation"
      aria-hidden="true"
    >
      {/* Spokes to the core. Dashed and animated so the direction of authority
          — outward from the shared layer — is legible. */}
      {nodes.map((p) => (
        <line
          key={`s${p.i}`}
          x1="100"
          y1="100"
          x2={p.x}
          y2={p.y}
          stroke="var(--edge-lit)"
          strokeWidth="0.75"
          strokeDasharray="2 4"
          className="art__dash"
          style={{ animationDelay: `${p.i * -0.4}s` }}
        />
      ))}

      {/* Sparse peer links. Not every agent talks to every other one — that is
          the failure mode, not the design. */}
      {[
        [0, 2],
        [2, 4],
        [4, 6],
        [1, 5],
      ].map(([a, b]) => (
        <line
          key={`p${a}${b}`}
          x1={nodes[a].x}
          y1={nodes[a].y}
          x2={nodes[b].x}
          y2={nodes[b].y}
          stroke="var(--edge)"
          strokeWidth="0.6"
          opacity="0.7"
        />
      ))}

      <circle cx="100" cy="100" r="14" fill="var(--color-surface)" />
      <circle
        cx="100"
        cy="100"
        r="14"
        fill="none"
        stroke="var(--signal)"
        strokeWidth="1.25"
      />
      <circle cx="100" cy="100" r="4" fill="var(--signal)" />

      {nodes.map((p) => (
        <g
          key={`n${p.i}`}
          className="art__pulse"
          style={{ animationDelay: `${p.i * 0.55}s` }}
        >
          <circle cx={p.x} cy={p.y} r="9" fill="var(--color-surface)" />
          <circle
            cx={p.x}
            cy={p.y}
            r="9"
            fill="none"
            stroke={`var(--c-${(p.i % 8) + 1})`}
            strokeWidth="1.5"
          />
          <circle
            cx={p.x}
            cy={p.y}
            r="2.6"
            fill={`var(--c-${(p.i % 8) + 1})`}
          />
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------- FLOW */
/* Automation: a signal path with a travelling pulse and one visible branch,
   because a workflow without a branch is a script. */
function Flow() {
  const path = "M8 100 H52 L70 68 H112 L130 100 H192";
  const branch = "M70 68 L70 132 H130 L130 100";

  return (
    <svg viewBox="0 0 200 200" className="art art--flow" aria-hidden="true">
      <path
        d={branch}
        fill="none"
        stroke="var(--edge)"
        strokeWidth="1"
        strokeDasharray="3 5"
      />
      <path d={path} fill="none" stroke="var(--edge-lit)" strokeWidth="1.5" />

      {/* The travelling pulse. offset-path rather than an SVG animate element,
          so it inherits the reduced-motion switch with everything else. */}
      <circle
        r="3.5"
        fill="var(--signal)"
        className="art__travel"
        style={{ offsetPath: `path("${path}")` }}
      />

      {[
        { x: 52, y: 100, c: 1 },
        { x: 70, y: 68, c: 3 },
        { x: 112, y: 68, c: 5 },
        { x: 130, y: 100, c: 6 },
        { x: 130, y: 132, c: 8 },
      ].map((p, i) => (
        <g key={i}>
          <rect
            x={p.x - 7}
            y={p.y - 7}
            width="14"
            height="14"
            rx="3"
            fill="var(--color-surface)"
            stroke={`var(--c-${p.c})`}
            strokeWidth="1.5"
          />
          <rect
            x={p.x - 2}
            y={p.y - 2}
            width="4"
            height="4"
            rx="1"
            fill={`var(--c-${p.c})`}
          />
        </g>
      ))}

      <circle cx="8" cy="100" r="3.5" fill="var(--steel)" />
      <path
        d="M186 94 l6 6 -6 6"
        fill="none"
        stroke="var(--signal)"
        strokeWidth="1.5"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ STACK */
/* Architecture and technology: bands in shallow isometric, with a request
   descending and cross-cutting rails beside them. */
function Stack() {
  const rows = 7;

  return (
    <svg viewBox="0 0 200 200" className="art art--stack" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => {
        const y = 34 + i * 20;
        const inset = Math.abs(i - (rows - 1) / 2) * 3;
        return (
          <g
            key={i}
            className="art__band"
            style={{ animationDelay: `${i * 0.16}s` }}
          >
            <path
              d={`M${34 + inset} ${y} L${100} ${y - 9} L${166 - inset} ${y} L${100} ${y + 9} Z`}
              fill="var(--color-surface-elevated)"
              stroke={i === 2 ? "var(--signal)" : "var(--edge-lit)"}
              strokeWidth={i === 2 ? 1.5 : 0.75}
            />
          </g>
        );
      })}

      {/* The descent. One dashed line through every tier. */}
      <line
        x1="100"
        y1="22"
        x2="100"
        y2="178"
        stroke="var(--signal)"
        strokeWidth="1"
        strokeDasharray="3 6"
        className="art__dash"
      />

      {/* Cross-cutting rails: security, observability, evaluation, governance. */}
      {[24, 176].map((x, i) => (
        <line
          key={x}
          x1={x}
          y1="30"
          x2={x}
          y2="170"
          stroke={`var(--c-${i === 0 ? 2 : 7})`}
          strokeWidth="1.5"
          opacity="0.55"
        />
      ))}
    </svg>
  );
}

/* ---------------------------------------------------------------- COMPASS */
/* Consulting and strategy: a readiness plot. Axes with a scored polygon —
   deliberately uneven, because an even one would be a claim. */
function Compass() {
  const axes = 6;
  const scores = [0.82, 0.44, 0.66, 0.35, 0.74, 0.55];
  const pt = (i: number, r: number) => {
    const a = (i / axes) * Math.PI * 2 - Math.PI / 2;
    return [100 + Math.cos(a) * r, 100 + Math.sin(a) * r] as const;
  };

  const poly = scores.map((s, i) => pt(i, 26 + s * 56).join(",")).join(" ");

  return (
    <svg viewBox="0 0 200 200" className="art art--compass" aria-hidden="true">
      {[30, 52, 74].map((r) => (
        <polygon
          key={r}
          points={Array.from({ length: axes }, (_, i) =>
            pt(i, r).join(","),
          ).join(" ")}
          fill="none"
          stroke="var(--edge)"
          strokeWidth="0.6"
        />
      ))}

      {Array.from({ length: axes }, (_, i) => {
        const [x, y] = pt(i, 84);
        return (
          <line
            key={i}
            x1="100"
            y1="100"
            x2={x}
            y2={y}
            stroke="var(--edge)"
            strokeWidth="0.6"
          />
        );
      })}

      <polygon
        points={poly}
        fill="var(--signal-wash)"
        stroke="var(--signal)"
        strokeWidth="1.5"
        className="art__draw"
      />

      {scores.map((s, i) => {
        const [x, y] = pt(i, 26 + s * 56);
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="3"
            fill={`var(--c-${(i % 8) + 1})`}
          />
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ FRAME */
/* Software and product: nested interface frames, the outer one holding a
   header rule and a content grid. A product, drawn as a product. */
function Frame() {
  return (
    <svg viewBox="0 0 200 200" className="art art--frame" aria-hidden="true">
      {[
        { x: 30, y: 40, w: 140, h: 104, o: 0.25 },
        { x: 22, y: 52, w: 140, h: 104, o: 0.5 },
      ].map((f, i) => (
        <rect
          key={i}
          x={f.x}
          y={f.y}
          width={f.w}
          height={f.h}
          rx="6"
          fill="var(--color-surface)"
          stroke="var(--edge-lit)"
          strokeWidth="1"
          opacity={f.o}
        />
      ))}

      <g className="art__lift">
        <rect
          x="14"
          y="64"
          width="140"
          height="104"
          rx="6"
          fill="var(--color-surface-elevated)"
          stroke="var(--signal)"
          strokeWidth="1.5"
        />
        <line
          x1="14"
          y1="80"
          x2="154"
          y2="80"
          stroke="var(--edge-lit)"
          strokeWidth="1"
        />
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={24 + i * 8}
            cy="72"
            r="2"
            fill={`var(--c-${i * 2 + 1})`}
          />
        ))}

        {Array.from({ length: 9 }, (_, i) => (
          <rect
            key={i}
            x={24 + (i % 3) * 44}
            y={92 + Math.floor(i / 3) * 24}
            width={i % 3 === 2 ? 26 : 36}
            height="10"
            rx="2"
            fill="var(--edge-lit)"
            opacity={i === 4 ? 0 : 0.7}
          />
        ))}
        <rect
          x="68"
          y="140"
          width="36"
          height="10"
          rx="2"
          fill="var(--signal)"
        />
      </g>
    </svg>
  );
}

/* ----------------------------------------------------------------- BRANCH */
/* FAQ and decisions: a question descending into branches that resolve. */
function Branch() {
  const links = [
    "M100 30 V60 M100 60 H50 V88 M100 60 H150 V88",
    "M50 88 V116 M50 116 H26 V144 M50 116 H74 V144",
    "M150 88 V116 M150 116 H126 V144 M150 116 H174 V144",
  ];

  return (
    <svg viewBox="0 0 200 200" className="art art--branch" aria-hidden="true">
      {links.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke="var(--edge-lit)"
          strokeWidth="1"
          strokeDasharray="200"
          className="art__trace"
          style={{ animationDelay: `${i * 0.35}s` }}
        />
      ))}

      <circle
        cx="100"
        cy="24"
        r="8"
        fill="var(--color-surface)"
        stroke="var(--signal)"
        strokeWidth="1.5"
      />
      <circle cx="100" cy="24" r="2.5" fill="var(--signal)" />

      {[
        { x: 50, y: 88, c: 2 },
        { x: 150, y: 88, c: 6 },
      ].map((p) => (
        <rect
          key={p.x}
          x={p.x - 7}
          y={p.y - 7}
          width="14"
          height="14"
          rx="3"
          fill="var(--color-surface)"
          stroke={`var(--c-${p.c})`}
          strokeWidth="1.5"
          transform={`rotate(45 ${p.x} ${p.y})`}
        />
      ))}

      {[26, 74, 126, 174].map((x, i) => (
        <g
          key={x}
          className="art__pulse"
          style={{ animationDelay: `${i * 0.4}s` }}
        >
          <circle
            cx={x}
            cy="152"
            r="7"
            fill="var(--color-surface)"
            stroke={`var(--c-${i * 2 + 1})`}
            strokeWidth="1.5"
          />
          <path
            d={`M${x - 3} 152 l2 2.5 4 -5`}
            fill="none"
            stroke={`var(--c-${i * 2 + 1})`}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  );
}

const ART: Record<ArtKind, () => React.JSX.Element> = {
  orbit: Orbit,
  constellation: Constellation,
  flow: Flow,
  stack: Stack,
  compass: Compass,
  frame: Frame,
  branch: Branch,
};

export default function HeroArt({ kind }: { kind: ArtKind }) {
  // `orbit` is the one composition that is genuinely spatial rather than
  // diagrammatic — a layer with things moving inside it — so it renders as a
  // real CSS-3D scene instead of an SVG of one. The SVG version above is kept
  // as the reduced-motion and coarse-pointer resting state's sibling, but the
  // 3D scene degrades to a still image on its own, so it is simply used.
  if (kind === "orbit") {
    return (
      <div className="artwrap artwrap--3d" data-art="orbit">
        <OrbitScene label="A core intelligence layer with three orbiting shells of services." />
      </div>
    );
  }

  const Art = ART[kind];
  return (
    <div className="artwrap" data-art={kind}>
      <span className="artwrap__glow" aria-hidden="true" />
      <Art />
    </div>
  );
}
