import { selectedProjects } from "@/content/projects";
import { ProjectShowcase } from "./project-showcase";
import "./showcases.css";

export function SelectedWork() {
  return (
    <section id="work" aria-labelledby="work-heading">
      <div className="work-section-heading shell">
        <h2 className="section-title" id="work-heading">Selected work</h2>
        <ul className="work-index" role="list" aria-label="Jump to a featured project">
          {selectedProjects.map(({ slug, title, highlight }) => (
            <li key={slug}>
              <a className={`work-index-link work-index-${slug}`} href={`#project-${slug}`}>
                <strong>{title}</strong>
                <span>{highlight}</span>
                <span className="work-index-arrow" aria-hidden="true">↓</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      {selectedProjects.map((project) => <ProjectShowcase key={project.slug} project={project} />)}
    </section>
  );
}
