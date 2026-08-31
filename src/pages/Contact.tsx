import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useSearchParams } from "react-router-dom";

import Configurator from "../components/configurator/Configurator";
import PageHero from "../components/system/PageHero";
import { Arrow, SectionHead } from "../components/system/Primitives";
import { t } from "../i18n/chrome";
import {
  EMPTY_ENQUIRY,
  ENQUIRY_INTENTS,
  EnquiryNotConfiguredError,
  LIMITS,
  clearDraft,
  loadDraft,
  saveDraft,
  enquiryMailto,
  parseIntents,
  submitEnquiry,
  validateEnquiry,
} from "../lib/enquiry";
import type { Enquiry, EnquiryErrors } from "../lib/enquiry";
import { STATIC_SEO } from "../lib/routes";
import { CONTACT_IS_PLACEHOLDER, FORM_ENABLED, SITE } from "../lib/site";
import { useSeo } from "../lib/useSeo";

const BUDGETS = [
  "Under 25k",
  "25k – 75k",
  "75k – 200k",
  "200k+",
  "Not defined",
];
const TIMELINES = ["Inside 6 weeks", "This quarter", "This half", "Exploring"];

/*
 * Validation, length limits and the transport itself now live in
 * src/lib/enquiry.ts.
 *
 * Two reasons. They are testable there without mounting React, and the security
 * rules that govern them — no logging of enquiry contents, hard length ceilings,
 * a honeypot, an explicit "not configured" state rather than a fake success —
 * belong somewhere a reviewer can read them in one screen instead of hunting
 * through a form component.
 */

