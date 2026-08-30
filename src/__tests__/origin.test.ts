import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * THE CANONICAL ORIGIN
 *
 * One string decides every canonical URL, every og:url, all sixty-five sitemap
 * entries and the RSS feed's self-link. It is also the only value in the
 * codebase that was actively harmful while merely unset rather than merely
 * incomplete: the site shipped live declaring a canonical on a hostname with no
 * DNS record at all, which tells a crawler the authoritative copy of every page
 * is somewhere it cannot fetch.
 *
 * So the resolution order is asserted rather than assumed. Each case re-imports
 * the module, because the origin is resolved once at load.
 */

const ORIGINAL = { ...process.env };

async function freshSite() {
  vi.resetModules();
  return import("../lib/site");
}

beforeEach(() => {
  delete process.env.VITE_SITE_ORIGIN;
  delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
  delete process.env.VITE_CONTACT_EMAIL;
});

afterEach(() => {
  process.env = { ...ORIGINAL };
  vi.resetModules();
});

describe("resolution order", () => {
  it("prefers an explicit VITE_SITE_ORIGIN above everything", async () => {
    process.env.VITE_SITE_ORIGIN = "https://real-domain.example";
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "ignored.vercel.app";

    const { SITE, ORIGIN_IS_PLACEHOLDER } = await freshSite();
    expect(SITE.origin).toBe("https://real-domain.example");
    expect(ORIGIN_IS_PLACEHOLDER).toBe(false);
  });

  it("falls back to the deployment's own hostname", async () => {
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "example.vercel.app";

    const { SITE, ORIGIN_IS_PLACEHOLDER } = await freshSite();
    expect(SITE.origin).toBe("https://example.vercel.app");
    expect(ORIGIN_IS_PLACEHOLDER).toBe(false);
  });

  it("does not double up the scheme if the platform supplies one", async () => {
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "https://example.vercel.app";

    const { SITE } = await freshSite();
    expect(SITE.origin).toBe("https://example.vercel.app");
  });

  it("reports the placeholder as a placeholder when nothing is configured", async () => {
    const { ORIGIN_IS_PLACEHOLDER } = await freshSite();
    // The value itself is deliberately not asserted — this test is about the
    // flag being honest, not about which domain is currently intended.
    expect(ORIGIN_IS_PLACEHOLDER).toBe(true);
  });
});

describe("the shape of whatever it resolves to", () => {
  it("never ends in a slash, however it was supplied", async () => {
    process.env.VITE_SITE_ORIGIN = "https://real-domain.example///";

    const { SITE } = await freshSite();
    // Every consumer builds URLs as `${origin}${path}` with a leading slash on
    // the path, so a trailing slash here produces "//services" in sixty-five
    // sitemap entries at once.
    expect(SITE.origin).toBe("https://real-domain.example");
    expect(`${SITE.origin}/services`).toBe(
      "https://real-domain.example/services",
    );
  });

  it("is always absolute", async () => {
    for (const value of [
      undefined,
      "https://real-domain.example",
      "https://example.vercel.app",
    ]) {
      delete process.env.VITE_SITE_ORIGIN;
      if (value) process.env.VITE_SITE_ORIGIN = value;

      const { SITE } = await freshSite();
      expect(SITE.origin, String(value)).toMatch(/^https?:\/\/[^/]+$/);
    }
  });
});

describe("the contact address", () => {
  it("reports the reserved placeholder as a placeholder", async () => {
    const { CONTACT_IS_PLACEHOLDER, SITE } = await freshSite();
    expect(CONTACT_IS_PLACEHOLDER).toBe(true);
    // Reserved by the IANA, so the default can never collide with a real
    // mailbox — and can never deliver to one either.
    expect(SITE.contactEmail.endsWith("@example.com")).toBe(true);
  });

  it("clears the flag once a real address is configured", async () => {
    process.env.VITE_CONTACT_EMAIL = "someone@real-domain.example";

    const { CONTACT_IS_PLACEHOLDER, SITE } = await freshSite();
    expect(CONTACT_IS_PLACEHOLDER).toBe(false);
    expect(SITE.contactEmail).toBe("someone@real-domain.example");
  });
});
