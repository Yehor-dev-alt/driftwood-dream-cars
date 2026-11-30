export const FEEL = { accel: 17, drag: 0.24, grip: 7.5, driftGrip: 0.7, turn: 1.65, maxSpeed: 48, roadGrip: 2.8 };
export const TRACK = { x: 48, z: 31, width: 16 };
export type DriveInput = { throttle: number; steer: number; handbrake: boolean };
export type CarState = { x: number; z: number; yaw: number; vx: number; vz: number; speed: number; slip: number; score: number; chain: number; multiplier: number; drifting: boolean; time: number; best: number };
export function makeCar(): CarState { return { x: 0, z: TRACK.z, yaw: Math.PI / 2, vx: 0, vz: 0, speed: 0, slip: 0, score: 0, chain: 0, multiplier: 1, drifting: false, time: 0, best: 0 }; }
export function inputFromKeys(keys: Set<string>): DriveInput {
  return { throttle: (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0), steer: (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) - (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0), handbrake: keys.has('Space') };
}
export function roadDistance(x: number, z: number) {
  const a = Math.atan2(z / TRACK.z, x / TRACK.x);
  return Math.hypot(x - TRACK.x * Math.cos(a), z - TRACK.z * Math.sin(a));
}
export function stepCar(s: CarState, input: DriveInput, delta: number) {
  const dt = Math.min(delta, 0.05);
  let fx = Math.sin(s.yaw), fz = Math.cos(s.yaw);
  let forward = s.vx * fx + s.vz * fz;
  let lateral = s.vx * fz - s.vz * fx;
  const onRoad = roadDistance(s.x, s.z) < TRACK.width / 2;
  forward += input.throttle * FEEL.accel * dt;
  forward *= Math.exp(-(FEEL.drag + (input.handbrake ? 0.5 : 0) + (onRoad ? 0 : 1.3)) * dt);
  forward = Math.max(-12, Math.min(FEEL.maxSpeed, forward));
  lateral *= Math.exp(-(input.handbrake ? FEEL.driftGrip : FEEL.grip) * dt);
  s.vx = fx * forward + fz * lateral; s.vz = fz * forward - fx * lateral;
  const steering = input.steer * FEEL.turn * Math.min(Math.abs(forward) / 11, 1) * (forward < 0 ? -1 : 1);
  s.yaw += steering * dt;
  s.x += s.vx * dt; s.z += s.vz * dt;
  // Keep the same outer safety boundary in the simulation and scene.
  const boundary = Math.hypot(s.x / 64, s.z / 47);
  if (boundary > 1) { s.x /= boundary; s.z /= boundary; s.vx *= -0.24; s.vz *= -0.24; s.chain = 0; }
  s.speed = Math.hypot(s.vx, s.vz);
  fx = Math.sin(s.yaw); fz = Math.cos(s.yaw);
  s.slip = s.speed > 2 ? Math.abs(Math.atan2(s.vx * fz - s.vz * fx, s.vx * fx + s.vz * fz)) : 0;
  s.drifting = s.speed > 7 && s.slip > 0.13 && s.slip < 1.5 && onRoad;
  s.multiplier = Math.min(5, 1 + Math.floor(s.chain / 500));
  if (s.drifting) { const points = s.slip * s.speed * 15 * dt * s.multiplier; s.chain += points; s.score += points; s.best = Math.max(s.best, s.chain); }
  else if (s.slip < 0.07 || !onRoad) s.chain = 0;
  s.time += dt;
}
