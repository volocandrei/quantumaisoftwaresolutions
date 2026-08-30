import { useId, useState } from "react";

import type { Faq } from "../../data/faq";
import { Pending } from "./Primitives";

/**
 * FAQ ACCORDION
 *
 * Built on <button> + a region rather than <details>/<summary>, for one
 * specific reason: <details> cannot animate its own height, and the open/close
 * needs to feel like the rest of the site's motion rather than a browser
 * default snap.
 *
 * The height animation uses grid-template-rows 0fr → 1fr, which is the only
 * way to transition to an intrinsic height without measuring the DOM. The inner
 * element needs `min-height: 0` and `overflow: hidden` or the row refuses to
 * collapse — that pairing is the whole trick, and it is in styles/systems.css.
 *
 * `allowMultiple` defaults to false so the page never becomes a wall of open
 * text, but the FAQ page itself passes true because someone reading it linearly
 * should not have answers closing behind them.
 */
export default function FaqAccordion({
  items,
  allowMultiple = false,
}: {
  items: Faq[];
  allowMultiple?: boolean;
}) {
  const [open, setOpen] = useState<Set<string>>(new Set());
  const uid = useId();

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = allowMultiple ? new Set(prev) : new Set<string>();
      if (prev.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="faq">
      {items.map((item, i) => {
        const isOpen = open.has(item.id);
        return (
          <div
            className="faq__item"
            key={item.id}
            data-open={isOpen}
            data-reveal="rise"
            data-reveal-delay={String(Math.min(i, 6) * 45)}
          >
            <h3 className="faq__h">
              <button
                type="button"
                className="faq__q"
                aria-expanded={isOpen}
                aria-controls={`${uid}-${item.id}`}
                onClick={() => toggle(item.id)}
              >
                <span className="faq__idx">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="faq__text">{item.q}</span>
                <span className="faq__sign" aria-hidden="true">
                  <span />
                  <span />
                </span>
              </button>
            </h3>

            <div className="faq__body" id={`${uid}-${item.id}`} role="region">
              <div className="faq__inner">
                {item.a.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
                {item.needsFigure && (
                  <p className="faq__todo">
                    <Pending>Awaiting a real figure before launch</Pending>
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
