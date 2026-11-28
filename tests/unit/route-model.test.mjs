import assert from "node:assert/strict";
import { test } from "node:test";
import { planRoute } from "../../src/features/playground/route-model.ts";

const grid = { width: 3, height: 3, start: 0, goal: 8, blocked: [] };

test("A* breaks equal-cost ties by cell index", () => {
  const input = { ...grid, blocked: [4] };
  const expected = { kind: "found", path: [0, 1, 2, 5, 8] };
  assert.deepEqual(planRoute(input), expected);
  assert.deepEqual(planRoute(input), expected);
});

test("the planner distinguishes unreachable, stationary, and invalid routes", () => {
  assert.deepEqual(planRoute({ ...grid, blocked: [1, 3] }), { kind: "unreachable" });
  assert.deepEqual(planRoute({ ...grid, start: 8 }), { kind: "found", path: [8] });
  for (const invalid of [
    { width: 13 }, { height: 0 }, { start: -1 }, { goal: 8.5 }, { blocked: [9] }, { blocked: [0] }, { blocked: Array(1) },
  ]) {
    assert.deepEqual(planRoute({ ...grid, ...invalid }), { kind: "invalid" });
  }
});

test("A* matches independent breadth-first distances across all 3×3 wall layouts", () => {
  function adjacent(a, b) {
    return Math.abs(a % 3 - b % 3) + Math.abs(Math.floor(a / 3) - Math.floor(b / 3)) === 1;
  }

  const interior = [1, 2, 3, 4, 5, 6, 7];
  for (let mask = 0; mask < (1 << interior.length); mask += 1) {
    const blocked = interior.filter((_, index) => mask & (1 << index));
    const open = [...interior, 8].filter((cell) => !blocked.includes(cell));
    const queue = [[0, 0]];
    const visited = new Set([0]);
    for (const [cell, moves] of queue) {
      for (const next of open) {
        if (visited.has(next) || !adjacent(cell, next)) continue;
        queue.push([next, moves + 1]);
        visited.add(next);
      }
    }
    const expected = queue.find(([cell]) => cell === 8)?.[1];
    const result = planRoute({ ...grid, blocked });
    if (expected === undefined) {
      assert.equal(result.kind, "unreachable");
    } else {
      assert.equal(result.kind, "found");
      assert.equal(result.path.length - 1, expected);
      assert.equal(result.path[0], 0);
      assert.equal(result.path.at(-1), 8);
      assert.ok(result.path.slice(1).every((cell, index) => !blocked.includes(cell) && adjacent(cell, result.path[index])));
    }
  }
});
