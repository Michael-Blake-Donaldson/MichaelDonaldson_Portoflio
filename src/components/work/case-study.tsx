import { sitePath } from "@/lib/site-url";
import type { CaseStudyContent, Source } from "@/content/case-studies";
import type { Project } from "@/content/projects";
import { MediaFigure } from "./media-figure";
import { TechnicalDiagram } from "./technical-diagram";
import "./case-study.css";

const sections = [
  { key: "engineering", title: "Engineering decisions" },
  { key: "testing", title: "Testing" },
  { key: "limitations", title: "Limitations" },
] as const;

function sourceHref(base: string, pathWithFragment: Source["path"]) {
  const [path, fragment] = pathWithFragment.split("#", 2);
  const url = new URL(path.split("/").map(encodeURIComponent).join("/"), `${base}/`);
  if (fragment) url.hash = fragment;
  return url.href;
}

function SourceLinks({ base, sources }: {
  base: string;
  sources: CaseStudyContent["architecture"]["sources"];
}) {
  return (
    <ul className="case-sources" role="list" aria-label="Source references">
      {sources.map(({ label, path }) => (
        <li key={path}><a className="inline-link" href={sourceHref(base, path)}>{label}</a></li>
      ))}
    </ul>
  );
}

export function CaseStudy({ project, study }: { project: Project; study: CaseStudyContent }) {
  const sourceBase = `${project.repository}/blob/${study.revision}`;
  const { implementation, test } = study.lead;
  const implementationHref = "path" in implementation
    ? sourceHref(sourceBase, implementation.path)
    : `${project.repository}/commit/${implementation.revision}`;

  return (
    <article className="case-study" data-project={project.slug}>
      <header className="case-hero">
        <div className="shell">
          <a className="inline-link" href={sitePath("/#work")}>Selected work</a>
          <h1>{project.title}</h1>
          <p className="case-subtitle">{project.subtitle}</p>
          <a className="inline-link" href={project.repository}>Repository on GitHub</a>
        </div>
      </header>
      <div className="shell case-body">
        <section className="case-lead" aria-labelledby="case-contribution">
          <h2 id="case-contribution">My contribution</h2>
          <p>{study.lead.contribution}</p>
          <p><strong>Key trade-off.</strong> {study.lead.tradeoff}</p>
          <div className="case-lead-links">
            <a className="inline-link" href={implementationHref}>{implementation.label}</a>
            <a className="inline-link" href={sourceHref(sourceBase, test.path)}>{test.label}</a>
          </div>
        </section>
        <section aria-labelledby="problem">
          <h2 id="problem">The problem</h2>
          <p>{study.problem}</p>
        </section>
        {[project.media, ...(project.additionalCaptures ?? [])].map((capture) => (
          <MediaFigure
            key={capture.path}
            capture={capture}
            projectTitle={project.title}
            sizes="(max-width: 800px) 90vw, 800px"
          />
        ))}
        <section aria-labelledby="architecture">
          <h2 id="architecture">Architecture</h2>
          <TechnicalDiagram steps={study.architecture.steps} />
          <SourceLinks base={sourceBase} sources={study.architecture.sources} />
        </section>
        {sections.map(({ key, title }) => (
          <section key={key} aria-labelledby={key}>
            <h2 id={key}>{title}</h2>
            {study[key].paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <SourceLinks base={sourceBase} sources={study[key].sources} />
          </section>
        ))}
        <div className="editorial-actions">
          <a className="button" href={sitePath("/#work")}>Back to selected work</a>
          <a className="inline-link" href={sitePath(`/playground/#${project.playgroundDemo}-demo`)}>
            Try the Playground demo
          </a>
        </div>
      </div>
    </article>
  );
}
