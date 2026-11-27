export const gridWidth = 6;
export const gridHeight = 6;
export const gridCells = Array.from({ length: gridWidth * gridHeight }, (_, cell) => cell);

export function cellName(cell: number) {
  const letter = String.fromCharCode(65 + (cell % gridWidth));
  return `${letter}${Math.floor(cell / gridWidth) + 1}`;
}

export const routePresets = {
  stockroom: { label: "Stockroom", start: 0, goal: 35, blocked: [2, 8, 14, 22, 28] },
  sealed: { label: "Sealed aisle", start: 0, goal: 35, blocked: [2, 8, 14, 20, 26, 32] },
  clear: { label: "Clear grid", start: 0, goal: 35, blocked: [] },
};

export const orbitPresets = {
  circle: { label: "Circular", periapsisKm: 7000, apoapsisKm: 7000 },
  ellipse: { label: "Wide ellipse", periapsisKm: 7000, apoapsisKm: 24000 },
  high: { label: "High apoapsis", periapsisKm: 8000, apoapsisKm: 42000 },
};
