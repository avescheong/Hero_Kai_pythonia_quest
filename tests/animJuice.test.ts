import { describe, it, expect } from 'vitest';
import {
  computeLandingSquash,
  stepSpring,
  findGroundShadow,
  computeSwoopStep,
  computeToadstoolSpring,
  computeOwlFigure8,
} from '../src/render/animJuice';

describe('animJuice secondary-motion kinematics', () => {
  it('scales landing squash smoothly with impact velocity and respects reducedMotion', () => {
    const gentle = computeLandingSquash(120, false);
    const heavy = computeLandingSquash(780, false);
    expect(heavy.sx).toBeGreaterThan(gentle.sx);
    expect(heavy.sy).toBeLessThan(gentle.sy);
    expect(heavy.landDuration).toBeGreaterThan(gentle.landDuration);

    const reduced = computeLandingSquash(780, true);
    expect(reduced.sx).toBe(1);
    expect(reduced.sy).toBe(1);
  });

  it('converges 1D spring toward target and snaps cleanly under reducedMotion', () => {
    let s = { value: 0, velocity: 0 };
    for (let i = 0; i < 60; i++) {
      s = stepSpring(s.value, s.velocity, 10, 180, 18, 0.016, false);
    }
    expect(Math.abs(s.value - 10)).toBeLessThan(0.2);

    const snapped = stepSpring(0, 50, 10, 180, 18, 0.016, true);
    expect(snapped).toEqual({ value: 10, velocity: 0 });
  });

  it('raycasts nearest platform below character for altitude-scaled ground shadow', () => {
    const plats = [
      { x: 0, y: 465, w: 400, type: 'ground' },
      { x: 100, y: 340, w: 120, type: 'float' },
      { x: 120, y: 310, w: 42, type: 'bopRef' }, // ignored
    ];
    const onFloat = findGroundShadow(150, 260, plats, 280);
    expect(onFloat).not.toBeNull();
    expect(onFloat!.y).toBe(340);
    expect(onFloat!.dist).toBe(80);
    expect(onFloat!.scale).toBeGreaterThan(0.5);

    const overPit = findGroundShadow(650, 260, plats, 280);
    expect(overPit).toBeNull();
  });

  it('computes curved Zippy swoop arc and clamps cleanly on arrival', () => {
    const mid = computeSwoopStep(0, 0, 200, 0, 540, 0.016, Math.PI / 2, false);
    expect(mid.x).toBeGreaterThan(0);
    expect(Math.abs(mid.y)).toBeGreaterThan(0); // perpendicular arc offset
    expect(Math.abs(mid.bankAngle)).toBeLessThanOrEqual(0.34);

    const arrived = computeSwoopStep(199, 0, 200, 0, 540, 0.016, 1, false);
    expect(arrived.dist).toBeCloseTo(1, 3);
  });

  it('scales Toadstool spring kinematics & spore-halo glow with velocity and chain count', () => {
    const launch = computeToadstoolSpring(-700, false, true, 3, 0, false);
    expect(launch.sy).toBeGreaterThan(1.1);
    expect(launch.sx).toBeLessThan(0.95);
    expect(launch.haloRadius).toBeGreaterThan(computeToadstoolSpring(0, true, false, 0, 0, false).haloRadius);

    const reduced = computeToadstoolSpring(-700, false, true, 2, 1.2, true);
    expect(reduced.sx).toBe(1);
    expect(reduced.sy).toBe(1);
    expect(reduced.hopY).toBe(0);
  });

  it('computes bounded figure-8 patrol offsets for Prism Owl', () => {
    const p1 = computeOwlFigure8(200, 300, 1, 0.5, false);
    const p2 = computeOwlFigure8(200, 300, 1, 1.8, false);
    expect(Math.abs(p1.x - 276)).toBeLessThanOrEqual(18.1);
    expect(Math.abs(p1.y - 270)).toBeLessThanOrEqual(10.1);
    expect(p1.x).not.toBeCloseTo(p2.x, 2);

    const staticOwl = computeOwlFigure8(200, 300, -1, 1.5, true);
    expect(staticOwl).toEqual({ x: 124, y: 270 });
  });
});
