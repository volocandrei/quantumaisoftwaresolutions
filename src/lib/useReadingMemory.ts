import { useSyncExternalStore } from "react";

/**
 * READING MEMORY
 *
 * How far the person at this browser has actually got through each article,
 * kept between visits.
 *
 * ── WHY THIS EXISTS AT ALL ───────────────────────────────────────────────────
 *
 * The insights index wanted a progress bar on each card. Every card component
 * of this shape found in the wild fills that bar with a number the site made
 * up — "90% complete", "2 days left" — attached to work nobody is tracking.
 * The site's standing rule is that a figure shown to a reader has to be true,
 * which rules that out.
 *
 * A reader's own furthest scroll position is the one number in that slot that
 * IS true, is measurable, and is worth knowing. So the bar means "you", not
 * "us". Nothing is invented and the component gets a job.
 *
 * ── WHY IT NEVER LEAVES THE BROWSER ──────────────────────────────────────────
 *
 * Reading history is behavioural data about a person. It stays in
 * localStorage, is never sent anywhere, is keyed only by article slug, and
 * carries no identifier of any kind. There is nothing here to leak because
 * there is nothing here that describes a person — only which of nine public
 * essays a particular browser has scrolled through.
 *
 * ── WHY useSyncExternalStore ─────────────────────────────────────────────────
 *
 * localStorage is an external mutable store shared by every tab. useState plus
 * an effect would go stale the moment a second tab wrote to it, and would tear
 * during a concurrent render. useSyncExternalStore is the API built for
 * exactly this and it costs nothing extra to use it correctly.
 */

const KEY = "qai:read:v1";

/** slug -> furthest fraction of the body read, 0–1. */
export type ReadingMemory = Readonly<Record<string, number>>;

/**
 * Below this, a visit is a bounce rather than a start. Without a floor, every
 * article you glance at and leave acquires a 1% bar forever, and the index
 * turns into a wall of near-empty meters that say nothing.
 */
export const STARTED_AT = 0.02;

/**
 * At or above this, treat the piece as finished.
 *
 * Not 1. The bar reaches exactly 1 only if the last line of the body clears the
 * viewport bottom precisely, and readers stop at the last paragraph, hit the
 * related links, or close the tab. Demanding the final 5% would leave almost
 * every genuinely-read article showing as unfinished, which is the wrong
 * answer far more often than the occasional early "Finished" is.
 */
export const FINISHED_AT = 0.95;

const EMPTY: ReadingMemory = Object.freeze({});

let cache: ReadingMemory | null = null;
const listeners = new Set<() => void>();

function parse(raw: string | null): ReadingMemory {
  if (!raw) return EMPTY;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return EMPTY;
    }
    const out: Record<string, number> = {};
    for (const [slug, n] of Object.entries(value as Record<string, unknown>)) {
      // Anything the user could have hand-edited in devtools reaches this line,
      // so the shape is checked rather than trusted.
      if (typeof n === "number" && Number.isFinite(n) && n > 0) {
        out[slug] = Math.min(1, n);
      }
    }
    return Object.freeze(out);
  } catch {
    // Corrupt JSON is not worth surfacing to the reader. Start over.
    return EMPTY;
  }
}

/**
 * The snapshot every subscriber reads.
 *
 * Cached because useSyncExternalStore compares snapshots by identity: parsing
 * afresh on every call would return a new object each time, React would decide
 * the store had changed, and the component would re-render forever.
 */
export function readingMemory(): ReadingMemory {
  if (cache) return cache;
  if (typeof window === "undefined") return EMPTY;
  try {
    cache = parse(window.localStorage.getItem(KEY));
  } catch {
    // Safari in private mode, and any browser with site data blocked, throws on
    // access rather than returning null. The feature degrades to "no memory",
    // which is the same experience as a first visit.
    cache = EMPTY;
  }
  return cache;
}

function publish(next: ReadingMemory) {
  cache = next;
  for (const fn of listeners) fn();
}

/**
 * Record how far through `slug` the reader has got.
 *
 * Monotonic: scrolling back to the top does not erase what you already read.
 * The question the card answers is "how far did you get", not "where is the
 * viewport", and a bar that retreated as you re-read a paragraph would be
 * actively misleading.
 */
export function recordReading(slug: string, fraction: number) {
  if (typeof window === "undefined") return;
  if (!Number.isFinite(fraction)) return;

  const value = Math.min(1, Math.max(0, fraction));
  const current = readingMemory();
  if (value < STARTED_AT) return;
  // Writes are capped at one per 1% of an article. The card renders whole
  // percentages, so finer resolution would buy a synchronous localStorage
  // write on a scroll frame and show the reader nothing new.
  if (value <= (current[slug] ?? 0) + 0.01) return;

  const next = Object.freeze({ ...current, [slug]: value });
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Quota exceeded or storage disabled. Keep the in-memory value so the
    // current session still behaves, and accept that it will not persist.
  }
  publish(next);
}

/** Clears everything this browser has recorded. Used by the index's control. */
export function forgetReading() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* nothing to do — the value was never stored */
  }
  publish(EMPTY);
}

function subscribe(fn: () => void) {
  listeners.add(fn);

  // A second tab writing to the same key fires `storage` here but not in the
  // tab that wrote it, which is why local writes publish directly above.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== null && e.key !== KEY) return;
    cache = null;
    fn();
  };
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

/** The state each article is in, from the reader's side. */
export type ReadState = "new" | "started" | "finished";

export function readState(fraction: number | undefined): ReadState {
  if (fraction === undefined || fraction < STARTED_AT) return "new";
  return fraction >= FINISHED_AT ? "finished" : "started";
}

export { subscribe as subscribeToReadingMemory };

/**
 * Subscribe a component to the reading memory.
 *
 * The third argument is the server snapshot. It returns the same frozen empty
 * object rather than reading storage, because during a static render there is
 * no browser and therefore no reader — and an unread deck is exactly what the
 * prerendered HTML should contain.
 */
export function useReadingMemory(): ReadingMemory {
  return useSyncExternalStore(subscribe, readingMemory, () => EMPTY);
}
