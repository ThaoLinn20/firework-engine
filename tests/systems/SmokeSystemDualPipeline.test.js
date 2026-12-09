import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as THREE from 'three';
import { SmokeSystem } from '../../src/systems/SmokeSystem.js';
import { FIREWORK_CONFIG } from '../../src/config/fireworks.js';

describe('GPU-Driven Dual Pipeline Smoke Simulation', () => {
  let mockScene;
  let mockSceneManager;
  let smokeSystem;

  beforeEach(() => {
    mockScene = new THREE.Scene();
    mockSceneManager = {
      instance: mockScene
    };
    smokeSystem = new SmokeSystem(mockSceneManager, { useGpuSimulation: true });
  });

  afterEach(() => {
    if (smokeSystem) {
      smokeSystem.destroy();
    }
    vi.restoreAllMocks();
  });

  it('should initialize with GPU simulation enabled when specified in options', () => {
    expect(smokeSystem.isGpuSimulationEnabled()).toBe(true);
    expect(smokeSystem.smokeUniforms.uGpuSim.value).toBe(1.0);
    expect(smokeSystem.gpuParticleCount).toBe(0);
    expect(smokeSystem.gpuCursor).toBe(0);
    expect(smokeSystem.maxGpuSmokeParticles).toBeGreaterThanOrEqual(30000);
  });

  it('should write smoke puff kinematics directly to GPU ring-buffer on spawnPuff', () => {
    const origin = new THREE.Vector3(25, 140, -10);
    const velocity = new THREE.Vector3(1.2, 3.5, -0.8);
    const color = new THREE.Color(0x336699);

    smokeSystem.spawnPuff(origin, velocity, {
      category: 'aerial',
      life: 6.5,
      scale: 3.8,
      growth: 2.4,
      drag: 1.2,
      buoyancy: 0.22,
      driftDelay: 0.25,
      opacity: 0.35,
      color: color,
      seed: 0.42
    });

    expect(smokeSystem.gpuParticleCount).toBe(1);
    expect(smokeSystem.gpuCursor).toBe(1);
    expect(smokeSystem.puffs.length).toBe(0); // Zero CPU array allocations

    // Verify GPU positions buffer
    expect(smokeSystem.positionsArray[0]).toBe(25);
    expect(smokeSystem.positionsArray[1]).toBe(140);
    expect(smokeSystem.positionsArray[2]).toBe(-10);

    // Verify GPU velocities buffer
    expect(smokeSystem.velocitiesArray[0]).toBeCloseTo(1.2, 5);
    expect(smokeSystem.velocitiesArray[1]).toBeCloseTo(3.5, 5);
    expect(smokeSystem.velocitiesArray[2]).toBeCloseTo(-0.8, 5);

    // Verify GPU life data buffer: [birthTime, life, driftDelay, seed]
    expect(smokeSystem.lifeDataArray[0]).toBe(0);
    expect(smokeSystem.lifeDataArray[1]).toBeCloseTo(6.5, 5);
    expect(smokeSystem.lifeDataArray[2]).toBeCloseTo(0.25, 5);
    expect(smokeSystem.lifeDataArray[3]).toBeCloseTo(0.42, 5);

    // Verify GPU smoke params buffer: [baseScale, growth, drag, buoyancy]
    expect(smokeSystem.smokeParamsArray[0]).toBeCloseTo(3.8, 5);
    expect(smokeSystem.smokeParamsArray[1]).toBeCloseTo(2.4, 5);
    expect(smokeSystem.smokeParamsArray[2]).toBeCloseTo(1.2, 5);
    expect(smokeSystem.smokeParamsArray[3]).toBeCloseTo(0.22, 5);
  });

  it('should advance simulation time and flush dirty buffer update ranges on update', () => {
    smokeSystem.spawnPuff(
      new THREE.Vector3(0, 80, 0),
      new THREE.Vector3(0, 1, 0)
    );

    expect(smokeSystem.gpuDirtyMin).toBe(0);
    expect(smokeSystem.gpuDirtyMax).toBe(0);

    smokeSystem.update(0.016);

    expect(smokeSystem.currentTime).toBeCloseTo(0.016, 4);
    expect(smokeSystem.smokeUniforms.uTime.value).toBeCloseTo(0.016, 4);
    expect(smokeSystem.gpuDirtyMin).toBe(-1);
    expect(smokeSystem.gpuDirtyMax).toBe(-1);
    expect(smokeSystem.smokeGeometry.drawRange.count).toBe(1);
  });

  it('should wrap cursor cyclically without memory overflow when reusing expired or imperceptible slots', () => {
    const origMax = smokeSystem.maxGpuSmokeParticles;
    smokeSystem.maxGpuSmokeParticles = 8; // Small test capacity

    for (let i = 0; i < 8; i++) {
      smokeSystem.spawnPuff(
        new THREE.Vector3(i, i * 2, 0),
        new THREE.Vector3(0, 1, 0),
        { life: 10.0 }
      );
    }

    // Attempting to spawn while all 8 slots are clearly visible (t = 0) must NOT pop old smoke
    smokeSystem.spawnPuff(
      new THREE.Vector3(999, 999, 999),
      new THREE.Vector3(0, 1, 0),
      { life: 10.0 }
    );
    expect(smokeSystem.positionsArray[0]).toBe(0);

    // Advance time to 9.0s (progress = 0.90 >= reclaimProgress 0.88 -> imperceptible fade)
    smokeSystem.update(9.0);
    smokeSystem.gpuDirtyWrapped = false;

    for (let i = 0; i < 4; i++) {
      smokeSystem.spawnPuff(
        new THREE.Vector3(100 + i, i * 2, 0),
        new THREE.Vector3(0, 1, 0),
        { life: 10.0 }
      );
    }

    expect(smokeSystem.gpuParticleCount).toBe(8);
    expect(smokeSystem.gpuCursor).toBe(4);
    expect(smokeSystem.positionsArray[0]).toBe(100);

    smokeSystem.update(0.016);

    expect(smokeSystem.gpuDirtyMin).toBe(-1);
    expect(smokeSystem.gpuDirtyWrapped).toBe(false);
    expect(smokeSystem.smokeGeometry.drawRange.count).toBe(8);

    smokeSystem.maxGpuSmokeParticles = origMax;
  });

  it('should cleanly reset GPU ring buffer and invalidate life data on clear', () => {
    smokeSystem.spawnPuff(
      new THREE.Vector3(10, 50, 20),
      new THREE.Vector3(0, 2, 0)
    );
    expect(smokeSystem.gpuParticleCount).toBe(1);

    smokeSystem.clear();

    expect(smokeSystem.gpuParticleCount).toBe(0);
    expect(smokeSystem.gpuCursor).toBe(0);
    expect(smokeSystem.lifeDataArray[0]).toBe(-999999.0);
    expect(smokeSystem.smokeGeometry.drawRange.count).toBe(0);
  });

  it('should support switching between GPU simulation and CPU fallback mode', () => {
    expect(smokeSystem.isGpuSimulationEnabled()).toBe(true);

    smokeSystem.setGpuSimulation(false);
    expect(smokeSystem.isGpuSimulationEnabled()).toBe(false);
    expect(smokeSystem.smokeUniforms.uGpuSim.value).toBe(0.0);

    // In CPU mode, puffs are pushed to this.puffs array
    smokeSystem.spawnPuff(
      new THREE.Vector3(0, 100, 0),
      new THREE.Vector3(0, 1, 0),
      { category: 'aerial' }
    );
    expect(smokeSystem.puffs.length).toBe(1);

    smokeSystem.setGpuSimulation(true);
    expect(smokeSystem.isGpuSimulationEnabled()).toBe(true);
    expect(smokeSystem.smokeUniforms.uGpuSim.value).toBe(1.0);
    expect(smokeSystem.puffs.length).toBe(0);
  });

  it('should protect living high-priority launch/burst smoke from being overwritten by low-priority aerial smoke', () => {
    const origMax = smokeSystem.maxGpuSmokeParticles;
    smokeSystem.maxGpuSmokeParticles = 4;
    smokeSystem.clear();

    // Spawn 4 high-priority launch/burst puffs
    for (let i = 0; i < 4; i++) {
      smokeSystem.spawnPuff(
        new THREE.Vector3(i * 10, 100, 0),
        new THREE.Vector3(0, 1, 0),
        { category: 'launch', life: 10.0 }
      );
    }
    expect(smokeSystem.gpuParticleCount).toBe(4);
    expect(smokeSystem.priorityArray[0]).toBe(2);

    // Try to spawn 4 low-priority aerial puffs while high-priority are alive
    for (let i = 0; i < 4; i++) {
      smokeSystem.spawnPuff(
        new THREE.Vector3(999, 999, 999),
        new THREE.Vector3(0, 1, 0),
        { category: 'aerial', life: 5.0 }
      );
    }

    // High priority launch smoke must NOT be overwritten: position at index 0 should remain 0, 100, 0
    expect(smokeSystem.positionsArray[0]).toBe(0);
    expect(smokeSystem.positionsArray[1]).toBe(100);
    expect(smokeSystem.positionsArray[2]).toBe(0);
    expect(smokeSystem.priorityArray[0]).toBe(2);

    smokeSystem.maxGpuSmokeParticles = origMax;
  });

  it('should enforce qualityCapacities on GPU active capacity and auto-reclaim drawRange after expiry', () => {
    smokeSystem.setQuality('low');
    expect(smokeSystem.getActiveGpuCapacity()).toBe(600);

    smokeSystem.setQuality('medium');
    expect(smokeSystem.getActiveGpuCapacity()).toBe(1800);

    smokeSystem.setQuality('high');
    expect(smokeSystem.getActiveGpuCapacity()).toBe(15000);

    smokeSystem.setUnlimited(true);
    expect(smokeSystem.getActiveGpuCapacity()).toBe(25000);
    smokeSystem.setUnlimited(false);

    smokeSystem.setQuality('low');
    smokeSystem.clear();
    smokeSystem.spawnPuff(
      new THREE.Vector3(0, 50, 0),
      new THREE.Vector3(0, 1, 0),
      { category: 'launch', life: 2.0 }
    );
    expect(smokeSystem.isLaunchArray[0]).toBe(1.0);
    smokeSystem.update(0.5);
    expect(smokeSystem.smokeGeometry.drawRange.count).toBe(1);

    // Advance past expiry (0.5 + 2.0 = 2.5 > 2.0)
    smokeSystem.update(2.0);
    expect(smokeSystem.gpuParticleCount).toBe(0);
    expect(smokeSystem.gpuCursor).toBe(0);
    expect(smokeSystem.smokeGeometry.drawRange.count).toBe(0);
    expect(smokeSystem.activeLaunchCount).toBe(0);
    expect(smokeSystem.activeAerialCount).toBe(0);
  });

  it('should enforce Zero-Popping and advance gpuCursor past occupied windows without deadlock', () => {
    const origMax = smokeSystem.maxGpuSmokeParticles;
    smokeSystem.maxGpuSmokeParticles = 40;
    smokeSystem.clear();

    // Fill slots 0..23 with alive visible launch puffs; slot 3 has shorter life (2.0s)
    for (let i = 0; i < 24; i++) {
      smokeSystem.spawnPuff(
        new THREE.Vector3(i, 10, 0),
        new THREE.Vector3(0, 1, 0),
        {
          category: 'launch',
          life: i === 3 ? 2.0 : 20.0
        }
      );
    }

    // Reset cursor to 0 to simulate wrapping into a 24-slot block of visible smoke
    smokeSystem.gpuCursor = 0;

    // 1. At t = 0, all 24 probed slots are visible -> new puff is skipped (zero-popping) and cursor advances to 24
    smokeSystem.spawnPuff(
      new THREE.Vector3(500, 500, 500),
      new THREE.Vector3(0, 1, 0),
      { category: 'launch', life: 5.0 }
    );
    expect(smokeSystem.positionsArray[3 * 3]).toBe(3); // Slot 3 NOT popped while clearly visible
    expect(smokeSystem.gpuCursor).toBe(24);

    // Next puff immediately claims free slot 24
    smokeSystem.spawnPuff(
      new THREE.Vector3(600, 600, 600),
      new THREE.Vector3(0, 1, 0),
      { category: 'aerial', life: 5.0 }
    );
    expect(smokeSystem.positionsArray[24 * 3]).toBe(600);
    expect(smokeSystem.isLaunchArray[24]).toBe(0.0);

    // 2. Advance time to 1.8s: slot 3 progress = 1.8/2.0 = 0.90 >= 0.88 (imperceptible) -> safely reclaimed!
    smokeSystem.update(1.8);
    smokeSystem.gpuCursor = 0;
    smokeSystem.spawnPuff(
      new THREE.Vector3(777, 888, 999),
      new THREE.Vector3(0, 2, 0),
      { category: 'launch', life: 15.0 }
    );
    expect(smokeSystem.positionsArray[3 * 3]).toBe(777);
    expect(smokeSystem.positionsArray[3 * 3 + 1]).toBe(888);

    smokeSystem.maxGpuSmokeParticles = origMax;
  });

  it('should track O(1) occupancy pressure and progressively shed burst LOD under load', () => {
    smokeSystem.setQuality('low'); // activeCap = 600
    smokeSystem.clear();

    expect(smokeSystem.getOccupancyPressure()).toBe(0);

    // Low pressure LOD: all phases enabled, no compensation boost
    const lowLod = smokeSystem.computeSpawnLod(0.10);
    expect(lowLod.allowStreaks).toBe(true);
    expect(lowLod.allowTufts).toBe(true);
    expect(lowLod.allowLobes).toBe(true);
    expect(lowLod.allowCore).toBe(true);
    expect(lowLod.scaleBoost).toBe(1.0);

    // Medium-high pressure LOD: streaks & tufts shed, lobes kept, volume compensated
    const midLod = smokeSystem.computeSpawnLod(0.72);
    expect(midLod.allowStreaks).toBe(false);
    expect(midLod.allowTufts).toBe(false);
    expect(midLod.allowLobes).toBe(true);
    expect(midLod.allowCore).toBe(true);
    expect(midLod.scaleBoost).toBeGreaterThan(1.0);
    expect(midLod.opacityScale).toBeLessThan(1.0);

    // High pressure LOD: only Core kept
    const highLod = smokeSystem.computeSpawnLod(0.88);
    expect(highLod.allowStreaks).toBe(false);
    expect(highLod.allowTufts).toBe(false);
    expect(highLod.allowLobes).toBe(false);
    expect(highLod.allowCore).toBe(true);

    // Measure actual burst emission count at 0% pressure vs ~85% pressure
    smokeSystem.onBurst({
      position: { x: 0, y: 150, z: 0 },
      intensity: 0.8,
      hasBurstSmoke: true
    });
    const lightLoadPuffs = smokeSystem.liveGpuCount;
    expect(lightLoadPuffs).toBeGreaterThanOrEqual(4);

    // Fill aerial partition to ~85% occupancy (383 / 450)
    smokeSystem.clear();
    for (let i = 0; i < 383; i++) {
      smokeSystem.spawnPuff(
        new THREE.Vector3(i, 100, 0),
        new THREE.Vector3(0, 1, 0),
        { category: 'aerial', life: 10.0 }
      );
    }
    expect(smokeSystem.getOccupancyPressure('aerial')).toBeCloseTo(383 / 450, 2);

    const beforeHighPressureBurst = smokeSystem.liveGpuCount;
    smokeSystem.onBurst({
      position: { x: 0, y: 150, z: 0 },
      intensity: 0.8,
      hasBurstSmoke: true
    });
    const highLoadBurstPuffs = smokeSystem.liveGpuCount - beforeHighPressureBurst;
    expect(highLoadBurstPuffs).toBeGreaterThanOrEqual(1);
    expect(highLoadBurstPuffs).toBeLessThan(lightLoadPuffs);

    // Advance past reclaim time (10s * 0.88 = 8.8s) -> O(1) bucket sweep brings liveGpuCount down
    smokeSystem.update(9.5);
    expect(smokeSystem.getOccupancyPressure()).toBeLessThan(0.1);
  });

  it('should reserve GPU launch quota so 100% aerial saturation never starves launch smoke', () => {
    smokeSystem.setQuality('low'); // launch: 150, aerial: 450, total: 600
    smokeSystem.clear();

    // Flood aerial smoke beyond total capacity
    for (let i = 0; i < 700; i++) {
      smokeSystem.spawnPuff(
        new THREE.Vector3(i, 150, 0),
        new THREE.Vector3(0, 1, 0),
        { category: 'aerial', life: 20.0 }
      );
    }

    // Aerial is capped at its 450 partition, preserving 150 slots for launch smoke
    expect(smokeSystem.liveAerialGpuCount).toBe(450);
    expect(smokeSystem.getOccupancyPressure('aerial')).toBe(1.0);
    expect(smokeSystem.getOccupancyPressure('launch')).toBe(0);

    // Launch smoke still spawns cleanly into reserved capacity
    smokeSystem.onLaunch({
      position: { x: 0, y: 0, z: 0 },
      direction: { x: 0, y: 1, z: 0 }
    });
    expect(smokeSystem.liveLaunchGpuCount).toBeGreaterThan(0);
  });

  it('should apply nucleusBoost to growth in GPU spawnPuff for CPU/GPU parity', () => {
    smokeSystem.clear();

    smokeSystem.spawnPuff(
      new THREE.Vector3(0, 100, 0),
      new THREE.Vector3(0, 1, 0),
      {
        category: 'aerial',
        isNucleus: false,
        growth: 2.0,
        nucleusBoost: 2.5,
        life: 5.0
      }
    );
    smokeSystem.spawnPuff(
      new THREE.Vector3(10, 100, 0),
      new THREE.Vector3(0, 1, 0),
      {
        category: 'aerial',
        isNucleus: true,
        growth: 2.0,
        nucleusBoost: 2.5,
        life: 5.0
      }
    );

    // Non-nucleus stores raw growth; nucleus scales growth by nucleusBoost
    expect(smokeSystem.smokeParamsArray[0 * 4 + 1]).toBeCloseTo(2.0, 4);
    expect(smokeSystem.smokeParamsArray[1 * 4 + 1]).toBeCloseTo(5.0, 4);
  });

  it('should inject Progressive Radial Diffusion and Soft Internal Billowing GLSL into smoke shaders', () => {
    const mockShader = {
      uniforms: {},
      vertexShader: '#include <begin_vertex>\ngl_PointSize = size;',
      fragmentShader: 'vec4 diffuseColor = vec4( diffuse, opacity );\n#include <map_particle_fragment>'
    };
    smokeSystem.smokeMaterial.onBeforeCompile(mockShader);

    expect(mockShader.vertexShader).toContain('varying float vLifeProgress;');
    expect(mockShader.vertexShader).toContain('vLifeProgress = tRatio;');
    expect(mockShader.fragmentShader).toContain('varying float vLifeProgress;');
    expect(mockShader.fragmentShader).toContain('float innerEdge = mix(0.36, 0.08, vLifeProgress);');
    expect(mockShader.fragmentShader).toContain('float billowDensity = mix(0.80, 1.0, billowNoise);');
    expect(mockShader.fragmentShader).not.toContain('erosionMask');
  });

  it('should coalesce nearby smoke puffs into a larger GPU nucleus via O(1) spatial hash without extra slots', () => {
    smokeSystem.setQuality('medium');
    smokeSystem.clear();

    // Spawn initial red nucleus puff at (10, 122, 10)
    smokeSystem.spawnPuff(
      new THREE.Vector3(10, 122, 10),
      new THREE.Vector3(0, 1, 0),
      {
        category: 'aerial',
        isNucleus: true,
        scale: 12.0,
        opacity: 0.16,
        life: 10.0,
        color: new THREE.Color(1, 0, 0)
      }
    );
    expect(smokeSystem.liveGpuCount).toBe(1);
    const initialScale = smokeSystem.sizesArray[0];
    const initialLife = smokeSystem.lifeDataArray[1];

    // Spawn 2 nearby white puffs inside the same spatial cell (cellSize = 15 -> y in [120, 135))
    smokeSystem.spawnPuff(
      new THREE.Vector3(12, 123, 11),
      new THREE.Vector3(0, 1, 0),
      {
        category: 'aerial',
        isNucleus: false,
        scale: 12.0,
        opacity: 0.16,
        life: 10.0,
        color: new THREE.Color(1, 1, 1)
      }
    );
    smokeSystem.spawnPuff(
      new THREE.Vector3(11, 121, 9),
      new THREE.Vector3(0, 1, 0),
      {
        category: 'aerial',
        isNucleus: false,
        scale: 12.0,
        opacity: 0.16,
        life: 10.0,
        color: new THREE.Color(1, 1, 1)
      }
    );

    // Still only 1 GPU slot used; scale, opacity, life grew and color blended toward white
    expect(smokeSystem.liveGpuCount).toBe(1);
    expect(smokeSystem.slotMergeCount[0]).toBe(2);
    expect(smokeSystem.sizesArray[0]).toBeGreaterThan(initialScale);
    expect(smokeSystem.sizesArray[0]).toBeLessThanOrEqual(
      FIREWORK_CONFIG.SMOKE.spatialCoalescence.maxMergedScale
    );
    expect(smokeSystem.lifeDataArray[1]).toBeGreaterThan(initialLife);
    expect(smokeSystem.colorsArray[1]).toBeGreaterThan(0); // Green channel blended from white
  });

  it('should shorten satellite puff lifetime on GPU for Universal Progressive Coalescence', () => {
    smokeSystem.setQuality('medium');
    smokeSystem.clear();

    smokeSystem.spawnPuff(
      new THREE.Vector3(0, 100, 0),
      new THREE.Vector3(0, 1, 0),
      {
        category: 'aerial',
        isNucleus: true,
        life: 10.0
      }
    );
    smokeSystem.spawnPuff(
      new THREE.Vector3(80, 100, 0),
      new THREE.Vector3(0, 1, 0),
      {
        category: 'aerial',
        isNucleus: false,
        life: 10.0
      }
    );

    const expectedRatio = FIREWORK_CONFIG.SMOKE.spatialCoalescence.satelliteLifeRatio;
    expect(smokeSystem.lifeDataArray[0 * 4 + 1]).toBeCloseTo(10.0, 2);
    expect(smokeSystem.lifeDataArray[1 * 4 + 1]).toBeCloseTo(10.0 * expectedRatio, 2);
  });

  it('should expose tiered multi-light limits in FIREWORK_CONFIG.SMOKE.qualityMaxLights', () => {
    expect(FIREWORK_CONFIG.SMOKE.qualityMaxLights.low).toBe(1);
    expect(FIREWORK_CONFIG.SMOKE.qualityMaxLights.medium).toBe(2);
    expect(FIREWORK_CONFIG.SMOKE.qualityMaxLights.high).toBe(4);
    expect(FIREWORK_CONFIG.SMOKE.qualityMaxLights.unlimited).toBe(4);
  });
});
