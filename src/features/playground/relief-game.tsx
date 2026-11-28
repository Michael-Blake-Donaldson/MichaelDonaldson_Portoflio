"use client";

import { useState } from "react";
import { deliveries, simulateDispatch, vehicles } from "./relief-model";
import type { Vehicle } from "./relief-model";

const priorities = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] as const;
const defaultAssignments: Vehicle[] = ["Truck", "Truck", "Truck"];
const totalKits = deliveries.reduce((total, delivery) => total + delivery.kits, 0);

export default function ReliefGame() {
  const [priority, setPriority] = useState(0);
  const [assignments, setAssignments] = useState<Vehicle[]>(defaultAssignments);
  const [result, setResult] = useState<ReturnType<typeof simulateDispatch>>(null);

  return (
    <div className="demo-workbench">
      <div className="demo-controls">
        <label className="demo-field">
          Dispatch order
          <select value={priority} onChange={(event) => {
            setPriority(Number(event.target.value));
            setResult(null);
          }}>
            {priorities.map((order, index) => (
              <option key={index} value={index}>{order.map((item) => deliveries[item].name).join(" → ")}</option>
            ))}
          </select>
        </label>
        <div className="challenge-roster">
          {deliveries.map((delivery, index) => (
            <label className="demo-field challenge-choice" key={delivery.name}>
              {delivery.name} vehicle
              <span className="demo-legend">{delivery.kits} kits · {delivery.travel} min drive · due at minute {delivery.deadline}</span>
              <select value={assignments[index]} onChange={(event) => {
                const vehicle = event.target.value;
                if (!Object.hasOwn(vehicles, vehicle)) return;
                setAssignments(assignments.map((value, item) => item === index ? vehicle as Vehicle : value));
                setResult(null);
              }}>
                <option value="Van">Van · 4 kits</option>
                <option value="Truck">Truck · 8 kits</option>
              </select>
            </label>
          ))}
        </div>
        <div className="demo-actions">
          <button type="button" className="button" onClick={() => setResult(simulateDispatch(priorities[priority], assignments))}>Run dispatch</button>
          <button type="button" className="demo-button" onClick={() => { setPriority(0); setAssignments(defaultAssignments); setResult(null); }}>Reset dispatch</button>
        </div>
      </div>
      <div className="challenge-report">
        <h4>Delivery timeline</h4>
        <p role="status">{result ? `${result.deliveredOnTime} of ${totalKits} kits delivered on time.` : "Run the dispatch to inspect departures, deliveries, and return times."}</p>
        {result && (
          <ol className="challenge-breakdown" role="list">
            {result.events.map((event) => (
              <li key={event.name}>
                <strong>{event.name} · {event.status}</strong>
                <p>{event.vehicle}{event.status !== "over capacity" && ` · leaves ${event.departure}, arrives ${event.arrival}, returns ${event.returns} min`}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
