/**
 * CAN THIS BROWSER DRAW THE WORLD?
 *
 * The homepage hero is a real-time WebGL environment inside a sandboxed frame.
 * Nothing in the project asked whether the visitor's browser could run it, so
 * the answer when it cannot was: a full viewport of empty gradient where the
 * site's entire visual argument is supposed to be, plus ~600KB of Three.js
 * fetched to render nothing.
 *
 * That is not a hypothetical. Context creation fails on GPU blocklists, in
 * virtual machines and remote desktops, under enterprise policy, on old
 * hardware, and in privacy tooling that disables WebGL to defeat fingerprinting
 * — and the last group has deliberately chosen it. It is also exactly what
 * happens in an automated browser without a GPU, which is how this was found.
 *
 * Creating a context is the only honest test. Checking for `window.WebGL2RenderingContext`
 * tells you the constructor exists, which it does in every browser that then
 * refuses to hand out a context.
 *
 * The result is cached because the answer cannot change within a page load and
 * the probe allocates a canvas.
 */

let cached: boolean | undefined;

export function hasWebGL(): boolean {
  if (cached !== undefined) return cached;
  if (typeof document === "undefined") {
    // A static render has no browser to ask. Assume the scene works rather than
    // baking the fallback into prerendered HTML that a capable browser would
    // then have to undo.
    return true;
  }

  const canvas = document.createElement("canvas");
  try {
    cached = Boolean(
      canvas.getContext("webgl2") ??
      canvas.getContext("webgl") ??
      canvas.getContext("experimental-webgl"),
    );
  } catch {
    // Firefox throws rather than returning null when WebGL is disabled by
    // policy, and some hardened builds throw on the constructor itself.
    cached = false;
  }

  return cached;
}
