import { ACTIVE_LOCALE } from "../lib/activeLocale";
import type { Locale } from "../lib/locale";

/**
 * THE CHROME DICTIONARY
 *
 * ── WHAT IS IN HERE AND WHAT IS NOT ─────────────────────────────────────────
 *
 * Strings that describe the site's structure. Not strings that name the
 * company's offering — the twenty-four service names, the article titles, "The
 * Quantum Method" — which live in src/data/ and are translated when that layer
 * is, in one place, by somebody writing rather than mapping.
 *
 * A German visitor therefore gets German furniture around an English
 * catalogue. That is what a partially launched locale honestly is, and it is
 * only ever seen by somebody who typed the URL: draft locales are noindex and
 * absent from the sitemap. See src/lib/locale.ts.
 *
 * ── WHY THERE ARE NO KEYS ───────────────────────────────────────────────────
 *
 * No t("nav.menu.open"). English is the type, so `Record<Locale, typeof en>`
 * makes a missing German string a compile error naming the exact field, and
 * adding a fourth locale a tsc failure rather than a page with holes in it. A
 * dotted-key lookup moves both of those discoveries to runtime, in front of a
 * visitor, in a language the person who broke it does not read.
 */
const en = {
  skipToContent: "Skip to content",
  loadingPage: "Loading page",

  homeLabel: "QuantumAI Software Solutions, home",
  primaryNav: "Primary",
  openCommandPalette: "Open command palette",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  menu: "Menu",
  switchToLight: "Switch to light mode",
  switchToDark: "Switch to dark mode",
  lightMode: "Light mode",
  darkMode: "Dark mode",

  servicesRegion: "Services",
  alsoLabel: "Also",
  allServices: "All services",

  nextStep: "Next step",
  closingLead: "Tell us what your ",
  closingHighlight: "data",
  closingTail: " actually looks like.",
  startProject: "Start a project",
  tagline: "Intelligent systems, software and automation.",
  commandHint: "Press ⌘K anywhere",

  notFoundStatus: "Status 404",
  notFoundHeading: "System not found.",
  notFoundLede:
    "That route does not resolve. The link may be old, or the address may have a typo in it.",
  notFoundTraceResolve: "resolve",
  notFoundTraceNoMatch: "route table: no match",
  notFoundTraceFallback: "fallback: 404",
  notFoundTraceHint: "hint",
  notFoundHint: "press ⌘K to search every page, service and article",
  returnToStart: "Return to start",

  /**
   * Navigation labels, keyed by the route they point at.
   *
   * The labels themselves live in src/data/company.ts and stay English there —
   * localising at the render site keeps a content module free of a dependency
   * on the i18n layer. Only structural destinations appear here; a service page
   * is named by its service, not by its navigation entry.
   */
  nav: {
    "/services": "Services",
    "/work": "Work",
    "/technology": "Technology",
    "/insights": "Insights",
    "/about": "About",
    "/privacy": "Privacy",
    "/terms": "Terms",
  } as Record<string, string>,

  /** Footer column headings. The items beneath them are offering names. */
  footerColumns: {
    Intelligence: "Intelligence",
    Build: "Build",
    Studio: "Studio",
    Company: "Company",
  } as Record<string, string>,
};
// NOT `as const`. It is the obvious thing to write here and it inverts the
// whole mechanism: with it, `skipToContent` has the type "Skip to content"
// rather than string, so `const de: typeof en` would be required to say "Skip
// to content" in German too, and every translated line becomes a type error.
// Plain inference gives `string`, which is what makes typeof en a shape that
// German and French must fill rather than a value they must repeat.

