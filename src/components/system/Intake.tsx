import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  GROUP_ART,
  SERVICE_GROUPS,
  groupOf,
  servicesInGroup,
} from "../../data/services";
import type { ServiceGroupId } from "../../data/services";
import { t } from "../../i18n/chrome";
import { enquiryHref, intentsForGroups } from "../../lib/enquiry";
import { useTypeGate, useTypewriter } from "../../lib/useTypewriter";
import { Arrow } from "./Primitives";

/**
 * THE INTAKE SELECTOR
 *
 * The last thing on the homepage before the close. A typed question, five
 * stages to choose from, and a banner that turns the choice into a link.
 *
 * ── WHY IT IS NOT A SECOND CONTACT FORM ─────────────────────────────────────
 *
 * There is already an enquiry form on /contact with exactly this question at
 * the top of it. Putting a copy here would mean two vocabularies to keep in
 * step, and a visitor who fills one in only to meet the other on the next
 * screen. So this selects and hands off: the stages become intents (see
 * GROUP_INTENTS in lib/enquiry.ts), the intents travel in the URL, and the form
 * opens with those boxes already ticked. One question, asked once.
 *
 * ── WHAT THE PICTURE IS DOING ───────────────────────────────────────────────
 *
 * The plate shows the artwork for whichever stage the cursor or the keyboard is
 * currently on, and the whole section takes that stage's accent with it. That
 * is the reason this is a section rather than a row of buttons: hovering the
 * five choices is how you find out what they are, and the reader gets the
 * answer in colour before reading a word of it.
 *
 * The five images are stacked and cross-faded rather than swapped on one `src`,
 * because swapping a src decodes on demand and the first pass along the row
 * would flash. All five are the plates already used on /services, so they are
 * warm in the cache for anyone who arrived here from that page.
 */

/** The question, typed. Two lines by construction — see .intake__title. */
const HEADLINE = "What sort of work\nis this?";

function Check() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path
        d="M2.5 7.4 5.6 10.5 11.5 3.9"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type Summary = {
  names: string[];
  services: number;
  intents: string[];
  href: string;
};

function summarise(picked: readonly ServiceGroupId[]): Summary {
  const intents = intentsForGroups(picked);
  return {
    names: picked.map((id) => groupOf(id).name),
    services: picked.reduce((n, id) => n + servicesInGroup(id).length, 0),
    intents,
    href: enquiryHref(intents),
  };
}

