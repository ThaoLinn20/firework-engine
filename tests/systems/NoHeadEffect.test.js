import * as THREE from 'three';
import {
  describe,
  it,
  expect,
  vi
} from 'vitest';
import {
  TOGGLE_MODIFIER_TAGS,
  pickSubShellEffectProps,
  resolveSecondBurstConfig
} from '../../src/factories/FireworkCompositionHelper.js';
import { BurstParticleFactory } from '../../src/factories/BurstParticleFactory.js';
import { FireworkSystem } from '../../src/systems/FireworkSystem.js';

describe('No-Head Triggered Modifier Effect', () => {
  it('registers no-head in TOGGLE_MODIFIER_TAGS and forwards it via pickSubShellEffectProps', () => {
    expect(TOGGLE_MODIFIER_TAGS).toContain('no-head');

    const picked = pickSubShellEffectProps({
      noHead: true,
      'no-head': true,
      unrelatedKey: 'ignored'
    });
    expect(picked.noHead).toBe(true);
    expect(picked['no-head']).toBe(true);
    expect(picked.unrelatedKey).toBeUndefined();
  });

  it('resolves hasNoHead across preset flags and effects arrays', () => {
    expect(BurstParticleFactory.resolveActiveEffectFlags({
      preset: { noHead: true }
    }).hasNoHead).toBe(true);

    expect(BurstParticleFactory.resolveActiveEffectFlags({
      preset: { 'no-head': true }
    }).hasNoHead).toBe(true);

    expect(BurstParticleFactory.resolveActiveEffectFlags({
      preset: {},
      effects: ['no-head']
    }).hasNoHead).toBe(true);

    expect(BurstParticleFactory.resolveActiveEffectFlags({
      preset: {},
      effects: ['strobe']
    }).hasNoHead).toBe(false);
  });

  it('hides star head buffers while still spawning trails in createBurst and update', () => {
    const scene = new THREE.Scene();
    const spawnTrailParticle = vi.fn();
    const trailSystem = {
      spawnTrailParticle,
      spawnEffectSpark: vi.fn()
    };
    const fw = new FireworkSystem(scene, trailSystem, null);

    fw.createBurst(
      new THREE.Vector3(0, 80, 0),
      new THREE.Color(0xffaa00),
      'sphere',
      {
        shapeType: 'sphere',
        dynamicsType: 'willow',
        effects: ['no-head'],
        noHead: true,
        'no-head': true,
        particleCountMultiplier: 0.2
      },
      'test-no-head-primary'
    );

    expect(fw.burstParticles.length).toBeGreaterThan(0);
    expect(fw.burstParticles.every((p) => p.hasNoHead === true)).toBe(true);

    fw.update(0.05);
    fw.update(0.05);

    expect(spawnTrailParticle).toHaveBeenCalled();
    for (let i = 0; i < fw.burstParticles.length; i += 1) {
      expect(fw.burstSizesArray[i]).toBe(0);
      expect(fw.burstOpacitiesArray[i]).toBe(0);
    }
  });

  it('prevents parent leakage in triggerMultiNestedBurst and applies no-head only to stages that enable it', () => {
    const scene = new THREE.Scene();
    const trailSystem = {
      spawnTrailParticle: vi.fn(),
      spawnEffectSpark: vi.fn()
    };
    const fw = new FireworkSystem(scene, trailSystem, null);

    fw.triggerMultiNestedBurst(
      new THREE.Vector3(0, 80, 0),
      new THREE.Color(0x00ffff),
      {
        multiNested: true,
        noHead: true,
        'no-head': true,
        effects: ['no-head'],
        stages: [
          {
            shapeType: 'sphere',
            dynamicsType: 'standard',
            effects: [],
            delay: 0,
            particleCountMultiplier: 0.1
          },
          {
            shapeType: 'ring',
            dynamicsType: 'standard',
            effects: ['no-head'],
            'no-head': true,
            delay: 0,
            particleCountMultiplier: 0.1
          }
        ]
      },
      'test-nested-no-head'
    );

    const stage0Particles = fw.burstParticles.filter((p) => p.shellId === 'test-nested-no-head-stage-0');
    const stage1Particles = fw.burstParticles.filter((p) => p.shellId === 'test-nested-no-head-stage-1');

    expect(stage0Particles.length).toBeGreaterThan(0);
    expect(stage1Particles.length).toBeGreaterThan(0);
    expect(stage0Particles.every((p) => p.hasNoHead === false)).toBe(true);
    expect(stage1Particles.every((p) => p.hasNoHead === true)).toBe(true);
  });

  it('propagates no-head into Second Burst child particles via resolveSecondBurstConfig and spawnSecondBurst', () => {
    const scene = new THREE.Scene();
    const trailSystem = {
      spawnTrailParticle: vi.fn(),
      spawnEffectSpark: vi.fn()
    };
    const fw = new FireworkSystem(scene, trailSystem, null);

    const resolved = resolveSecondBurstConfig({
      secondBurst: {
        enabled: true,
        childShells: [
          {
            shapeType: 'sphere',
            dynamicsType: 'standard',
            effects: ['no-head'],
            'no-head': true,
            ratio: 1.0,
            triggerTiming: 0.5
          }
        ]
      }
    });

    const parentParticle = BurstParticleFactory.createParticle({
      position: new THREE.Vector3(0, 80, 0),
      velocity: new THREE.Vector3(5, 5, 0),
      color: new THREE.Color(0xff55aa),
      life: 1.0,
      maxLife: 1.0,
      shapeType: 'sphere',
      dynamicsType: 'standard'
    });
    const childCfg = resolved?.childShells?.[0];
    expect(childCfg).toBeDefined();
    parentParticle.secondBurstConfig = childCfg;

    fw.spawnSecondBurst(parentParticle, fw.burstParticles);

    expect(fw.burstParticles.length).toBeGreaterThan(0);
    expect(fw.burstParticles.every((p) => p.hasNoHead === true)).toBe(true);
  });
});
