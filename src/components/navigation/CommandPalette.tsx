import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { AGENTS } from "../../data/agents";
import { ANTI_PATTERNS, BELIEFS } from "../../data/doctrine";
import { PRIMARY_NAV } from "../../data/company";
import { t } from "../../i18n/chrome";
import { FAQS } from "../../data/faq";
import { FLOWS } from "../../data/flows";
import { TIERS } from "../../data/stack";
import { SERVICES } from "../../data/services";
import {
  GLOSSARY,
  GUIDES,
  INSIGHTS,
  USE_CASES,
  termId,
} from "../../data/knowledge";
import { PROJECTS } from "../../data/work";

type Command = {
  id: string;
  label: string;
  kind: string;
  to: string;
  /** Extra text matched against, never displayed. */
  terms?: string;
};

/**
 * Builds the command index from the same data that drives the site, so a new
 * service or article is searchable the moment it is added — no second list to
 * keep in sync.
 */
function buildIndex(): Command[] {
  return [
    ...PRIMARY_NAV.map((n) => ({
      id: `nav:${n.to}`,
      label: n.label,
      kind: "Page",
      to: n.to,
    })),
    {
      id: "nav:/contact",
      label: "Contact",
      kind: "Page",
      to: "/contact",
      terms: "start project enquiry brief configurator",
    },
    {
      id: "nav:/ai",
      label: "AI Knowledge Centre",
      kind: "Page",
      to: "/ai",
      terms: "guides glossary use cases",
    },
    {
      id: "nav:/process",
      label: "The Quantum Method",
      kind: "Page",
      to: "/process",
      terms: "process stages engagement how we work discover define architect",
    },
    {
      id: "nav:/faq",
      label: "Questions",
      kind: "Page",
      to: "/faq",
      terms: "faq pricing security timeline engagement models compliance",
    },
    {
      id: "nav:/technology/ai-architecture",
      label: "AI Architecture",
      kind: "Page",
      to: "/technology/ai-architecture",
      terms: "stack tiers reference architecture orchestration memory tools",
    },
    {
      id: "nav:/ai/anti-patterns",
      label: "AI Anti-Patterns",
      kind: "Page",
      to: "/ai/anti-patterns",
      terms: "mistakes failures demo debt sdk sprawl permission filter evals",
    },
    ...ANTI_PATTERNS.map((a) => ({
      id: `ap:${a.id}`,
      label: a.name,
      kind: "Anti-pattern",
      to: "/ai/anti-patterns",
      terms: `${a.symptom} ${a.tier} ${a.severity}`,
    })),
    ...BELIEFS.map((b) => ({
      id: `blf:${b.n}`,
      label: b.title,
      kind: "Position",
      to: "/about",
      terms: b.line,
    })),
    ...AGENTS.map((a) => ({
      id: `agt:${a.id}`,
      label: a.name,
      kind: "Agent",
      to: "/services/ai-agents",
      terms: `${a.role} ${a.short}`,
    })),
    ...FLOWS.map((f) => ({
      id: `flw:${f.id}`,
      label: f.name,
      kind: "Workflow",
      to: "/services/ai-automation",
      terms: f.before,
    })),
    ...TIERS.map((tier) => ({
      id: `tie:${tier.id}`,
      label: tier.name,
      kind: "Architecture tier",
      to: "/technology/ai-architecture",
      terms: `${tier.role} ${tier.fails}`,
    })),
    ...FAQS.map((f) => ({
      id: `faq:${f.id}`,
      label: f.q,
      kind: "Question",
      to: "/faq",
      terms: f.a.join(" "),
    })),
    ...SERVICES.map((s) => ({
      id: `svc:${s.slug}`,
      label: s.name,
      kind: "Service",
      to: `/services/${s.slug}`,
      terms: `${s.short} ${s.tags.join(" ")}`,
    })),
    ...PROJECTS.map((p) => ({
      id: `prj:${p.slug}`,
      label: p.title,
      kind: "Work",
      to: `/work/${p.slug}`,
      terms: `${p.category} ${p.sector}`,
    })),
    ...INSIGHTS.map((a) => ({
      id: `ins:${a.slug}`,
      label: a.title,
      kind: "Insight",
      to: `/insights/${a.slug}`,
      terms: a.topic,
    })),
    ...GUIDES.map((g) => ({
      id: `gd:${g.slug}`,
      label: g.title,
      kind: "Guide",
      to: `/ai/guides`,
      terms: g.summary,
    })),
    ...USE_CASES.map((u) => ({
      id: `uc:${u.slug}`,
      label: u.title,
      kind: "Use case",
      to: `/ai/use-cases`,
      terms: u.summary,
    })),
    /* The glossary was the one body of content the palette could not reach.
       Fifty-seven definitions are exactly the sort of thing somebody wants to
       look up mid-sentence, and the only route to them was to find the page
       and then filter it. Each entry now deep-links to its own term. */
    ...GLOSSARY.map((g) => ({
      id: `gl:${g.term}`,
      label: g.term,
      kind: "Glossary",
      to: `/ai/glossary#${termId(g.term)}`,
      terms: g.definition,
    })),
  ];
}

