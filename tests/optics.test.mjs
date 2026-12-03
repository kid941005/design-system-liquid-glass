import { test } from "node:test";
import assert from "node:assert/strict";
import * as optics from "../assets/glass-optics.js";

const {
  opticsDefaults,
  roundRectSDF,
  edgeFalloff,
  bezelPull,
  dispersionSamples,
  resolveEngine,
  createGlassBackdrop,
} = optics;

test("opticsDefaults is frozen and carries the bevel default", () => {
  assert.equal(Object.isFrozen(opticsDefaults), true);
  assert.equal(typeof opticsDefaults.bevel, "number");
  assert.equal(opticsDefaults.bevel, 14);
});

test("roundRectSDF: negative at center, positive far outside, ~0 on edge", () => {
  assert.ok(roundRectSDF(0, 0, 100, 60, 10) < 0, "center should be inside (<0)");
  assert.ok(roundRectSDF(1000, 1000, 100, 60, 10) > 0, "far outside should be >0");
  assert.ok(Math.abs(roundRectSDF(50, 0, 100, 60, 10)) < 1e-9, "right edge should be ~0");
});

test("edgeFalloff: 1 at/outside boundary and at surface edge, 0 deep inside, monotonic", () => {
  assert.equal(edgeFalloff(0, 14), 1, "surface edge (sdf=0) -> 1");
  assert.equal(edgeFalloff(5, 14), 1, "outside (sdf>0) -> 1");
  assert.equal(edgeFalloff(-100, 14), 0, "deep inside (past bevel) -> 0");
  const e2 = edgeFalloff(-2, 14);
  const e7 = edgeFalloff(-7, 14);
  const e12 = edgeFalloff(-12, 14);
  assert.ok(e2 > e7 && e7 > e12, "falloff decays monotonically inward");
  assert.ok(e2 <= 1 && e12 >= 0);
});

test("bezelPull: non-negative and monotonically non-decreasing toward the rim", () => {
  const deep = bezelPull(-100, 14);
  const mid = bezelPull(-7, 14);
  const rim = bezelPull(0, 14);
  assert.ok(deep >= 0 && mid >= 0 && rim >= 0, "bezelPull must be >= 0");
  assert.ok(deep <= mid && mid <= rim, "bezelPull grows toward the edge");
  assert.ok(Math.abs(rim - 1) < 1e-9, "at sdf=0 pull == 1 for default strength");
  assert.ok(Math.abs(bezelPull(-7, 14, 2) - 2 * bezelPull(-7, 14)) < 1e-9);
});

test("dispersionSamples: correct length and R inward / B outward signs", () => {
  const arr = dispersionSamples(8, 0.14);
  assert.ok(arr instanceof Float32Array);
  assert.equal(arr.length, 8 * 3);
  assert.ok(arr[0] === 0, "R offset zero at t=0");
  assert.ok(arr[1] === 0, "G offset zero at t=0");
  assert.ok(arr[2] === 0, "B offset zero at t=0");
  const last = (8 - 1) * 3;
  assert.ok(arr[last] < 0, "R channel drives inward (negative)");
  assert.ok(arr[last + 1] === 0, "G channel neutral");
  assert.ok(arr[last + 2] > 0, "B channel drives outward (positive)");
  assert.equal(dispersionSamples().length, 16 * 3);
});

test("resolveEngine: forced tiers and no-DOM frost fallback", () => {
  assert.equal(resolveEngine({ force: "css" }), "css");
  assert.equal(resolveEngine({ force: "drawn" }), "drawn");
  assert.equal(resolveEngine({ force: "frost" }), "frost");
  assert.equal(resolveEngine(), "frost");
  assert.equal(resolveEngine({ reducedTransparency: true }), "frost");
  assert.equal(resolveEngine({ preferDrawn: true }), "frost");
});

test("createGlassBackdrop(null) returns a frost backdrop when no DOM/WebGL exists", () => {
  const bd = createGlassBackdrop(null);
  assert.equal(bd.mode, "frost");
  assert.equal(bd.engine, "frost");
  assert.equal(typeof bd.reason, "string");
});
