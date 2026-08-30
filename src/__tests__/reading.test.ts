import { beforeEach, describe, expect, it, vi } from "vitest";

import { INSIGHTS, TOPICS, TOPIC_ACCENT } from "../data/knowledge";
import type { Topic } from "../data/knowledge";
import { SERVICE_GROUPS } from "../data/services";

const KEY = "qai:read:v1";

/**
 * Reading memory and the topic colour map.
 *
 * Both are the kind of thing this suite is weighted toward: a colour map that
 * silently loses a topic, or a store that trusts whatever is in localStorage,
 * fails invisibly in a browser and would never show up in a build.
 *
 * The store caches its snapshot at module scope — that is deliberate, because
 * useSyncExternalStore compares snapshots by identity — so the cases that need
 * a specific starting state re-import the module rather than trying to reach
 * inside it.
 */

async function freshStore() {
  vi.resetModules();
  return import("../lib/useReadingMemory");
}

describe("topic colour", () => {
  it("gives every topic an accent", () => {
    for (const topic of TOPICS) {
      expect(TOPIC_ACCENT[topic], `no accent for topic ${topic}`).toBeTruthy();
    }
    expect(Object.keys(TOPIC_ACCENT).toSorted()).toEqual(TOPICS.toSorted());
  });

  it("only points at accents the token layer actually defines", () => {
    const defined = new Set(SERVICE_GROUPS.map((g) => g.id));
    for (const [topic, accent] of Object.entries(TOPIC_ACCENT)) {
      expect(defined.has(accent), `${topic} -> unknown accent ${accent}`).toBe(
        true,
      );
    }
  });

  it("covers every topic an article actually uses", () => {
    const used = new Set<Topic>(INSIGHTS.map((a) => a.topic));
    for (const topic of used) {
      expect(TOPICS).toContain(topic);
      expect(TOPIC_ACCENT[topic]).toBeTruthy();
    }
  });
});

describe("read state", () => {
  it("treats a bounce as unread", async () => {
    const { readState, STARTED_AT } = await freshStore();
    expect(readState(undefined)).toBe("new");
    expect(readState(0)).toBe("new");
    expect(readState(STARTED_AT / 2)).toBe("new");
  });

  it("treats the last few percent as finished", async () => {
    const { readState, FINISHED_AT } = await freshStore();
    expect(readState(FINISHED_AT)).toBe("finished");
    expect(readState(1)).toBe("finished");
    expect(readState(FINISHED_AT - 0.01)).toBe("started");
  });
});

describe("reading memory", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("starts empty", async () => {
    const { readingMemory } = await freshStore();
    expect(readingMemory()).toEqual({});
  });

  it("records a position and persists it", async () => {
    const { readingMemory, recordReading } = await freshStore();
    recordReading("a", 0.4);
    expect(readingMemory().a).toBeCloseTo(0.4);
    expect(JSON.parse(window.localStorage.getItem(KEY) ?? "{}").a).toBeCloseTo(
      0.4,
    );
  });

  it("never goes backwards", async () => {
    const { readingMemory, recordReading } = await freshStore();
    recordReading("a", 0.8);
    recordReading("a", 0.1);
    expect(readingMemory().a).toBeCloseTo(0.8);
  });

  it("ignores a bounce", async () => {
    const { readingMemory, recordReading } = await freshStore();
    recordReading("a", 0.005);
    expect(readingMemory().a).toBeUndefined();
  });

  it("ignores values that are not finite", async () => {
    const { readingMemory, recordReading } = await freshStore();
    recordReading("a", Number.NaN);
    recordReading("b", Number.POSITIVE_INFINITY);
    expect(readingMemory()).toEqual({});
  });

  it("returns the same snapshot object until something changes", async () => {
    // If this ever fails, useSyncExternalStore will re-render forever.
    const { readingMemory, recordReading } = await freshStore();
    const first = readingMemory();
    expect(readingMemory()).toBe(first);

    recordReading("a", 0.5);
    const second = readingMemory();
    expect(second).not.toBe(first);
    expect(readingMemory()).toBe(second);
  });

  it("does not trust what is already in storage", async () => {
    window.localStorage.setItem(
      KEY,
      JSON.stringify({
        ok: 0.5,
        clamped: 42,
        negative: -1,
        wrongType: "most of it",
        alsoWrong: null,
      }),
    );
    const { readingMemory } = await freshStore();
    expect(readingMemory()).toEqual({ ok: 0.5, clamped: 1 });
  });

  it("survives corrupt storage", async () => {
    window.localStorage.setItem(KEY, "{not json");
    const { readingMemory } = await freshStore();
    expect(readingMemory()).toEqual({});
  });

  it("survives a stored value that is not an object", async () => {
    window.localStorage.setItem(KEY, JSON.stringify([1, 2, 3]));
    const { readingMemory } = await freshStore();
    expect(readingMemory()).toEqual({});
  });

  it("forgets everything on request", async () => {
    const { forgetReading, readingMemory, recordReading } = await freshStore();
    recordReading("a", 0.5);
    forgetReading();
    expect(readingMemory()).toEqual({});
    expect(window.localStorage.getItem(KEY)).toBeNull();
  });

  it("notifies subscribers", async () => {
    const { recordReading, subscribeToReadingMemory } = await freshStore();
    const seen = vi.fn();
    const stop = subscribeToReadingMemory(seen);
    recordReading("a", 0.5);
    expect(seen).toHaveBeenCalledTimes(1);
    stop();
    recordReading("a", 0.9);
    expect(seen).toHaveBeenCalledTimes(1);
  });
});