export default function Intake() {
  const leadRef = useRef<HTMLDivElement>(null);
  const mode = useTypeGate(leadRef);
  const { displayed, done } = useTypewriter(HEADLINE, mode);

  const [picked, setPicked] = useState<ServiceGroupId[]>([]);
  /** Whatever the pointer or the focus ring is currently on, if anything. */
  const [preview, setPreview] = useState<ServiceGroupId | null>(null);

  const active = preview ?? picked[picked.length - 1] ?? SERVICE_GROUPS[0].id;
  const activeGroup = groupOf(active);
  const activeServices = servicesInGroup(active);

  /*
   * The banner's contents outlive the selection that produced them, and that is
   * on purpose.
   *
   * It closes by animating grid-template-rows to 0fr, which only animates if
   * there is still something inside the row to collapse. Throwing the summary
   * away on the last deselection empties the row instantly and the height snaps
   * shut instead of closing. Holding the previous one until a new one replaces
   * it is what Framer Motion's AnimatePresence mode="wait" does for the same
   * reason — here it is one more piece of state and no dependency.
   *
   * It is state written in the click handler rather than a ref written during
   * render. A ref would read more directly, but mutating one while rendering is
   * a side effect in a function React is allowed to run, discard and run again.
   */
  const [shown, setShown] = useState<Summary | null>(null);

  /*
   * The updater form, not `setPicked(nextComputedFromPicked)`.
   *
   * Reading `picked` out of the closure and writing the result back looks
   * identical and is not: React batches, so two selections that land before a
   * re-render both compute from the same stale array and the second silently
   * discards the first. That is unreachable by hand — a person cannot click
   * twice inside one task — but it is reachable by a test, by a script, and by
   * a keyboard repeat, and it was reachable here until it was caught.
   */
  const toggle = (id: ServiceGroupId) => {
    setPicked((current) =>
      current.includes(id)
        ? current.filter((one) => one !== id)
        : [...current, id],
    );
  };

  /* Deriving the summary from the committed selection rather than from the
     click keeps it correct however the selection got there. */
  useEffect(() => {
    if (picked.length > 0) setShown(summarise(picked));
  }, [picked]);

  const open = picked.length > 0;

  return (
    <section
      className="shell band band--rule intake has-aurora"
      data-accent={active}
    >
      <span className="aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>

      <div className="intake__grid">
        <div className="intake__lead" ref={leadRef}>
          <div className="eyebrow">
            <p className="meta meta--signal">{t.form.beforeYouWriteAnything}</p>
          </div>

          {/* The finished sentence for assistive technology, the animating one
              for everyone else. A heading that grows a character at a time is
              announced as fragments, and this is the only copy of it. */}
          {/* data-reveal="type" is what tells the centred-composition rules
              that this block is built around a revealed heading, exactly as
              data-reveal="mask" does for the Mask primitive. Without it the
              block was matched by nothing and the headline sat flush left
              under a centred eyebrow. */}
          <h2 className="intake__title" data-reveal="type">
            <span className="sr-only">{HEADLINE}</span>
            <span aria-hidden="true">
              {displayed}
              {!done && <span className="intake__caret" />}
            </span>
          </h2>

          <p className="lede intake__lede">
            Pick the stages this touches. Each one shows what sits inside it,
            and the selection travels to the enquiry with you — so the first
            question on the form is already answered by the time you get there.
          </p>
        </div>

        <figure className="intake__plate">
          {/* Decorative as a set: four of the five are invisible at any moment,
              and the stage they belong to is named in the caption below in
              text. Five alt strings for one visible picture would be noise, so
              the frame is hidden and the caption carries the meaning. */}
          <span className="intake__frame" aria-hidden="true">
            {SERVICE_GROUPS.map((group) => (
              <img
                key={group.id}
                className="intake__art"
                data-on={group.id === active}
                src={GROUP_ART[group.id].src}
                alt=""
                width={1280}
                height={800}
                loading="lazy"
                decoding="async"
              />
            ))}
          </span>

          <figcaption className="intake__cap">
            <span className="meta meta--signal">
              {activeGroup.index} — {activeGroup.name}
            </span>
            <span className="intake__capnote">{activeGroup.blurb}</span>
            <span className="intake__tags">
              {activeServices.map((service) => (
                <span className="tag" key={service.slug}>
                  {service.name}
                </span>
              ))}
            </span>
          </figcaption>
        </figure>

        <div className="intake__choose">
          <p className="intake__ask" id="intake-ask">
            {t.form.whichStages}
          </p>
          <p className="intake__hint">{t.form.selectAllThatApply}</p>

          <div
            className="intake__pills"
            role="group"
            aria-labelledby="intake-ask"
          >
            {SERVICE_GROUPS.map((group) => (
              <button
                key={group.id}
                type="button"
                className="intake__pill"
                data-accent={group.id}
                aria-pressed={picked.includes(group.id)}
                onClick={() => toggle(group.id)}
                onPointerEnter={() => setPreview(group.id)}
                onPointerLeave={() => setPreview(null)}
                onFocus={() => setPreview(group.id)}
                onBlur={() => setPreview(null)}
              >
                <span className="intake__check" aria-hidden="true">
                  <Check />
                </span>
                <span className="intake__pillname">{group.name}</span>
              </button>
            ))}
          </div>

          {/* Two rows that trade places: the hint collapses as the banner
              opens. grid-template-rows is the animatable property, so the
              height comes from the content rather than from a magic number
              that goes wrong the moment the copy changes. */}
          <div className="intake__swap" data-open={open} aria-live="polite">
            <p className="intake__empty">{t.form.intakeEmpty}</p>

            <div className="intake__banner" inert={!open}>
              {shown && (
                <div className="intake__ready">
                  <p className="intake__readytext">
                    <span className="meta meta--signal">
                      {t.form.carryingForward}
                    </span>
                    <span className="intake__readynames">
                      {shown.names.join(", ")}
                    </span>
                    <span className="intake__readynote">
                      {shown.services} services in scope. {shown.intents.length}{" "}
                      {shown.intents.length === 1 ? "box" : "boxes"} pre-ticked
                      on the enquiry. Nothing is sent from here.
                    </span>
                  </p>

                  <Link
                    to={shown.href}
                    className="btn chroma btn--chromatic btn--sm intake__go"
                  >
                    {t.form.letsGo}
                    <Arrow />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
