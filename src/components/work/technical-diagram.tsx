import type { CaseStudyContent } from "@/content/case-studies";

export function TechnicalDiagram({ steps }: { steps: CaseStudyContent["architecture"]["steps"] }) {
  return (
    <ol className="technical-diagram" role="list" aria-label="System data flow">
      {steps.map((step) => (
        <li key={step.name}>
          <p className="diagram-node-title">{step.name}</p>
          <p>{step.description}</p>
        </li>
      ))}
    </ol>
  );
}
