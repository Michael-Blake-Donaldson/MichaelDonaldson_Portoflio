import type { Metadata } from "next";
import Link from "next/link";
import { DemoLauncher } from "@/features/playground/demo-launcher";
import { makeOrbit } from "@/features/playground/orbit-model";
import { cellName, gridHeight, gridWidth, orbitPresets, routePresets } from "@/features/playground/presets";
import { planRoute } from "@/features/playground/route-model";
import "./playground.css";

export const metadata: Metadata = {
  title: "Playground · MBD / WORKS",
  description: "Try an ARIS-inspired route planner and an ORBIT-inspired trajectory explorer.",
};

const exampleRoute = planRoute({ ...routePresets.stockroom, width: gridWidth, height: gridHeight });
const exampleOrbit = makeOrbit(orbitPresets.circle.periapsisKm, orbitPresets.circle.apoapsisKm)!;
const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

export default function PlaygroundPage() {
  return (
    <div className="playground">
      <header className="editorial-hero editorial-hero-lemon">
        <div className="shell playground-hero">
          <h1>Playground</h1>
          <p>Route a stockroom robot. Trace an orbit around Earth. Change the inputs and inspect the result one step at a time.</p>
        </div>
      </header>
      <section className="playground-panel" id="aris-demo" aria-labelledby="aris-demo-heading">
        <div className="shell playground-inner">
          <div className="demo-intro">
            <div>
              <h2 id="aris-demo-heading">ARIS route planner</h2>
              <p>Run A* through a six-by-six stockroom with four-direction movement and equal step costs.</p>
              <Link className="inline-link" href="/work/aris/">ARIS case study</Link>
            </div>
            <div className="demo-example demo-example-route">
              <h3>Worked example</h3>
              <p>From A1 to F6 with five blocked cells.</p>
              {exampleRoute.kind === "found" && (
                <p className="route-text">{exampleRoute.path.map(cellName).join(" → ")} · {exampleRoute.path.length - 1} moves</p>
              )}
            </div>
          </div>
          <DemoLauncher demo="aris" label="route planner" />
        </div>
      </section>
      <section className="playground-panel playground-panel-orbit" id="orbit-demo" aria-labelledby="orbit-demo-heading">
        <div className="shell playground-inner">
          <div className="demo-intro">
            <div>
              <h2 id="orbit-demo-heading">ORBIT trajectory</h2>
              <p>Set the nearest and farthest orbital radii, then step through an idealized two-body orbit. The model assumes a spherical Earth and omits burns and drag.</p>
              <Link className="inline-link" href="/work/orbit/">ORBIT case study</Link>
            </div>
            <div className="demo-example demo-example-orbit">
              <h3>Worked example</h3>
              <p>A circular orbit with a {number.format(exampleOrbit.periapsisKm)} km radius.</p>
              <p className="route-text">Period {number.format(exampleOrbit.periodSeconds)} s · Radius stays constant</p>
            </div>
          </div>
          <DemoLauncher demo="orbit" label="trajectory explorer" />
        </div>
      </section>
    </div>
  );
}
