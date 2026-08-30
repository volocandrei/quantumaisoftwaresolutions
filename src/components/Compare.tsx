import { APPROACHES } from "../data/doctrine";
import { SurfaceGlow } from "./system/GlowingEffect";

/**
 * THE HONEST COMPARISON
 *
 * Three things a company can actually do about AI, presented side by side with
 * real strengths and real costs for each.
 *
 * Nothing here is highlighted as the recommended column, and that is the whole
 * design. A comparison table where one option is visually the winner is an
 * advertisement wearing a table's clothes, and a technical reader identifies it
 * instantly — at which point the credibility of every other claim on the page
 * drops with it.
 *
 * The "build nothing yet" column is first rather than buried, because it is
 * genuinely the right answer more often than the industry admits, and putting
 * it in position one is the cheapest way to demonstrate that the other two
 * columns can be trusted.
 *
 * The `tenth` row is the argument that actually matters and it is stated as a
 * shape rather than a number: we have not measured your tenth use case and
 * inventing a percentage would undo everything the neutral layout bought.
 */
export default function Compare() {
  return (
    <div className="cmp">
      {APPROACHES.map((a, i) => (
        <article
          className="cmp__col has-glow"
          key={a.id}
          data-tilt
          data-reveal="rise"
          data-reveal-delay={String(i * 80)}
        >
          <SurfaceGlow />
          <header className="cmp__head">
            <span className="cmp__n">
              Option {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="cmp__name">{a.name}</h3>
            <p className="cmp__line">{a.line}</p>
          </header>

          <div className="cmp__body">
            <p className="meta meta--signal">What it gets you</p>
            <ul className="cmp__list cmp__list--pro">
              {a.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>

            <p className="meta meta--signal">What it costs you</p>
            <ul className="cmp__list cmp__list--con">
              {a.weaknesses.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>

          <footer className="cmp__foot">
            <p className="cmp__right">
              <span className="meta meta--signal">Choose this if</span>
              {a.right}
            </p>
            <p className="cmp__tenth">
              <span className="cmp__tenth-k">Cost of the tenth use case</span>
              {a.tenth}
            </p>
          </footer>
        </article>
      ))}
    </div>
  );
}
