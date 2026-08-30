import { Link, useLocation } from "react-router-dom";

import { Arrow, Mask, Pending } from "../components/system/Primitives";
import { STATIC_SEO } from "../lib/routes";
import { useSeo } from "../lib/useSeo";

/**
 * Privacy and Terms.
 *
 * The footer has always linked to these two URLs, and until now both resolved
 * to "System not found" — a 404 on the privacy link of a company that sells
 * data systems is the worst possible place to have a broken link.
 *
 * These are real routes with an honest empty state rather than invented legal
 * text. Drafting a privacy policy or terms of service is a legal exercise, not
 * a writing one, and a plausible-sounding placeholder is worse than an absent
 * one: it reads as binding to a visitor and is worthless to the company.
 *
 * Both are noindex until the real documents land. Replace the body below with
 * the reviewed text and drop `noindex` from the entries in lib/routes.ts.
 */
const DOCS = {
  "/privacy": {
    label: "Privacy",
    heading: "Privacy policy",
    lede: "How Quantum AI collects, stores and handles personal data — including anything submitted through the enquiry form.",
    covers: [
      "What is collected, and on what lawful basis",
      "How enquiry submissions are stored and for how long",
      "Processors and sub-processors with access to it",
      "Data residency and international transfers",
      "How to request access, correction or deletion",
      "Cookie and analytics disclosure",
    ],
  },
  "/terms": {
    label: "Terms",
    heading: "Terms of service",
    lede: "The terms governing use of this site and the basis on which Quantum AI engagements are contracted.",
    covers: [
      "Acceptable use of this site",
      "Intellectual property in delivered work",
      "Confidentiality and client data handling",
      "Warranties, liability and their limits",
      "Governing law and jurisdiction",
    ],
  },
} as const;

export default function Legal() {
  const { pathname } = useLocation();
  const key = (
    pathname === "/terms" ? "/terms" : "/privacy"
  ) as keyof typeof DOCS;
  const doc = DOCS[key];

  useSeo(STATIC_SEO[key]);

  return (
    <>
      <section className="shell phead">
        <div className="hero__label">
          <Pending>Not yet published</Pending>
        </div>

        <Mask as="h1" className="t-xl">
          {doc.heading}
        </Mask>
        <p className="lede">{doc.lede}</p>
      </section>

      <section className="shell band band--rule">
        <div className="split">
          <div>
            <div className="eyebrow">
              <p className="meta meta--signal">Status</p>
            </div>
            <div className="prose" style={{ marginTop: 0 }}>
              <p>
                This document has not been drafted yet. It is a legal instrument
                rather than a piece of writing, and publishing a plausible
                placeholder would be worse than publishing nothing — a visitor
                would reasonably read it as binding.
              </p>
              <p>
                The page exists so the link in the footer resolves. Until the
                reviewed text is in place it is marked <strong>noindex</strong>{" "}
                and excluded from the sitemap.
              </p>
            </div>
          </div>

          <div className="panel">
            <p className="meta meta--signal">What it will cover</p>
            <ul className="dpane__list" style={{ borderTop: 0, paddingTop: 0 }}>
              {doc.covers.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="actions">
          <Link to="/contact" className="btn chroma btn--chromatic">
            Ask us a data question directly
            <Arrow />
          </Link>
          <Link to="/" className="btn btn--quiet">
            Back to the start
            <Arrow />
          </Link>
        </div>
      </section>
    </>
  );
}
