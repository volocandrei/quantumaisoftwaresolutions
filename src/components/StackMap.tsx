import { useState } from "react";

import { RAILS, TIERS } from "../data/stack";

/**
 * THE STACK MAP — the deepest diagram on the site.
 *
 * Nine tiers with a request descending through them and a response returning,
 * plus four cross-cutting rails that touch every tier.
 *
 * Deliberately not the same component as SystemDiagram. That one models a
 * sequence of peer layers explored one at a time; this models a stack, and the
 * difference shows in what it can express — the down/up pair on each tier, and
 * the `fails` line, which is the actual reason to read the page. Nine boxes are
 * free. Naming what goes wrong inside each one is the content.
 *
 * The rails are separate because they are not tiers. Rendering them as more
 * boxes in the same column would state something false about the architecture:
 * security is not a step between agents and tools, it is a property of every
 * step. They sit beside the stack and are selected independently.
 */
export default function StackMap() {
  const [tier, setTier] = useState(0);
  const [rail, setRail] = useState<string | null>(null);

  const active = TIERS[tier];
  const activeRail = rail ? RAILS.find((r) => r.id === rail) : null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = TIERS.length - 1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      setTier((i) => (i === last ? 0 : i + 1));
      setRail(null);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      setTier((i) => (i === 0 ? last : i - 1));
      setRail(null);
    } else if (e.key === "Home") {
      e.preventDefault();
      setTier(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setTier(last);
    }
  };

  return (
    <div className="stackmap" data-reveal="settle">
      <div className="stackmap__frame">
        <div
          className="tiers"
          data-scene
          role="listbox"
          aria-label="Architecture tiers"
          aria-activedescendant={`tier-${active.id}`}
          tabIndex={0}
          onKeyDown={onKeyDown}
        >
          {/* The 3D chain needs its own element: `perspective` lives on .tiers
              and `transform-style: preserve-3d` on this one. Putting both on a
              single node makes the perspective apply to the node's own
              transform rather than to its children, and the stack collapses
              flat. */}
          <div className="tiers__inner">
            {TIERS.map((t, i) => (
              <button
                key={t.id}
                id={`tier-${t.id}`}
                type="button"
                role="option"
                aria-selected={i === tier && !rail}
                className="tier"
                data-active={i === tier && !rail}
                tabIndex={-1}
                onMouseEnter={() => {
                  setTier(i);
                  setRail(null);
                }}
                onFocus={() => setTier(i)}
                onClick={() => {
                  setTier(i);
                  setRail(null);
                }}
                style={{ "--depth": i } as React.CSSProperties}
              >
                <span className="tier__n">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="tier__name">{t.name}</span>
                <span className="tier__role">{t.role}</span>
                <span className="tier__flow" aria-hidden="true">
                  <span className="tier__down">↓ {t.down}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="rails" role="group" aria-label="Cross-cutting concerns">
          <p className="rails__label">Touches every tier</p>
          {RAILS.map((r, i) => (
            <button
              key={r.id}
              type="button"
              className="railbtn"
              data-active={rail === r.id}
              aria-pressed={rail === r.id}
              onClick={() => setRail(rail === r.id ? null : r.id)}
              onMouseEnter={() => setRail(r.id)}
              style={
                { "--rail-c": `var(--c-${i * 2 + 1})` } as React.CSSProperties
              }
            >
              <span className="railbtn__bar" aria-hidden="true" />
              {r.name}
            </button>
          ))}
        </div>
      </div>

      <div className="stackmap__pane" aria-live="polite">
        {activeRail ? (
          <>
            <p className="meta meta--signal">
              Cross-cutting — {activeRail.role}
            </p>
            <h3 className="dpane__title">{activeRail.name}</h3>
            <p className="dpane__body">{activeRail.body}</p>
            <ul className="dpane__list">
              {activeRail.touches.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <p className="meta meta--signal">
              Tier {String(tier + 1).padStart(2, "0")} — {active.role}
            </p>
            <h3 className="dpane__title">{active.name}</h3>
            <p className="dpane__body">{active.body}</p>

            <ul className="dpane__list">
              {active.holds.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>

            <div className="tierflow">
              <p>
                <span className="meta meta--signal">Down</span>
                {active.down}
              </p>
              <p>
                <span className="meta meta--signal">Up</span>
                {active.up}
              </p>
            </div>

            <p className="tierfail">
              <span className="meta meta--signal">How this tier fails</span>
              {active.fails}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
