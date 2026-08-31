import type { ServiceGroupId } from "../data/services";
import { t } from "../i18n/chrome";
import { ACTIVE_LOCALE } from "./activeLocale";
import { LOCALE_TAGS } from "./locale";
import { FORM_ENABLED, SITE } from "./site";

/**
 * THE ENQUIRY TRANSPORT
 *
 * Split out of the Contact page so the validation and the submission can be
 * tested without mounting React, and so the security rules that govern them
 * live in one auditable place rather than inline in a 400-line component.
 *
 * ---------------------------------------------------------------------------
 * WHAT THIS FILE IS NOT
 * ---------------------------------------------------------------------------
 * None of the validation here is a security control. It runs in the browser,
 * which means anyone can skip it entirely by POSTing to the endpoint directly
 * with curl. It exists so a person filling in the form gets told about a
 * mistake before they submit — that is a usability feature.
 *
 * The endpoint MUST re-validate every field, enforce every length limit again,
 * and rate-limit by IP. See docs/SECURITY.md §Forms. If the endpoint you point
 * VITE_CONTACT_ENDPOINT at does not do those things, this form is an open relay
 * into whatever it writes to.
 */

export type Enquiry = {
  intents: string[];
  name: string;
  company: string;
  email: string;
  budget: string;
  timeline: string;
  detail: string;
  /**
   * Honeypot. Hidden from sight and from assistive technology, and never
   * focusable — a human cannot fill it in, so anything non-empty is a bot.
   */
  website: string;
};

export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;

export const EMPTY_ENQUIRY: Enquiry = {
  intents: [],
  name: "",
  company: "",
  email: "",
  budget: "",
  timeline: "",
  detail: "",
  website: "",
};

/**
 * Length ceilings, enforced on the input elements as `maxLength` and again
 * here.
 *
 * The `maxLength` attribute is the courtesy; this check is the one that runs
 * when someone pastes past it or edits the DOM. Neither is a substitute for the
 * server doing the same thing — an unbounded `detail` field is how a form
 * becomes a way to write a megabyte into someone's database per request.
 */
export const LIMITS = {
  name: 120,
  company: 160,
  email: 254, // RFC 5321 maximum path length.
  detail: 4000,
  intents: 10,
} as const;

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Client-side validation.
 *
 * Deliberately permissive on the email: a regex can only tell you an address is
 * shaped like one, and the stricter the pattern the more real addresses it
 * rejects. Confirming an address is the job of sending mail to it.
 */
export function validateEnquiry(e: Enquiry): EnquiryErrors {
  const errors: EnquiryErrors = {};

  if (e.intents.length === 0) errors.intents = t.form.errIntentsEmpty;
  if (e.intents.length > LIMITS.intents) errors.intents = t.form.errIntentsAll;

  const name = e.name.trim();
  if (!name) errors.name = t.form.errNameEmpty;
  else if (name.length > LIMITS.name) errors.name = t.form.errNameLong;

  if (e.company.trim().length > LIMITS.company) {
    errors.company = t.form.errCompanyLong;
  }

  const email = e.email.trim();
  if (!email) {
    errors.email = t.form.errEmailEmpty;
  } else if (email.length > LIMITS.email) {
    errors.email = t.form.errEmailLong;
  } else if (!EMAIL_SHAPE.test(email)) {
    errors.email = t.form.errEmailShape;
  }

  const detail = e.detail.trim();
  if (detail.length < 20) {
    errors.detail = t.form.errDetailShort;
  } else if (detail.length > LIMITS.detail) {
    // Grouped in the active locale rather than whatever the browser happens
    // to be set to — a German or French visitor reading "4.000" or "4 000"
    // rather than "4,000" is the same reasoning as everything else in
    // src/i18n/chrome.ts, just reached through Intl instead of a dictionary.
    errors.detail = t.form.errDetailLong(
      LIMITS.detail.toLocaleString(LOCALE_TAGS[ACTIVE_LOCALE]),
    );
  }

  return errors;
}