export default function Contact() {
  /*
   * The homepage intake selector sends people here with their stages already
   * chosen, as ?intents=AI+Strategy,LLM+OS.
   *
   * parseIntents allow-lists every value against ENQUIRY_INTENTS rather than
   * trusting the string. A query parameter is input from outside the
   * application — anyone can send a link — and without the allow-list a
   * crafted URL would put arbitrary text into an enquiry that then goes out
   * under this form's name.
   *
   * Seeded in the initialiser rather than in an effect, so it runs once on
   * mount. A later change to the query string must not overwrite what someone
   * has since typed.
   */
  const [searchParams] = useSearchParams();
  const [enquiry, setEnquiry] = useState<Enquiry>(() => {
    const seeded = parseIntents(searchParams.get("intents"));

    /*
     * Precedence: a link's intents, then a saved draft, then empty.
     *
     * The link wins because arriving from the homepage selector is an explicit
     * choice made seconds ago, and a draft from yesterday should not silently
     * overrule it. Where both exist the draft's answers are kept and only the
     * intents are replaced — losing a paragraph somebody wrote in order to
     * honour a query string would be the wrong way round.
     */
    const draft = loadDraft();
    if (seeded.length > 0) {
      return { ...(draft ?? EMPTY_ENQUIRY), intents: [...seeded] };
    }
    return draft ?? EMPTY_ENQUIRY;
  });
  const [errors, setErrors] = useState<EnquiryErrors>({});
  /*
   * `unconfigured` is a distinct state from `failed` on purpose.
   *
   * A form that reports success while discarding the message is the worst
   * possible outcome, and a form that reports a generic failure when the real
   * problem is that nobody wired up an endpoint sends the visitor away thinking
   * the company is broken. Both get a different, accurate message.
   */
  const [state, setState] = useState<
    "idle" | "sending" | "sent" | "failed" | "unconfigured" | "unreachable"
  >("idle");

  useSeo(STATIC_SEO["/contact"]);

  /*
   * Persisted on a timer rather than on every keystroke: this writes a JSON
   * string synchronously to localStorage, and doing that inside the typing path
   * of a 4,000-character field is how a textarea starts to feel heavy on a
   * mid-range phone. Half a second of idle is imperceptible to a person and
   * collapses a paragraph of typing into one write.
   */
  useEffect(() => {
    if (state === "sent") return;
    const timer = window.setTimeout(() => saveDraft(enquiry), 500);
    return () => window.clearTimeout(timer);
  }, [enquiry, state]);

  const set = <K extends keyof Enquiry>(key: K, value: Enquiry[K]) => {
    setEnquiry((prev) => ({ ...prev, [key]: value }));
    // Clear a field's error the moment the visitor starts fixing it, rather
    // than leaving warning text under a field they are actively editing.
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const toggleIntent = (intent: string) => {
    set(
      "intents",
      enquiry.intents.includes(intent)
        ? enquiry.intents.filter((i) => i !== intent)
        : [...enquiry.intents, intent],
    );
  };

  // Progressive disclosure: the detail fields appear once there is something to
  // attach them to. Asking for a budget before knowing the project is backwards.
  const revealed = enquiry.intents.length > 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const found = validateEnquiry(enquiry);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      // Move focus to the first field that failed. Without this a keyboard or
      // screen-reader user gets an aria-live announcement about an error they
      // then have to go hunting for.
      const firstKey = Object.keys(found)[0];
      document.getElementById(firstKey)?.focus();
      return;
    }

    /*
     * No endpoint: hand the enquiry to their mail client rather than to a
     * dead end.
     *
     * This branch is taken BEFORE submitEnquiry rather than in its catch, and
     * the ordering is the whole improvement. Reaching the same conclusion from
     * the catch meant the visitor learned the form did not work only after
     * writing everything into it — with no way to get their own text back out
     * except by selecting it by hand. Deciding up front means the button says
     * what it will do, and pressing it does that.
     *
     * The status message still appears, because opening a mail client is a
     * thing that can silently not happen — no handler registered, a locked-down
     * desktop, a browser that blocks the navigation — and a visitor left
     * looking at an unchanged form deserves to be told what was supposed to
     * occur and given the address to use instead.
     */
    if (!FORM_ENABLED) {
      /*
       * No endpoint AND no published address is a different situation from no
       * endpoint alone, and it has to be said rather than papered over.
       *
       * The mailto path below is a good fallback precisely because it hands the
       * enquiry to something the visitor controls. Addressed to a reserved
       * domain that accepts nothing, it stops being a fallback and becomes the
       * worst outcome available: their mail client opens, they press send, they
       * believe they have contacted us, and the bounce arrives in their inbox
       * rather than ours. Doing nothing and saying so is strictly better.
       */
      if (CONTACT_IS_PLACEHOLDER) {
        setState("unreachable");
        return;
      }

      setState("unconfigured");
      window.location.href = enquiryMailto(enquiry);
      return;
    }

    setState("sending");
    try {
      await submitEnquiry(enquiry);
      setState("sent");
      clearDraft();
      setEnquiry(EMPTY_ENQUIRY);
    } catch (error) {
      // Nothing about the enquiry is logged here — see the note in lib/enquiry.
      setState(
        error instanceof EnquiryNotConfiguredError ? "unconfigured" : "failed",
      );
    }
  }

  /*
   * CAN ANYTHING WRITTEN HERE ACTUALLY ARRIVE?
   *
   * With no endpoint and no published address, nothing can. The page used to
   * say the opposite above the fold — a live "Accepting enquiries" chip and a
   * "Reply within two working days" readout — and only admitted the truth
   * after the visitor had written out their whole project and pressed send.
   *
   * A promise made before the effort and withdrawn after it is worse than no
   * promise. Everything below is derived from this one value so the top of the
   * page cannot drift away from what the submit handler will actually do.
   */
  const reachable = FORM_ENABLED || !CONTACT_IS_PLACEHOLDER;

  return (
    <>
      <PageHero
        eyebrow="Contact"
        chips={[
          reachable
            ? { label: "Accepting enquiries", live: true }
            : // No pulse. The dot means "this is live right now", and it is not.
              { label: "Form not connected yet" },
        ]}
        title={
          <>
            What are we <em className="chroma-text">building</em>?
          </>
        }
        lede="The useful first conversation is about what you already collect, how messy it is, and who owns it. Bring that and we can tell you quickly whether there is a system here worth building."
        art="branch"
        aside={
          reachable
            ? [
                { k: "Reply within", v: "Two working days" },
                { k: "First step", v: "A conversation, not a proposal" },
                { k: "Answer may be", v: "Not yet" },
              ]
            : [
                { k: "Enquiry form", v: "Not connected yet" },
                { k: "What survives", v: "Your draft, on this device" },
                { k: "First step", v: "A conversation, not a proposal" },
              ]
        }
        image={{
          src: "/capabilities/03-wide.webp",
          alt: "Warm light falling through a smooth curved aperture, opening one clear path from shadow into light.",
        }}
      />

      {/* The enquiry -------------------------------------------------------- */}
      <section className="shell band enquiry">
        {/*
          SAID BEFORE THE EFFORT, NOT AFTER IT.

          The submit handler already tells the truth, but by then the visitor
          has spent several minutes describing their system. Telling someone
          their work could not arrive is a bad message; telling them after they
          did the work is a worse one, and it is the version that loses trust
          rather than just a lead.

          It is deliberately not a warning banner in alarm colours. The form
          still works, the draft is still kept, and the answers are still worth
          writing — this says what will happen to them, and nothing more.
        */}
        {!reachable && (
          <p className="form__notice" role="status">
            <span className="meta meta--signal">{t.form.beforeYouWrite}</span>
            This form has no destination configured yet, so pressing send will
            not deliver anything. What you type is saved on this device for a
            day, so it is not wasted — but if this is time-sensitive, it is
            worth knowing now rather than at the end.
          </p>
        )}

        <form className="form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <span className="field__label" id="intents">
              {t.form.intentsLabel}
            </span>
            <div className="opts" role="group" aria-labelledby="intents">
              {ENQUIRY_INTENTS.map((intent) => (
                <button
                  key={intent}
                  type="button"
                  className="opt"
                  aria-pressed={enquiry.intents.includes(intent)}
                  onClick={() => toggleIntent(intent)}
                  style={{ padding: "0.75rem 1rem" }}
                >
                  <span className="opt__name">{intent}</span>
                </button>
              ))}
            </div>
            {errors.intents && (
              <span className="field__error">{errors.intents}</span>
            )}
          </div>

          {revealed && (
            <>
              <div className="split" style={{ gap: "var(--s-5)" }}>
                <div className="field">
                  <label className="field__label" htmlFor="name">
                    {t.form.name}
                  </label>
                  <input
                    id="name"
                    maxLength={LIMITS.name}
                    className="field__input"
                    value={enquiry.name}
                    onChange={(e) => set("name", e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "name-error" : undefined}
                  />
                  {errors.name && (
                    <span className="field__error" id="name-error">
                      {errors.name}
                    </span>
                  )}
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="company">
                    {t.form.company}
                  </label>
                  <input
                    id="company"
                    maxLength={LIMITS.company}
                    className="field__input"
                    value={enquiry.company}
                    onChange={(e) => set("company", e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="email">
                  {t.form.email}
                </label>
                <input
                  id="email"
                  maxLength={LIMITS.email}
                  type="email"
                  className="field__input"
                  value={enquiry.email}
                  onChange={(e) => set("email", e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "email-error" : undefined}
                />
                {errors.email && (
                  <span className="field__error" id="email-error">
                    {errors.email}
                  </span>
                )}
              </div>

              <div className="split" style={{ gap: "var(--s-5)" }}>
                <div className="field">
                  <label className="field__label" htmlFor="budget">
                    {t.form.budget}
                  </label>
                  <select
                    id="budget"
                    className="field__select"
                    value={enquiry.budget}
                    onChange={(e) => set("budget", e.target.value)}
                  >
                    <option value="">{t.form.selectPlaceholder}</option>
                    {BUDGETS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="timeline">
                    {t.form.timeline}
                  </label>
                  <select
                    id="timeline"
                    className="field__select"
                    value={enquiry.timeline}
                    onChange={(e) => set("timeline", e.target.value)}
                  >
                    <option value="">{t.form.selectPlaceholder}</option>
                    {TIMELINES.map((timelineOption) => (
                      <option key={timelineOption} value={timelineOption}>
                        {timelineOption}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="detail">
                  {t.form.detail}
                </label>
                <textarea
                  id="detail"
                  maxLength={LIMITS.detail}
                  className="field__area"
                  value={enquiry.detail}
                  onChange={(e) => set("detail", e.target.value)}
                  aria-invalid={Boolean(errors.detail)}
                  aria-describedby={errors.detail ? "detail-error" : undefined}
                />
                {errors.detail && (
                  <span className="field__error" id="detail-error">
                    {errors.detail}
                  </span>
                )}
              </div>

              <div className="actions" style={{ marginTop: "var(--s-2)" }}>
                <button
                  type="submit"
                  className="btn chroma btn--chromatic"
                  disabled={state === "sending"}
                >
                  {/* The label states what pressing it actually does. With no
                      endpoint this opens a mail client, and "Send enquiry"
                      would be describing something else. An action keeps the
                      same name through the whole flow. */}
                  {state === "sending"
                    ? t.form.sending
                    : FORM_ENABLED
                      ? t.form.submit
                      : t.form.submitByEmail}
                  <Arrow />
                </button>
              </div>
            </>
          )}

          {/*
            The honeypot.

            Hidden from sight, from assistive technology and from the tab order,
            so no human can reach it. Anything non-empty on submit is a bot, and
            lib/enquiry resolves silently rather than reporting a failure —
            telling a bot it was caught teaches whoever wrote it to adapt.

            `autoComplete="off"` matters: without it a browser will helpfully
            fill a field named "website" for a real person.
          */}
          <div className="honeypot" aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={enquiry.website}
              onChange={(e) => set("website", e.target.value)}
            />
          </div>

          <p className="form__status" role="status" aria-live="polite">
            {state === "sent" && t.form.sent}
            {state === "failed" &&
              (CONTACT_IS_PLACEHOLDER ? (
                t.form.failed
              ) : (
                <>
                  That did not send. Try again in a moment, or email us at{" "}
                  <a href={`mailto:${SITE.contactEmail}`}>
                    {SITE.contactEmail}
                  </a>
                  .
                </>
              ))}
            {state === "unreachable" &&
              "Nothing was sent, and that is on us: this form has no destination configured yet and no contact address has been published. Your answers are still in the form above — nothing has been lost. Please try again shortly."}
            {state === "unconfigured" && (
              <>
                Your mail client should have opened with this enquiry already
                written out. If nothing happened, send it to{" "}
                <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>{" "}
                — your answers are still in the form above.
              </>
            )}
          </p>
        </form>

        {/*
          The companion column. It exists because a 736px form in a 1344px
          shell left half the screen empty, and because the question a visitor
          actually has at the moment of filling in a form is "what happens
          when I press this". Answering it beside the form rather than four
          sections below it is both a better composition and a better answer.
        */}
        <aside className="enquiry__aside">
          <div className="enquiry__panel">
            {/*
              The heading and the first step both describe what happens to a
              message that arrives. While none can, "After you send" and
              "within two working days" are the same promise the hero used to
              make, restated one section lower — so they move with the same
              flag. The three steps themselves stay: they describe how the work
              is actually done, which is true whether or not the form is wired.
            */}
            <p className="meta meta--signal">
              {reachable ? "After you send" : "How an enquiry is handled"}
            </p>
            <ol className="enquiry__steps">
              {[
                [
                  "A reply from someone who would build it",
                  reachable
                    ? "Within two working days, from an engineer rather than an account manager. If it is outside what we do, the reply says so and points somewhere better."
                    : "From an engineer rather than an account manager, within two working days of an enquiry reaching us. If it is outside what we do, the reply says so and points somewhere better.",
                ],
                [
                  "A conversation about your data",
                  "Forty-five minutes on what you already collect, what shape it is in and who owns it. No deck.",
                ],
                [
                  "A written recommendation, or a straight no",
                  "Where there is something worth building, a fixed-scope assessment you own. Where there is not, we say so.",
                ],
              ].map(([title, body], i) => (
                <li key={title}>
                  <span className="enquiry__n">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <strong>{title}</strong>
                    <span>{body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </section>

      {/* Configurator -------------------------------------------------------- */}
      <section className="shell band band--rule">
        <SectionHead
          eyebrow="Project configurator"
          title="Not sure how to describe it?"
          lede="Five questions, and you get the summary a first call would open with. Nothing is sent until you choose to send it."
        />
        <Configurator />
      </section>

      {/* The engagement floor ------------------------------------------------
          The three-step "after you send" list moved up beside the form, where
          the question it answers is actually being asked. What remains here is
          the thing a reader wants at the bottom of the page: the terms. */}
      <section className="shell band band--rule close">
        <SectionHead
          eyebrow="The floor"
          title="What is true of every engagement."
          lede="Stated here rather than discovered in month three. None of it is negotiable and all of it costs us something, which is the only reason any of it is worth writing down."
        />

        <ol className="builds">
          {[
            [
              "You hold the repository from the first commit",
              "Along with the infrastructure accounts, the model provider accounts and any data the system produces. Nothing is built on a platform whose removal would break it.",
            ],
            [
              "The people you meet are the people who build it",
              "We do not run a sales team that hands over to a delivery team you have not spoken to, and we do not subcontract the architecture.",
            ],
            [
              "A recommendation not to build is a valid outcome",
              "If the assessment finds the data cannot support the use case, that is what it says — even when a build was budgeted and everyone in the room wants to start.",
            ],
            [
              "The evaluation suite is part of the build",
              "Not an optional extra to be cut under deadline pressure. Handing over an AI system with no way to detect that it has started failing is handing over a liability with an interface.",
            ],
          ].map(([title, body], i) => (
            <li
              key={title}
              data-reveal="rise"
              data-reveal-delay={String(i * 70)}
            >
              <span className="builds__n">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>
                <strong style={{ fontWeight: 500 }}>{title}</strong>
                <span
                  style={{
                    display: "block",
                    marginTop: "0.35rem",
                    font: "400 var(--t-sm)/1.55 var(--editorial)",
                    color: "var(--color-text-muted)",
                  }}
                >
                  {body}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
