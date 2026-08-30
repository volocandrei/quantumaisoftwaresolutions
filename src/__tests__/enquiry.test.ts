import { afterEach, describe, expect, it, vi } from "vitest";

import {
  EMPTY_ENQUIRY,
  EnquiryNotConfiguredError,
  LIMITS,
  enquiryMailto,
  submitEnquiry,
  validateEnquiry,
} from "../lib/enquiry";
import type { Enquiry } from "../lib/enquiry";

/**
 * ENQUIRY VALIDATION AND TRANSPORT
 *
 * The form is the only place on this site that accepts input, which makes it
 * the only place with a real attack surface and the only place where a silent
 * failure costs a customer rather than a pixel.
 *
 * These tests cover the three things that actually matter:
 *
 *   1. Validation rejects what it should and — more importantly — accepts what
 *      it should. A regex that turns away real email addresses loses enquiries
 *      invisibly, which is worse than one that lets a malformed one through.
 *   2. The honeypot swallows bots without telling them.
 *   3. An unconfigured endpoint produces a DISTINCT failure, so the UI can say
 *      "nothing was sent" instead of reporting a fake success.
 *   4. The mailto fallback carries every answer and stays inside the length a
 *      mail client will actually accept.
 */

const valid = (over: Partial<Enquiry> = {}): Enquiry => ({
  ...EMPTY_ENQUIRY,
  intents: ["LLM OS"],
  name: "Alex Fournier",
  company: "Northbound Logistics",
  email: "alex@northbound.example",
  detail:
    "We have twelve years of dispatch notes in a system nobody can query and a support team answering the same questions weekly.",
  ...over,
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("validateEnquiry", () => {
  it("accepts a well-formed enquiry", () => {
    expect(validateEnquiry(valid())).toEqual({});
  });

  it("requires at least one intent", () => {
    expect(validateEnquiry(valid({ intents: [] })).intents).toBeTruthy();
  });

  it("requires a name", () => {
    expect(validateEnquiry(valid({ name: "   " })).name).toBeTruthy();
  });

  it("requires an email and rejects one without a domain", () => {
    expect(validateEnquiry(valid({ email: "" })).email).toBeTruthy();
    expect(
      validateEnquiry(valid({ email: "alex@localhost" })).email,
    ).toBeTruthy();
    expect(
      validateEnquiry(valid({ email: "not an address" })).email,
    ).toBeTruthy();
  });

  it("accepts the unusual-but-valid addresses a strict regex would reject", () => {
    // Every one of these is deliverable. A validator that turns them away
    // loses real enquiries and nobody ever finds out.
    for (const email of [
      "alex+quantum@northbound.example",
      "a.b.c@sub.domain.example",
      "alex_fournier@northbound-logistics.example",
      "ALEX@NORTHBOUND.EXAMPLE",
      "o'brien@northbound.example",
    ]) {
      expect(validateEnquiry(valid({ email })).email, email).toBeUndefined();
    }
  });

  it("requires enough detail to be worth reading", () => {
    expect(validateEnquiry(valid({ detail: "hi" })).detail).toBeTruthy();
  });

  it("enforces every length ceiling", () => {
    expect(
      validateEnquiry(valid({ name: "x".repeat(LIMITS.name + 1) })).name,
    ).toBeTruthy();
    expect(
      validateEnquiry(valid({ company: "x".repeat(LIMITS.company + 1) }))
        .company,
    ).toBeTruthy();
    expect(
      validateEnquiry(valid({ email: `${"x".repeat(LIMITS.email)}@a.example` }))
        .email,
    ).toBeTruthy();
    expect(
      validateEnquiry(valid({ detail: "x".repeat(LIMITS.detail + 1) })).detail,
    ).toBeTruthy();
  });

  it("does not treat the honeypot as a validation failure", () => {
    // A bot that fills the honeypot must reach submitEnquiry and be swallowed
    // there, not be bounced back with a visible error it can learn from.
    expect(validateEnquiry(valid({ website: "http://spam.example" }))).toEqual(
      {},
    );
  });
});

describe("submitEnquiry", () => {
  it("swallows a honeypot submission without any network call", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);

    await expect(
      submitEnquiry(valid({ website: "http://spam.example" })),
    ).resolves.toBeUndefined();

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("throws a distinguishable error when no endpoint is configured", async () => {
    // The default build ships with VITE_CONTACT_ENDPOINT empty. The UI depends
    // on this being its own error type so it can tell the visitor nothing was
    // sent, rather than showing a generic failure.
    await expect(submitEnquiry(valid())).rejects.toBeInstanceOf(
      EnquiryNotConfiguredError,
    );
  });

  it("never logs the enquiry", async () => {
    // The payload carries a name, an email address and a description of the
    // sender's business. console.log in a browser is a persistent, shareable
    // record of that on their machine.
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const debug = vi.spyOn(console, "debug").mockImplementation(() => {});

    await submitEnquiry(valid()).catch(() => {});

    expect(log).not.toHaveBeenCalled();
    expect(info).not.toHaveBeenCalled();
    expect(debug).not.toHaveBeenCalled();
  });
});

describe("enquiryMailto", () => {
  /*
   * The fallback transport. With no endpoint configured this is the only way an
   * enquiry reaches anyone, so "it mostly works" is not a passing grade: a
   * dropped field here is a lost customer, silently.
   */

  it("carries every answered field into the body", () => {
    const url = enquiryMailto(
      valid({
        budget: "50-100k",
        timeline: "This quarter",
        intents: ["LLM OS", "AI Agents"],
      }),
    );
    const body = decodeURIComponent(url.split("&body=")[1]);

    expect(body).toContain("Alex Fournier");
    expect(body).toContain("Northbound Logistics");
    expect(body).toContain("alex@northbound.example");
    expect(body).toContain("LLM OS, AI Agents");
    expect(body).toContain("50-100k");
    expect(body).toContain("This quarter");
    expect(body).toContain("twelve years of dispatch notes");
  });

  it("omits fields the visitor left blank rather than printing empty labels", () => {
    const body = decodeURIComponent(
      enquiryMailto(valid({ company: "", budget: "", timeline: "" })).split(
        "&body=",
      )[1],
    );

    expect(body).not.toContain("Company:");
    expect(body).not.toContain("Budget:");
    expect(body).not.toContain("Timeline:");
    expect(body).toContain("Name:");
  });

  it("puts the sender's name in the subject so a reply thread is findable", () => {
    const url = enquiryMailto(valid());
    const subject = decodeURIComponent(
      url.split("?subject=")[1].split("&body=")[0],
    );
    expect(subject).toContain("Alex Fournier");
  });

  it("stays within a length mail clients accept, even at the field maximum", () => {
    // The exact case that motivated the truncation: a visitor who uses all
    // 4000 characters. Outlook and the Windows shell handler drop the tail of
    // an over-long mailto silently rather than refusing it.
    const url = enquiryMailto(valid({ detail: "x".repeat(LIMITS.detail) }));
    expect(url.length).toBeLessThanOrEqual(1800);
  });

  it("says where it truncated instead of stopping mid-sentence", () => {
    const body = decodeURIComponent(
      enquiryMailto(valid({ detail: "y".repeat(LIMITS.detail) })).split(
        "&body=",
      )[1],
    );
    expect(body).toContain("Shortened to fit an email link");
  });

  it("leaves a normal-length enquiry untouched", () => {
    const detail =
      "Our dispatch notes go back twelve years and nobody can query them.";
    const body = decodeURIComponent(
      enquiryMailto(valid({ detail })).split("&body=")[1],
    );
    expect(body).toContain(detail);
    expect(body).not.toContain("Shortened");
  });

  it("percent-encodes the body so a newline cannot break the URL", () => {
    const url = enquiryMailto(valid());
    // Everything after body= must be encoded — a raw newline or space here is
    // what silently truncates the message in some handlers.
    const encoded = url.split("&body=")[1];
    expect(encoded).not.toMatch(/[\s<>"]/);
  });
});
