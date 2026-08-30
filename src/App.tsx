import { Suspense, lazy, useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import ErrorBoundary from "./components/system/ErrorBoundary";
import Nav from "./components/navigation/Nav";
import CommandPalette from "./components/navigation/CommandPalette";
import Footer from "./components/Footer";
import PageWipe from "./components/PageWipe";
import { t } from "./i18n/chrome";
import { ALIASES } from "./lib/routes";
import { useReveal } from "./lib/useReveal";
import { useParallax } from "./lib/useScroll";
import { useScene, useSpatial } from "./lib/useSpatial";
import { useTheme } from "./lib/useTheme";
import Home from "./pages/Home";

/**
 * Route-level code splitting.
 *
 * Home is eager because it owns the hero and the largest render; splitting it
 * would put a chunk request in front of first paint for no benefit. Everything
 * else loads on navigation, which keeps the initial bundle to the homepage plus
 * the shell.
 */
const Services = lazy(() => import("./pages/Services"));
const ServiceDetail = lazy(() => import("./pages/ServiceDetail"));
const Work = lazy(() => import("./pages/Work"));
const WorkDetail = lazy(() => import("./pages/WorkDetail"));
const About = lazy(() => import("./pages/About"));
const Process = lazy(() => import("./pages/Process"));
const Technology = lazy(() => import("./pages/Technology"));
const AiArchitecture = lazy(() => import("./pages/AiArchitecture"));
const Faq = lazy(() => import("./pages/Faq"));
const Insights = lazy(() => import("./pages/Insights"));
const InsightDetail = lazy(() => import("./pages/InsightDetail"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Legal = lazy(() => import("./pages/Legal"));

const AiHub = lazy(() =>
  import("./pages/Ai").then((m) => ({ default: m.AiHub })),
);
const AiGuides = lazy(() =>
  import("./pages/Ai").then((m) => ({ default: m.AiGuides })),
);
const AiUseCases = lazy(() =>
  import("./pages/Ai").then((m) => ({ default: m.AiUseCases })),
);
const AiGlossary = lazy(() =>
  import("./pages/Ai").then((m) => ({ default: m.AiGlossary })),
);
const AntiPatterns = lazy(() => import("./pages/AntiPatterns"));

/**
 * A client-side route change keeps the browser scroll position, which lands the
 * visitor halfway down a page they have never seen. Reset on every navigation,
 * and move focus to the main landmark so keyboard and screen reader users are
 * not left at the end of the previous document.
 */
function OnNavigate() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const toTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.getElementById("main")?.focus({ preventScroll: true });
    };

    if (!hash) {
      toTop();
      return;
    }

    /*
     * A fragment has to survive a lazy route chunk.
     *
     * Every route in this file is behind React.lazy, so on the frame the URL
     * changes the target element usually does not exist yet — the page is
     * still Suspense. Looking once and giving up is why deep links into a
     * code-split SPA so often land at the top of the page, which would make
     * the glossary's per-term URLs worthless.
     *
     * So it retries per frame against a deadline. Bounded rather than
     * indefinite: a fragment naming something that has since been removed must
     * stop searching and behave like an ordinary navigation instead of
     * spinning for the life of the page.
     */
    let frame = 0;
    const deadline = performance.now() + 1500;

    const find = () => {
      const id = decodeURIComponent(hash.slice(1));
      const target = id ? document.getElementById(id) : null;

      if (!target) {
        if (performance.now() < deadline) frame = requestAnimationFrame(find);
        else toTop();
        return;
      }

      target.scrollIntoView({ block: "center", behavior: "instant" });

      // Scrolling moves the viewport; it does not move focus, so a keyboard or
      // screen-reader user following the same link is left wherever they were.
      // Anything can be a fragment target, so most of them are not focusable
      // until told otherwise.
      if (!target.hasAttribute("tabindex")) {
        target.setAttribute("tabindex", "-1");
      }
      target.focus({ preventScroll: true });
    };

    frame = requestAnimationFrame(find);
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);

  return null;
}