/** Distinguishes "no transport configured" from "the transport failed". */
export class EnquiryNotConfiguredError extends Error {
  constructor() {
    super("No enquiry endpoint is configured.");
    this.name = "EnquiryNotConfiguredError";
  }
}

/**
 * Practical ceiling for a mailto: URL.
 *
 * There is no specification limit — the constraint is the mail client and, on
 * desktop, the OS handler that receives the URL. Outlook truncates around 2KB
 * and older Windows shell handlers are stricter, so anything past this is
 * silently lost rather than rejected, which is the worst failure mode
 * available: the visitor presses send, their client opens, and the last third
 * of their brief is simply not there.
 */
const MAILTO_BUDGET = 1800;

/**
 * Builds a mailto: URL carrying the whole enquiry.
 *
 * THIS IS THE FALLBACK TRANSPORT, and it exists because of when the old one
 * failed rather than that it failed. With no endpoint configured, a visitor
 * used to fill in every field, choose their intents, write several paragraphs
 * about their systems, press send — and only then be told that nothing was
 * sent and would they mind emailing instead. Their text was stranded in a form
 * they had to copy out of by hand. That is a dead end at the exact moment
 * someone has decided to get in touch, on the only conversion path the site
 * has.
 *
 * Composing the same content into their mail client turns the dead end into a
 * working path that needs no backend at all. It is a worse transport than a
 * real endpoint — it depends on a configured mail client, it cannot confirm
 * delivery — which is why it is the fallback and not the design.
 *
 * The body is truncated to fit MAILTO_BUDGET, and says so where it cuts. A
 * visible marker is the difference between "this was shortened" and "this
 * person stopped mid-sentence".
 */
