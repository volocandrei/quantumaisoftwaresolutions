import type { Phase } from "../../data/serviceDepth";
import { SurfaceGlow } from "./GlowingEffect";

/**
 * ENGAGEMENT PHASES
 *
 * The "how does it work" block on every service page. Four phases, each with
 * what it produces.
 *
 * The `produces` line is doing the real work. A process diagram with four
 * labelled arrows says nothing a client can hold anyone to; naming the artefact
 * each phase hands over turns it into something closer to a contract. It is
 * also the honest constraint on us — a phase that cannot name its output is a
 * phase that has not been thought through.
 *
 * Numbering is used here because these genuinely are a sequence with
 * dependencies: phase three cannot start before phase two has produced its
 * artefact. Elsewhere on the site, lists that are not sequences are not
 * numbered.
 */
export default function Phases({ phases }: { phases: Phase[] }) {
  return (
    <ol className="phases">
      {phases.map((p, i) => (
        <li
          className="phase has-glow"
          data-tilt
          key={p.n}
          data-reveal="rise"
          data-reveal-delay={String(i * 70)}
        >
          <SurfaceGlow />
          <span className="phase__n">{p.n}</span>
          <span className="phase__name">{p.name}</span>
          <span className="phase__body">{p.body}</span>
          <span className="phase__out">
            <span className="phase__out-k">Produces</span>
            {p.produces}
          </span>
        </li>
      ))}
    </ol>
  );
}