const de: typeof en = {
  skipToContent: "Zum Inhalt springen",
  loadingPage: "Seite wird geladen",

  homeLabel: "QuantumAI Software Solutions, Startseite",
  primaryNav: "Hauptnavigation",
  openCommandPalette: "Befehlspalette öffnen",
  openMenu: "Menü öffnen",
  closeMenu: "Menü schließen",
  menu: "Menü",
  switchToLight: "Zu hellem Modus wechseln",
  switchToDark: "Zu dunklem Modus wechseln",
  lightMode: "Heller Modus",
  darkMode: "Dunkler Modus",

  servicesRegion: "Leistungen",
  alsoLabel: "Außerdem",
  allServices: "Alle Leistungen",

  nextStep: "Nächster Schritt",
  closingLead: "Sagen Sie uns, wie Ihre ",
  closingHighlight: "Daten",
  closingTail: " wirklich aussehen.",
  startProject: "Projekt starten",
  tagline: "Intelligente Systeme, Software und Automatisierung.",
  commandHint: "Überall ⌘K drücken",

  notFoundStatus: "Status 404",
  notFoundHeading: "System nicht gefunden.",
  notFoundLede:
    "Diese Adresse führt nirgendwohin. Der Link ist möglicherweise veraltet, oder die Adresse enthält einen Tippfehler.",
  notFoundTraceResolve: "auflösen",
  notFoundTraceNoMatch: "Routentabelle: kein Treffer",
  notFoundTraceFallback: "Fallback: 404",
  notFoundTraceHint: "Hinweis",
  notFoundHint:
    "⌘K drücken, um alle Seiten, Leistungen und Artikel zu durchsuchen",
  returnToStart: "Zurück zum Anfang",

  nav: {
    "/services": "Leistungen",
    "/work": "Arbeiten",
    "/technology": "Technologie",
    "/insights": "Einblicke",
    "/about": "Über uns",
    "/privacy": "Datenschutz",
    "/terms": "AGB",
  },

  footerColumns: {
    Intelligence: "Intelligenz",
    Build: "Entwicklung",
    Studio: "Studio",
    Company: "Unternehmen",
  },
};

const fr: typeof en = {
  skipToContent: "Aller au contenu",
  loadingPage: "Chargement de la page",

  homeLabel: "QuantumAI Software Solutions, accueil",
  primaryNav: "Principale",
  openCommandPalette: "Ouvrir la palette de commandes",
  openMenu: "Ouvrir le menu",
  closeMenu: "Fermer le menu",
  menu: "Menu",
  switchToLight: "Passer en mode clair",
  switchToDark: "Passer en mode sombre",
  lightMode: "Mode clair",
  darkMode: "Mode sombre",

  servicesRegion: "Services",
  alsoLabel: "Également",
  allServices: "Tous les services",

  nextStep: "Prochaine étape",
  closingLead: "Dites-nous à quoi ressemblent vraiment vos ",
  closingHighlight: "données",
  closingTail: ".",
  startProject: "Démarrer un projet",
  tagline: "Systèmes intelligents, logiciels et automatisation.",
  commandHint: "Appuyez sur ⌘K partout",

  notFoundStatus: "Statut 404",
  notFoundHeading: "Système introuvable.",
  notFoundLede:
    "Cette adresse ne mène nulle part. Le lien est peut-être ancien, ou l'adresse contient une faute de frappe.",
  notFoundTraceResolve: "résoudre",
  notFoundTraceNoMatch: "table de routage : aucune correspondance",
  notFoundTraceFallback: "repli : 404",
  notFoundTraceHint: "astuce",
  notFoundHint:
    "appuyez sur ⌘K pour chercher dans toutes les pages, services et articles",
  returnToStart: "Retour à l'accueil",

  nav: {
    "/services": "Services",
    "/work": "Réalisations",
    "/technology": "Technologie",
    "/insights": "Analyses",
    "/about": "À propos",
    "/privacy": "Confidentialité",
    "/terms": "Conditions",
  },

  footerColumns: {
    Intelligence: "Intelligence",
    Build: "Développement",
    Studio: "Studio",
    Company: "Entreprise",
  },
};

export const CHROME: Record<Locale, typeof en> = { en, de, fr };

/** The active locale's strings. A constant, for the reason ACTIVE_LOCALE is. */
export const t = CHROME[ACTIVE_LOCALE];

/**
 * A navigation label for a route, falling back to the English one in the data.
 *
 * The fallback is not defensive padding: it is what lets a new entry be added
 * to PRIMARY_NAV or FOOTER_NAV without this file, appearing in English
 * everywhere until somebody translates it — which is the same rule the
 * offering names already follow.
 */
export function navLabel(to: string, fallback: string): string {
  return t.nav[to] ?? fallback;
}
