import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { BurstParticleFactory } from '../../src/factories/BurstParticleFactory.js';
import { BurstEffectProcessor } from '../../src/factories/BurstEffectProcessor.js';
import { FireworkSystem } from '../../src/systems/FireworkSystem.js';

describe('Active Effects Timeline Custom Timing Windows', () => {
  it('should parse and attach start and end timings from effect objects in BurstParticleFactory', () => {
    const effects = [
      { type: 'crackle', start: 0.8, end: 1.8 },
      { type: 'tadpole-flurry', start: 0.5, end: 1.2 },
      { type: 'crossette', start: 1.4 },
      { type: 'erratic-dart', start: 0.9, end: 2.0 },
      { type: 'burst-smoke', start: 0.1, end: 0.6 },
      { type: 'strobe', start: 0.3, end: 1.5 },
      { type: 'ghost', start: 0.7, end: 2.2 },
      { type: 'no-trail', start: 0.6, end: 2.1 }
    ];

    const particle = BurstParticleFactory.createParticle({
      effects,
      maxLife: 3.0,
      hasTadpoleFlurry: true,
      hasErraticDart: true,
      isCrossette: true,
      hasBurstSmoke: true
    });

    expect(particle.crackle).toBe(true);
    expect(particle.crackleStart).toBe(0.8);
    expect(particle.crackleEnd).toBe(1.8);

    expect(particle.tadpoleStart).toBe(0.5);
    expect(particle.tadpoleEnd).toBe(1.2);

    expect(particle.crossetteSplitTime).toBe(1.4);

    expect(particle.erraticDartTriggerTime).toBe(0.9);
    expect(particle.erraticDartEnd).toBe(2.0);

    expect(particle.burstSmokeStart).toBe(0.1);
    expect(particle.burstSmokeEnd).toBe(0.6);

    expect(particle.strobeStart).toBe(0.3);
    expect(particle.strobeEnd).toBe(1.5);

    expect(particle.ghostStart).toBe(0.7);
    expect(particle.ghostEnd).toBe(2.2);

    expect(particle.hasNoTrail).toBe(true);
    expect(particle.noTrailStart).toBe(0.6);
    expect(particle.noTrailEnd).toBe(2.1);
  });

  it('should calculate start and end times dynamically from startRatio and endRatio percentages based on particle maxLife', () => {
    const effects = [
      { type: 'crackle', startRatio: 0.10, endRatio: 0.50 }
    ];

    // Case 1: Firework with maxLife = 3.0s (10% -> 0.3s, 50% -> 1.5s)
    const particle3s = BurstParticleFactory.createParticle({
      effects,
      maxLife: 3.0
    });

    expect(particle3s.crackleStart).toBeCloseTo(0.30, 2);
    expect(particle3s.crackleEnd).toBeCloseTo(1.50, 2);

    // Case 2: Firework with maxLife = 4.0s (10% -> 0.4s, 50% -> 2.0s)
    const particle4s = BurstParticleFactory.createParticle({
      effects,
      maxLife: 4.0
    });

    expect(particle4s.crackleStart).toBeCloseTo(0.40, 2);
    expect(particle4s.crackleEnd).toBeCloseTo(2.00, 2);
  });

  it('should evaluate isEffectActive correctly based on age within [start, end]', () => {
    const particle = BurstParticleFactory.createParticle({
      effects: [
        { type: 'strobe', start: 1.0, end: 2.0 },
        { type: 'crackle', start: 1.5, end: 2.5 }
      ],
      maxLife: 3.0
    });

    // Before start
    particle.age = 0.5;
    expect(BurstEffectProcessor.isEffectActive(particle, 'strobe')).toBe(false);
    expect(BurstEffectProcessor.isEffectActive(particle, 'crackle')).toBe(false);

    // In strobe window, before crackle window
    particle.age = 1.2;
    expect(BurstEffectProcessor.isEffectActive(particle, 'strobe')).toBe(true);
    expect(BurstEffectProcessor.isEffectActive(particle, 'crackle')).toBe(false);

    // In both windows
    particle.age = 1.8;
    expect(BurstEffectProcessor.isEffectActive(particle, 'strobe')).toBe(true);
    expect(BurstEffectProcessor.isEffectActive(particle, 'crackle')).toBe(true);

    // After strobe window, inside crackle window
    particle.age = 2.2;
    expect(BurstEffectProcessor.isEffectActive(particle, 'strobe')).toBe(false);
    expect(BurstEffectProcessor.isEffectActive(particle, 'crackle')).toBe(true);

    // After both windows
    particle.age = 2.8;
    expect(BurstEffectProcessor.isEffectActive(particle, 'strobe')).toBe(false);
    expect(BurstEffectProcessor.isEffectActive(particle, 'crackle')).toBe(false);
  });

  it('should trigger erratic dart at configured start time instead of default 70% life ratio', () => {
    const particle = BurstParticleFactory.createParticle({
      effects: [
        { type: 'erratic-dart', start: 0.4, end: 1.5 }
      ],
      maxLife: 3.0,
      hasErraticDart: true
    });

    expect(particle.erraticDartTriggered).toBe(false);
    expect(particle.erraticDartTriggerTime).toBe(0.4);

    // Age 0.2s: lifeRatio = 0.067, should NOT trigger
    particle.age = 0.2;
    BurstEffectProcessor.processErraticDart(particle, 0.016, particle.age / particle.maxLife, 1.0);
    expect(particle.erraticDartTriggered).toBe(false);

    // Age 0.45s: reaches triggerTime 0.4s, should trigger
    particle.age = 0.45;
    BurstEffectProcessor.processErraticDart(particle, 0.016, particle.age / particle.maxLife, 1.0);
    expect(particle.erraticDartTriggered).toBe(true);
  });

  it('should trigger crossette split at custom start time in FireworkSystem simulation', () => {
    const scene = new THREE.Scene();
    const system = new FireworkSystem(scene);

    system.createBurst(
      new THREE.Vector3(0, 100, 0),
      new THREE.Color(0xff0000),
      'sphere',
      {
        crossette: true,
        effects: [
          { type: 'crossette', start: 0.35, end: 1.0 }
        ]
      }
    );

    const crossetteParticles = system.burstParticles.filter((p) => p.isCrossette);
    expect(crossetteParticles.length).toBeGreaterThan(0);

    const p = crossetteParticles[0];
    expect(p.crossetteSplitTime).toBe(0.35);
    expect(p.crossetteSplitDone).toBe(false);

    // Step system before 0.35s
    system.update(0.20);
    expect(p.crossetteSplitDone).toBe(false);

    // Step system past 0.35s
    system.update(0.20);
    expect(p.crossetteSplitDone).toBe(true);

    system.clear();
  });

  it('should evaluate isEffectActive for no-trail and suppress trail emission in FireworkSystem during timing window', () => {
    const particle = BurstParticleFactory.createParticle({
      effects: [
        { type: 'no-trail', start: 0.5, end: 1.5 }
      ],
      maxLife: 2.0
    });

    expect(particle.hasNoTrail).toBe(true);
    expect(particle.noTrailStart).toBe(0.5);
    expect(particle.noTrailEnd).toBe(1.5);

    // Before start: not active
    particle.age = 0.2;
    expect(BurstEffectProcessor.isEffectActive(particle, 'no-trail')).toBe(false);

    // In window: active
    particle.age = 0.8;
    expect(BurstEffectProcessor.isEffectActive(particle, 'no-trail')).toBe(true);

    // After window: not active
    particle.age = 1.8;
    expect(BurstEffectProcessor.isEffectActive(particle, 'no-trail')).toBe(false);

    // Test in FireworkSystem with Chrysanthemum preset and active effect no-trail
    const scene = new THREE.Scene();
    const system = new FireworkSystem(scene);

    let trailSpawnCount = 0;
    system.trailSystem = {
      spawnTrail: () => {
        trailSpawnCount++;
      },
      spawnMicroCrackle: () => {}
    };

    system.createBurst(
      new THREE.Vector3(0, 100, 0),
      new THREE.Color(0xffaa00),
      'sphere',
      {
        dynamicsType: 'crysanthemum-trail',
        effects: [
          { type: 'no-trail', start: 0.3, end: 0.9 }
        ]
      }
    );

    expect(system.burstParticles.length).toBeGreaterThan(0);
    const burstP = system.burstParticles[0];
    expect(burstP.hasNoTrail).toBe(true);
    expect(burstP.noTrailStart).toBe(0.3);
    expect(burstP.noTrailEnd).toBe(0.9);

    // Step to age 0.1s (before 0.3s): trails can spawn
    system.update(0.1);
    const countBeforeWindow = trailSpawnCount;

    // Step inside active window [0.3s - 0.9s]: no trails can spawn
    system.update(0.4); // now age ~0.5s
    const countInWindow = trailSpawnCount;
    expect(countInWindow).toBe(countBeforeWindow); // No new trails spawned!

    system.clear();
  });

  it('should only apply strobe within the configured timing window and not before or after', () => {
    const particle = BurstParticleFactory.createParticle({
      effects: [
        { type: 'strobe', start: 0.5, end: 1.2 }
      ],
      maxLife: 2.0,
      color: new THREE.Color(1, 0, 0),
      preset: { strobe: true } // Even with legacy preset flag, timing window must take precedence
    });

    // Before window (age = 0.2s): should not be strobe active
    particle.age = 0.2;
    expect(BurstEffectProcessor.isEffectActive(particle, 'strobe')).toBe(false);

    const colorBefore = BurstEffectProcessor.resolveParticleColor(particle, 0.15, {
      strobeFreqMultiplier: 1.0,
      profile: { thermalCooling: false }
    });
    // When not strobing, it retains normal base color
    expect(colorBefore.r).toBeCloseTo(1.0);

    // Inside window (age = 0.8s): should be strobe active
    particle.age = 0.8;
    expect(BurstEffectProcessor.isEffectActive(particle, 'strobe')).toBe(true);

    // After window (age = 1.6s): should not be strobe active
    particle.age = 1.6;
    expect(BurstEffectProcessor.isEffectActive(particle, 'strobe')).toBe(false);
  });

  it('should darken particles and eliminate white core during dark_phase window, and restore baseColor upon completion', () => {
    const scene = new THREE.Scene();
    const system = new FireworkSystem(scene);

    const baseColor = new THREE.Color(0.2, 0.7, 1.0);
    system.createBurst(
      new THREE.Vector3(0, 100, 0),
      baseColor,
      'sphere',
      {
        effects: [
          { type: 'dark_phase', start: 0.4, end: 1.0 }
        ]
      }
    );

    const particles = system.burstParticles;
    expect(particles.length).toBeGreaterThan(0);
    const p = particles[0];

    expect(p.darkPhaseStart).toBe(0.4);
    expect(p.darkPhaseEnd).toBe(1.0);

    // 1. Before window (age = 0.2s): normal bright appearance
    system.update(0.20);
    expect(BurstEffectProcessor.isEffectActive(p, 'dark_phase')).toBe(false);
    expect(p.renderSize).toBeGreaterThan(0);
    expect(p.renderOpacity).toBeGreaterThan(0);
    expect(p.color.r).toBeGreaterThan(0.01);

    // 2. Inside window (step past 0.4s to age = 0.6s): particles must be completely dark
    system.update(0.40);
    expect(BurstEffectProcessor.isEffectActive(p, 'dark_phase')).toBe(true);
    expect(p.renderSize).toBe(0);
    expect(p.renderOpacity).toBe(0);
    expect(p.color.r).toBe(0);
    expect(p.color.g).toBe(0);
    expect(p.color.b).toBe(0);

    // 3. After window (step past 1.0s to age = 1.2s): particles light back up to original base color
    system.update(0.60);
    expect(BurstEffectProcessor.isEffectActive(p, 'dark_phase')).toBe(false);
    expect(p.renderSize).toBeGreaterThan(0);
    expect(p.renderOpacity).toBeGreaterThan(0);
    expect(p.color.g).toBeGreaterThan(0.01); // baseColor green restored

    system.clear();
  });

  it('should synchronously flash all burst particles in unison without random phase offset during sync_strobe window', () => {
    const scene = new THREE.Scene();
    const system = new FireworkSystem(scene);

    system.createBurst(
      new THREE.Vector3(0, 100, 0),
      new THREE.Color(1.0, 0.8, 0.1),
      'sphere',
      {
        effects: [
          { type: 'sync_strobe', start: 0.3, end: 1.5 }
        ]
      }
    );

    const particles = system.burstParticles;
    expect(particles.length).toBeGreaterThan(10);

    // Advance to inside sync_strobe window (age = 0.5s)
    system.update(0.50);

    // Verify all particles share the exact same active status
    particles.forEach((p) => {
      expect(BurstEffectProcessor.isEffectActive(p, 'sync_strobe')).toBe(true);
    });

    // Check that across multiple animation frames, all particles are either 100% ON together or 100% OFF together
    let sawAllOn = false;
    let sawAllOff = false;

    for (let frame = 0; frame < 20; frame++) {
      system.update(0.02); // 20ms steps
      const p0State = particles[0].renderSize > 0;
      // All other particles must match p0State exactly (coherent sync)
      for (let i = 1; i < particles.length; i++) {
        const piState = particles[i].renderSize > 0;
        expect(piState).toBe(p0State);
      }
      if (p0State) sawAllOn = true;
      if (!p0State) sawAllOff = true;
    }

    expect(sawAllOn).toBe(true);
    expect(sawAllOff).toBe(true);

    system.clear();
  });

  it('should allow dark_phase to take precedence over sync_strobe and keep particles dark', () => {
    const particle = BurstParticleFactory.createParticle({
      effects: [
        { type: 'sync_strobe', start: 0.2, end: 2.0 },
        { type: 'dark_phase', start: 0.5, end: 1.0 }
      ],
      maxLife: 2.5,
      color: new THREE.Color(1, 0, 0)
    });

    // At age 0.7s: both sync_strobe and dark_phase are active
    particle.age = 0.7;
    expect(BurstEffectProcessor.isEffectActive(particle, 'sync_strobe')).toBe(true);
    expect(BurstEffectProcessor.isEffectActive(particle, 'dark_phase')).toBe(true);

    const resolvedColor = BurstEffectProcessor.resolveParticleColor(particle, 0.7 / 2.5, {
      strobeFreqMultiplier: 1.0,
      profile: { thermalCooling: false }
    });

    // Dark phase must strictly zero out the color even when sync_strobe is blinking
    expect(resolvedColor.r).toBe(0);
    expect(resolvedColor.g).toBe(0);
    expect(resolvedColor.b).toBe(0);
  });

  it('should gate flow fish-swimming velocity strictly to its configured timing window while keeping legacy untimed flow active from t=0', () => {
    const timedState = BurstEffectProcessor.initialize('standard', 10, {
      effects: [
        { type: 'flow', startRatio: 0.4, endRatio: 0.8, start: 0.8, end: 1.6 }
      ]
    });
    timedState.spin[0] = 2.0;
    timedState.phase[0] = 0.5;

    // 1. Before window (age = 0.2s, maxLife = 2.0s => ratio 0.1 < 0.4): no flow spin, no flow gravity override
    const vBefore = new THREE.Vector3(20, 0, 0);
    const resBefore = BurstEffectProcessor.updateVelocity(vBefore, 0, 0.05, 0.2, 2.0, timedState);
    expect(vBefore.z).toBe(0);
    expect(resBefore.gravityScale).toBeGreaterThan(0.12);

    // 2. Inside window (age = 1.0s => ratio 0.5 in [0.4, 0.8]): flow spin rotates velocity and lowers gravity
    const vInside = new THREE.Vector3(20, 0, 0);
    const resInside = BurstEffectProcessor.updateVelocity(vInside, 0, 0.05, 1.0, 2.0, timedState);
    expect(Math.abs(vInside.z)).toBeGreaterThan(0.1);
    expect(resInside.gravityScale).toBeLessThanOrEqual(0.12);
    expect(resInside.spawnTrail).toBe(true);

    // 3. After window (age = 1.8s => ratio 0.9 > 0.8): flow stops rotating velocity
    const vAfter = new THREE.Vector3(20, 0, 0);
    const resAfter = BurstEffectProcessor.updateVelocity(vAfter, 0, 0.05, 1.8, 2.0, timedState);
    expect(vAfter.z).toBe(0);
    expect(resAfter.gravityScale).toBeGreaterThan(0.12);

    // 4. Legacy untimed flow (dynamicsType='flow', effects=[]): active immediately from t=0
    const legacyState = BurstEffectProcessor.initialize('flow', 10, {
      flow: true,
      effects: []
    });
    legacyState.spin[0] = 2.0;
    const vLegacy = new THREE.Vector3(20, 0, 0);
    const resLegacy = BurstEffectProcessor.updateVelocity(vLegacy, 0, 0.05, 0.05, 2.0, legacyState);
    expect(Math.abs(vLegacy.z)).toBeGreaterThan(0.1);
    expect(resLegacy.gravityScale).toBeLessThanOrEqual(0.12);
  });

  it('should gate strobe and crackle velocity modifiers strictly to their timing windows', () => {
    const strobeState = BurstEffectProcessor.initialize('standard', 5, {
      effects: [
        { type: 'strobe', startRatio: 0.5, endRatio: 0.9 }
      ]
    });

    const vStrobeBefore = new THREE.Vector3(10, 0, 0);
    const resStrobeBefore = BurstEffectProcessor.updateVelocity(vStrobeBefore, 0, 0.05, 0.2, 2.0, strobeState);
    expect(resStrobeBefore.gravityScale).toBeCloseTo(0.3, 2);

    const vStrobeInside = new THREE.Vector3(10, 0, 0);
    const resStrobeInside = BurstEffectProcessor.updateVelocity(vStrobeInside, 0, 0.05, 1.2, 2.0, strobeState);
    expect(resStrobeInside.gravityScale).toBeCloseTo(0.2, 2);

    const crackleState = BurstEffectProcessor.initialize('standard', 5, {
      effects: [
        { type: 'crackle', startRatio: 0.6, endRatio: 1.0 }
      ]
    });

    const vCrackleBefore = new THREE.Vector3(10, 0, 0);
    const resCrackleBefore = BurstEffectProcessor.updateVelocity(vCrackleBefore, 0, 0.05, 0.2, 2.0, crackleState);
    expect(resCrackleBefore.gravityScale).toBeCloseTo(0.3, 2);

    const vCrackleInside = new THREE.Vector3(10, 0, 0);
    const resCrackleInside = BurstEffectProcessor.updateVelocity(vCrackleInside, 0, 0.05, 1.5, 2.0, crackleState);
    expect(resCrackleInside.gravityScale).toBeCloseTo(0.18, 2);
  });

  it('should enforce timing windows for ghost-flare, breathing-pulse, and diamond-scintillation', () => {
    const particle = BurstParticleFactory.createParticle({
      effects: [
        { type: 'ghost-flare', start: 0.8, end: 1.8 }
      ],
      maxLife: 2.0,
      color: new THREE.Color(1, 0.5, 0.2)
    });

    expect(particle.effectWindows['ghost-flare']).toBeDefined();
    particle.age = 0.2;
    expect(BurstEffectProcessor.isEffectActive(particle, 'ghost-flare')).toBe(false);

    particle.age = 1.0; // Early inside [0.8, 1.8] -> dark phase of ghost-flare
    expect(BurstEffectProcessor.isEffectActive(particle, 'ghost-flare')).toBe(true);
    const darkCol = BurstEffectProcessor.resolveParticleColor(particle, 0.5, {
      hasGhostFlare: true,
      profile: { thermalCooling: false }
    });
    expect(darkCol.r).toBeLessThan(0.1);

    particle.age = 1.5; // Late inside [0.8, 1.8] -> bright reignite surge
    const flareCol = BurstEffectProcessor.resolveParticleColor(particle, 0.75, {
      hasGhostFlare: true,
      profile: { thermalCooling: false }
    });
    expect(flareCol.r).toBeGreaterThan(1.0);

    // Breathing pulse with both preset boolean and timed effect object must honor the window
    const breathParticle = BurstParticleFactory.createParticle({
      effects: [
        { type: 'breathing-pulse', start: 0.6, end: 1.4 }
      ],
      preset: { breathingPulse: true },
      maxLife: 2.0,
      color: new THREE.Color(0.5, 0.5, 0.5)
    });
    expect(breathParticle.effectWindows['breathing-pulse']).toBeDefined();
    breathParticle.age = 0.1;
    expect(BurstEffectProcessor.isEffectActive(breathParticle, 'breathing-pulse')).toBe(false);
    breathParticle.age = 1.0;
    expect(BurstEffectProcessor.isEffectActive(breathParticle, 'breathing-pulse')).toBe(true);
  });

  it('should preserve timed flow in spawnSecondBurst and prevent parent flow leakage in triggerMultiNestedBurst', () => {
    const scene = new THREE.Scene();
    const system = new FireworkSystem(scene);

    // 1. Second Burst preserves timed flow window on child particles
    const childParticles = [];
    system.spawnSecondBurst(
      {
        position: new THREE.Vector3(0, 80, 0),
        velocity: new THREE.Vector3(0, 0, 0),
        heightProfile: null,
        shellId: 'sb-timed-flow',
        secondBurstConfig: {
          shapeType: 'sphere',
          dynamicsType: 'standard',
          scale: 0.4,
          color: '#00e5ff',
          effects: [
            { type: 'flow', startRatio: 0.5, endRatio: 0.9 }
          ]
        }
      },
      childParticles
    );
    expect(childParticles.length).toBeGreaterThan(0);
    expect(childParticles[0].effectState.flow).toBe(true);
    expect(childParticles[0].effectState.effectTimings.flow.length).toBe(1);
    expect(childParticles[0].effectState.effectTimings.flow[0].startRatio).toBe(0.5);

    // 2. Multi-Nested stage without flow does NOT inherit parent flow flag
    const parentPreset = {
      multiNested: true,
      flow: true,
      ghost: true,
      effects: [{ type: 'flow', startRatio: 0.2, endRatio: 0.8 }],
      stages: [
        {
          shapeType: 'ring',
          dynamicsType: 'standard',
          color: '#ffd700',
          delay: 0.0,
          scale: 0.8,
          effects: []
        }
      ]
    };

    system.triggerMultiNestedBurst(
      new THREE.Vector3(0, 100, 0),
      new THREE.Color('#ff0000'),
      'sphere',
      parentPreset,
      0
    );
    expect(system.burstParticles.length).toBeGreaterThan(0);
    expect(system.burstParticles[0].effectState.flow).toBe(false);
    expect(system.burstParticles[0].effectState.ghost).toBe(false);

    system.clear();
  });
});
