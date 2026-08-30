# Changelog

Meaningful changes to the Quantum AI platform.

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versioning: [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added

- **A share card per URL, instead of one for the whole site.** Sixty-five pages
  unfurled identically in Slack, on LinkedIn and on X: a link to an article, a
  link to a service and a link to the homepage all showed the same generic
  image. For a business whose acquisition rests on seventeen articles and
  twenty-four service pages, the card is the entire advertisement for a link and
  it was saying nothing about what was behind it.

  `npm run og:pages` now composes a 1200x630 JPEG per route from that page's own
  title, its own eyebrow and its own artwork, in Geist, on the brand ground.
  Split rather than overlaid — type at left, the photograph bleeding off the
  right edge — so nothing is laid over the picture and nothing needs a scrim.
  Sixty-five cards, 59 kB average.

  **Not part of `npm run build`.** It drives headless Chrome, and a build that
  needs a browser fails on any machine without one. The cards are generated on
  demand and committed; the prerenderer checks each file on disk and falls back
  to the original card for anything missing, so a partial or skipped run
  degrades to the old behaviour rather than to a 404 — which unfurls worse than
  the generic image it would replace.

  `RouteSeo.plate` holds the source artwork, so a page and its share card read
  from one declaration and cannot end up showing different pictures. JPEG rather
  than the WebP the site itself serves, because several unfurlers still do not
  reliably fetch WebP and a card nobody can render is worse than a plain one.

- **The enquiry form keeps a draft.** An enquiry describes a system, a budget
  and a timeline; it takes minutes to write, in a tab competing with everything
  else a person has open. A closed tab, a phone reclaiming memory, a link
  followed to check a service page — each silently discarded work somebody was
  in the middle of giving us, and they never knew it happened.

  Saved to same-origin storage half a second after typing stops, restored on
  return, cleared on send, and expired after twenty-four hours: long enough for
  "I got interrupted", short enough that a half-written message about someone's
  business is not sitting on a borrowed laptop next week.

  Read back as untrusted input, because localStorage is writable by anything on
  the origin and survives releases — intents go through the same allow-list the
  URL uses, every text field is re-capped at the form's own limit, and a stored
  value that is not a draft at all returns null rather than throwing. The
  honeypot is never persisted: a bot's value carried into a later human session
  would mark a real person as a bot and discard their enquiry silently.

  Arriving from a link with intents keeps the draft's answers and replaces only
  the intents. Losing a paragraph somebody wrote in order to honour a query
  string would be the wrong way round.

- **All fifty detail pages now open on a picture too.** The eleven top-level
  pages had plates; the twenty-four services, nine archive entries and
  seventeen articles did not, which made the opener treatment look like
  something that had been started rather than a system.

  Each takes the plate that says something true about it rather than a picture
  chosen for variety. An archive entry takes its own system's plate, one to one.
  A service takes its stage's plate — the same image the reader met on the
  capability map — so the picture and the accent colour agree about which stage
  it belongs to. An article takes the plate for its topic's stage, for the same
  reason: there is no honest way to illustrate a specific argument with abstract
  artwork, and seventeen attempts would each imply something they do not contain.

- **German and French now exist, at `/de` and `/fr`, and both ship as drafts.**
  English stays where it is, unprefixed, rather than moving to `/en`. Sixty-seven
  routes are already canonical somewhere — in `sitemap.xml`, in `feed.xml`, in
  `llms.txt`, in sixty-five Open Graph cards named after their own paths — and
  whatever has begun to index them would have to start over if the address
  changed under it. A redirect can carry a link across; it cannot carry back the
  indexing that would be spent re-establishing pages that were already fine. So
  the default locale is the site exactly as it stands, and the other two are
  added beside it.

  Whether a locale is real is one field: `LOCALE_STATUS` in `src/lib/locale.ts`.
  German and French are `draft` — prerendered and reachable by a direct URL, but
  `noindex`, absent from the sitemap, the feed and `llms.txt`, and never named in
  an `hreflang` block. That last part is the property the whole plan is built
  around: with `en` as the only live locale, `liveAlternates` returns nothing,
  and the head emitted for every one of the sixty-seven existing pages is byte-
  identical to what it was before any of this landed. The infrastructure could
  ship weeks ahead of the translated content without asking a single already-
  ranking page to risk anything.

  The locale itself is the router's `basename`, fixed once when the document is
  created, which is what lets every existing `<Link to="/services">` resolve
  inside the current locale without being touched — eighty-nine call sites
  across eighteen files, none of them rewritten. It is also why the language
  switcher in the footer renders anchors rather than `<Link>`s: changing locale
  means fetching a different prerendered file, one that already has its own
  `<html lang>` and its own canonical baked in, and a client-side navigation
  would only rebuild the page the visitor is trying to leave. The switcher
  itself renders nothing while one locale is live — an entry that reloads the
  page you are already on is a control that does nothing, and offering a draft
  locale would let a visitor discover an unpublished translation on their own.

  Everything a visitor sees around the content — the nav, the footer, the
  enquiry form's labels and its status messages — is translated through a chrome
  dictionary in `src/i18n/chrome.ts`. Deliberately not the content itself: the
  twenty-four service names, the seventeen articles, the FAQ, stay in
  `src/data/` and stay English until that layer is translated by someone
  writing rather than mapping. A German visitor today gets German furniture
  around an English catalogue, which is what a partially launched locale
  honestly is — and it is only ever seen by someone who typed the URL, since a
  draft locale is invisible to every crawler.

  Five strings stay English regardless of locale, and not all of them in
  `Contact.tsx`. Four are dead code until a contact endpoint is configured, all
  in `Contact.tsx`: the `unreachable` and `unconfigured` status paragraphs, the
  notice shown when the form has no destination wired up, and the message a
  real, configured endpoint would show on a failed submission. Translating
  unreachable code buys nothing and costs a review of German copy nobody can
  currently trigger. The fifth is live on every visit and lives in
  `Intake.tsx`: the ready-banner summary ("N services in scope. N box/boxes
  pre-ticked…") needs plural rules this dictionary does not build, so it stays
  English rather than shipping a German or French sentence that is grammatically
  wrong for one count in three.

  `/de/nonexistent` returns the English 404 shell, not a German one. A static
  host serves one root `404.html`; a direct hit on an unknown address gets that
  file, and the router only renders the localised `NotFound` after it hydrates.
  Giving each locale its own 404 page is not something this plan does.

### Fixed

- **The opener plate stopped jumping the network queue.** It shipped with
  `fetchPriority="high"`, which is wrong for it. Measured on the deployed site
  at 1440x900, the plate's top edge sits at 776px against an 860px viewport —
  about a tenth of it is in the first screen. A trace on Slow 4G with 4x CPU
  confirms the LCP element is the masked headline, not the plate, and that LCP
  is render-delay bound (2,885ms of a 2,919ms total, with a 33ms TTFB). All the
  high priority bought was competition for bandwidth with the fonts and the
  bundle that actually gate the first paint. Still `eager`, because a tenth of
  it is visible and lazy-loading would show a blank rectangle.

- **Two more accent colours failed AA, both pre-existing.**
  `.meta--signal` measured 4.42:1 against the tinted cards and `.mark__q` — the
  AI in the wordmark — measured 4.4:1 against the navigation bar, which is
  translucent and composites darker over a dark page. Both are below the
  large-text threshold, so both had to clear 4.5. Deepened by 14% and 12%
  respectively on light grounds only; dark bands keep the bright variants, where
  darkening would take contrast away rather than add it. `/process` and
  `/services/llm-os` both went from 97 to 100.

- **The centred opener lost to specificity on every page with a diagram.**
  `refine.css` declares the two-column grid as `.phero--art .phero__body`, and
  specificity beats source order however late a stylesheet loads — so the
  single-class rule parsed, matched and lost, leaving twelve service pages with
  their buttons pinned to the left of a 1.15fr column. Matched at the same
  specificity, along with the diagram's own alignment.

- **The whole site composes on the centre line.** A new stylesheet,
  `src/styles/center.css`, loaded after every other sheet so it corrects
  alignment without specificity tricks. Page openers, section heads, eyebrows,
  ledes, button rows, card contents, readouts and the closing block all centre;
  on a phone so does everything else, including the row layouts that keep a left
  edge on a wide screen.

  Two decisions inside it are worth knowing about.

  **Composed blocks centre as blocks, stated as a rule rather than a list.**
  Centring headings alone produced half-corrected blocks across the site — a
  centred stage name above a left-aligned subtitle above a left-aligned
  paragraph, which reads as a defect. `div:has(> [data-reveal="mask"])` is a
  precise description of "is a composed block" here, because that attribute is
  what the Mask primitive writes. Chasing thirty bespoke block classes across
  seventeen pages would have worked until the thirty-first was added.

  **Article bodies stay left-aligned inside a centred column.** Of the nineteen
  uses of `.prose`, eighteen are one to three short paragraphs inside a card and
  centre with everything around them. The nineteenth is the body of an article
  and can run to two thousand words. Three centred lines are fine; sixty are
  not, because with no fixed left edge the eye hunts for the start of every one.
  Bulleted lists centre as a block with their rows still aligned, which is the
  difference between looking deliberate and looking broken.

- **Every page below the homepage now opens on a picture.** `PageHero` takes an
  optional `image`, rendered as a wide plate that drifts against the scroll from
  the `--scroll-y` the site already publishes on the root — no listener, no
  React state, and it stays on the compositor. Eleven pages have one.

  The artwork is drawn from the set already in the repository, so this cost no
  new assets and cannot drift away from the rest of the site's imagery.

- **`FigureBand`** — a full-bleed picture between two sections with its caption
  underneath rather than over it. Five pages that were type and diagrams end to
  end now have somewhere for the eye to rest: About, Process, Technology,
  Insights and the knowledge centre.

  The caption sits below the image on purpose. Over it, it would need a scrim to
  stay legible — and a scrim is a veil over a picture, which is precisely what
  the hero spent several revisions removing.

- **The system wall is square-on and centred on a phone.** Its columns carry an
  11rem floor, so four of them need about 740px against a matrix that is 515px
  at 390px wide; they overflowed their own container and the wall's 8 degrees of
  resting yaw then pushed the overflow visibly to one side. The yaw and roll now
  resolve to zero at that width and the columns are sized without a floor. The
  parallax is unchanged — only the resting angle and the scale of the room.

### Fixed

- **`.meta--signal` failed AA on tinted cards.** 12px uppercase mono in the
  section accent, measuring 4.42:1 against `#e6ecf7` — eight hundredths under,
  on the smallest type on the page. The accent text tokens were tuned against
  `--n-paper`; a tinted band is a third ground several steps darker, and it is
  where this label most often lands. Deepened by 14% on light grounds only,
  which clears it on all three without changing which colour anyone perceives.
  Dark bands are excluded: there the same tokens are the bright variants, where
  darkening would take contrast away.

### Fixed

- **The page no longer goes black for two seconds on arrival.** ThreeUI wraps
  the scene in its own `.threeui-background` div and writes
  `background: rgb(8, 8, 8)` as an INLINE style on both that wrapper and the
  iframe inside it. On a page that expects to be dark it is a reasonable
  default; here it meant a near-black rectangle across the top of the viewport
  for as long as the iframe took to boot, clearing by itself once the render
  arrived — which is why it read as a deliberate intro rather than a defect.

  It survived four passes at the hero because every layer suspected of causing
  it sits ABOVE this element. Removing the canvas grade, the duotone, the scrim
  and finally the aurora each changed the colour of the flash without removing
  it. Hiding `.hero__world` removed it completely, which is what placed it
  under the iframe rather than over it.

  `!important` is load-bearing here rather than lazy: an inline declaration
  outranks any selector, and an important declaration in a stylesheet is the one
  thing that outranks a normal inline one.

  Measured cold on a GPU, sampled at frame rate via `Page.startScreencast`:
  mean viewport luminance fell to **0.307 with 46.6% of pixels below the dark
  threshold at ~750ms**. After the fix the same run never drops below **0.83**,
  and the curve falls smoothly from 0.97 as the moss draws in.

- **The iframe's root element was also dark.** Upstream declares the olive
  `#383b34` twice — on `html` and again on `body` — and this override only ever
  replaced the second. CSS paints the page canvas from the ROOT element's
  background and falls back to the body's only when the root has none, so the
  light value never reached the canvas. Fixed while tracing the flash; a real
  defect, though not the one that was visible.

- **The hero aurora is gone.** Three blurred lobes with
  `mix-blend-mode: soft-light` over the scene. Once the canvas grade came off
  they stopped reading as coloured air and started reading as haze over a
  photograph. The aurora is unchanged everywhere else on the site — on a content
  band it sits on white and is colour in empty space; here it sat on an image.

  Two dark-mode rules that retuned the duotone and reblended this aurora were
  deleted rather than left in place. Neither addressed anything any more, and
  dead CSS that reads as intent costs the next reader time.

### Fixed

- **Every layer over the hero render is gone.** Reported as a filter sitting on
  top of the page on arrival, and it was: three layers, of which the heaviest
  was the one nobody had looked at.

  The canvas grade is removed outright — no `saturate`, no `brightness`, no
  `contrast`, nothing. The duotone is retired. And the vertical scrim, which
  opened at 44% background across the entire top of the viewport, now starts at
  fully transparent and does not paint anything until 76% down.

  That top stop was the wash. It was buying legibility across the whole picture
  to solve a problem that exists in two places — behind the type column and
  behind the foot row — and in the top half of the frame it was covering bright
  sky that black type sat on perfectly well unaided.

  Protection is now only where type actually overlaps the render: the
  horizontal layer behind the left column, eased from 88% to 82% and clearing by
  60% instead of 74%, and a bottom band for the foot row and the seam into the
  page. Measured on GPU captures with the grade and duotone both removed: body
  copy 8.69:1, foot labels 5.86:1 and 5.12:1 in light; 7.80:1, 6.64:1 and 7.19:1
  in dark. Every one of those is better than it was two revisions ago, with
  nothing covering the image.

  `public/landing-pages/inner-green-3d.html` was regenerated from
  `scripts/prepare-hero.mjs` rather than hand-edited. The injected block still
  carried the reasoning for a grade that no longer exists, and a file that
  documents behaviour it does not have is worse than one with no comment at all.

### Fixed

- **The hero's 3D world was being graded out of existence.** Reported as "why
  do we have no colour" — and the answer was yes, there was a filter, four of
  them stacked.

  The canvas carried `saturate(.38) brightness(1.94) contrast(.88)
hue-rotate(176deg)`. Three of those four values were fighting the render:
  saturation threw away two thirds of the chroma, the rotation moved what
  survived almost directly opposite green, and the brightness nearly doubled an
  already-lit scene into the sky behind it. Over that sat a duotone at 0.92 and
  0.62 opacity, written when the scene arrived colourless and therefore had to
  BE the colour. Captured on a real GPU the moss arch was a grey-lilac smudge;
  the same frame with the grade removed is a fully shaded mossy world.

  Now `saturate(.95) brightness(1.16) contrast(1.02)`, no rotation, with the
  duotone dropped to 0.20 and 0.24 — a wash over a real image rather than the
  only colour present.

  Diagnosing it required the right hardware. Under SwiftShader the scene renders
  as bare wireframe, which looked like a broken asset pipeline and was not: the
  same URL on a GPU renders in full. Two of the captures in this investigation
  were misleading for that reason, and the conclusion only held once it was
  reproduced with `--use-angle=d3d11`.

- **The hero's coordinate labels were failing AA, and had been.** Measured
  against the composited background on a GPU capture, `--color-primary-text` on
  the accent labels came out at 3.90:1 over the foreground moss — under AA
  before this work, and restoring the scene's colour would have pushed it
  further down rather than fixing it.

  The dot carries the taxonomy signal and the word beside it is the label, so
  the dot keeps its accent at full strength — a decorative element held to 3:1,
  measured at 3.92 — and the label takes a text colour that clears AA. Both foot
  bands now measure 6.98:1 and 7.16:1 in light, 7.29:1 and 7.64:1 in dark.

  The scrim was re-weighted at the same time: less across the middle, where it
  was hiding an image now worth seeing, and more under the foot row, which is
  the only strip of type on that screen with dense moss directly behind it.
  Protection belongs where the type is rather than spread over the whole image
  to defend one band of it.

- **The canonical origin now falls back to the deployment's own hostname.**
  This is a correctness fix wearing a configuration change's clothes, and it was
  the most damaging thing on the site.

  Every page served from production declared its canonical URL as
  `https://quantumaisoftwaresolutions.com` — a hostname with **no DNS record at
  all**, verified: `curl` cannot resolve it. The same string was in all
  sixty-five sitemap entries, in every `og:url`, and in the new feed's
  self-link. A canonical pointing at a non-existent host does not merely fail to
  help; it tells a crawler that the authoritative copy of the page it is
  currently reading lives somewhere it cannot fetch.

  Resolution is now `VITE_SITE_ORIGIN` → the deployment's own production
  hostname → the intended domain. The middle step makes the shipped site
  self-consistent and indexable by default, and it is self-correcting: setting
  `VITE_SITE_ORIGIN` the day a real domain is pointed here takes precedence and
  nothing else changes.

  The platform's _production_ hostname, not the per-deployment one —
  `VERCEL_URL` changes on every push and would have each deployment claim a
  different canonical, which is the de-duplication problem in a new costume.
  `vite.config.ts` copies it onto the `VITE_` name so the browser bundle and the
  prerendered `<head>` cannot disagree; Vite inlines nothing without that prefix.

### Fixed

- **The enquiry form no longer mails a reserved domain.** With no endpoint
  configured, the form opened the visitor's mail client addressed to
  `hello@example.com`. That is the worst outcome the form could produce: their
  client opens, they press send, they believe they have contacted us, and the
  bounce arrives in their inbox rather than ours.

  With no endpoint _and_ no published address the form now says plainly that
  nothing was sent, keeps every answer in place, and offers no dead address. A
  dead end the visitor can see is recoverable; one dressed as a working route is
  not, because they never come back to check. Both failure messages drop the
  address entirely while it is the placeholder.

- **Both placeholders now fail loudly at build time.** A comment in `site.ts`
  said the production domain was unconfirmed, and it shipped anyway, twice. The
  prerenderer prints a named warning for each. Warnings that exist only in
  source are warnings nobody reads.

- **The editorial section and the services now link to each other.** Twenty-four
  service pages and seventeen articles previously shared no link in either
  direction. `Article.services` closes that, and the link runs both ways: a
  service page carries the long-form argument that defends the position it is
  selling, and an article carries the work the argument came out of.

  That second direction is the one worth having. An editorial page's only
  honest call to action is the service that does the thing you have just read
  about — sending a reader straight from eight minutes on evaluation harnesses
  to a contact form asks them to jump two steps.

  Deliberately sparse, one to three services per piece and asserted at three or
  fewer by the suite: an article tagged to eight services makes the block on all
  eight meaningless. Seventeen of the twenty-four services now have writing
  behind them, and the test that measures coverage names the seven that do not
  rather than passing quietly.

- **`/feed.xml`** — the seventeen insights as RSS 2.0, advertised from the head
  of every page.

  RSS rather than Atom, and the reason is honesty rather than preference. Atom
  requires an `<updated>` timestamp on every entry, and `published` is still
  `TODO` across the board — so an Atom feed could only be produced by inventing
  seventeen publication dates. RSS makes `<pubDate>` optional. The cost is real
  and stated in the code: a dateless feed sorts arbitrarily in most readers, and
  it corrects itself the moment `published` holds a parseable date, with no
  further change to the generator.

- **Every glossary term is now searchable and deep-linkable.** Fifty-seven
  definitions were the one body of content the command palette could not reach,
  and the only route to them was to find the page and then filter it. Each entry
  has a derived anchor and its own palette row, so `⌘K` → "calibration" → Enter
  lands on that definition.

  Anchors are derived from the term rather than stored, so a term and its URL
  cannot drift apart.

### Fixed

- **The command palette crashed the entire site.** `CommandPalette` early-
  returned `null` while closed and then called a further `useEffect` below that
  return: five hooks closed, six open. React counts hooks per render and throws
  #310 the moment that changes, and an uncaught error during render unmounts the
  tree — so pressing `⌘K`, advertised by a visible button in the nav on every
  page, replaced the whole site with a blank page.

  Nothing in the suite could see it. The route sweep navigates, the data tests
  never mount a component, and Lighthouse and axe both audit a page at rest. The
  failure exists only in the transition from closed to open, so
  `src/__tests__/palette.test.tsx` now performs that transition. A scan of every
  other component confirmed no second instance of the pattern.

- **Deep links landed at the top of the page.** `OnNavigate` reset scroll on
  every route change and ignored the fragment, which would have made the new
  per-term glossary URLs worthless. It now resolves the target across a bounded
  retry window — every route is behind `React.lazy`, so on the frame the URL
  changes the element usually does not exist yet — and moves focus to it rather
  than only the viewport.

- **`.list__title` and `.list__note` were inline.** Both are spans in one grid
  cell, which is why the note's `margin-top` never applied. The rows only ever
  looked stacked because the titles in the two original lists were long enough
  to fill the line and the standfirst wrapped by accident; the shorter titles in
  the new further-reading list ran the two together into one sentence.

- **Six articles, three archive systems, and the knowledge centre extended.**
  The site went from 11 insights to 17, 6 archive entries to 9, 6 guides to 9,
  8 use cases to 11, 46 glossary terms to 57 and 25 FAQ answers to 31. Every
  addition routes, prerenders and enters the sitemap automatically, which took
  the route table from 58 to 67.

  **Two topics that did not exist.** The note on `TOPIC_ACCENT` used to end by
  pointing out that nothing mapped to the growth or continuous hues — that the
  editorial section had no piece about acquisition and none about operating a
  system after launch, and that the unused colours were a coverage gap rather
  than a palette decision. `Growth` and `Operations` now exist and carry two
  pieces each, which is the argument for tying a palette to the capability map
  in the first place: an arbitrary six-colour scheme would have looked complete
  the whole time.

  - `nobody-owns-it-on-day-ninety` — degradation with no defect, and why the
    org chart is the failure mode.
  - `what-to-log-when-a-model-decides` — reconstruct rather than replay; two
    log stores, not one; and what must never be written down.
  - `buy-build-or-wait` — the third door, and the four things that turn a wait
    into a plan rather than a reluctance.
  - `the-handover-is-the-deliverable` — what is in the packet, why rejected
    alternatives outlast chosen ones, and the fortnight test.
  - `ai-content-will-not-rank-for-you` — argued from economics rather than from
    claims about any ranking system's behaviour.
  - `demand-is-a-data-problem` — two definitions of a customer, and the join
    that makes an acquisition number mean something.

  **Three more system archetypes.** SYS-07 augmenting a system of record nobody
  is allowed to change, SYS-08 decision support that advises rather than
  decides, SYS-09 an assistant for people who are not at a desk. Same discipline
  as the first six and enforced by the same test: `client: null`,
  `verified: false`, `metrics: []`, `year: "TODO"`, and the UI rendering CLIENT
  NOT DISCLOSED and YEAR NOT PUBLISHED rather than a plausible-looking figure.

  Each carries a generated plate — no text, numbers, interfaces or people — and
  the `alt` text was rewritten after looking at what actually rendered rather
  than left as the description written before generating. The first draft called
  SYS-07 a violet monolith; the frame is violet and the block is grey stone.

  **Knowledge centre.** Guides on operating a system after the build team
  leaves, on security and governance for a system with a model in it, and an
  itemised handover-packet reference. Use cases for contract and policy review,
  multilingual operations and field service knowledge. Eleven glossary terms
  that the new writing actually uses — anti-corruption layer, calibration,
  effective date, pinning, read model, shadow mode among them.

  **Six FAQ answers**, on stopping partway through, on how accurate it will be
  (no number before seeing the data, and be wary of anyone who quotes one), on
  whether it replaces your team, on what to build first, on where the data
  physically goes, and on how not to be locked in to us.

  Verified: 67 routes at 320px and 1920px with zero overflow and zero console
  errors, Lighthouse 100/100/100/100 on a new article page, and the suite
  catching a dead service slug in a project record before it shipped.

- **The intake selector, on the homepage between the insights and the close.**
  A typed question, the five stages of the capability map as multi-select pills,
  a picture that changes to whichever stage the cursor is on, and a banner that
  turns the choice into a link.

  It is not a second contact form. The stages map to the enquiry's own intent
  vocabulary, travel in the URL, and arrive at `/contact` with those boxes
  already ticked — so the first question on the form is answered once rather
  than twice. `ENQUIRY_INTENTS` moved out of the Contact page into
  `lib/enquiry.ts` because it now has two writers, and a vocabulary with two
  writers and no single definition drifts within a release.

  `parseIntents` allow-lists every value against that vocabulary rather than
  splitting and trusting. A query string is input from outside the application:
  without the allow-list a crafted link would put arbitrary text into an enquiry
  that then goes out under this form's name. Verified in the browser as well as
  in tests — an injected `<img onerror>` and an injected sentence are both
  dropped with nothing reaching the DOM.

  Ported from a React + Tailwind + Framer Motion + lucide-react brief with none
  of those four added. The typewriter is a hook, the spring is
  `--ease-spring`, the tick is an inline SVG, and the banner's height comes from
  `grid-template-rows: 0fr → 1fr` rather than from a measured pixel value. The
  brief's background video is not here at all: it loads from CloudFront, and the
  CSP does not allow remote media.

  Three departures from the donated design, each a correction:

  - The selected pill is not a solid brand fill. White on `--cat-growth`
    measures 2.4:1 and on `--cat-experience` 2.9:1. It takes a 7% wash of its
    accent over an opaque surface and its label in `--color-primary-text`; the
    five now measure 4.70 to 4.98 and none depends on what is painted beneath.
  - The empty-state hint is not at 50% opacity. That is 2.4:1, and the sentence
    tells someone what to do with the control above it.
  - The typing waits for the section to reach the viewport, and never blanks a
    headline anyone can see. Reduced motion, a missing observer or an observer
    that never reports all leave the sentence complete rather than empty.

  Measured after: CLS 0.0000 on the homepage, selecting a pill causes zero
  layout shifts, and Lighthouse mobile is 100/100/100/100 with no failures.

### Fixed

- **`.close__note` failed AA in dark mode, at 4.42:1.** `--color-text-subtle`
  is tuned to 5.25:1 against `--d-void`, and the closing panel is
  `--color-surface-elevated` — several steps lighter — where the same token does
  not clear. Pre-existing on every page with a closing block, and invisible to
  earlier audits because those ran with the light theme active. Scoped to dark
  rather than fixed at the token, which would repaint every `.meta` and `.micro`
  in every dark band to correct one panel.

- **Stage artwork on the `/services` capability map.** Five more plates, one
  per stage, each in that stage's accent — so the map reads as five distinct
  disciplines at a glance instead of five identical text blocks. Same rules as
  every other image on the site: no text, no numbers, no interfaces, no people.
  A page listing twenty-four services should not carry a picture quietly
  implying a twenty-fifth.

- **Generated artwork on every archive entry, the system wall and the AI
  consulting section.** Seven more images: one per system in the archive, each
  in its own accent, plus a barrier lowered across an open road for the honest
  no. Same rules as before — no text, no numbers, no interfaces, no people — so
  an archive that refuses to publish unverified figures cannot publish one
  inside a picture either.

  The seeded dot plates are gone. They invented nothing, which was the point,
  but six near-identical grids read as a placeholder rather than as six
  different systems. `alt` describes the artwork rather than the project,
  because a decorative render should not pretend to be a screenshot.

- **The honest-no panel is a picture instead of four paragraphs.** The full
  argument still lives on `/services/ai-consulting`; on the homepage it only
  has to land, and a lowered barrier lands it faster than eighty words beside a
  headline.

- **The site's photography is now generated, on-brand, and free of invented
  facts.** All five capability images replaced: a blue node field resolving into
  one path (Intelligence), violet blocks assembling into a structure (Software),
  warm light through a curved aperture (Experience), a green spiral compounding
  upward (Growth), and a cyan loop circulating endlessly (Continuous). Each
  carries its own capability accent, so the imagery reinforces the colour system
  instead of ignoring it.

  Every prompt banned text, numbers, charts, dashboards, interfaces and people
  outright. That single constraint removed both defects the previous set
  carried: garbled AI lettering, and fabricated readouts — "TOTAL GENERATION:
  2.1 GW", "SOLAR EFF: 21%" — that read as our own metrics under our own
  headings. Nothing in frame can now state a fact.

  **`dist/capabilities` fell from 1.4 MB to 324 kB**, and `dist/` from 3.7 MB to
  2.6 MB, because abstract renders compress far better than photographs. Ten
  files, both crops, at higher visual quality and a fifth of the weight.

  The homepage chapter opener moved from the farm illustration to the assembling
  blocks, which is what "Systems, documented as systems" actually depicts.

- **`docs/PERFORMANCE.md` and `docs/SEO.md`**, the last two documents the
  production-hardening brief asked for. Both are written to the same rule as the
  audit: every figure comes from a recorded run, every command is one that was
  actually executed, and anything unmeasured is listed as unmeasured rather than
  left to read as a pass. `PERFORMANCE.md` closes with the one open question
  below; `SEO.md` names `VITE_SITE_ORIGIN` as the highest-impact defect still in
  the repository, because on launch day every canonical URL points at a guess.

- **The `serve` / `preview` rule is now written down** in `README.md`,
  `docs/DEPLOYMENT.md` and at the top of `docs/QA_CHECKLIST.md`, with the three
  curl checks that prove a build is being served the way a host will serve it.
  `npm run preview` returns the homepage's HTML for every path, so per-route
  checks against it always pass and always mean nothing — it invalidated a whole
  audit pass once, and nothing in the repository recorded that until now.

- **A system wall on `/work`**, adapted from a Next.js + Tailwind +
  framer-motion parallax gallery. It unfurls to full bleed, then turns toward
  the reader as its four columns drift past each other, with the readable
  archive directly underneath. Zero new dependencies.

  **It no longer contains its own scrollbar.** The original wraps everything in
  `h-screen overflow-y-auto` around a 600vh section and points the animation at
  that inner container — a second scrollable viewport inside the page, six
  screens deep, where the wheel stops driving the page and keyboard focus and
  scroll no longer live in the same box. Here there is no inner scroller: the
  section is tall, the stage is `position: sticky`, and progress is read from
  the page's own scroll. Three screens, not six.

  **The cards are the archive.** The original loads fourteen Unsplash portraits,
  every one of which `img-src 'self' data:` blocks in production. The wall is
  the six systems in the archive drawn with the same generative plate their
  entries carry, so it is the subject of the page rather than atmosphere over
  it, adds no bytes, and stays sharp at any depth.

  **It is decorative and says so.** Each system appears four times so the
  columns have something to drift past; the original makes every copy
  clickable, which here would put twenty-four duplicate links in the tab order
  ahead of the six real ones below. The wall is `aria-hidden` and holds no
  links. Nothing in it is reachable only through the animation.

  Resting state is the finished state, so reduced motion and a failed script
  get the composed wall and the frame drops from three screens to 640px.

- **A scroll-expanding chapter opener on the homepage**, adapted from a
  Next.js + Tailwind + framer-motion component. It opens the work section: a
  plate sits closed in the middle of a dark band, opens to full bleed as you
  scroll, the title parts, and the archive is uncovered underneath. Zero new
  dependencies.

  **It no longer hijacks the scroll.** The original binds `wheel` and
  `touchmove` with `preventDefault()` and forces `window.scrollTo(0, 0)` on
  every scroll event, advancing its own counter instead — the page cannot move
  until the animation has been fed enough delta. It handles no keys at all, so
  Page Down, Space, Home, End and the arrows do nothing and a keyboard user
  cannot get past the section: a WCAG 2.1.1 failure on a page that currently
  passes. Here the section is simply tall and the stage inside it is
  `position: sticky`; progress is read from where the page already is rather
  than spent to move it, so wheel, trackpad, keyboard, scrollbar, find-in-page
  and scroll restoration all work because none of them are touched.

  **The plate is clipped open, not scaled up.** `clip-path: inset(... round ...)`
  reveals more of an image held at full-bleed size, which composites, keeps the
  corners exact at every step, and never draws the image at a size it was not
  rasterised for — the failure that made the capability tiles blurry before they
  were rebuilt the same way.

  The resting state is the finished state, so reduced motion, a failed script
  and no JavaScript all land on the open plate with the copy readable, and the
  frame drops from 2340px to 672px rather than reserving empty screens for an
  animation that will not run.

  The demo's Unsplash and uploadthing URLs would have been blocked outright by
  `img-src 'self' data:`, so the plate uses an asset already in the repo.

- **The hero has a fallback for browsers that cannot draw it.** Nothing in the
  project asked whether the visitor could run WebGL. When the answer was no —
  GPU blocklists, virtual machines and remote desktops, enterprise policy, old
  hardware, and privacy tooling that disables WebGL on purpose — the homepage
  served a full viewport of empty gradient where the site's whole visual
  argument should be, having first downloaded ~600KB of Three.js to render
  nothing.

  `lib/webgl.ts` asks once, during the first render, by actually creating a
  context: checking for `window.WebGL2RenderingContext` only proves the
  constructor exists, which it does in every browser that then refuses. When
  the answer is no the frame is never mounted, so the download does not happen
  either, and `.hero` carries `data-scene="unavailable"`.

  The fallback is the site's own chromatic field, not an imitation of the
  terrain — a CSS ridge line pretending to be the render would be a worse lie
  the better it got, and would look cheapest on exactly the low-end hardware
  that lands there. It keeps the real scene's composition: the low sun on the
  horizon, cyan where the arch stands, violet off the top right, and the
  warm-against-cool across the horizon that gives the live scene its depth. The
  pointer parallax moves onto the layer itself so the field still breathes.

  Every rule added is scoped to `[data-scene="unavailable"]`, so the live scene
  renders exactly as it did before. The duotone is switched off in that state
  rather than left running: its multiply and screen passes are tuned against a
  graded render, and over an authored gradient they apply the same colours
  twice. Verified in a browser with no WebGL at all: `data-scene="unavailable"`,
  zero frames mounted, zero landing-page requests, Lighthouse mobile 100 / 100 /
  100 / 100 with 0 failures. 4 tests; suite 73 -> 77.

- **The insights index is a card deck that knows where you left off.** Nine
  essays as nine identical rows answered "which title do I want" and nothing
  else; choosing an essay also involves how long it is and whether you already
  read it. The new `ArticleCard` answers both.

  It is a port of a donated project-status card, and the port is the point.
  Three of that design's five slots would have been fabrications here — we do
  not publish dates we have not verified, we are not tracking a percentage of
  anything, and there are no photographed contributors to stack. Each slot kept
  its shape and changed what it measures: the category is the topic in its
  capability stage's hue, the progress bar is how far **this reader** actually
  got, the avatar stack is the pieces the article is linked to, and the
  countdown pill is minutes of reading left, derived from the progress above.
  Unread, the bar reports the article's length against the longest in the deck
  and is drawn hatched so it can never be mistaken for progress.

- **`lib/useReadingMemory.ts`** — furthest-read position per article, in
  localStorage, keyed only by slug, carrying no identifier and sent nowhere.
  Monotonic (re-reading a paragraph does not retract the bar), throttled to one
  write per 1% of an article, and hardened against whatever is already in
  storage. Built on `useSyncExternalStore` because localStorage is shared by
  every tab. The index carries a one-sentence disclosure and a Forget control,
  shown only when there is something to forget — storing anything about how a
  person reads carries an obligation to let them delete it.

- **`TOPIC_ACCENT`** binds each editorial topic to a capability stage, so the
  writing and the services argue for the same colour map. Topics share hues
  where they share a stage, deliberately. Nothing maps to growth or continuous,
  which is worth noticing: there is no piece yet about acquisition or about
  operating a system after launch.

- 16 tests covering the colour map's completeness, the read-state thresholds,
  and the store's monotonicity, snapshot identity and refusal to trust storage.
  Suite: 57 -> 73.

### Fixed

- **Every coloured section stopped short of the viewport edge.** `.shell` was
  `max-width: var(--shell); margin-inline: auto`, and most sections on this site
  _are_ the shell — `<section class="shell band">` — so the band's background,
  its top rule and its aurora were all clipped to 96rem too. On anything wider
  than 1536px that left a bare strip of page down both sides of every section.

  `.shell` now spans its parent and holds the measure with
  `padding-inline: max(gutter, (100% - shell) / 2)` instead. The content box is
  the same width in the same place; the element itself reaches the edges, so
  everything painted on it does too. **63 sections fixed without touching a
  single line of markup.**

  The aurora was sized against a 96rem box and left the outer thirds bare once
  it had 1920px to cover, so its blobs are pushed to the corners and given more
  reach. Swept afterwards: 56 routes at 320px and at 1920px, **0 overflow, 0
  console errors** at both.

- **The seam above the chapter opener.** `.band--dark` was inset by `--s-4`
  with a 2xl radius, so a rounded floating panel met a full-bleed one and left a
  visible step at both corners with a sliver of page showing through. Dark bands
  now run edge to edge, which is what composes with the full-bleed sections
  added since.

- **Card labels vanished onto the new artwork.** The system code and category
  are white, which was right over a dark accent gradient and wrong over
  high-key renders — they fell to roughly 1.5:1. A short gradient over the top
  42% of each plate restores the contrast without dulling the picture.

- **Removed the scroll rail**, along with all 80 `data-rail-node` hooks, the
  component and its CSS, so nothing dead is left behind.

- **`vercel.json` could not be deployed at all.** It carried a `"//"` key as an
  inline comment, and Vercel validates the file against a strict schema that
  rejects unknown properties: `Invalid vercel.json - should NOT have additional
property "//"`. The deploy failed outright before any build ran. The key is
  removed; the note it held is already carried by `public/_headers`, which holds
  the same policy and is not schema-validated.

- **The chapter opener's scrim was greying out the whole frame.** It was tuned
  against a photograph with a bright sky, where only a heavy wash held white
  type. The generated renders are high-key with a lot of white space, so the
  same wash was protecting the type by destroying the picture. Wash reduced from
  0.84 to 0.46 and the type given its own shadow, which costs the image nothing.

- **The system wall forced a reflow on every scroll event.** Its driver read
  `getBoundingClientRect()` and `offsetHeight` inside the scroll handler, one
  frame after writing a custom property — a layout read against invalidated
  style, which a trace flagged across the entire scroll. Both values only change
  on resize or reflow, so they are measured once and refreshed by a
  `ResizeObserver` on `document.body`; progress now comes from `window.scrollY`,
  which needs no layout at all.

- **A performance claim that was wrong, corrected in the code.** The wall's
  scroll-driven custom properties were changed to `inherits: false` on the
  theory that writing them on the frame was invalidating style for its whole
  subtree, and the CSS was commented as if that were the established cause.
  Measured before and after at 4x CPU throttle: no change — a ~28 ms median
  either way. Removing the wall from the page entirely made it **worse** (39 ms),
  which established the cost as page-wide and pre-existing. The declaration is
  kept because it is correct; the comment now says what was actually found
  rather than what was assumed.

- **CLS 0.12 on `/work`, introduced by the wall above and caught by a trace.**
  The original animates the banner's `width` and `height` from 90vw/80vh to
  full bleed, which is a layout pass for the whole subtree on every frame of the
  scroll. Rebuilt as `clip-path: inset(... round ...)` on a banner that is
  always full size: nothing inside it moves, the corner radius stays exact, and
  it composites. **CLS 0.12 -> 0.00.**

- **The matrix was `transform-style: preserve-3d` for no reason.** Every card in
  it is coplanar — the columns translate in Y and nothing else — so flattening
  produces an identical image while letting the browser rasterise the wall once
  instead of compositing twenty-four separate SVG layers.

- **`Plate` gained a `density` argument** defaulting to exactly what every
  existing plate was drawn with, so the archive is untouched. The wall passes a
  lower one: twenty-four plates at full density put ~1,100 rects on the page and
  a trace flagged the DOM size before anything had moved. 1,096 -> 640, with the
  archive's own plates unchanged at 274.

- **Internal `TODO` notes were rendering to visitors on 7 of 19 routes.** Three
  FAQ answers opened with "TODO — replace with real typical durations"; the work
  archive showed "Year TODO", articles "Date TODO", the about page "TODO". The
  editorial position was right — never publish an unverified figure — but the
  presentation was a note to ourselves, and a visitor reads that as an
  unfinished site rather than as integrity. `Pending` now defaults to "Not
  published" and the three FAQ answers were rewritten as publishable prose that
  still declines to give a number. Swept again after: 0 routes.
- **Horizontal scroll on 8 of 17 routes at 320px.** `repeat(auto-fit,
minmax(24rem, 1fr))` and twelve siblings: a minmax whose minimum exceeds its
  container does not shrink to fit, and 24rem is 384px inside a ~280px content
  box. All 13 auto-fit grids now cap the minimum with `min(100%, X)`. The nav
  wordmark also needed 371px of a 320px window, so the "SOFTWARE SOLUTIONS"
  descriptor is dropped below 420px — the identity stays, and the accessible
  name still satisfies WCAG 2.5.3. Verified 0 overflowing across 20 routes at
  320px, 12 at 375px and 11 at 768px.
- **`.exrow` collapsed into the arrow column, a regression from adding the
  glow.** Its narrow-screen layout placed children by `:nth-child`, and
  `<SurfaceGlow />` as a new first child shifted every index by one — grid
  placement ignores absolutely positioned children, `:nth-child` counts them.
  The note-and-tags block landed in a 2.5rem column and pushed the homepage
  wider than the viewport, which is the exact failure the comment above that
  rule warned about. The wrappers are now named and placed by class, which
  cannot drift when a child is added.

### Added

- **`docs/QA_AUDIT.md`.** A production-launch audit: every issue with location,
  cause, severity, fix and a re-measured verification. Includes what is
  deliberately still open — the production origin, the contact endpoint,
  unverified case-study details — and two methodology mistakes made during the
  audit itself, because both would otherwise recur.

### Changed

- **`--shell` widened from 84rem to 96rem** (1344px to 1536px), and dark bands
  now span the viewport. Prose blocks keep their own measure, so line length is
  unchanged where it matters.

- **The capability reveal, reworked for colour and movement.**

  _Sharpness._ The tiles were still soft, and `will-change: transform` was why:
  it pins the tile to a composited layer whose texture Chrome rasterises at the
  scale it had when promoted — 41px — and then stretches 4.8x for the row phase.
  Removing the hint lets the layer re-rasterise at the scale actually painted.
  Five elements is well inside what that costs. This was the second cause of the
  same symptom; the first was the layout-size raster fixed earlier, and neither
  had anything to do with source resolution.

  _The numbers are gone._ With the photographs sharp they were labelling
  something that no longer needed labelling, and the pairing is now carried by
  colour instead.

  _Colour._ Each tile throws a halo in its own taxonomy hue, thrown outside the
  box by `box-shadow` — which `overflow: hidden` does not clip, unlike a
  pseudo-element, so the picture stays cropped while the colour escapes. It
  grows on its own, because a transform scales an element's shadows with it: a
  22px blur at rest becomes over 100px in the row without a value being
  animated. And each discipline is now named in its own colour in the finished
  sentence, using `--color-primary-text` rather than `--color-primary` because
  three of the five accents fail contrast as text on paper.

  _Movement._ The tiles carry a few degrees of rotation while they travel,
  hand-set per tile and unwound to zero as they seat — pure translate-and-scale
  read as five rectangles sliding on rails. The backdrop plates drift and scale
  continuously on offset delays, so the opening frame is a moving picture rather
  than a screenshot, and no two plates move in step through a dissolve. The
  drift runs on every plate rather than only the active one: tying it to
  `[data-active]` restarts the animation on each change and snaps the outgoing
  plate back mid-dissolve, which is visible precisely because the dissolve is
  slow.

### Added

- **The capability reveal opens on a full-bleed photograph.** The reference
  component's `heroHeaderRef` was a full-screen slideshow that the first fifteen
  percent of scroll lifted and faded away, and the first port dropped it — which
  left the section opening on an empty stage with five thumbnails parked at the
  bottom edge, a sequence missing its first shot. All five images now cross-fade
  behind the stage and exit on scroll: opacity 1 to 0 and a 5% lift across
  p 0 to 0.15, with the eyebrow arriving as the picture leaves so the opening
  frame is the photograph alone.

  The cross-fade holds the outgoing plate opaque underneath while the incoming
  one fades in over it. Animating both at once drops composite coverage to about
  0.75 at the midpoint and the page shows through — on a white-first site that
  reads as the backdrop flashing every few seconds. Measured across 30 samples
  spanning several transitions: coverage 1.0 throughout.

  The cycle stops the moment the backdrop has scrolled away rather than running
  for the life of the page, and is written straight to the DOM — five images
  swapping an attribute does not need a React render, and this component already
  drives its transforms outside React.

### Changed

- **The reveal tiles are the client's photographs, not accent swatches.** Five
  supplied images, in the order their filenames set, each numbered. Encoded from
  the originals through a canvas — there is no image library in this build and
  no intention of adding one — at 640px square for the tiles and 1600x1000 for
  the backdrops, WebP: **14 MB of source down to 1.3 MB shipped**. WebP saved
  14% over JPEG rather than the 30% or so it usually does, because these are
  detailed photographs.

  Three things had to be corrected to make them look right. A browser rasterises
  an image at its LAYOUT size, so a tile laying out at 41px and scaling to 199px
  was drawing the 640px source into a 41px raster and blowing it up — no amount
  of source resolution would have helped. The image is now laid out at 600% and
  scaled back, so every phase samples down. `base.css` sets `max-width: 100%` on
  every img, which clamped that width straight back while the height ran to
  600%, letterboxing the picture and keeping it low-res. And the index badge
  rode the tile's scale up to nearly 60px, covering the photograph it labels; it
  now counter-scales against a `--tile-scale` the driver publishes beside the
  transform it inverts, and fades out below 2.8x where a legible number cannot
  fit on the tile anyway.

### Added

- **The glow, on every pointer-responsive surface.** Extended from the four
  flagship cards to 28 call sites across 17 files — card grids, project cards,
  capability rows, the explorer, insight rows and the read-next list.

  The rule for "everywhere" is `data-tilt`. That attribute is how this site
  already declares a surface pointer-responsive, so the glow follows it rather
  than following a judgement about which cards looked like they wanted one.
  Surfaces without it — prose blocks, static panels, the glossary rows — are
  left alone, and buttons keep `.chroma`, which is the same material in its
  ambient form.

  Added `SurfaceGlow`, a preset wrapping the settings, because a signal that
  means one thing should not be tuned per component and 28 hand-written prop
  lists would have drifted. Its one knob is `size`: a 3px ring reads correctly
  on a 380px card and heavily on a 44px row, so rows take 1px and a tighter
  proximity — which is also why only one row lights at a time in the dense
  24-item capability map.

### Changed

- **The glow driver skips off-screen surfaces.** At four instances it measured
  every registered element on scroll; at 28 that is 28 forced layouts per
  scrolled frame for cards that are not on screen and cannot be glowing. An
  IntersectionObserver with a 25% margin now gates measurement and painting, and
  clears `--glow-active` on exit so nothing is left lit behind. Measured over a
  full-page scroll of the services index: **245 rect reads against 868
  ungated**, with the per-step count tracking what is actually visible. The
  margin is deliberately generous so an element is measured just before it
  arrives, rather than painting its first frame from a stale rect.

### Removed

- **The accent edge.** A 2px accent bar that wiped across the top of a card on
  hover. Nearly every element carrying it is also `[data-tilt]`, which sets
  `transform-style: preserve-3d` with `perspective(900px)` and lifts the card
  `translateZ(10px)` under the cursor — so a zero-thickness pseudo-element
  pinned to `top: 0` was projected in that 3D space and pushed clear of the
  card's own silhouette. On hover it visibly detached: floating above the top
  edge and overhanging both sides, on every card on every page.

  Shrinking it was considered and rejected. The separation is vertical, so a
  narrower or thinner bar is a smaller line in the same wrong place. Deleting
  costs nothing: hover was already answered five ways — the lift, a stronger
  shadow, the border taking the accent, the specular highlight tracking the
  cursor, and the arrow sliding and colouring. This was a sixth signal for the
  same event and the only one that did not work. Category colour at rest is
  still carried by the accent-coloured index number, which is information rather
  than ornament. Removed from chromatic.css and stripped from all 19 call sites.

### Security

- **Added `.gitignore`.** The repository had none — nothing prevented committing
  a `.env` file. Excludes every `.env` variant while explicitly keeping
  `.env.example`.
- **Removed PII logging from the enquiry form.** `console.info("Enquiry ready to
send:", enquiry)` wrote the visitor's name, email, company and message to
  their browser console, where it is a persistent and shareable record. A test
  now asserts `console.log`, `console.info` and `console.debug` are never called
  during submission.
- **Added security headers** for Netlify/Cloudflare (`public/_headers`) and
  Vercel (`vercel.json`): CSP, HSTS, `X-Content-Type-Options`,
  `Referrer-Policy`, `Permissions-Policy`, COOP and CORP. Every directive is
  documented with its reason.
- **Fixed `frame-ancestors 'none'`,** which blocked the site's own hero iframe.
  Now `'self'`, which keeps the full clickjacking protection.
- **Added a path-scoped CSP for `/landing-pages/*`.** The site-wide
  `script-src 'self'` blocked the vendored 3D document's intro sequence, so the
  terrain never appeared. Hashes were rejected: the file is vendored, and every
  upstream update would silently invalidate them.
- **Added enquiry length ceilings** — 120/160/254/4000 characters — enforced as
  `maxLength` on the input and re-checked in validation.
- **Added a honeypot** to the enquiry form. Off-canvas rather than
  `display: none`, `aria-hidden`, `tabIndex={-1}`. A hit resolves silently.
- **Made `SITE.origin` configurable** via `VITE_SITE_ORIGIN`, with a Node
  fallback so build scripts and tests can read it.
- **Added `.env.example`** documenting every variable, with an explicit warning
  that all `VITE_` values are public by construction.

### Performance

- **Removed 648 KB from the hero critical path.** The vendored hero ships two
  300 KB photographs and a 40 KB variable font inside `#stage`, which is hidden
  with `opacity: 0` — necessarily, because `display: none` breaks the intro
  sequence. Opacity zero still lays out, renders and **fetches**. Hero payload
  1.5 MB → 796 KB.
- **Added a loading skeleton** for lazy routes. Reserves the same height
  (protecting CLS) and is invisible for the first 300 ms, so nothing flashes on
  a fast connection.

### Added

- **`npm run serve` — a production-shaped static server** (`scripts/serve-dist.mjs`).
  `vite preview` is an SPA server: it answers every path with the root
  index.html, which is precisely what `docs/DEPLOYMENT.md` forbids adding in
  production. Asking it for `/faq` returned the homepage's `<head>`, and every
  alias stub came back canonicalised to `/`. Every audit run through it was
  therefore auditing the homepage with a different URL in the address bar. This
  resolves paths the way Netlify, Cloudflare Pages and Vercel do — exact file,
  then directory index, then `404.html` with a real 404 — and applies the CSP
  and cache rules parsed from `public/_headers`, so the policy is testable
  locally instead of only after a deploy.
- **`.vscode/settings.json` and `.vscode/extensions.json`.** `.gitignore`
  already un-ignored both by name; neither existed. `files.exclude` is set empty
  so a user-level setting cannot hide this project's dotfiles — where the CI
  config, lint rules and env template live.

- **The capability reveal on the homepage.** Five discipline tiles gather from a
  row at the foot of the screen and fly into slots inside a sentence, which
  writes itself in around them. Ported from a GSAP + Swiper scroll component;
  the mechanism survived and almost nothing else did. The tiles are the five
  service groups carrying their taxonomy accents rather than the original's five
  Pexels stock photographs — which the site's own `img-src 'self' data:` CSP
  blocks outright, and which would have been the only photography on a
  geometric, typographic brand. Pinning is `position: sticky`, the angle work is
  a transform back to where each tile already lives, and no node is cloned into
  `document.body`. Adds no dependencies: the original needed `gsap` and
  `swiper`. Placed above the capability list because that section already argues
  "five disciplines, one system" and the animation is five things converging
  into one sentence; its old heading became the list's own so the claim is not
  made twice.

- **`llms.txt`.** An agent-readable index of the site at `/llms.txt`, generated
  by the prerenderer from the same route table as the sitemap so the two cannot
  disagree. A convention rather than a standard (llmstxt.org), added because the
  cost is one generated file and a company selling AI systems that publishes no
  agent-readable index of its own site is making an argument it does not
  believe.
- **A favicon.** There was none: every page load fell back to requesting
  `/favicon.ico`, took a 404, and showed a generic globe in the tab.
  `favicon.svg` is hand-authored; `apple-touch-icon.png` (180px) and
  `favicon-32.png` are generated by `scripts/make-icons.mjs`, which draws the
  same core-and-orbit mark as the OpenGraph card in pixels. Icon links sit above
  the `SEO:START` marker so they survive on all 58 prerendered routes.
- **A mailto fallback for the enquiry form.** With no endpoint configured, a
  visitor used to fill in the whole form, press send, and only then be told that
  nothing was sent — with their text stranded in a form they had to copy out of
  by hand, on the site's only conversion path. Submitting now composes the
  enquiry into their mail client, the button says `Email this enquiry` up front,
  and the body is truncated to a length mail clients accept with a visible
  marker where it cuts. Seven tests cover it.
- **CI.** `.github/workflows/verify.yml` runs typecheck, lint, test, build,
  format check and `npm audit --audit-level=high` on push and pull request, with
  Node pinned from `.nvmrc`. `npm run verify` existed but nothing enforced it.
- **`.nvmrc`** pinning Node 24, read by both the workflow and local tooling.
- **`scripts/lib/png.mjs`.** The PNG encoder extracted from `make-og.mjs` when a
  second script needed it. A CRC table and chunk writer copied into two files is
  the kind of thing that diverges silently.

- **Error boundary.** A single render throw previously unmounted the entire
  application to a white page. Sits inside `<main>` and outside `<Routes>`, so
  navigation, the command palette and the footer survive a page error.
- **Test suite** — 50 assertions, Vitest. Weighted toward data invariants:
  duplicate metadata, broken cross-references, alias integrity, and the rule
  that no unverified project may publish a metric.
- **Linting** with oxlint, configured with React and `jsx-a11y` rule sets.
- **Prettier** with a `.prettierignore` excluding the machine-rewritten hero.
- **OpenGraph image.** `scripts/make-og.mjs` writes a real 1200×630 PNG using
  only `node:zlib`. Every page previously declared `summary_large_image` with no
  image, which renders as an empty grey panel.
- **BreadcrumbList structured data** on paths two segments deep or more, derived
  from the URL so it cannot drift from the route table.
- **`og:image`, `og:locale` and `twitter:image`** on every prerendered page.
- **Documentation**: `README`, `CONTRIBUTING`, `CHANGELOG`, and `docs/` covering
  architecture, design system, security, configuration, deployment, third
  parties, QA and production readiness.
- **`npm run verify`** — typecheck, lint, test, build in one command.

### Fixed

- **Vivid cards rendered as white text on a white card.** `.mesh__cell--vivid`
  sets its accent fill with the `background` shorthand in components.css —
  specificity (0,1,0). The neutral-surface tint in colour.css matches
  `.mesh__cell` at the same (0,1,0) and loads later, so its `background-image`
  replaced the accent gradient with a 2.4% wash of it. The card became paper
  still wearing its white type: title, body and index all invisible, on the
  homepage, in light mode. The vivid variants are now excluded from that tint by
  name. `.panel--vivid` is unused but was excluded too — it would have failed
  identically the first time anyone reached for it. colour.css already documents
  hitting this same trap once, for `.band--rule.band--tint`.
- **Accent-coloured labels failed contrast on three of the five service
  groups.** Every 11–12px index and stage number takes its colour from
  `--color-primary`, and the accent palette is tuned for chips, dots and dark
  bands rather than for small type on paper. Measured against `--n-mist`:
  orange 2.53, green 2.15, cyan 1.97, all against a 4.5 requirement — while blue
  (4.63) and violet (4.75) passed, so the failure followed the taxonomy and
  showed on some cards and not others. Added `--color-primary-text`, resolved
  per accent and per theme: unchanged for blue and violet, deeper stops for the
  three that failed, and pointing straight back at the electric variants in dark
  mode where they already clear 5.97 to 11.52. 38 `color:` declarations
  repointed across six stylesheets; fills, borders and shadows keep the vivid
  accent, because only text was ever the problem. All five now measure 4.93 to
  5.06 on paper.

- **A Content-Security-Policy violation on every page load, and 12.2% of the
  stylesheet, from an unused font.** `@designcodeio/threeui/style.css` was
  imported at the entrypoint per its documentation. It carries a 20KB
  `ThreeUI Fragment Mono` woff2 embedded as a base64 `data:` URI — which
  `font-src 'self' https://fonts.gstatic.com` blocks, logging a security error
  every time — plus a Mulish reference and 213 rules for components this site
  never renders. Of the whole 50KB sheet, six declarations were in use: the ones
  sizing the iframe wrapper, now copied beside the hero. **CSS went 166.0 KB to
  116.6 KB raw, and 42.5 KB to 20.6 KB gzipped** — base64 woff2 does not
  compress, so removing it removes almost pure incompressible weight.
- **CLS of 0.18 on every route.** Every page is `lazy()`, so a cold load painted
  the shell and then swapped in a page thousands of pixels tall. The route
  skeleton reserved `70svh`, which left the footer at y=672 in an 823px
  viewport — inside the fold, so its move counted. A skeleton cannot guess the
  page's height, but it only has to push the footer past the fold, which
  `100svh` does by construction. Measured 0.1835 to **0**.
- **The site logo failed WCAG 2.5.3, Label in Name.** Two causes, both real: the
  accessible name was "Quantum AI, home" — a different string from the visible
  "QuantumAI Software Solutions" — and JSX had dropped the newline between the
  wordmark and the descriptor, so the DOM text was "QuantumAISoftware
  Solutions" with no space. CSS made it look spaced and `innerText` reported one,
  which is why it survived earlier passes. Speech control matches what a user
  reads off the screen, so "click QuantumAI" found nothing.

- **The reveal's mobile scroll budget was dead code.** `--creveal-screens` was
  set as an inline style from the component, and an inline declaration outranks
  every stylesheet rule — so the `≤720px` override could never apply and a phone
  silently got the desktop budget. The value now lives in CSS, where the default
  and the override sit together; the driver reads the frame's measured height
  and needs no opinion about where it came from.

- **Every `mesh--N` grid rendered N+1 columns.** `repeat(auto-fit, minmax(20rem,
1fr))` fits as many tracks as clear the minimum, which at a 1216px shell was
  always one more than the class name claimed — so all fifteen grids across
  eight pages laid out with an orphan row (`mesh--2` put four cards in 3 + 1).
  Capped by raising the track minimum to one Nth of the row; the breakpoint-free
  step-down is unchanged, verified at 1600/1100/760/500px.
- **WCAG AA contrast failures in both themes.** `--d-mute-2` measured 4.44:1 on
  the dark bands — the colour of every `.meta` and `.micro` inside them,
  including the whole footer of every page — and is now 5.25:1. `--n-ink-3`
  passed at 4.51:1, a margin of one hundredth on 11px tracked-out mono, and is
  now 5.14:1. `.hl--green` and `.hl--orange` set headline words at 2.29:1 and
  2.69:1 on paper, below the 3:1 even large text needs; they now read new
  `--hl-*` tokens pointing at the deeper stops already in the palette. Lighthouse
  accessibility went 97 to 100.
- **`color-scheme: dark` and a near-black `theme-color` in `index.html`,** on a
  site that boots light for everyone and deliberately ignores
  `prefers-color-scheme`. The browser was told to paint the canvas dark before
  any CSS arrived, so every page load flashed dark. `theme-color` now also
  follows the theme toggle, read from `--color-background`.
- **`engines` declared Node >= 22, which cannot build the project.** The
  prerenderer imports `src/lib/routes.ts` directly and needs native TypeScript
  stripping on by default — Node 23.6 and later. On Node 22 the engine check
  passes, the install succeeds, and the build then fails with a parse error
  inside `routes.ts` that looks like a code fault. Floor raised to 24; README
  and `docs/DEPLOYMENT.md` corrected.
- **The `PageHero` no-art layout had no measure,** so the stats readout —
  `justify-content: space-between` with no max-width — stretched the full shell
  and its items drifted into opposite corners. Affected `/services` and
  `/services/*`.

- **The 404 page was invisible.** A previous pass set `.stray { display: none }`
  believing the class was decorative; it is the layout class on `NotFound.tsx`.
- **`useMemo(buildIndex, [])`** passed a bare function reference, relying on
  React's factory contract never changing.
- **`Array#sort()`** mutating the array `map()` had just produced — now
  `toSorted()`.
- **PRNG mutating a closure variable during render** in `Plate`. State is now
  threaded through the loop; output is byte-identical.
- **Non-null assertion** on `SERVICES.find(...)` in `Home` — a renamed slug
  would have crashed the homepage.
- **Two duplicate glossary terms** (_Chunking_, _Context window_), found by the
  test suite on its first run after surviving several manual reviews.
- **Command palette backdrop** was a `div` with a click handler — invisible to
  assistive technology and unreachable by keyboard. Now a real `<button>`.
- **Command palette keyboard handling** was on the dialog element, so Escape
  only worked while focus was inside that subtree. Moved to `document` in
  capture phase.
- **Error boundary reset** moved from `componentDidUpdate` to
  `getDerivedStateFromProps`, removing a visible flash of the error page when
  navigating away from it.
- Object literal as a default prop in `FooterCta`; shadowed variable in
  `WorkDetail`; unused expression in `useReveal`.

### Changed

- **Contact form now actually submits.** Transport extracted to
  `src/lib/enquiry.ts` with three distinct states — sent, failed, and _not
  configured_, which tells the visitor plainly that nothing was sent rather than
  faking a success.
- **Enquiry form composition.** The 736 px form sat in a 1344 px shell with an
  empty half; the "after you send" steps moved up to become its companion
  column.
- **Mega menu** renders all five service groups as columns. One was previously
  demoted to tag chips, which said something untrue about the taxonomy.
- **Selection controls** moved from `--r-pill` to `--r-md`. A pill is the shape
  for a control you press once; these are toggles.
- Raised contrast on capability-map and list notes, especially in dark mode.
- Removed dead `font-stretch` declarations — Geist has no width axis.
- Removed the empty `src/content/` directory.

---

## [1.0.0] — design and content build

The work before the production-hardening pass, recorded in summary.

### Added

- 56 indexable routes: 24 services, an AI knowledge centre, 11 long-form
  articles, a 12-entry anti-pattern catalogue, a 46-term glossary, a project
  archive and the company pages.
- Static head prerendering with per-route metadata, JSON-LD, `sitemap.xml` and
  `robots.txt`, all derived from one route table.
- Real-time WebGL hero, colour-graded and neutralised at build time.
- Interactive diagrams: four system diagrams, a nine-tier architecture stack
  map, a seven-agent constellation and a typed workflow diagram.
- Command palette (`⌘K`) indexed over the same data that renders the pages.
- Design system: chromatic material, CSS-3D depth, aurora fields, a full motion
  system, dual theming.

### Changed

- **Typography rebuilt** on Geist and Geist Mono, replacing Archivo and IBM Plex
  Mono. Section headings 64 px → 88 px; page heroes → 112 px; the lede promoted
  to its own step, near-black.
- Newsreader scoped to the article reading column alone, having previously been
  the body default — which made every lede and card body a reading typeface
  doing an interface job.
