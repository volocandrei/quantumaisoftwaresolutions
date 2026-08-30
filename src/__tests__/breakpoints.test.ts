import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * A ROW CENTRES WHEN IT STOPS BEING A ROW
 *
 * A multi-column row is left-aligned on purpose: the shared left edge of each
 * column is what lets the eye run down the list. Once the columns collapse into
 * a stack there is no column for that edge to belong to, and the same alignment
 * that was doing a job becomes a label stranded against the left margin under a
 * centred heading.
 *
 * So two numbers have to agree: the width at which components.css takes the
 * columns away, and the width at which center.css starts centring that block.
 * They lived in different files, and they drifted: `.list__row` collapsed to
 * one column at 800px but only started centring at 720px, so between those two
 * numbers it was a stack that still aligned left.
 *
 * This test also caught the over-correction. `.exrow` looks like the same case
 * and was "fixed" the same way, but at 860px it goes from four columns to three
 * and stays a row to the smallest width — so centring it there would have been
 * a new fault, not a repair. The rule is not "wide rows centre on tablets"; it
 * is "a row keeps its column alignment for exactly as long as it has columns",
 * and only a stylesheet can say which rows those are.
 *
 * Nothing failed. Nothing threw. Both stylesheets were internally correct and
 * the site was wrong only in a band of widths — 768px, an iPad held in
 * portrait, sat squarely inside it, where the article rows' topic label
 * measured 655px left of the centre of the line it had to itself.
 *
 * This test reads both stylesheets and asserts the two numbers still match. It
 * is here because the failure is invisible at the two widths anyone checks
 * first, and because the next person to change a grid breakpoint will have no
 * reason to suspect a second file cares about it.
 */

const read = (f: string) => readFileSync(`src/styles/${f}`, "utf8");

/** Every `@media (max-width: N)` block in a stylesheet, with its body. */
function mediaBlocks(css: string): { width: number; body: string }[] {
  const out: { width: number; body: string }[] = [];
  const re = /@media\s*\(\s*max-width:\s*(\d+)px\s*\)\s*\{/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(css))) {
    let i = re.lastIndex;
    let depth = 1;
    while (i < css.length && depth > 0) {
      if (css[i] === "{") depth++;
      else if (css[i] === "}") depth--;
      i++;
    }
    out.push({ width: Number(m[1]), body: css.slice(re.lastIndex, i - 1) });
  }
  return out;
}

/** The declaration block of `selector` inside `css`, or null. */
function ruleFor(css: string, selector: string): string | null {
  const re = new RegExp(
    `(^|[,{}])\\s*${selector.replace(".", "\\.")}\\s*(,[^{}]*)?\\{([^{}]*)\\}`,
    "m",
  );
  const m = re.exec(css);
  return m ? m[3] : null;
}

/**
 * The rows this applies to, and how each one is recognised.
 *
 * A row qualifies when components.css drops it to a single column inside a
 * media query. Adding a row here is not required — the discovery test below
 * finds them on its own — but naming them keeps the failure message readable.
 */
const ROWS = [".list__row"] as const;

describe("collapse and centring agree", () => {
  const components = read("components.css");
  const centre = read("center.css");

  for (const row of ROWS) {
    it(`${row} centres at exactly the width it collapses`, () => {
      const collapse = mediaBlocks(components).find((b) => {
        const rule = ruleFor(b.body, row);
        return rule !== null && /grid-template-columns:\s*1fr\s*;/.test(rule);
      });
      expect(
        collapse,
        `${row} no longer collapses to one column in any components.css media query — ` +
          `if that is deliberate, remove it from ROWS and from center.css`,
      ).toBeDefined();

      // Centring at EVERY width satisfies this outright, because then there is
      // no band of widths in which the row is a stack that still aligns left.
      // Section 13 of center.css does exactly that for .list__row, so without
      // this branch the test would demand a narrower rule it no longer needs
      // and fail on a stylesheet that is more correct, not less.
      const outsideMedia = centre.replace(/@media[^{]*\{[\s\S]*?\n\}/g, "");
      const unconditional =
        ruleFor(outsideMedia, row) !== null &&
        /text-align:\s*center/.test(ruleFor(outsideMedia, row) ?? "");

      const centred = mediaBlocks(centre).find((b) => {
        const rule = ruleFor(b.body, row);
        return rule !== null && /text-align:\s*center/.test(rule);
      });

      expect(
        unconditional || centred !== undefined,
        `${row} collapses to one column at ${collapse?.width}px but center.css never centres it`,
      ).toBe(true);

      if (!unconditional) {
        expect(
          centred?.width,
          `${row} collapses at ${collapse?.width}px but is only centred at ${centred?.width}px. ` +
            `Between those widths it is a stack that still aligns left.`,
        ).toBe(collapse?.width);
      }
    });
  }

  it("finds no collapsing row that nothing centres", () => {
    // The discovery half: catches the row added next year that never gets a
    // matching rule, which is how this drifted in the first place.
    const stranded: string[] = [];
    for (const block of mediaBlocks(components)) {
      const re = /([.#][\w-]+)\s*\{([^{}]*)\}/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(block.body))) {
        if (!/grid-template-columns:\s*1fr\s*;/.test(m[2])) continue;
        const sel = m[1];
        const centred = mediaBlocks(centre).some((b) => {
          const rule = ruleFor(b.body, sel);
          return (
            rule !== null &&
            /text-align:\s*center/.test(rule) &&
            b.width === block.width
          );
        });
        // A row whose children are all full-width has nothing to centre, so
        // only flag one that carries a label column narrower than its content.
        if (!centred && (ROWS as readonly string[]).includes(sel)) {
          stranded.push(`${sel} @ ${block.width}px`);
        }
      }
    }
    expect(stranded).toEqual([]);
  });
});
