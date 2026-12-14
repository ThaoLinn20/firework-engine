import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as THREE from 'three';
import {
  FireworkSystem,
  computeBurstTrailLifeRatio
} from '../../src/systems/FireworkSystem.js';
import { FIREWORK_CONFIG } from '../../src/config/fireworks.js';
import { BurstParticleFactory } from '../../src/factories/BurstParticleFactory.js';

describe('Burst Trail Trajectory Segment Interpolation', () => {
  let scene;
  let mockTrailSystem;
  let fireworkSystem;
  let spawnedParticles = [];

  beforeEach(() => {
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
    scene = new THREE.Scene();
    spawnedParticles = [];

    mockTrailSystem = {
      spawnTrailParticle(
        pos,
        color,
        life,
        zeroVel,
        customLife,
        opacity,
        strobe,
        vel,
        grav,
        drag
      ) {
        spawnedParticles.push({
          pos: pos.clone(),
          color: color.clone(),
          life,
          vel: vel ? vel.clone() : null,
          grav,
          drag
        });
      }
    };

    fireworkSystem = new FireworkSystem(scene, mockTrailSystem);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should define centralized burst trail parameters in FIREWORK_CONFIG.BURST', () => {
    expect(FIREWORK_CONFIG.BURST.trailStride).toBeDefined();
    expect(FIREWORK_CONFIG.BURST.trailStride).toBeCloseTo(0.45, 2);
    expect(FIREWORK_CONFIG.BURST.maxTrailSubSteps).toBe(3);
    expect(FIREWORK_CONFIG.BURST.defaultTrailSpawnChance).toBe(0.95);
  });

  it('should initialize prevPosition on burst particles from factory', () => {
    const p = BurstParticleFactory.createParticle({
      position: new THREE.Vector3(10, 250, 10),
      velocity: new THREE.Vector3(0, 0, 0),
      color: new THREE.Color(0xffffff),
      maxLife: 2.0
    });

    expect(p.prevPosition).toBeDefined();
    expect(p.prevPosition.x).toBe(10);
    expect(p.prevPosition.y).toBe(250);
  });

  it('should interpolate multiple sub-step trail points when burst particle travels high distance', () => {
    // Speed 70 m/s in X axis -> moveDist in 0.016s is ~1.12m
    const initialPos = new THREE.Vector3(0, 200, 0);
    const particle = BurstParticleFactory.createParticle({
      position: initialPos.clone(),
      velocity: new THREE.Vector3(70, 0, 0),
      color: new THREE.Color(0x00ffff),
      baseColor: new THREE.Color(0x00ffff),
      maxLife: 2.0,
      effectType: 'crysanthemum-trail',
      effectState: {
        effectType: 'crysanthemum-trail'
      }
    });

    fireworkSystem.burstParticles = [particle];

    // Simulate 1 frame (0.016s)
    fireworkSystem.updateBurstParticles(0.016);

    // With moveDist ~1.12m and targetStride 0.45m, ceil(1.12 / 0.45) = 3 sub-steps
    expect(spawnedParticles.length).toBe(3);

    // Verify sub-steps are strictly ordered along the trajectory segment
    expect(spawnedParticles[0].pos.x).toBeGreaterThan(initialPos.x);
    expect(spawnedParticles[1].pos.x).toBeGreaterThan(spawnedParticles[0].pos.x);
    expect(spawnedParticles[2].pos.x).toBeGreaterThan(spawnedParticles[1].pos.x);

    // The final sub-step should land exactly on particle's current position
    expect(spawnedParticles[2].pos.x).toBeCloseTo(particle.position.x, 3);
  });

  it('should only spawn a single particle when particle moves below stride threshold', () => {
    // Low speed (5 m/s) -> moveDist in 0.016s is 0.08m (< 0.45m)
    const initialPos = new THREE.Vector3(0, 200, 0);
    const particle = BurstParticleFactory.createParticle({
      position: initialPos.clone(),
      velocity: new THREE.Vector3(5, 0, 0),
      color: new THREE.Color(0xffd700),
      baseColor: new THREE.Color(0xffd700),
      maxLife: 2.0,
      effectType: 'crysanthemum-trail',
      effectState: {
        effectType: 'crysanthemum-trail'
      }
    });

    fireworkSystem.burstParticles = [particle];
    fireworkSystem.updateBurstParticles(0.016);

    // Steps should be clamped to 1
    expect(spawnedParticles.length).toBe(1);
    expect(spawnedParticles[0].pos.x).toBeCloseTo(particle.position.x, 3);
  });

  it('should scale burst trail lifetime linearly up to kneeRatio and damp hyperbolically for extreme 3x-5x+ lifetimes', () => {
    const baseLife = FIREWORK_CONFIG.BURST.baseLife;
    const scaling = FIREWORK_CONFIG.BURST.trailLifeScaling;
    const makeBurstStar = (maxLife) => BurstParticleFactory.createParticle({
      position: new THREE.Vector3(0, 200, 0),
      velocity: new THREE.Vector3(5, 0, 0),
      color: new THREE.Color(0xffd700),
      baseColor: new THREE.Color(0xffd700),
      maxLife,
      effectType: 'crysanthemum-trail',
      effectState: {
        effectType: 'crysanthemum-trail'
      }
    });

    const measureTrailLife = (multiplier) => {
      spawnedParticles = [];
      const star = makeBurstStar(baseLife * multiplier);
      fireworkSystem.burstParticles = [star];
      fireworkSystem.updateBurstParticles(0.016);
      return {
        life: spawnedParticles[0].life,
        cachedRatio: star._burstTrailLifeRatio
      };
    };

    const shortRes = measureTrailLife(0.4);
    const baseRes = measureTrailLife(1.0);
    const kneeRes = measureTrailLife(scaling.kneeRatio);
    const res3x = measureTrailLife(3.0);
    const res4x = measureTrailLife(4.0);
    const res5x = measureTrailLife(5.0);
    const res8x = measureTrailLife(8.0);

    // Linear region: up to kneeRatio
    expect(shortRes.life / baseRes.life).toBeCloseTo(0.4, 1);
    expect(kneeRes.life / baseRes.life).toBeCloseTo(scaling.kneeRatio, 1);

    // Diminishing returns above kneeRatio: strictly compressed below linear, strictly monotonic, below asymptotic ceiling
    const ceilingRatio = scaling.maxEffectiveRatio * scaling.baseScale;
    expect(res3x.cachedRatio).toBeLessThan(3.0 * scaling.baseScale);
    expect(res4x.cachedRatio).toBeLessThan(4.0 * scaling.baseScale);
    expect(res5x.cachedRatio).toBeLessThan(5.0 * scaling.baseScale);

    expect(kneeRes.cachedRatio).toBeLessThan(res3x.cachedRatio);
    expect(res3x.cachedRatio).toBeLessThan(res4x.cachedRatio);
    expect(res4x.cachedRatio).toBeLessThan(res5x.cachedRatio);
    expect(res5x.cachedRatio).toBeLessThan(res8x.cachedRatio);
    expect(res8x.cachedRatio).toBeLessThan(ceilingRatio);

    // Decelerating growth rate (concave curve)
    expect(res5x.cachedRatio - res4x.cachedRatio).toBeLessThan(
      res4x.cachedRatio - res3x.cachedRatio
    );

    // Floor protection for tiny lifetimes
    expect(computeBurstTrailLifeRatio(baseLife * 0.01)).toBeCloseTo(scaling.minRatio, 4);
  });

  it('should cache _burstTrailLifeRatio per particle across frames', () => {
    const baseLife = FIREWORK_CONFIG.BURST.baseLife;
    const star = BurstParticleFactory.createParticle({
      position: new THREE.Vector3(0, 200, 0),
      velocity: new THREE.Vector3(5, 0, 0),
      color: new THREE.Color(0xffd700),
      baseColor: new THREE.Color(0xffd700),
      maxLife: baseLife * 4.0,
      effectType: 'crysanthemum-trail',
      effectState: {
        effectType: 'crysanthemum-trail'
      }
    });

    fireworkSystem.burstParticles = [star];
    fireworkSystem.updateBurstParticles(0.016);
    const firstRatio = star._burstTrailLifeRatio;
    expect(firstRatio).toBeCloseTo(computeBurstTrailLifeRatio(baseLife * 4.0), 6);

    fireworkSystem.updateBurstParticles(0.016);
    expect(star._burstTrailLifeRatio).toBe(firstRatio);
  });

  it('should assign subtle per-particle trailLifeJitter within configured bounds to avoid uniform tail lengths', () => {
    vi.restoreAllMocks();
    const baseLife = FIREWORK_CONFIG.BURST.baseLife;
    const scaling = FIREWORK_CONFIG.BURST.trailLifeScaling;
    const minJitter = scaling.jitterMin;
    const maxJitter = scaling.jitterMin + scaling.jitterRange;
    const stars = Array.from({ length: 20 }, () => BurstParticleFactory.createParticle({
      position: new THREE.Vector3(0, 200, 0),
      velocity: new THREE.Vector3(5, 0, 0),
      color: new THREE.Color(0xffd700),
      baseColor: new THREE.Color(0xffd700),
      maxLife: baseLife,
      effectType: 'crysanthemum-trail',
      effectState: {
        effectType: 'crysanthemum-trail'
      }
    }));

    fireworkSystem.burstParticles = stars;
    fireworkSystem.updateBurstParticles(0.016);

    const jitters = stars
      .map((s) => s.trailLifeJitter)
      .filter((v) => v !== undefined);
    expect(jitters.length).toBeGreaterThan(0);
    for (const j of jitters) {
      expect(j).toBeGreaterThanOrEqual(minJitter);
      expect(j).toBeLessThanOrEqual(maxJitter);
    }
    const uniqueCount = new Set(jitters).size;
    expect(uniqueCount).toBeGreaterThan(1);
  });
});
