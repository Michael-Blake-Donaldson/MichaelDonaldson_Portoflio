"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  EARTH_RADIUS_KM, MAX_ORBIT_RADIUS_KM, MIN_ORBIT_RADIUS_KM, ORBIT_INTERVALS, makeOrbit, orbitSample,
} from "./orbit-model";
import { orbitPresets } from "./presets";

const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const defaultOrbit = makeOrbit(orbitPresets.ellipse.periapsisKm, orbitPresets.ellipse.apoapsisKm)!;

export default function OrbitDemo() {
  const [orbit, setOrbit] = useState(defaultOrbit);
  const [periapsis, setPeriapsis] = useState(String(defaultOrbit.periapsisKm));
  const [apoapsis, setApoapsis] = useState(String(defaultOrbit.apoapsisKm));
  const [frame, setFrame] = useState(0);
  const [invalid, setInvalid] = useState(false);
  const sample = orbitSample(orbit, frame / ORBIT_INTERVALS)!;
  const scale = 43 / orbit.semiMajorKm;
  const earthX = 50 + 43 * orbit.eccentricity;

  function applyOrbit(next: NonNullable<ReturnType<typeof makeOrbit>>) {
    setOrbit(next);
    setPeriapsis(String(next.periapsisKm));
    setApoapsis(String(next.apoapsisKm));
    setFrame(0);
    setInvalid(false);
  }

  function update(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = makeOrbit(Number(periapsis), Number(apoapsis));
    if (next) applyOrbit(next);
    else setInvalid(true);
  }

  return (
    <div className="demo-workbench">
      <div className="demo-controls">
        <div className="demo-actions" role="group" aria-label="Orbit presets">
          {Object.values(orbitPresets).map((preset) => (
            <button className="demo-button" type="button" key={preset.label}
              onClick={() => applyOrbit(makeOrbit(preset.periapsisKm, preset.apoapsisKm)!)}>
              {preset.label}
            </button>
          ))}
        </div>
        <form className="demo-controls" onSubmit={update} noValidate>
          <p id="radius-range">Use radii from Earth’s center between 6,500 and 60,000 km.</p>
          <div className="demo-fields">
            <label className="demo-field">
              Periapsis (km)
              <input type="number" min={MIN_ORBIT_RADIUS_KM} max={MAX_ORBIT_RADIUS_KM} step="any" required
                value={periapsis} onChange={(event) => { setPeriapsis(event.target.value); setInvalid(false); }}
                aria-invalid={invalid || undefined} aria-describedby={invalid ? "radius-range orbit-error" : "radius-range"} />
            </label>
            <label className="demo-field">
              Apoapsis (km)
              <input type="number" min={MIN_ORBIT_RADIUS_KM} max={MAX_ORBIT_RADIUS_KM} step="any" required
                value={apoapsis} onChange={(event) => { setApoapsis(event.target.value); setInvalid(false); }}
                aria-invalid={invalid || undefined} aria-describedby={invalid ? "radius-range orbit-error" : "radius-range"} />
            </label>
          </div>
          {invalid && <p id="orbit-error" role="alert">Enter both radii in range with apoapsis at least as large as periapsis. The plot shows the last valid orbit.</p>}
          <div className="demo-actions">
            <button className="button" type="submit">Update orbit</button>
            <button className="demo-button" type="button" onClick={() => applyOrbit(defaultOrbit)}>Reset orbit</button>
          </div>
        </form>
        <dl className="orbit-telemetry">
          <div><dt>Period</dt><dd>{number.format(orbit.periodSeconds)} s</dd></div>
          <div><dt>Eccentricity</dt><dd>{orbit.eccentricity.toFixed(3)}</dd></div>
          <div><dt>Time</dt><dd>{number.format(sample.seconds)} s</dd></div>
          <div><dt>Radius</dt><dd>{number.format(sample.radiusKm)} km</dd></div>
        </dl>
      </div>
      <div className="demo-visual">
        <div className="orbit-plot" aria-hidden="true">
          <div className="orbit-track" style={{
            width: `${2 * orbit.semiMajorKm * scale}%`,
            height: `${2 * orbit.semiMinorKm * scale}%`,
          }} />
          <div className="orbit-earth" style={{ left: `${earthX}%`, width: `${2 * EARTH_RADIUS_KM * scale}%` }} />
          <div className="orbit-craft" style={{ left: `${earthX + sample.xKm * scale}%`, top: `${50 - sample.yKm * scale}%` }} />
        </div>
        <p className="demo-legend">Striped disk · Earth, outline · orbit, dot · spacecraft</p>
        <label className="demo-field orbit-scrubber">
          Elapsed orbital time
          <input type="range" min={0} max={ORBIT_INTERVALS} step={1} value={frame}
            aria-valuetext={`${number.format(sample.seconds)} seconds, radius ${number.format(sample.radiusKm)} kilometers`}
            onChange={(event) => setFrame(Number(event.target.value))} />
        </label>
        <div className="demo-actions">
          <button type="button" className="demo-button" aria-disabled={frame === 0}
            onClick={() => setFrame(Math.max(0, frame - 1))}>Previous sample</button>
          <button type="button" className="demo-button" aria-disabled={frame === ORBIT_INTERVALS}
            onClick={() => setFrame(Math.min(ORBIT_INTERVALS, frame + 1))}>Next sample</button>
        </div>
        <p role="status" className="sr-only">Sample {frame} of {ORBIT_INTERVALS}. Time {number.format(sample.seconds)} seconds, radius {number.format(sample.radiusKm)} kilometers.</p>
      </div>
    </div>
  );
}
