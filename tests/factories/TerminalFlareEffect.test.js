import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { BurstParticleFactory } from '../../src/factories/BurstParticleFactory.js';
import {
  AVAILABLE_EFFECT_TAGS,
  resolveSecondBurstConfig
} from '../../src/factories/FireworkCompositionHelper.js';
import { FIREWORK_CONFIG } from '../../src/config/fireworks.js';
import { FireworkSystem } from '../../src/systems/FireworkSystem.js';

describe('Terminal Flare Active Effect', () => {
  it('is registered in centralized taxonomy tags', () => {
    expect(AVAILABLE_EFFECT_TAGS).toContain('terminal_flare');
    expect(AVAILABLE_EFFECT_TAGS).toContain('terminal-flare');
  });

  it('correctly resolves hasTerminalFlare flag from effect tag array or preset property', () => {
    const flagsFromTag = BurstParticleFactory.resolveActiveEffectFlags({
      effects: ['terminal_flare']
    });
    expect(flagsFromTag.hasTerminalFlare).toBe(true);

    const flagsFromKebab = BurstParticleFactory.resolveActiveEffectFlags({
      effects: ['terminal-flare']
    });
    expect(flagsFromKebab.hasTerminalFlare).toBe(true);

    const flagsFromPreset = BurstParticleFactory.resolveActiveEffectFlags({
      preset: { terminalFlare: true }
    });
    expect(flagsFromPreset.hasTerminalFlare).toBe(true);

    const flagsFromAlias = BurstParticleFactory.resolveActiveEffectFlags({
      effects: ['burnout-flash']
    });
    expect(flagsFromAlias.hasTerminalFlare).toBe(true);

    const flagsDefault = BurstParticleFactory.resolveActiveEffectFlags({
      effects: ['strobe']
    });
    expect(flagsDefault.hasTerminalFlare).toBe(false);
  });

  it('creates particle with all terminal flare properties monomorphically initialized', () => {
    const p = BurstParticleFactory.createParticle({
      position: new THREE.Vector3(0, 50, 0),
      velocity: new THREE.Vector3(0, 10, 0),
      color: new THREE.Color('#ff0000'),
      hasTerminalFlare: true,
      terminalFlareTriggerRatio: 0.82,
      terminalFlareDuration: 0.18,
      terminalFlareIntensity: 2.5,
      terminalFlareSizeMultiplier: 1.35
    });

    expect(p.hasTerminalFlare).toBe(true);
    expect(p.terminalFlareTriggerRatio).toBe(0.82);
    expect(p.terminalFlareDuration).toBe(0.18);
    expect(p.terminalFlareIntensity).toBe(2.5);
    expect(p.terminalFlareSizeMultiplier).toBe(1.35);
  });

  it('correctly falls back to FIREWORK_CONFIG defaults when not explicitly provided', () => {
    const p = BurstParticleFactory.createParticle({
      hasTerminalFlare: true
    });

    expect(p.hasTerminalFlare).toBe(true);
    expect(p.terminalFlareTriggerRatio).toBe(FIREWORK_CONFIG.TERMINAL_FLARE.defaultTriggerRatio);
    expect(p.terminalFlareDuration).toBe(FIREWORK_CONFIG.TERMINAL_FLARE.defaultDuration);
    expect(p.terminalFlareIntensity).toBe(FIREWORK_CONFIG.TERMINAL_FLARE.defaultIntensity);
    expect(p.terminalFlareSizeMultiplier).toBe(FIREWORK_CONFIG.TERMINAL_FLARE.defaultSizeMultiplier);
  });

  it('spawns particles in FireworkSystem and triggers terminal flare during late lifecycle update', () => {
    const scene = new THREE.Scene();
    const system = new FireworkSystem(scene);

    const preset = {
      shape: 'sphere',
      shapeType: 'sphere',
      dynamicsType: 'standard',
      effects: ['terminal_flare'],
      terminalFlareTriggerRatio: 0.80,
      terminalFlareColor: '#ffffff',
      terminalFlareDuration: 0.15,
      terminalFlareIntensity: 2.5,
      terminalFlareSizeMultiplier: 1.30,
      particleCount: 20
    };

    system.createBurst(
      new THREE.Vector3(0, 100, 0),
      new THREE.Color('#ff0000'),
      'sphere',
      preset,
      1
    );

    expect(system.burstParticles.length).toBeGreaterThan(0);
    const particle = system.burstParticles[0];
    expect(particle.hasTerminalFlare).toBe(true);
    expect(particle.terminalFlareTriggerRatio).toBe(0.80);

    // Test mid-life (lifeRatio = 0.50): flare has not triggered yet
    particle.age = particle.maxLife * 0.50;
    system.updateBurstParticles(0.016);
    expect(particle.renderOpacity).toBeLessThanOrEqual(1.0);

    // Test flare peak (around triggerRatio + 25% of duration = 0.80 + 0.15 * 0.25 = 0.8375)
    particle.age = particle.maxLife * 0.8375;
    system.updateBurstParticles(0.016);
    // At flare peak, opacity is significantly brighter than explosion (> 1.0)
    expect(particle.renderOpacity).toBeGreaterThan(1.0);
    expect(particle.renderSize).toBeGreaterThan(0.0);
    // Actinic whitening: red particle (#ff0000) transitions to brilliant white (r, g, b close to 1.0)
    expect(particle.color.r).toBeCloseTo(1.0, 1);
    expect(particle.color.g).toBeCloseTo(1.0, 1);
    expect(particle.color.b).toBeCloseTo(1.0, 1);

    // Test burnout complete (lifeRatio > 0.80 + 0.15 = 0.95 -> 0.98)
    particle.age = particle.maxLife * 0.98;
    system.updateBurstParticles(0.016);
    expect(particle.renderOpacity).toBe(0.0);
    expect(particle.renderSize).toBe(0.0);

    system.destroy();
  });

  it('assigns custom flare color to particle instance', () => {
    const p = BurstParticleFactory.createParticle({
      hasTerminalFlare: true,
      terminalFlareColor: '#00f5ff'
    });
    expect(p.terminalFlareTargetColor).toBeDefined();
    expect(p.terminalFlareTargetColor.getHexString()).toBe('00f5ff');
  });

  it('assigns per-particle rainbow colors when terminalFlareColor is random', () => {
    const scene = new THREE.Scene();
    const system = new FireworkSystem(scene);
    const preset = {
      shape: 'sphere',
      shapeType: 'sphere',
      dynamicsType: 'standard',
      effects: ['terminal_flare'],
      terminalFlareColor: 'random',
      particleCount: 40
    };
    system.createBurst(
      new THREE.Vector3(0, 100, 0),
      new THREE.Color('#ff0000'),
      'sphere',
      preset,
      1
    );
    expect(system.burstParticles.length).toBeGreaterThanOrEqual(20);
    const hexColors = new Set(system.burstParticles.map(p => p.terminalFlareTargetColor ? p.terminalFlareTargetColor.getHexString() : null));
    // With 40 particles picking from an 8-color palette, there should be multiple distinct colors
    expect(hexColors.size).toBeGreaterThan(1);
    system.destroy();
  });

  it('transitions to custom flare color during flare peak in FireworkSystem', () => {
    const scene = new THREE.Scene();
    const system = new FireworkSystem(scene);
    const preset = {
      shape: 'sphere',
      shapeType: 'sphere',
      dynamicsType: 'standard',
      effects: ['terminal_flare'],
      terminalFlareColor: '#00ffff', // cyan (r: 0, g: 1, b: 1)
      terminalFlareTriggerRatio: 0.80,
      terminalFlareDuration: 0.15,
      terminalFlareIntensity: 2.5,
      terminalFlareSizeMultiplier: 1.30,
      particleCount: 10
    };
    system.createBurst(
      new THREE.Vector3(0, 100, 0),
      new THREE.Color('#ff0000'), // initial red
      'sphere',
      preset,
      1
    );
    const particle = system.burstParticles[0];
    // Mid-life: still red
    particle.age = particle.maxLife * 0.50;
    system.updateBurstParticles(0.016);
    expect(particle.color.r).toBeGreaterThan(particle.color.b);

    // Flare peak: transitions to cyan (g and b high)
    particle.age = particle.maxLife * (0.80 + 0.15 * 0.25);
    system.updateBurstParticles(0.016);
    expect(particle.color.g).toBeGreaterThan(0.8);
    expect(particle.color.b).toBeGreaterThan(0.8);
    system.destroy();
  });

  it('preserves custom terminalFlareColor in resolveSecondBurstConfig and spawnSecondBurst', () => {
    const resolved = resolveSecondBurstConfig({
      secondBurst: {
        enabled: true,
        childShells: [
          {
            shapeType: 'sphere',
            dynamicsType: 'standard',
            color: '#ff0000',
            effects: ['terminal-flare'],
            terminalFlareColor: '#00ff88',
            terminalFlareTriggerRatio: 0.72,
            terminalFlareDuration: 0.25,
            terminalFlareIntensity: 3.0,
            terminalFlareSizeMultiplier: 1.4
          }
        ]
      }
    });

    expect(resolved.childShells[0].terminalFlareColor).toBe('#00ff88');
    expect(resolved.childShells[0].terminalFlareTriggerRatio).toBe(0.72);

    const scene = new THREE.Scene();
    const system = new FireworkSystem(scene);
    const parentParticle = {
      position: new THREE.Vector3(0, 120, 0),
      velocity: new THREE.Vector3(0, 0, 0),
      color: new THREE.Color('#ff0000'),
      heightProfile: null,
      shellId: 'sb-test',
      preset: {},
      secondBurstConfig: resolved.childShells[0]
    };

    const childParticles = [];
    system.spawnSecondBurst(
      parentParticle,
      childParticles
    );

    expect(childParticles.length).toBeGreaterThan(0);
    const expectedHex = new THREE.Color('#00ff88').getHexString();
    for (const child of childParticles) {
      expect(child.hasTerminalFlare).toBe(true);
      expect(child.terminalFlareTargetColor.getHexString()).toBe(expectedHex);
    }
    system.destroy();
  });

  it('forwards custom terminalFlareColor for nestedStages bursts without falling back to random', () => {
    const scene = new THREE.Scene();
    const system = new FireworkSystem(scene);
    system.triggerMultiNestedBurst(
      new THREE.Vector3(0, 120, 0),
      new THREE.Color('#ff0000'),
      {
        shellSize: 2,
        stages: [
          {
            shapeType: 'sphere',
            dynamicsType: 'standard',
            color: '#ff2200',
            delay: 0,
            scale: 1.0,
            effects: ['terminal-flare'],
            terminalFlareColor: '#00aaff'
          }
        ]
      },
      'nested-flare-test'
    );

    expect(system.burstParticles.length).toBeGreaterThan(0);
    const expectedHex = new THREE.Color('#00aaff').getHexString();
    for (const p of system.burstParticles) {
      expect(p.hasTerminalFlare).toBe(true);
      expect(p.terminalFlareTargetColor.getHexString()).toBe(expectedHex);
    }
    system.destroy();
  });
});