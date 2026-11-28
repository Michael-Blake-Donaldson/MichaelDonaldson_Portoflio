export type GridPlan = {
  width: number;
  height: number;
  start: number;
  goal: number;
  blocked: readonly number[];
};

export type RouteResult =
  | { kind: "found"; path: readonly number[] }
  | { kind: "unreachable" }
  | { kind: "invalid" };

const maxDimension = 12;

export function planRoute({ width, height, start, goal, blocked }: GridPlan): RouteResult {
  if (![width, height].every((size) => Number.isInteger(size) && size > 0 && size <= maxDimension)) {
    return { kind: "invalid" };
  }

  const size = width * height;
  const isCell = (cell: number) => Number.isInteger(cell) && cell >= 0 && cell < size;
  if (blocked.length > size || !isCell(start) || !isCell(goal) || !Array.from(blocked).every(isCell)) {
    return { kind: "invalid" };
  }

  const walls = new Set(blocked);
  if (walls.has(start) || walls.has(goal)) return { kind: "invalid" };

  const column = (cell: number) => cell % width;
  const row = (cell: number) => Math.floor(cell / width);
  const heuristic = (cell: number) => Math.abs(column(cell) - column(goal)) + Math.abs(row(cell) - row(goal));
  const distance = Array<number>(size).fill(Infinity);
  const parent = Array<number>(size).fill(-1);
  const pending = new Set([start]);
  distance[start] = 0;

  while (pending.size > 0) {
    const [cell] = [...pending].sort((a, b) => (
      distance[a] + heuristic(a) - distance[b] - heuristic(b) || a - b
    ));
    pending.delete(cell);
    if (cell === goal) {
      const path: number[] = [];
      for (let step = goal; step !== -1; step = parent[step]) path.push(step);
      return { kind: "found", path: path.reverse() };
    }

    const adjacent = [
      ...(column(cell) > 0 ? [cell - 1] : []),
      ...(column(cell) + 1 < width ? [cell + 1] : []),
      ...(row(cell) > 0 ? [cell - width] : []),
      ...(row(cell) + 1 < height ? [cell + width] : []),
    ];
    for (const neighbor of adjacent) {
      if (walls.has(neighbor) || distance[neighbor] <= distance[cell] + 1) continue;
      distance[neighbor] = distance[cell] + 1;
      parent[neighbor] = cell;
      pending.add(neighbor);
    }
  }

  return { kind: "unreachable" };
}
