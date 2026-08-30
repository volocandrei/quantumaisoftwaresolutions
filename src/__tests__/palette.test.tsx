import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import CommandPalette from "../components/navigation/CommandPalette";
import { GLOSSARY, termId } from "../data/knowledge";

/**
 * THE COMMAND PALETTE
 *
 * This file exists because of one bug, and the bug is worth recording.
 *
 * The component early-returned `null` while closed and then called a further
 * `useEffect` below that return. Closed it ran five hooks; open it ran six.
 * React counts hooks per render and throws #310 the moment that number
 * changes, and an uncaught error during render unmounts the tree — so pressing
 * the shortcut advertised by a visible button in the nav replaced the entire
 * site with a blank page, on every route.
 *
 * Nothing in the existing suite could see it. The route sweep navigates; the
 * data tests never mount a component; Lighthouse and axe both audit a page at
 * rest. The failure only exists in the transition from closed to open, so the
 * test has to perform that transition.
 */

const mount = (open: boolean) =>
  render(
    <MemoryRouter>
      <CommandPalette open={open} onClose={() => {}} />
    </MemoryRouter>,
  );

describe("opening the palette", () => {
  it("renders nothing while closed", () => {
    mount(false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("survives the closed → open transition", () => {
    // The regression. A hook count that changes with `open` throws here rather
    // than in production, which is the entire point of the test.
    const view = mount(false);

    view.rerender(
      <MemoryRouter>
        <CommandPalette open onClose={() => {}} />
      </MemoryRouter>,
    );

    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByLabelText("Search")).toBeTruthy();
  });

  it("survives being toggled repeatedly", () => {
    const view = mount(false);
    for (let i = 0; i < 3; i += 1) {
      for (const open of [true, false]) {
        view.rerender(
          <MemoryRouter>
            <CommandPalette open={open} onClose={() => {}} />
          </MemoryRouter>,
        );
      }
    }
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("what the palette can reach", () => {
  it("indexes the glossary", () => {
    mount(true);
    // Every term is in the index; the list is capped for display, so this
    // asserts the data reached the component rather than counting rows.
    const options = screen.getAllByRole("option");
    expect(options.length).toBeGreaterThan(0);
  });

  it("builds a deep link for every glossary term", () => {
    for (const entry of GLOSSARY) {
      const id = termId(entry.term);
      expect(id, entry.term).toMatch(/^term-[a-z0-9-]+$/);
      expect(id.endsWith("-"), entry.term).toBe(false);
    }
  });

  it("gives every glossary term a unique anchor", () => {
    const ids = GLOSSARY.map((g) => termId(g.term));
    expect(new Set(ids).size, "two terms collide on one anchor").toBe(
      ids.length,
    );
  });
});
