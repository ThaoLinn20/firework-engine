import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { TrailSystem } from '../../src/systems/TrailSystem.js';
import { CometEntity } from '../../src/entities/CometEntity.js';
import { FIREWORK_CONFIG } from '../../src/config/fireworks.js';

describe('Aerodynamic Wind Coupling Physics', () => {
  it('matches GPU closed-form formula in TrailSystem CPU fallback across step sizes', () => {
    const scene = new THREE.Scene();
    const trailSystem = new TrailSystem(scene);
    trailSystem.useGpuSimulation = false;

    const wind = new THREE.Vector3(14, 0, -8);
    trailSystem.setWind(wind);

    const p0 = new THREE.Vector3(0, 120, 0);
    const v0 = new THREE.Vector3(4, 12, -2);
    const dragScale = 1.25;
    const gravityScale = 0.8;

    trailSystem.spawnTrailParticle(
      p0.clone(),
      new THREE.Color(0xffd700),
      1.0,
      false,
      2.0,
      1.0,
      false,
      v0.clone(),
      gravityScale,
      dragScale
    );

    const dt = 0.02;
    const steps = 25;
    const totalT = dt * steps;
    for (let i = 0; i < steps; i++) {
      trailSystem.update(dt);
    }

    const p = trailSystem.trailParticles[0];
    expect(p).toBeDefined();

    const k = Math.max(0.001, 4.0 * dragScale);
    const gEff = 0.5 * FIREWORK_CONFIG.GRAVITY * gravityScale;
    const D = (1.0 - Math.exp(-k * totalT)) / k;
    const expectedX = p0.x + v0.x * D + wind.x * (totalT - D);
    const expectedY = p0.y + v0.y * D + wind.y * (totalT - D) + (gEff / k) * (totalT - D);
    const expectedZ = p0.z + v0.z * D + wind.z * (totalT - D);

    expect(p.position.x).toBeCloseTo(expectedX, 4);
    expect(p.position.y).toBeCloseTo(expectedY, 4);
    expect(p.position.z).toBeCloseTo(expectedZ, 4);
  });

  it('preserves v0 = wind invariance when gravityScale is 0 in TrailSystem', () => {
    const scene = new THREE.Scene();
    const trailSystem = new TrailSystem(scene);
    trailSystem.useGpuSimulation = false;

    const wind = new THREE.Vector3(10, 0, -5);
    trailSystem.setWind(wind);

    const p0 = new THREE.Vector3(2, 80, 3);
    trailSystem.spawnTrailParticle(
      p0.clone(),
      new THREE.Color(0xffffff),
      1.0,
      false,
      2.0,
      1.0,
      false,
      wind.clone(),
      0.0,
      1.0
    );

    for (let i = 0; i < 10; i++) {
      trailSystem.update(0.05);
    }

    const p = trailSystem.trailParticles[0];
    expect(p.position.x).toBeCloseTo(p0.x + wind.x * 0.5, 4);
    expect(p.position.y).toBeCloseTo(p0.y, 4);
    expect(p.position.z).toBeCloseTo(p0.z + wind.z * 0.5, 4);
  });

  it('drifts light trail particles strictly further than heavy CometEntity heads under same wind', () => {
    const wind = new THREE.Vector3(20, 0, 0);

    const scene = new THREE.Scene();
    const trailNoWind = new TrailSystem(scene);
    trailNoWind.useGpuSimulation = false;
    trailNoWind.setWind(new THREE.Vector3(0, 0, 0));

    const trailWithWind = new TrailSystem(scene);
    trailWithWind.useGpuSimulation = false;
    trailWithWind.setWind(wind);

    const p0 = new THREE.Vector3(0, 100, 0);
    const v0 = new THREE.Vector3(0, 40, 0);
    trailNoWind.spawnTrailParticle(p0.clone(), new THREE.Color(0xffd700), 1, false, 2, 1, false, v0.clone(), 1, 1);
    trailWithWind.spawnTrailParticle(p0.clone(), new THREE.Color(0xffd700), 1, false, 2, 1, false, v0.clone(), 1, 1);

    const cometNoWind = new CometEntity({
      position: p0.clone(),
      velocity: v0.clone(),
      color: new THREE.Color(0xffd700)
    });
    const cometWithWind = new CometEntity({
      position: p0.clone(),
      velocity: v0.clone(),
      color: new THREE.Color(0xffd700)
    });

    for (let i = 0; i < 16; i++) {
      trailNoWind.update(0.05);
      trailWithWind.update(0.05);
      cometNoWind.update(0.05, null);
      cometWithWind.update(0.05, wind);
    }

    const trailDrift = Math.abs(trailWithWind.trailParticles[0].position.x - trailNoWind.trailParticles[0].position.x);
    const cometDrift = Math.abs(cometWithWind.ballisticPosition.x - cometNoWind.ballisticPosition.x);

    expect(cometDrift).toBeGreaterThan(0.1);
    expect(trailDrift).toBeGreaterThan(cometDrift * 2);
  });

  it('exempts text_word detached comet heads from wind drift to preserve letter alignment', () => {
    const wind = new THREE.Vector3(25, 0, -15);
    const textComet = new CometEntity({
      position: new THREE.Vector3(0, 0, 0),
      velocity: new THREE.Vector3(0, 60, 0),
      color: new THREE.Color(0xffd700),
      preset: {
        shellType: 'comet_cluster_detached',
        shapeType: 'text_word',
        isDetachedTextWord: true,
        noTrail: true
      }
    });

    for (let i = 0; i < 20; i++) {
      textComet.update(0.05, wind);
    }

    expect(textComet.ballisticPosition.x).toBeCloseTo(0, 6);
    expect(textComet.ballisticPosition.z).toBeCloseTo(0, 6);
  });
});
