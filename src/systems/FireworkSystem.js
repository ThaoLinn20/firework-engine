import * as THREE from 'three';
import { LAUNCH_ZONE_CONFIG } from '../config/launchZone.js';
import { ShellEntity } from '../entities/ShellEntity.js';
import { ShellPresetFactory } from '../factories/ShellPresetFactory.js';
import { BurstShapeGenerator } from '../factories/BurstShapeGenerator.js';
import { layoutWord } from '../factories/TextGlyphAtlas.js';
import { BurstEffectProcessor } from '../factories/BurstEffectProcessor.js';
import { BurstParticleFactory } from '../factories/BurstParticleFactory.js';
import {
  resolveSecondBurstConfig,
  pickSubShellEffectProps
} from '../factories/FireworkCompositionHelper.js';
import { globalEventBus } from '../core/EventBus.js';
import { createStarHeadMaterial } from '../render/StarHeadMaterial.js';
import { InstancedShellRenderer } from '../render/InstancedShellRenderer.js';
import { FIREWORK_CONFIG } from '../config/fireworks.js';
import { LAYER_REFLECTION } from '../config/layers.js';
import { atmosphereManager } from '../environment/AtmosphereManager.js';
import { renderingConfig } from '../config/rendering.js';
import { normalizeParameter } from '../config/parameterDescriptors.js';

const GRAVITY = FIREWORK_CONFIG.GRAVITY;
const BASE_BURST_PARTICLES = FIREWORK_CONFIG.BURST.baseParticles;
const MIN_BURST_PARTICLES = FIREWORK_CONFIG.BURST.minParticles;
const MAX_BURST_PARTICLES = FIREWORK_CONFIG.BURST.maxParticles;
const BURST_SPEED = FIREWORK_CONFIG.BURST.baseSpeed;
const BURST_LIFE = FIREWORK_CONFIG.BURST.baseLife;
const BURST_DISSOLVE_START = FIREWORK_CONFIG.BURST.dissolveStart;
const BURST_BASE_DRAG = FIREWORK_CONFIG.BURST.baseDrag ?? 2.2;
const BURST_DRAG_JITTER = FIREWORK_CONFIG.BURST.dragJitter ?? 0.5;
const BURST_SPEED_JITTER = FIREWORK_CONFIG.BURST.speedJitter ?? 0.15;
const BURST_LIFE_JITTER = FIREWORK_CONFIG.BURST.lifeJitter ?? 0.20;

const FIREWORK_COLORS = FIREWORK_CONFIG.SYSTEM.colors;

const BURST_FADE_EXPONENT = FIREWORK_CONFIG.SYSTEM.burstFadeExponent;
const CRACKLE_CLOUD_SPEED = FIREWORK_CONFIG.SYSTEM.crackleCloudSpeed;
const BASE_BURST_POINT_SIZE = FIREWORK_CONFIG.SYSTEM.baseBurstPointSize;
const MAX_BURST_POINT_SIZE = FIREWORK_CONFIG.SYSTEM.maxBurstPointSize ?? 20;

const DEFAULT_TRAIL_COLOR = FIREWORK_CONFIG.SYSTEM.defaultTrailColor;
const CRACKLE_SPARK_COLOR = FIREWORK_CONFIG.SYSTEM.crackleSparkColor;

/**
 * Computes the burst trail lifetime scaling factor from a burst star's maxLife.
 * Linear up to `kneeRatio`, then C1-continuous hyperbolic asymptotic compression
 * toward `maxEffectiveRatio` so extreme 3x-5x+ star lifetimes do not keep trails
 * alive excessively long or saturate the GPU trail ring-buffer.
 */
export function computeBurstTrailLifeRatio(maxLife, burstConfig = FIREWORK_CONFIG.BURST) {
  const baseLife = burstConfig?.baseLife || BURST_LIFE;
  const scaling = burstConfig?.trailLifeScaling || {};
  const baseScale = scaling.baseScale ?? 0.5;
  const minRatio = scaling.minRatio ?? 0.05;
  const kneeRatio = scaling.kneeRatio ?? 1.5;
  const maxEffectiveRatio = scaling.maxEffectiveRatio ?? 2.8;
  const rawRatio = (maxLife || baseLife) / baseLife;

  let effectiveRatio = rawRatio;
  if (rawRatio > kneeRatio) {
    const headroom = Math.max(0.01, maxEffectiveRatio - kneeRatio);
    const excess = rawRatio - kneeRatio;
    effectiveRatio = kneeRatio + headroom * (excess / (excess + headroom));
  }

  return Math.max(minRatio, effectiveRatio * baseScale);
}

// Tái sử dụng vector đệm để triệt tiêu cấp phát heap GC khi phân nhánh Crossette
const _crossetteScratchDir = new THREE.Vector3();
const _crossetteScratchUp = new THREE.Vector3();
const _crossetteScratchRight = new THREE.Vector3();
const _crossetteScratchCrossUp = new THREE.Vector3();
const _crossetteScratchBranchDirs = [
  new THREE.Vector3(),
  new THREE.Vector3(),
  new THREE.Vector3(),
  new THREE.Vector3()
];

// Scratch objects phục vụ render loop Zero-Allocation trong updateBurstParticles
const _waveScratchAxisZ = new THREE.Vector3(0, 0, 1);
const _waveScratchUp = new THREE.Vector3(0, 1, 0);
const _waveScratchVector = new THREE.Vector3(0, 1, 0);
const _waveQuat = new THREE.Quaternion();
const _sharedColorOptions = {
  strobeFreqMultiplier: 1.0,
  isSpiralIgnited: true,
  spiralFlashBonus: 1.0,
  isRingIgnited: true,
  ringFlashBonus: 1.0,
  hasGhostFlare: false,
  profile: null
};
const _scratchBurstColor = { r: 0, g: 0, b: 0 };
const _scratchWaterPos = new THREE.Vector3();
const _scratchSteamVel = new THREE.Vector3();
const _scratchSplashVel = new THREE.Vector3();
const _scratchSplashColor = new THREE.Color();
const _steamColor = new THREE.Color(0xdde5ee);
const _scratchLerpPos = new THREE.Vector3();
const _smokeTrailVel = new THREE.Vector3();
const _smokeTrailColor = new THREE.Color();
const _smokeTrailDefaultColor = new THREE.Color(0xf2f5f8);
const _scratchBurstTrailColor = new THREE.Color();
const _defaultBurstTrailColor = new THREE.Color(
  FIREWORK_CONFIG.BURST?.defaultTrailColor ?? 0xffcf5c
);
const _scratchBurstTrailVel = new THREE.Vector3();
const _whiteColor = new THREE.Color(0xffffff);

export class FireworkSystem {
  constructor(scene, trailSystem, smokeSystem = null, shellPresetFactory = null) {
    this.scene = scene;
    this.trailSystem = trailSystem;
    this.smokeSystem = smokeSystem;
    this.activeFireworks = [];
    this.shellPresetFactory = shellPresetFactory || new ShellPresetFactory();
    this.launchZone = LAUNCH_ZONE_CONFIG;
    this.launchPosition = this.launchZone.center.clone();
    this.autoLaunchEnabled = false;
    this.autoLaunchTimer = 0;
    this.autoLaunchInterval = 3; // seconds between auto launches
    this.shellSequence = 0;
    this.lastSecondBurstAudioTime = 0;
    this.diagnostics = {
      launched: 0,
      bursted: 0,
      shapeFallbacks: 0,
      effectFallbacks: 0,
      warnings: 0,
      lastWarning: 'none'
    };
    this.heightScalingConfig = {
      enabled: true,
      minBurstY: this.launchZone.minBurstY,
      maxBurstY: this.launchZone.maxBurstY,

      sizeMin: 1.05,
      sizeMax: 1.95,

      brightnessMin: 0.9,
      brightnessMax: 1.45,
      sizeCurve: 0.9,
      brightnessCurve: 1.15
    };
    this.instancedShellRenderer = new InstancedShellRenderer(scene);

    // Global Burst Particle System (Option 2)
    this.allocatedMaxBurstParticles = 100000; // Pre-allocate for high particle limits
    this.maxBurstParticles = 6000;
    this.graphicsQualityMultiplier = 1.0;
    this.burstParticles = [];

    this.burstPositionsArray = new Float32Array(this.allocatedMaxBurstParticles * 3);
    this.burstColorsArray = new Float32Array(this.allocatedMaxBurstParticles * 3);
    this.burstSizesArray = new Float32Array(this.allocatedMaxBurstParticles);
    this.burstOpacitiesArray = new Float32Array(this.allocatedMaxBurstParticles);

    this.globalBurstGeometry = new THREE.BufferGeometry();
    this.globalBurstGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(
        this.burstPositionsArray,
        3
      )
    );
    this.globalBurstGeometry.setAttribute(
      'color',
      new THREE.BufferAttribute(
        this.burstColorsArray,
        3
      )
    );
    this.globalBurstGeometry.setAttribute(
      'aSize',
      new THREE.BufferAttribute(
        this.burstSizesArray,
        1
      )
    );
    this.globalBurstGeometry.setAttribute(
      'aOpacity',
      new THREE.BufferAttribute(
        this.burstOpacitiesArray,
        1
      )
    );

    const starHead = createStarHeadMaterial({
      edgeSoftness: renderingConfig.post?.particleEdgeSoftness ?? 0.75,
      usePerParticleAttributes: true
    });
    this.burstUniforms = starHead.uniforms;
    this.globalBurstMaterial = starHead.material;

    this.globalBurstPoints = new THREE.Points(
      this.globalBurstGeometry,
      this.globalBurstMaterial
    );
    this.globalBurstPoints.frustumCulled = false;
    this.globalBurstPoints.layers.enable(LAYER_REFLECTION);
    this.scene.add(this.globalBurstPoints);

    // Global Burst Velocity Lines (Option 1: Directional velocity streak rendering)
    this.burstLinePositionsArray = new Float32Array(
      this.allocatedMaxBurstParticles * 2 * 3
    );
    this.burstLineColorsArray = new Float32Array(
      this.allocatedMaxBurstParticles * 2 * 3
    );

    this.burstLinesGeometry = new THREE.BufferGeometry();
    this.burstLinesPositionsAttr = new THREE.BufferAttribute(
      this.burstLinePositionsArray,
      3
    );
    this.burstLinesColorsAttr = new THREE.BufferAttribute(
      this.burstLineColorsArray,
      3
    );
    this.burstLinesGeometry.setAttribute(
      'position',
      this.burstLinesPositionsAttr
    );
    this.burstLinesGeometry.setAttribute(
      'color',
      this.burstLinesColorsAttr
    );
    this.burstLinesGeometry.setDrawRange(0, 0);

    this.burstLinesMaterial = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.burstLines = new THREE.LineSegments(
      this.burstLinesGeometry,
      this.burstLinesMaterial
    );
    this.burstLines.frustumCulled = false;
    this.burstLines.layers.enable(LAYER_REFLECTION);
    this.scene.add(this.burstLines);

    this.scheduledBursts = [];

    this.burstPositionsAttr = this.globalBurstGeometry.getAttribute('position');
    this.burstColorsAttr = this.globalBurstGeometry.getAttribute('color');
    this.burstSizesAttr = this.globalBurstGeometry.getAttribute('aSize');
    this.burstOpacitiesAttr = this.globalBurstGeometry.getAttribute('aOpacity');
    this.activeShellIdsSet = new Set();

