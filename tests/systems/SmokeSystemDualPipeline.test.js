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

  it('should periodically consolidate mature neighboring GPU smoke clouds in mid-air without instant popping', () => {
    smokeSystem.setQuality('medium');
    smokeSystem.clear();

    // Spawn two separate aerial nuclei slightly apart (just outside spawn-time merge cell)
    smokeSystem.spawnPuff(
      new THREE.Vector3(0, 120, 0),
      new THREE.Vector3(0, 0, 0),
      {
        category: 'aerial',
        isNucleus: true,
        scale: 12.0,
        opacity: 0.14,
        life: 14.0,
        drag: 1.0,
        buoyancy: 0.0,
        disableCoalescence: true
      }
    );
    smokeSystem.spawnPuff(
      new THREE.Vector3(4, 120, 0),
      new THREE.Vector3(0, 0, 0),
      {
        category: 'aerial',
        isNucleus: true,
        scale: 12.0,
        opacity: 0.14,
        life: 14.0,
        drag: 1.0,
        buoyancy: 0.0,
        disableCoalescence: true
      }
    );

    const initialPos1X = smokeSystem.positionsArray[1 * 3];
    const initialBirth1 = smokeSystem.lifeDataArray[1 * 4];
    const initialLife1 = smokeSystem.lifeDataArray[1 * 4 + 1];
    const initialScale0 = smokeSystem.sizesArray[0];
    expect(smokeSystem.gpuParticleCount).toBe(2);

    // Advance past midAirMinAgeSec (1.4s) + midAirIntervalSec (0.5s)
    smokeSystem.update(1.0);
    expect(smokeSystem.midAirMergeCount).toBe(0); // Still young (< 1.4s)

    smokeSystem.update(1.0); // Now age = 2.0s >= 1.4s and timer >= 0.5s -> non-destructive transfer to Hạt khói siêu to
    expect(smokeSystem.midAirMergeCount).toBeGreaterThanOrEqual(1);
    expect(smokeSystem.macroClouds.length).toBeGreaterThanOrEqual(1);

    // Strictly Immutable GPU Puffs (0% popping): GPU buffers of child puffs are NOT mutated
    expect(smokeSystem.slotContributed[0]).toBe(1);
    expect(smokeSystem.slotContributed[1]).toBe(1);
    expect(smokeSystem.positionsArray[1 * 3]).toBe(initialPos1X);
    expect(smokeSystem.lifeDataArray[1 * 4]).toBe(initialBirth1);
    expect(smokeSystem.lifeDataArray[1 * 4 + 1]).toBe(initialLife1);
    expect(smokeSystem.sizesArray[0]).toBe(initialScale0);
  });

  it('should preserve 75% satellite ratio and satellite lifetime parameters unchanged', () => {
    expect(FIREWORK_CONFIG.SMOKE.coalescenceNucleusRatio).toBe(0.25);
    expect(FIREWORK_CONFIG.SMOKE.spatialCoalescence.satelliteLifeRatio).toBe(0.24);
    expect(FIREWORK_CONFIG.SMOKE.spatialCoalescence.satelliteMaxLife).toBe(6.5);
  });

  it('should promote heavily merged aerial smoke into CPU-managed Tier-3 Macro Canopy billboards with smooth fade-in', () => {
    smokeSystem.setQuality('medium');
    smokeSystem.clear();

    const origin = new THREE.Vector3(10, 150, 10);
    // Spawn 1 aerial nucleus + 5 nearby puffs so slotMergeCount hits promoteMinMerges (5)
    smokeSystem.spawnPuff(origin, new THREE.Vector3(0, 0, 0), {
      category: 'aerial',
      isNucleus: true,
      scale: 18.0,
      opacity: 0.16,
      life: 14.0
    });
    for (let i = 0; i < 6; i++) {
      smokeSystem.spawnPuff(
        new THREE.Vector3(10 + (i % 2), 150, 10),
        new THREE.Vector3(0, 0, 0),
        {
          category: 'aerial',
          isNucleus: false,
          scale: 16.0,
          opacity: 0.14,
          life: 10.0
        }
      );
    }

    expect(smokeSystem.macroClouds.length).toBe(1);
    expect(smokeSystem.macroPromotionCount).toBeGreaterThanOrEqual(1);
    expect(smokeSystem.macroCanopyMaterial.uniforms.uLightPositions).toBe(
      smokeSystem.smokeUniforms.uLightPositions
    );

    // Smooth fade-in: opacity at 0.2s is lower than at 1.5s
    smokeSystem.update(0.2);
    const earlyOpacity = smokeSystem.macroDataArray[1];
    expect(smokeSystem.macroCanopyGeometry.instanceCount).toBe(1);
    expect(smokeSystem.macroCanopyMesh.visible).toBe(true);

    smokeSystem.update(1.3);
    const fullOpacity = smokeSystem.macroDataArray[1];
    expect(fullOpacity).toBeGreaterThan(earlyOpacity);

    // Additional promotion within mergeRadius feeds existing cloud instead of duplicating
    const scaleBeforeFeed = smokeSystem.macroClouds[0].targetScale;
    smokeSystem.promoteToMacroCloud(25, 150, 10, 45.0, 0.20, 1.0, 0.5, 0.2);
    expect(smokeSystem.macroClouds.length).toBe(1);
    expect(smokeSystem.macroClouds[0].targetScale).toBeGreaterThanOrEqual(scaleBeforeFeed);

    // Clear resets macro canopy cleanly
    smokeSystem.clear();
    expect(smokeSystem.macroClouds.length).toBe(0);
    expect(smokeSystem.macroCanopyGeometry.instanceCount).toBe(0);
    expect(smokeSystem.macroCanopyMesh.visible).toBe(false);
  });

  it('should execute 2-stage Overflow Cascade at >= 80% occupancy and route full-pool overflow to Macro Canopy at 0 GPU slot cost', () => {
    smokeSystem.setQuality('low'); // aerial capacity = 450
    smokeSystem.clear();

    // Fill 82% of aerial capacity (369 / 450)
    for (let i = 0; i < 369; i++) {
      smokeSystem.spawnPuff(
        new THREE.Vector3(i * 3, 140, 0),
        new THREE.Vector3(0, 0, 0),
        { category: 'aerial', scale: 10.0, life: 20.0, disableCoalescence: true }
      );
    }
    expect(smokeSystem.getOccupancyPressure('aerial')).toBeGreaterThanOrEqual(0.80);

    // Stage 1: Representative puff compression boosts scale by stage1ScaleBoost (1.32x)
    const idxBefore = smokeSystem.gpuParticleCount;
    smokeSystem.spawnPuff(
      new THREE.Vector3(5000, 140, 0),
      new THREE.Vector3(0, 0, 0),
      { category: 'aerial', scale: 10.0, life: 20.0, disableCoalescence: true }
    );
    const expectedBoost = FIREWORK_CONFIG.SMOKE.overflowCascade.stage1ScaleBoost;
    expect(smokeSystem.sizesArray[idxBefore]).toBeCloseTo(10.0 * expectedBoost, 2);

    // Saturate aerial capacity to 100% (450 / 450)
    for (let i = smokeSystem.liveAerialGpuCount; i < 450; i++) {
      smokeSystem.spawnPuff(
        new THREE.Vector3(6000 + i * 3, 140, 0),
        new THREE.Vector3(0, 0, 0),
        { category: 'aerial', scale: 10.0, life: 20.0, disableCoalescence: true }
      );
    }
    expect(smokeSystem.liveAerialGpuCount).toBe(450);

    // Stage 2: Overflow aerial smoke routes into Macro Canopy at 0 GPU slot cost
    const absorbBefore = smokeSystem.overflowMacroAbsorbCount;
    smokeSystem.spawnPuff(
      new THREE.Vector3(0, 160, 0),
      new THREE.Vector3(0, 0, 0),
      { category: 'aerial', scale: 14.0, opacity: 0.18, life: 20.0 }
    );
    expect(smokeSystem.liveAerialGpuCount).toBe(450);
    expect(smokeSystem.overflowMacroAbsorbCount).toBeGreaterThan(absorbBefore);
    expect(smokeSystem.macroClouds.length).toBeGreaterThanOrEqual(1);
  });

  it('should continuously absorb nearby mature aerial child puffs into Hạt khói siêu to until saturation lock and respect wind dispersion', () => {
    smokeSystem.setQuality('medium');
    smokeSystem.clear();

    // Create 1 Hạt khói siêu to at (0, 150, 0)
    smokeSystem.promoteToMacroCloud(0, 150, 0, 45.0, 0.16, 0.9, 0.9, 0.9);
    expect(smokeSystem.macroClouds.length).toBe(1);
    const superCloud = smokeSystem.macroClouds[0];
    const initScale = superCloud.targetScale;
    const initOpacity = superCloud.targetOpacity;
    const initLife = superCloud.life;
    expect(superCloud.isSaturated).toBe(false);

    // Spawn a nearby child puff inside absorbRadius (~cloud.scale * 0.52)
    smokeSystem.spawnPuff(
      new THREE.Vector3(20, 150, 0),
      new THREE.Vector3(0, 0, 0),
      {
        category: 'aerial',
        isNucleus: true,
        scale: 18.0,
        opacity: 0.18,
        life: 14.0,
        drag: 1.0,
        buoyancy: 0.0,
        disableCoalescence: true
      }
    );

    // Advance past midAirMinAgeSec (1.4s) so periodic consolidation absorbs the child into Hạt khói siêu to
    smokeSystem.update(1.0);
    smokeSystem.update(1.0);

    expect(superCloud.absorbedCount).toBe(1);
    expect(superCloud.targetScale).toBeGreaterThan(initScale);
    expect(superCloud.targetOpacity).toBeGreaterThan(initOpacity);
    expect(superCloud.life).toBeGreaterThan(initLife);
    expect(smokeSystem.slotDissolving[0]).toBe(1);

    // Saturation Lock: hitting maxAbsorbs stops further absorption
    superCloud.absorbedCount = FIREWORK_CONFIG.SMOKE.macroCanopy.maxAbsorbs;
    expect(smokeSystem.isMacroCloudSaturated(superCloud)).toBe(true);
    expect(superCloud.isSaturated).toBe(true);

    // Spawn another child nearby; saturated Hạt khói siêu to must NOT absorb it
    smokeSystem.spawnPuff(
      new THREE.Vector3(15, 150, 0),
      new THREE.Vector3(0, 0, 0),
      {
        category: 'aerial',
        isNucleus: true,
        scale: 16.0,
        opacity: 0.16,
        life: 14.0,
        drag: 1.0,
        buoyancy: 0.0,
        disableCoalescence: true
      }
    );
    const countBefore = superCloud.absorbedCount;
    smokeSystem.update(1.0);
    smokeSystem.update(1.0);
    expect(superCloud.absorbedCount).toBe(countBefore);

    // Wind dispersion: strong wind lowers opacity/life factors and increases natural decayRate
    smokeSystem.currentWind.set(0, 0, 0);
    const calmWind = smokeSystem.getMacroWindDispersion();
    smokeSystem.currentWind.set(16, 0, 0);
    const strongWind = smokeSystem.getMacroWindDispersion();
    expect(strongWind.opacityFactor).toBeLessThan(calmWind.opacityFactor);
    expect(strongWind.lifeFactor).toBeLessThan(calmWind.lifeFactor);
    expect(strongWind.decayRate).toBeGreaterThan(calmWind.decayRate);
  });

  it('should apply size-dependent wind inertia so larger Hạt khói siêu to drifts slower than smaller clouds and upwind child smoke catches up', () => {
    smokeSystem.setQuality('medium');
    smokeSystem.clear();
    smokeSystem.currentWind.set(20, 0, 0); // Strong horizontal wind along +X

    // Create two Hạt khói siêu to with identical seed: one young (55m) and one large (200m)
    smokeSystem.promoteToMacroCloud(0, 150, 0, 50.0, 0.14, 1, 1, 1);
    smokeSystem.promoteToMacroCloud(300, 150, 0, 50.0, 0.14, 1, 1, 1);
    const youngCloud = smokeSystem.macroClouds[0];
    const largeCloud = smokeSystem.macroClouds[1];
    youngCloud.seed = 0.5;
    largeCloud.seed = 0.5;
    youngCloud.scale = 55.0;
    youngCloud.targetScale = 55.0;
    largeCloud.scale = 200.0;
    largeCloud.targetScale = 200.0;

    const youngStartX = youngCloud.x;
    const largeStartX = largeCloud.x;
    smokeSystem.updateMacroCanopy(1.0);
    const youngDrift = Math.abs(youngCloud.x - youngStartX);
    const largeDrift = Math.abs(largeCloud.x - largeStartX);

    // Larger Hạt khói siêu to carries more inertia -> drifts slower than younger one
    expect(largeDrift).toBeLessThan(youngDrift);
    // Both drift noticeably slower than child smoke (~0.72x wind)
    const childDriftApprox = Math.abs(smokeSystem.currentWind.x * 0.72);
    expect(youngDrift).toBeLessThan(childDriftApprox);
  });

  it('should reserve a dedicated Hạt khói siêu to pool for burst-smoke and smoke-trail even when general pool is full', () => {
    smokeSystem.setQuality('medium');
    smokeSystem.clear();

    const maxGeneral = FIREWORK_CONFIG.SMOKE.macroCanopy.maxClouds;
    const maxBurstTrail = FIREWORK_CONFIG.SMOKE.macroCanopy.maxBurstTrailClouds;
    const totalMacroCap = maxGeneral + maxBurstTrail;

    // Fill all general Hạt khói siêu to slots spaced far apart (> mergeRadius 75m)
    for (let i = 0; i < maxGeneral; i++) {
      expect(
        smokeSystem.promoteToMacroCloud(i * 200, 150, 0, 50, 0.14, 1, 1, 1, 1.0, 'general')
      ).toBe(true);
    }
    // Next general cloud is rejected (pool cap = maxGeneral)
    expect(
      smokeSystem.promoteToMacroCloud((maxGeneral + 5) * 200, 150, 0, 50, 0.14, 1, 1, 1, 1.0, 'general')
    ).toBe(false);
    expect(smokeSystem.macroClouds.length).toBe(maxGeneral);

    // Dedicated burstTrail pool still spawns up to maxBurstTrail Hạt khói siêu to without starvation
    for (let i = 0; i < maxBurstTrail; i++) {
      expect(
        smokeSystem.promoteToMacroCloud(i * 200, 150, 500, 50, 0.14, 1, 0.8, 0.6, 1.0, 'burstTrail')
      ).toBe(true);
    }
    expect(smokeSystem.macroClouds.length).toBe(totalMacroCap);

    // Next burstTrail cloud is rejected (pool cap = maxBurstTrail)
    expect(
      smokeSystem.promoteToMacroCloud((maxBurstTrail + 5) * 200, 150, 500, 50, 0.14, 1, 0.8, 0.6, 1.0, 'burstTrail')
    ).toBe(false);
  });

  it('should support off, auto (heavy-smoke pressure gate with hysteresis & spawn interception), and always modes', () => {
    smokeSystem.setQuality('medium');
    smokeSystem.clear();

    const pg = FIREWORK_CONFIG.SMOKE.macroCanopy.pressureGate;

    // 1. Off mode blocks promotion and immediately clears any existing macro clouds
    smokeSystem.setMacroCanopyMode('always');
    expect(smokeSystem.promoteToMacroCloud(0, 150, 0, 50, 0.16, 1, 1, 1)).toBe(true);
    expect(smokeSystem.macroClouds.length).toBe(1);

    smokeSystem.setMacroCanopyMode('off');
    expect(smokeSystem.macroClouds.length).toBe(0);
    expect(smokeSystem.macroCanopyMesh.visible).toBe(false);
    expect(smokeSystem.promoteToMacroCloud(0, 150, 0, 50, 0.16, 1, 1, 1)).toBe(false);

    // 2. Auto mode stays dormant under light smoke (1-2 shells)
    smokeSystem.setMacroCanopyMode('auto');
    for (let i = 0; i < 6; i++) {
      smokeSystem.spawnPuff(
        new THREE.Vector3(i * 4, 150, 0),
        new THREE.Vector3(0, 0, 0),
        { category: 'aerial', isNucleus: i === 0, scale: 14, opacity: 0.15, life: 10 }
      );
    }
    smokeSystem.update(0.5);
    expect(smokeSystem.isMacroCanopyActive()).toBe(false);
    expect(smokeSystem.macroClouds.length).toBe(0);

    // 3. Auto mode activates when heavy smoke spawn rate exceeds enterSpawnRatePerSec
    const heavyBurstCount = Math.ceil(pg.enterSpawnRatePerSec * 1.5);
    for (let i = 0; i < heavyBurstCount; i++) {
      smokeSystem.spawnPuff(
        new THREE.Vector3((i % 20) * 8, 150, Math.floor(i / 20) * 8),
        new THREE.Vector3(0, 0, 0),
        { category: 'aerial', scale: 12, opacity: 0.14, life: 8, disableCoalescence: true }
      );
    }
    smokeSystem.update(0.25);
    expect(smokeSystem.isMacroCanopyActive()).toBe(true);

    // Promote a macro cloud while gate is open, then verify spawn-time interception absorbs nearby incoming puffs at 0 GPU slot cost
    expect(smokeSystem.promoteToMacroCloud(0, 150, 0, 52, 0.16, 1, 1, 1)).toBe(true);
    expect(smokeSystem.macroClouds.length).toBeGreaterThanOrEqual(1);
    const liveBeforeIntercept = smokeSystem.liveAerialGpuCount;
    const interceptBefore = smokeSystem.macroSpawnInterceptCount;
    smokeSystem.spawnPuff(
      new THREE.Vector3(5, 150, 0),
      new THREE.Vector3(0, 0, 0),
      { category: 'aerial', scale: 12, opacity: 0.14, life: 8 }
    );
    expect(smokeSystem.macroSpawnInterceptCount).toBe(interceptBefore + 1);
    expect(smokeSystem.liveAerialGpuCount).toBe(liveBeforeIntercept);

    // 4. Hysteresis exit: once spawn rate and occupancy drop below exit thresholds for exitHoldSec,
    // gate closes cleanly while existing macro clouds remain to fade out naturally (0% popping)
    smokeSystem.update(9.0); // Expire old GPU puffs (life = 8s) and decay spawn EMA
    smokeSystem.update(pg.exitHoldSec + 0.5);
    expect(smokeSystem.isMacroCanopyActive()).toBe(false);
    expect(smokeSystem.macroClouds.length).toBeGreaterThanOrEqual(1);
  });

  it('should rate-limit Hạt khói siêu to expansion speed to maxScaleGrowthPerSec', () => {
    smokeSystem.setQuality('medium');
    smokeSystem.clear();
    smokeSystem.setMacroCanopyMode('always');

    const mc = FIREWORK_CONFIG.SMOKE.macroCanopy;
    expect(smokeSystem.promoteToMacroCloud(0, 150, 0, 50, 0.16, 1, 1, 1)).toBe(true);
    const cloud = smokeSystem.macroClouds[0];
    const startScale = cloud.scale;
    cloud.targetScale = mc.maxScale;

    const dt = 0.5;
    smokeSystem.updateMacroCanopy(dt);
    const actualGrowth = cloud.scale - startScale;
    expect(actualGrowth).toBeGreaterThan(0);
    expect(actualGrowth).toBeLessThanOrEqual(mc.maxScaleGrowthPerSec * dt + 1e-6);
  });

  it('should shape Hạt khói siêu to with bounded tilt and register burst shockwave & launch pierce tearing disturbances', () => {
    smokeSystem.setQuality('medium');
    smokeSystem.clear();
    smokeSystem.setMacroCanopyMode('always');

    const mc = FIREWORK_CONFIG.SMOKE.macroCanopy;
    expect(smokeSystem.macroCanopyMaterial.uniforms.uShapeAspectX.value.x).toBe(mc.shape.aspectXMin);
    expect(smokeSystem.macroCanopyMaterial.uniforms.uDisturbancePos.value.length).toBe(mc.disturbance.maxCount);

    expect(smokeSystem.promoteToMacroCloud(30, 150, 0, 55, 0.16, 1, 1, 1)).toBe(true);
    const cloud = smokeSystem.macroClouds[0];
    expect(Math.abs(cloud.rotation)).toBeLessThanOrEqual(mc.shape.maxTiltRad + 1e-6);

    // 1. Nearby burst registers blast disturbance (mode = 0) and nudges cloud outward on CPU
    const initTargetX = cloud.targetX;
    smokeSystem.onBurst({
      position: new THREE.Vector3(0, 150, 0),
      intensity: 1.0,
      burstRadius: 50
    });
    expect(smokeSystem.macroDisturbances.length).toBe(1);
    expect(smokeSystem.macroDisturbances[0].mode).toBe(0);
    expect(cloud.targetX).toBeGreaterThan(initTargetX);

    smokeSystem.updateMacroCanopy(0.1);
    expect(smokeSystem.macroDisturbanceMetaUniform[0].y).toBeGreaterThan(0);

    // 2. Launching shell piercing near the cloud registers launch wake (mode = 1) and throttles by launchMinStepDist
    const mockShell = {};
    expect(smokeSystem.registerLaunchWake(new THREE.Vector3(500, 150, 0), null, mockShell)).toBe(false);
    expect(smokeSystem.registerLaunchWake(new THREE.Vector3(25, 150, 0), null, mockShell)).toBe(true);
    expect(smokeSystem.macroDisturbances.length).toBe(2);
    expect(smokeSystem.macroDisturbances[1].mode).toBe(1);
    // Moving less than launchMinStepDist is throttled
    expect(smokeSystem.registerLaunchWake(new THREE.Vector3(25, 152, 0), null, mockShell)).toBe(false);
    // Moving past launchMinStepDist records next slice
    expect(
      smokeSystem.registerLaunchWake(
        new THREE.Vector3(25, 150 + mc.disturbance.launchMinStepDist + 2, 0),
        null,
        mockShell
      )
    ).toBe(true);

    // 3. Disturbances expire cleanly and clear uniforms
    smokeSystem.updateMacroCanopy(mc.disturbance.burstDurationSec + 1.0);
    expect(smokeSystem.macroDisturbances.length).toBe(0);
    expect(smokeSystem.macroDisturbanceMetaUniform[0].y).toBe(0);
  });

  it('should promote launch smoke into a dedicated ground-lifted launch macro pool with compact scale', () => {
    smokeSystem.setQuality('medium');
    smokeSystem.clear();
    smokeSystem.setMacroCanopyMode('always');

    const mc = FIREWORK_CONFIG.SMOKE.macroCanopy;
    const launchCfg = mc.launch;

    // Spawn clustered launch smoke at mortar level (y = -48) to trigger launch macro promotion
    for (let i = 0; i < launchCfg.promoteMinMerges + 2; i++) {
      smokeSystem.spawnPuff(
        new THREE.Vector3(0, -48, 0),
        new THREE.Vector3(0, 4, 0),
        { category: 'launch', isNucleus: i === 0, scale: 12, opacity: 0.22, life: 4.5 }
      );
    }

    const launchClouds = smokeSystem.macroClouds.filter((c) => c.pool === 'launch');
    expect(launchClouds.length).toBe(1);
    const lc = launchClouds[0];
    expect(lc.targetScale).toBeGreaterThanOrEqual(launchCfg.baseScaleMin);
    expect(lc.targetScale).toBeLessThanOrEqual(launchCfg.maxScale);
    // Ground clearance lift prevents clipping below ground/waterline
    expect(lc.y).toBeGreaterThanOrEqual(
      launchCfg.groundFloorY + lc.scale * launchCfg.groundClearanceScaleFactor - 0.01
    );
    expect(lc.targetY).toBeGreaterThanOrEqual(
      launchCfg.groundFloorY + lc.targetScale * launchCfg.groundClearanceScaleFactor - 0.01
    );
  });

  it('should feed local firework particle lights into Hạt khói siêu to shader uniforms and reset on clear', () => {
    smokeSystem.setQuality('medium');
    smokeSystem.clear();

    const pLightCfg = FIREWORK_CONFIG.SMOKE.macroCanopy.particleLighting;
    expect(smokeSystem.macroCanopyMaterial.uniforms.uParticleLightPos.value.length).toBe(pLightCfg.maxLights);

    smokeSystem.setParticleLights([
      { x: 10, y: 120, z: -5, radius: 80, r: 1.0, g: 0.4, b: 0.1, intensity: 1.4 },
      { x: -15, y: -35, z: 8, radius: 65, r: 0.2, g: 0.8, b: 1.0, intensity: 1.2 }
    ]);

    expect(smokeSystem.macroParticleLightCountUniform.value).toBe(2);
    expect(smokeSystem.macroParticleLightPosUniform[0].x).toBe(10);
    expect(smokeSystem.macroParticleLightPosUniform[0].w).toBe(80);
    expect(smokeSystem.macroParticleLightColorUniform[1].z).toBeCloseTo(1.0, 4);
    expect(smokeSystem.macroParticleLightColorUniform[1].w).toBeCloseTo(1.2, 4);

    smokeSystem.clear();
    expect(smokeSystem.macroParticleLightCountUniform.value).toBe(0);
    expect(smokeSystem.macroParticleLightPosUniform[0].w).toBe(0);
  });

  it('should temporally smooth smoke light color and intensity transitions without abrupt flickering', () => {
    smokeSystem.setQuality('high');
    smokeSystem.clear();

    const lightCfg = FIREWORK_CONFIG.SMOKE.lighting;
    expect(smokeSystem.smokeUniforms.uSmokeTintStrength.value).toBe(lightCfg.tintStrength);
    expect(smokeSystem.smokeUniforms.uSmokeProximityExponent.value).toBe(lightCfg.proximityExponent);
    expect(smokeSystem.macroCanopyMaterial.uniforms.uSmokeTintStrength).toBe(
      smokeSystem.smokeUniforms.uSmokeTintStrength
    );

    // Seed initial red light synchronously
    smokeSystem.setMultiLights([
      { position: new THREE.Vector3(0, 150, 0), color: new THREE.Color(1, 0, 0), intensity: 1.5, radius: 300 }
    ]);
    expect(smokeSystem.smokeUniforms.uLightColors.value[0].r).toBeCloseTo(1.0, 3);

    // Abruptly switch incoming light at same spot to pure blue with dt = 0.05s -> color lerps smoothly
    smokeSystem.setMultiLights(
      [
        { position: new THREE.Vector3(2, 150, 0), color: new THREE.Color(0, 0, 1), intensity: 1.5, radius: 300 }
      ],
      0.05
    );
    const midR = smokeSystem.smokeUniforms.uLightColors.value[0].r;
    const midB = smokeSystem.smokeUniforms.uLightColors.value[0].b;
    expect(midR).toBeGreaterThan(0.5);
    expect(midR).toBeLessThan(0.95);
    expect(midB).toBeGreaterThan(0.05);
    expect(midB).toBeLessThan(0.5);

    // Removing the light with dt = 0.05s decays intensity smoothly instead of snapping to 0
    smokeSystem.setMultiLights([], 0.05);
    expect(smokeSystem.smokeUniforms.uLightIntensities.value[0]).toBeGreaterThan(0.5);
    expect(smokeSystem.smokeUniforms.uLightIntensities.value[0]).toBeLessThan(1.5);
  });
});
