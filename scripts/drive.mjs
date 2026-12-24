// Checks how Nereo moves in the dive, without a browser.
import assert from "node:assert/strict";
import { CABLE, framed, seabed, sight, start, step, targets } from "../src/app/drive/dynamics.js";

const still = { surge: 0, sway: 0, heave: 0, yaw: 0 };
const run = (seconds, command, s = start(), flow) => {
  for (let t = 0; t < seconds; t += 1 / 60) step(s, { ...still, ...command }, 1 / 60, flow);
  return s;
};
const near = (value, wanted, margin, what) => assert(Math.abs(value - wanted) < margin, `${what}: ${value}, expected ${wanted} ± ${margin}`);

let s = run(4, { surge: 1 });
near(s.vz, 0.95, 0.1, "top speed");
near(s.x, 0, 1e-6, "straight ahead");
s = run(4, { sway: 1 });
assert(s.x < -1 && Math.abs(s.z) < 1e-6, "sway goes right, which is -X");
s = run(8, { yaw: 1 });
near(s.turn * 180 / Math.PI, 95, 2, "turn rate");
assert(s.yaw < 0 && Math.hypot(s.x, s.z) < 1e-6, "turns right on the spot");

s = run(3, { heave: -1 });
const { hold } = run(0.02, {}, s);
near(run(6, {}, s).y, hold, 0.05, "depth hold");
near(run(20, { heave: -1 }).y, seabed(0, 0) + 0.3, 0.01, "stops on the seabed");
assert(run(5, { heave: 1 }).y <= -0.3, "stays under the surface");
near(run(20, {}, start(), { x: 0.1, z: 0 }).vx, 0.1, 0.02, "drifts with the current");
s = run(60, { surge: 1, yaw: 0 }, { ...start(), yaw: Math.PI });
near(Math.hypot(s.x, s.y, s.z), CABLE, 0.01, "stops at the end of the cable");
assert(s.taut);

for (const target of targets) {
  const facing = { ...start(), x: target.x, z: target.z - 2, y: target.y + 0.5 };
  assert(framed(sight(facing, target)), target.name + " can be filmed from 2 m");
  assert(!framed(sight({ ...facing, yaw: Math.PI }, target)), target.name + " is behind");
}
near(sight(start(), { x: -5, y: -1.2, z: 0.32 }).bearing, 90, 0.1, "bearing to the right");
console.log("Dive physics OK");
