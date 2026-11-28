import assert from "node:assert/strict";
import { test } from "node:test";
import { bestSquadScore, scoreSquad } from "../../src/features/playground/squad-model.ts";
import { simulateDispatch } from "../../src/features/playground/relief-model.ts";
import { quantizePattern, recordedHits } from "../../src/features/playground/sequencer-model.ts";

test("squad scoring distinguishes a valid roster from a scheduling conflict", () => {
  const roster = scoreSquad([0, 2, 4]);
  assert.equal(roster.eligible, true);
  assert.deepEqual(roster.sharedSlots, ["Thu"]);
  assert.equal(roster.rolePoints + roster.schedulePoints + roster.fitPoints, roster.score);
  assert.equal(roster.score, bestSquadScore());
  assert.equal(bestSquadScore(), 99);
  assert.deepEqual(scoreSquad([1, 2, 4]).sharedSlots, []);
  assert.equal(scoreSquad([1, 2, 4]).eligible, false);
});

test("squad scoring rejects duplicates and reports uncovered roles", () => {
  assert.equal(scoreSquad([0, 0, 2]), null);
  assert.equal(scoreSquad([0, 2, 9]), null);
  assert.deepEqual(scoreSquad([0, 1, 2]).missingRoles, ["Support"]);
});

test("dispatch simulates parallel vehicles, return times, and missed deadlines", () => {
  const plan = simulateDispatch([0, 1, 2], ["Van", "Truck", "Van"]);
  assert.equal(plan.deliveredOnTime, 14);
  assert.deepEqual(plan.events.map((event) => [event.departure, event.arrival, event.returns]), [
    [0, 3, 6], [0, 6, 12], [6, 8, 10],
  ]);
  const overloadedQueue = simulateDispatch([0, 1, 2], ["Truck", "Truck", "Truck"]);
  assert.equal(overloadedQueue.deliveredOnTime, 4);
  assert.equal(overloadedQueue.events[1].status, "late");
});

test("dispatch rejects invalid orders and skips an over-capacity job", () => {
  assert.equal(simulateDispatch([0, 0, 2], ["Van", "Truck", "Van"]), null);
  assert.equal(simulateDispatch([0, 1, 2], ["Van", "Unknown", "Van"]), null);
  const plan = simulateDispatch([1, 0, 2], ["Van", "Van", "Van"]);
  assert.equal(plan.events[0].status, "over capacity");
  assert.equal(plan.events[1].departure, 0);
  assert.equal(plan.deliveredOnTime, 7);
});

test("sequencing reports signed corrections and deterministic tie breaks", () => {
  const timing = quantizePattern(recordedHits, [1, 3, 5, 7]);
  assert.equal(timing.matched, 4);
  assert.deepEqual(timing.events.map((event) => event.correction), [60, -40, 35, -60]);
  assert.equal(quantizePattern([62.5], [1]).matched, 1);
  assert.equal(quantizePattern([999], [7]).matched, 1);
});

test("sequencing rejects invalid step selections and out-of-bar timestamps", () => {
  assert.equal(quantizePattern([0], [8]), null);
  assert.equal(quantizePattern([1000], [7]), null);
  assert.equal(quantizePattern([Infinity], [0]), null);
  assert.equal(quantizePattern([65, 415], [1]), null);
});

test("challenge models reject missing indexed inputs", () => {
  const incompleteIndices = [0, 1, 2];
  delete incompleteIndices[1];
  const incompleteVehicles = ["Van", "Truck", "Van"];
  delete incompleteVehicles[1];
  assert.equal(scoreSquad(incompleteIndices), null);
  assert.equal(simulateDispatch(incompleteIndices, ["Van", "Truck", "Van"]), null);
  assert.equal(simulateDispatch([0, 1, 2], incompleteVehicles), null);
  assert.equal(quantizePattern([0, 125, 250], incompleteIndices), null);
  assert.equal(quantizePattern(incompleteIndices, [0, 1, 2]), null);
});
