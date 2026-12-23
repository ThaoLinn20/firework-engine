import * as THREE from 'three';
import {
  describe,
  it,
  expect,
  vi
} from 'vitest';
import { ShellPresetFactory } from '../../src/factories/ShellPresetFactory.js';
import { CometEntity } from '../../src/entities/CometEntity.js';
import {
  CometSystem,
  computeOrganicTrailLife,
  computeOrganicTrailOpacity
} from '../../src/systems/CometSystem.js';
import { FIREWORK_CONFIG } from '../../src/config/fireworks.js';

describe('Comet Launch Trail preset and physics', () => {
  it('registers comet_launch_trail as a single-beam preset without default smoke', () => {
    const factory = new ShellPresetFactory();
    const preset = factory.createPresetByKey('comet_launch_trail');
    const sized = factory.cometLaunchTrail(1.2);

    expect(preset).toBeDefined();
    expect(preset.shellType).toBe('comet_launch_trail');
    expect(preset.clusterCount).toBe(1);
    expect(preset.isSingleComet).toBe(true);
    expect(preset.launchTrailComet).toBe(true);
    expect(preset.launchTrail).toBe(true);
    expect(preset.launchSmoke).toBe(false);
    expect(preset.burstSmoke).toBe(false);
    expect(sized.shellSize).toBe(1.2);
    expect(
      factory.getPresetMenuEntries().some((entry) => entry.key === 'comet_launch_trail')
    ).toBe(true);
  });

  it('ascends strictly straight during early flight and bends gently near apex', () => {
    const factory = new ShellPresetFactory();
    const preset = factory.createPresetByKey('comet_launch_trail');
    const comet = new CometEntity({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(0, 60, 0),
      color: new THREE.Color(0xffd78a),
      preset
    });

    // timeToApex = 60 / 30 = 2.0s; driftStart = 0.62 -> 1.24s
    comet.update(0.5);
    expect(comet.mesh.position.x).toBeCloseTo(comet.ballisticPosition.x, 5);
    expect(comet.mesh.position.z).toBeCloseTo(comet.ballisticPosition.z, 5);

    // Advance near apex (progress = 0.90)
    comet.update(1.3);
    const lateralDeviation = Math.hypot(
      comet.mesh.position.x - comet.ballisticPosition.x,
      comet.mesh.position.z - comet.ballisticPosition.z
    );
    expect(lateralDeviation).toBeGreaterThan(0.2);
    expect(lateralDeviation).toBeLessThanOrEqual(
      (FIREWORK_CONFIG.COMET_LAUNCH_TRAIL?.apexDriftAmpMax ?? 3.0) + 0.01
    );
  });

  it('emits dense continuous sub-stepped launch trail particles without gaps on fast frames', () => {
    const scene = new THREE.Scene();
    const spawnTrailParticle = vi.fn();
    const spawnEffectSpark = vi.fn();
    const trailSystem = {
      spawnTrailParticle,
      spawnEffectSpark
    };

    const cometSystem = new CometSystem(scene, trailSystem, null);
    const factory = new ShellPresetFactory();
    const preset = factory.createPresetByKey('comet_launch_trail');

    cometSystem.spawnComet({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(0, 60, 0),
      color: new THREE.Color(0xffd78a),
      preset
    });

    // Step 1 frame (dt = 0.05s -> moves ~3m, maxStepSpacing = 0.55 -> >= 5 sub-steps)
    cometSystem.update(0.05);
    expect(spawnTrailParticle.mock.calls.length).toBeGreaterThanOrEqual(5);
  });

  it('uses compact head mesh radius and scale for comet_launch_trail instead of superBright orb', () => {
    const factory = new ShellPresetFactory();
    const preset = factory.createPresetByKey('comet_launch_trail');
    const comet = new CometEntity({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(0, 60, 0),
      color: new THREE.Color(0xffd78a),
      preset
    });

    expect(comet.isLaunchTrailComet).toBe(true);
    expect(comet.coreMesh.geometry.parameters.radius).toBeLessThanOrEqual(0.5);
    expect(comet.coreMesh.scale.y).toBeLessThanOrEqual(1.2);
  });

  it('respects explicit cometTrail overrides across comet types and triggers ascent-bursts', () => {
    const scene = new THREE.Scene();
    const spawnTrailParticle = vi.fn();
    const spawnEffectSpark = vi.fn();
    const triggerAscentSubBurst = vi.fn();
    const trailSystem = {
      spawnTrailParticle,
      spawnEffectSpark
    };
    const cometSystem = new CometSystem(scene, trailSystem, null);
    cometSystem.fireworkSystem = { triggerAscentSubBurst };

    const factory = new ShellPresetFactory();

    // 1. comet_cluster_detached overridden to normal should attach trail (not detached)
    const detachedPreset = {
      ...factory.createPresetByKey('comet_cluster_detached'),
      cometTrail: 'normal',
      detachedTrail: false
    };
    const detachedComet = cometSystem.spawnComet({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(0, 60, 0),
      color: new THREE.Color(0x00ffff),
      preset: detachedPreset
    });
    expect(cometSystem.resolveCometTrailMode(detachedComet)).toBe('normal');

    // 2. comet_launch_trail with thin vs thick produces visibly fewer vs more particles
    cometSystem.clear();
    spawnTrailParticle.mockClear();
    cometSystem.spawnComet({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(0, 60, 0),
      color: new THREE.Color(0xffd78a),
      preset: {
        ...factory.createPresetByKey('comet_launch_trail'),
        cometTrail: 'thin'
      }
    });
    cometSystem.update(0.05);
    const thinCount = spawnTrailParticle.mock.calls.length;

    cometSystem.clear();
    spawnTrailParticle.mockClear();
    cometSystem.spawnComet({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(0, 60, 0),
      color: new THREE.Color(0xffd78a),
      preset: {
        ...factory.createPresetByKey('comet_launch_trail'),
        cometTrail: 'thick'
      }
    });
    cometSystem.update(0.05);
    const thickCount = spawnTrailParticle.mock.calls.length;
    expect(thickCount).toBeGreaterThan(thinCount);

    // 3. ascent-bursts triggers fireworkSystem.triggerAscentSubBurst during climb
    cometSystem.clear();
    cometSystem.spawnComet({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(0, 60, 0),
      color: new THREE.Color(0xffaa00),
      preset: {
        ...factory.createPresetByKey('comet_launch_trail'),
        cometTrail: 'ascent-bursts',
        ascentBursts: true,
        ascentBurstCount: 3
      }
    });
    for (let i = 0; i < 15; i++) {
      cometSystem.update(0.1);
    }
    expect(triggerAscentSubBurst).toHaveBeenCalled();
  });

  it('applies serpentine wiggle motion and short thin continuous trail when cometTrail is wiggle', () => {
    const scene = new THREE.Scene();
    const spawnTrailParticle = vi.fn();
    const trailSystem = {
      spawnTrailParticle,
      spawnEffectSpark: vi.fn()
    };
    const cometSystem = new CometSystem(scene, trailSystem, null);
    const factory = new ShellPresetFactory();
    const preset = {
      ...factory.createPresetByKey('comet_launch_trail'),
      cometTrail: 'wiggle',
      wiggleTrail: true
    };

    const comet = cometSystem.spawnComet({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(0, 60, 0),
      color: new THREE.Color(0x00ffaa),
      preset
    });

    expect(comet.isWiggleTrail).toBe(true);
    expect(cometSystem.resolveCometTrailMode(comet)).toBe('wiggle');

    let maxLateral = 0;
    for (let i = 0; i < 12; i++) {
      cometSystem.update(0.05);
      const lat = Math.hypot(
        comet.mesh.position.x - comet.ballisticPosition.x,
        comet.mesh.position.z - comet.ballisticPosition.z
      );
      if (lat > maxLateral) {
        maxLateral = lat;
      }
    }

    expect(maxLateral).toBeGreaterThan(0.5);
    expect(spawnTrailParticle.mock.calls.length).toBeGreaterThanOrEqual(12);
    // Verify organic lifetimes stay within valid 3-tier bounds and vary across particles
    const spawnedLives = spawnTrailParticle.mock.calls.map((c) => c[4]);
    const minSpawned = Math.min(...spawnedLives);
    const maxSpawned = Math.max(...spawnedLives);
    const cfg = FIREWORK_CONFIG.COMET_TRAIL_ORGANIC_FADE;
    expect(minSpawned).toBeGreaterThanOrEqual(cfg.minLife);
    expect(maxSpawned).toBeLessThanOrEqual(cfg.lingerMax + 0.05);
    expect(maxSpawned - minSpawned).toBeGreaterThan(0.05);
  });

  it('samples 3-tier organic trail lifetimes and opacities with zero variance when spreadScale is 0', () => {
    const cfg = FIREWORK_CONFIG.COMET_TRAIL_ORGANIC_FADE;
    expect(computeOrganicTrailLife(1.0, 0)).toBe(1.0);
    expect(computeOrganicTrailOpacity(0.8, 0)).toBe(0.8);

    // Early fade tier
    const earlyLife = computeOrganicTrailLife(1.0, 1.0, () => 0.05);
    expect(earlyLife).toBeGreaterThanOrEqual(cfg.earlyFadeMin);
    expect(earlyLife).toBeLessThanOrEqual(cfg.earlyFadeMax);

    // Core body tier (roll = 0.5, tri = 0.5) -> exact midpoint of jitterMin..jitterMax
    const coreLife = computeOrganicTrailLife(1.0, 1.0, () => 0.5);
    expect(coreLife).toBeCloseTo(0.5 * (cfg.jitterMin + cfg.jitterMax), 5);

    // Lingering ember tier
    const lingerLife = computeOrganicTrailLife(1.0, 1.0, () => 0.95);
    expect(lingerLife).toBeGreaterThanOrEqual(cfg.lingerMin);
    expect(lingerLife).toBeLessThanOrEqual(cfg.lingerMax);
  });

  it('spawns wider radial trail offsets and respects thin vs thick width scaling', () => {
    const scene = new THREE.Scene();
    const recordedDistances = [];
    const spawnTrailParticle = vi.fn((pos) => {
      recordedDistances.push(pos.distanceTo(origin));
    });
    const trailSystem = {
      spawnTrailParticle,
      spawnEffectSpark: vi.fn()
    };
    const cometSystem = new CometSystem(scene, trailSystem, null);
    const origin = new THREE.Vector3(10, 20, 30);

    const sampleSpread = (cometTrail) => {
      recordedDistances.length = 0;
      const comet = { preset: { cometTrail } };
      for (let i = 0; i < 60; i += 1) {
        cometSystem.spawnOrganicCometTrail(
          comet,
          origin,
          new THREE.Color(0xffd700),
          1.0,
          false,
          1.0,
          0.8
        );
      }
      return Math.max(...recordedDistances);
    };

    const normalMax = sampleSpread('normal');
    const thinMax = sampleSpread('thin');
    const thickMax = sampleSpread('thick');

    expect(normalMax).toBeGreaterThan(0.05);
    expect(thinMax).toBeLessThan(normalMax);
    expect(thickMax).toBeGreaterThan(thinMax);
  });

  it('forwards custom sound profile overrides on firework:launch for all comet types', () => {
    const scene = new THREE.Scene();
    const trailSystem = {
      spawnTrailParticle: vi.fn(),
      spawnEffectSpark: vi.fn()
    };
    const cometSystem = new CometSystem(scene, trailSystem, null);
    const emitSpy = vi.spyOn(cometSystem, 'emitFireworkEvent');

    cometSystem.launchRandom('comet_launch_trail', {
      effectOverrides: {
        sound: {
          launch: 'heavy_mortar',
          volumeMultiplier: 1.4
        }
      }
    });

    const launchCall = emitSpy.mock.calls.find(([type]) => type === 'firework:launch');
    expect(launchCall).toBeDefined();
    expect(launchCall[1].sound).toEqual({
      launch: 'heavy_mortar',
      volumeMultiplier: 1.4
    });
  });
});