    this.eventSubscriptions = [];
    this.setGraphicsQuality(
      (typeof localStorage !== 'undefined' && localStorage?.getItem)
        ? localStorage.getItem('graphics_quality') || 'medium'
        : 'medium'
    );
    this.eventSubscriptions.push(
      globalEventBus.on(
        'graphics:quality',
        (quality) => {
          this.setGraphicsQuality(quality);
        }
      ),
      globalEventBus.on(
        'firework:clear',
        () => {
          this.clear();
        }
      )
    );
  }

  setParticleEdgeSoftness(value) {
    if (
      this.burstUniforms &&
      this.burstUniforms.uEdgeSoftness
    ) {
      this.burstUniforms.uEdgeSoftness.value = value;
    }
    if (
      this.trailSystem &&
      typeof this.trailSystem.setParticleEdgeSoftness === 'function'
    ) {
      this.trailSystem.setParticleEdgeSoftness(value);
    }
  }

  getParticleEdgeSoftness() {
    return this.burstUniforms?.uEdgeSoftness?.value ??
      renderingConfig.post?.particleEdgeSoftness ??
      0.75;
  }

  setGraphicsQuality(quality) {
    const normalized = (quality === 'low' || quality === 'medium' || quality === 'high')
      ? quality
      : 'medium';
    this.graphicsQuality = normalized;
    const baseMax = FIREWORK_CONFIG.SYSTEM.maxBurstParticles;
    if (normalized === 'low') {
      this.graphicsQualityMultiplier = 0.65;
      this.maxBurstParticles = Math.min(
        this.allocatedMaxBurstParticles,
        Math.round(baseMax * 0.5)
      );
    } else if (normalized === 'high') {
      this.graphicsQualityMultiplier = 1.0;
      this.maxBurstParticles = Math.min(
        this.allocatedMaxBurstParticles,
        Math.round(baseMax * 2.0)
      );
    } else {
      this.graphicsQualityMultiplier = 1.0;
      this.maxBurstParticles = Math.min(
        this.allocatedMaxBurstParticles,
        baseMax
      );
    }
  }

  emitFireworkEvent(type, detail) {
    globalEventBus.emit(type, detail);
  }

  emitDiagnostics() {
    this.emitFireworkEvent('firework:diagnostics', {
      ...this.diagnostics
    });
  }

  registerWarning(message) {
    this.diagnostics.warnings += 1;
    this.diagnostics.lastWarning = message;
    console.warn(message);
    this.emitDiagnostics();
  }

  launchRandom(preset = null, options = {}) {
    const {
      ratioX,
      ratioY,
      ratioZ,
      launchRatioX,
      targetRatioX,
      targetRatioY,
      isTargetedTrajectory,
      sectorId = 'center',
      color,
      angleOffset = 0,
      effectOverrides
    } = options;

    // Nếu preset được truyền vào là tên loại pháo (string), phân giải nó thành object preset
    let resolvedPreset = preset;
    if (typeof preset === 'string') {
      resolvedPreset = this.shellPresetFactory.createPresetByKey(preset);
    }

    // Áp dụng hiệu ứng ghi đè (overrides) trực tiếp từ file cấu hình sequence
    if (effectOverrides && typeof effectOverrides === 'object') {
        if (effectOverrides.textWord) {
          effectOverrides.textPoints = null;
          effectOverrides._glyphCacheKey = null;
        }
        resolvedPreset = { ...resolvedPreset, ...effectOverrides };
        if (effectOverrides.textWord || effectOverrides.textScale || effectOverrides.letterSpacing) {
          resolvedPreset.textPoints = null;
          resolvedPreset._glyphCacheKey = null;
        }
      }

    const shellPreset = this.shellPresetFactory.validatePreset(resolvedPreset ?? this.shellPresetFactory.randomPreset());
    const shellId = ++this.shellSequence;

    const isTargeted = Boolean(isTargetedTrajectory || launchRatioX !== undefined || targetRatioX !== undefined);
    const launchRx = launchRatioX !== undefined ? launchRatioX : (ratioX ?? Math.random());
    const launchRz = ratioZ !== undefined ? ratioZ : (isTargeted ? 0.5 : Math.random());
    const position = this.resolveLaunchPosition(launchRx, launchRz, sectorId);

    let targetHeight;
    let velocity;
    let targetPos = null;

    if (isTargeted) {
      const targetRx = targetRatioX !== undefined ? targetRatioX : (ratioX !== undefined ? ratioX : launchRx);
      const targetRy = targetRatioY !== undefined ? targetRatioY : ratioY;
      targetPos = this.resolveBurstPosition(targetRx, targetRy, launchRz, sectorId);
      targetHeight = targetPos.y;

      const gravity = Math.abs(FIREWORK_CONFIG.GRAVITY);
      const deltaY = Math.max(0, targetHeight - position.y);
      if (deltaY < 0.05) {
        velocity = new THREE.Vector3(0, 0, 0);
      } else {
        const timeToApex = Math.sqrt((2 * deltaY) / gravity);
        const vy = Math.sqrt(2 * gravity * deltaY);
        const vx = (targetPos.x - position.x) / timeToApex;
        const vz = (targetPos.z - position.z) / timeToApex;
        velocity = new THREE.Vector3(vx, vy, vz);
      }
    } else {
      targetHeight = this.resolveBurstHeight(shellPreset, ratioY);
      velocity = this.resolveLaunchVelocity(targetHeight, angleOffset);
    }

    // Tự động thu nhỏ kích thước pháo nếu nổ ở độ cao thấp (càng thấp càng bé)
    const normalizedHeight = THREE.MathUtils.clamp(
      (targetHeight - this.launchZone.minBurstY) / Math.max(this.launchZone.maxBurstY - this.launchZone.minBurstY, 1),
      0, 1
    );
    // Độ cao tối thiểu (0.0) -> size 60%, độ cao tối đa (1.0) -> size 100%
    const heightScale = THREE.MathUtils.lerp(0.6, 1.0, normalizedHeight);
    shellPreset.shellSize = (shellPreset.shellSize ?? 1) * heightScale;

    const isCustomColor = Boolean(color)
      || Boolean(effectOverrides?.color)
      || Boolean(shellPreset.hasCustomColor)
      || Boolean(shellPreset.customColor);
    shellPreset.hasCustomColor = isCustomColor;

    const rawSmokeColor = effectOverrides?.smokeColor ?? shellPreset.smokeColor;
    const isCustomSmokeColor = Boolean(
      (effectOverrides?.customSmokeColor ?? shellPreset.customSmokeColor)
      && rawSmokeColor
    );
    shellPreset.customSmokeColor = isCustomSmokeColor;
    if (isCustomSmokeColor) {
      shellPreset.smokeColor = rawSmokeColor;
    } else {
      delete shellPreset.smokeColor;
    }
    const finalSmokeColorHex = isCustomSmokeColor
      ? new THREE.Color(rawSmokeColor).getHex()
      : undefined;

    const finalColorHex = color
      ? color
      : (shellPreset.color ? shellPreset.color : FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)]);
    const finalColor = new THREE.Color(finalColorHex);

    const hasNoBurst = (Array.isArray(shellPreset.effects) && shellPreset.effects.includes('no-burst'))
      || Boolean(shellPreset['no-burst']);
    const isInstant = Boolean(shellPreset.instantBurst) || hasNoBurst;

    const launchDir = velocity && velocity.lengthSq() > 0.001
      ? velocity.clone().normalize()
      : new THREE.Vector3(0, 1, 0);

    if (isInstant) {
      this.emitFireworkEvent(
        'firework:launch',
        {
          shellId,
          shellType: shellPreset.shellType ?? shellPreset.shapeType,
          shapeType: shellPreset.shapeType,
          effectType: shellPreset.effectType ?? 'standard',
          colorHex: finalColor.getHex(),
          hasCustomColor: isCustomColor,
          hasCustomSmokeColor: isCustomSmokeColor,
          smokeColorHex: finalSmokeColorHex,
          sound: shellPreset.sound || null,
          position: {
            x: position.x,
            y: position.y,
            z: position.z
          },
          velocity: {
            x: velocity.x,
            y: velocity.y,
            z: velocity.z
          },
          direction: {
            x: launchDir.x,
            y: launchDir.y,
            z: launchDir.z
          },
          intensity: 0.2 + ((shellPreset.shellSize ?? 1) / 6) * 0.45
        }
      );

      const burstPos = targetPos ? targetPos.clone() : new THREE.Vector3(
        position.x,
        targetHeight,
        position.z
      );
      const isBouquet = this.isBouquetShell(shellPreset);
      const isMultiNested = Boolean(
        shellPreset.multiNested
        || shellPreset.preset === 'multi_nested'
        || shellPreset.preset === 'multiNested'
        || (Array.isArray(shellPreset.stages) && shellPreset.stages.length > 0)
      );

      if (isBouquet) {
        const burstDir = velocity && velocity.lengthSq() > 0.001
          ? velocity.clone().normalize()
          : new THREE.Vector3(0, 1, 0);
        this.triggerBouquetBurst(
          burstPos,
          finalColor,
          shellPreset,
          shellId,
          burstDir,
          velocity
        );
      } else if (isMultiNested) {
        this.triggerMultiNestedBurst(
          burstPos,
          finalColor,
          shellPreset,
          shellId
        );
      } else {
        this.createBurst(
          burstPos,
          finalColor,
          shellPreset.shapeType ?? shellPreset.shape ?? 'willow',
          shellPreset,
          shellId
        );
      }
      this.diagnostics.bursted += 1;

      for (const warning of shellPreset.__contract?.warnings ?? []) {
        this.registerWarning(`[Shell ${shellId}] ${warning}`);
      }

      this.emitDiagnostics();

      const shellSizeVal = shellPreset.shellSize ?? 1;
      const normalizedEnergy = 0.35 + ((shellSizeVal - 1) / 5) * 0.65;
      const isStrobeManual = (Array.isArray(shellPreset.effects) && shellPreset.effects.includes('strobe'))
        || shellPreset.effectType === 'strobe'
        || Boolean(shellPreset.strobe);
      const isDyingEmberManual = Boolean(shellPreset.isDyingEmber);
      const instantLifeMul = (shellPreset?.starLifeMultiplier !== undefined && !isNaN(Number(shellPreset.starLifeMultiplier)))
        ? Math.max(0.01, Number(shellPreset.starLifeMultiplier))
        : 1.0;
      const hasBurstSmoke = !hasNoBurst && (
        (Array.isArray(shellPreset.effects) && shellPreset.effects.some(
          (e) => (typeof e === 'object' && e !== null ? (e.type || e.key) : e) === 'burst-smoke'
        ))
        || Boolean(shellPreset['burst-smoke'])
        || Boolean(shellPreset.burstSmoke)
      );

      this.emitFireworkEvent(
        'firework:burst',
        {
          shellId,
          shellType: shellPreset.shellType ?? shellPreset.shapeType,
          shapeType: shellPreset.shapeType,
          effectType: shellPreset.effectType,
          effects: shellPreset.effects,
          hasBurstSmoke,
          burstSmoke: hasBurstSmoke,
          sound: shellPreset.sound || null,
          noBurstSound: hasNoBurst || Boolean(shellPreset.noBurstSound),
          colorHex: finalColor.getHex(),
          hasCustomSmokeColor: isCustomSmokeColor,
          smokeColorHex: finalSmokeColorHex,
          position: {
            x: burstPos.x,
            y: burstPos.y,
            z: burstPos.z
          },
          intensity: normalizedEnergy,
          duration: 1.25 + normalizedEnergy * 1.1,
          particleLife: BURST_LIFE * (isDyingEmberManual ? 2.0 : 1.0) * instantLifeMul,
          isStrobe: isStrobeManual
        }
      );
      return;
    }

    const shell = this.createShell(
      position,
      velocity,
      targetHeight,
      finalColor,
      shellPreset,
      shellId
    );
    this.activeFireworks.push(shell);
    this.diagnostics.launched += 1;

    for (const warning of shellPreset.__contract?.warnings ?? []) {
      this.registerWarning(`[Shell ${shellId}] ${warning}`);
    }

    this.emitDiagnostics();

    this.emitFireworkEvent(
      'firework:launch',
      {
        shellId,
        shellType: shell.shellType,
        shapeType: shell.shapeType,
        effectType: shellPreset.effectType ?? 'standard',
        colorHex: finalColor.getHex(),
        hasCustomColor: isCustomColor,
        hasCustomSmokeColor: isCustomSmokeColor,
        smokeColorHex: finalSmokeColorHex,
        sound: shellPreset.sound || null,
        position: {
          x: position.x,
          y: position.y,
          z: position.z
        },
        velocity: {
          x: velocity.x,
          y: velocity.y,
          z: velocity.z
        },
        direction: {
          x: launchDir.x,
          y: launchDir.y,
          z: launchDir.z
        },
        intensity: 0.2 + ((shellPreset.shellSize ?? 1) / 6) * 0.45
      }
    );
  }

  getLaunchZone() {
    return {
      center: this.launchZone.center.clone(),
      launchRadiusX: this.launchZone.launchRadiusX,
      launchRadiusZ: this.launchZone.launchRadiusZ,
      noEntryHalfWidth: this.launchZone.noEntryHalfWidth,
      noEntryHalfDepth: this.launchZone.noEntryHalfDepth,
      boundaryPadding: this.launchZone.boundaryPadding,
      minBurstY: this.launchZone.minBurstY,
      maxBurstY: this.launchZone.maxBurstY
    };
  }

  resolveLaunchPosition(ratioX, ratioZ, sectorId = 'center') {
    const rx = ratioX ?? Math.random();
    const rz = ratioZ ?? Math.random();

    let sector;
    if (sectorId && this.launchZone.sectors) {
      sector = this.launchZone.sectors.find(s => s.id === sectorId);
    }
    if (!sector && this.launchZone.sectors) {
      sector = this.launchZone.sectors.find(s => s.id === 'center') || this.launchZone.sectors[0];
    }

    const minAngle = sector ? sector.minAngle : Math.PI / 4;
    const maxAngle = sector ? sector.maxAngle : 3 * Math.PI / 4;

    // Left (maxAngle) to Right (minAngle) mapping: rx = 0 means left, rx = 1 means right
    const baseAngle = maxAngle - rx * (maxAngle - minAngle);
    this._lastLaunchAngle = baseAngle;

    // The starting position (launchZone.center) IS the center of the arc.
    const arcRadius = this.launchZone.arcRadius || 360;

    // Thickness of the arc (spread in depth)
    const thicknessOffset = (rz - 0.5) * this.launchZone.launchRadiusZ * 2;
    const finalRadius = arcRadius + thicknessOffset;

    // Position on the arc relative to the center
    const x = finalRadius * Math.cos(baseAngle);
    const z = -finalRadius * Math.sin(baseAngle); // negative Z because it curves into the screen

    return this.launchZone.center.clone().add(new THREE.Vector3(x, 0, z));
  }

  resolveBurstPosition(ratioX, ratioY, ratioZ, sectorId = 'center') {
    const rx = ratioX ?? 0.5;
    const rz = ratioZ ?? 0.5;

    let sector;
    if (sectorId && this.launchZone.sectors) {
      sector = this.launchZone.sectors.find((s) => s.id === sectorId);
    }
    if (!sector && this.launchZone.sectors) {
      sector = this.launchZone.sectors.find((s) => s.id === 'center') || this.launchZone.sectors[0];
    }

    const minAngle = sector ? sector.minAngle : Math.PI / 4;
    const maxAngle = sector ? sector.maxAngle : (3 * Math.PI) / 4;
    const baseAngle = maxAngle - rx * (maxAngle - minAngle);

    const arcRadius = this.launchZone.arcRadius || 360;
    const thicknessOffset = (rz - 0.5) * this.launchZone.launchRadiusZ * 2;
    const finalRadius = arcRadius + thicknessOffset;

    const x = finalRadius * Math.cos(baseAngle);
    const z = -finalRadius * Math.sin(baseAngle);
    const y = this.resolveBurstHeight(null, ratioY);

    return this.launchZone.center.clone().add(new THREE.Vector3(x, 0, z)).setY(y);
  }

  resolveBurstHeight(preset = null, ratioY) {
    if (ratioY !== undefined) {
      return Math.max(
        this.launchZone.minBurstY,
        THREE.MathUtils.lerp(this.launchZone.minBurstY, this.launchZone.maxBurstY, ratioY)
      );
    }

    const randomMinY = this.launchZone.randomMinBurstY ?? 75;
    const presetSize = Math.max(1, Math.min(6, preset?.shellSize ?? 1));
    const sizeT = (presetSize - 1) / 5;
    const baseHeight = THREE.MathUtils.lerp(randomMinY, this.launchZone.maxBurstY, 0.42 + sizeT * 0.32);
    const jitter = THREE.MathUtils.lerp(16, 28, sizeT);

    return THREE.MathUtils.clamp(baseHeight + (Math.random() - 0.5) * jitter, randomMinY, this.launchZone.maxBurstY);
  }

  resolveLaunchVelocity(burstHeight, angleOffset = 0) {
    const gravity = Math.abs(FIREWORK_CONFIG.GRAVITY); // Trọng lực được định nghĩa là 30 trong update()
    const groundY = this.launchZone.center.y;
    const h = Math.max(burstHeight - groundY, 0);
    if (h < 0.05) {
      return new THREE.Vector3(0, 0, 0);
    }

    // Tính vận tốc v = sqrt(2gh). Nhân thêm 1.02 để pháo hoa khi đến điểm nổ vẫn còn một chút đà bay lên.
    const launchSpeedY = Math.sqrt(2 * gravity * h) * 1.02;

    const normalizedHeight = THREE.MathUtils.clamp(
      (burstHeight - this.launchZone.minBurstY) / Math.max(this.launchZone.maxBurstY - this.launchZone.minBurstY, 1),
      0,
      1
    );
    const lateralSpread = THREE.MathUtils.lerp(5, 9, 1 - normalizedHeight);

    // Fan out effect based on the arc position (shoot outwards from center)
    const baseAngle = this._lastLaunchAngle || (Math.PI / 2);
    const forwardSpeed = 20;

    // Vận tốc tạt nghiêng theo angleOffset (tính bằng tan(angleOffset) với ngưỡng an toàn tối đa 85 độ)
    const maxTiltRad = 85 * (Math.PI / 180);
    const safeAngle = THREE.MathUtils.clamp(
      angleOffset,
      -maxTiltRad,
      maxTiltRad
    );
    const tiltLateral = launchSpeedY * Math.tan(safeAngle);

    const vx = forwardSpeed * Math.cos(baseAngle) +
      tiltLateral * Math.sin(baseAngle) +
      (Math.random() - 0.5) * lateralSpread;
    const vy = launchSpeedY;
    const vz = -forwardSpeed * Math.sin(baseAngle) +
      tiltLateral * Math.cos(baseAngle) +
      (Math.random() - 0.5) * lateralSpread;

    return new THREE.Vector3(
      vx,
      vy,
      vz
    );
  }

  pickFireworkShape() {
    const roll = Math.random();

    if (roll < 0.48) return 'sphere';
    if (roll < 0.68) return 'ring';
    if (roll < 0.86) return 'heart';
    if (roll < 0.94) return 'willow';
    if (roll < 0.985) return 'star';
    return 'lightning';
  }

  createShell(position, velocity, burstHeight, color, preset = null, shellId = null) {
    const shellShape = preset?.shapeType ?? preset?.shape ?? this.pickFireworkShape();
    return new ShellEntity({
      shellId,
      position,
      velocity,
      burstHeight,
      color,
      shape: shellShape,
      shellType: preset?.shellType ?? preset?.preset ?? shellShape,
      shapeType: preset?.shapeType ?? preset?.shape ?? shellShape,
      preset
    });
  }

  isBouquetShell(preset) {
    if (!preset) return false;

    const type = (preset.shellType || preset.type || preset.preset || '').toLowerCase();
    if (
      type === 'weepingwillowarch'
      || preset.shapeType === 'willow-arch'
      || type === 'sparklingcometbranches'
      || type === 'sparkling_comet_branches'
      || preset.shapeType === 'sparkling-branches'
      || preset.dynamicsType === 'sparkling-branch-comet'
    ) {
      return true;
    }

    // If shapeType or dynamicsType is explicitly set away from bouquet, respect composition authority
    if (
      preset.shapeType
      && preset.shapeType !== 'upward-spray'
      && preset.dynamicsType
      && preset.dynamicsType !== 'bouquet-comet'
    ) {
      return false;
    }

    return (
      preset.dynamicsType === 'bouquet-comet'
      || preset.dynamics === 'bouquet-comet'
      || preset.shapeType === 'upward-spray'
      || type === 'bouquet'
      || type === 'bouquetcomet'
      || type === 'bouquetcometsphere'
      || type === 'bouquetv2'
      || type === 'bouquetv2multicolor'
    );
  }

  triggerBouquetBurst(
    burstPosition,
    color,
    preset,
    shellId,
    burstDirection = null,
    parentVelocity = null
  ) {
    const shellType = (preset?.shellType || preset?.type || preset?.preset || '').toLowerCase();

    // Xác định hướng nổ từ hướng bay của pháo mẹ
    const defaultUp = new THREE.Vector3(0, 1, 0);
    const effectiveDir = new THREE.Vector3(0, 1, 0);
    let hasDirection = false;

    if (burstDirection && burstDirection.lengthSq() > 0.001) {
      effectiveDir.copy(burstDirection);
      const horizSq = effectiveDir.x * effectiveDir.x + effectiveDir.z * effectiveDir.z;
      // Nếu pháo bay gần như thẳng đứng và đã qua đỉnh rơi xuống, giữ hướng nổ hướng lên trời
      if (horizSq < 0.04 && effectiveDir.y <= 0) {
        effectiveDir.set(0, 1, 0);
      } else if (effectiveDir.y < -0.25) {
        // Tránh để chùm comet chĩa thẳng xuống đất
        effectiveDir.y = -0.25;
        effectiveDir.normalize();
      }
      hasDirection = true;
    }

    const orientQuat = new THREE.Quaternion();
    if (hasDirection) {
      orientQuat.setFromUnitVectors(defaultUp, effectiveDir);
    }

    if (
      shellType === 'weepingwillowarch'
      || preset?.shapeType === 'willow-arch'
    ) {
      const clusterCount = 6 + Math.floor(Math.random() * 4); // 6 to 9 distinct arching comet stars
      const horizLen = Math.hypot(effectiveDir.x, effectiveDir.z);
      const burstAzimuth = (hasDirection && horizLen > 0.15)
        ? Math.atan2(effectiveDir.x, effectiveDir.z)
        : Math.random() * Math.PI * 2;

      for (let i = 0; i < clusterCount; i++) {
        const subColor = color.clone();
        const t = i / Math.max(1, clusterCount - 1);

        // Forward reach & height: tight compact arch with small horizontal spread and slow graceful downward cascade
        const fwdSpeed = 4.0 + t * 7.5 + (Math.random() - 0.5) * 1.0;
        const upSpeed = 8.0 + t * 11.0 + (Math.random() - 0.5) * 1.0;
        const sideSpeed = (Math.random() - 0.5) * 1.2;

        const vx = Math.sin(burstAzimuth) * fwdSpeed + Math.cos(burstAzimuth) * sideSpeed;
        const vz = Math.cos(burstAzimuth) * fwdSpeed - Math.sin(burstAzimuth) * sideSpeed;
        const vy = upSpeed;

        const velocity = new THREE.Vector3(
          vx,
          vy,
          vz
        );

        if (parentVelocity) {
          velocity.addScaledVector(parentVelocity, 0.12);
        }

        const targetHeight = burstPosition.y + 1000;
        const subPreset = this.shellPresetFactory.basePreset(0.65);
        subPreset.isBouquetComet = true;
        subPreset.thickTrail = true;
        subPreset.noBurst = true;
        subPreset.gravityScale = 0.52; // Reduced gravity to fall slowly and float gently
        subPreset.starLife = 4000 + Math.random() * 800; // 4.0s - 4.8s extended lifespan for slow graceful cascade
        subPreset.trailLifeMultiplier = 1.05;
        subPreset.trailChance = 1.0;
        subPreset.color = color.getHex();

        const parentEffects = Array.isArray(preset?.effects) ? preset.effects : [];
        const isStrobe = Boolean(preset?.strobe)
          || parentEffects.includes('strobe')
          || parentEffects.includes('white-strobe')
          || parentEffects.includes('glitter-strobe')
          || preset?.effectType === 'glitter-strobe'
          || preset?.effectType === 'falling-comets-glitter';

        subPreset.strobe = isStrobe;
        if (isStrobe) {
          subPreset.effects = ['strobe'];
          subPreset.effectType = 'falling-comets-glitter';
        }

        const subShell = this.createShell(
          burstPosition.clone(),
          velocity,
          targetHeight,
          subColor,
          subPreset,
          shellId + '-arch-' + i
        );

        this.activeFireworks.push(subShell);
        this.diagnostics.launched += 1;
      }
      return;
    }

    if (
      shellType === 'sparklingcometbranches'
      || shellType === 'sparkling_comet_branches'
      || preset?.shapeType === 'sparkling-branches'
    ) {
      const numBranches = preset?.branchCount ?? (5 + Math.floor(Math.random() * 2));
      const cometsPerBranch = preset?.cometsPerBranch ?? (4 + Math.floor(Math.random() * 2));
      const baseRotationAngle = Math.random() * Math.PI * 2;

      for (let b = 0; b < numBranches; b++) {
        const branchAzimuth = baseRotationAngle + (b / numBranches) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
        // Phân bổ đa tầng góc bắn 3D: từ ngang (-0.1 rad), xiên trung (0.28 rad) đến vút cao (0.65 rad)
        const tier = b % 3;
        const basePitch = tier === 0 ? 0.62 : (tier === 1 ? 0.28 : -0.08);
        const branchPitch = basePitch + (Math.random() - 0.5) * 0.12;

        const branchDir = new THREE.Vector3(
          Math.cos(branchAzimuth) * Math.cos(branchPitch),
          Math.sin(branchPitch),
          Math.sin(branchAzimuth) * Math.cos(branchPitch)
        ).normalize();

        const u = Math.abs(branchDir.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
        const right = new THREE.Vector3().crossVectors(branchDir, u).normalize();
        const up = new THREE.Vector3().crossVectors(right, branchDir).normalize();

        for (let c = 0; c < cometsPerBranch; c++) {
          const subColor = color.clone().offsetHSL(
            (Math.random() - 0.5) * 0.04,
            (Math.random() - 0.5) * 0.08,
            (Math.random() - 0.5) * 0.12
          );

          // Xòe nón rộng hơn cho các tia trong từng hướng
          const coneAngle = 0.04 + Math.random() * 0.12;
          const coneAzimuth = Math.random() * Math.PI * 2;
          // Tốc độ bung tỏa nhanh, dứt khoát và uy lực
          const speed = 78 + Math.random() * 34;

          const cometDir = branchDir.clone()
            .addScaledVector(right, Math.cos(coneAzimuth) * Math.sin(coneAngle))
            .addScaledVector(up, Math.sin(coneAzimuth) * Math.sin(coneAngle))
            .normalize();

          const velocity = cometDir.multiplyScalar(speed);
          if (parentVelocity) {
            velocity.addScaledVector(parentVelocity, 0.18);
          }

          const targetHeight = burstPosition.y + 950;
          const subPreset = this.shellPresetFactory.basePreset(0.55);
          subPreset.shellType = 'sparklingCometBranchChild';
          subPreset.isBouquetComet = true;
          subPreset.sparkleAtEnd = true;
          subPreset.thinTrail = true;
          subPreset.launchTrail = true;
          subPreset.noBurst = true;
          subPreset.strobe = false;
          subPreset.gravityScale = 0.52;
          subPreset.starLife = 1800 + Math.random() * 500;
          subPreset.trailLifeMultiplier = 0.85;
          subPreset.trailChance = 1.0;
          subPreset.color = subColor.getHex();

          const subShell = this.createShell(
            burstPosition.clone(),
            velocity,
            targetHeight,
            subColor,
            subPreset,
            shellId + '-branch-' + b + '-comet-' + c
          );

          this.activeFireworks.push(subShell);
          this.diagnostics.launched += 1;
        }
      }
      return;
    }

    if (
      shellType === 'bouquet'
      || shellType === 'bouquetcomet'
      || shellType === 'bouquetcometsphere'
    ) {
      let clusterCount;
      if (shellType === 'bouquetcometsphere') {
        const cfg = FIREWORK_CONFIG.BOUQUET.cometSphere;
        clusterCount = cfg.clusterCountMin + Math.floor(
          Math.random() * (
            cfg.clusterCountMax - cfg.clusterCountMin + 1
          )
        );
      } else {
        const cfg = FIREWORK_CONFIG.BOUQUET.default;
        clusterCount = cfg.clusterCountMin + Math.floor(
          Math.random() * (
            cfg.clusterCountMax - cfg.clusterCountMin + 1
          )
        );
      }

      for (let i = 0; i < clusterCount; i++) {
        const colorHex = (
          shellType === 'bouquetcomet'
          || shellType === 'bouquetcometsphere'
        )
          ? color.getHex()
          : FIREWORK_COLORS[
          Math.floor(
            Math.random() * FIREWORK_COLORS.length
          )
          ];
        const subColor = new THREE.Color(colorHex);

        let vx, vy, vz;

        if (shellType === 'bouquetcometsphere') {
          // Use Fibonacci sphere for a perfectly even and clear spherical shell
          const t = (i + 0.5) / clusterCount;
          const phi = Math.acos(1 - 2 * t);
          const theta = Math.PI * (1 + Math.sqrt(5)) * i;

          // Use a mostly uniform speed with very slight jitter to maintain the spherical shape
          const speed = 55 + Math.random() * 5;

          vx = Math.cos(theta) * Math.sin(phi) * speed;
          vy = Math.cos(phi) * speed;
          vz = Math.sin(theta) * Math.sin(phi) * speed;
        } else if (hasDirection) {
          // Chùm nón định hướng theo vector bay của pháo mẹ
          const speed = 35 + Math.random() * 45;
          const angleCone = 0.05 + Math.random() * 0.65;
          const angleAzimuth = Math.random() * Math.PI * 2;

          const localDir = new THREE.Vector3(
            Math.sin(angleCone) * Math.cos(angleAzimuth),
            Math.cos(angleCone),
            Math.sin(angleCone) * Math.sin(angleAzimuth)
          );
          localDir.applyQuaternion(orientQuat);

          vx = localDir.x * speed;
          vy = localDir.y * speed;
          vz = localDir.z * speed;
        } else {
          // Upward spray with higher height variance
          const speed = 25 + Math.random() * 50;
          const angleY = Math.random() * Math.PI / 2.2;
          const angleXZ = Math.random() * Math.PI * 2;

          vx = Math.sin(angleY) * Math.cos(angleXZ) * speed;
          vz = Math.sin(angleY) * Math.sin(angleXZ) * speed;
          vy = (Math.cos(angleY) * speed + 30) * (0.75 + Math.random() * 0.5);
        }

        const velocity = new THREE.Vector3(
          vx,
          vy,
          vz
        );

        // Kế thừa quán tính vận tốc từ pháo mẹ
        if (parentVelocity) {
          const momentumScale = shellType === 'bouquetcometsphere' ? 0.25 : 0.35;
          velocity.addScaledVector(parentVelocity, momentumScale);
        }

        const targetHeight = burstPosition.y + 1000; // rely on peak height (velocity.y <= 0) to burst

        let subPreset;
        if (
          shellType === 'bouquetcomet'
          || shellType === 'bouquetcometsphere'
        ) {
          subPreset = this.shellPresetFactory.basePreset(0.5);
          subPreset.noBurst = true;
          subPreset.shellType = 'floral-child';
          subPreset.isBouquetComet = true;
          subPreset.thickTrail = true;
          const baseStarLife = shellType === 'bouquetcometsphere'
            ? FIREWORK_CONFIG.BOUQUET.cometSphere.starLife
            : FIREWORK_CONFIG.BOUQUET.default.starLife;
          subPreset.starLife = baseStarLife * (0.8 + Math.random() * 0.4);
          subPreset.trailChance = 1.0;
        } else {
          subPreset = this.shellPresetFactory.glitterStrobeShell(0.45); // smaller sparkling spheres
          subPreset.color = colorHex;
          subPreset.shellType = 'floral-child';
          subPreset.particleCountMultiplier = 0.5; // save FPS
          if (subPreset.starLife) {
            subPreset.starLife = subPreset.starLife * (0.75 + Math.random() * 0.5);
          }
          subPreset.trailChance = FIREWORK_CONFIG.BOUQUET.default.trailChance;
        }

        const subShell = this.createShell(
          burstPosition.clone(),
          velocity,
          targetHeight,
          subColor,
          subPreset,
          shellId + '-c' + i
        );

        this.activeFireworks.push(subShell);
        this.diagnostics.launched += 1;
      }
    } else if (
      shellType === 'bouquetv2'
      || shellType === 'bouquetv2multicolor'
    ) {
      const cfg = FIREWORK_CONFIG.BOUQUET.v2;
      const clusterCount = cfg.clusterCountMin + Math.floor(
        Math.random() * (
          cfg.clusterCountMax - cfg.clusterCountMin + 1
        )
      );
      const colorMode = preset?.colorMode ?? 'parent';

      for (let i = 0; i < clusterCount; i++) {
        const colorHex = colorMode === 'random'
          ? FIREWORK_COLORS[
          Math.floor(
            Math.random() * FIREWORK_COLORS.length
          )
          ]
          : color.getHex();
        const subColor = new THREE.Color(colorHex);

        let vx, vy, vz;
        if (hasDirection) {
          const speed = 40 + Math.random() * 35;
          const angleCone = 0.05 + Math.random() * 0.72;
          const angleAzimuth = Math.random() * Math.PI * 2;

          const localDir = new THREE.Vector3(
            Math.sin(angleCone) * Math.cos(angleAzimuth),
            Math.cos(angleCone),
            Math.sin(angleCone) * Math.sin(angleAzimuth)
          );
          localDir.applyQuaternion(orientQuat);

          vx = localDir.x * speed;
          vy = localDir.y * speed;
          vz = localDir.z * speed;
        } else {
          const speed = 40 + Math.random() * 35; // Wider spread
          const angleY = Math.random() * Math.PI / 2.2;
          const angleXZ = Math.random() * Math.PI * 2;

          vx = Math.sin(angleY) * Math.cos(angleXZ) * speed;
          vz = Math.sin(angleY) * Math.sin(angleXZ) * speed;
          vy = Math.cos(angleY) * speed + 38; // Upward boost
        }

        const velocity = new THREE.Vector3(
          vx,
          vy,
          vz
        );

        if (parentVelocity) {
          velocity.addScaledVector(parentVelocity, 0.3);
        }

        const targetHeight = burstPosition.y + 1000;

        const subPreset = this.shellPresetFactory.glitterStrobeShell(0.5);
        subPreset.color = colorHex;
        subPreset.shellType = 'floral-child';
        subPreset.particleCountMultiplier = cfg.particleCountMultiplier; // More glitter particles
        subPreset.launchTrail = true; // Enable trails for children for maximum sparkles
        subPreset.trailChance = cfg.trailChance;

        const subShell = this.createShell(
          burstPosition.clone(),
          velocity,
          targetHeight,
          subColor,
          subPreset,
          shellId + '-c2-' + i
        );

        this.activeFireworks.push(subShell);
        this.diagnostics.launched += 1;
      }
    }
  }

  triggerTadpoleBurstShell(
    burstPosition,
    color,
    preset,
    shellId,
    burstDirection = null,
    parentVelocity = null
  ) {
    const burstCfg = FIREWORK_CONFIG.COMET_TADPOLE?.burstShell || {};
    const countMin = burstCfg.clusterCountMin || 18;
    const countMax = burstCfg.clusterCountMax || 26;
    const clusterCount = preset?.clusterCount
      ?? (countMin + Math.floor(Math.random() * (countMax - countMin + 1)));
    const speedMin = burstCfg.burstSpeedMin || 45.0;
    const speedMax = burstCfg.burstSpeedMax || 68.0;
    const childStarLife = burstCfg.childStarLife || 2.2;
    const gravityScale = burstCfg.gravityScale || 0.45;

    for (let i = 0; i < clusterCount; i++) {
      // Fibonacci sphere distribution for uniform 3D spherical dispersion
      const t = (i + 0.5) / clusterCount;
      const phi = Math.acos(1 - 2 * t);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;

      let outwardDir = new THREE.Vector3(
        Math.cos(theta) * Math.sin(phi),
        Math.cos(phi),
        Math.sin(theta) * Math.sin(phi)
      ).normalize();

      // Tránh để tia phóng thẳng xuống đất
      if (outwardDir.y < -0.32) {
        outwardDir.y = -0.32;
        outwardDir.normalize();
      }

      const speed = speedMin + Math.random() * (speedMax - speedMin);
      const childVel = outwardDir.multiplyScalar(speed);
      if (parentVelocity) {
        childVel.addScaledVector(parentVelocity, 0.15);
      }

      const effectiveTadpoleColor = preset?.tadpoleColor
        ? new THREE.Color(preset.tadpoleColor)
        : color;
      const childColor = effectiveTadpoleColor.clone().offsetHSL(
        (Math.random() - 0.5) * 0.06,
        0.05,
        0.08
      );

      const childPreset = {
        shellType: 'comet_tadpole_burst',
        dynamicsType: 'tadpole-spiral',
        isTadpole: true,
        tadpoleColor: preset?.tadpoleColor || null,
        tadpoleFlurryColor: preset?.tadpoleFlurryColor || preset?.tadpoleColor || null,
        maxDecayTime: childStarLife * (0.85 + Math.random() * 0.3),
        gravityScale,
        thickTrail: false,
        thinTrail: true,
        launchTrail: true,
        burstSmoke: false,
        noSmoke: true,
        launchSmoke: false
      };

      globalEventBus.emit(
        'comet:spawn',
        {
          position: burstPosition.clone(),
          velocity: childVel,
          color: childColor,
          preset: childPreset
        }
      );
    }

    if (this.trailSystem && typeof this.trailSystem.spawnEffectSpark === 'function') {
      for (let s = 0; s < 36; s++) {
        const sparkPos = burstPosition.clone().add(
          new THREE.Vector3(
            (Math.random() - 0.5) * 4.5,
            (Math.random() - 0.5) * 4.5,
            (Math.random() - 0.5) * 4.5
          )
        );
        this.trailSystem.spawnEffectSpark(
          sparkPos,
          color,
          true,
          null,
          Math.random() * 1000,
          0.60 + Math.random() * 0.35,
          false
        );
      }
    }
  }

  spawnBurstParticleArrowSparks(p, parentFade = 1.0) {
    if (!this.trailSystem || typeof this.trailSystem.spawnTrailParticle !== 'function') return;

    const v = p.velocity;
    const speed = v.length();
    if (speed < 0.8) return;

    const dir = v.clone().normalize();
    const upVec = Math.abs(dir.y) > 0.88 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const rightVec = new THREE.Vector3().crossVectors(dir, upVec).normalize();
    const forwardVec = new THREE.Vector3().crossVectors(rightVec, dir).normalize();

    const tadpoleCfg = FIREWORK_CONFIG.COMET_TADPOLE || {};
    const sizeScale = p?.tadpoleSizeScale ?? 1.0;
    const densityScale = p?.tadpoleDensityScale ?? 1.0;
    const deflectionScale = p?.tadpoleDeflectionScale ?? 1.0;

    const standoffDist = tadpoleCfg.standoffDistance ?? 0.25;
    const spawnPos = p.position.clone().addScaledVector(
      dir,
      -standoffDist
    );
    const brightness = (tadpoleCfg.sparkBrightnessMultiplier ?? 4.2) * parentFade * (0.85 + 0.3 * Math.random());
    const baseCount = 1 + (Math.random() < 0.45 ? 1 : 0);
    const count = Math.max(1, Math.round(baseCount * densityScale));
    const isStrobe = Boolean(p.isStrobe || (Array.isArray(p.effects) && p.effects.includes('strobe')));
    const speedMin = (tadpoleCfg.arrowSpeedMin ?? 14.0) * sizeScale;
    const speedMax = (tadpoleCfg.arrowSpeedMax ?? 24.0) * sizeScale;
    const needleDrag = tadpoleCfg.needleDragScale ?? 0.65;
    const collarRMin = (tadpoleCfg.collarRadiusMin ?? 0.55) * sizeScale * 0.85;
    const collarRMax = (tadpoleCfg.collarRadiusMax ?? 2.6) * sizeScale * 0.85;
    const collarBackMin = (tadpoleCfg.collarBackMin ?? 0.45) * sizeScale;
    const collarBackMax = (tadpoleCfg.collarBackMax ?? 2.2) * sizeScale;
    const coneMinRad = tadpoleCfg.arrowConeMinRad ?? 0.14;
    const coneMaxRad = tadpoleCfg.arrowConeMaxRad ?? 0.38;

    // Hot incandescent flash right at the core/origin of the feathered arrow collar
    const tadpoleColorObj = p.tadpoleColor ? new THREE.Color(p.tadpoleColor) : p.baseColor;
    const centerBrightness = (tadpoleCfg.centerCoreBrightness ?? 7.5) * parentFade * Math.min(1.4, Math.max(0.7, sizeScale));
    const centerColor = tadpoleColorObj.clone()
      .lerp(new THREE.Color(0xffffff), 0.35)
      .multiplyScalar(centerBrightness * 0.72);
    const centerVel = dir.clone().multiplyScalar(2.2);
    this.trailSystem.spawnTrailParticle(
      spawnPos,
      centerColor,
      0.9,
      false,
      0.14 + Math.random() * 0.08,
      0.85,
      isStrobe,
      centerVel,
      0.20,
      1.0,
      false,
      null,
      true
    );

    const basePhase = Math.random() * Math.PI * 2;
    for (let i = 0; i < count; i++) {
      const angle = basePhase + ((i + Math.random() * 0.75) / count) * Math.PI * 2;
      const layerT = Math.random();
      const collarRadius = collarRMin + layerT * (collarRMax - collarRMin);
      const collarBack = collarBackMin + layerT * (collarBackMax - collarBackMin);

      const sparkSpawnPos = p.position.clone()
        .addScaledVector(dir, -collarBack)
        .addScaledVector(rightVec, Math.cos(angle) * collarRadius)
        .addScaledVector(forwardVec, Math.sin(angle) * collarRadius);

      const coneAngle = (coneMinRad + layerT * (coneMaxRad - coneMinRad))
        * Math.min(1.15, Math.max(0.85, sizeScale));
      const radialX = Math.cos(angle) * Math.sin(coneAngle);
      const radialZ = Math.sin(angle) * Math.sin(coneAngle);
      const backScale = -Math.cos(coneAngle);

      const ejectDir = new THREE.Vector3()
        .addScaledVector(rightVec, radialX)
        .addScaledVector(forwardVec, radialZ)
        .addScaledVector(dir, backScale)
        .normalize();

      const ejectSpeed = (speedMin + Math.random() * (speedMax - speedMin)) * 0.8;
      const sparkVel = ejectDir.multiplyScalar(ejectSpeed);
      sparkVel.addScaledVector(v, 0.15);

      const sparkColor = tadpoleColorObj.clone().offsetHSL(
        (Math.random() - 0.5) * 0.04,
        0.08,
        0.26 + Math.random() * 0.14
      ).multiplyScalar(brightness);

      const sparkLife = (tadpoleCfg.arrowStarLife ?? 0.28)
        * Math.sqrt(sizeScale)
        * (0.8 + Math.random() * 0.35);

      this.trailSystem.spawnTrailParticle(
        sparkSpawnPos,
        sparkColor,
        0.95,
        false,
        sparkLife,
        0.85,
        isStrobe,
        sparkVel,
        0.20,
        needleDrag,
        false,
        null,
        true
      );
    }

    if (p.crackle && Math.random() < 0.10 && typeof this.trailSystem.spawnMicroCrackle === 'function') {
      this.trailSystem.spawnMicroCrackle(spawnPos, p.baseColor);
    }

    // Reactive kick to deflect particle trajectory erratically
    if (v && deflectionScale > 0.05) {
      const kickBase = tadpoleCfg.variance?.kickImpulseBase ?? 2.8;
      const kickAngle = Math.random() * Math.PI * 2;
      const kickMag = kickBase * deflectionScale * (0.7 + Math.random() * 0.6);
      const kickVec = new THREE.Vector3()
        .addScaledVector(rightVec, Math.cos(kickAngle) * kickMag)
        .addScaledVector(forwardVec, Math.sin(kickAngle) * kickMag);
      v.add(kickVec);
    }
  }

  spawnBurstParticleFlurry(p, parentFade = 1.0) {
    if (!this.trailSystem || typeof this.trailSystem.spawnTrailParticle !== 'function') return;

    const v = p.velocity;
    const dir = v && v.lengthSq() > 0.01 ? v.clone().normalize() : new THREE.Vector3(0, 1, 0);
    const upVec = Math.abs(dir.y) > 0.88 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const rightVec = new THREE.Vector3().crossVectors(dir, upVec).normalize();
    const forwardVec = new THREE.Vector3().crossVectors(rightVec, dir).normalize();

    const tadpoleCfg = FIREWORK_CONFIG.COMET_TADPOLE || {};
    const sizeScale = p?.tadpoleSizeScale ?? 1.0;
    const densityScale = p?.tadpoleDensityScale ?? 1.0;
    const deflectionScale = p?.tadpoleDeflectionScale ?? 1.0;

    const standoffDist = tadpoleCfg.standoffDistance ?? 0.25;
    const spawnPos = p.position.clone().addScaledVector(
      dir,
      -standoffDist
    );
    const brightness = (tadpoleCfg.sparkBrightnessMultiplier ?? 4.2) * parentFade;
    const baseCount = 5 + Math.floor(Math.random() * 4);
    const flurryCount = Math.max(3, Math.round(baseCount * densityScale));
    const isStrobe = Boolean(p.isStrobe || (Array.isArray(p.effects) && p.effects.includes('strobe')));
    const speedMin = (tadpoleCfg.arrowSpeedMin ?? 28.0) * sizeScale;
    const speedMax = (tadpoleCfg.arrowSpeedMax ?? 48.0) * sizeScale;
    const needleDrag = tadpoleCfg.needleDragScale ?? 0.38;

    // Hot incandescent flash right at the core/origin of the spiky flurry
    const flurryColorObj = p.tadpoleFlurryColor
      ? new THREE.Color(p.tadpoleFlurryColor)
      : (p.tadpoleColor ? new THREE.Color(p.tadpoleColor) : p.baseColor);
    const centerBrightness = (tadpoleCfg.centerCoreBrightness ?? 7.5) * 1.15 * parentFade * sizeScale;
    const centerColor = flurryColorObj.clone()
      .lerp(new THREE.Color(0xffffff), 0.30)
      .multiplyScalar(centerBrightness * 0.85);
    this.trailSystem.spawnTrailParticle(
      spawnPos,
      centerColor,
      1.0,
      true,
      0.18 + Math.random() * 0.10,
      1.0,
      false,
      null,
      0.0,
      1.0,
      false,
      null,
      true
    );

    for (let i = 0; i < flurryCount; i++) {
      const angle = (i / flurryCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const coneAngle = (0.95 + Math.random() * 0.50) * Math.min(1.15, Math.max(0.85, sizeScale));
      const radialX = Math.cos(angle) * Math.sin(coneAngle);
      const radialZ = Math.sin(angle) * Math.sin(coneAngle);
      const backScale = -Math.cos(coneAngle) * 0.40;

      const ejectDir = new THREE.Vector3()
        .addScaledVector(rightVec, radialX)
        .addScaledVector(forwardVec, radialZ)
        .addScaledVector(dir, backScale)
        .normalize();

      const ejectSpeed = (speedMin + Math.random() * (speedMax - speedMin)) * 0.70;
      const subVel = ejectDir.multiplyScalar(ejectSpeed);
      if (v) {
        subVel.addScaledVector(v, 0.20);
      }

      const subColor = flurryColorObj.clone().offsetHSL(
        (Math.random() - 0.5) * 0.05,
        0.08,
        0.32 + Math.random() * 0.16
      ).multiplyScalar(brightness);

      const sparkLife = (tadpoleCfg.flurryStarLife ?? 0.58)
        * Math.sqrt(sizeScale)
        * (0.8 + Math.random() * 0.35);

      this.trailSystem.spawnTrailParticle(
        spawnPos,
        subColor,
        1.0,
        false,
        sparkLife,
        1.0,
        isStrobe,
        subVel,
        0.20,
        needleDrag,
        false,
        null,
        true
      );
    }

    if (p.crackle && Math.random() < 0.20 && typeof this.trailSystem.spawnMicroCrackle === 'function') {
      this.trailSystem.spawnMicroCrackle(spawnPos, p.baseColor);
    }

    // Reactive kick to deflect particle trajectory erratically at apex flurry
    if (v && deflectionScale > 0.05) {
      const kickBase = (tadpoleCfg.variance?.kickImpulseBase ?? 2.8) * 1.35;
      const kickAngle = Math.random() * Math.PI * 2;
      const kickMag = kickBase * deflectionScale * (0.6 + Math.random() * 0.8);
      const kickVec = new THREE.Vector3()
        .addScaledVector(rightVec, Math.cos(kickAngle) * kickMag)
        .addScaledVector(forwardVec, Math.sin(kickAngle) * kickMag);
      v.add(kickVec);
    }
  }

  spawnErraticDartStreak(p, parentFade = 1.0) {
    if (!this.trailSystem || typeof this.trailSystem.spawnTrailParticle !== 'function') return;

    const dartCfg = FIREWORK_CONFIG.ERRATIC_DART || {};
    const baseBrightness = parentFade;
    const streakMultiplier = dartCfg.streakBrightnessMultiplier ?? 1.35;
    const streakOpacity = dartCfg.trailOpacity ?? 0.48;
    const isStrobe = Boolean(p.isStrobe || (Array.isArray(p.effects) && p.effects.includes('strobe')));

    const streakVel = p.velocity
      ? p.velocity.clone().multiplyScalar(0.015)
      : new THREE.Vector3(0, 0, 0);

    const whiteCore = new THREE.Color(0xffffff);
    const streakColor = p.baseColor.clone()
      .lerp(whiteCore, 0.18)
      .multiplyScalar(baseBrightness * streakMultiplier);

    const streakLife = (dartCfg.trailParticleLife ?? 0.90) * (0.85 + Math.random() * 0.30);

    this.trailSystem.spawnTrailParticle(
      p.position,
      streakColor,
      1.0,
      false,
      streakLife,
      streakOpacity,
      isStrobe,
      streakVel,
      0.03,
      0.98,
      false,
      null,
      true
    );

    if (p.crackle && Math.random() < 0.15 && typeof this.trailSystem.spawnMicroCrackle === 'function') {
      this.trailSystem.spawnMicroCrackle(p.position, p.baseColor);
    }
  }

  getDefaultNestedStages(baseColor = null) {
    const primaryHex = (baseColor && baseColor.getHexString)
      ? '#' + baseColor.getHexString()
      : '#ff4400';

    return [
      {
        shapeType: 'sphere',
        dynamicsType: 'standard',
        color: primaryHex,
        delay: 0.0,
        scale: 1.0,
        effects: ['strobe']
      },
      {
        shapeType: 'ring',
        dynamicsType: 'flow',
        color: '#00e5ff',
        delay: 0.45,
        scale: 0.82,
        effects: []
      },
      {
        shapeType: 'sphere',
        dynamicsType: 'crossette',
        color: '#ffd700',
        delay: 0.90,
        scale: 0.65,
        effects: ['crossette']
      },
      {
        shapeType: 'sphere',
        dynamicsType: 'willow',
        color: '#ffffff',
        delay: 1.35,
        scale: 0.50,
        effects: ['glitter-strobe']
      }
    ];
  }

  triggerMultiNestedBurst(position, baseColor, preset, shellId) {
    const rawStages = Array.isArray(preset?.stages) && preset.stages.length > 0
      ? preset.stages
      : this.getDefaultNestedStages(baseColor);

    const stages = rawStages.slice(0, 8); // Max 8 stages
    const isSatellite = preset?.nestingMode === 'satellite';
    const baseSize = normalizeParameter('shellSize', preset?.shellSize ?? 1);

    for (let i = 0; i < stages.length; i++) {
      const stage = stages[i];
      const delay = Math.max(0, stage.delay ?? (i * 0.45));
      const stageScale = Math.max(0.01, Math.min(20.0, stage.scale ?? (1.0 - i * 0.14)));
      const stageColor = stage.color
        ? (typeof stage.color === 'string' ? new THREE.Color(stage.color) : stage.color.clone())
        : baseColor.clone();

      let stagePos = position.clone();
      if (isSatellite && i > 0) {
        const angle = ((i - 1) / (stages.length - 1)) * Math.PI * 2 + (Math.random() * 0.2);
        const radius = (16 + Math.random() * 8) * baseSize;
        const elev = (Math.random() - 0.5) * 10 * baseSize;
        stagePos.x += Math.cos(angle) * radius;
        stagePos.y += elev;
        stagePos.z += Math.sin(angle) * radius;
      }

      const stageOffsetUnit = 12 * baseSize;
      if (stage.offsetX !== undefined && Number.isFinite(Number(stage.offsetX))) {
        stagePos.x += Number(stage.offsetX) * stageOffsetUnit;
      }
      if (stage.offsetY !== undefined && Number.isFinite(Number(stage.offsetY))) {
        stagePos.y += Number(stage.offsetY) * stageOffsetUnit;
      }
      if (stage.offsetZ !== undefined && Number.isFinite(Number(stage.offsetZ))) {
        stagePos.z += Number(stage.offsetZ) * stageOffsetUnit;
      }

      const stageEffects = Array.isArray(stage.effects) ? stage.effects : [];
      const stageEffectKeys = stageEffects.map((e) => (typeof e === 'object' && e !== null ? (e.type || e.key) : e));
      const stageParticleMultiplier = (stage.particleCountMultiplier !== undefined && !isNaN(Number(stage.particleCountMultiplier)))
        ? Math.max(0, Number(stage.particleCountMultiplier))
        : 1.0;
      const stageStarLifeMultiplier = (stage.starLifeMultiplier !== undefined && !isNaN(Number(stage.starLifeMultiplier)))
        ? Math.max(0.01, Number(stage.starLifeMultiplier))
        : (preset?.starLifeMultiplier !== undefined ? Number(preset.starLifeMultiplier) : 1.0);
      const stageSound = stage.sound || (stage.burstSound ? {
        ...(preset?.sound || {}),
        burst: stage.burstSound
      } : preset?.sound);
      const stagePreset = {
        ...preset,
        multiNested: false,
        stages: null,
        shapeType: stage.shapeType || 'sphere',
        dynamicsType: stage.dynamicsType || 'standard',
        effects: stageEffects,
        shellSize: baseSize * stageScale,
        particleCountMultiplier: stageParticleMultiplier,
        starLifeMultiplier: stageStarLifeMultiplier,
        sound: stageSound,
        strobe: stageEffectKeys.includes('strobe') || Boolean(stage.strobe),
        crackle: stageEffectKeys.includes('crackle') || Boolean(stage.crackle),
        noTrail: stageEffectKeys.includes('no-trail') || Boolean(stage.noTrail),
        noHead: stageEffectKeys.includes('no-head') || Boolean(stage.noHead || stage['no-head']),
        'no-head': undefined,
        crossette: stageEffectKeys.includes('crossette') || Boolean(stage.crossette),
        flow: stageEffectKeys.includes('flow') || Boolean(stage.flow),
        ghost: stageEffectKeys.includes('ghost') || Boolean(stage.ghost),
        ghostFlare: stageEffectKeys.includes('ghost-flare') || Boolean(stage.ghostFlare || stage['ghost-flare']),
        'ghost-flare': undefined,
        breathingPulse: undefined,
        'breathing-pulse': undefined,
        breathing_pulse: undefined,
        diamondScintillation: undefined,
        'diamond-scintillation': undefined,
        diamond_scintillation: undefined,
        syncStrobe: undefined,
        'sync-strobe': undefined,
        sync_strobe: undefined,
        darkPhase: undefined,
        'dark-phase': undefined,
        dark_phase: undefined,
        ...(stage.pistil !== undefined ? { pistil: Boolean(stage.pistil) } : {}),
        ...(stage.instantBurst !== undefined ? { instantBurst: Boolean(stage.instantBurst) } : {}),
        ...(stage.ringCount !== undefined ? { ringCount: Number(stage.ringCount) } : {}),
        ...(stage.textWord !== undefined ? { textWord: stage.textWord } : {}),
        ...(stage.textScale !== undefined ? { textScale: Number(stage.textScale) } : {}),
        ...(stage.scaleX !== undefined ? { scaleX: Number(stage.scaleX) } : {}),
        ...(stage.scaleY !== undefined ? { scaleY: Number(stage.scaleY) } : {}),
        ...(stage.scaleZ !== undefined ? { scaleZ: Number(stage.scaleZ) } : {}),
        ...(stage.rotX !== undefined ? { rotX: Number(stage.rotX) } : {}),
        ...(stage.rotY !== undefined ? { rotY: Number(stage.rotY) } : {}),
        ...(stage.rotZ !== undefined ? { rotZ: Number(stage.rotZ) } : {}),
        terminalFlare: undefined,
        'terminal-flare': undefined,
        terminalFlareColor: undefined,
        terminalFlareTriggerRatio: undefined,
        terminalFlareDuration: undefined,
        terminalFlareIntensity: undefined,
        terminalFlareSizeMultiplier: undefined,
        cascadeWave: undefined,
        'cascade-wave': undefined,
        cascade_wave: undefined,
        cascadeDuration: undefined,
        cascadeMode: undefined,
        cascadeRings: undefined,
        cascadeAngle: undefined,
        cascadeDirection: undefined,
        ...pickSubShellEffectProps(stage)
      };

      if (delay <= 0.001) {
        this.createBurst(
          stagePos,
          stageColor,
          stagePreset.shapeType,
          stagePreset,
          shellId + '-stage-' + i
        );
      } else {
        this.scheduledBursts.push({
          timeRemaining: delay,
          position: stagePos,
          color: stageColor,
          shape: stagePreset.shapeType,
          preset: stagePreset,
          shellId: shellId + '-stage-' + i
        });
      }
    }
  }

  triggerAscentSubBurst(shellEntity, burstIndex) {
    const burstPos = shellEntity.mesh.position.clone();
    const angle = Math.random() * Math.PI * 2;
    const offsetDist = 1.0 + Math.random() * 1.2;
    burstPos.x += Math.cos(angle) * offsetDist;
    burstPos.z += Math.sin(angle) * offsetDist;

    const subType = shellEntity.preset?.ascentSubShellType || 'random';
    let subPreset = null;
    if (subType !== 'random' && this.shellPresetFactory.presetsRegistry.has(subType)) {
      const gen = this.shellPresetFactory.presetsRegistry.get(subType);
      subPreset = gen ? gen(0.18) : this.shellPresetFactory.createPresetByKey(subType);
    } else if (subType === 'crossette') {
      subPreset = this.shellPresetFactory.crossetteShell(0.18);
    } else if (subType === 'strobe') {
      subPreset = this.shellPresetFactory.strobeShell(0.18);
    } else if (subType === 'crackle') {
      subPreset = this.shellPresetFactory.crackleShell(0.18);
    } else if (subType === 'willow') {
      subPreset = this.shellPresetFactory.weepingWillowCometsShell(0.18);
    } else if (subType === 'ring') {
      subPreset = this.shellPresetFactory.ringShell(0.18);
    } else if (subType === 'star') {
      subPreset = this.shellPresetFactory.starShell(0.18);
    } else if (subType === 'flow') {
      subPreset = this.shellPresetFactory.fishShell(0.18);
    } else if (subType === 'sparking') {
      subPreset = this.shellPresetFactory.sparkingShell(0.18);
    } else {
      subPreset = this.shellPresetFactory.crysanthemumShell(0.18);
    }

    if (!subPreset) {
      subPreset = this.shellPresetFactory.crysanthemumShell(0.18);
    }

    const parentSize = normalizeParameter('shellSize', shellEntity.preset?.shellSize ?? 1);
    subPreset.shellSize = 0.175 * parentSize;
    subPreset.isAscentChild = true;
    subPreset.multiNested = false;
    subPreset.stages = null;
    subPreset.ascentBursts = false;
    subPreset.spreadSize = (subPreset.spreadSize || 300) * 0.45;
    subPreset.starLife = Math.min(650, (subPreset.starLife || 800) * 0.6);

    const subColorHex = this.shellPresetFactory.randomColor();
    const subColor = new THREE.Color(subColorHex);

    this.createBurst(
      burstPos,
      subColor,
      subPreset.shapeType || 'sphere',
      subPreset,
      shellEntity.shellId + '-ascent-' + burstIndex
    );

    this.emitFireworkEvent(
      'firework:burst',
      {
        shellId: shellEntity.shellId + '-ascent-' + burstIndex,
        shellType: subPreset.shellType || 'ascent-sub-shell',
        shapeType: subPreset.shapeType || 'sphere',
        effectType: subPreset.effectType || 'standard',
        colorHex: subColor.getHex(),
        position: {
          x: burstPos.x,
          y: burstPos.y,
          z: burstPos.z
        },
        intensity: 0.15,
        duration: 0.5
      }
    );
  }

  resolveBurstParticleCount(shape, effectType, preset) {
    if (shape === 'text_word' || preset?.textWord) {
      const textWord = preset?.textWord || preset?.word || 'HELLO';
      const textScale = preset?.textScale ?? 0.38;
      const letterSpacing = preset?.letterSpacing ?? 1.5;
      const cacheKey = `${textWord}_${textScale}_${letterSpacing}`;

      let pts = preset?.textPoints;
      if (!pts || !Array.isArray(pts) || pts.length === 0 || preset?._glyphCacheKey !== cacheKey) {
        pts = layoutWord(textWord, {
          scale: textScale,
          letterSpacing: letterSpacing
        });
        if (preset) {
          preset.textPoints = pts;
          preset._glyphCacheKey = cacheKey;
        }
      }
      return pts && pts.length > 0 ? pts.length : 60;
    }
    if (preset?.isAscentChild) {
      return Math.round((14 + Math.floor(Math.random() * 6)) * this.graphicsQualityMultiplier);
    }

    if (preset?.shellType === 'ringComet') {
      return 10 + Math.floor(Math.random() * 6); // 10-15 particles for sparse comet ring
    }

    if (preset?.isNestedChild) {
      // Điểm nổ con của hoa cúc lồng: 10-12 hạt nhỏ lấp lánh (bỏ qua minParticles = 60 để chống tụt FPS)
      return Math.round((10 + Math.floor(Math.random() * 3)) * this.graphicsQualityMultiplier);
    }

    const shapeMultiplier = FIREWORK_CONFIG.SHAPE_MULTIPLIERS;

    const effectMultiplier = FIREWORK_CONFIG.EFFECT_MULTIPLIERS;

    const hasCustomMultiplier = preset?.particleCountMultiplier !== undefined && !isNaN(Number(preset.particleCountMultiplier));
        const presetMultiplier = hasCustomMultiplier
          ? Math.max(0, Number(preset.particleCountMultiplier))
          : 1.0;
    
        if (presetMultiplier === 0) {
          return 0;
        }
    const renderModeMultiplier = (
      preset?.shapeRenderMode === 'outline'
      || preset?.shapeRenderMode === 'jupiter'
    )
      ? 1.12
      : 1;
    const uniqueShells = new Set(
      this.burstParticles.map(
        (p) => p.shellId
      )
    );
    const activeBurstCount = uniqueShells.size;

    let performanceScale = 1;
    if (this.graphicsQuality !== 'high') {
      if (activeBurstCount > 12) {
        performanceScale = 0.72;
      } else if (activeBurstCount > 8) {
        performanceScale = 0.86;
      }
    }

    const effectsList = Array.isArray(preset?.effects) ? preset.effects : [];
    const isCrossetteActive = Boolean(preset?.crossette)
      || effectsList.includes('crossette')
      || effectType === 'crossette';
    const crossetteScale = (isCrossetteActive && effectType !== 'crossette') ? 0.6 : 1.0;
    const isSecondBurstActive = Boolean(preset?.secondBurst?.enabled || preset?.secondBurstEnabled);
    const secondBurstScale = isSecondBurstActive ? 0.78 : 1.0;

    const throttlingConfig = FIREWORK_CONFIG.BURST?.throttling || {
      enabled: true,
      threshold: 0.70,
      minFloor: 0.50,
      outlineMinFloor: 0.70
    };

    let throttlingScale = 1.0;
    if (throttlingConfig.enabled) {
      const activeCount = Array.isArray(this.burstParticles) ? this.burstParticles.length : 0;
      const poolCapacity = Math.max(
        1,
        Math.min(
          this.maxBurstParticles || 6000,
          this.allocatedMaxBurstParticles || 100000
        )
      );
      const capacityRatio = activeCount / poolCapacity;

      if (capacityRatio > throttlingConfig.threshold) {
        const isOutlineShape = preset?.shapeRenderMode === 'outline'
          || shape === 'star'
          || shape === 'heart'
          || shape === 'ring'
          || shape === 'ring_v2'
          || shape === 'smiley';
        const floor = isOutlineShape
          ? (throttlingConfig.outlineMinFloor ?? 0.70)
          : (throttlingConfig.minFloor ?? 0.50);
        const overRatio = Math.min(
          1.0,
          Math.max(
            0.0,
            (capacityRatio - throttlingConfig.threshold) / (1.0 - throttlingConfig.threshold)
          )
        );
        throttlingScale = 1.0 - (1.0 - floor) * overRatio;
      }
    }

    const resolvedShapeMultiplier = shapeMultiplier[shape] ?? 1;
    const resolvedEffectMultiplier = effectMultiplier[effectType] ?? 1;
    const sizeMultiplier = normalizeParameter('shellSize', preset?.shellSize ?? 1); // Phụ thuộc vào size (scale theo độ cao)
    const isHorsetailActive = shape === 'horsetail'
      || preset?.shapeType === 'horsetail'
      || preset?.dynamicsType === 'horsetail'
      || preset?.shellType === 'horsetail_waterfall';
    const baseMin = isHorsetailActive
      ? 16
      : ((isCrossetteActive || isSecondBurstActive) ? Math.round(MIN_BURST_PARTICLES * 0.6) : MIN_BURST_PARTICLES);
    const minParticles = Math.round(baseMin * this.graphicsQualityMultiplier);
    const maxParticles = Math.round(MAX_BURST_PARTICLES * Math.max(1.0, presetMultiplier) * this.graphicsQualityMultiplier);
    const rawCount = BASE_BURST_PARTICLES * resolvedShapeMultiplier * resolvedEffectMultiplier * crossetteScale * secondBurstScale * presetMultiplier * renderModeMultiplier * performanceScale * sizeMultiplier * throttlingScale * this.graphicsQualityMultiplier;

    const effectiveMin = hasCustomMultiplier && presetMultiplier < 1.0
      ? Math.max(1, Math.round(minParticles * presetMultiplier))
      : Math.max(
          16,
          Math.round(minParticles * Math.max(0.65, throttlingScale))
        );
    return Math.max(effectiveMin, Math.min(maxParticles, Math.round(rawCount)));
  }

  createBurst(position, color, shape = 'sphere', preset = null, shellId = null) {
    const requestedShape = preset?.shapeType
      || preset?.shape
      || shape
      || 'sphere';
    const resolvedShape = BurstShapeGenerator.resolveShape(requestedShape);
    if (resolvedShape !== requestedShape) {
      this.diagnostics.shapeFallbacks += 1;
      this.registerWarning(`[Burst] Shape fallback from "${requestedShape}" to "${resolvedShape}".`);
    }

    const effectsList = Array.isArray(preset?.effects) ? preset.effects : [];
    const effectKeys = effectsList.map((e) => (typeof e === 'object' && e !== null ? (e.type || e.key) : e));
    const crackleEnabled = Boolean(preset?.crackle) || effectKeys.includes('crackle');
    const requestedEffect = preset?.dynamicsType
      || preset?.dynamics
      || (preset?.flow !== undefined
        ? (preset.flow ? 'flow' : 'standard')
        : preset?.effectType)
      || resolvedShape;
    const normalizedEffect = BurstEffectProcessor.normalizeEffectType(requestedEffect);
    if (normalizedEffect !== requestedEffect) {
      this.diagnostics.effectFallbacks += 1;
      this.registerWarning(`[Burst] Effect fallback from "${requestedEffect}" to "${normalizedEffect}".`);
    }

    const burstParticleCount = this.resolveBurstParticleCount(
      resolvedShape,
      normalizedEffect,
      preset
    );
    const burstRotation = this.createRandomBurstRotation();
    const burstYaw = Math.random() * Math.PI * 2;
    const burstYawQuat = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 1, 0),
      burstYaw
    );
    const heightProfile = this.heightScalingConfig.enabled
      ? BurstEffectProcessor.createHeightProfile(
        position.y,
        this.heightScalingConfig
      )
      : {
        normalized: 0,
        sizeMultiplier: 1,
        brightnessMultiplier: 1
      };
    const brightnessBlend = Math.min(
      Math.max(
        (heightProfile.brightnessMultiplier - 1) / 1.2,
        0
      ),
      0.75
    );
    const brightnessIntensity = Math.min(
      Math.max(
        heightProfile.brightnessMultiplier,
        1
      ),
      1.3
    );
    const burstColor = color.clone().lerp(
      new THREE.Color(0xffffff),
      brightnessBlend
    );
    const whiteColor = new THREE.Color(0xffffff);

    // Initialize effect state early so we can access parameters like ghostAxis during particle generation
    const effectState = {
      ...BurstEffectProcessor.initialize(
        normalizedEffect,
        burstParticleCount,
        preset
      ),
      shapeType: resolvedShape
    };

    const isGhostEffect = normalizedEffect === 'ghost'
      || (Array.isArray(preset?.effects) && preset.effects.includes('ghost'))
      || Boolean(preset?.ghost)
      || preset?.shellType === 'ghost';
    const isCCEffect = normalizedEffect === 'crysanthemum-cc'
      || (Array.isArray(preset?.effects) && preset.effects.includes('crysanthemum-cc'))
      || preset?.shellType === 'crysanthemumCC';

    let color2Blend = null;
    if (isGhostEffect || isCCEffect) {
      let secondColor;
      if (preset && preset.secondColor && preset.secondColor !== preset.color) {
        secondColor = new THREE.Color(preset.secondColor);
      } else {
        const baseHex = color.getHex();
        // Hand-picked color transition map matching Preset Factory
        const transitionMap = {
          0xffd700: 0x00bfff,    // Gold -> Sky Blue
          0xff4500: 0x7fffd4,    // Orange Red -> Aquamarine
          0x00bfff: 0xff69b4,    // Sky Blue -> Hot Pink
          0xff69b4: 0x7fffd4,    // Hot Pink -> Aquamarine
          0x7fffd4: 0x8a2be2,    // Aquamarine -> Blue Violet
          0x8a2be2: 0xffd700,    // Blue Violet -> Gold
          0xffffff: 0xff4500     // White -> Orange Red
        };

        if (transitionMap[baseHex] !== undefined) {
          secondColor = new THREE.Color(transitionMap[baseHex]);
        } else {
          // Fallback for custom color picker colors: shift hue by 180 degrees (0.5)
          const hsl = { h: 0, s: 0, l: 0 };
          color.getHSL(hsl);
          if (hsl.s < 0.1 || hsl.l > 0.95) {
            secondColor = new THREE.Color(0xff4500); // Grayscale -> Orange Red
          } else {
            const newHue = (hsl.h + 0.5) % 1.0;
            secondColor = new THREE.Color().setHSL(
              newHue,
              hsl.s,
              hsl.l
            );
          }
        }
      }
      color2Blend = secondColor.clone().lerp(
        new THREE.Color(0xffffff),
        brightnessBlend
      );
    }

    const isJupiterComposite = resolvedShape === 'ring' && preset?.shapeRenderMode === 'jupiter';
    const hasPistil = Boolean(preset?.pistil) && !isGhostEffect && !isCCEffect;
    const isCompositeCore = isJupiterComposite || hasPistil;

    let coreRatio = 0;
    if (isJupiterComposite) {
      coreRatio = Math.min(
        0.85,
        Math.max(
          0.15,
          preset?.ringCoreRatio ?? 0.42
        )
      );
    } else if (hasPistil) {
      coreRatio = burstParticleCount < 80 ? 0.50 : 0.65;
    }

    let coreCount = isCompositeCore
      ? Math.max(
        8,
        Math.floor(burstParticleCount * coreRatio)
      )
      : 0;
    if (isCompositeCore && burstParticleCount - coreCount < 16) {
      coreCount = Math.max(8, burstParticleCount - 16);
    }
    const ringCount = Math.max(
      1,
      burstParticleCount - coreCount
    );
    const ringPreset = isJupiterComposite
      ? {
        ...preset,
        shapeRenderMode: 'outline'
      }
      : preset;

    const color1Scaled = burstColor.clone().multiplyScalar(brightnessIntensity);
    const color2Scaled = color2Blend
      ? color2Blend.clone().multiplyScalar(brightnessIntensity)
      : null;

    const isNestedParent = Boolean(
      preset?.nestedBurst && !preset?.isNestedChild
    );
    const nestedTriggerIndices = new Set();
    const NESTED_CHILD_COUNT = 8;
    if (isNestedParent) {
      for (let k = 0; k < NESTED_CHILD_COUNT; k++) {
        const triggerIdx = Math.floor(
          (k + 0.5) * (burstParticleCount / NESTED_CHILD_COUNT)
        );
        nestedTriggerIndices.add(triggerIdx);
      }
    }
    const nestedBurstDelay = BURST_LIFE * 0.82;

    const {
      isCrossetteShell,
      isTadpoleFlurryShell,
      isErraticDartShell,
      hasBurstSmoke: isBurstSmokeActive,
      hasSmokeTrail: isSmokeTrailActive,
      isLongBurn,
      isApexHang,
      isSlowBurst,
      hasNoTrail,
      hasNoHead,
      hasCascadeWave,
      hasTerminalFlare
    } = BurstParticleFactory.resolveActiveEffectFlags({
      preset,
      effects: effectsList,
      dynamicsType: normalizedEffect
    });

    const cascadeDuration = (preset?.cascadeDuration !== undefined && !isNaN(Number(preset.cascadeDuration)))
      ? Math.max(0.05, Number(preset.cascadeDuration))
      : (FIREWORK_CONFIG.CASCADE_WAVE?.defaultDuration ?? 0.60);
    const cascadeMode = preset?.cascadeMode || preset?.cascadeDirection || (FIREWORK_CONFIG.CASCADE_WAVE?.defaultMode ?? 'radial-outward');

    const waveVector = _waveScratchVector.set(0, 1, 0);
    const waveQuat = _waveQuat.identity();
    let isRandomShuffle = false;
    let ringShuffleMap = null;

    if (hasCascadeWave) {
      if (
        cascadeMode === 'random'
        || cascadeMode === 'random-direction'
        || cascadeMode === 'random_direction'
        || cascadeMode === 'parallel-rings'
        || cascadeMode === 'parallel_rings'
        || cascadeMode === 'parallel-rings-top-down'
        || cascadeMode === 'parallel_rings_top_down'
      ) {
        const randAngle = Math.random() * Math.PI * 2;
        const randZ = (Math.random() - 0.5) * 0.4;
        const planarFactor = Math.sqrt(Math.max(0, 1.0 - randZ * randZ));
        waveVector.set(
          -Math.sin(randAngle) * planarFactor,
          Math.cos(randAngle) * planarFactor,
          randZ
        ).normalize();
      } else if (
        cascadeMode === 'bottom-up'
        || cascadeMode === 'parallel-rings-bottom-up'
        || cascadeMode === 'parallel_rings_bottom_up'
      ) {
        waveVector.set(0, -1, 0);
      } else if (
        cascadeMode === 'left-to-right'
        || cascadeMode === 'horizontal-left-right'
        || cascadeMode === 'horizontal_left_right'
      ) {
        waveVector.set(-1, 0, 0);
      } else if (
        cascadeMode === 'right-to-left'
        || cascadeMode === 'horizontal-right-left'
        || cascadeMode === 'horizontal_right_left'
      ) {
        waveVector.set(1, 0, 0);
      } else if (cascadeMode === 'diagonal-down' || cascadeMode === 'diagonal_down') {
        waveVector.set(-1, 1, 0).normalize();
      } else if (cascadeMode === 'diagonal-up' || cascadeMode === 'diagonal_up') {
        waveVector.set(-1, -1, 0).normalize();
      } else if (
        cascadeMode === 'custom-angle'
        || cascadeMode === 'custom_angle'
        || (preset?.cascadeAngle !== undefined && !isNaN(Number(preset.cascadeAngle)))
      ) {
        const angleDeg = Number(preset?.cascadeAngle) || 0;
        const angleRad = (angleDeg * Math.PI) / 180.0;
        waveVector.set(
          -Math.sin(angleRad),
          Math.cos(angleRad),
          0
        ).normalize();
      } else if (
        cascadeMode === 'random-shuffle'
        || cascadeMode === 'random_shuffle'
        || cascadeMode === 'random-rings'
      ) {
        isRandomShuffle = true;
        const rawRings = preset?.cascadeRings ?? preset?.ringCount ?? FIREWORK_CONFIG.CASCADE_WAVE?.defaultRings ?? 8;
        const rCount = Math.max(3, Math.min(24, Math.round(Number(rawRings) || 8)));
        const indices = Array.from({ length: rCount }, (_, idx) => idx);
        for (let k = indices.length - 1; k > 0; k--) {
          const j = Math.floor(Math.random() * (k + 1));
          const tmp = indices[k];
          indices[k] = indices[j];
          indices[j] = tmp;
        }
        ringShuffleMap = indices;
      }

      if (Math.abs(waveVector.y - 1.0) > 0.0001) {
        if (Math.abs(waveVector.y + 1.0) < 0.0001) {
          waveQuat.setFromAxisAngle(_waveScratchAxisZ, Math.PI);
        } else {
          waveQuat.setFromUnitVectors(_waveScratchUp, waveVector);
        }
      }
    }

    const baseLifeMul = (preset?.starLifeMultiplier !== undefined && !isNaN(Number(preset.starLifeMultiplier)))
      ? Math.max(0.01, Number(preset.starLifeMultiplier))
      : (isLongBurn ? (FIREWORK_CONFIG.BURST?.longBurnMultiplier ?? 2.2) : 1.0);
    const isEffectiveLongBurn = isLongBurn || baseLifeMul >= 1.5;

    const crossetteSplitMap = new Map();
    if (isCrossetteShell && burstParticleCount > 0) {
      const outerIndices = [];
      for (let k = 0; k < burstParticleCount; k++) {
        const isCore = isCompositeCore && k < coreCount;
        if (!isCore) {
          outerIndices.push(k);
        }
      }
      const pool = outerIndices.length >= 6
        ? outerIndices
        : Array.from({ length: burstParticleCount }, (_, idx) => idx);
      const minSplit = FIREWORK_CONFIG.CROSSETTE?.minSplitParticles ?? 6;
      const maxSplit = FIREWORK_CONFIG.CROSSETTE?.maxSplitParticles ?? 8;
      const targetCrossetteCount = Math.min(
        pool.length,
        minSplit + Math.floor(Math.random() * (maxSplit - minSplit + 1))
      );

      // Fisher-Yates partial shuffle to pick targetCrossetteCount distinct particles
      for (let k = 0; k < targetCrossetteCount; k++) {
        const randIdx = k + Math.floor(Math.random() * (pool.length - k));
        const temp = pool[k];
        pool[k] = pool[randIdx];
        pool[randIdx] = temp;
      }

      const chosenIndices = pool.slice(0, targetCrossetteCount);
      // Xáo trộn thứ tự để phân bổ so le ngẫu nhiên
      for (let k = 0; k < chosenIndices.length; k++) {
        const r = k + Math.floor(Math.random() * (chosenIndices.length - k));
        const temp = chosenIndices[k];
        chosenIndices[k] = chosenIndices[r];
        chosenIndices[r] = temp;
      }

      // Phân bổ thời gian tách sole từng hạt một từ 0.35 đến 0.65
      for (let k = 0; k < chosenIndices.length; k++) {
        const pIdx = chosenIndices[k];
        const tProgress = chosenIndices.length > 1
          ? (k / (chosenIndices.length - 1))
          : 0.5;
        const staggeredRatio = 0.35 + tProgress * 0.30 + (Math.random() - 0.5) * 0.04;
        crossetteSplitMap.set(
          pIdx,
          THREE.MathUtils.clamp(staggeredRatio, 0.32, 0.68)
        );
      }
    }

    const isSecondBurstShell = Boolean(
      (preset?.secondBurst?.enabled || preset?.secondBurstEnabled)
      && burstParticleCount > 0
    );

    const secondBurstMap = new Map();
    if (isSecondBurstShell) {
      const sbConfig = resolveSecondBurstConfig(preset);
      const childShells = sbConfig.childShells;

      const outerIndices = [];
      for (let k = 0; k < burstParticleCount; k++) {
        const isCore = isCompositeCore && k < coreCount;
        if (!isCore) {
          outerIndices.push(k);
        }
      }
      const availablePool = outerIndices.length >= 8
        ? [...outerIndices]
        : Array.from({ length: burstParticleCount }, (_, idx) => idx);

      // Fisher-Yates shuffle the pool for fair random sampling
      for (let k = 0; k < availablePool.length; k++) {
        const randIdx = k + Math.floor(Math.random() * (availablePool.length - k));
        const temp = availablePool[k];
        availablePool[k] = availablePool[randIdx];
        availablePool[randIdx] = temp;
      }

      let poolCursor = 0;

      childShells.forEach((child) => {
        const childRatio = typeof child.ratio === 'number' ? child.ratio : 0.20;
        const targetCount = Math.min(
          availablePool.length - poolCursor,
          Math.max(1, Math.round(burstParticleCount * childRatio))
        );

        if (targetCount <= 0) return;

        const assignedIndices = availablePool.slice(poolCursor, poolCursor + targetCount);
        poolCursor += targetCount;

        const baseTiming = typeof child.triggerTiming === 'number' ? child.triggerTiming : 0.50;
        const distMode = child.distributionMode || 'random';

        for (let k = 0; k < assignedIndices.length; k++) {
          const pIdx = assignedIndices[k];
          let timingRatio = baseTiming;

          if (distMode === 'sequential') {
            const tProgress = assignedIndices.length > 1
              ? (k / (assignedIndices.length - 1))
              : 0.5;
            timingRatio = THREE.MathUtils.clamp(
              baseTiming - 0.15 + tProgress * 0.30 + (Math.random() - 0.5) * 0.02,
              0.15,
              0.85
            );
          } else if (distMode === 'random') {
            timingRatio = THREE.MathUtils.clamp(
              baseTiming + (Math.random() - 0.5) * 0.30,
              0.15,
              0.85
            );
          } else {
            // simultaneous: exact synchronized detonation time across all child shells
            timingRatio = THREE.MathUtils.clamp(baseTiming, 0.15, 0.85);
          }

          secondBurstMap.set(pIdx, {
            childShell: child,
            timingRatio,
            isSimultaneous: distMode === 'simultaneous'
          });
        }
      });
    }

    const newParticles = [];

    for (let i = 0; i < burstParticleCount; i++) {
      const isCoreParticle = isCompositeCore && i < coreCount;
      const particleShape = isCoreParticle ? 'sphere' : resolvedShape;
      const particleIndex = isCoreParticle ? i : (i - coreCount);
      const particleCount = isCoreParticle ? coreCount : ringCount;
      const angle = (particleIndex / particleCount) * Math.PI * 2;

      const isSpiralV2 = normalizedEffect === 'crysanthemum-spiral-v2';
      const spiralArmCount = isSpiralV2 ? Math.floor(burstParticleCount * 0.38) : 0;
      const isSpiralArm = isSpiralV2 && (i < spiralArmCount);

      let direction;
      let rawDir = null;
      let localDir = null;
      if (isSpiralArm) {
        const tArm = i / Math.max(1, spiralArmCount - 1);
        const turns = 3.5;
        const theta = tArm * turns * Math.PI * 2;
        const phi = Math.acos(Math.max(-1, Math.min(1, 1.0 - 2.0 * tArm)));
        direction = new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta),
          Math.cos(phi),
          Math.sin(phi) * Math.sin(theta)
        ).applyQuaternion(burstRotation);
      } else {
        rawDir = BurstShapeGenerator.direction(
          particleShape,
          angle,
          particleIndex,
          particleCount,
          isCoreParticle ? preset : ringPreset
        );
        localDir = rawDir.clone();
        const isParallelCascade = hasCascadeWave && (
          cascadeMode === 'parallel-rings'
          || cascadeMode === 'parallel_rings'
          || cascadeMode === 'parallel-rings-top-down'
          || cascadeMode === 'parallel_rings_top_down'
          || cascadeMode === 'parallel-rings-bottom-up'
          || cascadeMode === 'parallel_rings_bottom_up'
          || cascadeMode === 'parallel-rings-equator-out'
          || cascadeMode === 'parallel_rings_equator_out'
          || cascadeMode === 'left-to-right'
          || cascadeMode === 'right-to-left'
          || cascadeMode === 'diagonal-down'
          || cascadeMode === 'diagonal-up'
          || cascadeMode === 'custom-angle'
          || cascadeMode === 'custom_angle'
          || cascadeMode === 'random'
          || cascadeMode === 'random-direction'
          || cascadeMode === 'random_direction'
          || cascadeMode === 'random-shuffle'
          || cascadeMode === 'random_shuffle'
          || cascadeMode === 'random-rings'
        );
        const hasCustomTransform = BurstShapeGenerator.hasCustomShapeTransform(preset);
        if (hasCustomTransform) {
          direction = rawDir.clone();
        } else if (
          particleShape === 'willow-arch'
          || particleShape === 'willow-up'
        ) {
          direction = rawDir.applyQuaternion(burstYawQuat);
        } else if (
          particleShape === 'sphere_rings'
          || particleShape === 'sphere-rings'
          || particleShape === 'sphere_meridians'
          || particleShape === 'sphere-meridians'
          || isParallelCascade
        ) {
          direction = rawDir.applyQuaternion(waveQuat).applyQuaternion(burstYawQuat);
        } else {
          direction = (particleShape === 'heart' || particleShape === 'text_word') ? rawDir.clone() : rawDir.applyQuaternion(burstRotation);
        }
      }

      const hasCustomShapeTransform = BurstShapeGenerator.hasCustomShapeTransform(preset);
      const useContourMagnitude = (!isCoreParticle && ringPreset?.shapeRenderMode === 'outline' && (particleShape === 'ring' || particleShape === 'heart' || particleShape === 'star')) || (particleShape === 'half-flash') || (particleShape === 'split-flash') || (particleShape === 'galaxy') || (particleShape === 'egg') || (particleShape === 'sphere_rings') || (particleShape === 'sphere_meridians') || (particleShape === 'text_word');
      if (!useContourMagnitude) {
        direction.normalize();
      }
      if (hasCustomShapeTransform) {
        BurstShapeGenerator.applyShapeTransform(
          direction,
          preset
        );
      }

      const sphereSpeedBand = 0.9 + Math.random() * 0.2;
      const defaultSpeedBand = 0.5 + Math.random() * 0.8;
      const coreSpeedBand = 0.34 + Math.random() * 0.18;

      const dynamicsProfile = BurstEffectProcessor.getDynamicsProfile(
        normalizedEffect,
        particleShape,
        isCoreParticle ? preset : ringPreset
      );
      const profileBaseSpeed = dynamicsProfile?.baseSpeed ?? BURST_SPEED;

      let baseSpeed;
      if (isCoreParticle) {
        baseSpeed = profileBaseSpeed * coreSpeedBand;
      } else if (particleShape === 'text_word') {
        const wordSpeedBand = 0.98 + (Math.random() - 0.5) * 0.04;
        baseSpeed = profileBaseSpeed * wordSpeedBand;
      } else if (particleShape === 'ring' || particleShape === 'heart' || particleShape === 'star') {
        let speedVariance = 0.12; // Mặc định méo tự nhiên cho heart và star
        if (
          preset?.shellType === 'ring' ||
          preset?.shellType === 'ringV2' ||
          preset?.shellType === 'ring_v2'
        ) {
          speedVariance = 0.015; // Cả ring v1 và ring v2 đều giữ dạng tròn hoàn hảo, không bị biến dạng
        }
        const outlineSpeedBand = 1.0 + (Math.random() - 0.5) * speedVariance;
        baseSpeed = profileBaseSpeed * outlineSpeedBand;
      } else if (particleShape === 'galaxy') {
        baseSpeed = profileBaseSpeed * (1.15 + Math.random() * 0.2);
      } else if (particleShape === 'egg') {
        const eggSpeedBand = 0.96 + Math.random() * 0.08;
        baseSpeed = profileBaseSpeed * eggSpeedBand;
      } else if (particleShape === 'sphere_rings' || particleShape === 'sphere_meridians') {
        const ringsSpeedBand = 0.98 + (Math.random() - 0.5) * 0.04;
        baseSpeed = profileBaseSpeed * ringsSpeedBand;
      } else if (particleShape === 'horsetail' || particleShape === 'waterfall') {
        const safeCount = Math.max(particleCount, 1);
        const t = (particleIndex + 0.5) / safeCount;
        const speedBand = 0.90 + t * 0.20 + (Math.random() - 0.5) * 0.05;
        baseSpeed = profileBaseSpeed * speedBand;
      } else if (particleShape === 'sphere' || particleShape === 'half-flash' || particleShape === 'split-flash') {
        const speedBand = (particleShape === 'half-flash' || particleShape === 'split-flash')
          ? (0.97 + Math.random() * 0.06)
          : sphereSpeedBand;
        baseSpeed = profileBaseSpeed * speedBand;
      } else {
        baseSpeed = profileBaseSpeed * defaultSpeedBand;
      }

      const shellSizeScale = normalizeParameter('shellSize', preset?.shellSize ?? 1);
      const isDyingEmber = !hasCascadeWave && (
        (preset?.shellType === 'strobeDyingEmbers' && Math.random() < 0.5) ||
        Math.random() < 0.05
      );
      const speedJitter = dynamicsProfile?.speedJitter ?? BURST_SPEED_JITTER;
      const speedJitterScale = (
        particleShape === 'text_word' ||
        particleShape === 'sphere_rings' ||
        particleShape === 'sphere-rings' ||
        particleShape === 'sphere_meridians' ||
        particleShape === 'sphere-meridians'
      )
        ? 1.0
        : (1.0 + (Math.random() - 0.5) * (speedJitter * 2));
      const apexSpeedMul = isApexHang
        ? (FIREWORK_CONFIG.BURST?.apexSpeedMultiplier ?? 3.0)
        : 1.0;
      const slowBurstSpeedMul = isSlowBurst
        ? ((FIREWORK_CONFIG.DYNAMICS_PROFILES?.floating?.baseSpeed ?? 36) / (FIREWORK_CONFIG.BURST?.baseSpeed ?? 74))
        : 1.0;
      const speed = baseSpeed *
        (useContourMagnitude ? 1.15 : 1) *
        shellSizeScale *
        speedJitterScale *
        (isDyingEmber ? 0.85 : 1.0) *
        apexSpeedMul *
        slowBurstSpeedMul;

      const normDir = direction.clone().normalize();
      const velocityVal = direction.multiplyScalar(speed);

      let particleColor = burstColor;
      if (isCoreParticle) {
        const fallbackColor = new THREE.Color(FIREWORK_COLORS[(Math.random() * FIREWORK_COLORS.length) | 0]);
        const finalCoreBaseColor = preset?.pistilColor
          ? new THREE.Color(preset.pistilColor)
          : fallbackColor;
        particleColor = finalCoreBaseColor.lerp(
          whiteColor,
          0.08 + Math.random() * 0.12
        );
      } else if (normalizedEffect === 'ghost') {
        const dot = normDir.x * effectState.ghostAxis.x
          + normDir.y * effectState.ghostAxis.y
          + normDir.z * effectState.ghostAxis.z;
        if (dot < 0) {
          particleColor = burstColor;
        } else {
          particleColor = color2Blend;
        }
      } else if (normalizedEffect === 'crysanthemum-cc') {
        particleColor = burstColor;
      } else if ((particleShape === 'sphere_rings' || particleShape === 'sphere_meridians') && rawDir?.ringIndex !== undefined) {
        if (preset?.ringColors && Array.isArray(preset.ringColors) && preset.ringColors.length > 0) {
          const ringColorHex = preset.ringColors[rawDir.ringIndex % preset.ringColors.length];
          particleColor = new THREE.Color(ringColorHex);
        } else if (preset?.colorPerRing && color2Blend) {
          particleColor = (rawDir.ringIndex % 2 === 0) ? burstColor : color2Blend;
        } else {
          particleColor = burstColor;
        }
      }

      const finalColorVal = particleColor.clone().multiplyScalar(brightnessIntensity);

      let ghostDotVal = 0;
      if (normalizedEffect === 'ghost') {
        const speedVal = velocityVal.length();
        const nx = speedVal > 0 ? velocityVal.x / speedVal : 0;
        const ny = speedVal > 0 ? velocityVal.y / speedVal : 0;
        const nz = speedVal > 0 ? velocityVal.z / speedVal : 0;
        ghostDotVal = nx * effectState.ghostAxis.x
          + ny * effectState.ghostAxis.y
          + nz * effectState.ghostAxis.z;
      }

      let spiralIndexVal = 0;
      if (normalizedEffect === 'crysanthemum-spiral') {
        const speedVal = velocityVal.length();
        const nx = speedVal > 0 ? velocityVal.x / speedVal : 0;
        const ny = speedVal > 0 ? velocityVal.y / speedVal : 0;
        const nz = speedVal > 0 ? velocityVal.z / speedVal : 0;
        const normH = (ny + 1.0) * 0.5; // 0 (bottom pole) to 1 (top pole)
        const azimuth = Math.atan2(nz, nx);
        const normAzimuth = (azimuth + Math.PI) / (Math.PI * 2.0);
        const turns = 3.5;
        const rawSpiral = (1.0 - normH) * turns + normAzimuth;
        spiralIndexVal = Math.max(0, Math.min(1, rawSpiral / (turns + 1.0)));
      } else if (normalizedEffect === 'crysanthemum-spiral-v2') {
        if (isSpiralArm) {
          spiralIndexVal = i / Math.max(1, spiralArmCount - 1);
        } else {
          spiralIndexVal = 1.0;
        }
      }

      const isNestedTrigger = isNestedParent && nestedTriggerIndices.has(i);
      let particleMaxLife;
      let particleVelocity = velocityVal;

      let particlePhase = 0;
      if (hasCascadeWave && burstParticleCount > 1) {
        if (
          cascadeMode === 'parallel-rings-equator-out'
          || cascadeMode === 'parallel_rings_equator_out'
        ) {
          const rawRingCount = preset?.cascadeRings ?? preset?.ringCount ?? FIREWORK_CONFIG.CASCADE_WAVE?.defaultRings ?? 8;
          const ringCount = Math.max(3, Math.min(24, Math.round(Number(rawRingCount) || 8)));
          if (rawDir?.ringIndex !== undefined && rawDir?.ringIndex !== null) {
            const actualRingCount = rawDir?.ringCount ?? ringCount;
            const mid = (actualRingCount - 1) / 2.0;
            particlePhase = Math.abs(rawDir.ringIndex - mid) / Math.max(0.5, mid);
          } else {
            const normDist = Math.abs(direction.dot(waveVector));
            const ringIndex = Math.min(ringCount - 1, Math.floor(normDist * ringCount));
            particlePhase = ringIndex / Math.max(1, ringCount - 1);
          }
        } else if (isRandomShuffle && ringShuffleMap) {
          const rawRingCount = preset?.cascadeRings ?? preset?.ringCount ?? FIREWORK_CONFIG.CASCADE_WAVE?.defaultRings ?? 8;
          const ringCount = Math.max(3, Math.min(24, Math.round(Number(rawRingCount) || 8)));
          if (rawDir?.ringIndex !== undefined && rawDir?.ringIndex !== null) {
            const shuffledRank = ringShuffleMap[rawDir.ringIndex % ringShuffleMap.length];
            particlePhase = shuffledRank / Math.max(1, ringShuffleMap.length - 1);
          } else {
            const proj = direction.dot(waveVector);
            const normH = Math.max(0, Math.min(1, (1.0 - proj) * 0.5));
            const ringIndex = Math.min(ringCount - 1, Math.floor(normH * ringCount));
            const shuffledRank = ringShuffleMap[ringIndex % ringShuffleMap.length];
            particlePhase = shuffledRank / Math.max(1, ringShuffleMap.length - 1);
          }
        } else if (
          cascadeMode === 'random'
          || cascadeMode === 'random-direction'
          || cascadeMode === 'random_direction'
          || cascadeMode === 'custom-angle'
          || cascadeMode === 'custom_angle'
          || cascadeMode === 'left-to-right'
          || cascadeMode === 'right-to-left'
          || cascadeMode === 'diagonal-down'
          || cascadeMode === 'diagonal-up'
          || cascadeMode === 'parallel-rings'
          || cascadeMode === 'parallel_rings'
          || cascadeMode === 'parallel-rings-top-down'
          || cascadeMode === 'parallel_rings_top_down'
          || cascadeMode === 'parallel-rings-bottom-up'
          || cascadeMode === 'parallel_rings_bottom_up'
          || cascadeMode === 'top-down'
          || cascadeMode === 'top_down'
          || cascadeMode === 'bottom-up'
          || cascadeMode === 'bottom_up'
        ) {
          const rawRingCount = preset?.cascadeRings ?? preset?.ringCount ?? FIREWORK_CONFIG.CASCADE_WAVE?.defaultRings ?? 8;
          const ringCount = Math.max(3, Math.min(24, Math.round(Number(rawRingCount) || 8)));
          if (rawDir?.ringIndex !== undefined && rawDir?.ringIndex !== null) {
            const actualRingCount = rawDir?.ringCount ?? ringCount;
            particlePhase = rawDir.ringIndex / Math.max(1, actualRingCount - 1);
          } else {
            const proj = direction.dot(waveVector);
            const normH = Math.max(0, Math.min(1, (1.0 - proj) * 0.5));
            const ringIndex = Math.min(ringCount - 1, Math.floor(normH * ringCount));
            particlePhase = ringIndex / Math.max(1, ringCount - 1);
          }
        } else if (cascadeMode === 'clockwise' || cascadeMode === 'clockwise_sweep') {
          const sweepDir = localDir || direction;
          const theta = Math.atan2(sweepDir.z, sweepDir.x);
          particlePhase = (theta + Math.PI) / (Math.PI * 2.0);
        } else if (cascadeMode === 'counter-clockwise' || cascadeMode === 'counter_clockwise_sweep') {
          const sweepDir = localDir || direction;
          const theta = Math.atan2(sweepDir.z, sweepDir.x);
          particlePhase = 1.0 - (theta + Math.PI) / (Math.PI * 2.0);
        } else if (cascadeMode === 'sequential' || cascadeMode === 'index') {
          particlePhase = i / Math.max(1, burstParticleCount - 1);
        } else if (cascadeMode === 'radial-inward' || cascadeMode === 'radial_inward') {
          const speedNorm = baseSpeed / (profileBaseSpeed * 1.5 || 1.0);
          particlePhase = Math.max(0, Math.min(1, 1.0 - speedNorm));
        } else {
          // radial-outward (default)
          if (isCompositeCore) {
            particlePhase = isCoreParticle
              ? (i / Math.max(1, coreCount - 1)) * 0.35
              : 0.35 + ((i - coreCount) / Math.max(1, burstParticleCount - coreCount - 1)) * 0.65;
          } else {
            particlePhase = i / Math.max(1, burstParticleCount - 1);
          }
          particlePhase = Math.max(0, Math.min(1, particlePhase));
        }
      }
      const particlePhaseDelay = hasCascadeWave ? (particlePhase * cascadeDuration) : 0.0;

      let uniformShellMaxLife = 0;
      if (isNestedTrigger) {
        // Tất cả hạt pháo con có cùng chính xác thời gian sống để nổ đồng loạt
        particleMaxLife = nestedBurstDelay;
        uniformShellMaxLife = nestedBurstDelay;
        const triggerSpeed = profileBaseSpeed * 1.0 * shellSizeScale;
        particleVelocity = direction.clone().normalize().multiplyScalar(
          triggerSpeed
        );
      } else {
        const lifeJitter = hasCascadeWave
          ? (FIREWORK_CONFIG.CASCADE_WAVE?.lifeJitter ?? 0.02)
          : (dynamicsProfile?.lifeJitter ?? BURST_LIFE_JITTER);
        const lifeJitterScale = 1.0 + (Math.random() - 0.5) * (lifeJitter * 2);
        const baseMaxLife = BURST_LIFE * lifeJitterScale;
        const apexLifeMul = isApexHang ? 1.35 : 1.0;
        const lifeMultiplier = isEffectiveLongBurn
          ? baseLifeMul
          : (isDyingEmber ? 2.0 * baseLifeMul : apexLifeMul * baseLifeMul);
        particleMaxLife = (baseMaxLife * lifeMultiplier) + particlePhaseDelay;
        uniformShellMaxLife = BURST_LIFE * (isEffectiveLongBurn ? baseLifeMul : (apexLifeMul * baseLifeMul));
      }

      const baseParticleDrag = (preset?.drag !== undefined)
        ? preset.drag
        : (dynamicsProfile?.baseDrag ?? BURST_BASE_DRAG);
      const dragJitter = dynamicsProfile?.dragJitter ?? BURST_DRAG_JITTER;
      const dragJitterScale = (particleShape === 'text_word')
        ? 1.0
        : (1.0 + (Math.random() - 0.5) * (dragJitter * 2));
      const particleDrag = Math.max(
        0.1,
        baseParticleDrag * dragJitterScale
      );

      const hasParticleTadpole = isTadpoleFlurryShell
        && !isDyingEmber
        && (Math.random() < (FIREWORK_CONFIG.COMET_TADPOLE?.burstActivationRatio ?? 0.35));

      const tadpoleVarCfg = FIREWORK_CONFIG.COMET_TADPOLE?.variance || {};
      const isWildTadpole = Math.random() < (tadpoleVarCfg.wildDeflectionChance ?? 0.30);
      const tadpoleDeflectionScale = isWildTadpole
        ? (1.8 + Math.random() * ((tadpoleVarCfg.deflectionMax ?? 3.2) - 1.8))
        : ((tadpoleVarCfg.deflectionMin ?? 0.25) + Math.random() * 0.75);
      const tadpoleSizeScale = (tadpoleVarCfg.sizeMin ?? 0.55)
        + Math.random() * ((tadpoleVarCfg.sizeMax ?? 1.65) - (tadpoleVarCfg.sizeMin ?? 0.55));
      const tadpoleDensityScale = (tadpoleVarCfg.densityMin ?? 0.50)
        + Math.random() * ((tadpoleVarCfg.densityMax ?? 1.80) - (tadpoleVarCfg.densityMin ?? 0.50));

      const hasParticleErraticDart = isErraticDartShell
        && !isDyingEmber
        && (Math.random() < (FIREWORK_CONFIG.ERRATIC_DART?.activationRatio ?? 0.40));

      const effectiveTadpoleHeadColor = (hasParticleTadpole && preset?.tadpoleColor)
        ? new THREE.Color(preset.tadpoleColor).multiplyScalar(brightnessIntensity)
        : finalColorVal;

      const particle = BurstParticleFactory.createParticle({
        position,
        velocity: particleVelocity,
        color: effectiveTadpoleHeadColor,
        baseColor: effectiveTadpoleHeadColor,
        color2: color2Scaled,
        age: 0,
        maxLife: particleMaxLife,
        isLongBurn: isEffectiveLongBurn,
        isApexHang,
        isSlowBurst,
        effectType: isGhostEffect
          ? 'ghost'
          : (isCCEffect ? 'crysanthemum-cc' : normalizedEffect),
        crackle: !preset?.isNestedChild
          && !isDyingEmber
          && (crackleEnabled || normalizedEffect === 'crackle'),
        crackleTriggered: false,
        phase: ((particleShape === 'sphere_rings' || particleShape === 'sphere_meridians') && rawDir?.ringIndex !== undefined && rawDir?.ringIndex !== null)
          ? rawDir.ringIndex * 0.75
          : (effectState.phase ? effectState.phase[i] : 0),
        preset,
        heightProfile,
        effectState,
        ghostDot: ghostDotVal,
        spiralIndex: spiralIndexVal,
        isSpiralArm: Boolean(isSpiralArm),
        ringIndex: rawDir?.ringIndex ?? null,
        particleIndex: i,
        totalParticleCount: burstParticleCount,
        shellId: shellId ?? Math.floor(Math.random() * 100000000),
        isDyingEmber,
        isNestedTrigger,
        effects: effectsList,
        hasNoTrail,
        hasNoHead,
        dragCoefficient: particleDrag,
        dynamicsProfile,
        hasBurstSmoke: isBurstSmokeActive,
        hasSmokeTrail: isSmokeTrailActive,
        smokeTrailStartTime: preset?.smokeTrailStartTime,
        smokeTrailDuration: preset?.smokeTrailDuration,
        burstSmokeLimit: 0.28 + Math.random() * 0.10,
        isCrossette: isCrossetteShell
          && !isDyingEmber
          && crossetteSplitMap.has(i),
        crossetteSplitTime: particleMaxLife * (crossetteSplitMap.get(i) ?? 0.5),
        crossetteSplitDone: false,
        isSecondBurst: isSecondBurstShell
          && !isDyingEmber
          && secondBurstMap.has(i),
        secondBurstConfig: secondBurstMap.get(i)?.childShell || null,
        secondBurstTime: secondBurstMap.get(i)?.isSimultaneous
          ? uniformShellMaxLife * (secondBurstMap.get(i)?.timingRatio ?? 0.5)
          : particleMaxLife * (secondBurstMap.get(i)?.timingRatio ?? 0.5),
        secondBurstDone: false,
        hasTadpoleFlurry: hasParticleTadpole,
        tadpoleColor: preset?.tadpoleColor || null,
        tadpoleFlurryColor: preset?.tadpoleFlurryColor || preset?.tadpoleColor || null,
        tadpoleArrowTimer: Math.random() * 0.065,
        tadpoleDeflectionScale,
        tadpoleSizeScale,
        tadpoleDensityScale,
        hasFlurried: false,
        hasErraticDart: hasParticleErraticDart,
        erraticDartTriggerRatio: (FIREWORK_CONFIG.ERRATIC_DART?.triggerRatioMin ?? 0.70)
          + Math.random() * (
            (FIREWORK_CONFIG.ERRATIC_DART?.triggerRatioMax ?? 0.76)
            - (FIREWORK_CONFIG.ERRATIC_DART?.triggerRatioMin ?? 0.70)
          ),
        erraticDartTriggered: false,
        erraticDartTrailTimer: Math.random() * (FIREWORK_CONFIG.ERRATIC_DART?.trailInterval ?? 0.032),
        erraticDartFlash: 1.0,
        erraticDartWigglePhase: Math.random() * Math.PI * 2,
        erraticDartWiggleFreq: (FIREWORK_CONFIG.ERRATIC_DART?.wobbleFreq ?? 22.0)
          * (0.85 + Math.random() * 0.30),
        erraticDartWiggleAmp: (FIREWORK_CONFIG.ERRATIC_DART?.wobbleAmp ?? 26.0)
          * (0.85 + Math.random() * 0.30),
        phaseDelay: particlePhaseDelay,
        hasCascadeWave,
        hasTerminalFlare,
        terminalFlareTriggerRatio: preset?.terminalFlareTriggerRatio,
        terminalFlareDuration: preset?.terminalFlareDuration,
        terminalFlareIntensity: preset?.terminalFlareIntensity,
        terminalFlareSizeMultiplier: preset?.terminalFlareSizeMultiplier,
        terminalFlareColor: preset?.terminalFlareColor
      });

      newParticles.push(particle);
    }

    if (isTadpoleFlurryShell && newParticles.length > 0 && !newParticles.some((p) => p.hasTadpoleFlurry)) {
      const candidate = newParticles.find((p) => !p.isDyingEmber) || newParticles[0];
      if (candidate) {
        candidate.hasTadpoleFlurry = true;
        if (preset?.tadpoleColor) {
          candidate.color = new THREE.Color(preset.tadpoleColor).multiplyScalar(brightnessIntensity);
          candidate.baseColor = candidate.color.clone();
        }
      }
    }

    if (isErraticDartShell && newParticles.length > 0 && !newParticles.some((p) => p.hasErraticDart)) {
      const candidate = newParticles.find((p) => !p.isDyingEmber) || newParticles[0];
      if (candidate) {
        candidate.hasErraticDart = true;
      }
    }

    const excess = (this.burstParticles.length + newParticles.length) - this.maxBurstParticles;
    if (excess > 0) {
      this.burstParticles.splice(0, excess);
    }
    for (let k = 0; k < newParticles.length; k++) {
      this.burstParticles.push(newParticles[k]);
    }
  }

  createRandomBurstRotation() {
    return BurstParticleFactory.createRandomBurstRotation();
  }

  buildCascadeWaveContext(hasCascadeWave, preset) {
    const rawDuration = preset?.cascadeDuration ?? preset?.cascadeWaveDuration;
    const cascadeDuration = (rawDuration !== undefined && !isNaN(Number(rawDuration)))
      ? Math.max(0.05, Number(rawDuration))
      : (FIREWORK_CONFIG.CASCADE_WAVE?.defaultDuration ?? 0.60);
    const cascadeMode = preset?.cascadeMode
      || preset?.cascadeWaveMode
      || preset?.cascadeDirection
      || preset?.cascadeWaveDirection
      || (FIREWORK_CONFIG.CASCADE_WAVE?.defaultMode ?? 'radial-outward');
    const rawRingCount = preset?.cascadeRings
      ?? preset?.ringCount
      ?? FIREWORK_CONFIG.CASCADE_WAVE?.defaultRings
      ?? 8;
    const ringCount = Math.max(3, Math.min(24, Math.round(Number(rawRingCount) || 8)));

    const waveVector = new THREE.Vector3(0, 1, 0);
    const waveQuat = new THREE.Quaternion();
    let isRandomShuffle = false;
    let ringShuffleMap = null;

    if (hasCascadeWave) {
      if (
        cascadeMode === 'random'
        || cascadeMode === 'random-direction'
        || cascadeMode === 'random_direction'
        || cascadeMode === 'parallel-rings'
        || cascadeMode === 'parallel_rings'
        || cascadeMode === 'parallel-rings-top-down'
        || cascadeMode === 'parallel_rings_top_down'
      ) {
        const randAngle = Math.random() * Math.PI * 2;
        const randZ = (Math.random() - 0.5) * 0.4;
        const planarFactor = Math.sqrt(Math.max(0, 1.0 - randZ * randZ));
        waveVector.set(
          -Math.sin(randAngle) * planarFactor,
          Math.cos(randAngle) * planarFactor,
          randZ
        ).normalize();
      } else if (
        cascadeMode === 'bottom-up'
        || cascadeMode === 'parallel-rings-bottom-up'
        || cascadeMode === 'parallel_rings_bottom_up'
      ) {
        waveVector.set(0, -1, 0);
      } else if (
        cascadeMode === 'left-to-right'
        || cascadeMode === 'horizontal-left-right'
        || cascadeMode === 'horizontal_left_right'
      ) {
        waveVector.set(-1, 0, 0);
      } else if (
        cascadeMode === 'right-to-left'
        || cascadeMode === 'horizontal-right-left'
        || cascadeMode === 'horizontal_right_left'
      ) {
        waveVector.set(1, 0, 0);
      } else if (cascadeMode === 'diagonal-down' || cascadeMode === 'diagonal_down') {
        waveVector.set(-1, 1, 0).normalize();
      } else if (cascadeMode === 'diagonal-up' || cascadeMode === 'diagonal_up') {
        waveVector.set(-1, -1, 0).normalize();
      } else if (
        cascadeMode === 'custom-angle'
        || cascadeMode === 'custom_angle'
        || (preset?.cascadeAngle !== undefined && !isNaN(Number(preset.cascadeAngle)))
        || (preset?.cascadeWaveAngle !== undefined && !isNaN(Number(preset.cascadeWaveAngle)))
      ) {
        const angleDeg = Number(preset?.cascadeAngle ?? preset?.cascadeWaveAngle) || 0;
        const angleRad = (angleDeg * Math.PI) / 180.0;
        waveVector.set(
          -Math.sin(angleRad),
          Math.cos(angleRad),
          0
        ).normalize();
      } else if (
        cascadeMode === 'random-shuffle'
        || cascadeMode === 'random_shuffle'
        || cascadeMode === 'random-rings'
      ) {
        isRandomShuffle = true;
        const indices = Array.from({ length: ringCount }, (_, idx) => idx);
        for (let k = indices.length - 1; k > 0; k--) {
          const j = Math.floor(Math.random() * (k + 1));
          const tmp = indices[k];
          indices[k] = indices[j];
          indices[j] = tmp;
        }
        ringShuffleMap = indices;
      }

      if (Math.abs(waveVector.y - 1.0) > 0.0001) {
        if (Math.abs(waveVector.y + 1.0) < 0.0001) {
          waveQuat.setFromAxisAngle(_waveScratchAxisZ, Math.PI);
        } else {
          waveQuat.setFromUnitVectors(_waveScratchUp, waveVector);
        }
      }
    }

    return {
      hasCascadeWave: Boolean(hasCascadeWave),
      cascadeDuration,
      cascadeMode,
      ringCount,
      waveVector,
      waveQuat,
      isRandomShuffle,
      ringShuffleMap
    };
  }

  computeCascadeWaveDelay(ctx, params) {
    if (!ctx || !ctx.hasCascadeWave || !params || params.totalCount <= 1) {
      return 0.0;
    }

    const {
      cascadeDuration,
      cascadeMode,
      ringCount,
      waveVector,
      isRandomShuffle,
      ringShuffleMap
    } = ctx;
    const { direction, localDir, rawDir, index, totalCount, speedNorm = 0.5 } = params;

    let particlePhase = 0;
    if (
      cascadeMode === 'parallel-rings-equator-out'
      || cascadeMode === 'parallel_rings_equator_out'
    ) {
      if (rawDir?.ringIndex !== undefined && rawDir?.ringIndex !== null) {
        const actualRingCount = rawDir?.ringCount ?? ringCount;
        const mid = (actualRingCount - 1) / 2.0;
        particlePhase = Math.abs(rawDir.ringIndex - mid) / Math.max(0.5, mid);
      } else {
        const normDist = Math.abs(direction.dot(waveVector));
        const ringIndex = Math.min(ringCount - 1, Math.floor(normDist * ringCount));
        particlePhase = ringIndex / Math.max(1, ringCount - 1);
      }
    } else if (isRandomShuffle && ringShuffleMap) {
      if (rawDir?.ringIndex !== undefined && rawDir?.ringIndex !== null) {
        const shuffledRank = ringShuffleMap[rawDir.ringIndex % ringShuffleMap.length];
        particlePhase = shuffledRank / Math.max(1, ringShuffleMap.length - 1);
      } else {
        const proj = direction.dot(waveVector);
        const normH = Math.max(0, Math.min(1, (1.0 - proj) * 0.5));
        const ringIndex = Math.min(ringCount - 1, Math.floor(normH * ringCount));
        const shuffledRank = ringShuffleMap[ringIndex % ringShuffleMap.length];
        particlePhase = shuffledRank / Math.max(1, ringShuffleMap.length - 1);
      }
    } else if (
      cascadeMode === 'random'
      || cascadeMode === 'random-direction'
      || cascadeMode === 'random_direction'
      || cascadeMode === 'custom-angle'
      || cascadeMode === 'custom_angle'
      || cascadeMode === 'left-to-right'
      || cascadeMode === 'right-to-left'
      || cascadeMode === 'diagonal-down'
      || cascadeMode === 'diagonal-up'
      || cascadeMode === 'parallel-rings'
      || cascadeMode === 'parallel_rings'
      || cascadeMode === 'parallel-rings-top-down'
      || cascadeMode === 'parallel_rings_top_down'
      || cascadeMode === 'parallel-rings-bottom-up'
      || cascadeMode === 'parallel_rings_bottom_up'
      || cascadeMode === 'top-down'
      || cascadeMode === 'top_down'
      || cascadeMode === 'bottom-up'
      || cascadeMode === 'bottom_up'
    ) {
      if (rawDir?.ringIndex !== undefined && rawDir?.ringIndex !== null) {
        const actualRingCount = rawDir?.ringCount ?? ringCount;
        particlePhase = rawDir.ringIndex / Math.max(1, actualRingCount - 1);
      } else {
        const proj = direction.dot(waveVector);
        const normH = Math.max(0, Math.min(1, (1.0 - proj) * 0.5));
        const ringIndex = Math.min(ringCount - 1, Math.floor(normH * ringCount));
        particlePhase = ringIndex / Math.max(1, ringCount - 1);
      }
    } else if (cascadeMode === 'clockwise' || cascadeMode === 'clockwise_sweep') {
      const sweepDir = localDir || direction;
      const theta = Math.atan2(sweepDir.z, sweepDir.x);
      particlePhase = (theta + Math.PI) / (Math.PI * 2.0);
    } else if (cascadeMode === 'counter-clockwise' || cascadeMode === 'counter_clockwise_sweep') {
      const sweepDir = localDir || direction;
      const theta = Math.atan2(sweepDir.z, sweepDir.x);
      particlePhase = 1.0 - (theta + Math.PI) / (Math.PI * 2.0);
    } else if (cascadeMode === 'sequential' || cascadeMode === 'index') {
      particlePhase = index / Math.max(1, totalCount - 1);
    } else if (cascadeMode === 'radial-inward' || cascadeMode === 'radial_inward') {
      particlePhase = Math.max(0, Math.min(1, 1.0 - speedNorm));
    } else {
      particlePhase = index / Math.max(1, totalCount - 1);
    }

    return Math.max(0, Math.min(1, particlePhase)) * cascadeDuration;
  }

  spawnSecondBurst(p, activeParticles) {
    if (!p || !p.secondBurstConfig) return;
    const cfg = p.secondBurstConfig;
    const childShape = BurstShapeGenerator.resolveShape(cfg.shapeType || 'sphere');
    const childDynamics = cfg.dynamicsType || 'standard';
    const childScale = typeof cfg.scale === 'number' ? cfg.scale : 0.35;
    const isRandomChildColor = !cfg.color || cfg.color === 'random';
    const childColor = new THREE.Color(
      isRandomChildColor
        ? FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)]
        : cfg.color
    );
    const childEffects = Array.isArray(cfg.effects) ? cfg.effects : [];
    const isInstantBurst = Boolean(cfg.instantBurst);
    const hasPistil = Boolean(cfg.pistil);

    const sbSettings = FIREWORK_CONFIG.SECOND_BURST || {};
    const minP = sbSettings.minParticlesPerChild ?? 8;
    const maxP = sbSettings.maxParticlesPerChild ?? 16;
    const rawChildDensity = Number(cfg.particleCountMultiplier);
    const childParticleMul = (
      cfg.particleCountMultiplier !== undefined
      && Number.isFinite(rawChildDensity)
      && rawChildDensity > 0
    )
      ? rawChildDensity
      : 1.0;
    const childParticleCount = Math.max(
      1,
      Math.round(
        THREE.MathUtils.lerp(minP, maxP, (childScale - 0.15) / 0.65)
        * this.graphicsQualityMultiplier
        * childParticleMul
      )
    );

    const pistilCount = hasPistil
      ? Math.max(4, Math.min(18, Math.round(childParticleCount * 0.4)))
      : 0;

    const totalToSpawn = childParticleCount + pistilCount;
    const maxGlobalBurst = this.maxBurstParticles
      ?? (FIREWORK_CONFIG.SYSTEM?.maxBurstParticles ?? 20000);
    if (activeParticles.length + totalToSpawn > maxGlobalBurst) {
      return;
    }

    const instantSpeedMultiplier = isInstantBurst ? 1.25 : 1.0;
    const baseSpeed = (sbSettings.baseSpeed ?? 38)
      * (0.8 + childScale * 0.5)
      * instantSpeedMultiplier;

    const childLife = (sbSettings.defaultLife ?? 0.9)
      * (0.85 + Math.random() * (sbSettings.lifeJitter ?? 0.3));

    const parentVelInheritance = p.velocity.clone().multiplyScalar(0.2);
    const originPos = p.position.clone();
    const burstRotation = this.createRandomBurstRotation();

    const {
      isCrossetteShell,
      isTadpoleFlurryShell,
      isErraticDartShell,
      hasBurstSmoke: isBurstSmokeActive,
      hasSmokeTrail: isSmokeTrailActive,
      hasCascadeWave: isChildCascadeWave,
      isGhostEffect,
      isCCEffect,
      isLongBurn: isContourLongBurn,
      isApexHang: isContourApexHang,
      isSlowBurst: isContourSlowBurst,
      hasNoTrail: isStageNoTrail,
      hasNoHead: isStageNoHead
    } = BurstParticleFactory.resolveActiveEffectFlags({
      preset: cfg,
      effects: childEffects,
      dynamicsType: childDynamics
    });

    const childCascadeCtx = this.buildCascadeWaveContext(isChildCascadeWave, cfg);

    const childLifeMul = (cfg?.starLifeMultiplier !== undefined && !isNaN(Number(cfg.starLifeMultiplier)))
      ? Math.max(0.01, Number(cfg.starLifeMultiplier))
      : (isContourLongBurn ? (FIREWORK_CONFIG.BURST?.longBurnMultiplier ?? 2.2) : 1.0);

    let childColor2 = null;
    if (cfg.secondColor && cfg.secondColor !== 'random' && cfg.secondColor !== cfg.color) {
      childColor2 = new THREE.Color(cfg.secondColor);
    } else if (cfg.secondColor === 'random') {
      childColor2 = new THREE.Color(
        FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)]
      );
    } else if (isGhostEffect || isCCEffect) {
      childColor2 = childColor.clone();
    }

    const crossetteSplitMap = new Map();
    if (isCrossetteShell && childParticleCount >= 4) {
      const targetCrossetteCount = Math.max(2, Math.min(4, Math.floor(childParticleCount * 0.3)));
      const pool = Array.from({ length: childParticleCount }, (_, idx) => idx);
      for (let k = 0; k < targetCrossetteCount; k++) {
        const randIdx = k + Math.floor(Math.random() * (pool.length - k));
        const temp = pool[k];
        pool[k] = pool[randIdx];
        pool[randIdx] = temp;
      }
      for (let k = 0; k < targetCrossetteCount; k++) {
        const pIdx = pool[k];
        const staggeredRatio = 0.35 + (k / Math.max(1, targetCrossetteCount - 1)) * 0.25;
        crossetteSplitMap.set(pIdx, THREE.MathUtils.clamp(staggeredRatio, 0.30, 0.65));
      }
    }

    const childEffectKeys = childEffects.map((e) => (
      typeof e === 'object' && e !== null ? (e.type || e.key) : e
    ));
    const childEffectState = {
      ...BurstEffectProcessor.initialize(
        childDynamics,
        childParticleCount,
        {
          ...cfg,
          effects: childEffects,
          strobe: childEffectKeys.includes('strobe')
            || childEffectKeys.includes('white-strobe')
            || childEffectKeys.includes('glitter-strobe')
            || Boolean(cfg.strobe),
          crackle: childEffectKeys.includes('crackle') || Boolean(cfg.crackle),
          flow: childEffectKeys.includes('flow') || childDynamics === 'flow',
          ghost: isGhostEffect,
          crossette: isCrossetteShell
        }
      ),
      shapeType: childShape
    };

    const dynamicsProfile = BurstEffectProcessor.getDynamicsProfile(
      childDynamics,
      childShape,
      cfg
    );

    // 1. Spawn Outer Shell Particles
    const outerParticles = [];
    for (let k = 0; k < childParticleCount; k++) {
      const angle = (k / childParticleCount) * Math.PI * 2;
      const rawDir = BurstShapeGenerator.direction(
        childShape,
        angle,
        k,
        childParticleCount,
        cfg
      );
      const localDir = rawDir.clone();
      const dir = rawDir.clone().applyQuaternion(burstRotation).normalize();
      const childPhaseDelay = this.computeCascadeWaveDelay(
        childCascadeCtx,
        {
          direction: dir,
          localDir,
          rawDir,
          index: k,
          totalCount: childParticleCount,
          speedNorm: 0.5
        }
      );
      const speedVariance = (isInstantBurst ? 0.95 : 0.85) + Math.random() * 0.3;
      const contourApexSpeedMul = isContourApexHang
        ? (FIREWORK_CONFIG.BURST?.apexSpeedMultiplier ?? 3.0)
        : 1.0;
      const contourSlowBurstSpeedMul = isContourSlowBurst
        ? ((FIREWORK_CONFIG.DYNAMICS_PROFILES?.floating?.baseSpeed ?? 36) / (FIREWORK_CONFIG.BURST?.baseSpeed ?? 74))
        : 1.0;
      const vel = dir.multiplyScalar(
        baseSpeed * speedVariance * contourApexSpeedMul * contourSlowBurstSpeedMul
      ).add(parentVelInheritance);

      const hasParticleErraticDart = isErraticDartShell
        && (Math.random() < (FIREWORK_CONFIG.ERRATIC_DART?.activationRatio ?? 0.40));
      const hasParticleTadpole = isTadpoleFlurryShell
        && (Math.random() < (FIREWORK_CONFIG.COMET_TADPOLE?.burstActivationRatio ?? 0.35));

      const tadpoleVarCfg = FIREWORK_CONFIG.COMET_TADPOLE?.variance || {};
      const isWildTadpole = Math.random() < (tadpoleVarCfg.wildDeflectionChance ?? 0.30);
      const tadpoleDeflectionScale = isWildTadpole
        ? (1.8 + Math.random() * ((tadpoleVarCfg.deflectionMax ?? 3.2) - 1.8))
        : ((tadpoleVarCfg.deflectionMin ?? 0.25) + Math.random() * 0.75);
      const tadpoleSizeScale = (tadpoleVarCfg.sizeMin ?? 0.55)
        + Math.random() * ((tadpoleVarCfg.sizeMax ?? 1.65) - (tadpoleVarCfg.sizeMin ?? 0.55));
      const tadpoleDensityScale = (tadpoleVarCfg.densityMin ?? 0.50)
        + Math.random() * ((tadpoleVarCfg.densityMax ?? 1.80) - (tadpoleVarCfg.densityMin ?? 0.50));

      const effectiveChildColor = (hasParticleTadpole && cfg?.tadpoleColor)
        ? new THREE.Color(cfg.tadpoleColor).multiplyScalar(brightnessIntensity)
        : childColor;

      const baseChildMaxLife = isContourLongBurn
        ? childLife * (FIREWORK_CONFIG.BURST?.longBurnMultiplier ?? 2.2)
        : childLife * childLifeMul * (isContourApexHang ? 1.35 : 1.0);

      const particle = BurstParticleFactory.createParticle({
        position: originPos,
        velocity: vel,
        color: effectiveChildColor,
        baseColor: effectiveChildColor,
        color2: childColor2,
        age: 0,
        maxLife: baseChildMaxLife + childPhaseDelay,
        isLongBurn: isContourLongBurn || childLifeMul >= 1.5,
        isApexHang: isContourApexHang,
        isSlowBurst: isContourSlowBurst,
        hasCascadeWave: isChildCascadeWave,
        phaseDelay: childPhaseDelay,
        effectType: isGhostEffect ? 'ghost' : (isCCEffect ? 'crysanthemum-cc' : childDynamics),
        crackle: childEffects.includes('crackle') || Boolean(cfg.crackle),
        phase: (childEffectState.phase && childEffectState.phase[k] !== undefined)
          ? childEffectState.phase[k]
          : Math.random() * Math.PI * 2,
        preset: {
          ...pickSubShellEffectProps(cfg),
          shapeType: childShape,
          dynamicsType: childDynamics,
          effects: childEffects,
          secondBurst: null
        },
        terminalFlareColor: cfg?.terminalFlareColor,
        heightProfile: p.heightProfile,
        effectState: childEffectState,
        particleIndex: k,
        totalParticleCount: childParticleCount,
        shellId: p.shellId,
        effects: childEffects,
        hasNoTrail: isStageNoTrail,
        hasNoHead: isStageNoHead,
        hasBurstSmoke: isBurstSmokeActive,
        hasSmokeTrail: isSmokeTrailActive,
        smokeTrailStartTime: cfg?.smokeTrailStartTime ?? p.preset?.smokeTrailStartTime,
        smokeTrailDuration: cfg?.smokeTrailDuration ?? p.preset?.smokeTrailDuration,
        burstSmokeLimit: 0.28 + Math.random() * 0.10,
        isCrossette: isCrossetteShell && crossetteSplitMap.has(k),
        crossetteSplitTime: childLife * (crossetteSplitMap.get(k) ?? 0.5),
        crossetteSplitDone: false,
        renderSize: Math.min(
          MAX_BURST_POINT_SIZE,
          Math.max(10, (p.renderSize || BASE_BURST_POINT_SIZE) * childScale * 1.15)
        ),
        renderOpacity: 0.85,
        isSecondBurstChild: true,
        dynamicsProfile,
        dragCoefficient: dynamicsProfile?.baseDrag ?? BURST_BASE_DRAG,
        hasTadpoleFlurry: hasParticleTadpole,
        tadpoleColor: cfg?.tadpoleColor || null,
        tadpoleFlurryColor: cfg?.tadpoleFlurryColor || cfg?.tadpoleColor || null,
        tadpoleArrowTimer: Math.random() * 0.065,
        tadpoleDeflectionScale,
        tadpoleSizeScale,
        tadpoleDensityScale,
        hasErraticDart: hasParticleErraticDart,
        erraticDartTriggerRatio: (FIREWORK_CONFIG.ERRATIC_DART?.triggerRatioMin ?? 0.70)
          + Math.random() * (
            (FIREWORK_CONFIG.ERRATIC_DART?.triggerRatioMax ?? 0.76)
            - (FIREWORK_CONFIG.ERRATIC_DART?.triggerRatioMin ?? 0.70)
          ),
        erraticDartTrailTimer: Math.random() * (FIREWORK_CONFIG.ERRATIC_DART?.trailInterval ?? 0.032),
        erraticDartFlash: 1.0,
        erraticDartWigglePhase: Math.random() * Math.PI * 2,
        erraticDartWiggleFreq: (FIREWORK_CONFIG.ERRATIC_DART?.wobbleFreq ?? 22.0)
          * (0.85 + Math.random() * 0.30),
        erraticDartWiggleAmp: (FIREWORK_CONFIG.ERRATIC_DART?.wobbleAmp ?? 26.0)
          * (0.85 + Math.random() * 0.30)
      });

      outerParticles.push(particle);
      activeParticles.push(particle);
    }

    if (isErraticDartShell && outerParticles.length > 0 && !outerParticles.some((item) => item.hasErraticDart)) {
      outerParticles[0].hasErraticDart = true;
    }
    if (isTadpoleFlurryShell && outerParticles.length > 0 && !outerParticles.some((item) => item.hasTadpoleFlurry)) {
      outerParticles[0].hasTadpoleFlurry = true;
    }

    // 2. Spawn Miniature Pistil Core Particles if Pistil Modifier is Active
    if (hasPistil && pistilCount > 0) {
      const pistilColor = new THREE.Color(cfg.pistilColor || '#ffffff');
      const pistilSpeed = baseSpeed * 0.42;
      const pistilEffectState = {
        ...BurstEffectProcessor.initialize('standard', pistilCount, { effects: [] }),
        shapeType: 'sphere'
      };

      for (let pi = 0; pi < pistilCount; pi++) {
        const pAngle = (pi / pistilCount) * Math.PI * 2;
        const rawPistilDir = BurstShapeGenerator.direction(
          'sphere',
          pAngle,
          pi,
          pistilCount,
          cfg
        );
        const pDir = rawPistilDir.applyQuaternion(burstRotation).normalize();
        const pSpeedVar = 0.90 + Math.random() * 0.20;
        const pistilApexSpeedMul = isContourApexHang
          ? (FIREWORK_CONFIG.BURST?.apexSpeedMultiplier ?? 3.0)
          : 1.0;
        const pVel = pDir.multiplyScalar(
          pistilSpeed * pSpeedVar * pistilApexSpeedMul
        ).add(parentVelInheritance);

        const pistilParticle = BurstParticleFactory.createParticle({
          position: originPos,
          velocity: pVel,
          color: pistilColor,
          baseColor: pistilColor,
          color2: null,
          age: 0,
          maxLife: childLife * 0.85,
          isApexHang: isContourApexHang,
          effectType: 'standard',
          crackle: false,
          crackleTriggered: false,
          phase: (pistilEffectState.phase && pistilEffectState.phase[pi] !== undefined)
            ? pistilEffectState.phase[pi]
            : Math.random() * Math.PI * 2,
          preset: {
            shapeType: 'sphere',
            dynamicsType: 'standard',
            effects: [],
            secondBurst: null
          },
          heightProfile: p.heightProfile,
          effectState: pistilEffectState,
          particleIndex: pi,
          totalParticleCount: pistilCount,
          shellId: p.shellId,
          renderSize: Math.min(
            MAX_BURST_POINT_SIZE,
            Math.max(10, (p.renderSize || BASE_BURST_POINT_SIZE) * childScale * 1.05)
          ),
          renderOpacity: 0.85,
          isSecondBurstChild: true,
          dragCoefficient: BURST_BASE_DRAG
        });

        activeParticles.push(pistilParticle);
      }
    }

    const now = performance.now();
    const throttleMs = sbSettings.audioThrottleMs ?? 45;
    if (now - this.lastSecondBurstAudioTime > throttleMs) {
      this.lastSecondBurstAudioTime = now;
      const childBurstSound = cfg.burstSound || 'standard';
      const pitchVariance = 0.98 + Math.random() * 0.12;
      this.emitFireworkEvent(
        'firework:burst',
        {
          position: {
            x: originPos.x,
            y: originPos.y,
            z: originPos.z
          },
          intensity: 0.65,
          isSubBurst: true,
          isSecondBurst: true,
          sound: {
            burst: childBurstSound,
            volumeMultiplier: 0.85,
            pitchMultiplier: pitchVariance
          }
        }
      );
    }
  }

  handleShellUpdate(item, deltaTime, finished) {
    const shouldBurst = item.update(deltaTime);

    // Xử lý nổ pháo con trên đường bay lên (Ascent Sub-Bursts Trail)
    if (
      item.preset?.cometTrail === 'ascent-bursts'
      || Boolean(item.preset?.ascentBursts)
    ) {
      if (!item._ascentBurstMilestones) {
        const count = Math.max(2, Math.min(6, item.preset?.ascentBurstCount || 4));
        item._ascentBurstMilestones = [];
        const step = (0.80 - 0.22) / Math.max(1, count - 1);
        for (let b = 0; b < count; b++) {
          item._ascentBurstMilestones.push(0.22 + b * step);
        }
        item._nextAscentBurstIndex = 0;
      }

      if (item._nextAscentBurstIndex < item._ascentBurstMilestones.length) {
        const currentProgress = item.getProgress ? item.getProgress() : 0;
        const targetProgress = item._ascentBurstMilestones[item._nextAscentBurstIndex];
        if (currentProgress >= targetProgress) {
          this.triggerAscentSubBurst(item, item._nextAscentBurstIndex);
          item._nextAscentBurstIndex++;
        }
      }
    }

    const isSmokeLaunch = item.preset?.cometTrail === 'smoke'
      || (Boolean(item.preset?.flightSmoke) && item.preset?.launchTrail === false);
    const launchTrail = item.preset?.launchTrail !== false && !isSmokeLaunch;
    const activeTrailChance = item.preset?.trailChance !== undefined
      ? item.preset.trailChance
      : 1.0;

    const trailIntensity = item.getTrailIntensity ? item.getTrailIntensity() : 1.0;

    // Neu gan burst tat han ve 0 (trailIntensity <= 0.01) thi khong sinh them vet comet
    if (launchTrail && trailIntensity > 0.01 && Math.random() < activeTrailChance) {
      let customLife = null;
      if (item.preset?.noBurst && item.preset?.starLife) {
        const lifeTime = item.preset.starLife / 1000;
        const remainingLife = Math.max(0.1, lifeTime - item.age);
        const baseTrailLife = (2 + Math.random() * 3) * 0.5;
        customLife = Math.min(baseTrailLife, remainingLife);
      }
      const isFloralChild = item.shellType === 'floral-child';
      const isWiggle = Boolean(item.preset?.wiggleTrail) || item.preset?.cometTrail === 'wiggle';
      const isDetached = !isWiggle && (
        Boolean(item.preset?.detachedTrail)
        || item.preset?.cometTrail === 'detached'
        || item.preset?.cometTrail === 'detached-trail'
        || item.shellType === 'comet_cluster_detached'
      );
      const isThin = (Boolean(item.preset?.thinTrail) || isDetached || isWiggle) && !isFloralChild;
      const isBouquetComet = (item.preset?.isBouquetComet || (isFloralChild && item.preset?.thickTrail)) && !isThin;
      const isThick = (item.preset?.thickTrail || isBouquetComet) && !isThin;
      const ascentCfg = FIREWORK_CONFIG.ASCENT;
      const wiggleCfg = FIREWORK_CONFIG.WIGGLE_TRAIL || {};

      let baseLifeMul;
      if (isWiggle) {
        baseLifeMul = wiggleCfg.trailLifeScale ?? 0.32;
        if (customLife === null) {
          customLife = wiggleCfg.trailCustomLife ?? 0.26;
        }
      } else if (isDetached) {
        baseLifeMul = 0.20;
      } else if (isThin) {
        baseLifeMul = 0.22;
      } else if (isBouquetComet) {
        baseLifeMul = 0.95;
      } else if (isThick) {
        baseLifeMul = 0.7;
      } else {
        baseLifeMul = ascentCfg?.trailLifeMultiplier ?? 0.55;
      }

      const lifeMultiplier = isWiggle
        ? baseLifeMul
        : (isDetached
          ? 0.20
          : (isThin ? 0.22 : baseLifeMul * (0.6 + 0.4 * trailIntensity)));
      const opacity = isWiggle
        ? (wiggleCfg.trailOpacity ?? 0.65) * trailIntensity
        : (isDetached
          ? 0.38 * trailIntensity
          : (isThin
            ? 0.65 * trailIntensity
            : Math.min(
              1.0,
              (ascentCfg?.trailOpacity ?? 1.0) * trailIntensity * (isBouquetComet ? 1.4 : 1.0)
            )));

      const progress = item.getProgress ? item.getProgress() : 0.5;
      const ovalFactor = Math.sin(Math.PI * progress);

      const baseDispersion = ascentCfg?.trailDispersion ?? 0.22;
      const midDispBoost = ascentCfg?.midDispersionBoost ?? 2.2;
      
      let dispersion;
      if (isThin || isDetached) {
        dispersion = 0.0;
      } else if (isBouquetComet) {
        dispersion = 0.35 + Math.random() * 0.2;
      } else {
        dispersion = baseDispersion * (
          0.5 + midDispBoost * Math.pow(ovalFactor, 0.9)
        );
      }

      const prevPos = item.prevPosition || item.mesh.position;
      const currPos = item.mesh.position;
      let subSteps;
      if (isWiggle) {
        const moveDist = prevPos.distanceTo(currPos);
        const maxSpacing = wiggleCfg.maxStepSpacing ?? 0.65;
        subSteps = Math.max(2, Math.min(10, Math.ceil(moveDist / Math.max(0.2, maxSpacing))));
      } else if (isThin || isDetached) {
        subSteps = 2;
      } else if (isBouquetComet) {
        subSteps = 2;
      } else {
        const baseSubSteps = ascentCfg?.subSteps ?? 2;
        const midBonus = ascentCfg?.midSubStepsBonus ?? 2;
        subSteps = baseSubSteps + Math.round(
          midBonus * Math.pow(ovalFactor, 0.85)
        );
      }

      const extraChance = (isThin || isDetached)
        ? 0.0
        : (isBouquetComet ? 0.85 : (ascentCfg?.midExtraParticleChance ?? 0.75) * Math.pow(ovalFactor, 0.85));

      const particleColor = isBouquetComet
        ? item.color.clone().offsetHSL(0, 0, 0.15)
        : (isDetached
          ? item.color.clone().offsetHSL(0, -0.15, -0.12)
          : (isThin ? item.color.clone().offsetHSL(0, 0.05, 0.05) : item.color));

      for (let s = 1; s <= subSteps; s++) {
        const t = s / subSteps;
        const spawnPos = new THREE.Vector3().lerpVectors(
          prevPos,
          currPos,
          t
        );

        if (item.trailOffset) {
          const prevOffset = item.prevTrailOffset || item.trailOffset;
          const currOffset = item.trailOffset;
          const stepOffset = new THREE.Vector3().lerpVectors(
            prevOffset,
            currOffset,
            t
          );
          spawnPos.add(stepOffset);
        }

        if (isDetached) {
          const vel = item.velocity;
          const velSpeed = vel ? vel.length() : 0;
          const velDir = velSpeed > 0.1
            ? vel.clone().normalize()
            : new THREE.Vector3(0, 1, 0);
          // Khoang cach phan tach ro ret theo van toc bay thuc te (16 - 28 met)
          const gapDistance = Math.max(16.0, Math.min(28.0, velSpeed * 0.22));
          spawnPos.addScaledVector(velDir, -gapDistance);
        }

        if (dispersion > 0.02) {
          spawnPos.x += (Math.random() - 0.5) * dispersion;
          spawnPos.z += (Math.random() - 0.5) * dispersion;
        }

        this.trailSystem.spawnTrailParticle(
          spawnPos,
          particleColor,
          lifeMultiplier,
          false,
          customLife,
          opacity,
          false
        );

        // O giai doan giua hoac voi bouquet comet, tao them nhieu hat phu xoe ngang tao do day khoi bau duc
        if (extraChance > 0.2 && !isDetached && Math.random() < extraChance) {
          const sidePos = spawnPos.clone();
          const angle = Math.random() * Math.PI * 2;
          const lateralR = (0.25 + 0.75 * Math.random()) * dispersion;
          sidePos.x += Math.cos(angle) * lateralR;
          sidePos.z += Math.sin(angle) * lateralR;

          this.trailSystem.spawnTrailParticle(
            sidePos,
            particleColor,
            lifeMultiplier * 0.9,
            false,
            customLife,
            opacity * 0.95,
            false
          );
        }

        // Sinh them hat tia lua sang choi doc theo duong bay cua bouquet comet (hoac giai doan giua cua shell me)
        const shouldSpawnSpark = isBouquetComet
          ? Math.random() < 0.35
          : (trailIntensity >= 0.85 && Math.random() < (0.2 + 0.15 * ovalFactor));

        if (shouldSpawnSpark && !item.preset?.sparkleAtEnd && !isDetached) {
          const sparkColor = isBouquetComet
            ? item.color.clone().offsetHSL(
              0,
              0,
              0.35
            )
            : item.color.clone().offsetHSL(
              0,
              0,
              0.2
            );
          this.trailSystem.spawnEffectSpark(
            spawnPos,
            sparkColor,
            false,
            null,
            0,
            0.6 + Math.random() * 0.5
          );
        }

        if (item.preset?.sparkleAtEnd && progress > 0.65) {
          const apexT = (progress - 0.65) / 0.35;
          const sparkleChance = 0.38 + Math.pow(apexT, 1.4) * 0.62;
          if (Math.random() < sparkleChance) {
            const sparkColor = new THREE.Color(0xffffff);

            const sparkVel = new THREE.Vector3(
              (Math.random() - 0.5) * 4.5,
              -1.5 - Math.random() * 4.0,
              (Math.random() - 0.5) * 4.5
            );

            this.trailSystem.spawnEffectSpark(
              currPos,
              sparkColor,
              true,
              sparkVel,
              Math.random() * 1000,
              0.3 + Math.random() * 0.25
            );
          }
        }
      }
    }

    // Vet khoi phong rocket dang tia phan doan lien tuc (Collinear streak smoke trail)
    if (isSmokeLaunch && trailIntensity > 0.01) {
      const prevPos = item.prevPosition || item.mesh.position;
      const currPos = item.mesh.position;
      const moveVec = new THREE.Vector3().subVectors(currPos, prevPos);
      const moveDist = moveVec.length();

      const moveDir = moveDist > 0.001
        ? moveVec.clone().normalize()
        : (item.velocity && item.velocity.lengthSq() > 0.01
            ? item.velocity.clone().normalize()
            : new THREE.Vector3(0, 1, 0));

      const smokeCfg = FIREWORK_CONFIG.SMOKE;
      const stepDist = smokeCfg?.flightSmokeStepDist || 1.2;
      const subPoints = Math.max(
        1,
        Math.min(8, Math.ceil(moveDist / stepDist))
      );

      const defaultSmokeColor = new THREE.Color(0xf2f5f8);
      const smokeColor = (item.preset?.customSmokeColor && item.preset?.smokeColor)
        ? new THREE.Color(item.preset.smokeColor)
        : defaultSmokeColor;

      for (let p = 1; p <= subPoints; p++) {
        const frac = p / subPoints;
        const samplePos = new THREE.Vector3().lerpVectors(
          prevPos,
          currPos,
          frac
        );

        // Hieu ung loe non (conical taper): Diem sat dau phao (frac cao) co do phan tan hep hon
        const taperJitter = (0.2 + 0.35 * (1.0 - frac)) * ((smokeCfg?.flightSmokeScale || 4.8) * 0.12);
        samplePos.x += (Math.random() - 0.5) * taperJitter;
        samplePos.y += (Math.random() - 0.5) * taperJitter;
        samplePos.z += (Math.random() - 0.5) * taperJitter;

        // Van toc luong phut nguoc chieu bay (retro-thrust exhaust velocity)
        const exhaustVel = moveDir.clone().multiplyScalar(
          (-1.6 - Math.random() * 1.2) * (0.8 + 0.4 * (1.0 - frac))
        ).add(
          new THREE.Vector3(
            (Math.random() - 0.5) * 0.8,
            0.3 + Math.random() * 0.8,
            (Math.random() - 0.5) * 0.8
          )
        );

        const smokeLife = (
          (smokeCfg?.flightSmokeLifeMin || 3.5) +
          Math.random() * ((smokeCfg?.flightSmokeLifeMax || 6.5) - (smokeCfg?.flightSmokeLifeMin || 3.5))
        ) * trailIntensity;

        const smokeScale = (smokeCfg?.flightSmokeScale || 4.8) *
          (0.72 + 0.38 * (1.0 - frac)) *
          (0.7 + 0.3 * trailIntensity) +
          Math.random() * 1.2;

        const smokeOptions = {
          life: smokeLife,
          scale: smokeScale,
          growth: smokeCfg?.flightSmokeGrowth || 3.2,
          drag: smokeCfg?.flightSmokeDrag || 1.8,
          buoyancy: smokeCfg?.flightSmokeBuoyancy || 0.38,
          opacity: (smokeCfg?.flightSmokeOpacity || 0.28) *
            (1.15 - 0.25 * (1.0 - frac)) *
            trailIntensity,
          color: smokeColor
        };

        if (!smokeCfg?.onlyBurstSmoke) {
          if (this.smokeSystem) {
            this.smokeSystem.addSmokePoint(
              samplePos,
              exhaustVel,
              smokeOptions
            );
          } else {
            globalEventBus.emit(
              'smoke:spawn',
              {
                position: samplePos,
                velocity: exhaustVel,
                options: smokeOptions
              }
            );
          }
        }
      }
    } else if (
      item.preset?.flightSmoke &&
      trailIntensity > 0.01 &&
      Math.random() < (0.35 * trailIntensity) &&
      !FIREWORK_CONFIG.SMOKE?.onlyBurstSmoke
    ) {
      const ascVel = item.velocity
        ? item.velocity.clone().multiplyScalar(-0.15)
        : new THREE.Vector3(
            0,
            -1.2,
            0
          );
      const smokeCfg = FIREWORK_CONFIG.SMOKE;
      const trailLife = (
        smokeCfg.trailLifeMin +
        Math.random() * (smokeCfg.trailLifeMax - smokeCfg.trailLifeMin)
      ) * trailIntensity;

      const smokeOptions = {
        life: trailLife,
        scale: (
          smokeCfg.trailBaseScale * 0.8 +
          Math.random() * 2.5
        ) * (0.6 + 0.4 * trailIntensity),
        growth: smokeCfg.trailGrowth,
        drag: smokeCfg.trailDrag,
        buoyancy: smokeCfg.trailBuoyancy,
        opacity: smokeCfg.trailOpacity * trailIntensity,
        color: item.color ? item.color.clone() : new THREE.Color(0xf2f5f8)
      };

      if (this.smokeSystem) {
        this.smokeSystem.addSmokePoint(
          item.mesh.position,
          ascVel,
          smokeOptions
        );
      } else {
        globalEventBus.emit(
          'smoke:spawn',
          {
            position: item.mesh.position.clone(),
            velocity: ascVel,
            options: smokeOptions
          }
        );
      }
    }

    if (
      this.smokeSystem
      && typeof this.smokeSystem.registerLaunchWake === 'function'
    ) {
      this.smokeSystem.registerLaunchWake(
        item.mesh.position,
        item.velocity,
        item
      );
    }

    if (!shouldBurst) {
      return;
    }

    const burstPosition = item.mesh.position.clone();

    const isTadpolePrimary = Boolean(
      item.preset?.isTadpoleShell
      || item.preset?.shellType === 'chrysanthemum_tadpole_burst'
      || item.shellType === 'chrysanthemum_tadpole_burst'
    );
    const hasTadpoleFlurryEffect = Boolean(
      (Array.isArray(item.preset?.effects) && (item.preset.effects.includes('tadpole-flurry') || item.preset.effects.includes('tadpole_flurry')))
      || (Array.isArray(item.effects) && (item.effects.includes('tadpole-flurry') || item.effects.includes('tadpole_flurry')))
    );

    if (isTadpolePrimary) {
      const parentVel = item.velocity ? item.velocity.clone() : null;
      const burstDir = parentVel && parentVel.lengthSq() > 0.001
        ? parentVel.clone().normalize()
        : new THREE.Vector3(0, 1, 0);

      this.triggerTadpoleBurstShell(
        burstPosition,
        item.color,
        item.preset,
        item.shellId,
        burstDir,
        parentVel
      );

      item.markBursted?.();
      finished.push(item);
      this.diagnostics.bursted += 1;
      this.emitDiagnostics();

      const hasNoBurst = (Array.isArray(item.preset?.effects) && item.preset.effects.includes('no-burst'))
        || Boolean(item.preset?.['no-burst']);
      const shellSize = Math.max(1, Math.min(6, item.preset?.shellSize ?? 1));
      const normalizedEnergy = 0.35 + ((shellSize - 1) / 5) * 0.65;

      this.emitFireworkEvent(
        'firework:burst',
        {
          shellId: item.shellId,
          shellType: 'chrysanthemum_tadpole_burst',
          shapeType: item.shapeType ?? 'sphere',
          effectType: 'tadpole-flurry',
          effects: ['tadpole-flurry'],
          sound: item.preset?.sound || null,
          hasBurstSmoke: false,
          burstSmoke: false,
          hasCustomColor: Boolean(item.preset?.hasCustomColor),
          hasCustomSmokeColor: Boolean(item.preset?.customSmokeColor && item.preset?.smokeColor),
          smokeColorHex: (item.preset?.customSmokeColor && item.preset?.smokeColor)
            ? new THREE.Color(item.preset.smokeColor).getHex()
            : undefined,
          noBurstSound: hasNoBurst || Boolean(item.preset?.noBurstSound),
          colorHex: item.color.getHex(),
          position: {
            x: burstPosition.x,
            y: burstPosition.y,
            z: burstPosition.z
          },
          intensity: normalizedEnergy,
          duration: 1.25 + normalizedEnergy * 1.1
        }
      );
      return;
    }

    if (this.isBouquetShell(item) || this.isBouquetShell(item.preset)) {
      const parentVel = item.velocity ? item.velocity.clone() : null;
      const burstDir = parentVel && parentVel.lengthSq() > 0.001
        ? parentVel.clone().normalize()
        : new THREE.Vector3(0, 1, 0);

      this.triggerBouquetBurst(
        burstPosition,
        item.color,
        item.preset,
        item.shellId,
        burstDir,
        parentVel
      );

      item.markBursted?.();
      finished.push(item);

      const shellSize = Math.max(1, Math.min(6, item.preset?.shellSize ?? 1));
      const normalizedEnergy = 0.35 + ((shellSize - 1) / 5) * 0.65;

      const hasNoBurst = (Array.isArray(item.preset?.effects) && item.preset.effects.includes('no-burst'))
        || Boolean(item.preset?.['no-burst']);
      const hasBurstSmoke = !hasNoBurst && (
        (Array.isArray(item.preset?.effects) && item.preset.effects.some(
          (e) => (typeof e === 'object' && e !== null ? (e.type || e.key) : e) === 'burst-smoke'
        ))
        || Boolean(item.preset?.['burst-smoke'])
        || Boolean(item.preset?.burstSmoke)
      );

      this.emitFireworkEvent(
        'firework:burst',
        {
          shellId: item.shellId,
          shellType: item.shellType ?? item.shape,
          shapeType: item.shapeType ?? item.shape,
          effectType: item.preset?.effectType ?? item.shape,
          effects: item.preset?.effects,
          hasBurstSmoke,
          burstSmoke: hasBurstSmoke,
          hasCustomColor: Boolean(item.preset?.hasCustomColor),
          hasCustomSmokeColor: Boolean(item.preset?.customSmokeColor && item.preset?.smokeColor),
          smokeColorHex: (item.preset?.customSmokeColor && item.preset?.smokeColor)
            ? new THREE.Color(item.preset.smokeColor).getHex()
            : undefined,
          noBurstSound: hasNoBurst || Boolean(item.preset?.noBurstSound),
          colorHex: item.color.getHex(),
          position: {
            x: burstPosition.x,
            y: burstPosition.y,
            z: burstPosition.z
          },
          intensity: normalizedEnergy,
          duration: 1.25 + normalizedEnergy * 1.1
        }
      );
      return;
    }

    if (item.preset?.noBurst) {
      if (item.preset?.sparkleAtEnd) {
        const sparkCount = 8 + Math.floor(Math.random() * 5);
        for (let s = 0; s < sparkCount; s++) {
          const sparkColor = new THREE.Color(0xffffff);
          const sparkVel = new THREE.Vector3(
            (Math.random() - 0.5) * 6.5,
            -1.0 - Math.random() * 4.5,
            (Math.random() - 0.5) * 6.5
          );
          this.trailSystem.spawnEffectSpark(
            burstPosition,
            sparkColor,
            true,
            sparkVel,
            Math.random() * 1000,
            0.45 + Math.random() * 0.35
          );
        }
      }
      item.markBursted?.();
      finished.push(item);
      return;
    }

    if (
      item.preset?.multiNested
      || item.preset?.preset === 'multi_nested'
      || item.preset?.preset === 'multiNested'
      || (Array.isArray(item.preset?.stages) && item.preset.stages.length > 0)
    ) {
      this.triggerMultiNestedBurst(
        burstPosition,
        item.color,
        item.preset,
        item.shellId
      );
    } else {
      this.createBurst(
        burstPosition,
        item.color,
        item.shapeType ?? item.shape,
        item.preset,
        item.shellId
      );
    }
    const shellSize = Math.max(1, Math.min(6, item.preset?.shellSize ?? 1));
    const normalizedEnergy = 0.35 + ((shellSize - 1) / 5) * 0.65;
    item.markBursted?.();
    finished.push(item);
    this.diagnostics.bursted += 1;
    this.emitDiagnostics();

    const hasNoBurst = (Array.isArray(item.preset?.effects) && item.preset.effects.includes('no-burst'))
      || Boolean(item.preset?.['no-burst']);
    const isGhostShell = (Array.isArray(item.preset?.effects) && item.preset.effects.includes('ghost'))
      || item.preset?.effectType === 'ghost'
      || Boolean(item.preset?.ghost);
    const hasBurstSmoke = !hasNoBurst && (
      (Array.isArray(item.preset?.effects) && item.preset.effects.some(
        (e) => (typeof e === 'object' && e !== null ? (e.type || e.key) : e) === 'burst-smoke'
      ))
      || Boolean(item.preset?.['burst-smoke'])
      || Boolean(item.preset?.burstSmoke)
    );

    const isStrobe = (Array.isArray(item.preset?.effects) && item.preset.effects.includes('strobe'))
      || item.preset?.effectType === 'strobe'
      || Boolean(item.preset?.strobe);
    const isDyingEmber = Boolean(item.preset?.isDyingEmber);
    const flightLifeMul = (item.preset?.starLifeMultiplier !== undefined && !isNaN(Number(item.preset.starLifeMultiplier)))
      ? Math.max(0.01, Number(item.preset.starLifeMultiplier))
      : 1.0;

    this.emitFireworkEvent('firework:burst', {
      shellId: item.shellId,
      shellType: item.shellType ?? item.shape,
      shapeType: item.shapeType ?? item.shape,
      effectType: item.preset?.effectType ?? item.shape,
      effects: item.preset?.effects,
      sound: item.preset?.sound || null,
      hasBurstSmoke,
      burstSmoke: hasBurstSmoke,
      hasCustomColor: Boolean(item.preset?.hasCustomColor),
      hasCustomSmokeColor: Boolean(item.preset?.customSmokeColor && item.preset?.smokeColor),
      smokeColorHex: (item.preset?.customSmokeColor && item.preset?.smokeColor)
        ? new THREE.Color(item.preset.smokeColor).getHex()
        : undefined,
      noBurstSound: hasNoBurst || Boolean(item.preset?.noBurstSound),
      colorHex: item.color.getHex(),
      color2Hex: item.color2 ? item.color2.getHex() : null,
      position: {
        x: burstPosition.x,
        y: burstPosition.y,
        z: burstPosition.z
      },
      burstRadius: 45.0 * (0.75 + 0.25 * shellSize),
      intensity: isGhostShell ? 0.0 : normalizedEnergy,
      duration: 1.25 + normalizedEnergy * 1.1,
      particleLife: BURST_LIFE * (isDyingEmber ? 2.0 : 1.0) * flightLifeMul,
      isStrobe
    });
  }

  updateBurstParticles(deltaTime) {
    const activeParticles = [];
    const nestedBurstsToSpawn = [];

    // Strobe frequency adjustment based on active burst count
    this.activeShellIdsSet.clear();
    for (let idx = 0; idx < this.burstParticles.length; idx++) {
      this.activeShellIdsSet.add(this.burstParticles[idx].shellId);
      if (this.activeShellIdsSet.size > 8) {
        break;
      }
    }
    const strobeFreqMultiplier = this.activeShellIdsSet.size > 8 ? 1.25 : 1.0;

    for (let idx = 0; idx < this.burstParticles.length; idx++) {
      const p = this.burstParticles[idx];
      p.age += deltaTime;

      if (p.age >= p.maxLife) {
        if (p.isNestedTrigger) {
          nestedBurstsToSpawn.push({
            position: p.position.clone(),
            color: p.color.clone(),
            shellId: p.shellId,
            strobe: Boolean(p.preset?.strobe)
          });
        }
        continue;
      }

      // 1. Kinematics Update
      let {
        gravityScale,
        dragCoefficient: effectDragOverride,
        emitSpark,
        spawnTrail,
        trailLife,
        trailIntensity,
        trailSpawnChance,
        spawnSmoke,
        smokeLife,
        smokeOpacity
      } = BurstEffectProcessor.updateVelocity(
        p.velocity,
        p.particleIndex,
        deltaTime,
        p.age,
        p.maxLife,
        p.effectState
      );

      // Cân bằng quang học và hạn ngạch hạt đuôi cho các tia nhánh Crossette
      if (p.isCrossetteBranch) {
        const crossetteCfg = FIREWORK_CONFIG.CROSSETTE;
        trailLife = crossetteCfg?.trailLife ?? 0.30;
        trailIntensity = crossetteCfg?.trailIntensity ?? 0.60;
        trailSpawnChance = crossetteCfg?.trailSpawnChance ?? 0.40;
        spawnSmoke = false;
      }

      // Micro crackle trigger
      const crackleStart = p.crackleStart !== undefined ? p.crackleStart : p.maxLife * 0.65;
      const crackleEnd = p.crackleEnd !== undefined ? p.crackleEnd : crackleStart;

      if (p.crackle && !p.isDyingEmber) {
        if (p.age >= crackleStart && p.age < crackleEnd) {
          if (Math.random() < 0.20 && typeof this.trailSystem?.spawnMicroCrackle === 'function') {
            this.trailSystem.spawnMicroCrackle(p.position, p.baseColor);
          }
        } else if (p.age >= crackleEnd && !p.crackleTriggered) {
          p.crackleTriggered = true;
          if (Math.random() < 0.65 && typeof this.trailSystem?.spawnMicroCrackle === 'function') {
            const originPos = p.position.clone();
            const origColor = p.baseColor.clone();
            this.trailSystem.spawnMicroCrackle(
              originPos,
              origColor
            );
            this.emitFireworkEvent(
              'firework:crackle',
              {
                sound: p.preset?.sound || null,
                isSubBurst: Boolean(p.isSecondBurst || p.secondBurstDone),
                source: 'burst-particle',
                position: {
                  x: originPos.x,
                  y: originPos.y,
                  z: originPos.z
                }
              }
            );
          }
          // Hide the original particle by setting its baseColor to 0
          p.baseColor.setRGB(0, 0, 0);
        }
      }

      // Crossette split cross trigger
      if (
        p.isCrossette
        && !p.crossetteSplitDone
        && p.age >= p.crossetteSplitTime
        && (p.baseColor.r + p.baseColor.g + p.baseColor.b > 0.01)
      ) {
        p.crossetteSplitDone = true;
        const speed = p.velocity.length();
        if (speed > 0.001) {
          _crossetteScratchDir.copy(p.velocity).divideScalar(speed);
        } else {
          _crossetteScratchDir.set(0, 1, 0);
        }

        if (Math.abs(_crossetteScratchDir.y) > 0.85) {
          _crossetteScratchUp.set(1, 0, 0);
        } else {
          _crossetteScratchUp.set(0, 1, 0);
        }

        _crossetteScratchRight.crossVectors(_crossetteScratchDir, _crossetteScratchUp).normalize();
        _crossetteScratchCrossUp.crossVectors(_crossetteScratchDir, _crossetteScratchRight).normalize();

        _crossetteScratchBranchDirs[0].copy(_crossetteScratchRight);
        _crossetteScratchBranchDirs[1].copy(_crossetteScratchRight).negate();
        _crossetteScratchBranchDirs[2].copy(_crossetteScratchCrossUp);
        _crossetteScratchBranchDirs[3].copy(_crossetteScratchCrossUp).negate();

        const remainingLife = Math.max(0.65, p.maxLife - p.age);

        const hasNoTrail = Boolean(p.preset?.noTrail)
          || Boolean(p.hasNoTrail && (p.noTrailStart === undefined))
          || BurstEffectProcessor.isEffectActive(p, 'no-trail')
          || p.effectType === 'no-trail'
          || p.effectType === 'notrail';

        const branches = BurstParticleFactory.createCrossetteBranches({
          parentParticle: p,
          branchDirs: _crossetteScratchBranchDirs,
          speed,
          dir: _crossetteScratchDir,
          splitOrigin: p.position,
          branchColor: p.baseColor,
          remainingLife,
          hasNoTrail
        });
        for (let b = 0; b < branches.length; b++) {
          activeParticles.push(branches[b]);
        }

        p.baseColor.setRGB(0, 0, 0);
        p.renderOpacity = 0;
        p.age = p.maxLife;
        continue;
      }

      // Second burst trigger
      if (
        p.isSecondBurst
        && !p.secondBurstDone
        && p.age >= p.secondBurstTime
        && (p.baseColor.r + p.baseColor.g + p.baseColor.b > 0.01)
      ) {
        p.secondBurstDone = true;
        this.spawnSecondBurst(p, activeParticles);
        p.baseColor.setRGB(0, 0, 0);
        p.renderOpacity = 0;
      }

      const lifeRatio = p.maxLife > 0 ? p.age / p.maxLife : 1;

      // Đo xung biến thiên vận tốc từ frame trước (external impulses / redirection)
      if (p.lastVelocity) {
        const extDvx = p.velocity.x - p.lastVelocity.x;
        const extDvy = p.velocity.y - p.lastVelocity.y;
        const extDvz = p.velocity.z - p.lastVelocity.z;
        const extImpulse = Math.sqrt(extDvx * extDvx + extDvy * extDvy + extDvz * extDvz);
        if (extImpulse > 1.8) {
          const heatGain = Math.min(1.0, (extImpulse - 1.8) * 0.16);
          p.frictionHeat = Math.min(1.5, (p.frictionHeat || 0) + heatGain);
        }
      }

      // Lưu vận tốc trước khi chịu các lực động lực học nội tại trong frame
      const preVelX = p.velocity.x;
      const preVelY = p.velocity.y;
      const preVelZ = p.velocity.z;

      let finalGravityScale = BurstEffectProcessor.processErraticDart(
        p,
        deltaTime,
        lifeRatio,
        gravityScale
      );
      const profile = p.dynamicsProfile ?? FIREWORK_CONFIG.DYNAMICS_PROFILES?.standard;
      const currentDrag = (effectDragOverride !== undefined)
        ? effectDragOverride
        : (p.dragCoefficient ?? profile?.baseDrag ?? BURST_BASE_DRAG);

      // Đường cong trọng lực trễ (Delayed Gravity Ramp):
      // Giữ trọng lực ở mức tối thiểu khi bung mở để quả pháo nở tròn đều,
      // sau đó tăng mượt mà sang giai đoạn rơi tự do, tạo nhịp dừng lơ lửng tự nhiên
      if (profile?.delayedGravity && !p.preset?.fixedGravity && effectDragOverride === undefined) {
        const rampStart = profile.gravityRampStart ?? 0.32;
        const rampFull = profile.gravityRampFull ?? 0.55;
        const minGrav = profile.minGravity ?? 0.05;
        const gravityRamp = minGrav + (1.0 - minGrav) * THREE.MathUtils.smoothstep(
          lifeRatio,
          rampStart,
          rampFull
        );
        finalGravityScale *= gravityRamp;
      }

      // Lực cản không khí bậc hai (Quadratic Air Drag: dv/dt = -k_q * |v| * v)
      // Tích phân ổn định: v_new = v / (1 + k_q * |v| * dt) giúp giảm tốc mạnh lúc mới nổ
      // và chuyển mượt sang rơi tự do theo trọng lực mà không bị khựng giữa chừng.
      const speedMag = p.velocity.length();
      let dragFactor;
      if (p.hasErraticDart && p.erraticDartTriggered) {
        dragFactor = Math.exp(-currentDrag * deltaTime);
      } else {
        const quadScale = FIREWORK_CONFIG.BURST?.quadraticDragScale ?? 0.17;
        const kQuad = currentDrag * quadScale;
        dragFactor = 1.0 / (1.0 + kQuad * speedMag * deltaTime);
      }
      p.velocity.x *= dragFactor;
      p.velocity.y *= dragFactor;
      p.velocity.z *= dragFactor;

      if (p.isLongBurn || p.isDyingEmber) {
        const gravScale = p.isLongBurn
          ? (FIREWORK_CONFIG.BURST?.longBurnGravityScale ?? 0.85)
          : 1.3;
        finalGravityScale *= gravScale;
        p.velocity.multiplyScalar(p.isLongBurn ? 0.995 : 0.994);
      }

      if (p.isApexHang) {
        // Mô hình vật lý tự nhiên:
        // Hạt bay theo phương bắn với vận tốc ban đầu và giảm dần do lực cản không khí.
        // Khi vận tốc bung nở giảm dần về 0 (đạt đỉnh nở), lực hút Trái Đất bắt đầu kéo hạt rơi tự do xuống dưới.
        const hangStart = FIREWORK_CONFIG.BURST?.apexHangStart ?? 0.28;
        const hangEnd = FIREWORK_CONFIG.BURST?.apexHangEnd ?? 0.48;
        const apexDrag = (lifeRatio >= hangStart && lifeRatio <= hangEnd)
          ? (FIREWORK_CONFIG.BURST?.apexHangBrakeRate ?? 9.5)
          : (FIREWORK_CONFIG.BURST?.apexExpansionDrag ?? 3.8);
        const brakeFactor = Math.exp(-apexDrag * deltaTime);
        p.velocity.x *= brakeFactor;
        p.velocity.y *= brakeFactor;
        p.velocity.z *= brakeFactor;

        const ejectionDir = p.ejectionDir;
        const initialSpeed = p.initialSpeed ?? 0;

        if (ejectionDir && initialSpeed > 0.001) {
          const expSpeed = Math.max(
            0,
            p.velocity.dot(ejectionDir)
          );
          const expRatio = expSpeed / initialSpeed;
          const threshold = FIREWORK_CONFIG.BURST?.apexGravityThreshold ?? 0.18;
          const maxApexGrav = FIREWORK_CONFIG.BURST?.apexHangGravityScale ?? 0.38;

          if (expRatio > threshold) {
            finalGravityScale = 0.0;
          } else {
            const gravityBlend = 1.0 - (expRatio / threshold);
            finalGravityScale = maxApexGrav * THREE.MathUtils.smoothstep(
              gravityBlend,
              0.0,
              1.0
            );
          }
        } else {
          const hangEnd = FIREWORK_CONFIG.BURST?.apexHangEnd ?? 0.48;
          if (lifeRatio < hangEnd) {
            finalGravityScale = 0.0;
          } else {
            const releaseProgress = Math.min(
              1.0,
              (lifeRatio - hangEnd) / 0.18
            );
            const maxApexGrav = FIREWORK_CONFIG.BURST?.apexHangGravityScale ?? 0.38;
            finalGravityScale = maxApexGrav * THREE.MathUtils.smoothstep(
              releaseProgress,
              0.0,
              1.0
            );
          }
        }
      }

      const phaseApexEnd = FIREWORK_CONFIG.BURST?.phaseApexEnd ?? 0.65;
      const isLatePhase = lifeRatio >= phaseApexEnd;

      // Environmental Wind Coupling:
      // Hat tan phao / willow chiu gio suot vong doi, con hat phao chinh thong thuong
      // chi chiu gio o pha cuoi (lifeRatio >= phaseApexEnd) sau khi da bung het van toc ban dau.
      const wind = (this.smokeSystem && this.smokeSystem.currentWind)
        || atmosphereManager.currentWind;

      if (wind) {
        const isFloatingEffect = p.isLongBurn
          || p.isDyingEmber
          || p.isSlowBurst
          || p.effectType === 'willow'
          || p.effectType === 'willow-arch'
          || p.effectType === 'falling-leaves'
          || p.effectType === 'kamuro';

        if (isFloatingEffect || isLatePhase) {
          const windCfg = FIREWORK_CONFIG.BURST;
          const windCouplingScale = windCfg?.windCouplingScale ?? 0.25;
          const baseWindInfluence = p.isLongBurn
            ? (windCfg?.windInfluenceLongBurn ?? (0.65 * windCouplingScale))
            : (p.isDyingEmber
              ? (windCfg?.windInfluenceDyingEmber ?? (0.85 * windCouplingScale))
              : (isFloatingEffect
                ? (windCfg?.windInfluenceFloating ?? (0.45 * windCouplingScale))
                : (windCfg?.windInfluenceLatePhase ?? (0.56 * windCouplingScale))));

          const windAlpha = 1.0 - Math.exp(-baseWindInfluence * deltaTime);
          p.velocity.x = THREE.MathUtils.lerp(
            p.velocity.x,
            wind.x,
            windAlpha
          );
          p.velocity.z = THREE.MathUtils.lerp(
            p.velocity.z,
            wind.z,
            windAlpha
          );
        }
      }

      p.velocity.y += GRAVITY * deltaTime * finalGravityScale;

      // Giới hạn vận tốc rơi cực đại (Terminal Fall Velocity) trong pha rũ tàn (Phase 3):
      // Chỉ kích hoạt khi đã qua pha bung nở và đỉnh nở (lifeRatio >= phaseApexEnd)
      // để tuyệt đối không cản trở vận tốc bung nở ban đầu của các hạt hướng xuống dưới.
      if (isLatePhase) {
        const apexTerminalVel = FIREWORK_CONFIG.BURST?.apexHangTerminalVelocity ?? -7.0;
        const terminalVel = p.isApexHang
          ? apexTerminalVel
          : (profile?.terminalVelocity ?? (p.isLongBurn ? -10.0 : (FIREWORK_CONFIG.BURST?.terminalVelocity ?? -15.0)));
        if (p.velocity.y < terminalVel) {
          const brakeRate = 4.5;
          p.velocity.y = THREE.MathUtils.lerp(p.velocity.y, terminalVel, deltaTime * brakeRate);
        }
      }

      // Khí động học ma sát nhiệt (Aerodynamic Ram Heating / Friction Impulse):
      // Khi vận tốc biến thiên đột ngột (do lực cản gắt, bẻ góc, phanh đỉnh hoặc xung lực tách nhánh),
      // lõi hạt hấp thụ nhiệt ma sát và bừng sáng rực rỡ tức thời.
      const dvx = p.velocity.x - preVelX;
      const dvy = p.velocity.y - preVelY;
      const dvz = p.velocity.z - preVelZ;
      const impulse = Math.sqrt(dvx * dvx + dvy * dvy + dvz * dvz);

      if (impulse > 1.8) {
        const heatGain = Math.min(1.0, (impulse - 1.8) * 0.16);
        p.frictionHeat = Math.min(1.5, (p.frictionHeat || 0) + heatGain);
      }
      if (p.frictionHeat > 0.001) {
        p.frictionHeat *= Math.exp(-deltaTime * 12.0);
      } else {
        p.frictionHeat = 0;
      }

      if (!p.lastVelocity) {
        p.lastVelocity = new THREE.Vector3();
      }
      p.lastVelocity.set(p.velocity.x, p.velocity.y, p.velocity.z);

      if (!p.prevPosition) {
        p.prevPosition = p.position.clone();
      } else {
        p.prevPosition.copy(p.position);
      }

      p.position.addScaledVector(
        p.velocity,
        deltaTime
      );

      // Water collision check at Y <= 0 (Water surface)
      if (p.position.y <= 0) {
        const isHot = (p.baseColor.r + p.baseColor.g + p.baseColor.b) > 0.08 && p.age < p.maxLife * 0.95;
        if (isHot) {
          // 1. Steam puff when hot particle hits water
          if (Math.random() < 0.35) {
            _scratchSteamVel.set(
              (Math.random() - 0.5) * 0.8,
              0.6 + Math.random() * 0.8,
              (Math.random() - 0.5) * 0.8
            );
            _scratchWaterPos.set(p.position.x, 0.05, p.position.z);
            const steamOptions = {
              life: 0.7 + Math.random() * 0.5,
              scale: 1.8 + Math.random() * 1.2,
              growth: 2.2,
              drag: 2.8,
              buoyancy: 0.9,
              opacity: 0.12,
              color: _steamColor
            };
            if (this.smokeSystem) {
              this.smokeSystem.addSmokePoint(
                _scratchWaterPos,
                _scratchSteamVel,
                steamOptions
              );
            } else {
              globalEventBus.emit(
                'smoke:spawn',
                {
                  position: _scratchWaterPos.clone(),
                  velocity: _scratchSteamVel.clone(),
                  options: steamOptions
                }
              );
            }
          }

          // 2. Micro sizzle splash spark
          if (Math.random() < 0.25) {
            _scratchSplashVel.set(
              (Math.random() - 0.5) * 3.5,
              1.2 + Math.random() * 2.0,
              (Math.random() - 0.5) * 3.5
            );
            _scratchWaterPos.set(p.position.x, 0.05, p.position.z);
            _scratchSplashColor.copy(p.baseColor).lerp(_whiteColor, 0.5);
            this.trailSystem?.spawnEffectSpark?.(
              _scratchWaterPos,
              _scratchSplashColor,
              false,
              _scratchSplashVel,
              0,
              0.15 + Math.random() * 0.1
            );
          }
        }

        // Extinguish particle immediately on water impact
        continue;
      }

      // 2. Spawn Side Effects (sparks, trails, smoke)
      if (emitSpark && p.baseColor.r + p.baseColor.g + p.baseColor.b > 0.01) {
        this.trailSystem?.spawnEffectSpark?.(
          p.position,
          CRACKLE_SPARK_COLOR
        );
      }

      const particleDissolveStart = p.isLongBurn
        ? (profile?.longBurnDissolveStart ?? FIREWORK_CONFIG.BURST?.longBurnDissolveStart ?? 0.72)
        : (profile?.dissolveStart ?? BURST_DISSOLVE_START);

      const parentFade = lifeRatio > particleDissolveStart
        ? Math.pow(
          1.0 - (lifeRatio - particleDissolveStart) / (1.0 - particleDissolveStart),
          2.0
        )
        : 1.0;

      let isSpiralIgnited = true;
      let spiralFlashBonus = 1.0;
      if (p.effectType === 'crysanthemum-spiral') {
        // Quét xoắn ốc từ t = 0 đến t = 0.65. Sau 0.65 (giai đoạn cuối) thì toàn bộ 100% hạt hình cầu đã sáng bừng rực rỡ
        const sweepProgress = Math.min(1.0, lifeRatio / 0.65);
        const particleSpiral = p.spiralIndex ?? 0;
        isSpiralIgnited = particleSpiral <= sweepProgress;
        if (isSpiralIgnited) {
          const timeSinceIgnition = sweepProgress - particleSpiral;
          if (timeSinceIgnition < 0.08) {
            spiralFlashBonus = 1.0 + (1.0 - timeSinceIgnition / 0.08) * 0.75;
          }
        }
      } else if (p.effectType === 'crysanthemum-spiral-v2') {
        if (p.isSpiralArm) {
          // Nhánh xoắn ốc 3D sáng dần liên tục từ t = 0 đến t = 0.52
          const armSweep = Math.min(1.0, lifeRatio / 0.52);
          const particleSpiral = p.spiralIndex ?? 0;
          isSpiralIgnited = particleSpiral <= armSweep;
          if (isSpiralIgnited) {
            const timeSinceIgnition = armSweep - particleSpiral;
            if (timeSinceIgnition < 0.08) {
              spiralFlashBonus = 1.0 + (1.0 - timeSinceIgnition / 0.08) * 0.85;
            }
          }
        } else {
          // Khối cầu ẩn tối ở giai đoạn đầu, sau đó bừng sáng đồng loạt toàn bộ hình sphere ở t >= 0.52
          isSpiralIgnited = lifeRatio >= 0.52;
          if (isSpiralIgnited) {
            const timeSinceSphereBloom = lifeRatio - 0.52;
            if (timeSinceSphereBloom < 0.10) {
              spiralFlashBonus = 1.0 + (1.0 - timeSinceSphereBloom / 0.10) * 0.95;
            }
          }
        }
      }

      let isRingWaveIgnited = true;
      let ringFlashBonus = 1.0;
      const isSphereRingsWave = p.effectType === 'sphere_rings_wave'
        || p.effectType === 'sphere-rings-wave'
        || p.preset?.dynamicsType === 'sphere_rings_wave'
        || p.preset?.dynamicsType === 'sphere-rings-wave';

      if (isSphereRingsWave) {
        const ringK = p.ringIndex !== null && p.ringIndex !== undefined ? p.ringIndex : 2;
        const mode = p.preset?.ringWaveMode || 'equator-outward';
        let ringStartRatio = 0.08;

        if (mode === 'pole-to-pole') {
          ringStartRatio = 0.06 + ringK * 0.08;
        } else {
          // Equator outward: ring 2 is equator, rings 1 & 3 are mid, rings 0 & 4 are poles
          const ringDist = Math.abs(ringK - 2);
          ringStartRatio = 0.08 + ringDist * 0.14;
        }

        isRingWaveIgnited = lifeRatio >= ringStartRatio;
        if (isRingWaveIgnited) {
          const timeSinceIgnition = lifeRatio - ringStartRatio;
          if (timeSinceIgnition < 0.08) {
            ringFlashBonus = 1.0 + (1.0 - timeSinceIgnition / 0.08) * 1.5;
          }
        }
      }

      const isChrysanthemumSpiral = p.effectType === 'crysanthemum-spiral'
        || p.effectType === 'crysanthemum-spiral-v2';
      const hasGhostTiming = (p.effectWindows && p.effectWindows.ghost)
        || (Array.isArray(p.effects) && p.effects.some((e) => typeof e === 'object' && e !== null && (e.type || e.key) === 'ghost'));
      const isGhostActive = BurstEffectProcessor.isEffectActive(p, 'ghost');
      const hasGhost = isGhostActive
        || (!hasGhostTiming && (
          p.effectType === 'ghost'
          || (Array.isArray(p.effects) && p.effects.includes('ghost'))
          || (Array.isArray(p.preset?.effects) && p.preset.effects.includes('ghost'))
          || Boolean(p.preset?.ghost)
          || p.preset?.shellType === 'ghost'
        ));
      const hasCC = p.effectType === 'crysanthemum-cc'
        || (Array.isArray(p.effects) && p.effects.includes('crysanthemum-cc'))
        || (Array.isArray(p.preset?.effects) && p.preset.effects.includes('crysanthemum-cc'))
        || p.preset?.shellType === 'crysanthemumCC';
      const isGhostInvisible = isGhostActive || (!hasGhostTiming && hasGhost && lifeRatio < 0.40);
      const hasGhostFlareTiming = Boolean(
        (p.effectWindows && p.effectWindows['ghost-flare'])
        || (Array.isArray(p.effects) && p.effects.some(
          (e) => typeof e === 'object' && e !== null && ['ghost-flare', 'ghost_flare'].includes(e.type || e.key)
        ))
      );
      const isGhostFlareActive = BurstEffectProcessor.isEffectActive(p, 'ghost-flare');
      const hasGhostFlare = hasGhostFlareTiming
        ? isGhostFlareActive
        : (
          p.effects?.includes('ghost-flare')
          || p.preset?.effects?.includes('ghost-flare')
          || Boolean(p.preset?.ghostFlare || p.preset?.['ghost-flare'])
          || p.effectType === 'ghost-kamuro'
        );
      let isGhostFlareNoTrail = false;
      if (hasGhostFlare) {
        if (hasGhostFlareTiming && Array.isArray(p.effectWindows?.['ghost-flare'])) {
          const activeWin = p.effectWindows['ghost-flare'].find(
            (w) => p.age >= w.start && p.age <= w.end
          );
          if (activeWin) {
            const winDur = Math.max(0.001, activeWin.end - activeWin.start);
            const winProgress = (p.age - activeWin.start) / winDur;
            isGhostFlareNoTrail = winProgress <= 0.45;
          }
        } else {
          isGhostFlareNoTrail = lifeRatio <= 0.60;
        }
      }
      const hasNoTrailTiming = (p.effectWindows && p.effectWindows['no-trail'])
        || (Array.isArray(p.effects) && p.effects.some((e) => typeof e === 'object' && e !== null && ['no-trail', 'notrail', 'noTrail'].includes(e.type || e.key)));
      const hasNoTrailActive = BurstEffectProcessor.isEffectActive(p, 'no-trail')
        || (!hasNoTrailTiming && Boolean(p.preset?.noTrail))
        || p.effectType === 'no-trail'
        || p.effectType === 'notrail';
      const hasDarkPhaseTiming = Boolean(
        (p.effectWindows && (p.effectWindows.dark_phase || p.effectWindows['dark-phase']))
        || (Array.isArray(p.effects) && p.effects.some(
          (e) => typeof e === 'object' && e !== null && ['dark_phase', 'dark-phase', 'darkPhase'].includes(e.type || e.key)
        ))
      );
      const isDarkPhaseForTrail = BurstEffectProcessor.isEffectActive(p, 'dark_phase')
        || BurstEffectProcessor.isEffectActive(p, 'dark-phase')
        || (!hasDarkPhaseTiming && Boolean(p.preset?.darkPhase || p.preset?.['dark-phase'] || p.preset?.dark_phase));
      const allowTrail = spawnTrail
        && (!isChrysanthemumSpiral || isSpiralIgnited)
        && (!isSphereRingsWave || isRingWaveIgnited)
        && !isGhostFlareNoTrail
        && !isGhostInvisible
        && !hasNoTrailActive
        && !isDarkPhaseForTrail;

      if (allowTrail && p.baseColor.r + p.baseColor.g + p.baseColor.b > 0.01) {
        const isHalfFlashTentacle = p.effectState?.shapeType === 'half-flash'
          && p.particleIndex >= (p.totalParticleCount - 4);
        const isSplitFlashBeam = p.effectState?.shapeType === 'split-flash'
          && p.particleIndex >= (p.totalParticleCount - 5);
        const isCometRing = p.effectState?.effectType === 'comet-ring';
        const burstTrailCfg = FIREWORK_CONFIG.BURST;
        const adaptiveCfg = FIREWORK_CONFIG.SYSTEM?.trailAdaptiveThrottling;
        let trailLoadRatio = 0;
        if (adaptiveCfg && adaptiveCfg.enabled !== false) {
          const startCount = adaptiveCfg.startBurstCount ?? 1800;
          const fullCount = Math.max(startCount + 1, adaptiveCfg.fullBurstCount ?? 7500);
          const curBurstCount = this.burstParticles.length;
          if (curBurstCount > startCount) {
            trailLoadRatio = Math.min(
              1.0,
              (curBurstCount - startCount) / (fullCount - startCount)
            );
          }
        }
        const adaptiveSpawnMul = 1.0 - trailLoadRatio * (
          1.0 - (adaptiveCfg?.minSpawnChanceMultiplier ?? 0.42)
        );
        const baseSpawnChance = burstTrailCfg?.defaultTrailSpawnChance ?? 0.95;
        const defaultSpawnChance = (isHalfFlashTentacle || isSplitFlashBeam || isCometRing || isChrysanthemumSpiral)
          ? 0.95
          : (lifeRatio < 0.65 ? baseSpawnChance : 0.80);
        const densityScale = Number.isFinite(p.trailDensityScale) ? p.trailDensityScale : 1.0;
        const spawnChance = Math.min(
          1.0,
          (trailSpawnChance !== undefined ? trailSpawnChance : defaultSpawnChance)
            * Math.min(2.0, densityScale)
            * adaptiveSpawnMul
        );

        if (Math.random() < spawnChance * parentFade) {
          const thickMul = p.trailThick ? 1.45 : (p.trailThin ? 0.55 : 1.0);
          const currentIntensity = (trailIntensity ?? 0.25) * parentFade * thickMul;
          const rawTrailColor = p.preset?.trailColor;
          if (rawTrailColor === 'gold') {
            _scratchBurstTrailColor.copy(_defaultBurstTrailColor);
          } else if (
            typeof rawTrailColor === 'string'
            && rawTrailColor.length > 0
            && rawTrailColor !== 'shell'
          ) {
            if (p._cachedTrailColorHex !== rawTrailColor) {
              if (!p._cachedTrailColorObj) {
                p._cachedTrailColorObj = new THREE.Color();
              }
              try {
                p._cachedTrailColorObj.set(rawTrailColor);
              } catch {
                p._cachedTrailColorObj.copy(p.baseColor);
              }
              p._cachedTrailColorHex = rawTrailColor;
            }
            _scratchBurstTrailColor.copy(p._cachedTrailColorObj);
          } else if (typeof rawTrailColor === 'number' && Number.isFinite(rawTrailColor)) {
            _scratchBurstTrailColor.setHex(rawTrailColor);
          } else {
            _scratchBurstTrailColor.copy(p.baseColor);
          }
          _scratchBurstTrailColor.multiplyScalar(currentIntensity);

          const trailScalingCfg = burstTrailCfg?.trailLifeScaling || {};
          const thickScale = trailScalingCfg.thickScale ?? 1.25;
          const thinScale = trailScalingCfg.thinScale ?? 0.65;
          const jitterMin = trailScalingCfg.jitterMin ?? 0.88;
          const jitterRange = trailScalingCfg.jitterRange ?? 0.24;

          const trailLifeScale = p.trailThick ? thickScale : (p.trailThin ? thinScale : 1.0);
          if (p.trailLifeJitter === undefined) {
            p.trailLifeJitter = jitterMin + Math.random() * jitterRange;
          }
          if (p._burstTrailLifeRatio === undefined) {
            p._burstTrailLifeRatio = computeBurstTrailLifeRatio(p.maxLife, burstTrailCfg);
          }
          const currentLife = (trailLife || 0.8)
            * (0.2 + 0.8 * parentFade)
            * trailLifeScale
            * p._burstTrailLifeRatio
            * p.trailLifeJitter;
          _scratchBurstTrailVel.copy(p.velocity).multiplyScalar(
            isCometRing ? 0.7 : 0.25
          );
          const trailGrav = isCometRing ? 0.0 : 0.8;
          const trailDrag = isCometRing ? 1.2 : 1.6;

          // Trajectory segment interpolation
          const startPos = p.prevPosition || p.position;
          const moveDist = startPos.distanceTo(p.position);
          const isDiscretePulse = trailSpawnChance !== undefined && trailSpawnChance < 0.5;
          const baseStride = burstTrailCfg?.trailStride ?? 0.45;
          const strideMul = 1.0 + trailLoadRatio * (
            (adaptiveCfg?.maxStrideMultiplier ?? 3.2) - 1.0
          );
          const targetStride = baseStride * strideMul;
          const baseMaxSubSteps = burstTrailCfg?.maxTrailSubSteps ?? 3;
          const maxSubSteps = trailLoadRatio > 0.45
            ? 1
            : (trailLoadRatio > 0.20 ? Math.min(2, baseMaxSubSteps) : baseMaxSubSteps);
          const steps = isDiscretePulse
            ? 1
            : Math.min(
              maxSubSteps,
              Math.max(1, Math.ceil(moveDist / targetStride))
            );

          for (let s = 1; s <= steps; s++) {
            const alpha = s / steps;
            _scratchLerpPos.lerpVectors(
              startPos,
              p.position,
              alpha
            );

            this.trailSystem?.spawnTrailParticle?.(
              _scratchLerpPos,
              _scratchBurstTrailColor,
              isCometRing ? 1.0 : currentLife,
              false,
              isCometRing ? currentLife : null,
              0.65,
              false,
              _scratchBurstTrailVel,
              trailGrav,
              trailDrag
            );
          }
        }
      }

      // Tadpole arrow sparks and flurry when tadpole-flurry active effect is on burst particle
      if (
        p.hasTadpoleFlurry
        && !isGhostInvisible
        && (p.baseColor.r + p.baseColor.g + p.baseColor.b > 0.01)
      ) {
        const tadpoleStart = p.tadpoleStart !== undefined ? p.tadpoleStart : p.maxLife * 0.18;
        const tadpoleEnd = p.tadpoleEnd !== undefined ? p.tadpoleEnd : p.maxLife * 0.85;

        if (p.age >= tadpoleStart && p.age <= tadpoleEnd) {
          p.tadpoleArrowTimer = (p.tadpoleArrowTimer || 0) + deltaTime;
          const arrowInterval = FIREWORK_CONFIG.COMET_TADPOLE?.arrowInterval ?? 0.065;
          if (p.tadpoleArrowTimer >= arrowInterval) {
            p.tadpoleArrowTimer = 0;
            this.spawnBurstParticleArrowSparks(p, parentFade);
          }
        }

        if (p.age >= tadpoleEnd && !p.hasFlurried) {
          p.hasFlurried = true;
          this.spawnBurstParticleFlurry(p, parentFade);
        }
      }

      // Erratic dart bright streak trail
      if (
        p.hasErraticDart &&
        p.erraticDartTriggered &&
        p.baseColor.r + p.baseColor.g + p.baseColor.b > 0.01
      ) {
        p.erraticDartTrailTimer = (p.erraticDartTrailTimer || 0) + deltaTime;
        const dartCfg = FIREWORK_CONFIG.ERRATIC_DART || {};
        const trailInt = dartCfg.trailInterval ?? 0.032;
        if (p.erraticDartTrailTimer >= trailInt) {
          p.erraticDartTrailTimer = 0;
          this.spawnErraticDartStreak(p, parentFade);
        }
      }

      const starSmokeCfg = FIREWORK_CONFIG.SMOKE?.burstStarSmoke || {};
      const starBurstLimit = p.burstSmokeLimit ?? (starSmokeCfg.lifeRatioLimit ?? 0.24);
      const isStarBurstSmoke = p.hasBurstSmoke
        && p.isSmokeLeader
        && !p.isCrossetteBranch
        && (
          p.burstSmokeEnd !== undefined
            ? (p.age >= (p.burstSmokeStart ?? 0) && p.age <= p.burstSmokeEnd)
            : (lifeRatio <= starBurstLimit)
        );
      const shouldEmitSmoke = (spawnSmoke || isStarBurstSmoke)
        && p.baseColor.r + p.baseColor.g + p.baseColor.b > 0.01;

      if (shouldEmitSmoke && !FIREWORK_CONFIG.SMOKE?.onlyBurstSmoke) {
        let spawnChance = 0.5;
        if (isStarBurstSmoke) {
          spawnChance = lifeRatio < 0.14 ? 0.95 : 0.72;
        } else if (lifeRatio < 0.12) {
          spawnChance = 1.0;
        } else if (lifeRatio < 0.52) {
          spawnChance = 0.85;
        } else {
          spawnChance = 0.85 * (1.0 - (lifeRatio - 0.52) / 0.48);
        }

        const moduloHigh = starSmokeCfg.moduloHigh ?? 2;
        const moduloDefault = starSmokeCfg.moduloDefault ?? 3;
        const moduloCheck = (this.smokeSystem && this.smokeSystem.quality === 'high')
          ? moduloHigh
          : moduloDefault;
        if (p.particleIndex % moduloCheck === 0 && Math.random() < spawnChance) {
          const defaultWhiteSmoke = new THREE.Color(0xf2f5f9);
          const particleColor = (p.preset?.customSmokeColor && p.preset?.smokeColor)
            ? new THREE.Color(p.preset.smokeColor)
            : defaultWhiteSmoke;
          const wakeRatio = isStarBurstSmoke
            ? (starSmokeCfg.wakeVelocityRatio ?? 0.34)
            : 0.14;
          const smokeVel = p.velocity.clone().multiplyScalar(wakeRatio);
          const smokeCfg = FIREWORK_CONFIG.SMOKE;
          const starSmokeBaseLife = smokeLife || (
            (smokeCfg.trailLifeMin + smokeCfg.trailLifeMax) * 0.5
          );
          const scaleMin = isStarBurstSmoke ? (starSmokeCfg.scaleMin ?? 5.8) : 2.8;
          const scaleMax = isStarBurstSmoke ? (starSmokeCfg.scaleMax ?? 9.6) : 4.6;
          const packetScale = scaleMin + Math.random() * Math.max(0.1, scaleMax - scaleMin);
          const basePacketOpacity = isStarBurstSmoke
            ? (starSmokeCfg.opacity ?? 0.15)
            : (smokeOpacity || 0.15);
          const radialTaper = isStarBurstSmoke
            ? Math.max(0.45, 1.15 - lifeRatio * 1.6)
            : (lifeRatio < 0.15 ? 1.25 : 1.0);

          const smokeOptions = {
            category: isStarBurstSmoke ? 'burst' : 'aerial',
            isNucleus: false,
            skipSpawnMerge: true,
            force: isStarBurstSmoke,
            life: starSmokeBaseLife * (0.8 + 0.4 * Math.random()),
            scale: packetScale,
            growth: isStarBurstSmoke ? (starSmokeCfg.growth ?? 2.2) : 2.8,
            drag: isStarBurstSmoke ? (starSmokeCfg.drag ?? 2.2) : 2.5,
            buoyancy: smokeCfg.trailBuoyancy,
            opacity: basePacketOpacity * parentFade * radialTaper,
            color: particleColor
          };

          if (this.smokeSystem) {
            this.smokeSystem.addSmokePoint(
              p.position,
              smokeVel,
              smokeOptions
            );
          } else {
            globalEventBus.emit(
              'smoke:spawn',
              {
                position: p.position.clone(),
                velocity: smokeVel,
                options: smokeOptions
              }
            );
          }
        }
      }

      // Hiệu ứng khói đường bay kéo dài cho hạt pháo hoa (Burst Particle Smoke Trail)
      if (
        p.hasSmokeTrail &&
        p.isSmokeLeader &&
        p.smokePuffCount < p.maxSmokePuffs &&
        p.age >= (p.smokeTrailStart ?? 0) &&
        p.age <= (p.smokeTrailEnd ?? 999)
      ) {
        const cfg = FIREWORK_CONFIG.BURST_SMOKE_TRAIL || {};
        const isGpu = Boolean(this.smokeSystem?.useGpuSimulation);
        const baseStep = isGpu
          ? (cfg.gpuStepDist ?? 0.50)
          : (cfg.minStepDist ?? 0.75);
        const pressure = typeof this.smokeSystem?.getOccupancyPressure === 'function'
          ? this.smokeSystem.getOccupancyPressure('aerial')
          : 0;
        const pressureExcess = Math.max(0, (pressure - 0.65) / 0.35);
        // Center-weighted cohesive falloff: dense & overlapping near burst center, wispy toward outer edge
        const starLifeRatio = Math.min(1.0, Math.max(0.0, p.age / Math.max(0.1, p.maxLife)));
        const centerWeight = Math.pow(1.0 - starLifeRatio, 1.75);
        const effectiveStep = baseStep
          * (1.0 + pressureExcess * 1.25)
          * (1.0 + (1.0 - centerWeight) * 1.4);
        const scaleComp = 1.0 + pressureExcess * 0.20;
        const maxSubSteps = cfg.maxSubStepsPerFrame ?? 5;
        const lateralJitter = cfg.lateralJitter ?? 0.18;

        const emitSmokeRibbonPuff = (emitPos) => {
          p.smokePuffCount++;
          const lifeMin = cfg.lifeMin ?? 4.5;
          const lifeMax = cfg.lifeMax ?? 7.5;
          const life = (lifeMin + Math.random() * (lifeMax - lifeMin)) * (0.65 + 0.35 * centerWeight);
          _smokeTrailVel.copy(p.velocity).multiplyScalar(cfg.wakeVelocityRatio ?? 0.05);

          if (p.preset?.customSmokeColor && p.preset?.smokeColor) {
            _smokeTrailColor.set(p.preset.smokeColor);
          } else {
            _smokeTrailColor.copy(_smokeTrailDefaultColor).lerp(p.baseColor || p.color, 0.18);
          }

          const puffScale = (cfg.baseScale ?? 6.2)
            * scaleComp
            * (0.65 + 0.65 * centerWeight)
            * (0.90 + Math.random() * 0.20);
          const puffOpacity = (cfg.opacity ?? 0.24) * (0.18 + 0.82 * centerWeight);

          const isRibbonNucleus = (p.smokePuffCount % 3 === 1);
          const smokeOptions = {
            category: 'aerial',
            isSmokeTrail: true,
            isNucleus: isRibbonNucleus,
            isHazePromoter: isRibbonNucleus,
            nucleusBoost: cfg.nucleusBoost ?? 1.8,
            driftDelay: cfg.driftDelay ?? 0.22,
            life: life,
            scale: puffScale,
            growth: cfg.growth ?? 1.65,
            drag: cfg.drag ?? 1.15,
            opacity: puffOpacity,
            color: _smokeTrailColor
          };

          if (this.smokeSystem) {
            this.smokeSystem.spawnPuff(
              emitPos,
              _smokeTrailVel,
              smokeOptions
            );
          } else {
            globalEventBus.emit('smoke:puff', {
              position: emitPos.clone(),
              velocity: _smokeTrailVel.clone(),
              options: smokeOptions
            });
          }
        };

        if (!p.lastSmokePos) {
          p.lastSmokePos = p.position.clone();
          emitSmokeRibbonPuff(p.position);
        } else {
          const dist = p.position.distanceTo(p.lastSmokePos);
          if (dist >= effectiveStep) {
            const remaining = Math.max(0, p.maxSmokePuffs - p.smokePuffCount);
            const steps = Math.min(
              maxSubSteps,
              remaining,
              Math.floor(dist / effectiveStep)
            );
            if (steps > 0) {
              for (let s = 1; s <= steps; s++) {
                const alpha = s / steps;
                _scratchLerpPos.lerpVectors(
                  p.lastSmokePos,
                  p.position,
                  alpha
                );
                if (lateralJitter > 0) {
                  _scratchLerpPos.x += (Math.random() - 0.5) * lateralJitter;
                  _scratchLerpPos.y += (Math.random() - 0.5) * lateralJitter;
                  _scratchLerpPos.z += (Math.random() - 0.5) * lateralJitter;
                }
                emitSmokeRibbonPuff(_scratchLerpPos);
              }
              p.lastSmokePos.copy(p.position);
            }
          }
        }
      }

      // Sparking sparks
      if ((p.effectType === 'sparking' || p.effectType === 'sparkling-branch-comet' || p.effectType === 'sparkle-trail' || p.effectType === 'sparkle-apex') && lifeRatio > 0.4 && p.baseColor.r + p.baseColor.g + p.baseColor.b > 0.01) {
        const randomOffset = ((p.particleIndex * 7) % 11) * 0.01;
        const transitionStart = 0.46 + randomOffset;
        if (p.particleIndex % 2 === 0 && lifeRatio > transitionStart) {
          const tDecay = (lifeRatio - transitionStart) / (1.0 - transitionStart);
          const sparkleChance = 0.42 * Math.pow(1.0 - tDecay, 1.8);
          if (Math.random() < sparkleChance) {
            const roll = Math.random();
            let sparkColor;
            if (roll < 0.52) {
              sparkColor = new THREE.Color(0xff8800).lerp(
                new THREE.Color(0xffd700),
                Math.random()
              );
            } else if (roll < 0.82) {
              sparkColor = new THREE.Color(0xffffff).lerp(
                new THREE.Color(0xfffacd),
                Math.random()
              );
            } else {
              sparkColor = new THREE.Color(0x444444);
            }

            const sparkVel = new THREE.Vector3(
              (Math.random() - 0.5) * 4.5,
              -3.0 - Math.random() * 5.0,
              (Math.random() - 0.5) * 4.5
            );
            const groupIndex = Math.floor(p.particleIndex / 12);
            const sparkPhase = groupIndex * 180;
            const sparkLife = 0.3 + Math.random() * 0.25;

            this.trailSystem.spawnEffectSpark(
              p.position,
              sparkColor,
              Math.random() < 0.85,
              sparkVel,
              sparkPhase,
              sparkLife
            );
          }
        }
      }

      if (p.effectType === 'sparking-v2' && p.baseColor.r + p.baseColor.g + p.baseColor.b > 0.01) {
        const sparkleChance = 0.38 * Math.pow(1.0 - lifeRatio, 1.8);
        if (Math.random() < sparkleChance) {
          const roll = Math.random();
          let sparkColor;
          if (roll < 0.52) {
            sparkColor = new THREE.Color(0xff8800).lerp(
              new THREE.Color(0xffd700),
              Math.random()
            );
          } else if (roll < 0.82) {
            sparkColor = new THREE.Color(0xffffff).lerp(
              new THREE.Color(0xfffacd),
              Math.random()
            );
          } else {
            sparkColor = new THREE.Color(0x444444);
          }

          const sparkVel = new THREE.Vector3(
            (Math.random() - 0.5) * 4.5,
            -3.0 - Math.random() * 5.0,
            (Math.random() - 0.5) * 4.5
          );
          const groupIndex = Math.floor(p.particleIndex / 12);
          const sparkPhase = groupIndex * 180;
          const sparkLife = 0.3 + Math.random() * 0.25;

          this.trailSystem.spawnEffectSpark(
            p.position,
            sparkColor,
            Math.random() < 0.85,
            sparkVel,
            sparkPhase,
            sparkLife
          );
        }
      }

      // 3. Visual properties calculation (color, size, opacity)
      const heightProfile = p.heightProfile ?? { sizeMultiplier: 1, brightnessMultiplier: 1 };
      const brightnessOpacityScale = Math.min(
        Math.max(
          0.82 + (heightProfile.brightnessMultiplier - 1) * 0.24,
          0.72
        ),
        1.15
      );
      let baseOpacity = brightnessOpacityScale;
      if (p.isSecondBurstChild) {
        baseOpacity *= 0.85;
      }

      const dissolveThreshold = p.dissolveThreshold !== undefined
        ? p.dissolveThreshold
        : (p.hasCascadeWave
          ? (FIREWORK_CONFIG.CASCADE_WAVE?.dissolveStart ?? 0.92)
          : (p.isLongBurn
            ? (profile?.longBurnDissolveStart ?? FIREWORK_CONFIG.BURST?.longBurnDissolveStart ?? 0.72)
            : (profile?.dissolveStart ?? BURST_DISSOLVE_START)));

      const attenuationStart = p.attenuationStart !== undefined
        ? p.attenuationStart
        : (p.hasCascadeWave
          ? (FIREWORK_CONFIG.CASCADE_WAVE?.attenuationStart ?? 0.75)
          : (profile?.attenuationStart
            ?? FIREWORK_CONFIG.BURST?.attenuationStart
            ?? 0.35));

      if (lifeRatio > attenuationStart && lifeRatio <= dissolveThreshold) {
        // Giai đoạn bắt đầu đạt đỉnh và rơi xuống: ánh sáng dịu bớt êm ái
        const attenT = (lifeRatio - attenuationStart) / (dissolveThreshold - attenuationStart);
        baseOpacity *= (1.0 - attenT * 0.15);
      } else if (lifeRatio > dissolveThreshold) {
        const dissolveT = THREE.MathUtils.clamp(
          (lifeRatio - dissolveThreshold) / (1 - dissolveThreshold),
          0,
          1
        );
        const fadeExp = p.fadeExp !== undefined
          ? p.fadeExp
          : (p.hasCascadeWave ? 1.5 : (profile?.dissolveExponent ?? BURST_FADE_EXPONENT));
        const minFloor = p.minDissolveFloor !== undefined
          ? p.minDissolveFloor
          : (p.hasCascadeWave ? 0.0 : 0.08);
        baseOpacity = Math.max(
          Math.pow(1 - dissolveT, fadeExp) * (brightnessOpacityScale * 0.85),
          (1 - dissolveT) * minFloor
        );
      }

      if (p.hasErraticDart && p.erraticDartTriggered) {
        // Dau hat duy tri do sang va do mo duc ban dau trong suot pha vut
        const dartDuration = FIREWORK_CONFIG.ERRATIC_DART?.boostLifeDuration ?? 0.95;
        const dartRemainRatio = (p.maxLife - p.age) / dartDuration;
        if (dartRemainRatio > 0.12) {
          baseOpacity = Math.max(baseOpacity, 0.98);
        } else {
          baseOpacity = Math.max(0.0, dartRemainRatio / 0.12);
        }
      }

      let effTypeForOpacity = p.effectType;
      if (Array.isArray(p.effects)) {
        for (const eff of p.effects) {
          if (BurstEffectProcessor.effectsRegistry.has(eff)) {
            const strat = BurstEffectProcessor.effectsRegistry.get(eff);
            if (typeof strat?.materialOpacity === 'function') {
              effTypeForOpacity = eff;
              break;
            }
          }
        }
      }

      let opacity = BurstEffectProcessor.materialOpacity(
        effTypeForOpacity,
        p.age,
        p.maxLife,
        baseOpacity
      );

      // Color sweep
      _sharedColorOptions.strobeFreqMultiplier = strobeFreqMultiplier;
      _sharedColorOptions.isSpiralIgnited = isSpiralIgnited;
      _sharedColorOptions.spiralFlashBonus = spiralFlashBonus;
      _sharedColorOptions.isRingIgnited = isRingWaveIgnited;
      _sharedColorOptions.ringFlashBonus = ringFlashBonus;
      _sharedColorOptions.hasGhostFlare = hasGhostFlare;
      _sharedColorOptions.profile = profile;

      BurstEffectProcessor.resolveParticleColor(
        p,
        lifeRatio,
        _sharedColorOptions,
        _scratchBurstColor
      );

      const bVar = p.brightnessVariance ?? 1.0;
      p.color.setRGB(
        _scratchBurstColor.r * bVar,
        _scratchBurstColor.g * bVar,
        _scratchBurstColor.b * bVar
      );

      // Calculate size (decoupled from firework shell size / heightMultiplier)
      const baseSize = p.preset?.particleSize ?? BASE_BURST_POINT_SIZE;
      let renderSize = baseSize;
      if (hasGhost) {
        if (hasGhostTiming ? isGhostActive : lifeRatio < 0.40) {
          renderSize = 0;
        } else if (!hasGhostTiming && lifeRatio < 0.48) {
          const t = (lifeRatio - 0.40) / 0.08;
          renderSize = baseSize * THREE.MathUtils.lerp(0.0, 1.0, t);
        }
      } else if (isSphereRingsWave && !isRingWaveIgnited) {
        renderSize = 0;
      } else {
        // Co giảm kích thước động theo chu kỳ nhiệt độ
        let sizeDecay = 1.0;
        if (p.hasErraticDart && p.erraticDartTriggered) {
          sizeDecay = 1.0;
        } else if (lifeRatio < 0.12) {
          const ignitionEnd = 0.035;
          if (lifeRatio < ignitionEnd) {
            const t = lifeRatio / ignitionEnd;
            sizeDecay = THREE.MathUtils.lerp(0.82, 1.25, THREE.MathUtils.smoothstep(t, 0.0, 1.0));
          } else {
            const t = (lifeRatio - ignitionEnd) / (0.12 - ignitionEnd);
            sizeDecay = 1.25 - t * 0.25;
          }
        } else if (lifeRatio > attenuationStart) {
          const t = (lifeRatio - attenuationStart) / (1.0 - attenuationStart);
          sizeDecay = 1.0 - t * 0.45;
        }
        const frictionScale = 1.0 + Math.min(0.25, (p.frictionHeat || 0) * 0.2);
        renderSize = baseSize * sizeDecay * frictionScale;
      }

      if (p.hasTerminalFlare && lifeRatio >= p.terminalFlareTriggerRatio) {
        const flareProg = (lifeRatio - p.terminalFlareTriggerRatio) / Math.max(0.01, p.terminalFlareDuration);
        if (flareProg >= 0.0 && flareProg <= 1.0) {
          // Asymmetric flare curve: fast actinic ignition attack (25%), smooth burn-off decay (75%)
          const flareFactor = flareProg < 0.25
            ? (flareProg / 0.25)
            : Math.max(0.0, (1.0 - flareProg) / 0.75);
          if (flareFactor > 0.0) {
            // Target flare color: pre-assigned particle instance color, option, or brilliant white fallback
            const targetColor = p.terminalFlareTargetColor || (p.terminalFlareColor && p.terminalFlareColor !== 'random' ? new THREE.Color(p.terminalFlareColor) : new THREE.Color(1.0, 1.0, 1.0));
            const colorMix = Math.min(1.0, flareFactor * 1.25);
            p.color.r = THREE.MathUtils.lerp(p.color.r, targetColor.r, colorMix);
            p.color.g = THREE.MathUtils.lerp(p.color.g, targetColor.g, colorMix);
            p.color.b = THREE.MathUtils.lerp(p.color.b, targetColor.b, colorMix);



            // Luminance surge: brighter than initial burst explosion (jumping directly from decayed opacity to flare intensity)
            const peakOpacity = Math.max(1.25, brightnessOpacityScale) * p.terminalFlareIntensity;
            opacity = THREE.MathUtils.lerp(opacity, peakOpacity, flareFactor);

            // Optical star growth: expands beyond initial burst explosion size
            const peakSize = baseSize * p.terminalFlareSizeMultiplier;
            renderSize = THREE.MathUtils.lerp(renderSize, peakSize, flareFactor);
          }
        } else if (flareProg > 1.0) {
          // Burnout complete: flash core consumed, star completely extinguished
          opacity = 0.0;
          renderSize = 0.0;
        }
      }

      const isDarkPhaseActive = BurstEffectProcessor.isEffectActive(p, 'dark_phase')
        || BurstEffectProcessor.isEffectActive(p, 'dark-phase')
        || (!hasDarkPhaseTiming && Boolean(p.preset?.darkPhase || p.preset?.['dark-phase'] || p.preset?.dark_phase));

      const hasSyncStrobeTiming = Boolean(
        (p.effectWindows && (p.effectWindows.sync_strobe || p.effectWindows['sync-strobe']))
        || (Array.isArray(p.effects) && p.effects.some(
          (e) => typeof e === 'object' && e !== null && ['sync_strobe', 'sync-strobe', 'syncStrobe'].includes(e.type || e.key)
        ))
      );
      const isSyncStrobeActive = BurstEffectProcessor.isEffectActive(p, 'sync_strobe')
        || BurstEffectProcessor.isEffectActive(p, 'sync-strobe')
        || (!hasSyncStrobeTiming && Boolean(p.preset?.syncStrobe || p.preset?.['sync-strobe'] || p.preset?.sync_strobe));

      let syncStrobeBlinking = false;
      if (isSyncStrobeActive) {
        const timeMs = p.age * 1000;
        const strobeFreq = 140 * strobeFreqMultiplier;
        syncStrobeBlinking = Math.floor(timeMs / strobeFreq) % 3 === 0;
      }

      if (isDarkPhaseActive) {
        renderSize = 0;
        opacity = 0;
      } else if (isSyncStrobeActive && !syncStrobeBlinking) {
        renderSize = 0;
        opacity = 0;
      }

      const sVar = p.sizeVariance ?? 1.0;
      p.renderSize = Math.min(MAX_BURST_POINT_SIZE, renderSize * sVar);
      p.renderOpacity = opacity;

      activeParticles.push(p);
    }

    this.burstParticles = activeParticles;

    if (nestedBurstsToSpawn.length > 0) {
      // Chỉ phát 1 sự kiện crackle đại diện để bảo vệ EventBus và AudioEngine
      const firstBurst = nestedBurstsToSpawn[0];
      this.emitFireworkEvent(
        'firework:crackle',
        {
          sound: firstBurst.preset?.sound || null,
          position: {
            x: firstBurst.position.x,
            y: firstBurst.position.y,
            z: firstBurst.position.z
          }
        }
      );

      for (let i = 0; i < nestedBurstsToSpawn.length; i++) {
        const burst = nestedBurstsToSpawn[i];
        const childPreset = {
          shellType: 'crysanthemumNestedChild',
          shapeType: 'sphere',
          effectType: 'standard',
          dynamicsType: 'standard',
          effects: [],
          shellSize: 0.55,
          particleSize: 18.0,
          starLife: 350,
          particleCountMultiplier: 0.1,
          isNestedChild: true,
          crackle: false,
          strobe: burst.strobe
        };
        this.createBurst(
          burst.position,
          burst.color,
          'sphere',
          childPreset,
          burst.shellId + '-nested-child-' + i
        );
      }
    }

    const count = Math.min(
      this.burstParticles.length,
      this.maxBurstParticles,
      this.allocatedMaxBurstParticles
    );

    // 4. Fill Geometry Buffers (Points + Directional Velocity Streaks)
    const streakDt = 0.038;
    for (let i = 0; i < count; i++) {
      const p = this.burstParticles[i];

      if (p.hasNoHead) {
        p.renderSize = 0;
        p.renderOpacity = 0;
      }

      // Points buffer
      this.burstPositionsArray[i * 3] = p.position.x;
      this.burstPositionsArray[i * 3 + 1] = p.position.y;
      this.burstPositionsArray[i * 3 + 2] = p.position.z;

      this.burstColorsArray[i * 3] = p.color.r;
      this.burstColorsArray[i * 3 + 1] = p.color.g;
      this.burstColorsArray[i * 3 + 2] = p.color.b;

      this.burstSizesArray[i] = p.renderSize;
      this.burstOpacitiesArray[i] = p.renderOpacity;

      // Lines buffer: Head vertex (i * 2) and Tail vertex (i * 2 + 1)
      const v0 = i * 6;
      const v1 = v0 + 3;

      this.burstLinePositionsArray[v0] = p.position.x;
      this.burstLinePositionsArray[v0 + 1] = p.position.y;
      this.burstLinePositionsArray[v0 + 2] = p.position.z;

      const vx = p.velocity?.x || 0;
      const vy = p.velocity?.y || 0;
      const vz = p.velocity?.z || 0;
      let sx = vx * streakDt;
      let sy = vy * streakDt;
      let sz = vz * streakDt;
      const sLenSq = sx * sx + sy * sy + sz * sz;
      if (sLenSq > 6.25) {
        const factor = 2.5 / Math.sqrt(sLenSq);
        sx *= factor;
        sy *= factor;
        sz *= factor;
      }

      this.burstLinePositionsArray[v1] = p.position.x - sx;
      this.burstLinePositionsArray[v1 + 1] = p.position.y - sy;
      this.burstLinePositionsArray[v1 + 2] = p.position.z - sz;

      const op = p.renderOpacity ?? 1.0;
      if (
        op > 0.001 &&
        (p.renderSize || 0) > 0.001 &&
        (p.color.r + p.color.g + p.color.b) > 0.001
      ) {
        // Head: whitened core
        this.burstLineColorsArray[v0] = THREE.MathUtils.lerp(
          p.color.r,
          1.0,
          0.65
        ) * op;
        this.burstLineColorsArray[v0 + 1] = THREE.MathUtils.lerp(
          p.color.g,
          1.0,
          0.65
        ) * op;
        this.burstLineColorsArray[v0 + 2] = THREE.MathUtils.lerp(
          p.color.b,
          1.0,
          0.65
        ) * op;

        // Tail: colored hue fading out
        this.burstLineColorsArray[v1] = p.color.r * op * 0.15;
        this.burstLineColorsArray[v1 + 1] = p.color.g * op * 0.15;
        this.burstLineColorsArray[v1 + 2] = p.color.b * op * 0.15;
      } else {
        this.burstLineColorsArray[v0] = 0;
        this.burstLineColorsArray[v0 + 1] = 0;
        this.burstLineColorsArray[v0 + 2] = 0;
        this.burstLineColorsArray[v1] = 0;
        this.burstLineColorsArray[v1 + 1] = 0;
        this.burstLineColorsArray[v1 + 2] = 0;
      }
    }

    if (count > 0) {
      this.burstPositionsAttr.needsUpdate = true;
      this.burstColorsAttr.needsUpdate = true;
      this.burstSizesAttr.needsUpdate = true;
      this.burstOpacitiesAttr.needsUpdate = true;

      if (this.burstPositionsAttr.updateRange) {
        this.burstPositionsAttr.updateRange.offset = 0;
        this.burstPositionsAttr.updateRange.count = count * 3;
      }
      if (this.burstColorsAttr.updateRange) {
        this.burstColorsAttr.updateRange.offset = 0;
        this.burstColorsAttr.updateRange.count = count * 3;
      }
      if (this.burstSizesAttr.updateRange) {
        this.burstSizesAttr.updateRange.offset = 0;
        this.burstSizesAttr.updateRange.count = count;
      }
      if (this.burstOpacitiesAttr.updateRange) {
        this.burstOpacitiesAttr.updateRange.offset = 0;
        this.burstOpacitiesAttr.updateRange.count = count;
      }

      this.globalBurstGeometry.setDrawRange(
        0,
        count
      );

      // Line segments updates
      this.burstLinesPositionsAttr.needsUpdate = true;
      this.burstLinesColorsAttr.needsUpdate = true;
      if (this.burstLinesPositionsAttr.updateRange) {
        this.burstLinesPositionsAttr.updateRange.offset = 0;
        this.burstLinesPositionsAttr.updateRange.count = count * 6;
      }
      if (this.burstLinesColorsAttr.updateRange) {
        this.burstLinesColorsAttr.updateRange.offset = 0;
        this.burstLinesColorsAttr.updateRange.count = count * 6;
      }

      this.burstLinesGeometry.setDrawRange(
        0,
        count * 2
      );
    } else {
      this.globalBurstGeometry.setDrawRange(
        0,
        0
      );
      this.burstLinesGeometry.setDrawRange(
        0,
        0
      );
    }
  }

  clear() {
    this.activeFireworks = [];
    this.instancedShellRenderer.update([]);
    this.burstParticles = [];
    this.scheduledBursts = [];
    this.updateBurstParticles(0);
  }

  destroy() {
    this.clear();
    for (const unsubscribe of this.eventSubscriptions) {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    }
    this.eventSubscriptions.length = 0;
    if (this.burstLines) {
      if (this.scene) {
        this.scene.remove(this.burstLines);
      }
      this.burstLinesGeometry?.dispose();
      this.burstLinesMaterial?.dispose();
    }
  }

  burstAll() {
    const toBurst = this.activeFireworks.filter(
      (item) => item.type === 'shell' && item.state === ShellEntity.STATE.LAUNCHING
    );
    for (const shell of toBurst) {
      shell.velocity.y = -1; // Force burst on next frame
    }
  }

  update(deltaTime) {
    // Auto launch
    if (this.autoLaunchEnabled) {
      this.autoLaunchTimer += deltaTime;
      if (this.autoLaunchTimer >= this.autoLaunchInterval) {
        this.launchRandom(null, { sectorId: 'center' });
        this.autoLaunchTimer = 0;
      }
    }

    // Update scheduled staged bursts
    if (this.scheduledBursts && this.scheduledBursts.length > 0) {
      for (let i = this.scheduledBursts.length - 1; i >= 0; i--) {
        const scheduled = this.scheduledBursts[i];
        scheduled.timeRemaining -= deltaTime;
        if (scheduled.timeRemaining <= 0) {
          this.createBurst(
            scheduled.position,
            scheduled.color,
            scheduled.shape,
            scheduled.preset,
            scheduled.shellId
          );
          this.scheduledBursts.splice(i, 1);
        }
      }
    }

    const finished = [];

    for (const item of this.activeFireworks) {
      if (item.type === 'shell') {
        this.handleShellUpdate(
          item,
          deltaTime,
          finished
        );
      }
    }

    this.activeFireworks = this.activeFireworks.filter(
      (item) => !finished.includes(item)
    );

    const shells = this.activeFireworks.filter(
      (item) => item.type === 'shell'
    );
    this.instancedShellRenderer.update(shells);

    // Update global burst particles
    this.updateBurstParticles(deltaTime);

    // Feed live glowing firework particle lights (rising shells + stable burst star centroids) to Hạt khói siêu to
    this.updateSmokeParticleLights(shells, deltaTime);
  }

  updateSmokeParticleLights(shells = [], deltaTime = 0) {
    if (
      !this.smokeSystem
      || typeof this.smokeSystem.setParticleLights !== 'function'
    ) {
      return;
    }
    const pLightCfg = FIREWORK_CONFIG.SMOKE?.macroCanopy?.particleLighting;
    if (
      pLightCfg?.enabled === false
      || !this.smokeSystem.macroClouds
      || this.smokeSystem.macroClouds.length === 0
    ) {
      this.smokeSystem.setParticleLights([], deltaTime);
      return;
    }

    const maxLights = Math.min(8, pLightCfg?.maxLights ?? 8);
    if (!this._scratchSmokeParticleLights) {
      this._scratchSmokeParticleLights = Array.from({ length: 8 }, () => ({
        x: 0,
        y: 0,
        z: 0,
        radius: 0,
        r: 1,
        g: 1,
        b: 1,
        intensity: 0
      }));
      this._scratchBurstClusters = Array.from({ length: 8 }, () => ({
        key: null,
        sumX: 0,
        sumY: 0,
        sumZ: 0,
        sumR: 0,
        sumG: 0,
        sumB: 0,
        sumWeight: 0,
        count: 0
      }));
      this._scratchSmokeLightsOut = [];
    }

    const pool = this._scratchSmokeParticleLights;
    const out = this._scratchSmokeLightsOut;
    out.length = 0;
    let count = 0;
    const launchRadius = pLightCfg?.launchLightRadius ?? 72.0;
    const launchIntensity = pLightCfg?.launchLightIntensity ?? 1.55;
    const burstRadius = pLightCfg?.burstClusterRadius ?? 95.0;
    const burstIntensity = pLightCfg?.burstClusterIntensity ?? 1.35;

    // Priority 1: Active rising launching shells illuminate nearby launch & aerial Hạt khói siêu to
    for (let i = 0; i < shells.length && count < maxLights; i++) {
      const s = shells[i];
      if (!s || !s.mesh || !s.mesh.position) continue;
      const slot = pool[count++];
      slot.x = s.mesh.position.x;
      slot.y = s.mesh.position.y;
      slot.z = s.mesh.position.z;
      slot.radius = launchRadius;
      if (s.color) {
        slot.r = Math.max(0.25, s.color.r);
        slot.g = Math.max(0.25, s.color.g);
        slot.b = Math.max(0.25, s.color.b);
      } else {
        slot.r = 1.0;
        slot.g = 0.85;
        slot.b = 0.55;
      }
      slot.intensity = launchIntensity;
      out.push(slot);
    }

    // Priority 2: Stable shellId centroid clustering (eliminates frame-to-frame stride index flickering)
    const bpLen = this.burstParticles.length;
    if (bpLen > 0 && count < maxLights) {
      const remaining = maxLights - count;
      const clusters = this._scratchBurstClusters;
      let clusterCount = 0;
      const sampleStep = Math.max(1, Math.floor(bpLen / 160));

      for (let i = 0; i < bpLen; i += sampleStep) {
        const p = this.burstParticles[i];
        if (!p || !p.position || p.age >= p.maxLife) continue;
        const lifeFrac = 1.0 - Math.min(1.0, p.age / Math.max(0.05, p.maxLife));
        if (lifeFrac <= 0.08) continue;
        const col = p.color || p.baseColor;
        if (!col) continue;
        const lum = col.r + col.g + col.b;
        if (lum <= 0.05) continue;

        const key = p.shellId ?? 'default';
        let cluster = null;
        for (let c = 0; c < clusterCount; c++) {
          if (clusters[c].key === key) {
            cluster = clusters[c];
            break;
          }
        }
        if (!cluster) {
          if (clusterCount >= remaining) {
            continue;
          }
          cluster = clusters[clusterCount++];
          cluster.key = key;
          cluster.sumX = 0;
          cluster.sumY = 0;
          cluster.sumZ = 0;
          cluster.sumR = 0;
          cluster.sumG = 0;
          cluster.sumB = 0;
          cluster.sumWeight = 0;
          cluster.count = 0;
        }

        const w = Math.sqrt(lifeFrac);
        cluster.sumX += p.position.x * w;
        cluster.sumY += p.position.y * w;
        cluster.sumZ += p.position.z * w;
        cluster.sumR += Math.min(1.0, col.r) * w;
        cluster.sumG += Math.min(1.0, col.g) * w;
        cluster.sumB += Math.min(1.0, col.b) * w;
        cluster.sumWeight += w;
        cluster.count += 1;
      }

      for (let c = 0; c < clusterCount && count < maxLights; c++) {
        const cl = clusters[c];
        if (cl.sumWeight <= 0.001) continue;
        const invW = 1.0 / cl.sumWeight;
        const slot = pool[count++];
        slot.x = cl.sumX * invW;
        slot.y = cl.sumY * invW;
        slot.z = cl.sumZ * invW;
        slot.radius = burstRadius;
        slot.r = cl.sumR * invW;
        slot.g = cl.sumG * invW;
        slot.b = cl.sumB * invW;
        slot.intensity = burstIntensity * Math.min(1.0, cl.sumWeight / Math.max(1, cl.count));
        out.push(slot);
      }
    }

    this.smokeSystem.setParticleLights(out, deltaTime);
  }
}
