/**
 * THE FIGURE BAND
 *
 * A full-bleed picture between two sections, with its caption underneath.
 *
 * ── WHY THE CAPTION IS NOT ON THE IMAGE ─────────────────────────────────────
 *
 * The obvious composition puts the text over the picture, which needs a scrim
 * to stay legible — and a scrim is a veil over an image, which is the one thing
 * this site has spent several revisions removing from its hero. Underneath, the
 * caption sits on the page's own background at full contrast, the picture is
 * seen whole, and nothing has to be covered to make the words readable.
 *
 * ── WHAT IT IS FOR ──────────────────────────────────────────────────────────
 *
 * Every page below the homepage was type and diagrams end to end. A page of
 * uninterrupted argument is hard to enter halfway and hard to leave, and it
 * gives the eye nowhere to rest between two dense sections. This is the rest.
 *
 * The artwork is drawn from the set already in the repository, so a band costs
 * nothing to add and cannot drift away from the rest of the site's imagery.
 */
export default function FigureBand({
  src,
  alt,
  eyebrow,
  caption,
  accent,
}: {
  src: string;
  alt: string;
  eyebrow: string;
  /** One sentence. If it needs two, it belongs in a section rather than here. */
  caption: string;
  accent?: string;
}) {
  return (
    <section className="figband" data-accent={accent} aria-label={eyebrow}>
      <figure className="figband__fig">
        {/* The frame clips; the image inside it drifts against the scroll from
            the --scroll-y that lib/useScroll publishes on the root. */}
        <span className="figband__frame" data-reveal="settle">
          <img
            src={src}
            alt={alt}
            width={1280}
            height={800}
            loading="lazy"
            decoding="async"
          />
        </span>

        <figcaption className="figband__cap">
          <span className="meta meta--signal">{eyebrow}</span>
          <span className="figband__text">{caption}</span>
        </figcaption>
      </figure>
    </section>
  );
}