/**
 * ROUTE FALLBACK
 *
 * Shown while a lazy route chunk downloads.
 *
 * The previous version was an empty div reserving 70svh, on the reasoning that
 * a spinner for a 30ms chunk is worse than nothing. That reasoning holds on a
 * fast connection and fails badly on a slow one: on 3G a 30KB chunk is closer
 * to a second, and a blank screen for a second after a click reads as a broken
 * link, not as loading.
 *
 * This is the compromise. The skeleton reserves the same height so nothing
 * shifts when the real content arrives — which is what protects CLS — and it
 * only becomes visible after 300ms, via a CSS animation delay. Under 300ms the
 * visitor sees exactly what they saw before: nothing.
 *
 * `role="status"` with a visually hidden label is what makes the wait audible
 * to a screen reader, which an empty div never was.
 */
function Loading() {
  return (
    <div className="routeload" role="status">
      <span className="sr-only">{t.loadingPage}</span>
      <span className="routeload__bar" aria-hidden="true" />
      <span className="routeload__block" aria-hidden="true" />
      <span
        className="routeload__block routeload__block--short"
        aria-hidden="true"
      />
    </div>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const [command, setCommand] = useState(false);
  const { theme, toggle } = useTheme();
  useReveal();
  // Three document-level drivers, mounted once. Each writes CSS custom
  // properties rather than React state, so pointer and scroll motion never
  // enters the render loop. See lib/useSpatial.ts.
  useSpatial();
  useScene();
  useParallax();

  // ⌘K / Ctrl+K anywhere. The visible handle in the nav is the discoverable
  // affordance; this is the one people actually use.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommand((open) => !open);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <a className="skip" href="#main">
        {t.skipToContent}
      </a>

      <OnNavigate />
      <PageWipe />
      <Nav
        onOpenCommand={() => setCommand(true)}
        theme={theme}
        onToggleTheme={toggle}
      />

      {/*
        The route-level boundary.

        It sits INSIDE <main> and outside <Routes>, which is the position that
        matters: a throw in any page is contained to the content area, so the
        navigation, the command palette and the footer all keep working and the
        visitor has somewhere to go. A boundary wrapped around the whole app
        would take those with it.

        `resetKey={pathname}` clears the error on navigation. Without it the
        boundary stays latched after the first throw and every subsequent route
        renders the error page, even though the new route is fine.
      */}
      <main id="main" tabIndex={-1}>
        <ErrorBoundary resetKey={pathname}>
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<Home />} />

              <Route path="/services" element={<Services />} />
              <Route path="/services/:slug" element={<ServiceDetail />} />

              <Route path="/work" element={<Work />} />
              <Route path="/work/:slug" element={<WorkDetail />} />

              <Route path="/about" element={<About />} />
              <Route path="/process" element={<Process />} />
              <Route path="/technology" element={<Technology />} />
              <Route
                path="/technology/ai-architecture"
                element={<AiArchitecture />}
              />

              <Route path="/faq" element={<Faq />} />

              <Route path="/insights" element={<Insights />} />
              <Route path="/insights/:slug" element={<InsightDetail />} />

              <Route path="/ai" element={<AiHub />} />
              <Route path="/ai/guides" element={<AiGuides />} />
              <Route path="/ai/use-cases" element={<AiUseCases />} />
              <Route path="/ai/glossary" element={<AiGlossary />} />
              <Route path="/ai/anti-patterns" element={<AntiPatterns />} />

              <Route path="/contact" element={<Contact />} />

              {/* One component, two routes — it reads the path to pick the
                document. See src/pages/Legal.tsx. */}
              <Route path="/privacy" element={<Legal />} />
              <Route path="/terms" element={<Legal />} />

              {/* Aliases. Declared once in lib/routes.ts and redirected with
                replace, so the alias never enters the history stack and the
                back button behaves as the visitor expects. */}
              {Object.entries(ALIASES).map(([from, to]) => (
                <Route
                  key={from}
                  path={from}
                  element={<Navigate to={to} replace />}
                />
              ))}

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>

      <Footer />

      <CommandPalette open={command} onClose={() => setCommand(false)} />
    </>
  );
}
