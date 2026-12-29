/**
 * Pure 60 FPS procedural animation & secondary-motion helpers for Hero Kai,
 * Companion Pup ("String"), and all 8 Surprise Pets/Mounts.
 * Zero DOM dependencies so all kinematics are directly unit-tested in Vitest.
 */

export interface LandingSquash {
  sx: number;
  sy: number;
  landDuration: number;
}

export interface SpringState {
  value: number;
  velocity: number;
}

export interface ShadowSample {
  y: number;
  dist: number;
  scale: number;
  alpha: number;
}

export interface SwoopResult {
  x: number;
  y: number;
  dist: number;
  bankAngle: number;
}

export interface ToadstoolKinematics {
  sx: number;
  sy: number;
  tilt: number;
  hopY: number;
  haloRadius: number;
  haloAlpha: number;
}

export interface Point2D {
  x: number;
  y: number;
}

/**
 * Computes velocity-scaled landing squash & stretch and settle duration.
 * Gentle hops produce subtle cushion; high Sky-Tier drops produce deeper bounce.
 */
export function computeLandingSquash(impactVy: number, reducedMotion = false): LandingSquash {
  if (reducedMotion) {
    return { sx: 1, sy: 1, landDuration: 0.08 };
  }
  const clamped = Math.max(0, Math.min(900, impactVy));
  const t = clamped / 900; // 0..1 normalized impact intensity
  const sx = Number((1.08 + t * 0.28).toFixed(3)); // 1.08 .. 1.36
  const sy = Number((0.92 - t * 0.22).toFixed(3)); // 0.92 .. 0.70
  const landDuration = Number((0.11 + t * 0.11).toFixed(3)); // 0.11s .. 0.22s
  return { sx, sy, landDuration };
}

/**
 * Advances a 1D damped spring toward `target` (used for hat lag, turn settle, mount recoil).
 * Automatically snaps to `target` with zero oscillation under `reducedMotion`.
 */
export function stepSpring(
  value: number,
  velocity: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
  reducedMotion = false
): SpringState {
  if (reducedMotion) {
    return { value: target, velocity: 0 };
  }
  const safeDt = Math.max(0, Math.min(0.05, dt));
  const accel = (target - value) * stiffness - velocity * damping;
  const nextVel = velocity + accel * safeDt;
  const nextVal = value + nextVel * safeDt;
  return { value: nextVal, velocity: nextVel };
}

/**
 * Raycasts straight down from `(cx, footY)` to find the nearest solid platform surface
 * for a grounded, altitude-attenuated drop shadow (never vanishes mid-jump).
 */
export function findGroundShadow(
  cx: number,
  footY: number,
  platforms: ReadonlyArray<{ x: number; y: number; w: number; h?: number; type?: string }>,
  maxDist = 280
): ShadowSample | null {
  let bestY = Infinity;
  for (const p of platforms) {
    if (p.type === 'bopRef') continue;
    if (cx < p.x - 6 || cx > p.x + p.w + 6) continue;
    if (p.y < footY - 8) continue;
    const dist = Math.max(0, p.y - footY);
    if (dist <= maxDist && p.y < bestY) {
      bestY = p.y;
    }
  }
  if (!Number.isFinite(bestY)) return null;
  const dist = Math.max(0, bestY - footY);
  const ratio = 1 - Math.min(1, dist / maxDist);
  return {
    y: bestY,
    dist,
    scale: Number((0.38 + ratio * 0.62).toFixed(3)),
    alpha: Number((0.08 + ratio * 0.20).toFixed(3)),
  };
}

/**
 * Computes a curved swoop step for Zippy Collector Pet so it arcs gracefully
 * toward collectibles and banks into its flight vector.
 */
export function computeSwoopStep(
  x: number,
  y: number,
  tx: number,
  ty: number,
  speed: number,
  dt: number,
  phase: number,
  reducedMotion = false
): SwoopResult {
  const dx = tx - x;
  const dy = ty - y;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.001) {
    return { x: tx, y: ty, dist: 0, bankAngle: 0 };
  }
  const step = Math.min(dist, speed * Math.max(0, dt));
  const ux = dx / dist;
  const uy = dy / dist;
  // Perpendicular arc offset tapers smoothly to 0 as pet approaches target
  const arcMag = reducedMotion ? 0 : Math.min(1, dist / 140) * Math.sin(phase) * step * 0.32;
  const nx = x + ux * step - uy * arcMag;
  const ny = y + uy * step + ux * arcMag;
  const bankAngle = reducedMotion
    ? 0
    : Math.max(-0.34, Math.min(0.34, Math.atan2(ny - y, Math.abs(nx - x) + 12) * 0.65));
  return { x: nx, y: ny, dist, bankAngle };
}

/**
 * Velocity-coupled elastic spring kinematics for Bouncy Toadstool mount,
 * with spore-halo escalation across chain hops 1 -> 2 -> 3.
 */
export function computeToadstoolSpring(
  vy: number,
  onGround: boolean,
  moving: boolean,
  toadChain: number,
  phase: number,
  reducedMotion = false
): ToadstoolKinematics {
  const chain = Math.max(0, Math.min(3, toadChain));
  const haloRadius = 26 + chain * 9;
  const haloAlpha = 0.22 + chain * 0.14;
  if (reducedMotion) {
    return { sx: 1, sy: 1, tilt: 0, hopY: 0, haloRadius, haloAlpha };
  }
  if (!onGround) {
    // Stretch vertically when launching upward, compress slightly as fall accelerates
    const velStretch = Math.max(-0.14, Math.min(0.18, -vy * 0.00024));
    return {
      sx: Number((1 - velStretch * 0.85).toFixed(3)),
      sy: Number((1 + velStretch).toFixed(3)),
      tilt: Number(Math.max(-0.12, Math.min(0.12, vy * 0.00014)).toFixed(3)),
      hopY: 0,
      haloRadius,
      haloAlpha,
    };
  }
  const sq = Math.sin(phase) * (moving ? 0.11 : 0.055);
  const tilt = Math.cos(phase) * (moving ? 0.07 : 0.025);
  const hopY = moving ? -Math.abs(Math.sin(phase * 0.5)) * (5 + chain * 1.4) : 0;
  return {
    sx: Number((1 - sq).toFixed(3)),
    sy: Number((1 + sq).toFixed(3)),
    tilt: Number(tilt.toFixed(3)),
    hopY: Number(hopY.toFixed(2)),
    haloRadius,
    haloAlpha,
  };
}

/**
 * Smooth figure-8 scouting patrol offset for Prism Owl Scout.
 */
export function computeOwlFigure8(
  anchorX: number,
  anchorY: number,
  facing: number,
  time: number,
  reducedMotion = false
): Point2D {
  const baseX = anchorX + facing * 76;
  const baseY = anchorY - 30;
  if (reducedMotion) {
    return { x: baseX, y: baseY };
  }
  const t = time * 2.4;
  return {
    x: baseX + Math.sin(t) * 18,
    y: baseY + Math.sin(t * 2) * 10,
  };
}
