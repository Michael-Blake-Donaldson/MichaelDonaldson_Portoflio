"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { cellName, gridCells, gridHeight, gridWidth, routePresets } from "./presets";
import { planRoute } from "./route-model";
import type { GridPlan, RouteResult } from "./route-model";

type PresetName = keyof typeof routePresets;
type Layout = Pick<GridPlan, "start" | "goal" | "blocked">;
const rows = Array.from({ length: gridHeight }, (_, row) => gridCells.slice(row * gridWidth, (row + 1) * gridWidth));

function CellSelect({ label, value, onChange }: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="demo-field">
      {label}
      <select value={value} onChange={(event) => onChange(Number(event.target.value))}>
        {gridCells.map((cell) => <option value={cell} key={cell}>{cellName(cell)}</option>)}
      </select>
    </label>
  );
}

function neighborOnKey(cell: number, key: string, wholeGrid: boolean) {
  const column = cell % gridWidth;
  const row = Math.floor(cell / gridWidth);
  switch (key) {
    case "ArrowLeft": return column > 0 ? cell - 1 : cell;
    case "ArrowRight": return column < gridWidth - 1 ? cell + 1 : cell;
    case "ArrowUp": return row > 0 ? cell - gridWidth : cell;
    case "ArrowDown": return row < gridHeight - 1 ? cell + gridWidth : cell;
    case "Home": return wholeGrid ? 0 : row * gridWidth;
    case "End": return wholeGrid ? gridCells.length - 1 : (row + 1) * gridWidth - 1;
    default: return null;
  }
}

export default function RouteDemo() {
  const [preset, setPreset] = useState<PresetName | "custom">("stockroom");
  const [layout, setLayout] = useState<Layout>(routePresets.stockroom);
  const [result, setResult] = useState<RouteResult | null>(null);
  const [step, setStep] = useState(0);
  const [tabCell, setTabCell] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const path = result?.kind === "found" ? result.path : null;
  const activeCell = path?.[step];

  function applyLayout(next: Layout) {
    setLayout(next);
    setResult(null);
    setStep(0);
  }

  function applyPreset(next: PresetName) {
    setPreset(next);
    applyLayout(routePresets[next]);
    setTabCell(routePresets[next].start);
  }

  function changeEndpoint(endpoint: "start" | "goal", cell: number) {
    if (!gridCells.includes(cell)) return;
    setPreset("custom");
    applyLayout({
      ...layout,
      [endpoint]: cell,
      blocked: layout.blocked.filter((blocked) => blocked !== cell),
    });
  }

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, cell: number) {
    const next = neighborOnKey(cell, event.key, event.ctrlKey);
    if (next === null) return;
    event.preventDefault();
    buttons.current[next]?.focus();
  }

  function run() {
    setResult(planRoute({ ...layout, width: gridWidth, height: gridHeight }));
    setStep(0);
  }

  return (
    <div className="demo-workbench">
      <div className="demo-controls">
        <div className="demo-fields">
          <label className="demo-field">
            Layout preset
            <select value={preset} onChange={(event) => {
              const value = event.target.value;
              if (Object.hasOwn(routePresets, value)) applyPreset(value as PresetName);
            }}>
              {Object.entries(routePresets).map(([id, entry]) => <option value={id} key={id}>{entry.label}</option>)}
              {preset === "custom" && <option value="custom" disabled>Custom layout</option>}
            </select>
          </label>
          <CellSelect label="Start cell" value={layout.start} onChange={(cell) => changeEndpoint("start", cell)} />
          <CellSelect label="Destination cell" value={layout.goal} onChange={(cell) => changeEndpoint("goal", cell)} />
        </div>
        <div className="demo-actions">
          <button type="button" className="button" onClick={run}>Run planner</button>
          <button type="button" className="demo-button" onClick={() => applyPreset("stockroom")}>Reset planner</button>
        </div>
        <div className="demo-result">
          <p role="status">
            {path && `Route found in ${path.length - 1} moves. Step ${step} of ${path.length - 1}, cell ${cellName(path[step])}.`}
            {result?.kind === "unreachable" && "No route. Clear a blocked cell or choose another destination."}
            {result?.kind === "invalid" && "Choose valid endpoints and clear any blocked endpoint."}
            {!result && "Run the planner to calculate a route."}
          </p>
          {path && (
            <>
              <p className="route-text">Route: {path.map(cellName).join(" → ")}</p>
              <div className="demo-actions">
                <button type="button" className="demo-button" aria-disabled={step === 0}
                  onClick={() => setStep(Math.max(0, step - 1))}>Previous step</button>
                <button type="button" className="demo-button" aria-disabled={step === path.length - 1}
                  onClick={() => setStep(Math.min(path.length - 1, step + 1))}>Next step</button>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="demo-visual">
        <p id="grid-instructions">Toggle blocked cells with a tap or Space. Use arrow keys to move between cells. Home and End jump to the ends of the row.</p>
        <div className="route-board" role="grid" aria-label="Stockroom grid" aria-describedby="grid-instructions">
          {rows.map((row) => (
            <div className="route-row" role="row" key={row[0]}>
              {row.map((cell) => {
                  const isStart = cell === layout.start;
                  const isGoal = cell === layout.goal;
                  const blocked = layout.blocked.includes(cell);
                  const routeCell = path?.includes(cell);
                  const endpoint = isStart || isGoal;
                  const mark = isStart && isGoal ? "S/G" : isStart ? "S" : isGoal ? "G" : blocked ? "×" : routeCell ? "•" : "";
                  const description = isStart && isGoal ? "Start and destination" : isStart ? "Start cell" : "Destination cell";
                  const descriptionId = `route-endpoint-${cell}`;
                  return (
                    <div key={cell} role="gridcell">
                      <button
                        ref={(element) => { buttons.current[cell] = element; }}
                        className="route-cell"
                        type="button"
                        aria-label={cellName(cell)}
                        aria-describedby={endpoint ? descriptionId : undefined}
                        aria-disabled={endpoint || undefined}
                        aria-pressed={endpoint ? undefined : blocked}
                        aria-current={cell === activeCell ? "step" : undefined}
                        data-endpoint={endpoint || undefined}
                        data-blocked={blocked || undefined}
                        data-route={routeCell || undefined}
                        tabIndex={cell === tabCell ? 0 : -1}
                        onFocus={() => setTabCell(cell)}
                        onKeyDown={(event) => moveFocus(event, cell)}
                        onClick={() => {
                          if (endpoint) return;
                          const next = blocked ? layout.blocked.filter((wall) => wall !== cell) : [...layout.blocked, cell];
                          setPreset("custom");
                          applyLayout({ ...layout, blocked: next });
                        }}
                      >
                        <span>{cellName(cell)}</span>
                        {mark && <span className="route-cell-marker" aria-hidden="true">{mark}</span>}
                      </button>
                      {endpoint && <span id={descriptionId} hidden>{description}</span>}
                    </div>
                  );
              })}
            </div>
          ))}
        </div>
        <p className="demo-legend">S · Start, G · Destination, × · Blocked, • · Route</p>
      </div>
    </div>
  );
}
