import { Link, useParams } from "react-router-dom";

import FooterCta from "../components/FooterCta";
import PageHero from "../components/system/PageHero";
import { Pending, Plate, SectionHead } from "../components/system/Primitives";
import { PROJECT_BY_SLUG, PROJECTS, SYSTEM_ART } from "../data/work";
import { SERVICE_BY_SLUG } from "../data/services";
import { projectSeo } from "../lib/routes";
import { useSeo } from "../lib/useSeo";
import NotFound from "./NotFound";
import { SurfaceGlow } from "../components/system/GlowingEffect";

/** Editorial case study. Sections follow the brief's structure. */
export default function WorkDetail() {
  const { slug } = useParams();
  const project = slug ? PROJECT_BY_SLUG.get(slug) : undefined;

  useSeo(
    project
      ? projectSeo(project)
      : {
          title: "Project not found",
          description: "The requested project could not be found.",
        },
  );

  if (!project) return <NotFound />;

  const related = PROJECTS.filter((p) => p.slug !== project.slug).slice(0, 3);

  const chapters = [
    { key: "Challenge", body: project.challenge },
    { key: "Opportunity", body: project.opportunity },
    { key: "Strategy", body: project.strategy },
    { key: "Design", body: project.design },
    { key: "Technology", body: project.technology },
    { key: "Implementation", body: project.implementation },
  ];

  return (
    <div data-accent={project.accent}>
      <PageHero
        eyebrow={project.system}
        chips={[{ label: project.category }]}
        size="xl"
        title={project.title}
        lede={project.summary}
        art="frame"
        aside={[
          { k: "Sector", v: project.sector },
          // Client and year are the two facts most likely to be invented on a
          // case study, so they are the two rendered from state rather than
          // from hope. See the note in data/work.ts.
          { k: "Client", v: project.client ?? "Not yet cleared" },
          { k: "Year", v: project.verified ? project.year : "Not published" },
        ]}
        actions={[
          {
            to: "/contact",
            label: "Discuss a system like this",
            chromatic: true,
          },
          { to: "/work", label: "All projects" },
        ]}
        image={SYSTEM_ART[project.system]}
      />

      {/* The honesty note. It sits directly under the hero rather than in a
          footnote, because a reader deciding how much to trust this page should
          not have to scroll to find out. */}
      <section className="shell band band--tight">
        <p className="notfor" data-reveal="rise">
          <strong>What this page is</strong>A documented system archetype. The
          architecture, the decisions and the trade-offs are real. The client
          name, the dates and any outcome figures are withheld until they are
          verified and cleared for publication — which is why you will not find
          a percentage anywhere on it.
        </p>
      </section>

      <section className="shell">
        <div
          className="wcard__plate"
          style={{
            borderRadius: "var(--r-lg)",
            border: "1px solid var(--edge)",
          }}
          data-reveal="settle"
        >
          <Plate seed={project.seed} />
          <div className="wcard__meta">
            <span className="micro">{project.system}</span>
            <span className="micro">
              {project.verified ? project.year : "Year not published"}
            </span>
          </div>
        </div>
      </section>

      {/* Overview strip ----------------------------------------------------- */}
      <section className="shell band band--tight">
        <div className="mesh mesh--4" style={{ marginTop: 0 }}>
          <div className="mesh__cell">
            <span className="meta">Client</span>
            <span className="panel__title cell__title">
              {project.client ?? <Pending>Not disclosed</Pending>}
            </span>
          </div>
          <div className="mesh__cell">
            <span className="meta">Year</span>
            <span className="panel__title cell__title">
              {project.verified ? project.year : <Pending />}
            </span>
          </div>
          <div className="mesh__cell">
            <span className="meta">Sector</span>
            <span className="panel__title cell__title">{project.sector}</span>
          </div>
          <div className="mesh__cell">
            <span className="meta">Category</span>
            <span className="panel__title cell__title">{project.category}</span>
          </div>
        </div>
      </section>

      {/* Chapters ----------------------------------------------------------- */}
      {chapters.map((chapter, i) => (
        <section
          className={`shell band band--rule${i % 2 === 1 ? " band--tint" : ""}`}
          key={chapter.key}
        >
          <div className="split">
            <div>
              <div className="eyebrow">
                <p className="meta meta--signal">
                  {String(i + 1).padStart(2, "0")} — {chapter.key}
                </p>
              </div>
            </div>
            <p className="prose" style={{ marginTop: 0 }} data-reveal="rise">
              {chapter.body}
            </p>
          </div>
        </section>
      ))}

      {/* Results ------------------------------------------------------------ */}
      <section className="shell band band--rule">
        <SectionHead eyebrow="Results" title="Measured outcomes." />

        {project.verified && project.metrics.length > 0 ? (
          <div className="metrics">
            {project.metrics.map((m) => (
              <div key={m.label}>
                <span className="metric__v">{m.value}</span>
                <span className="metric__k">{m.label}</span>
              </div>
            ))}
          </div>
        ) : (
          <div
            className="panel"
            style={{ marginTop: "var(--s-6)", maxWidth: "44rem" }}
          >
            <Pending>Awaiting verified results</Pending>
            <p className="prose" style={{ marginTop: "var(--s-4)" }}>
              Outcome figures for this engagement are not published because they
              have not been measured, agreed with the client and cleared for
              release. They will appear here when they have.
            </p>
            <p className="prose">
              We do not publish illustrative numbers. A metric on a case study
              page is either true or it is a liability.
            </p>
          </div>
        )}
      </section>

      {/* Stack & services --------------------------------------------------- */}
      <section className="shell band band--rule">
        <div className="split">
          <div>
            <div className="eyebrow">
              <p className="meta meta--signal">Technology</p>
            </div>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.5rem",
                justifyContent: "center",
              }}
            >
              {project.stack.map((s) => (
                <span className="tag" key={s}>
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div>
            <div className="eyebrow">
              <p className="meta meta--signal">Services</p>
            </div>
            <div style={{ display: "grid", gap: "var(--s-2)" }}>
              {project.services.map((serviceSlug) => {
                const service = SERVICE_BY_SLUG.get(serviceSlug);
                if (!service) return null;
                return (
                  <Link
                    key={serviceSlug}
                    to={`/services/${serviceSlug}`}
                    className="foot__link"
                  >
                    {service.name}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Related ------------------------------------------------------------ */}
      <section className="shell band band--rule">
        <SectionHead eyebrow="Related" title="Elsewhere in the archive." />

        <div className="archive">
          {related.map((p) => (
            <Link
              to={`/work/${p.slug}`}
              className="wcard has-glow"
              key={p.slug}
              data-accent={p.accent}
              data-reveal="settle"
            >
              <SurfaceGlow />
              <div className="wcard__plate">
                <Plate seed={p.seed} />
                <div className="wcard__meta">
                  <span className="micro">{p.system}</span>
                  <span className="micro">{p.category}</span>
                </div>
              </div>
              <div className="wcard__body">
                <h3 className="wcard__title">{p.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <FooterCta
        eyebrow="A system like this"
        title={
          <>
            The architecture <em className="chroma-text">generalises</em>. The
            domain does not.
          </>
        }
        body="Retrieval, permission models, evaluation and orchestration behave the same way in logistics as in legal services. What does not generalise is knowing which outputs are wrong, and that has to come from your side."
        primary={{ to: "/contact", label: "Discuss a system like this" }}
        secondary={{
          to: "/technology/ai-architecture",
          label: "The reference architecture",
        }}
        accent={project.accent}
      />
    </div>
  );
}
