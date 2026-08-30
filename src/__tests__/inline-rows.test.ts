import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * INLINE FLEX ROWS BYPASS THE CENTRED COMPOSITION
 *
 * center.css centres this site from one place. It can do that because it states
 * rules about shapes — a block with a revealed heading composes around it, a
 * control row is a flex row and takes `justify-content`, and so on.
 *
 * A `style={{ display: "flex" }}` written on a JSX element is outside all of
 * that. The stylesheet cannot reach it without `!important`, `text-align` does
 * not move flex items, and so the row silently keeps browser-default packing —
 * hard against the start edge — no matter what the block around it is doing.
 *
 * That is not a hypothetical. Four of them shipped: the featured card's meta
 * row and the topic filter on /insights, the technology tags on a project page,
 * and a tag row on a service page. Each sat left-packed beneath a centred
 * heading. The topic filter measured 65px off centre at 840px, where it wraps
 * onto three lines and the error is largest.
 *
 * They are invisible to every tool that reads the stylesheets, which is why
 * this test reads the components instead.
 *
 * ── THE ALLOW-LIST ──────────────────────────────────────────────────────────
 *
 * Chrome is genuinely left-aligned. The footer's link columns are a list to be
 * scanned, not a composition to be centred, so its row is listed below rather
 * than "fixed". Anything added to this list should carry the reason with it.
 */

const LEFT_BY_DESIGN = new Set([
  // The footer's link row sits in a left-aligned column of links, alongside
  // headings that center.css deliberately scopes itself away from via <main>.
  "src/components/Footer.tsx",
]);

function sources(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name).replaceAll("\\", "/");
    // Tests do not render UI, and this file quotes the very pattern it looks
    // for — without this it finds itself in its own doc comment.
    if (entry.isDirectory()) {
      if (entry.name !== "__tests__") sources(p, out);
    } else if (/\.tsx?$/.test(entry.name)) out.push(p);
  }
  return out;
}

describe("inline flex rows", () => {
  it("either centre themselves or are listed as left by design", () => {
    const stranded: string[] = [];

    for (const file of sources("src")) {
      if (LEFT_BY_DESIGN.has(file)) continue;
      const lines = readFileSync(file, "utf8").split("\n");

      lines.forEach((line, i) => {
        if (!/display:\s*"(inline-)?flex"/.test(line)) return;
        // The style object may be written across several lines, so look at the
        // window the declaration lives in rather than the one line.
        const window = lines.slice(i, i + 8).join(" ");
        // A column stacks; there is no main-axis packing to get wrong.
        if (/flexDirection:\s*"column"/.test(window)) return;
        if (/justifyContent/.test(window)) return;
        stranded.push(`${file}:${i + 1}`);
      });
    }

    expect(
      stranded,
      "These inline flex rows will pack against the start edge whatever the " +
        "block around them does. Add justifyContent, or add the file to " +
        "LEFT_BY_DESIGN with the reason.",
    ).toEqual([]);
  });
});
