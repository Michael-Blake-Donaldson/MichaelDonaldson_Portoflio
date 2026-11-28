import Link from "next/link";
import type { Project } from "@/content/projects";
import { MediaFigure } from "./media-figure";
import { RaidBaseArtwork, RouteIllustration } from "./project-artwork";

const imageSizes: Record<Project["slug"], string> = {
  aris: "(max-width: 767px) 80vw, (max-width: 1680px) 50vw, 840px",
  orbit: "(max-width: 767px) 80vw, (max-width: 1680px) 66vw, 1050px",
  raidbase: "(max-width: 767px) 80vw, (max-width: 1680px) 50vw, 840px",
  drastic: "(max-width: 767px) 80vw, (max-width: 1680px) 54vw, 920px",
};

export function ProjectShowcase({ project }: { project: Project }) {
  const headingId = `project-${project.slug}`;

  return (
    <article className={`project-feature project-feature-${project.slug}`} id={headingId} aria-labelledby={`${headingId}-heading`} tabIndex={-1}>
      <div className="project-feature-inner shell">
        <div className="project-intro">
          <header>
            <h3 id={`${headingId}-heading`}>{project.title}</h3>
            <p className="project-subtitle">{project.subtitle}</p>
          </header>
          <div className="project-description">
            <p>{project.summary}</p>
            <ul className="project-stack" role="list" aria-label="Technologies">
              {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
            <div className="showcase-links">
              <Link className="inline-link" href={`/work/${project.slug}/`} prefetch={false} aria-label={`${project.title} case study`}>
                Case study
              </Link>
              <a className="inline-link" href={project.repository} aria-label={`${project.title} repository on GitHub`}>
                Repository
              </a>
            </div>
          </div>
        </div>
        <div className="project-visual">
          {project.slug === "raidbase" && <RaidBaseArtwork caption="Original portfolio artwork for RaidBase." />}
          <MediaFigure capture={project.media} projectTitle={project.title} sizes={imageSizes[project.slug]} />
          {project.slug === "aris" && <RouteIllustration />}
        </div>
      </div>
    </article>
  );
}
