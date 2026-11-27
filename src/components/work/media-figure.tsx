import type { ProjectMedia } from "@/content/projects";
import "./media-figure.css";

type Capture = Extract<ProjectMedia, { kind: "capture" }>;

export function MediaFigure({ capture, projectTitle, sizes }: {
  capture: Capture;
  projectTitle: string;
  sizes: string;
}) {
  return (
    <figure className="project-figure">
      <picture className="project-capture">
        <source
          type="image/webp"
          srcSet={[...capture.variants, capture].map(({ path, width }) => `${path} ${width}w`).join(", ")}
          sizes={sizes}
        />
        <img
          src={capture.path}
          alt={capture.alt}
          width={capture.width}
          height={capture.height}
          loading="lazy"
          decoding="async"
        />
      </picture>
      <figcaption>
        <p>{capture.caption}</p>
        <a className="inline-link" href={capture.source}>
          {projectTitle} screenshot source
        </a>
      </figcaption>
    </figure>
  );
}
