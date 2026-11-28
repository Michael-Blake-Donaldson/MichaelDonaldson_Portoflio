import { archive } from "@/content/archive";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata = pageMetadata(
  "Project archive · MBD / WORKS",
  "Additional public projects by Michael Blake Donaldson.",
  "/archive/",
);

export default function ArchivePage() {
  return (
    <div className="editorial-page">
      <header className="editorial-hero editorial-hero-lemon">
        <div className="shell">
          <h1>Archive</h1>
          <p>More public projects, from skill exchange to educational simulations.</p>
        </div>
      </header>
      <div className="shell editorial-body">
        <ul className="archive-list" role="list">
          {archive.map((project) => (
            <li key={project.repository}>
              <h2>{project.title}</h2>
              <p>{project.summary}</p>
              <a className="inline-link" href={`${project.repository}/blob/${project.revision}/README.md`}>
                {project.title} repository README
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
