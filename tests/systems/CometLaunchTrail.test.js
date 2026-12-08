import * as THREE from 'three';
import {
  describe,
  it,
  expect,
  vi
} from 'vitest';
import { ShellPresetFactory } from '../../src/factories/ShellPresetFactory.js';
import { CometEntity } from '../../src/entities/CometEntity.js';
import { CometSystem } from '../../src/systems/CometSystem.js';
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
});
