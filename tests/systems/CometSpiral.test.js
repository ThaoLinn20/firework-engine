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

  it('maintains a fixed spiral radius around the center axis on vertical and tilted launches', () => {
    const factory = new ShellPresetFactory();
    const preset = factory.createPresetByKey('comet_spiral');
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
