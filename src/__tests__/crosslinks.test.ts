import { describe, expect, it } from "vitest";

import { INSIGHTS, articlesForService } from "../data/knowledge";
import { SERVICES, SERVICE_BY_SLUG } from "../data/services";

/**
 * THE EDITORIAL ↔ SERVICE GRAPH
 *
 * `Article.services` is the only link between the writing and the work, and it
 * is a plain string that nothing in the type system checks. A service renamed
 * in one file and not the other produces no error, no failed build and no
 * visible defect — the "further reading" block simply renders one row fewer,
 * on a page nobody is looking at that week.
 *
 * That is the exact shape of failure this suite exists for, so the graph is
 * asserted in both directions.
 */

describe("article → service links", () => {
  it("points every tagged slug at a service that exists", () => {
    for (const article of INSIGHTS) {
      for (const slug of article.services ?? []) {
        expect(
          SERVICE_BY_SLUG.get(slug),
          `${article.slug} → ${slug} is dead`,
        ).toBeDefined();
      }
    }
  });

  it("never tags the same service twice on one article", () => {
    for (const article of INSIGHTS) {
      const tagged = article.services ?? [];
      expect(new Set(tagged).size, article.slug).toBe(tagged.length);
    }
  });

  it("keeps the tagging sparse enough to mean something", () => {
    // An article tagged to eight services makes the block on every one of them
    // meaningless, and the reader learns to skip it. See the note on the field.
    for (const article of INSIGHTS) {
      expect(
        (article.services ?? []).length,
        `${article.slug} is tagged too broadly`,
      ).toBeLessThanOrEqual(3);
    }
  });

  it("gives every article somewhere to send a reader", () => {
    // The block is the only honest call to action on an editorial page. An
    // untagged article ends at a contact form, which asks the reader to jump
    // two steps rather than one.
    for (const article of INSIGHTS) {
      expect(
        (article.services ?? []).length,
        `${article.slug} has no service`,
      ).toBeGreaterThan(0);
    }
  });
});

describe("service → article links", () => {
  it("resolves the reverse index to the same pairs", () => {
    for (const service of SERVICES) {
      for (const article of articlesForService(service.slug)) {
        expect(
          article.services,
          `${service.slug} ← ${article.slug} is not reciprocal`,
        ).toContain(service.slug);
      }
    }
  });

  it("returns nothing rather than throwing for an unknown slug", () => {
    expect(articlesForService("not-a-service")).toEqual([]);
  });

  it("covers a majority of services, and names the ones it does not", () => {
    // Not every service needs a piece written for it, and pretending otherwise
    // would mean padding. This asserts the coverage is real rather than
    // incidental, and the message names the gap so it stays visible.
    const uncovered = SERVICES.filter(
      (s) => articlesForService(s.slug).length === 0,
    ).map((s) => s.slug);

    expect(
      SERVICES.length - uncovered.length,
      `no writing yet for: ${uncovered.join(", ")}`,
    ).toBeGreaterThan(SERVICES.length / 2);
  });
});
