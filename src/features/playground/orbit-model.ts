export const EARTH_RADIUS_KM = 6378.137;
const EARTH_MU_KM3_S2 = 398600.4418;
export const MIN_ORBIT_RADIUS_KM = 6500;
export const MAX_ORBIT_RADIUS_KM = 60000;
export const ORBIT_INTERVALS = 120;
const fullTurn = 2 * Math.PI;

export type Orbit = {
  periapsisKm: number;
  apoapsisKm: number;
  semiMajorKm: number;
  semiMinorKm: number;
  eccentricity: number;
  periodSeconds: number;
};

export function makeOrbit(periapsisKm: number, apoapsisKm: number): Orbit | null {
  const inRange = (radius: number) => Number.isFinite(radius)
    && radius >= MIN_ORBIT_RADIUS_KM && radius <= MAX_ORBIT_RADIUS_KM;
  if (!inRange(periapsisKm) || !inRange(apoapsisKm) || apoapsisKm < periapsisKm) return null;

  const semiMajorKm = (periapsisKm + apoapsisKm) / 2;
  const eccentricity = (apoapsisKm - periapsisKm) / (2 * semiMajorKm);
  return {
    periapsisKm,
    apoapsisKm,
    semiMajorKm,
    semiMinorKm: Math.sqrt(periapsisKm * apoapsisKm),
    eccentricity,
    periodSeconds: fullTurn * Math.sqrt(semiMajorKm ** 3 / EARTH_MU_KM3_S2),
  };
}

export function orbitSample(orbit: Orbit, fraction: number) {
  if (!Number.isFinite(fraction) || fraction < 0 || fraction > 1) return null;
  if (fraction === 0 || fraction === 1) {
    return { seconds: orbit.periodSeconds * fraction, xKm: orbit.periapsisKm, yKm: 0, radiusKm: orbit.periapsisKm };
  }
  if (fraction === 0.5) {
    return { seconds: orbit.periodSeconds / 2, xKm: -orbit.apoapsisKm, yKm: 0, radiusKm: orbit.apoapsisKm };
  }

  const meanAnomaly = fullTurn * fraction;
  let lower = 0;
  let upper = fullTurn;
  // Kepler's equation is monotone over the modeled range of elliptic orbits.
  for (let iteration = 0; iteration < 52; iteration += 1) {
    const midpoint = (lower + upper) / 2;
    if (midpoint - orbit.eccentricity * Math.sin(midpoint) < meanAnomaly) lower = midpoint;
    else upper = midpoint;
  }

  const anomaly = (lower + upper) / 2;
  const xKm = orbit.semiMajorKm * (Math.cos(anomaly) - orbit.eccentricity);
  const yKm = orbit.semiMinorKm * Math.sin(anomaly);
  return { seconds: orbit.periodSeconds * fraction, xKm, yKm, radiusKm: Math.hypot(xKm, yKm) };
}
