import { sitePath } from "@/lib/site-url";
import { cellName, gridHeight, gridWidth, routePresets } from "@/features/playground/presets";
import { planRoute } from "@/features/playground/route-model";
import { AisleToggle } from "./aisle-toggle";

const { stockroom, sealed } = routePresets;
const size = 40;
const center = (cell: number) => ({
  x: (cell % gridWidth + 0.5) * size,
  y: (Math.floor(cell / gridWidth) + 0.5) * size,
});

function makeAisleExample(preset: typeof stockroom) {
  const result = planRoute({ ...preset, width: gridWidth, height: gridHeight });
  const path = result.kind === "found" ? result.path : [];
  return { preset, path, summary: path.length ? `Route found · ${path.length - 1} moves` : "No route found" };
}

const openAisle = makeAisleExample(stockroom);
const sealedAisle = makeAisleExample(sealed);

function AisleMap({ example, className }: { example: ReturnType<typeof makeAisleExample>; className: string }) {
  const { preset, path, summary } = example;
  const points = path.map((cell) => {
    const { x, y } = center(cell);
    return `${x},${y}`;
  }).join(" ");

  return (
    <div className={`aisle-map ${className}`}>
      <svg className="aisle-grid" viewBox="0 0 240 240" aria-hidden="true">
        {Array.from({ length: gridWidth * gridHeight }, (_, cell) => {
          const { x, y } = center(cell);
          return <rect key={cell} className={preset.blocked.includes(cell) ? "aisle-wall" : undefined}
            x={x - size / 2} y={y - size / 2} width={size} height={size} />;
        })}
        {points && <polyline className="aisle-trace" points={points} pathLength={1} />}
        {[preset.start, preset.goal].map((cell) => {
          const { x, y } = center(cell);
          return (
            <g key={cell} className="aisle-marker">
              <circle cx={x} cy={y} r={14} />
              <text x={x} y={y} dy=".33em" textAnchor="middle">{cellName(cell)}</text>
            </g>
          );
        })}
      </svg>
      <div className="aisle-result">
        <p className="aisle-result-title">{summary}</p>
        {path.length > 0 ? (
          <p>{path.map(cellName).join(" → ")}</p>
        ) : (
          <p>The blocked aisle separates A1 from F6. Reopen it to restore a route.</p>
        )}
      </div>
    </div>
  );
}

export function RouteIllustration() {
  return (
    <section className="route-artwork" id="aisle-test" aria-labelledby="aisle-test-title" tabIndex={-1}>
      <h4 id="aisle-test-title">Can the robot reach F6?</h4>
      <p>Seal the aisle to see how the Playground’s A* model handles a blocked route.</p>
      <AisleToggle openResult={openAisle.summary} sealedResult={sealedAisle.summary} />
      <AisleMap example={openAisle} className="aisle-open" />
      <AisleMap example={sealedAisle} className="aisle-sealed" />
      <a className="inline-link" href={sitePath("/playground/#aris-demo")}>Open the full route planner</a>
    </section>
  );
}

export function RaidBaseArtwork({ caption }: { caption: string }) {
  return (
    <figure className="project-figure raid-figure">
      <div className="raid-poster" aria-hidden="true">
        <span className="raid-line raid-line-group">GROUP</span>
        <span className="raid-line raid-line-squad">SQUAD</span>
      </div>
      <figcaption><p>{caption}</p></figcaption>
    </figure>
  );
}
