import { sitePath } from "@/lib/site-url";
import { DemoLauncher } from "@/features/playground/demo-launcher";
import { makeOrbit } from "@/features/playground/orbit-model";
import { cellName, gridHeight, gridWidth, orbitPresets, routePresets } from "@/features/playground/presets";
import { planRoute } from "@/features/playground/route-model";
import { pageMetadata } from "@/lib/site-metadata";
import "./playground.css";

export const metadata = pageMetadata(
  "Playground · MBD / WORKS",
  "Five hands-on engineering challenges covering routing, orbital simulation, squad matching, logistics, and music timing.",
  "/playground/",
);

const exampleRoute = planRoute({ ...routePresets.stockroom, width: gridWidth, height: gridHeight });
const exampleOrbit = makeOrbit(orbitPresets.circle.periapsisKm, orbitPresets.circle.apoapsisKm)!;
const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const challengeSource = "https://github.com/Michael-Blake-Donaldson/MichaelDonaldson_Portoflio/blob/cd1443cf7b1330b60dad1b9c9c857850e58b6eb2/src/features/playground";

const challenges = [
  {
    id: "squad",
    title: "Squad drafting",
    label: "squad draft",
    skill: "Constraint-based matching",
    description: "Draft three players from a seeded roster and build the highest-scoring team that can actually play together.",
    rules: "An eligible squad covers Lead, Flex, and Support and shares a play day. Each covered role earns 20 points, each shared day earns 15, and individual fit scores are added.",
    model: "squad-model.ts",
  },
  {
    id: "relief",
    title: "Relief logistics",
    label: "relief dispatch",
    skill: "Scheduling and discrete-event simulation",
    description: "Dispatch a van and a truck to deliver 14 kits before three deadlines. Read the timeline to find where delays build.",
    rules: "Each vehicle must return before its next trip. The van carries 4 kits, the truck carries 8, and the truck takes one extra minute per leg. Over-capacity jobs never leave.",
    model: "relief-model.ts",
  },
  {
    id: "sequencer",
    title: "Music sequencing",
    label: "music sequencer",
    skill: "Event scheduling and quantization",
    description: "Snap four off-grid hits to an eight-step rhythm and inspect exactly how far each event moved. Play the result with optional synthesized audio.",
    rules: "Each step is 125 ms apart. Assign each hit to the nearest available grid time. Ties go to the later step. The timing report works with audio muted.",
    model: "sequencer-model.ts",
  },
] as const;

export default function PlaygroundPage() {
  return (
    <div className="playground">
      <header className="editorial-hero editorial-hero-lemon">
        <div className="shell playground-hero">
          <h1>Playground</h1>
          <p>Five interactive studies. Make a decision, run the model, and see how it responds.</p>
          <ul className="playground-index" role="list" aria-label="Jump to a Playground study">
            <li><a className="inline-link" href="#aris-demo">ARIS route</a></li>
            <li><a className="inline-link" href="#orbit-demo">ORBIT trajectory</a></li>
            {challenges.map(({ id, title }) => <li key={id}><a className="inline-link" href={`#${id}-demo`}>{title}</a></li>)}
          </ul>
        </div>
      </header>
      <section className="playground-panel" id="aris-demo" aria-labelledby="aris-demo-heading">
        <div className="shell playground-inner">
          <div className="demo-intro">
            <div>
              <h2 id="aris-demo-heading">ARIS route planner</h2>
              <p>Run A* through a six-by-six stockroom with four-direction movement and equal step costs.</p>
              <a className="inline-link" href={sitePath("/work/aris/")}>ARIS case study</a>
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
              <a className="inline-link" href={sitePath("/work/orbit/")}>ORBIT case study</a>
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
      {challenges.map(({ id, title, label, skill, description, rules, model }) => (
        <section className={`playground-panel playground-panel-${id}`} id={`${id}-demo`} key={id}
          aria-labelledby={`${id}-demo-heading`}>
          <div className="shell playground-inner">
            <div className="demo-intro">
              <div>
                <h2 id={`${id}-demo-heading`}>{title}</h2>
                <p className="challenge-skill">{skill}</p>
                <p>{description}</p>
                <a className="inline-link" href={`${challengeSource}/${model}`}>{title} model on GitHub</a>
              </div>
              <div className="demo-example">
                <h3>How to play</h3>
                <p>{rules}</p>
              </div>
            </div>
            <DemoLauncher demo={id} label={label} />
          </div>
        </section>
      ))}
    </div>
  );
}
