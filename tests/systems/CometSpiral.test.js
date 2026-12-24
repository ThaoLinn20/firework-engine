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

describe('Spiral Comet preset and physics', () => {
  it('registers comet_spiral as a single comet preset without smoke', () => {
    const factory = new ShellPresetFactory();
    const preset = factory.createPresetByKey('comet_spiral');
    const sized = factory.cometSpiral(1.4);

    expect(preset).toBeDefined();
    expect(preset.shellType).toBe('comet_spiral');
    expect(preset.clusterCount).toBe(1);
    expect(preset.isSingleComet).toBe(true);
    expect(preset.spiralComet).toBe(true);
    expect(preset.superBrightHead).toBe(false);
    expect(preset.launchTrail).toBe(true);
    expect(preset.launchSmoke).toBe(false);
    expect(preset.burstSmoke).toBe(false);
    expect(sized.shellSize).toBe(1.4);
    expect(
      factory.getPresetMenuEntries().some((entry) => entry.key === 'comet_spiral')
    ).toBe(true);

    const cometHeadCheck = new CometEntity({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(0, 60, 0),
      color: new THREE.Color(0xffd700),
      preset
    });
    expect(cometHeadCheck.coreMesh.geometry.parameters.radius).toBeLessThanOrEqual(0.35);
    expect(cometHeadCheck.coreMesh.material.opacity).toBeLessThanOrEqual(0.35);
  });

  it('flies straight from launch and smoothly transitions into a spiral at a random start ratio up to 10%', () => {
    const factory = new ShellPresetFactory();
    const preset = factory.createPresetByKey('comet_spiral');
    const cfg = FIREWORK_CONFIG.COMET_SPIRAL;
    const startMin = cfg.startRatioMin ?? 0.0;
    const startMax = cfg.startRatioMax ?? 0.1;

    // Random start ratio bounds check (0.0 and 0.9999)
    const randSpy = vi.spyOn(Math, 'random');
    randSpy.mockReturnValue(0.0);
    const earlyComet = new CometEntity({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(0, 60, 0),
      color: new THREE.Color(0xffd700),
      preset
    });
    expect(earlyComet.spiralCometStartRatio).toBeCloseTo(startMin, 5);

    randSpy.mockReturnValue(0.9999);
    const lateComet = new CometEntity({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(0, 60, 0),
      color: new THREE.Color(0xffd700),
      preset
    });
    expect(lateComet.spiralCometStartRatio).toBeGreaterThanOrEqual(startMin);
    expect(lateComet.spiralCometStartRatio).toBeLessThanOrEqual(startMax);
    expect(lateComet.spiralCometStartRatio).toBeCloseTo(startMax, 3);
    randSpy.mockRestore();

    // Deterministic 50% start ratio: ascentDuration = 60 / 30 = 2.0s -> spiral starts at 1.0s
    const fixedRand = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const delayedComet = new CometEntity({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(0, 60, 0),
      color: new THREE.Color(0xffd700),
      preset: { ...preset, spiralStartRatio: 0.5 }
    });
    fixedRand.mockRestore();

    // At launch (t = 0), zero lateral offset
    expect(delayedComet.mesh.position.distanceTo(delayedComet.ballisticPosition)).toBeLessThan(1e-6);

    // During first 50% of ascent (0..1.0s), stays on straight ballistic path
    for (let i = 0; i < 10; i++) {
      delayedComet.update(0.1);
      expect(delayedComet.mesh.position.distanceTo(delayedComet.ballisticPosition)).toBeLessThan(1e-6);
    }

    // After 50% (1.0s..1.4s), envelope smoothly ramps up from 0 to 1 and radial offset is positive
    let prevEnv = 0;
    for (let i = 0; i < 4; i++) {
      delayedComet.update(0.1);
      const env = delayedComet.computeSpiralCometEnvelope(delayedComet.age);
      const radialDist = delayedComet.mesh.position.distanceTo(delayedComet.ballisticPosition);
      expect(env).toBeGreaterThanOrEqual(prevEnv);
      expect(radialDist).toBeGreaterThan(0);
      prevEnv = env;
    }
    expect(prevEnv).toBeCloseTo(1.0, 5);

    // Advance into DECAYING with fine steps and verify no sudden position jump
    let lastPos = delayedComet.mesh.position.clone();
    while (delayedComet.state === CometEntity.STATE.LAUNCHING) {
      lastPos.copy(delayedComet.mesh.position);
      delayedComet.update(0.005);
    }
    expect(delayedComet.state).toBe(CometEntity.STATE.DECAYING);
    const jumpDist = delayedComet.mesh.position.distanceTo(lastPos);
    expect(jumpDist).toBeLessThan(1.0);
    lastPos.copy(delayedComet.mesh.position);
    delayedComet.update(0.005);
    expect(delayedComet.mesh.position.distanceTo(lastPos)).toBeLessThan(0.2);
  });

  it('maintains a fixed spiral radius around the center axis on vertical and tilted launches', () => {
    const factory = new ShellPresetFactory();
    const preset = { ...factory.createPresetByKey('comet_spiral'), spiralStartRatio: 0 };
    const rMin = FIREWORK_CONFIG.COMET_SPIRAL.radiusMin ?? 0.95;
    const rMax = FIREWORK_CONFIG.COMET_SPIRAL.radiusMax ?? 1.55;

    // 1. Vertical launch (tests gimbal-safe orthonormal basis)
    const verticalComet = new CometEntity({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(0, 60, 0),
      color: new THREE.Color(0xffd700),
      preset
    });

    expect(verticalComet.spiralCometRadius).toBeGreaterThanOrEqual(rMin);
    expect(verticalComet.spiralCometRadius).toBeLessThanOrEqual(rMax);

    // Advance past ramp-in so spiral reaches full radius
    for (let i = 0; i < 30; i++) {
      verticalComet.update(0.02);
    }

    const angles = [];
    for (let i = 0; i < 10; i++) {
      verticalComet.update(0.02);
      const dx = verticalComet.mesh.position.x - verticalComet.ballisticPosition.x;
      const dy = verticalComet.mesh.position.y - verticalComet.ballisticPosition.y;
      const dz = verticalComet.mesh.position.z - verticalComet.ballisticPosition.z;
      const radialDist = Math.sqrt(dx * dx + dy * dy + dz * dz);

      expect(Number.isFinite(radialDist)).toBe(true);
      expect(radialDist).toBeGreaterThanOrEqual(rMin * 0.25);
      expect(radialDist).toBeLessThanOrEqual(rMax * 2.2);
      angles.push(Math.atan2(dz, dx));
    }

    // Verify angular progression across steps
    const uniqueAngles = new Set(angles.map((a) => a.toFixed(2)));
    expect(uniqueAngles.size).toBeGreaterThanOrEqual(5);

    // 2. Tilted launch
    const tiltedComet = new CometEntity({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(18, 60, -12),
      color: new THREE.Color(0x00bfff),
      preset
    });

    for (let i = 0; i < 12; i++) {
      tiltedComet.update(0.05);
    }

    for (let i = 0; i < 8; i++) {
      tiltedComet.update(0.05);
      const radialDist = tiltedComet.mesh.position.distanceTo(tiltedComet.ballisticPosition);
      expect(Number.isFinite(radialDist)).toBe(true);
      expect(radialDist).toBeGreaterThanOrEqual(rMin * 0.25);
      expect(radialDist).toBeLessThanOrEqual(rMax * 2.2);
    }
  });

  it('emits sub-stepped trail particles with outward radial expansion velocity and burns out cleanly', () => {
    const scene = new THREE.Scene();
    const spawnTrailParticle = vi.fn();
    const spawnEffectSpark = vi.fn();
    const trailSystem = {
      spawnTrailParticle,
      spawnEffectSpark
    };

    const cometSystem = new CometSystem(scene, trailSystem, null);
    const factory = new ShellPresetFactory();
    const preset = factory.createPresetByKey('comet_spiral');

    const comet = cometSystem.spawnComet({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(0, 60, 0),
      color: new THREE.Color(0xffd700),
      preset
    });

    cometSystem.update(0.05);
    expect(spawnTrailParticle.mock.calls.length).toBeGreaterThanOrEqual(2);

    // Verify trail particles receive outward velocity aligned away from ballistic center
    for (const call of spawnTrailParticle.mock.calls) {
      const spawnPos = call[0];
      const customVel = call[7];
      expect(customVel).toBeDefined();
      const outward = new THREE.Vector3().subVectors(spawnPos, comet.ballisticPosition);
      outward.y = 0;
      if (outward.lengthSq() > 0.01) {
        const dot = outward.normalize().dot(new THREE.Vector3(customVel.x, 0, customVel.z));
        expect(dot).toBeGreaterThan(0.5);
      }
    }

    // Advance until comet burns out completely
    for (let t = 0; t < 80; t++) {
      cometSystem.update(0.1);
    }
    expect(comet.state).toBe(CometEntity.STATE.DEAD);
  });

  it('renders a fixed moderate-brightness center core at ballisticPosition alongside the orbiting head', () => {
    const scene = new THREE.Scene();
    const trailSystem = {
      spawnTrailParticle: vi.fn(),
      spawnEffectSpark: vi.fn()
    };
    const cometSystem = new CometSystem(scene, trailSystem, null);
    const factory = new ShellPresetFactory();
    const preset = factory.createPresetByKey('comet_spiral');

    const comet = cometSystem.spawnComet({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(0, 60, 0),
      color: new THREE.Color(0xffd700),
      preset
    });

    cometSystem.update(0.05);

    const renderer = cometSystem.instancedCometRenderer;
    expect(renderer.coreMesh.count).toBe(2);
    expect(renderer.innerMesh.count).toBe(2);

    // Instance 1 is the center core at ballisticPosition
    const mat = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    renderer.coreMesh.getMatrixAt(1, mat);
    pos.setFromMatrixPosition(mat);
    expect(pos.distanceTo(comet.ballisticPosition)).toBeLessThan(0.001);

    // Center core color has HDR brightness matching single comet head
    const centerColor = new THREE.Color();
    renderer.coreMesh.getColorAt(1, centerColor);
    expect(centerColor.r).toBeGreaterThan(2.0);
  });
});
