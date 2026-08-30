import "@testing-library/jest-dom/vitest";

/**
 * jsdom implements neither of the observers this codebase's motion system is
 * built on, and both are constructed at module scope in hooks that any
 * component test would pull in. Stubbing them here keeps the stubs in one
 * place rather than in every test file that happens to render a page.
 *
 * They are no-ops on purpose: the reveal system's contract is that content is
 * visible whether or not the observer ever fires (see lib/useReveal.ts), so a
 * test that renders a page should see the content, not an empty shell waiting
 * for an intersection callback that will never come.
 */
class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

vi.stubGlobal("IntersectionObserver", NoopObserver);
vi.stubGlobal("ResizeObserver", NoopObserver);
vi.stubGlobal("MutationObserver", NoopObserver);

// jsdom has no matchMedia. Every media query resolves to "does not match",
// which puts the code under test on the desktop, full-motion path.
vi.stubGlobal("matchMedia", (query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => false,
}));

if (!globalThis.requestAnimationFrame) {
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) =>
    setTimeout(() => cb(performance.now()), 0),
  );
  vi.stubGlobal("cancelAnimationFrame", (id: number) => clearTimeout(id));
}

/*
 * jsdom implements no layout, so it has no scrollIntoView — it is simply absent
 * from Element.prototype rather than being a no-op. Any component that keeps a
 * highlighted row in view therefore throws on mount under test, which says
 * nothing about the component.
 *
 * Stubbed rather than guarded at each call site: an optional-chained
 * `?.scrollIntoView?.()` in product code would be defending against a test
 * environment, which is the wrong place to pay for it.
 */
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = function scrollIntoView() {};
}
