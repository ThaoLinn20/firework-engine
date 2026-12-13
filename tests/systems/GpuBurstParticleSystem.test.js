import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as THREE from 'three';
import { GpuBurstParticleSystem } from '../../src/render/GpuBurstParticleSystem.js';
import { FireworkSystem } from '../../src/systems/FireworkSystem.js';

describe('GPU-Driven Burst Particle System (Ring-Buffer VBO)', () => {
  let scene;
  let gpuSystem;

  beforeEach(() => {
    scene = new THREE.Scene();
    gpuSystem = new GpuBurstParticleSystem(scene, { capacity: 1024 });
  });

  afterEach(() => {
    gpuSystem.dispose();
  });

  it('should allocate ring-buffer VBO attributes, wrap cursor cleanly, and advance uTime', () => {
    expect(gpuSystem.geometry.getAttribute('position')).toBeDefined();
    expect(gpuSystem.geometry.getAttribute('aVelocity')).toBeDefined();
    expect(gpuSystem.geometry.getAttribute('color')).toBeDefined();
    expect(gpuSystem.geometry.getAttribute('aLifeParams')).toBeDefined();
    expect(gpuSystem.geometry.getAttribute('aVisualParams')).toBeDefined();
    expect(gpuSystem.geometry.getAttribute('aEffectParams')).toBeDefined();
    expect(gpuSystem.material.blending).toBe(THREE.AdditiveBlending);

    for (let i = 0; i < 1100; i++) {
      gpuSystem.spawnParticle({
        x: i,
        y: 100,
        z: 0,
        vx: 10,
        vy: 5,
        vz: -2,
        r: 1,
        g: 0.5,
        b: 0.2,
        maxLife: 2.0,
        dragCoefficient: 1.4,
        gravityScale: 0.3,
        size: 16,
        opacity: 1.0,
        fadeExponent: 1.2,
        phaseDelay: 0.0
      });
    }

    expect(gpuSystem.totalSpawned).toBe(1100);
    expect(gpuSystem.cursor).toBe(1100 % 1024);

    gpuSystem.update(0.25);
    expect(gpuSystem.uniforms.uTime.value).toBeCloseTo(0.25, 5);
    expect(gpuSystem.geometry.drawRange.count).toBe(1024);

    gpuSystem.clear();
    expect(gpuSystem.totalSpawned).toBe(0);
    expect(gpuSystem.geometry.drawRange.count).toBe(0);
  });

  it('should offload non-branching standard bursts to GPU when enabled while keeping branching effects on CPU', () => {
    const fireworkSystem = new FireworkSystem(scene);
    // In Vitest environment, GPU burst simulation defaults to false for CPU test determinism
    expect(fireworkSystem.isGpuBurstSimulationEnabled()).toBe(false);

    fireworkSystem.setGpuBurstSimulation(true);
    expect(fireworkSystem.isGpuBurstSimulationEnabled()).toBe(true);

    // 1. Standard Peony/Sphere burst without branching effects -> offloaded to GPU ring-buffer
    fireworkSystem.createBurst(
      new THREE.Vector3(0, 100, 0),
      new THREE.Color('#ff2b2b'),
      'sphere',
      {
        dynamicsType: 'standard',
        effects: []
      }
    );
    expect(fireworkSystem.burstParticles.length).toBe(0);
    expect(fireworkSystem.gpuBurstSystem.totalSpawned).toBeGreaterThan(0);

    const spawnedAfterStandard = fireworkSystem.gpuBurstSystem.totalSpawned;

    // 2. Branching Crossette burst -> stays on CPU orchestration
    fireworkSystem.createBurst(
      new THREE.Vector3(20, 100, 0),
      new THREE.Color('#00bfff'),
      'sphere',
      {
        dynamicsType: 'standard',
        crossette: true,
        effects: ['crossette']
      }
    );
    expect(fireworkSystem.burstParticles.length).toBeGreaterThan(0);
    expect(fireworkSystem.gpuBurstSystem.totalSpawned).toBe(spawnedAfterStandard);

    // 3. Timed Active Effects burst -> stays on CPU orchestration for exact window timing
    const cpuCountBeforeTimed = fireworkSystem.burstParticles.length;
    fireworkSystem.createBurst(
      new THREE.Vector3(-20, 100, 0),
      new THREE.Color('#ffd700'),
      'ring',
      {
        dynamicsType: 'standard',
        effects: [{ type: 'strobe', startRatio: 0.4, endRatio: 0.9 }]
      }
    );
    expect(fireworkSystem.burstParticles.length).toBeGreaterThan(cpuCountBeforeTimed);

    // 4. Edge softness propagates to GPU burst system
    fireworkSystem.setParticleEdgeSoftness(0.82);
    expect(fireworkSystem.gpuBurstSystem.uniforms.uEdgeSoftness.value).toBe(0.82);

    fireworkSystem.destroy();
  });
});