export default function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);

  // Inline expression rather than a bare reference: React's contract is that
  // the factory takes no arguments, and passing the function directly relies
  // on that never changing.
  const index = useMemo(() => buildIndex(), []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return index.slice(0, 12);

    // Rank by where the match lands: a label that starts with the query beats
    // one that merely contains it, which beats a match in the hidden terms.
    return (
      index
        .map((cmd) => {
          const label = cmd.label.toLowerCase();
          const terms = (cmd.terms ?? "").toLowerCase();
          let score = -1;
          if (label.startsWith(q)) score = 0;
          else if (label.includes(q)) score = 1;
          else if (terms.includes(q)) score = 2;
          return { cmd, score };
        })
        .filter((r) => r.score >= 0)
        // toSorted: sort() would mutate the array map() just produced, which is
        // harmless here and a trap the moment anyone hoists that map out.
        .toSorted((a, b) => a.score - b.score)
        .slice(0, 20)
        .map((r) => r.cmd)
    );
  }, [query, index]);

  // Reset whenever the palette opens, so it never reopens mid-search.
  useEffect(() => {
    if (!open) return;
    setQuery("");
    setCursor(0);
    // Focus after paint; the input does not exist until this render commits.
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    document.body.dataset.locked = "true";

    return () => {
      cancelAnimationFrame(id);
      delete document.body.dataset.locked;
    };
  }, [open]);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  // Keep the highlighted row in view during keyboard navigation.
  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>('[data-active="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  const go = (to: string) => {
    onClose();
    navigate(to);
  };

  /*
   * Keyboard handling lives on the document, not on the dialog element.
   *
   * It used to be an onKeyDown prop on the dialog div, which works only while
   * focus is inside that subtree. A modal has to be operable regardless of
   * where focus has drifted to — including after a click on the backdrop moves
   * it to the body. Escape in particular must always work: it is the documented
   * way out and the only one some people know.
   *
   * Capture phase, so the palette sees the key before any page-level handler,
   * and the listener only exists while the palette is open.
   */
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setCursor((c) => (results.length === 0 ? 0 : (c + 1) % results.length));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setCursor((c) =>
          results.length === 0 ? 0 : (c - 1 + results.length) % results.length,
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        const hit = results[cursor];
        if (hit) go(hit.to);
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  });

  /*
   * The early return goes LAST, after every hook.
   *
   * It used to sit above the keyboard effect, which meant this component ran
   * five hooks while closed and six while open. React counts hooks per render
   * and throws #310 — "rendered more hooks than during the previous render" —
   * the moment that changes, and an uncaught error during render unmounts the
   * tree. The visible consequence was that pressing the shortcut advertised in
   * the nav replaced the entire site with a blank page.
   *
   * It never showed up in a route sweep or an audit because both navigate; you
   * only reach it by opening the palette. Guarding inside the effect is what
   * keeps the behaviour identical — the listener still only exists while the
   * palette is open — while keeping the hook count constant either way.
   */
  if (!open) return null;

  return (
    /*
      The backdrop is a real <button>, not a div with a click handler.
      A dismissable overlay is a control: as a div it was invisible to
      assistive technology and unreachable from a keyboard, so the only way out
      of the palette for a screen-reader user was Escape — which works, but
      only if you already know it exists.
    */
    <div className="palette__veil">
      <button
        type="button"
        className="palette__scrim"
        aria-label={t.closeCommandPalette}
        tabIndex={-1}
        onMouseDown={(e) => {
          // Only dismiss on a click that both starts and ends on the backdrop.
          if (e.target === e.currentTarget) onClose();
        }}
      />
      {/*
        tabIndex={-1} makes the dialog programmatically focusable, which is
        what the ARIA modal pattern expects: focus has to be able to land inside
        the dialog rather than staying on whatever was behind it. Keyboard
        handling itself is on the document — see the effect above.
      */}
      <div
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-label={t.commandPaletteLabel}
        tabIndex={-1}
      >
        <div className="palette__head">
          <span
            className="mark__q"
            style={{ fontFamily: "var(--machine)", fontSize: "0.75rem" }}
          >
            Q
          </span>
          <input
            ref={inputRef}
            className="palette__input"
            placeholder={t.searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={t.paletteSearchLabel}
            autoComplete="off"
            spellCheck={false}
          />
          <span className="kbd">ESC</span>
        </div>

        <div className="palette__list" ref={listRef} role="listbox">
          {results.length === 0 ? (
            <p className="palette__empty">
              Nothing matches “{query}”. Try a service, a topic, or a page name.
            </p>
          ) : (
            results.map((cmd, i) => (
              <button
                key={cmd.id}
                type="button"
                role="option"
                aria-selected={i === cursor}
                className="palette__item"
                data-active={i === cursor}
                onMouseEnter={() => setCursor(i)}
                onClick={() => go(cmd.to)}
              >
                <span>{cmd.label}</span>
                <span className="palette__kind">{cmd.kind}</span>
              </button>
            ))
          )}
        </div>

        <div className="palette__foot">
          <span className="kbd">↑↓</span>
          <span className="micro">{t.paletteNavigate}</span>
          <span className="kbd">↵</span>
          <span className="micro">{t.paletteOpen}</span>
        </div>
      </div>
    </div>
  );
}
