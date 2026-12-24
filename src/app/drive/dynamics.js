// How Nereo moves, in metres, kilograms and seconds. Y points up, the surface is at 0, and Nereo faces +Z when yaw is 0.
// Mass, motor layout and motor limits are the vehicle's. The turn rate was fitted on the pilot's turns in a pool test
// (9 December 2026). Nereo has no speed sensor, so drag, and with it the top speed of about 1 m/s, is an estimate.
const MOTOR = 20; // N, a T200 at the firmware's PWM limit, averaged between forward and reverse
const SIZE = 0.3;
export const CABLE = 34;
// The front camera: how far ahead of the centre it sits, and how far down it looks.
export const LENS = { ahead: 0.32, up: 0.04, tilt: 0.24 };

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

// Keep in step with `seabed` in scene.js.
export const seabed = (x, z) => -7 + 0.55 * Math.sin(x * 0.13 + 1) * Math.cos(z * 0.11) + 0.3 * Math.sin(x * 0.31 - z * 0.27) + 0.1 * Math.sin(z * 0.7 + x * 0.5);

const rest = (x, z, up, r) => ({ x, y: seabed(x, z) + up, z, r });
export const targets = [
  { name: "Amphora", ...rest(3.5, 11, 0.16, 0.3) },
  { name: "Fan mussel", ...rest(-8, 16, 0.21, 0.24) },
  { name: "Old tyre", ...rest(-12, 4.5, 0.2, 0.32) },
];
export const rocks = [[7, 14, 0.9], [-2, 13.5, 0.7], [-5.5, 9, 1.1], [-14.5, 8.5, 1.3], [-10.5, 19, 0.8], [2, 3, 0.6], [11, 3, 1.5], [-4, -7, 1.2]]
  .map(([x, z, r]) => rest(x, z, 0.1, r));

export const start = () => ({ x: 0, y: -1.2, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, turn: 0, pitch: 0, roll: 0, hold: null, taut: false });

// Share of surge, sway and yaw for the four motors at 45°: front right, front left, rear right, rear left.
const mix = [[1, -1, -1], [1, 1, 1], [1, 1, -1], [1, -1, 1]];

// Commands go from -1 to 1. Positive means ahead, right, up and a turn to the right.
export function step(s, { surge, sway, heave, yaw }, dt, flow = { x: 0, z: 0 }) {
  const power = mix.map(([a, b, c]) => clamp(a * surge + b * sway + c * yaw, -1, 1));
  const total = axis => power.reduce((sum, value, i) => sum + value * mix[i][axis], 0);

  // Without a command the depth hold takes over, as on the vehicle.
  if (Math.abs(heave) > 0.05) s.hold = null;
  else s.hold ??= s.y + s.vy * 0.4;
  const lift = s.hold === null ? heave : clamp(4 * (s.hold - s.y) - 2.2 * s.vy, -1, 1);

  // Drag acts on the speed through the water, along Nereo's own axes. The mass includes the water it drags along.
  const sin = Math.sin(s.yaw), cos = Math.cos(s.yaw), wx = s.vx - flow.x, wz = s.vz - flow.z;
  const u = wx * sin + wz * cos, v = -wx * cos + wz * sin;
  const du = (MOTOR * Math.SQRT1_2 * total(0) - (8 + 55 * Math.abs(u)) * u) / 22;
  const dv = (MOTOR * Math.SQRT1_2 * total(1) - (8 + 75 * Math.abs(v)) * v) / 29;
  s.vx += (du * sin - dv * cos) * dt;
  s.vz += (du * cos + dv * sin) * dt;
  s.vy += (4 * MOTOR * lift - (8 + 95 * Math.abs(s.vy)) * s.vy) / 31 * dt;
  s.turn += (2.5 * total(2) / 4 - 1.5 * s.turn) * dt;
  s.yaw -= s.turn * dt;
  // The floats keep Nereo upright. It leans a few degrees when it speeds up.
  s.pitch += (clamp(du * 0.05, -0.14, 0.14) - s.pitch) * 4 * dt;
  s.roll += (clamp(dv * 0.05 + s.turn * u * 0.04, -0.14, 0.14) - s.roll) * 4 * dt;
  s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;

  // Push Nereo back to `to` metres from a point, and stop the part of its speed that goes the wrong way.
  const bound = ({ x, y, z }, to, inside) => {
    const dx = s.x - x, dy = s.y - y, dz = s.z - z, d = Math.hypot(dx, dy, dz);
    if (inside ? d <= to : d >= to) return false;
    const nx = dx / d, ny = dy / d, nz = dz / d, speed = s.vx * nx + s.vy * ny + s.vz * nz;
    s.x = x + nx * to; s.y = y + ny * to; s.z = z + nz * to;
    if (inside ? speed > 0 : speed < 0) { s.vx -= speed * nx; s.vy -= speed * ny; s.vz -= speed * nz; }
    return true;
  };
  for (const solid of [...rocks, ...targets]) bound(solid, solid.r + SIZE, false);
  s.taut = bound({ x: 0, y: 0, z: 0 }, CABLE, true);
  const floor = seabed(s.x, s.z) + SIZE;
  if (s.y < floor) { s.y = floor; s.vy = Math.max(0, s.vy); s.hold = null; }
  if (s.y > -SIZE) { s.y = -SIZE; s.vy = Math.min(0, s.vy); s.hold = null; }
  return s;
}

// Distance from the lens, angle off the centre of the picture, and how far to turn right to face it, in degrees.
export function sight(s, { x, y, z }) {
  const sin = Math.sin(s.yaw), cos = Math.cos(s.yaw);
  const dx = x - s.x - sin * LENS.ahead, dy = y - s.y - LENS.up, dz = z - s.z - cos * LENS.ahead;
  const distance = Math.hypot(dx, dy, dz), ahead = dx * sin + dz * cos, right = -dx * cos + dz * sin;
  const angle = Math.acos(clamp((ahead * Math.cos(LENS.tilt) - dy * Math.sin(LENS.tilt)) / distance, -1, 1));
  return { distance, angle, bearing: Math.atan2(right, ahead) * 180 / Math.PI };
}
export const framed = ({ distance, angle }) => distance < 3 && angle < 0.42;