export function enquiryMailto(enquiry: Enquiry): string {
  const line = (k: string, v: string) =>
    v.trim() ? `${k}: ${v.trim()}\n` : "";

  const head =
    line("Name", enquiry.name) +
    line("Company", enquiry.company) +
    line("Email", enquiry.email) +
    line("Interested in", enquiry.intents.join(", ")) +
    line("Budget", enquiry.budget) +
    line("Timeline", enquiry.timeline);

  const subject = `Enquiry — ${enquiry.name.trim() || "website"}`;
  const prefix = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(subject)}&body=`;

  const compose = (detail: string) =>
    `${head}\n${detail}\n`.replace(/\n{3,}/g, "\n\n");

  let detail = enquiry.detail.trim();
  let body = compose(detail);

  // Shrink against the ENCODED length: a newline costs three characters once
  // percent-encoded, so measuring the plain string would overshoot the budget
  // on exactly the long messages this is protecting.
  if (prefix.length + encodeURIComponent(body).length > MAILTO_BUDGET) {
    const marker =
      "\n\n[Shortened to fit an email link — happy to send the rest.]";
    let lo = 0;
    let hi = detail.length;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      const candidate = compose(detail.slice(0, mid) + marker);
      if (prefix.length + encodeURIComponent(candidate).length <= MAILTO_BUDGET)
        lo = mid;
      else hi = mid - 1;
    }
    detail = detail.slice(0, lo) + marker;
    body = compose(detail);
  }

  return prefix + encodeURIComponent(body);
}

/**
 * Sends the enquiry.
 *
 * Three behaviours, and the distinction between the first two is the point:
 *
 *   - No endpoint configured → throws EnquiryNotConfiguredError, and the UI
 *     shows the visitor a real email address instead. It does NOT pretend to
 *     have sent something. A contact form that reports success while
 *     discarding the message is worse than no form.
 *   - Bot detected via the honeypot → resolves silently. Telling a bot it
 *     failed teaches whoever wrote it to adapt.
 *   - Endpoint configured → POSTs JSON and rejects on a non-2xx.
 *
 * Nothing here is logged. The enquiry contains a name, an email address and a
 * description of the sender's business, and `console.log` in a browser is a
 * permanent, shareable record of it on their machine. See docs/SECURITY.md
 * §Logging.
 */
export async function submitEnquiry(
  enquiry: Enquiry,
  signal?: AbortSignal,
): Promise<void> {
  // Honeypot: resolve as though sent, send nothing.
  if (enquiry.website.trim() !== "") return;

  if (!FORM_ENABLED) throw new EnquiryNotConfiguredError();

  const { website: _honeypot, ...payload } = enquiry;

  const response = await fetch(SITE.formEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    // Same-origin by default; an absolute endpoint on another origin needs CORS
    // configured there. Credentials are deliberately omitted — this request
    // carries no session and does not need one.
    credentials: "omit",
    signal,
    body: JSON.stringify({
      ...payload,
      name: payload.name.trim().slice(0, LIMITS.name),
      company: payload.company.trim().slice(0, LIMITS.company),
      email: payload.email.trim().slice(0, LIMITS.email),
      detail: payload.detail.trim().slice(0, LIMITS.detail),
      // Context the recipient needs and the sender should not have to type.
      source: typeof location !== "undefined" ? location.origin : SITE.origin,
    }),
  });

  if (!response.ok) {
    // The status is useful to a developer reading the network tab. It is not
    // put into the message shown to the visitor — see the UI, which says
    // something human and offers the email address instead.
    throw new Error(`Enquiry endpoint responded ${response.status}`);
  }
}

/* ===========================================================================
   THE INTENT VOCABULARY

   The ten boxes at the top of the enquiry form. They live here rather than in
   the Contact page because two places now write to them — the form itself, and
   the intake selector on the homepage, which hands a selection across in the
   URL. A vocabulary with two writers and no single definition drifts within a
   release.
   =========================================================================== */

export const ENQUIRY_INTENTS = [
  "AI Strategy",
  "LLM OS",
  "AI Agents",
  "Automation",
  "Software",
  "Website",
  "E-Commerce",
  "Brand",
  "Growth",
  "Other",
] as const;

export type EnquiryIntent = (typeof ENQUIRY_INTENTS)[number];

const INTENT_SET: ReadonlySet<string> = new Set<string>(ENQUIRY_INTENTS);

/**
 * Which boxes a stage of the capability map pre-ticks.
 *
 * Deliberately narrow — one or two per stage, never everything the stage
 * contains. Pre-ticking four boxes because someone showed interest in a stage
 * puts words in their mouth, and the point of carrying the selection across is
 * to save typing, not to widen the brief on their behalf.
 *
 * `continuous` maps to Automation because the enquiry vocabulary has no term
 * for post-launch work. That is the nearest true match rather than an exact
 * one, and the visitor can correct it in one click on the form.
 */
export const GROUP_INTENTS: Record<ServiceGroupId, readonly EnquiryIntent[]> = {
  intelligence: ["AI Strategy", "LLM OS"],
  software: ["Software"],
  experience: ["Website", "Brand"],
  growth: ["Growth"],
  continuous: ["Automation"],
};

/** Stages in, de-duplicated intents out, capped at what the form accepts. */
export function intentsForGroups(
  ids: readonly ServiceGroupId[],
): EnquiryIntent[] {
  const out: EnquiryIntent[] = [];
  for (const id of ids) {
    for (const intent of GROUP_INTENTS[id] ?? []) {
      if (!out.includes(intent)) out.push(intent);
    }
  }
  return out.slice(0, LIMITS.intents);
}

/**
 * Reads the `intents` query parameter into a selection.
 *
 * A query string is input from outside the application — anyone can send a
 * link, and everything in it arrives as an attacker-chosen string. So this is
 * an allow-list against ENQUIRY_INTENTS rather than a split-and-trim: an
 * unknown value is dropped, not passed through and not repaired.
 *
 * Without that, a crafted link would put arbitrary text into the enquiry that
 * gets mailed out under our own form's name.
 */
export function parseIntents(raw: string | null | undefined): EnquiryIntent[] {
  if (!raw) return [];

  const out: EnquiryIntent[] = [];
  for (const part of raw.split(",")) {
    const value = part.trim();
    if (!INTENT_SET.has(value)) continue;
    const known = value as EnquiryIntent;
    if (!out.includes(known)) out.push(known);
    if (out.length >= LIMITS.intents) break;
  }
  return out;
}

/** The homepage selector's destination: the enquiry, already partly filled. */
export function enquiryHref(intents: readonly EnquiryIntent[]): string {
  if (intents.length === 0) return "/contact";
  const params = new URLSearchParams({ intents: intents.join(",") });
  return `/contact?${params.toString()}`;
}

/* ===========================================================================
   THE DRAFT

   An enquiry describes a system, a budget and a timeline. It takes minutes to
   write, and it is written in a browser tab that competes with everything else
   a person has open. A tab closed by accident, a phone that reclaims memory, a
   link followed to check a service page and never navigated back from — each
   one silently discards work that somebody was in the middle of giving us.

   This keeps it. Same-origin storage, no transport, nothing leaves the device
   until the visitor presses send.

   ── WHAT IS DELIBERATELY NOT KEPT ──────────────────────────────────────────

   The honeypot. It exists to be empty; persisting a value a bot wrote into it
   would carry that value into a later, human session and mark a real person as
   a bot. It is reset on every load rather than restored.

   ── AND WHY IT EXPIRES ─────────────────────────────────────────────────────

   A draft is a half-finished message about someone's business, sitting on a
   shared or borrowed machine as easily as a personal one. Keeping it for a
   week because that is simpler than deciding is not a decision. Twenty-four
   hours covers "I got interrupted and came back", which is the case this is
   for, and does not cover "somebody else used this laptop on Thursday".
   =========================================================================== */

const DRAFT_KEY = "qai:enquiry-draft:v1";
const DRAFT_TTL_MS = 24 * 60 * 60 * 1000;

type StoredDraft = { at: number; enquiry: Enquiry };

/** Writes the draft, or clears it when there is nothing worth keeping. */
export function saveDraft(enquiry: Enquiry): void {
  try {
    const worthKeeping =
      enquiry.intents.length > 0 ||
      enquiry.name.trim() !== "" ||
      enquiry.email.trim() !== "" ||
      enquiry.detail.trim() !== "";

    if (!worthKeeping) {
      window.localStorage.removeItem(DRAFT_KEY);
      return;
    }

    const payload: StoredDraft = {
      at: Date.now(),
      // The honeypot is never written. See the note above.
      enquiry: { ...enquiry, website: "" },
    };
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
  } catch {
    // Private mode, a full quota, storage disabled by policy. A draft that
    // cannot be saved is not an error the visitor needs to hear about.
  }
}

export function clearDraft(): void {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* see above */
  }
}

/**
 * Reads a draft back, or null.
 *
 * Everything is re-validated on the way out rather than trusted. localStorage
 * is writable by anything running on this origin and survives across releases,
 * so a stored shape can be stale, hand-edited or from a version of the form
 * that had different fields. Intents in particular go back through the same
 * allow-list the URL uses, because a value that reaches the form reaches the
 * enquiry that gets sent.
 */
export function loadDraft(): Enquiry | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<StoredDraft>;
    if (!parsed || typeof parsed.at !== "number" || !parsed.enquiry) {
      window.localStorage.removeItem(DRAFT_KEY);
      return null;
    }

    if (Date.now() - parsed.at > DRAFT_TTL_MS) {
      window.localStorage.removeItem(DRAFT_KEY);
      return null;
    }

    const d = parsed.enquiry;
    const text = (v: unknown, cap: number) =>
      typeof v === "string" ? v.slice(0, cap) : "";

    return {
      intents: parseIntents(
        Array.isArray(d.intents) ? d.intents.join(",") : "",
      ),
      name: text(d.name, LIMITS.name),
      company: text(d.company, LIMITS.company),
      email: text(d.email, LIMITS.email),
      budget: text(d.budget, 64),
      timeline: text(d.timeline, 64),
      detail: text(d.detail, LIMITS.detail),
      website: "",
    };
  } catch {
    return null;
  }
}
