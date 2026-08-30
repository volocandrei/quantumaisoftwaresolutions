/**
 * The filename a route's share card is written to and read from.
 *
 * Shared by scripts/make-og-pages.mjs, which writes the cards, and
 * scripts/prerender.mjs, which points og:image at them. Two copies of this
 * three-line function would eventually disagree about a slug containing a
 * slash, and the only symptom would be a page quietly falling back to the
 * default card — which is the failure mode least likely to be noticed.
 */
export function cardName(path) {
  if (path === "/") return "home";
  return path.replace(/^\/+/, "").replace(/\/+$/, "").replaceAll("/", "-");
}
