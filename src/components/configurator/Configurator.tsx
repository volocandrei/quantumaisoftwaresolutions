import { useState } from "react";
import { Link } from "react-router-dom";

import { Arrow } from "../system/Primitives";

/**
 * PROJECT CONFIGURATOR
 *
 * Five questions producing a project profile. Deliberately not a quiz with a
 * fake score at the end: every answer maps to something we would genuinely ask
 * in a first call, and the profile it produces is the summary a real enquiry
 * would open with.
 *
 * Design decisions worth keeping:
 * - One question per screen, so nothing is answered by pattern-matching down a
 *   long form.
 * - Selecting an option advances automatically. Adding a Next button to a
 *   single-select step is a click nobody needs.
 * - Back is always available and never destroys an answer, so exploring is
 *   free.
 */

type Step = {
  id: string;
  index: string;
  question: string;
  hint: string;
  options: { value: string; note: string }[];
};

const STEPS: Step[] = [
  {
    id: "building",
    index: "01",
    question: "What are you building?",
    hint: "Pick the closest. We can widen the scope in conversation.",
    options: [
      { value: "AI system", note: "Custom intelligence against your own data" },
      { value: "Intelligence layer", note: "LLM OS across the organisation" },
      { value: "Agents", note: "Tool-using workers in real systems" },
      { value: "Automation", note: "A process that should run itself" },
      { value: "Software", note: "A platform, product or internal system" },
      { value: "Website", note: "Marketing site or digital experience" },
      { value: "E-commerce", note: "Storefront, checkout and operations" },
      { value: "Brand", note: "Identity, positioning and direction" },
      { value: "Growth system", note: "Acquisition, data and lifecycle" },
    ],
  },
  {
    id: "stage",
    index: "02",
    question: "Where are you starting from?",
    hint: "This changes the first month more than anything else does.",
    options: [
      { value: "Idea", note: "Nothing built yet" },
      { value: "Early", note: "A prototype or first version exists" },
      { value: "Existing system", note: "In production, needs extending" },
      { value: "Scaling", note: "Working, and the load is growing" },
    ],
  },
  {
    id: "data",
    index: "03",
    question: "What shape is your data in?",
    hint: "The honest answer here is worth more than an optimistic one.",
    options: [
      {
        value: "Structured and clean",
        note: "Modelled, consistent, documented",
      },
      { value: "Structured, messy", note: "It exists, conventions vary" },
      { value: "Unstructured", note: "Documents, email, notes, transcripts" },
      { value: "Not sure", note: "Nobody has audited it recently" },
    ],
  },
  {
    id: "timeline",
    index: "04",
    question: "What is the timeline?",
    hint: "We will tell you if it does not fit the scope.",
    options: [
      { value: "Urgent", note: "Inside 6 weeks" },
      { value: "This quarter", note: "2 to 3 months" },
      { value: "This half", note: "3 to 6 months" },
      { value: "Exploring", note: "No fixed date yet" },
    ],
  },
  {
    id: "budget",
    index: "05",
    question: "What range are you working within?",
    hint: "An approximate answer is fine. It determines what we propose.",
    options: [
      { value: "Under 25k", note: "Focused scope, single deliverable" },
      { value: "25k – 75k", note: "A system, built properly" },
      { value: "75k – 200k", note: "Platform work or several systems" },
      { value: "200k+", note: "Programme, or a retained team" },
      { value: "Not defined", note: "Help us size it" },
    ],
  },
];

export default function Configurator() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const done = step >= STEPS.length;
  const current = STEPS[step];

  const choose = (value: string) => {
    setAnswers((prev) => ({ ...prev, [current.id]: value }));
    // Advance on selection: a Next button on a single-select step is a click
    // that carries no information.
    setStep((s) => s + 1);
  };

  const reset = () => {
    setAnswers({});
    setStep(0);
  };

  /**
   * A one-line reading of the answers. This is not a quote and does not pretend
   * to be — it is the sentence a first call would open with.
   */
  const readProfile = () => {
    const what = answers.building ?? "A system";
    const stage = (answers.stage ?? "").toLowerCase();
    const data = (answers.data ?? "").toLowerCase();

    if (data === "not sure" || data === "unstructured") {
      return `${what}, ${stage} stage, starting with a data assessment. On this shape of data the first three weeks decide whether the rest is worth building.`;
    }
    if (stage === "scaling") {
      return `${what} at scale. Work here usually starts with evaluation and cost ceilings before any new capability.`;
    }
    if (stage === "idea") {
      return `${what} from a standing start. We would scope a feasibility phase against your real data before committing to a build.`;
    }
    return `${what}, extending an existing system. The first question is what the current system already measures.`;
  };

  return (
    <div className="config" data-reveal="settle">
      <div className="config__head">
        <p className="meta meta--signal">
          {done ? "Profile" : `${current.index} / ${STEPS.length}`}
        </p>
        <div className="config__track" aria-hidden="true">
          {STEPS.map((s, i) => (
            <span key={s.id} className="config__pip" data-done={i < step} />
          ))}
        </div>
      </div>

      <div className="config__body">
        {!done ? (
          <>
            <p className="meta">{current.hint}</p>
            <h3 className="config__q">{current.question}</h3>

            <div className="opts">
              {current.options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className="opt"
                  aria-pressed={answers[current.id] === opt.value}
                  onClick={() => choose(opt.value)}
                >
                  <span className="opt__name">{opt.value}</span>
                  <span className="opt__note">{opt.note}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p className="meta">Based on what you selected</p>
            <h3 className="config__q">Project profile</h3>

            <p className="prose" style={{ marginTop: 0 }}>
              {readProfile()}
            </p>

            <div className="profile">
              {STEPS.map((s) => (
                <div className="profile__row" key={s.id}>
                  <span className="meta">{s.question.replace("?", "")}</span>
                  <span className="profile__v">{answers[s.id] ?? "—"}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="config__foot">
        <button
          type="button"
          className="btn btn--quiet btn--sm"
          onClick={done ? reset : () => setStep((s) => Math.max(0, s - 1))}
          disabled={!done && step === 0}
        >
          {done ? "Start over" : "Back"}
        </button>

        {done ? (
          <Link to="/contact" className="btn chroma btn--chromatic btn--sm">
            Start the conversation
            <Arrow />
          </Link>
        ) : (
          <span className="micro">
            {Object.keys(answers).length} of {STEPS.length} answered
          </span>
        )}
      </div>
    </div>
  );
}
