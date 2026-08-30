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
 * ── WHERE THE LINE FALLS, LINK BY LINK ──────────────────────────────────────
 *
 * The same test applies wherever a structural destination is linked, not only
 * to PRIMARY_NAV/FOOTER_NAV/LEGAL_NAV as a group: a link's label is translated
 * when it describes its destination, and left alone when it IS the
 * destination's name. "Process" describes what is at /process; "The Quantum
 * Method" is what that page calls itself. "Questions" describes /faq; "AI
 * Knowledge Centre" names /ai. The dictionary decides this — via `nav` and
 * `navLabel` below — not which array or component the link happens to live in.
 * A literal that skips `navLabel` because it is inline in a component rather
 * than sourced from src/data/company.ts translates by accident depending on
 * which file somebody copied it from, which is what this rule replaces.
 *
 * `/ai` is deliberately absent from `nav`: "AI Knowledge Centre" is the page's
 * name, and `navLabel`'s fallback to the untranslated data label is what
 * leaves a name alone without a special case here.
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
   * The error boundary — src/components/system/ErrorBoundary.tsx. A full-page
   * visitor-facing screen, chrome by the same test as NotFound, missed by the
   * original scope because nothing enumerated it directly.
   */
  errorChip: "Unhandled error",
  errorHeading: "Something in this page failed.",
  errorLede:
    "Not your fault, and not something you can work around by trying again in the same place. The rest of the site is unaffected.",
  errorBackToStart: "Back to the start",
  errorTellUs: "Tell us what you were doing",
  errorNote:
    "If this keeps happening, the last thing you clicked is the useful detail — we can find the rest from that.",

  /** CommandPalette affordances. The results themselves are offering, not chrome. */
  searchPlaceholder: "Search services, work, insights…",
  paletteNavigate: "Navigate",
  paletteOpen: "Open",
  closeCommandPalette: "Close command palette",
  commandPaletteLabel: "Quantum command",
  paletteSearchLabel: "Search",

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
    "/process": "Process",
    "/faq": "Questions",
    "/contact": "Contact",
  } as Record<string, string>,

  /** Footer column headings. The items beneath them are offering names. */
  footerColumns: {
    Intelligence: "Intelligence",
    Build: "Build",
    Studio: "Studio",
    Company: "Company",
  } as Record<string, string>,

  /**
   * The enquiry form — src/pages/Contact.tsx and src/components/system/
   * Intake.tsx (the homepage stage selector that hands off to it).
   *
   * What is NOT here: ENQUIRY_INTENTS, BUDGETS and TIMELINES in
   * src/lib/enquiry.ts. Those values are submitted in the enquiry itself and
   * are what a saved draft is re-validated against on restore — translating
   * them would discard the draft of anyone who switched language mid-enquiry,
   * and would send an enquiry nobody at this end can group. They, and the
   * intent buttons that render them, stay canonical English. So does the
   * honeypot's "Website" label: aria-hidden, out of the tab order, and named
   * for what a bot expects to find, not a visitor.
   *
   * Also not here, deliberately, for now: the `unreachable` and `unconfigured`
   * status paragraphs and the unconfigured-endpoint notice in Contact.tsx, and
   * the mailto-fallback variant of the `failed` message. All four only render
   * once a contact address is configured (or, for the mailto variant, once it
   * is not a placeholder) — see CONTACT_IS_PLACEHOLDER in src/lib/site.ts —
   * which today is never. Translating a message about an inbox that does not
   * exist yet is work that may never be read.
   */
  form: {
    intentsLabel: "Select everything that applies",
    name: "Name",
    company: "Company",
    email: "Email",
    budget: "Budget range",
    timeline: "Timeline",
    detail: "What does your data look like?",
    selectPlaceholder: "Select",
    submit: "Send enquiry",
    submitByEmail: "Email this enquiry",
    sending: "Sending",
    sent: "Sent. We reply within two working days, from an engineer.",
    failed:
      "That did not send. Your answers are still in the form above — try again in a moment.",
    beforeYouWrite: "Before you write",
    beforeYouWriteAnything: "Before you write anything",
    carryingForward: "Carrying forward",
    whichStages: "Which stages does it touch?",
    selectAllThatApply: "Select all that apply.",

    errIntentsEmpty: "Pick at least one.",
    errIntentsAll: "That is everything we do. Narrow it down.",
    errNameEmpty: "Tell us who you are.",
    errNameLong: "That is longer than a name.",
    errCompanyLong: "Shorten this to the company name.",
    errEmailEmpty: "We need somewhere to reply.",
    errEmailLong: "That address is too long to be real.",
    errEmailShape: "That address is missing something.",
    errDetailShort: "A sentence or two about the data, at minimum.",
    /**
     * Function-valued rather than a plain string: it interpolates the limit,
     * so a bare dictionary lookup cannot hold it. The English render must stay
     * byte-identical to the literal it replaced — see src/lib/enquiry.ts.
     */
    errDetailLong: (max: string) =>
      `Keep it under ${max} characters — we will ask for the rest.`,

    /*
     * Beyond the strings above (which the plan enumerated), found on the
     * sweep of Intake.tsx: two more visitor-facing UI strings that are
     * plainly chrome by the same test — read or acted on, naming nothing
     * about the company's offering — and were simply not on the original
     * list. Translated here rather than left, unlike the four paragraphs
     * noted above, because these render today, on every visit.
     */
    intakeEmpty: "Nothing selected yet — pick a stage above.",
    letsGo: "Let's go",
  },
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

  errorChip: "Unbehandelter Fehler",
  errorHeading: "Etwas auf dieser Seite ist fehlgeschlagen.",
  errorLede:
    "Das liegt nicht an Ihnen, und ein erneuter Versuch an derselben Stelle behebt es nicht. Der Rest der Website ist davon nicht betroffen.",
  errorBackToStart: "Zurück zum Anfang",
  errorTellUs: "Sagen Sie uns, was Sie gerade taten",
  errorNote:
    "Wenn das wiederholt auftritt, ist der letzte Klick der entscheidende Hinweis — daraus lässt sich der Rest rekonstruieren.",

  searchPlaceholder: "Leistungen, Arbeiten, Einblicke suchen…",
  paletteNavigate: "Navigieren",
  paletteOpen: "Öffnen",
  closeCommandPalette: "Befehlspalette schließen",
  commandPaletteLabel: "Quantum-Befehlspalette",
  paletteSearchLabel: "Suche",

  nav: {
    "/services": "Leistungen",
    "/work": "Arbeiten",
    "/technology": "Technologie",
    "/insights": "Einblicke",
    "/about": "Über uns",
    "/privacy": "Datenschutz",
    "/terms": "AGB",
    "/process": "Ablauf",
    "/faq": "Fragen",
    "/contact": "Kontakt",
  },

  footerColumns: {
    Intelligence: "Intelligenz",
    Build: "Entwicklung",
    Studio: "Studio",
    Company: "Unternehmen",
  },

  form: {
    intentsLabel: "Wählen Sie alles aus, was zutrifft",
    name: "Name",
    company: "Unternehmen",
    email: "E-Mail",
    budget: "Budgetrahmen",
    timeline: "Zeitrahmen",
    detail: "Wie sehen Ihre Daten aus?",
    selectPlaceholder: "Bitte wählen",
    submit: "Anfrage senden",
    submitByEmail: "Anfrage per E-Mail senden",
    sending: "Wird gesendet",
    sent: "Gesendet. Wir antworten innerhalb von zwei Werktagen, von einem Ingenieur.",
    failed:
      "Das wurde nicht gesendet. Ihre Angaben stehen noch im Formular — versuchen Sie es gleich noch einmal.",
    beforeYouWrite: "Bevor Sie schreiben",
    beforeYouWriteAnything: "Bevor Sie etwas schreiben",
    carryingForward: "Wird übernommen",
    whichStages: "Welche Phasen betrifft es?",
    selectAllThatApply: "Mehrfachauswahl möglich.",

    errIntentsEmpty: "Wählen Sie mindestens eines aus.",
    errIntentsAll: "Das ist alles, was wir tun. Grenzen Sie es ein.",
    errNameEmpty: "Sagen Sie uns, wer Sie sind.",
    errNameLong: "Das ist länger als ein Name.",
    errCompanyLong: "Kürzen Sie dies auf den Firmennamen.",
    errEmailEmpty: "Wir brauchen eine Adresse für die Antwort.",
    errEmailLong: "Diese Adresse ist zu lang, um echt zu sein.",
    errEmailShape: "Dieser Adresse fehlt etwas.",
    errDetailShort: "Mindestens ein, zwei Sätze über die Daten.",
    errDetailLong: (max: string) =>
      `Beschränken Sie sich auf höchstens ${max} Zeichen — wir fragen nach dem Rest.`,

    intakeEmpty: "Noch nichts ausgewählt — wählen Sie oben eine Phase aus.",
    letsGo: "Los geht's",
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

  errorChip: "Erreur non gérée",
  errorHeading: "Quelque chose a échoué sur cette page.",
  errorLede:
    "Ce n'est pas de votre fait, et refaire une tentative au même endroit n'y changera rien. Le reste du site n'est pas concerné.",
  errorBackToStart: "Retour au début",
  errorTellUs: "Dites-nous ce que vous faisiez",
  errorNote:
    "Si cela se reproduit, la dernière chose sur laquelle vous avez cliqué est l'indice utile — nous pouvons reconstituer le reste à partir de là.",

  searchPlaceholder: "Rechercher services, réalisations, analyses…",
  paletteNavigate: "Naviguer",
  paletteOpen: "Ouvrir",
  closeCommandPalette: "Fermer la palette de commandes",
  commandPaletteLabel: "Palette de commandes Quantum",
  paletteSearchLabel: "Recherche",

  nav: {
    "/services": "Services",
    "/work": "Réalisations",
    "/technology": "Technologie",
    "/insights": "Analyses",
    "/about": "À propos",
    "/privacy": "Confidentialité",
    "/terms": "Conditions",
    "/process": "Démarche",
    "/faq": "Questions",
    "/contact": "Contact",
  },

  footerColumns: {
    Intelligence: "Intelligence",
    Build: "Développement",
    Studio: "Studio",
    Company: "Entreprise",
  },

  form: {
    intentsLabel: "Sélectionnez tout ce qui s'applique",
    name: "Nom",
    company: "Entreprise",
    email: "E-mail",
    budget: "Budget",
    timeline: "Délai",
    detail: "À quoi ressemblent vos données ?",
    selectPlaceholder: "Choisir",
    submit: "Envoyer la demande",
    submitByEmail: "Envoyer cette demande par e-mail",
    sending: "Envoi en cours",
    sent: "Envoyé. Nous répondons sous deux jours ouvrés, par un ingénieur.",
    failed:
      "L'envoi a échoué. Vos réponses sont toujours dans le formulaire — réessayez dans un instant.",
    beforeYouWrite: "Avant d'écrire",
    beforeYouWriteAnything: "Avant d'écrire quoi que ce soit",
    carryingForward: "Repris",
    whichStages: "Quelles étapes sont concernées ?",
    selectAllThatApply: "Plusieurs choix possibles.",

    errIntentsEmpty: "Choisissez-en au moins un.",
    errIntentsAll: "C'est tout ce que nous faisons. Précisez.",
    errNameEmpty: "Dites-nous qui vous êtes.",
    errNameLong: "C'est plus long qu'un nom.",
    errCompanyLong: "Réduisez ceci au nom de l'entreprise.",
    errEmailEmpty: "Il nous faut une adresse pour répondre.",
    errEmailLong: "Cette adresse est trop longue pour être réelle.",
    errEmailShape: "Il manque quelque chose à cette adresse.",
    errDetailShort: "Une ou deux phrases sur les données, au minimum.",
    errDetailLong: (max: string) =>
      `Restez sous ${max} caractères — nous vous demanderons la suite.`,

    intakeEmpty:
      "Rien n'est encore sélectionné — choisissez une étape ci-dessus.",
    letsGo: "Allons-y",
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
