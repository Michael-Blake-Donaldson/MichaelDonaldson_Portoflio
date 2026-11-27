import assert from "node:assert/strict";
import { test } from "node:test";
import { makeOrbit, orbitSample, ORBIT_INTERVALS } from "../../src/features/playground/orbit-model.ts";

test("a circular orbit has constant radius and matches the Kepler period", () => {
  const orbit = makeOrbit(7000, 7000);
  assert.equal(orbit.eccentricity, 0);
  assert.ok(Math.abs(orbit.periodSeconds - 5828.5166) < 0.001);
  const quarter = orbitSample(orbit, 0.25);
  assert.ok(Math.abs(quarter.xKm) < 1e-8);
  assert.ok(Math.abs(quarter.yKm - 7000) < 1e-8);
  assert.ok(Math.abs(quarter.radiusKm - 7000) < 1e-8);
});

test("elliptical samples reach both apsides and remain within their bounds", () => {
  const orbit = makeOrbit(6500, 60000);
  assert.deepEqual(orbitSample(orbit, 0), { seconds: 0, xKm: 6500, yKm: 0, radiusKm: 6500 });
  assert.deepEqual(orbitSample(orbit, 0.5), { seconds: orbit.periodSeconds / 2, xKm: -60000, yKm: 0, radiusKm: 60000 });
  assert.deepEqual(orbitSample(orbit, 1), { seconds: orbit.periodSeconds, xKm: 6500, yKm: 0, radiusKm: 6500 });
  for (let frame = 0; frame <= ORBIT_INTERVALS; frame += 1) {
    const fraction = frame / ORBIT_INTERVALS;
    const sample = orbitSample(orbit, fraction);
    assert.ok(sample.radiusKm >= 6500 && sample.radiusKm <= 60000);
    const cosE = sample.xKm / orbit.semiMajorKm + orbit.eccentricity;
    const sinE = sample.yKm / orbit.semiMinorKm;
    const anomaly = fraction === 1 ? 2 * Math.PI : (Math.atan2(sinE, cosE) + 2 * Math.PI) % (2 * Math.PI);
    assert.ok(Math.abs(anomaly - orbit.eccentricity * sinE - fraction * 2 * Math.PI) < 1e-12);
  }
});

test("invalid radius combinations and time fractions are rejected", () => {
  for (const [periapsis, apoapsis] of [[NaN, 7000], [7000, Infinity], [6499, 7000], [6500, 60001], [8000, 7000]]) {
    assert.equal(makeOrbit(periapsis, apoapsis), null);
  }
  const orbit = makeOrbit(7000, 10000);
  for (const fraction of [NaN, Infinity, -0.01, 1.01]) {
    assert.equal(orbitSample(orbit, fraction), null);
  }
});
