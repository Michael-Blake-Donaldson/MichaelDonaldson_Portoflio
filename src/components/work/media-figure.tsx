import type { ProjectCapture } from "@/content/projects";
import { sitePath } from "@/lib/site-url";
import "./media-figure.css";

export function MediaFigure({ capture, projectTitle, sizes }: {
  capture: ProjectCapture;
  projectTitle: string;
  sizes: string;
}) {
  return (
    <figure className="project-figure">
      <picture className="project-capture">
        <source
          type="image/webp"
          srcSet={[...capture.variants, capture].map(({ path, width }) => `${sitePath(path)} ${width}w`).join(", ")}
          sizes={`auto, ${sizes}`}
        />
        <img
          src={sitePath(capture.path)}
          alt={capture.alt}
          width={capture.width}
          height={capture.height}
          loading="lazy"
          sizes="auto"
          decoding="async"
        />
      </picture>
      <figcaption>
        <p>{capture.caption}</p>
        <a className="inline-link" href={capture.source}>
          {capture.sourceLabel ?? `${projectTitle} screenshot source`}
        </a>
      </figcaption>
    </figure>
  );
}
