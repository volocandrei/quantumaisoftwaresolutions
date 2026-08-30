import { describe, expect, it, vi } from "vitest";

/**
 * WebGL detection.
 *
 * The homepage hero mounts a 600KB WebGL frame only when this returns true, so
 * the two things worth locking in are that a browser which cannot hand out a
 * context is reported honestly, and that the probe is not repeated — it
 * allocates a canvas, and the answer cannot change within a page load.
 *
 * jsdom implements no WebGL context, which makes it a real instance of the
 * failing browser rather than a mock of one.
 */

async function fresh() {
  vi.resetModules();
  return import("../lib/webgl");
}

describe("hasWebGL", () => {
  it("reports a browser with no context honestly", async () => {
    const { hasWebGL } = await fresh();
    // jsdom returns null (or throws) for every WebGL context name.
    expect(hasWebGL()).toBe(false);
  });

  it("probes once and caches the answer", async () => {
    const { hasWebGL } = await fresh();
    const create = vi.spyOn(document, "createElement");
    hasWebGL();
    const first = create.mock.calls.length;
    hasWebGL();
    hasWebGL();
    expect(create.mock.calls.length).toBe(first);
    create.mockRestore();
  });

  it("survives a browser that throws instead of returning null", async () => {
    const { hasWebGL } = await fresh();
    const canvas = document.createElement("canvas");
    vi.spyOn(document, "createElement").mockReturnValue(canvas);
    vi.spyOn(canvas, "getContext").mockImplementation(() => {
      // Firefox with webgl.disabled, and some hardened builds, throw here.
      throw new Error("WebGL is disabled");
    });
    expect(hasWebGL()).toBe(false);
    vi.restoreAllMocks();
  });

  it("assumes the scene works when there is no document to ask", async () => {
    // A static render must not bake the fallback into HTML that a capable
    // browser would then have to undo.
    const { hasWebGL } = await fresh();
    const original = globalThis.document;
    // @ts-expect-error deliberately removing the global to model a server render
    delete globalThis.document;
    try {
      expect(hasWebGL()).toBe(true);
    } finally {
      globalThis.document = original;
    }
  });
});
