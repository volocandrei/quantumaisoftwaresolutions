import { useState } from "react";

import { FLOWS, STAGE_LABEL } from "../data/flows";
import type { Flow } from "../data/flows";

/**
 * THE WORKFLOW DIAGRAM
 *
 * Six automation patterns, drawn as typed signal paths. Pick a flow with the
 * tabs, then a stage on the rail.
 *
 * The stage `kind` is the reason this teaches anything. Source, judgement,
 * branch, effect and destination each render differently, so the shape of a
 * flow is readable before a single label is: three judgements in a row is a
 * design that has not been thought through, and you can see it from across the
 * room. A diagram where every node looks the same conveys sequence and nothing
 * else.
 *
 * The rail is horizontal on desktop and vertical on mobile — not stacked, which
 * would lose the sense of a path, but rotated, which keeps it.
 */

function StageRail({
  flow,
  active,
  onSelect,
}: {
  flow: Flow;
  active: number;
  onSelect: (i: number) => void;
}) {
  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = flow.stages.length - 1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      onSelect(active === last ? 0 : active + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      onSelect(active === 0 ? last : active - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      onSelect(0);
    } else if (e.key === "End") {
      e.preventDefault();
      onSelect(last);
    }
  };

  return (
    <div
      className="rail-flow"
      role="listbox"
      aria-label={`${flow.name} stages`}
      aria-activedescendant={`stage-${flow.id}-${active}`}
      tabIndex={0}
      onKeyDown={onKeyDown}
      style={{ "--stage-count": flow.stages.length } as React.CSSProperties}
    >
      <span className="rail-flow__track" aria-hidden="true">
        <span
          className="rail-flow__lit"
          style={
            {
              "--lit": `${((active + 1) / flow.stages.length) * 100}%`,
            } as React.CSSProperties
          }
        />
        <span className="rail-flow__pulse" />
      </span>

      {flow.stages.map((stage, i) => (
        <button
          key={i}
          id={`stage-${flow.id}-${i}`}
          type="button"
          role="option"
          aria-selected={i === active}
          className="fstage"
          data-kind={stage.kind}
          data-active={i === active}
          data-reached={i <= active}
          tabIndex={-1}
          onMouseEnter={() => onSelect(i)}
          onFocus={() => onSelect(i)}
          onClick={() => onSelect(i)}
        >
          <span className="fstage__mark" aria-hidden="true" />
          <span className="fstage__kind">{STAGE_LABEL[stage.kind]}</span>
          <span className="fstage__name">{stage.name}</span>
        </button>
      ))}
    </div>
  );
}

export default function WorkflowDiagram({
  only,
}: {
  /** Restrict to one flow — used where a service page wants a single example. */
  only?: string;
}) {
  const flows = only ? FLOWS.filter((f) => f.id === only) : FLOWS;
  const [flowId, setFlowId] = useState(flows[0].id);
  const [stage, setStage] = useState(0);

  const flow = flows.find((f) => f.id === flowId) ?? flows[0];
  const current = flow.stages[Math.min(stage, flow.stages.length - 1)];

  return (
    <div className="flowbox" data-reveal="settle">
      {flows.length > 1 && (
        <div className="ftabs" role="tablist" aria-label="Workflow patterns">
          {flows.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={f.id === flowId}
              className="ftab"
              data-active={f.id === flowId}
              onClick={() => {
                setFlowId(f.id);
                setStage(0);
              }}
            >
              {f.name}
            </button>
          ))}
        </div>
      )}

      <div className="flowbox__ba">
        <div className="ba">
          <p className="meta meta--signal">Today</p>
          <p className="ba__t">{flow.before}</p>
        </div>
        <div className="ba ba--after">
          <p className="meta meta--signal">After</p>
          <p className="ba__t">{flow.after}</p>
        </div>
      </div>

      <StageRail flow={flow} active={stage} onSelect={setStage} />

      <div className="fdetail" aria-live="polite">
        <div>
          <p className="meta meta--signal">
            {STAGE_LABEL[current.kind]} — stage {stage + 1} of{" "}
            {flow.stages.length}
          </p>
          <h3 className="fdetail__title">{current.name}</h3>
          <p className="fdetail__body">{current.detail}</p>
        </div>

        <div className="fdetail__risk">
          <p className="meta meta--signal">What usually breaks</p>
          <p>{flow.risk}</p>
        </div>
      </div>
    </div>
  );
}
