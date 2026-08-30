import { useState } from "react";

import { AGENTS } from "../data/agents";
import type { Agent } from "../data/agents";
import { SurfaceGlow } from "./system/GlowingEffect";

/**
 * THE AGENT CONSTELLATION
 *
 * Seven cards over one detail drawer. The card face carries the role; opening
 * one reveals the five-part anatomy — capabilities, inputs, tools, outputs, and
 * the run itself.
 *
 * Two decisions worth recording.
 *
 * Hover reveals a peek; click opens the drawer. The brief asks for hover to
 * reveal more, and it does — but hover cannot be the only route to the full
 * content, because on a touch device there is no hover and on a keyboard there
 * is only focus. So hover and focus both surface the peek, and the drawer is
 * reachable by click, Enter and Space alike.
 *
 * The anatomy is four columns rather than an accordion because the comparison
 * across them is the point: an agent whose tools column is long and whose
 * escalation line is short is a badly designed agent, and that should be
 * visible at a glance.
 */

function Column({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="anat__col">
      <p className="meta meta--signal">{title}</p>
      <ul className="anat__list">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}

function Detail({ agent }: { agent: Agent }) {
  return (
    <div className="anat" key={agent.id} data-accent={agent.accent}>
      <div className="anat__head">
        <div>
          <p className="meta meta--signal">{agent.role}</p>
          <h3 className="anat__title">{agent.name}</h3>
        </div>
        <p className="anat__body">{agent.body}</p>
      </div>

      <div className="anat__grid">
        <Column title="Decides" items={agent.capabilities} />
        <Column title="Reads" items={agent.inputs} />
        <Column title="May call" items={agent.tools} />
        <Column title="Produces" items={agent.outputs} />
      </div>

      <div className="anat__run">
        <p className="meta meta--signal">One run, start to finish</p>
        <ol className="runline">
          {agent.workflow.map((step, i) => (
            <li key={i} className="runline__step">
              <span className="runline__n">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="runline__t">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <p className="anat__stop">
        <span className="meta meta--signal">Stops and asks a person when</span>
        {agent.escalation}
      </p>
    </div>
  );
}

export default function AgentConstellation() {
  const [openId, setOpenId] = useState<string>(AGENTS[0].id);
  const open = AGENTS.find((a) => a.id === openId) ?? AGENTS[0];

  return (
    <>
      <div className="agrid">
        {AGENTS.map((agent, i) => (
          <button
            key={agent.id}
            type="button"
            className="acard has-glow"
            data-tilt
            data-accent={agent.accent}
            data-open={agent.id === openId}
            aria-expanded={agent.id === openId}
            aria-controls="agent-detail"
            onClick={() => setOpenId(agent.id)}
            data-reveal="rise"
            data-reveal-delay={String(i * 60)}
          >
            <SurfaceGlow />
            <span className="acard__idx">{String(i + 1).padStart(2, "0")}</span>
            <span className="acard__name">{agent.name}</span>
            <span className="acard__role">{agent.role}</span>
            <span className="acard__short">{agent.short}</span>

            {/* The peek. Height-collapsed until hover or focus.
                Exactly one child, and that is load-bearing: the collapse works
                by transitioning a single grid row from 0fr to 1fr, and a second
                child would land in an implicit `auto` row that the 0fr never
                touches — which renders every card permanently expanded. */}
            <span className="acard__peek">
              <span className="acard__peek-i">
                <span className="acard__peek-k">Decides</span>
                <span className="acard__peek-v">
                  {agent.capabilities.slice(0, 2).join(" · ")}
                </span>
              </span>
            </span>
          </button>
        ))}
      </div>

      <div id="agent-detail" aria-live="polite">
        <Detail agent={open} />
      </div>
    </>
  );
}
