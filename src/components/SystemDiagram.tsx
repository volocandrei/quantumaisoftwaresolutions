import { useState } from "react";

import type { SystemSpec } from "../data/systems";

/**
 * THE SIGNATURE INTERACTION
 *
 * A living architecture diagram. Four flagship pages use it — LLM OS, AI
 * Consulting, AI Agents, AI Automation — each with different content but the
 * same argument shape: a sequence of layers, each a real engineering concern.
 *
 * Implementation notes:
 *
 * - The spine and its connectors are CSS, not SVG. Nodes sit in an equal-height
 *   grid, so the lit fraction is computable from the active index alone. Drawing
 *   it in SVG would require measuring the DOM on every resize to gain nothing.
 *
 * - Nodes are real <button>s in a list. The whole diagram is operable from the
 *   keyboard with Tab and Enter, and arrow keys move between layers the way a
 *   listbox does.
 *
 * - Selection is hover *and* click. Hover makes exploration effortless on a
 *   pointer; click makes it possible without one, and pins the selection so the
 *   detail pane can be read without keeping the cursor still.
 */
export default function SystemDiagram({ spec }: { spec: SystemSpec }) {
  const [active, setActive] = useState(0);
  const node = spec.nodes[active];

  // Centre of the active row as a fraction of the whole column.
  const litFraction = ((active + 0.5) / spec.nodes.length) * 100;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      setActive((i) => (i + 1) % spec.nodes.length);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      setActive((i) => (i - 1 + spec.nodes.length) % spec.nodes.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(spec.nodes.length - 1);
    }
  };

  return (
    <>
      <p className="meta" style={{ marginTop: "var(--s-6)" }}>
        {spec.caption}
      </p>

      <div className="diagram" data-reveal="settle">
        <div className="dgraph">
          <div className="dgraph__spine" aria-hidden="true">
            <span
              className="dgraph__spine-lit"
              style={{ height: `${litFraction}%` }}
            />
          </div>

          <div
            className="dgraph__rows"
            role="listbox"
            aria-label={spec.label}
            aria-activedescendant={`dnode-${node.id}`}
            tabIndex={0}
            onKeyDown={onKeyDown}
          >
            {spec.nodes.map((n, i) => (
              <button
                key={n.id}
                id={`dnode-${n.id}`}
                type="button"
                role="option"
                aria-selected={i === active}
                className="dnode"
                data-active={i === active}
                data-reached={i <= active}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                tabIndex={-1}
              >
                <span className="dnode__idx">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="dnode__name">{n.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* aria-live so keyboard users hear the pane change as they move. */}
        <div className="dpane" aria-live="polite">
          <p className="meta meta--signal">
            {String(active + 1).padStart(2, "0")} — {spec.label}
          </p>
          <h3 className="dpane__title">{node.name}</h3>
          <p className="meta" style={{ marginTop: "var(--s-3)" }}>
            {node.role}
          </p>
          <p className="dpane__body">{node.body}</p>

          <ul className="dpane__list">
            {node.contains.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
