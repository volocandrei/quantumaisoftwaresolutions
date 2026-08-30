import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";

import { t } from "../../i18n/chrome";
import { ACTIVE_LOCALE } from "../../lib/activeLocale";
import { localePath } from "../../lib/locale";

/**
 * THE ERROR BOUNDARY
 *
 * Without this, a single thrown error anywhere in the tree unmounts the entire
 * application and the visitor is left looking at a white page with no
 * explanation and no way forward. That was the previous behaviour.
 *
 * ---------------------------------------------------------------------------
 * WHY A CLASS
 * ---------------------------------------------------------------------------
 * React has no hook equivalent. `getDerivedStateFromError` and
 * `componentDidCatch` are class-only APIs and remain so in React 19. This is
 * the one component in the codebase that is not a function, and that is the
 * reason.
 *
 * ---------------------------------------------------------------------------
 * WHAT IT DOES AND DOES NOT SHOW
 * ---------------------------------------------------------------------------
 * The visitor gets a designed page in the Quantum AI system with two real
 * routes out. They never see the message, the stack, or the component trace:
 * an error string can carry a file path, an internal endpoint, a query
 * fragment or a token, and none of that is the visitor's to read.
 *
 * The full error goes to the console in development, where a developer needs
 * it. In production it is handed to `onError` — the seam a real error reporter
 * is wired into, deliberately left as a prop rather than importing a service
 * so that adding monitoring does not mean editing this file. See
 * docs/ARCHITECTURE.md §Error handling.
 *
 * ---------------------------------------------------------------------------
 * RESET
 * ---------------------------------------------------------------------------
 * `resetKey` lets a parent clear the error state on navigation. Without it a
 * boundary that catches on one route stays broken forever, because React
 * Router swaps children beneath a boundary that is still in its error state and
 * the visitor is stuck on the error page even after clicking a link.
 *
 * The reset is derived during render rather than performed in an update
 * lifecycle — see getDerivedStateFromProps for why that difference is visible
 * to the visitor.
 */

type Props = {
  children: ReactNode;
  /** Changing this value clears the error — pass the current pathname. */
  resetKey?: string;
  /** Production error sink. Wire a reporter here; see docs/CONFIGURATION.md. */
  onError?: (error: Error, info: ErrorInfo) => void;
  /** Replaces the default page. Used by the route-level boundary. */
  fallback?: ReactNode;
};

type State = { error: Error | null; seenKey: string | undefined };

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null, seenKey: undefined };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error };
  }

  /*
   * Reset is DERIVED, not performed in componentDidUpdate.
   *
   * The obvious implementation — compare props in componentDidUpdate and call
   * setState — works, but it clears the error one render too late: React has
   * already committed a render of the error page for the new route before the
   * state update lands, so the visitor sees a flash of the error screen when
   * navigating away from it.
   *
   * Deriving it during render means the new route's first commit is already
   * the correct one. It is also what removes the render-after-render that
   * `no-did-update-set-state` correctly warns about.
   */
  static getDerivedStateFromProps(
    props: Props,
    state: State,
  ): Partial<State> | null {
    if (state.seenKey === props.resetKey) return null;
    return { error: null, seenKey: props.resetKey };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // import.meta.env.DEV is statically replaced at build time, so the console
    // call is removed from the production bundle entirely rather than being
    // shipped behind a runtime branch.
    if (import.meta.env.DEV) {
      console.error("[ErrorBoundary]", error, info.componentStack);
    }
    this.props.onError?.(error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    if (this.props.fallback) return this.props.fallback;

    return (
      <section className="shell band errpage">
        <div className="hero__label">
          <span className="chip">
            <span className="chip__dot" />
            {t.errorChip}
          </span>
        </div>

        <h1 className="t-xl">{t.errorHeading}</h1>

        <p className="lede">{t.errorLede}</p>

        <div className="actions">
          {/*
            Deliberately anchors rather than react-router Links. The router is
            part of the tree that just threw, and asking it to navigate out of
            an error it may itself have caused is how a boundary ends up
            catching the same error twice. A full document load is guaranteed
            to work.

            That full load is also the one place in the app where a basename
            does not apply for us: React Router only rewrites <Link>/navigate
            targets, and these are plain <a> tags, so the locale prefix has to
            be attached by hand with localePath. Skip it and a German visitor
            whose page throws at /de/services lands on the English homepage —
            the exact failure the basename design exists to prevent, on the
            one screen that cannot rely on it.
          */}
          <a
            className="btn chroma btn--chromatic"
            href={localePath("/", ACTIVE_LOCALE)}
          >
            {t.errorBackToStart}
          </a>
          <a
            className="btn btn--quiet"
            href={localePath("/contact", ACTIVE_LOCALE)}
          >
            {t.errorTellUs}
          </a>
        </div>

        <p className="errpage__note">{t.errorNote}</p>
      </section>
    );
  }
}
