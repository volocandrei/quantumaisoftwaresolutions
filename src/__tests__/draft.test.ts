import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  EMPTY_ENQUIRY,
  LIMITS,
  clearDraft,
  loadDraft,
  saveDraft,
} from "../lib/enquiry";
import type { Enquiry } from "../lib/enquiry";

/**
 * THE ENQUIRY DRAFT
 *
 * An enquiry takes minutes to write and lives in a browser tab that competes
 * with everything else a person has open. Losing one is losing the lead, and
 * the visitor never knows it happened — which is why the reading side of this
 * is tested harder than the writing side.
 *
 * localStorage is writable by anything on the origin and survives releases, so
 * a stored draft is untrusted input in the same sense the URL is. These tests
 * exist to prove it is treated that way.
 */

const filled: Enquiry = {
  intents: ["AI Strategy", "LLM OS"],
  name: "Test Person",
  company: "Test Co",
  email: "test@real-domain.example",
  budget: "25k – 75k",
  timeline: "This quarter",
  detail: "Twenty years of documents and no schema across any of them.",
  website: "",
};

beforeEach(() => {
  window.localStorage.clear();
  vi.useRealTimers();
});

afterEach(() => {
  window.localStorage.clear();
  vi.useRealTimers();
});

describe("round trip", () => {
  it("restores what was written", () => {
    saveDraft(filled);
    expect(loadDraft()).toEqual(filled);
  });

  it("returns null when nothing was saved", () => {
    expect(loadDraft()).toBeNull();
  });

  it("clears on request", () => {
    saveDraft(filled);
    clearDraft();
    expect(loadDraft()).toBeNull();
  });

  it("saves nothing for an untouched form", () => {
    // Otherwise every visit to /contact writes a row of empty strings, and the
    // next visit "restores" a draft that was never started.
    saveDraft(EMPTY_ENQUIRY);
    expect(loadDraft()).toBeNull();
  });

  it("keeps a draft that has only intents", () => {
    saveDraft({ ...EMPTY_ENQUIRY, intents: ["Growth"] });
    expect(loadDraft()?.intents).toEqual(["Growth"]);
  });
});

describe("what it refuses to carry", () => {
  it("never persists the honeypot", () => {
    // A bot's value carried into a later human session would mark a real
    // person as a bot and silently discard their enquiry.
    saveDraft({ ...filled, website: "http://spam.example" });
    expect(loadDraft()?.website).toBe("");
    expect(window.localStorage.getItem("qai:enquiry-draft:v1")).not.toContain(
      "spam.example",
    );
  });

  it("re-validates intents through the allow-list", () => {
    window.localStorage.setItem(
      "qai:enquiry-draft:v1",
      JSON.stringify({
        at: Date.now(),
        enquiry: {
          ...filled,
          intents: ["AI Strategy", "<script>alert(1)</script>", "Growth"],
        },
      }),
    );
    expect(loadDraft()?.intents).toEqual(["AI Strategy", "Growth"]);
  });

  it("caps every text field at the form's own limit", () => {
    window.localStorage.setItem(
      "qai:enquiry-draft:v1",
      JSON.stringify({
        at: Date.now(),
        enquiry: {
          ...filled,
          detail: "x".repeat(50_000),
          name: "y".repeat(999),
        },
      }),
    );
    const back = loadDraft();
    expect(back?.detail.length).toBe(LIMITS.detail);
    expect(back?.name.length).toBe(LIMITS.name);
  });

  it("survives a stored value that is not a draft at all", () => {
    for (const junk of ["", "not json", "[]", '{"at":"soon"}', "null"]) {
      window.localStorage.setItem("qai:enquiry-draft:v1", junk);
      expect(() => loadDraft()).not.toThrow();
      expect(loadDraft()).toBeNull();
    }
  });
});

describe("expiry", () => {
  it("forgets a draft older than a day", () => {
    window.localStorage.setItem(
      "qai:enquiry-draft:v1",
      JSON.stringify({
        at: Date.now() - 25 * 60 * 60 * 1000,
        enquiry: filled,
      }),
    );
    expect(loadDraft()).toBeNull();
  });

  it("keeps one from an hour ago", () => {
    window.localStorage.setItem(
      "qai:enquiry-draft:v1",
      JSON.stringify({ at: Date.now() - 60 * 60 * 1000, enquiry: filled }),
    );
    expect(loadDraft()?.name).toBe("Test Person");
  });

  it("removes the expired row rather than leaving it to rot", () => {
    window.localStorage.setItem(
      "qai:enquiry-draft:v1",
      JSON.stringify({ at: 0, enquiry: filled }),
    );
    loadDraft();
    expect(window.localStorage.getItem("qai:enquiry-draft:v1")).toBeNull();
  });
});
