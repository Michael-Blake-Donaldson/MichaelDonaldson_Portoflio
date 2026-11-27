import { selectedProjects } from "@/content/projects";
import { ProjectShowcase } from "./project-showcase";
import "./showcases.css";

export function SelectedWork() {
  return (
    <section id="work" aria-labelledby="work-heading">
      <div className="work-section-heading shell">
        <h2 className="section-title" id="work-heading">Selected work</h2>
      </div>
      {selectedProjects.map((project) => <ProjectShowcase key={project.slug} project={project} />)}
    </section>
  );
}
