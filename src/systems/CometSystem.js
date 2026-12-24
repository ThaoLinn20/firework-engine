import * as THREE from 'three';
import { LAUNCH_ZONE_CONFIG } from '../config/launchZone.js';
import { CometEntity } from '../entities/CometEntity.js';
import { globalEventBus } from '../core/EventBus.js';
import { ShellPresetFactory } from '../factories/ShellPresetFactory.js';
import { BurstParticleFactory } from '../factories/BurstParticleFactory.js';
import { BurstEffectProcessor } from '../factories/BurstEffectProcessor.js';
import { resolveSecondBurstConfig } from '../factories/FireworkCompositionHelper.js';
import { normalizePresetParameters } from '../config/parameterDescriptors.js';
import { LAYER_REFLECTION } from '../config/layers.js';
import { FIREWORK_CONFIG } from '../config/fireworks.js';
import { InstancedCometRenderer } from '../render/InstancedCometRenderer.js';
import { layoutWord } from '../factories/TextGlyphAtlas.js';

const FIREWORK_COLORS = [
  0xffd700, // vàng (gold)
  0xff4500, // cam đỏ (orange red)
  0x00bfff, // xanh da trời (deep sky blue)
  0xff69b4, // hồng (hot pink)
  0x7fffd4, // xanh ngọc (aquamarine)
  0x8a2be2, // tím (blue violet)
  0xffffff  // trắng bạc (silver/white)
];

const CASCADE_PALETTES = [
  // Rainbow spectrum: Red -> Orange -> Gold -> Emerald -> Cyan -> Purple -> Bright White
  [0xff1e40, 0xff7700, 0xffd200, 0x10b981, 0x06b6d4, 0x8b5cf6, 0xffffff],
  // Sunset Flame: Deep Crimson -> Fire Orange -> Amber Gold -> Solar White
  [0xd90429, 0xf97316, 0xfbbf24, 0xffffff],
  // Aurora Ocean: Navy -> Sapphire -> Cyan -> Mint Aqua -> Pure White
  [0x1e3a8a, 0x0284c7, 0x06b6d4, 0x34d399, 0xffffff],
  // Cyberpunk Twilight: Hot Pink -> Violet Purple -> Electric Cyan -> Plasma White
  [0xf43f5e, 0x8b5cf6, 0x06b6d4, 0xffffff]
];

const _tempPaletteColorA = new THREE.Color();
const _tempPaletteColorB = new THREE.Color();
const GLITTER_STROBE_COLOR = new THREE.Color(0xffe082);
const WHITE_COLOR = new THREE.Color(0xffffff);
const LAUNCH_SMOKE_COLOR = new THREE.Color(0x778090);
const WATER_STEAM_COLOR = new THREE.Color(0xdde5ee);

function interpolatePaletteColor(palette, t) {
  const clampedT = Math.max(0, Math.min(1, t));
  const segmentCount = palette.length - 1;
  const scaled = clampedT * segmentCount;
  const idx = Math.min(Math.floor(scaled), segmentCount - 1);
  const frac = scaled - idx;
  _tempPaletteColorA.setHex(palette[idx]);
  _tempPaletteColorB.setHex(palette[idx + 1]);
  return _tempPaletteColorA.clone().lerp(_tempPaletteColorB, frac);
}

const _tempSmokeVel = new THREE.Vector3();
const _tempMoveVec = new THREE.Vector3();
const _tempMoveDir = new THREE.Vector3();
const _tempSamplePos = new THREE.Vector3();
const _tempExhaustVel = new THREE.Vector3();
const _tempJitter = new THREE.Vector3();
const _tempSpawnPos = new THREE.Vector3();
const _tempVelDir = new THREE.Vector3();
const _tempCracklePos = new THREE.Vector3();
const _tempDrift = new THREE.Vector3();
const _tempTrailDriftVel = new THREE.Vector3();
const _tempOrganicPos = new THREE.Vector3();
const _tempSpiralExpandVel = new THREE.Vector3();
const _tempSpiralAxis = new THREE.Vector3();
const _tempSmokeColor = new THREE.Color();
const _tempDefaultSmokeColor = new THREE.Color(0xf2f5f8);
const _tempParticleColor = new THREE.Color();
const _tempSparkleColorA = new THREE.Color(0x666666);
const _tempSparkleColorB = new THREE.Color(0x997700);

/**
 * Sample an organic 3-tier lifetime for a comet trail particle so sparks dissolve
 * naturally at varied times (early fade, triangular core body, and lingering embers)
 * instead of extinguishing simultaneously.
 * @param {number} baseLife
 * @param {number} [spreadScale=1.0]
 * @param {() => number} [rng=Math.random]
 * @returns {number}
 */
export function computeOrganicTrailLife(
  baseLife,
  spreadScale = 1.0,
  rng = Math.random
) {
  const cfg = FIREWORK_CONFIG.COMET_TRAIL_ORGANIC_FADE;
  const minLife = cfg?.minLife ?? 0.04;
  if (!cfg || cfg.enabled === false || spreadScale <= 0 || baseLife <= minLife) {
    return baseLife;
  }

  const roll = rng();
  let mult;
  if (roll < (cfg.earlyFadeChance ?? 0.18)) {
    const minM = cfg.earlyFadeMin ?? 0.35;
    const maxM = cfg.earlyFadeMax ?? 0.65;
    mult = minM + rng() * (maxM - minM);
  } else if (roll > 1.0 - (cfg.lingerChance ?? 0.14)) {
    const minM = cfg.lingerMin ?? 1.35;
    const maxM = cfg.lingerMax ?? 1.95;
    mult = minM + rng() * (maxM - minM);
  } else {
    const tri = 0.5 * (rng() + rng());
    const minM = cfg.jitterMin ?? 0.65;
    const maxM = cfg.jitterMax ?? 1.35;
    mult = minM + tri * (maxM - minM);
  }

  const blendedMult = 1.0 + (mult - 1.0) * spreadScale;
  return Math.max(minLife, baseLife * blendedMult);
}

export function computeOrganicTrailOpacity(
  baseOpacity,
  spreadScale = 1.0,
  rng = Math.random
) {
  const cfg = FIREWORK_CONFIG.COMET_TRAIL_ORGANIC_FADE;
  if (!cfg || cfg.enabled === false || spreadScale <= 0) {
    return baseOpacity;
  }
  const variance = (cfg.opacityVariance ?? 0.20) * Math.min(1.5, spreadScale);
  const jitter = 1.0 + (rng() * 2.0 - 1.0) * variance;
  return Math.max(0.02, Math.min(1.0, baseOpacity * jitter));
}

export class CometSystem {
  constructor(
    scene,
    trailSystem,
    smokeSystem = null
  ) {
    this.scene = scene;
    this.trailSystem = trailSystem;
    this.smokeSystem = smokeSystem;
    this.fireworkSystem = null;
    this.activeComets = [];
    this.pendingDetachedLaunches = [];
    this.simulationTime = 0;
    this.launchZone = LAUNCH_ZONE_CONFIG;
    this.shellPresetFactory = new ShellPresetFactory();
    this.instancedCometRenderer = new InstancedCometRenderer(this.scene);
    this.eventSubscriptions = [];

    this.graphicsQualityMultiplier = 1.0;
    this.setGraphicsQuality(
      (typeof localStorage !== 'undefined' && localStorage?.getItem)
        ? localStorage.getItem('graphics_quality') || 'medium'
        : 'medium'
    );
    this.eventSubscriptions.push(
      globalEventBus.on(
        'graphics:quality',
        (quality) => this.setGraphicsQuality(quality)
      ),
      globalEventBus.on(
        'firework:clear',
        () => this.clear()
      ),
      globalEventBus.on(
        'comet:spawn',
        (detail) => this.spawnComet(detail)
      )
    );
  }

  setGraphicsQuality(quality) {
    this.graphicsQuality = quality;
    // Preserve choreographed comet cluster counts across all graphics profiles
    this.graphicsQualityMultiplier = 1.0;
  }

  setSmokeSystem(smokeSystem) {
    this.smokeSystem = smokeSystem;
    for (let i = 0; i < this.activeComets.length; i++) {
      this.activeComets[i].setSmokeSystem(smokeSystem);
    }
  }

  destroy() {
    this.clear();
    for (const unsubscribe of this.eventSubscriptions) {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    }
    this.eventSubscriptions.length = 0;
    if (this.instancedCometRenderer) {
      this.instancedCometRenderer.destroy();
    }
  }

  emitFireworkEvent(type, detail) {
    globalEventBus.emit(type, detail);
  }

  spawnComet({ position, velocity, color, preset = null, spiral = null, lifetime = null }) {
    if (!position || !velocity) return null;
    const cometColor = (color instanceof THREE.Color)
      ? color.clone()
      : new THREE.Color(color ?? 0xffffff);

    const isNoTrailStar = Boolean(
      preset?.shellType === 'comet_cluster_notrail' ||
      preset?.noTrail ||
      (Array.isArray(preset?.effects) && preset.effects.includes('no-trail'))
    );
    if (
      isNoTrailStar &&
      this.fireworkSystem &&
      Array.isArray(this.fireworkSystem.burstParticles)
    ) {
      const normalized = normalizePresetParameters(preset || {});
      const starPreset = {
        ...(preset || {}),
        fixedGravity: true,
        gravityScale: 0.92,
        particleSize: preset?.particleSize ?? 18
      };
      const flags = BurstParticleFactory.resolveActiveEffectFlags({
        preset: starPreset,
        effects: starPreset.effects,
        dynamicsType: starPreset.dynamicsType
      });

      const ascentTime = Math.max(0.8, velocity.y / 30);
      const baseStarLife = Math.max(2.2, ascentTime + (0.75 + Math.random() * 0.45));
      const lifeMul = Number.isFinite(normalized.starLifeMultiplier) ? normalized.starLifeMultiplier : 1.0;
      const longBurnMul = flags.isLongBurn ? (FIREWORK_CONFIG.BURST?.longBurnMultiplier ?? 2.2) : 1.0;
      const apexLifeMul = flags.isApexHang ? 1.35 : 1.0;
      const phaseDelay = Number.isFinite(starPreset._cascadePhaseDelay) ? starPreset._cascadePhaseDelay : 0.0;
      const starLife = (baseStarLife * lifeMul * longBurnMul * apexLifeMul) + phaseDelay;

      const resolvedEffectType = flags.isGhostEffect
        ? 'ghost'
        : (flags.isCCEffect
          ? 'crysanthemum-cc'
          : (starPreset.dynamicsType || starPreset.effectType || 'crysanthemum-trail'));
      const crackleEnabled = Boolean(
        starPreset.crackle ||
        flags.effectsList.includes('crackle') ||
        resolvedEffectType === 'crackle'
      );
      const starEffectState = starPreset._clusterEffectState
        || BurstEffectProcessor.initialize(resolvedEffectType, 1, starPreset);
      const starParticleIndex = Number.isInteger(starPreset._clusterParticleIndex)
        ? starPreset._clusterParticleIndex
        : 0;

      const tadpoleVarCfg = FIREWORK_CONFIG.COMET_TADPOLE?.variance || {};
      const isWildTadpole = Math.random() < (tadpoleVarCfg.wildDeflectionChance ?? 0.30);
      const tadpoleDeflectionScale = isWildTadpole
        ? (1.8 + Math.random() * ((tadpoleVarCfg.deflectionMax ?? 3.2) - 1.8))
        : ((tadpoleVarCfg.deflectionMin ?? 0.25) + Math.random() * 0.75);
      const tadpoleSizeScale = (tadpoleVarCfg.sizeMin ?? 0.55)
        + Math.random() * ((tadpoleVarCfg.sizeMax ?? 1.65) - (tadpoleVarCfg.sizeMin ?? 0.55));
      const tadpoleDensityScale = (tadpoleVarCfg.densityMin ?? 0.50)
        + Math.random() * ((tadpoleVarCfg.densityMax ?? 1.80) - (tadpoleVarCfg.densityMin ?? 0.50));

      const hasParticleTadpole = flags.isTadpoleFlurryShell
        && (Math.random() < (FIREWORK_CONFIG.COMET_TADPOLE?.burstActivationRatio ?? 0.35));
      const hasParticleErraticDart = flags.isErraticDartShell
        && (Math.random() < (FIREWORK_CONFIG.ERRATIC_DART?.activationRatio ?? 0.40));

      let secondBurstAssignment = starPreset._secondBurstAssignment || null;
      if (!secondBurstAssignment && (starPreset.secondBurst?.enabled || starPreset.secondBurstEnabled)) {
        const sbConfig = resolveSecondBurstConfig(starPreset);
        const firstChild = sbConfig.childShells?.[0];
        if (firstChild) {
          secondBurstAssignment = {
            childShell: firstChild,
            timingRatio: typeof firstChild.triggerTiming === 'number' ? firstChild.triggerTiming : 0.55
          };
        }
      }

      const sizeMul = Number.isFinite(normalized.starSizeMultiplier) ? normalized.starSizeMultiplier : 1.0;
      const shellSizeMul = Number.isFinite(normalized.shellSize) ? normalized.shellSize : 1.0;
      const densityMul = Number.isFinite(normalized.particleCountMultiplier) ? normalized.particleCountMultiplier : 1.0;
      const baseParticleSize = Number(starPreset.particleSize ?? 18) * sizeMul * shellSizeMul;
      const color2 = starPreset.secondColor ? new THREE.Color(starPreset.secondColor) : null;

      const isCometTrailNone = starPreset.cometTrail === 'none';
      const isCometTrailSmoke = starPreset.cometTrail === 'smoke'
        || starPreset.cometTrail === 'smoke_trail'
        || Boolean(starPreset.flightSmoke);

      const starParticle = BurstParticleFactory.createParticle({
        position: position.clone(),
        velocity: velocity.clone(),
        color: cometColor,
        baseColor: cometColor,
        color2,
        maxLife: starLife,
        effectType: resolvedEffectType,
        crackle: crackleEnabled,
        crackleTriggered: false,
        preset: starPreset,
        effectState: starEffectState,
        shellId: starPreset._clusterShellId ?? Math.floor(Math.random() * 100000000),
        effects: Array.isArray(starPreset.effects) ? starPreset.effects : [],
        ...(isCometTrailNone || isCometTrailSmoke ? { hasNoTrail: true } : {}),
        isLongBurn: flags.isLongBurn,
        isApexHang: flags.isApexHang,
        isSlowBurst: flags.isSlowBurst,
        hasBurstSmoke: flags.hasBurstSmoke,
        hasSmokeTrail: flags.hasSmokeTrail || isCometTrailSmoke,
        smokeTrailStartTime: starPreset.smokeTrailStartTime,
        smokeTrailDuration: starPreset.smokeTrailDuration,
        isCrossette: flags.isCrossetteShell,
        crossetteSplitTime: starLife * (0.45 + Math.random() * 0.15),
        crossetteSplitDone: false,
        isSecondBurst: Boolean(secondBurstAssignment),
        secondBurstConfig: secondBurstAssignment?.childShell || null,
        secondBurstTime: starLife * (secondBurstAssignment?.timingRatio ?? 0.55),
        secondBurstDone: false,
        hasTadpoleFlurry: hasParticleTadpole,
        tadpoleColor: starPreset.tadpoleColor || null,
        tadpoleFlurryColor: starPreset.tadpoleFlurryColor || starPreset.tadpoleColor || null,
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
        phaseDelay,
        hasCascadeWave: flags.hasCascadeWave,
        hasTerminalFlare: flags.hasTerminalFlare,
        terminalFlareTriggerRatio: starPreset.terminalFlareTriggerRatio,
        terminalFlareDuration: starPreset.terminalFlareDuration,
        terminalFlareIntensity: starPreset.terminalFlareIntensity,
        terminalFlareSizeMultiplier: starPreset.terminalFlareSizeMultiplier,
        terminalFlareColor: starPreset.terminalFlareColor,
        renderSize: baseParticleSize,
        dragCoefficient: 0.22,
        gravityScale: 0.92,
        particleIndex: starParticleIndex,
        totalParticleCount: starPreset.clusterCount ?? 28,
        smokeSystem: this.smokeSystem
      });
      starParticle.gravityScale = 0.92;
      starParticle.trailDensityScale = densityMul;
      starParticle.trailThick = Boolean(starPreset.thickTrail || starPreset.cometTrail === 'thick');
      starParticle.trailThin = Boolean(starPreset.thinTrail || starPreset.cometTrail === 'thin');
      this.fireworkSystem.burstParticles.push(starParticle);
      return starParticle;
    }

    const comet = new CometEntity({
      position: position.clone(),
      velocity: velocity.clone(),
      color: cometColor,
      preset,
      spiral,
      lifetime
    });

    comet.mesh.traverse((child) => {
      child.layers.enable(LAYER_REFLECTION);
    });

    if (comet.coreMesh?.isPoints) {
      this.scene.add(comet.mesh);
    }
    if (this.smokeSystem) {
      comet.setSmokeSystem(this.smokeSystem);
    }
    this.activeComets.push(comet);
    return comet;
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
      angleOffset,
      color,
      effectOverrides,
      spiral
    } = options;

    // Nếu preset là tên key (string), phân giải thành object preset
    let resolvedPreset = preset;
    if (typeof preset === 'string') {
      resolvedPreset = this.shellPresetFactory.createPresetByKey(preset);
    } else if (preset === null) {
      resolvedPreset = this.shellPresetFactory.createPresetByKey('comet_cluster');
    }

    // Áp dụng ghi đè cấu hình hiệu ứng từ sequence / inspector
    let finalPreset = resolvedPreset;
    if (effectOverrides && typeof effectOverrides === 'object') {
      finalPreset = { ...(resolvedPreset || {}), ...effectOverrides };
    }

    const normalizedParams = normalizePresetParameters(finalPreset || {});
    const effectiveShellSize = Number.isFinite(normalizedParams.shellSize) ? normalizedParams.shellSize : 1.0;
    const hasUserDensity = effectOverrides && effectOverrides.particleCountMultiplier !== undefined;
    const effectiveDensity = hasUserDensity && Number.isFinite(normalizedParams.particleCountMultiplier)
      ? normalizedParams.particleCountMultiplier
      : 1.0;
    const hasUserLifeMul = effectOverrides && effectOverrides.starLifeMultiplier !== undefined;
    const effectiveLifeMul = hasUserLifeMul && Number.isFinite(normalizedParams.starLifeMultiplier)
      ? normalizedParams.starLifeMultiplier
      : 1.0;
    finalPreset = {
      ...(finalPreset || {}),
      shellSize: effectiveShellSize,
      particleCountMultiplier: effectiveDensity,
      starLifeMultiplier: effectiveLifeMul
    };

    const resolvedSpiral = spiral ||
      effectOverrides?.spiral ||
      finalPreset?.spiral ||
      null;

    const rawClusterCount = finalPreset?.clusterCount ?? 1;
    let clusterCount = rawClusterCount > 1
      ? Math.max(
        1,
        Math.round(rawClusterCount * effectiveDensity * this.graphicsQualityMultiplier)
      )
      : 1;
    const launchRx = launchRatioX !== undefined ? launchRatioX : ratioX;
    const basePosition = this.resolveLaunchPosition(launchRx, ratioZ, sectorId);

    // Use a unified color for the cluster, or mixed. We'll use a unified color for elegance.
    const clusterColor = color ? new THREE.Color(color) : new THREE.Color(FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)]);

    if (finalPreset?.shellType === 'comet_cluster_cc' && this.preset?.secondColor) {
      const hex = clusterColor.getHex();
      const colorMap = {
        0xffffff: 0xff4500,     // White -> Orange Red
        0xffd700: 0x00bfff,    // Gold -> Sky Blue
        0xff4500: 0x7fffd4,    // Orange Red -> Aquamarine
        0x00bfff: 0xff69b4,    // Sky Blue -> Hot Pink
        0xff69b4: 0x7fffd4,    // Hot Pink -> Aquamarine
        0x7fffd4: 0x8a2be2,    // Aquamarine -> Blue Violet
        0x8a2be2: 0xffd700     // Blue Violet -> Gold
      };
      finalPreset.secondColor = colorMap[hex] || 0xffffff;
    }

    const hasStrobeTag = Boolean(
      finalPreset?.strobe ||
      (Array.isArray(finalPreset?.effects) && (
        finalPreset.effects.includes('strobe') ||
        finalPreset.effects.includes('white-strobe') ||
        finalPreset.effects.includes('glitter-strobe')
      ))
    );
    const strobeCount = hasStrobeTag 
      ? Math.max(1, Math.min(3, Math.round(clusterCount * 0.3))) 
      : 0;

    const isCascade = Boolean(finalPreset?.isCascade)
      || finalPreset?.shellType === 'comet_cluster_cascade';

    const selectedCascadePalette = (isCascade && !color)
      ? CASCADE_PALETTES[Math.floor(Math.random() * CASCADE_PALETTES.length)]
      : null;

    const isDetachedCluster = !isCascade && clusterCount > 1 && Boolean(
      finalPreset?.shellType === 'comet_cluster_detached' ||
      finalPreset?.detachedTrail ||
      ['detached', 'detached-trail'].includes(finalPreset?.cometTrail)
    );
    const isRequestedTextWord = isDetachedCluster && (
      finalPreset?.shapeType === 'text_word' ||
      finalPreset?.shape === 'text_word'
    );
    let detachedTextPoints = null;
    if (isRequestedTextWord) {
      const textCfg = FIREWORK_CONFIG.COMET_DETACHED_TEXT || {};
      const textWord = finalPreset?.textWord || finalPreset?.word || textCfg.defaultWord || 'HELLO';
      const textScale = finalPreset?.textScale ?? textCfg.defaultScale ?? 0.38;
      const letterSpacing = finalPreset?.letterSpacing ?? textCfg.defaultLetterSpacing ?? 1.5;
      const rawPoints = layoutWord(textWord, {
        scale: textScale,
        letterSpacing
      });
      if (rawPoints.length > 0) {
        const maxBudget = Math.max(
          1,
          Math.round((textCfg.maxPoints ?? 240) * effectiveDensity * this.graphicsQualityMultiplier)
        );
        const scaledCount = effectiveDensity < 1.0
          ? Math.max(1, Math.round(rawPoints.length * effectiveDensity * this.graphicsQualityMultiplier))
          : rawPoints.length;
        const targetCount = Math.min(maxBudget, scaledCount);
        if (targetCount >= rawPoints.length) {
          detachedTextPoints = rawPoints;
        } else {
          detachedTextPoints = Array.from({ length: targetCount }, (_, idx) => {
            const srcIdx = Math.floor((idx * rawPoints.length) / targetCount);
            return rawPoints[srcIdx];
          });
        }
        clusterCount = detachedTextPoints.length;
      }
    }
    const isDetachedTextWord = Boolean(detachedTextPoints && detachedTextPoints.length > 0);
    const isNoTrailConeCluster = !isCascade && !isDetachedCluster && clusterCount > 1 && Boolean(
      finalPreset?.shellType === 'comet_cluster_notrail' ||
      finalPreset?.noTrail ||
      (Array.isArray(finalPreset?.effects) && finalPreset.effects.includes('no-trail'))
    );
    const noTrailConeVelocities = [];
    if (isNoTrailConeCluster) {
      const coneCfg = FIREWORK_CONFIG.COMET_CLUSTER_NOTRAIL || {};
      const halfAngleRad = ((coneCfg.coneHalfAngleDeg ?? 15) * Math.PI) / 180;
      const minHeightRatio = coneCfg.axialHeightMinRatio ?? 0.76;
      const maxHeightRatio = coneCfg.axialHeightMaxRatio ?? 1.06;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      const baseHeight = this.resolveBurstHeight(finalPreset, ratioY);
      const axialIndices = Array.from({ length: clusterCount }, (_, idx) => idx);
      for (let i = axialIndices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [axialIndices[i], axialIndices[j]] = [axialIndices[j], axialIndices[i]];
      }
      for (let i = 0; i < clusterCount; i++) {
        const axialT = (axialIndices[i] + 0.5) / clusterCount;
        const heightRatio = minHeightRatio + axialT * (maxHeightRatio - minHeightRatio);
        const starBaseVel = this.resolveLaunchVelocity(
          Math.max(this.launchZone.minBurstY, baseHeight * heightRatio),
          angleOffset || 0
        );
        const dir = starBaseVel.clone().normalize();
        const ref = Math.abs(dir.y) > 0.9
          ? new THREE.Vector3(1, 0, 0)
          : new THREE.Vector3(0, 1, 0);
        const right = new THREE.Vector3().crossVectors(dir, ref).normalize();
        const up = new THREE.Vector3().crossVectors(dir, right).normalize();

        const rNorm = Math.sqrt((i + 0.5) / clusterCount);
        const alpha = rNorm * halfAngleRad;
        const theta = i * goldenAngle + (Math.random() - 0.5) * 0.24;
        const radialSpeed = starBaseVel.length() * Math.tan(alpha) * Math.sqrt(effectiveShellSize);

        starBaseVel.addScaledVector(right, Math.cos(theta) * radialSpeed);
        starBaseVel.addScaledVector(up, Math.sin(theta) * radialSpeed);
        noTrailConeVelocities.push(starBaseVel);
      }
    }
    const detachedTargetHeight = isDetachedCluster ? this.resolveBurstHeight(finalPreset, ratioY) : null;
    const detachedBaseVelocity = isDetachedCluster
      ? this.resolveLaunchVelocity(detachedTargetHeight, angleOffset || 0)
      : null;
    const detachedDirections = [];
    let detachedRanks = null;
    if (isDetachedCluster) {
      if (isDetachedTextWord) {
        const textCfg = FIREWORK_CONFIG.COMET_DETACHED_TEXT || {};
        const grav = Math.max(0.1, 30 * (finalPreset?.gravityScale ?? 1.0));
        const timeToApex = Math.max(0.2, detachedBaseVelocity.y / grav);
        const spreadScale = (textCfg.worldSpreadScale ?? 2.4) * Math.sqrt(effectiveShellSize);
        const tiltDeg = finalPreset?.tiltAngle ?? textCfg.defaultTiltAngleDeg ?? 18;
        const tiltRad = tiltDeg * (Math.PI / 180);
        const cosT = Math.cos(tiltRad);
        const sinT = Math.sin(tiltRad);
        const yawRad = angleOffset || 0;
        const cosYaw = Math.cos(yawRad);
        const sinYaw = Math.sin(yawRad);

        for (let i = 0; i < detachedTextPoints.length; i++) {
          const pt = detachedTextPoints[i];
          const lx = pt.x * spreadScale;
          const ly = (pt.y * cosT - pt.z * sinT) * spreadScale;
          const lz = (pt.y * sinT + pt.z * cosT) * spreadScale;
          const wx = lx * cosYaw + lz * sinYaw;
          const wz = -lx * sinYaw + lz * cosYaw;
          const vel = detachedBaseVelocity.clone();
          vel.x += wx / timeToApex;
          vel.y += ly / timeToApex;
          vel.z += wz / timeToApex;
          detachedDirections.push(vel);
        }
        detachedRanks = new Array(detachedTextPoints.length).fill(0);
      } else {
        const direction = detachedBaseVelocity.clone().normalize();
        const reference = Math.abs(direction.y) > 0.9
          ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
        const right = new THREE.Vector3().crossVectors(direction, reference).normalize();
        const up = new THREE.Vector3().crossVectors(direction, right).normalize();
        // Independent strata fill the column length and its disk, without a
        // launch-order speed ramp or a visible ring of equal-radius stars.
        const shuffle = values => {
          for (let i = values.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [values[i], values[j]] = [values[j], values[i]];
          }
          return values;
        };
        const nominalSpeed = detachedBaseVelocity.length();
        const speeds = shuffle(Array.from({ length: clusterCount }, (_, i) => {
          const u = (i + Math.random()) / clusterCount;
          // Non-linear curve spanning from low base (~0.22) to high apex (~1.16)
          const shaped = 0.22 + 0.94 * (0.35 * u + 0.65 * Math.pow(u, 0.9));
          const jitter = (Math.random() - 0.5) * 0.04;
          return Math.max(0.20, shaped + jitter);
        }));
        const radii = shuffle(Array.from({ length: clusterCount }, (_, i) =>
          5 * Math.sqrt((i + Math.random()) / clusterCount)));
        const azimuths = shuffle(Array.from({ length: clusterCount }, (_, i) =>
          Math.PI * 2 * (i + Math.random()) / clusterCount));
        for (let i = 0; i < clusterCount; i++) {
          const angle = azimuths[i];
          // Scale maximum allowable radial offset to preserve tight column beam coherence
          const axialSpeed = speeds[i];
          const maxOffset = Math.min(5, Math.max(1.5, axialSpeed * nominalSpeed * Math.tan(0.14)));
          const radiusJitter = 0.85 + Math.random() * 0.30;
          const clampedRadius = Math.min(radii[i] * radiusJitter, maxOffset);
          const offset = right.clone().multiplyScalar(Math.cos(angle))
            .addScaledVector(up, Math.sin(angle)).multiplyScalar(clampedRadius);
          detachedDirections.push(detachedBaseVelocity.clone()
            .multiplyScalar(speeds[i]).add(offset));
        }
        const heightOrder = detachedDirections
          .map((velocity, index) => ({ vy: velocity.y, index }))
          .sort((a, b) => a.vy - b.vy);
        detachedRanks = new Array(clusterCount);
        for (let r = 0; r < heightOrder.length; r++) {
          detachedRanks[heightOrder[r].index] = clusterCount > 1 ? r / (clusterCount - 1) : 0;
        }
      }
    }

    const clusterShellId = Date.now() + Math.floor(Math.random() * 10000);
    const secondBurstMap = new Map();
    if (finalPreset?.secondBurst?.enabled || finalPreset?.secondBurstEnabled) {
      const sbConfig = resolveSecondBurstConfig(finalPreset);
      const childShells = sbConfig.childShells || [];
      const pool = Array.from({ length: clusterCount }, (_, idx) => idx);
      for (let k = pool.length - 1; k > 0; k--) {
        const randIdx = Math.floor(Math.random() * (k + 1));
        [pool[k], pool[randIdx]] = [pool[randIdx], pool[k]];
      }
      let cursor = 0;
      childShells.forEach((child) => {
        const childRatio = typeof child.ratio === 'number' ? child.ratio : 0.20;
        const targetCount = Math.min(
          pool.length - cursor,
          Math.max(1, Math.round(clusterCount * childRatio))
        );
        if (targetCount <= 0) return;
        const assigned = pool.slice(cursor, cursor + targetCount);
        cursor += targetCount;
        const baseTiming = typeof child.triggerTiming === 'number' ? child.triggerTiming : 0.55;
        assigned.forEach((pIdx) => {
          secondBurstMap.set(pIdx, {
            childShell: child,
            timingRatio: Math.max(0.15, Math.min(0.85, baseTiming + (Math.random() - 0.5) * 0.16))
          });
        });
      });
    }
    const noTrailFlags = isNoTrailConeCluster
      ? BurstParticleFactory.resolveActiveEffectFlags({
        preset: finalPreset,
        effects: finalPreset?.effects,
        dynamicsType: finalPreset?.dynamicsType
      })
      : null;
    const cascadeDuration = noTrailFlags?.hasCascadeWave
      ? (Number(finalPreset?.cascadeDuration) || (FIREWORK_CONFIG.CASCADE_WAVE?.defaultDuration ?? 0.45))
      : 0;
    const noTrailEffectType = noTrailFlags?.isGhostEffect
      ? 'ghost'
      : (noTrailFlags?.isCCEffect
        ? 'crysanthemum-cc'
        : (finalPreset?.dynamicsType || finalPreset?.effectType || 'crysanthemum-trail'));
    const noTrailEffectState = isNoTrailConeCluster
      ? BurstEffectProcessor.initialize(noTrailEffectType, clusterCount, finalPreset)
      : null;

    for (let i = 0; i < clusterCount; i++) {
      let targetHeight;
      let velocity;
      let cometColor;

      if (isCascade) {
        // Phân bổ các hạt lấp đầy thể tích hình nón/cột dọc từ thấp lên cao
        const linearProgress = clusterCount > 1 ? (i / (clusterCount - 1)) : 0.5;
        // Jitter nhẹ theo chiều cao để các hạt phân bố tự nhiên khắp cột
        const progress = Math.min(1.0, Math.max(0.0, linearProgress + (Math.random() - 0.5) * (0.8 / clusterCount)));

        // Dải độ cao trải dài từ 30% đến 130% độ cao danh định
        const heightMultiplier = 0.30 + progress * 1.00;
        targetHeight = this.resolveBurstHeight(preset, ratioY) * heightMultiplier;
        velocity = this.resolveLaunchVelocity(targetHeight, angleOffset || 0);

        // Độ mở rộng hình nón (Cone plume dispersion): đáy hẹp (1.2m), đỉnh mở rộng dần (8.0m)
        const coneRadius = 1.2 + progress * 6.8;
        const radialDist = coneRadius * Math.sqrt(Math.random());
        const theta = Math.random() * Math.PI * 2;

        velocity.x += Math.cos(theta) * radialDist;
        velocity.z += Math.sin(theta) * radialDist;

        // Đổi màu Gradient từ dưới lên trên (Bottom-to-Top Chromatic Gradient)
        if (finalPreset?.secondColor && color) {
          // Trường hợp 1: Có 2 màu chỉ định -> lerp từ color (đáy) tới secondColor (đỉnh)
          _tempPaletteColorA.set(color);
          _tempPaletteColorB.set(finalPreset.secondColor);
          cometColor = _tempPaletteColorA.clone().lerp(
            _tempPaletteColorB,
            progress
          );
        } else if (color) {
          // Trường hợp 2: Có 1 màu chỉ định -> shift Hue quang phổ và tăng độ sáng từ đáy lên đỉnh
          cometColor = clusterColor.clone().offsetHSL(
            (progress - 0.5) * 0.16,
            0.05,
            (progress - 0.4) * 0.40
          );
        } else {
          // Trường hợp 3: Mặc định / ngẫu nhiên -> Dùng dải màu đa tầng kinh điển (Rainbow, Sunset, Aurora)
          cometColor = interpolatePaletteColor(selectedCascadePalette, progress);
        }

        // Độ biến thiên vi mô tự nhiên cho từng hạt
        cometColor.offsetHSL(
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.03,
          (Math.random() - 0.5) * 0.05
        );
      } else {
        // Độ cao tính toán trực tiếp từ resolveBurstHeight theo ratioY, dao động nhẹ (+/- 3%)
        if (isDetachedCluster) {
          velocity = detachedDirections[i];
        } else if (isNoTrailConeCluster) {
          velocity = noTrailConeVelocities[i];
        } else {
          targetHeight = this.resolveBurstHeight(preset, ratioY) *
            (0.97 + Math.random() * 0.06);
          velocity = this.resolveLaunchVelocity(targetHeight, angleOffset || 0);
        }

        // Spread the cluster laterally only when shooting multiple comets
        if (clusterCount > 1 && !isDetachedCluster && !isNoTrailConeCluster) {
          const lateralSpread = 5 * Math.sqrt(effectiveShellSize);
          velocity.x += (Math.random() - 0.5) * lateralSpread;
          velocity.z += (Math.random() - 0.5) * lateralSpread;
          velocity.y *= (0.95 + Math.random() * 0.1);
        }

        // Slightly vary color only for multi-clusters
        cometColor = clusterCount > 1
          ? clusterColor.clone().offsetHSL(
            (Math.random() - 0.5) * 0.05,
            (Math.random() - 0.5) * 0.1,
            (Math.random() - 0.5) * 0.2
          )
          : clusterColor.clone();
      }

      const textCfg = FIREWORK_CONFIG.COMET_DETACHED_TEXT || {};
      const baseHeadScale = isDetachedTextWord
        ? (textCfg.headScale ?? 0.26)
        : (Number.isFinite(finalPreset?.detachedHeadScale) && finalPreset.detachedHeadScale > 0
          ? finalPreset.detachedHeadScale
          : 0.42);
      const starHeadScale = isDetachedCluster
        ? baseHeadScale * (isDetachedTextWord ? 1.0 : (0.80 + Math.random() * 0.40))
        : baseHeadScale;

      const cometPreset = {
        ...(hasStrobeTag ? { ...finalPreset, isStrobeStar: (i < strobeCount) } : finalPreset),
        ...(isDetachedCluster ? { detachedHeadScale: starHeadScale } : {}),
        ...(isDetachedTextWord ? { isDetachedTextWord: true } : {}),
        _secondBurstAssignment: secondBurstMap.get(i) || null,
        ...(isNoTrailConeCluster ? {
          _clusterShellId: clusterShellId,
          _clusterEffectState: noTrailEffectState,
          _clusterParticleIndex: i,
          _cascadePhaseDelay: noTrailFlags?.hasCascadeWave && clusterCount > 1
            ? (i / (clusterCount - 1)) * cascadeDuration
            : 0
        } : {})
      };

      const immediateCount = Math.ceil(clusterCount * 0.25);
      const isDelayedDetached = isDetachedCluster && !isDetachedTextWord && i >= immediateCount;
      const launchDelay = isDelayedDetached
        ? 0.12 * (i - immediateCount + Math.random()) / (clusterCount - immediateCount)
        : 0;
      const clusterLifetime = Number.isFinite(finalPreset?.detachedLifetime) && finalPreset.detachedLifetime > 0
        ? finalPreset.detachedLifetime : 2.5;
      const sweepDuration = Number.isFinite(finalPreset?.detachedSweepDuration) && finalPreset.detachedSweepDuration > 0
        ? finalPreset.detachedSweepDuration
        : 0.12;
      const baseLifetime = clusterLifetime - 0.04;
      const rankOffset = (isDetachedCluster && detachedRanks)
        ? detachedRanks[i] * sweepDuration
        : 0;
      const launch = {
        position: basePosition.clone(),
        velocity,
        color: cometColor,
        preset: cometPreset,
        spiral: resolvedSpiral,
        // Extinguish sequentially from bottom to top at rapid speed
        lifetime: isDetachedCluster
          ? Math.max(0.1, baseLifetime + rankOffset - launchDelay)
          : null
      };
      if (isDelayedDetached) {
        // Capture launch data now: later launches must not depend on caller mutations.
        const snapshot = (value) => {
          if (value === null || typeof value !== 'object') return value;
          if (typeof value.clone === 'function') return value.clone();
          if (Array.isArray(value)) return value.map(snapshot);
          return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, snapshot(item)]));
        };
        this.pendingDetachedLaunches.push({
          time: this.simulationTime + launchDelay,
          launch: snapshot(launch)
        });
      } else {
        this.spawnComet(launch);
      }
    }
    this.pendingDetachedLaunches.sort((a, b) => a.time - b.time);

    const baseTargetHeight = detachedTargetHeight ?? this.resolveBurstHeight(preset, ratioY);
    const baseVelocity = detachedBaseVelocity || this.resolveLaunchVelocity(baseTargetHeight, angleOffset || 0);
    const launchDir = baseVelocity.lengthSq() > 0.001
      ? baseVelocity.clone().normalize()
      : new THREE.Vector3(0, 1, 0);

    const activeLaunchPreset = finalPreset || preset;
    const isCustomSmokeColor = Boolean(
      activeLaunchPreset?.customSmokeColor && activeLaunchPreset?.smokeColor
    );
    const launchSmokeColorHex = isCustomSmokeColor
      ? new THREE.Color(activeLaunchPreset.smokeColor).getHex()
      : undefined;

    // Emit a launch event so AudioSystem and LaunchBarge can react
    this.emitFireworkEvent(
      'firework:launch',
      {
        shellId: Date.now(),
        shellType: 'comet_cluster',
        shapeType: 'comet',
        effectType: 'comet',
        colorHex: clusterColor.getHex(),
        hasCustomSmokeColor: isCustomSmokeColor,
        smokeColorHex: launchSmokeColorHex,
        sound: activeLaunchPreset?.sound || null,
        position: {
          x: basePosition.x,
          y: basePosition.y,
          z: basePosition.z
        },
        velocity: {
          x: baseVelocity.x,
          y: baseVelocity.y,
          z: baseVelocity.z
        },
        direction: {
          x: launchDir.x,
          y: launchDir.y,
          z: launchDir.z
        },
        intensity: 0.8
      }
    );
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

    const baseAngle = maxAngle - rx * (maxAngle - minAngle);
    this._lastLaunchAngle = baseAngle;

    const arcRadius = this.launchZone.arcRadius || 360;
    const thicknessOffset = (rz - 0.5) * this.launchZone.launchRadiusZ * 2;
    const finalRadius = arcRadius + thicknessOffset;

    const x = finalRadius * Math.cos(baseAngle);
    const z = -finalRadius * Math.sin(baseAngle);

    return this.launchZone.center.clone().add(new THREE.Vector3(x, 0, z));
  }

  resolveBurstHeight(preset = null, ratioY) {
    const randomMinY = this.launchZone.randomMinBurstY ?? 75;
    const maxCometY = THREE.MathUtils.lerp(
      randomMinY,
      this.launchZone.maxBurstY,
      0.65
    );
    const minCometY = this.launchZone.minBurstY;
    if (ratioY !== undefined) {
      return Math.max(
        minCometY,
        THREE.MathUtils.lerp(
          minCometY,
          maxCometY,
          ratioY
        )
      );
    }
    // Default low to mid height range for random comets
    return THREE.MathUtils.lerp(
      30,
      maxCometY,
      0.35 + Math.random() * 0.2
    );
  }

  resolveLaunchVelocity(burstHeight, angleOffset = 0) {
    // Tính toán vận tốc trục Y cần thiết để đạt đến targetHeight bằng công thức vật lý:
    // v_y = sqrt(2 * g * h) với g = 30, h = burstHeight - groundY
    const gravity = 30;
    const groundY = this.launchZone.center.y;
    const h = Math.max(burstHeight - groundY, 0);
    if (h < 0.05) {
      return new THREE.Vector3(0, 0, 0);
    }

    const requiredVy = Math.sqrt(2 * gravity * h);

    const baseAngle = this._lastLaunchAngle || (Math.PI / 2);

    const forwardSpeed = 15;

    // vy luôn đảm bảo đạt đủ độ cao
    const vy = requiredVy;
    // Vận tốc tạt ngang (tilt) để bay xéo, tính bằng tan(angle) với ngưỡng an toàn tối đa 85 độ
    const maxTiltRad = 85 * (Math.PI / 180);
    const safeAngle = THREE.MathUtils.clamp(
      angleOffset,
      -maxTiltRad,
      maxTiltRad
    );
    const tiltRight = requiredVy * Math.tan(safeAngle);

    const vx = forwardSpeed * Math.cos(baseAngle) + tiltRight * Math.sin(baseAngle);
    const vz = -forwardSpeed * Math.sin(baseAngle) + tiltRight * Math.cos(baseAngle);

    return new THREE.Vector3(vx, vy, vz);
  }

  clear() {
    this.pendingDetachedLaunches.length = 0;
    for (let i = 0; i < this.activeComets.length; i++) {
      const comet = this.activeComets[i];
      if (comet) {
        if (comet.mesh?.parent) {
          comet.mesh.parent.remove(comet.mesh);
        } else if (comet.mesh && this.scene && typeof this.scene.remove === 'function') {
          this.scene.remove(comet.mesh);
        }
        comet.dispose?.();
      }
    }
    this.activeComets.length = 0;
    if (this.instancedCometRenderer) {
      this.instancedCometRenderer.update([]);
    }
  }

  spawnCrossetteCross(position, color, velocity) {
    const dir = velocity.lengthSq() > 0.001
      ? velocity.clone().normalize()
      : new THREE.Vector3(0, 1, 0);
    const upVec = Math.abs(dir.y) > 0.85
      ? new THREE.Vector3(1, 0, 0)
      : new THREE.Vector3(0, 1, 0);
    const rightVec = new THREE.Vector3().crossVectors(dir, upVec).normalize();
    const crossUpVec = new THREE.Vector3().crossVectors(dir, rightVec).normalize();

    const branchDirs = [
      rightVec,
      rightVec.clone().negate(),
      crossUpVec,
      crossUpVec.clone().negate()
    ];

    for (let b = 0; b < 4; b++) {
      const branchVel = branchDirs[b].clone().multiplyScalar(15.0 + Math.random() * 3.5);
      branchVel.y += 1.5;

      const subComet = new CometEntity({
        position: position.clone(),
        velocity: branchVel,
        color: color.clone().offsetHSL(0, 0.05, 0.15),
        preset: {
          thickTrail: false,
          thinTrail: true,
          maxDecayTime: 0.55,
          noBurst: true,
          launchTrail: true
        }
      });
      subComet.mesh.traverse((child) => {
        child.layers.enable(LAYER_REFLECTION);
      });
      if (subComet.coreMesh?.isPoints) {
        this.scene.add(subComet.mesh);
      }
      this.activeComets.push(subComet);
    }

    this.trailSystem.spawnMicroCrackle(position.clone(), color);
  }

  spawnTadpoleArrowSparks(
    position,
    color,
    velocity,
    isStrobe = false,
    hasCrackle = false,
    options = {}
  ) {
    const dir = velocity && velocity.lengthSq() > 0.01
      ? velocity.clone().normalize()
      : new THREE.Vector3(0, 1, 0);

    const upVec = Math.abs(dir.y) > 0.88
      ? new THREE.Vector3(1, 0, 0)
      : new THREE.Vector3(0, 1, 0);
    const rightVec = new THREE.Vector3().crossVectors(dir, upVec).normalize();
    const forwardVec = new THREE.Vector3().crossVectors(rightVec, dir).normalize();

    const tadpoleCfg = FIREWORK_CONFIG.COMET_TADPOLE || {};
    const sizeScale = options?.tadpoleSizeScale ?? options?.sizeScale ?? 1.0;
    const densityScale = options?.tadpoleDensityScale ?? options?.densityScale ?? 1.0;
    const deflectionScale = options?.tadpoleDeflectionScale ?? options?.deflectionScale ?? 1.0;

    const standoffDist = tadpoleCfg.standoffDistance ?? 0.25;
    const spawnPos = position.clone().addScaledVector(
      dir,
      -standoffDist
    );
    const minSparks = tadpoleCfg.arrowSparksMin ?? 5;
    const maxSparks = tadpoleCfg.arrowSparksMax ?? 8;
    const baseCount = minSparks + Math.floor(Math.random() * (maxSparks - minSparks + 1));
    const count = Math.max(2, Math.round(baseCount * densityScale));

    const brightness = (tadpoleCfg.sparkBrightnessMultiplier ?? 4.2) * (0.82 + 0.28 * Math.random());
    const speedMin = (tadpoleCfg.arrowSpeedMin ?? 14.0) * sizeScale;
    const speedMax = (tadpoleCfg.arrowSpeedMax ?? 24.0) * sizeScale;
    const needleDrag = tadpoleCfg.needleDragScale ?? 0.65;
    const collarRMin = (tadpoleCfg.collarRadiusMin ?? 0.55) * sizeScale;
    const collarRMax = (tadpoleCfg.collarRadiusMax ?? 2.6) * sizeScale;
    const collarBackMin = (tadpoleCfg.collarBackMin ?? 0.45) * sizeScale;
    const collarBackMax = (tadpoleCfg.collarBackMax ?? 2.2) * sizeScale;
    const coneMinRad = tadpoleCfg.arrowConeMinRad ?? 0.14;
    const coneMaxRad = tadpoleCfg.arrowConeMaxRad ?? 0.38;
    const targetColor = options?.tadpoleColor
      ? new THREE.Color(options.tadpoleColor)
      : color;

    // Hot incandescent flash right at the core/origin of the feathered arrow collar
    if (this.trailSystem && typeof this.trailSystem.spawnTrailParticle === 'function') {
      const centerBrightness = (tadpoleCfg.centerCoreBrightness ?? 7.5) * Math.min(1.4, Math.max(0.7, sizeScale));
      const centerColor = targetColor.clone()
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
    }

    const basePhase = Math.random() * Math.PI * 2;
    for (let i = 0; i < count; i++) {
      const angle = basePhase + ((i + Math.random() * 0.75) / count) * Math.PI * 2;
      // Tapered radial collar: inner sparks sit closer to the head, outer sparks sit slightly further back
      const layerT = Math.random();
      const collarRadius = collarRMin + layerT * (collarRMax - collarRMin);
      const collarBack = collarBackMin + layerT * (collarBackMax - collarBackMin);

      const sparkSpawnPos = position.clone()
        .addScaledVector(dir, -collarBack)
        .addScaledVector(rightVec, Math.cos(angle) * collarRadius)
        .addScaledVector(forwardVec, Math.sin(angle) * collarRadius);

      // Swept-back feathered arrow angle (narrow cone along -dir with gentle outward flare)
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

      const speed = speedMin + Math.random() * (speedMax - speedMin);
      const sparkVel = ejectDir.multiplyScalar(speed);
      if (velocity) {
        sparkVel.addScaledVector(velocity, 0.15);
      }

      // Crisp luminous streak color without blowing out into a white clump
      const sparkColor = targetColor.clone().offsetHSL(
        (Math.random() - 0.5) * 0.04,
        0.10,
        0.26 + Math.random() * 0.14
      ).multiplyScalar(brightness);

      const sparkLife = (tadpoleCfg.arrowStarLife ?? 0.28)
        * Math.sqrt(sizeScale)
        * (0.80 + Math.random() * 0.40);

      if (this.trailSystem && typeof this.trailSystem.spawnTrailParticle === 'function') {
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
    }

    if (
      (hasCrackle || Math.random() < 0.30)
      && this.trailSystem
      && typeof this.trailSystem.spawnMicroCrackle === 'function'
    ) {
      const cracklePos = spawnPos.clone().add(
        new THREE.Vector3(
          (Math.random() - 0.5) * 2.5,
          -Math.random() * 3.0,
          (Math.random() - 0.5) * 2.5
        )
      );
      this.trailSystem.spawnMicroCrackle(cracklePos, color);
    }

    // Phản lực phụt khí ngẫu nhiên làm hạt bay lệch quỹ đạo (khi xù thì bay lệch lung tung)
    if (velocity && deflectionScale > 0.05) {
      const kickBase = tadpoleCfg.variance?.kickImpulseBase ?? 2.8;
      const kickAngle = Math.random() * Math.PI * 2;
      const kickMag = kickBase * deflectionScale * (0.7 + Math.random() * 0.6);
      const kickVec = new THREE.Vector3()
        .addScaledVector(rightVec, Math.cos(kickAngle) * kickMag)
        .addScaledVector(forwardVec, Math.sin(kickAngle) * kickMag);
      velocity.add(kickVec);
    }
  }

  spawnTadpoleFlurry(
    position,
    color,
    velocity,
    isStrobe = false,
    hasCrackle = false,
    options = {}
  ) {
    const dir = velocity && velocity.lengthSq() > 0.01
      ? velocity.clone().normalize()
      : new THREE.Vector3(0, 1, 0);

    const upVec = Math.abs(dir.y) > 0.88
      ? new THREE.Vector3(1, 0, 0)
      : new THREE.Vector3(0, 1, 0);
    const rightVec = new THREE.Vector3().crossVectors(dir, upVec).normalize();
    const forwardVec = new THREE.Vector3().crossVectors(rightVec, dir).normalize();

    const flurryCfg = FIREWORK_CONFIG.COMET_TADPOLE || {};
    const sizeScale = options?.tadpoleSizeScale ?? options?.sizeScale ?? 1.0;
    const densityScale = options?.tadpoleDensityScale ?? options?.densityScale ?? 1.0;
    const deflectionScale = options?.tadpoleDeflectionScale ?? options?.deflectionScale ?? 1.0;

    const standoffDist = flurryCfg.standoffDistance ?? 0.25;
    const spawnPos = position.clone().addScaledVector(
      dir,
      -standoffDist
    );
    const baseCount = flurryCfg.flurryCount || 36;
    const flurryCount = Math.max(12, Math.round(baseCount * densityScale));

    const speedMin = (flurryCfg.arrowSpeedMin ? flurryCfg.arrowSpeedMin * 1.15 : 32.0) * sizeScale;
    const speedMax = (flurryCfg.arrowSpeedMax ? flurryCfg.arrowSpeedMax * 1.15 : 54.0) * sizeScale;
    const starLife = (flurryCfg.flurryStarLife || 0.58) * Math.sqrt(sizeScale);
    const brightness = (flurryCfg.sparkBrightnessMultiplier ?? 4.2) * 1.15;
    const needleDrag = flurryCfg.needleDragScale ?? 0.38;
    const targetColor = options?.tadpoleFlurryColor
      ? new THREE.Color(options.tadpoleFlurryColor)
      : (options?.tadpoleColor ? new THREE.Color(options.tadpoleColor) : color);

    // Hot center flash at apex flurry
    if (this.trailSystem && typeof this.trailSystem.spawnTrailParticle === 'function') {
      const centerBrightness = (flurryCfg.centerCoreBrightness ?? 7.5) * 1.25 * sizeScale;
      const centerColor = targetColor.clone()
        .lerp(new THREE.Color(0xffffff), 0.30)
        .multiplyScalar(centerBrightness * 0.85);
      for (let c = 0; c < 2; c++) {
        this.trailSystem.spawnTrailParticle(
          spawnPos,
          centerColor,
          1.0,
          true,
          0.20 + Math.random() * 0.12,
          1.0,
          false,
          null,
          0.0,
          1.0,
          false,
          null,
          true
        );
      }
    }

    for (let i = 0; i < flurryCount; i++) {
      const angle = (i / flurryCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      // Bung tỏa hình cầu gai nhọn mở rộng góc quét
      const coneAngle = (0.95 + Math.random() * 0.55) * Math.min(1.15, Math.max(0.85, sizeScale));
      const radialX = Math.cos(angle) * Math.sin(coneAngle);
      const radialZ = Math.sin(angle) * Math.sin(coneAngle);
      const backScale = -Math.cos(coneAngle) * 0.40;

      const ejectDir = new THREE.Vector3()
        .addScaledVector(rightVec, radialX)
        .addScaledVector(forwardVec, radialZ)
        .addScaledVector(dir, backScale)
        .normalize();

      const speed = speedMin + Math.random() * (speedMax - speedMin);
      const subVel = ejectDir.multiplyScalar(speed);
      if (velocity) {
        subVel.addScaledVector(velocity, 0.25);
      }

      // Tăng sáng rực rỡ và phát quang (bloom) cho chùm xù bung tại đỉnh
      const subColor = targetColor.clone().offsetHSL(
        (Math.random() - 0.5) * 0.06,
        0.10,
        0.32 + Math.random() * 0.16
      ).multiplyScalar(brightness);

      const sparkLife = starLife * (0.85 + Math.random() * 0.35);

      if (this.trailSystem && typeof this.trailSystem.spawnTrailParticle === 'function') {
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
    }

    if (this.trailSystem && typeof this.trailSystem.spawnEffectSpark === 'function') {
      const extraSparks = Math.round(14 * densityScale);
      for (let s = 0; s < extraSparks; s++) {
        const sparkPos = spawnPos.clone().add(
          new THREE.Vector3(
            (Math.random() - 0.5) * 2.5 * sizeScale,
            -Math.random() * 3.0 * sizeScale,
            (Math.random() - 0.5) * 2.5 * sizeScale
          )
        );
        this.trailSystem.spawnEffectSpark(
          sparkPos,
          color,
          true,
          null,
          Math.random() * 1000,
          (0.40 + Math.random() * 0.25) * Math.sqrt(sizeScale),
          false
        );
      }
    }

    if (this.trailSystem && typeof this.trailSystem.spawnMicroCrackle === 'function') {
      for (let c = 0; c < 6; c++) {
        const cracklePos = position.clone().add(
          new THREE.Vector3(
            (Math.random() - 0.5) * 3.5,
            -Math.random() * 3.5,
            (Math.random() - 0.5) * 3.5
          )
        );
        this.trailSystem.spawnMicroCrackle(cracklePos, color);
      }
    }

    // Reactive kick at apex flurry (đẩy hạt bay lệch hướng dứt khoát tại đỉnh)
    if (velocity && deflectionScale > 0.05) {
      const kickBase = (flurryCfg.variance?.kickImpulseBase ?? 2.8) * 1.35;
      const kickAngle = Math.random() * Math.PI * 2;
      const kickMag = kickBase * deflectionScale * (0.6 + Math.random() * 0.8);
      const kickVec = new THREE.Vector3()
        .addScaledVector(rightVec, Math.cos(kickAngle) * kickMag)
        .addScaledVector(forwardVec, Math.sin(kickAngle) * kickMag);
      velocity.add(kickVec);
    }
  }

  spawnOrganicCometTrail(
    comet,
    position,
    color,
    lifeMultiplier,
    shimmer,
    baseCustomLife,
    baseOpacity,
    strobe = false,
    phase = null
  ) {
    const rawSpread = comet?.preset?.trailLifeSpread;
    const spreadScale = rawSpread !== undefined && Number.isFinite(Number(rawSpread))
      ? Math.max(0, Math.min(2.0, Number(rawSpread)))
      : 1.0;

    const cfg = FIREWORK_CONFIG.COMET_TRAIL_ORGANIC_FADE;
    const trailStyle = comet?.preset?.cometTrail;
    const widthScale = trailStyle === 'thin'
      ? (cfg?.thinSpreadScale ?? 0.25)
      : (trailStyle === 'thick' ? (cfg?.thickSpreadScale ?? 1.45) : 1.0);

    const organicLife = computeOrganicTrailLife(baseCustomLife, spreadScale);
    let organicOpacity = computeOrganicTrailOpacity(baseOpacity, spreadScale);
    if (
      cfg
      && cfg.enabled !== false
      && spreadScale > 0
      && baseCustomLife > 0
      && organicLife >= baseCustomLife * (cfg.lingerMin ?? 1.55)
    ) {
      organicOpacity = Math.max(
        0.02,
        organicOpacity * (cfg.lingerOpacityScale ?? 0.68)
      );
    }

    _tempOrganicPos.copy(position);
    const spreadRadius = (cfg && cfg.enabled !== false && spreadScale > 0)
      ? (cfg.spawnSpreadRadius ?? 0.85) * widthScale * Math.min(1.5, spreadScale)
      : 0;
    if (spreadRadius > 0.005) {
      // Core-concentrated radial offset (lõi đặc - viền tơi)
      const r = spreadRadius * Math.pow(Math.random(), 1.4);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const sinPhi = Math.sin(phi);
      _tempOrganicPos.x += r * sinPhi * Math.cos(theta);
      _tempOrganicPos.y += r * Math.cos(phi) * 0.7;
      _tempOrganicPos.z += r * sinPhi * Math.sin(theta);
    }

    const driftSpeed = (cfg && cfg.enabled !== false && spreadScale > 0)
      ? (cfg.microDriftSpeed ?? 1.35) * widthScale * Math.min(1.5, spreadScale)
      : 0;
    let driftVel = null;
    if (driftSpeed > 0.01) {
      _tempTrailDriftVel.set(
        (Math.random() - 0.5) * 2.0 * driftSpeed,
        (Math.random() - 0.5) * driftSpeed,
        (Math.random() - 0.5) * 2.0 * driftSpeed
      );
      driftVel = _tempTrailDriftVel;
    }

    this.trailSystem.spawnTrailParticle(
      _tempOrganicPos,
      color,
      lifeMultiplier,
      shimmer,
      organicLife,
      organicOpacity,
      strobe,
      driftVel,
      1.0,
      1.0,
      false,
      phase
    );
  }

  resolveCometTrailMode(comet) {
    const preset = comet?.preset;
    const explicit = preset?.cometTrail;
    if (typeof explicit === 'string' && explicit.length > 0) {
      if (explicit === 'none') return 'none';
      if (explicit === 'smoke' || explicit === 'smoke_trail') return 'smoke';
      if (explicit === 'detached' || explicit === 'detached-trail') return 'detached';
      if (explicit === 'thick') return 'thick';
      if (explicit === 'thin') return 'thin';
      if (explicit === 'normal') return 'normal';
      if (explicit === 'wiggle') return 'wiggle';
      if (explicit === 'ascent-bursts') return 'ascent-bursts';
    }

    if (
      (Boolean(preset?.flightSmoke) && preset?.launchTrail === false)
      || (Boolean(preset?.launchSmoke) && preset?.launchTrail === false)
    ) {
      return 'smoke';
    }
    if (preset?.launchTrail === false) {
      return 'none';
    }
    if (Boolean(preset?.wiggleTrail)) {
      return 'wiggle';
    }
    if (Boolean(preset?.detachedTrail) || preset?.shellType === 'comet_cluster_detached') {
      return 'detached';
    }
    if (Boolean(preset?.ascentBursts)) {
      return 'ascent-bursts';
    }
    if (Boolean(preset?.thickTrail)) {
      return 'thick';
    }
    if (Boolean(preset?.thinTrail)) {
      return 'thin';
    }
    return 'default';
  }

  update(frameDeltaTime) {
    const frameEnd = this.simulationTime + frameDeltaTime;
    while (this.pendingDetachedLaunches.length && this.pendingDetachedLaunches[0].time <= frameEnd + 1e-10) {
      const pending = this.pendingDetachedLaunches.shift();
      const comet = this.spawnComet(pending.launch);
      comet._launchFrameDeltaTime = Math.max(0, frameEnd - pending.time);
    }
    this.simulationTime = frameEnd;
    let activeCount = 0;

    for (let i = 0; i < this.activeComets.length; i++) {
      const comet = this.activeComets[i];
      const isNewLaunch = comet._launchFrameDeltaTime !== undefined;
      const deltaTime = comet._launchFrameDeltaTime ?? frameDeltaTime;
      delete comet._launchFrameDeltaTime;
      if (isNewLaunch && deltaTime === 0) {
        this.activeComets[activeCount++] = comet;
        continue;
      }
      if (this.smokeSystem && !comet.smokeSystem) {
        comet.setSmokeSystem(this.smokeSystem);
      }
      let isDead = comet.update(deltaTime);

      const H_max = comet.initialVy ? (comet.initialVy * comet.initialVy) / 60 : 0;
      const currentHeight = comet.mesh.position.y - (comet.launchY ?? 0);
      const heightRatio = H_max > 0 ? (currentHeight / H_max) : 0;

      const isStrobeActive = comet.hasStrobe &&
        comet.isStrobeStar &&
        comet.state === CometEntity.STATE.LAUNCHING &&
        heightRatio >= (comet.strobe?.activationThreshold ?? 0.5);

      const isDimmedOut = comet.hasStrobe &&
        !comet.isStrobeStar &&
        comet.state === CometEntity.STATE.LAUNCHING &&
        comet.age >= (comet.dimStartTime ?? 999);

      const trailMode = this.resolveCometTrailMode(comet);
      const isGhostDark = Boolean(comet.isGhostDarkPhase);
      const isGhostHidden = Boolean(comet.isGhostInvisible);
      const isSmokeLaunch = trailMode === 'smoke';
      let isNoTrailWindow = false;
      if (comet.noTrailTiming) {
        const start = comet.noTrailTiming.start ?? 0;
        const end = comet.noTrailTiming.end ?? (comet.totalLifetime ?? 9999);
        isNoTrailWindow = comet.age >= start && comet.age <= end;
      }
      const isTrailDisabled = (comet.noTrailTiming ? isNoTrailWindow : Boolean(comet.hasNoTrail))
        || trailMode === 'none'
        || isSmokeLaunch;

      // Ascent sub-bursts along comet climb trajectory when cometTrail === 'ascent-bursts'
      const hasAscentBursts = (trailMode === 'ascent-bursts' || Boolean(comet.preset?.ascentBursts))
        && comet.state === CometEntity.STATE.LAUNCHING
        && !comet.preset?.isClusterMember;
      if (hasAscentBursts && this.fireworkSystem && typeof this.fireworkSystem.triggerAscentSubBurst === 'function') {
        if (!comet._ascentBurstMilestones) {
          const count = Math.max(2, Math.min(6, comet.preset?.ascentBurstCount || 4));
          comet._ascentBurstMilestones = [];
          const step = 0.63 / Math.max(1, count - 1);
          for (let b = 0; b < count; b++) {
            comet._ascentBurstMilestones.push(0.22 + b * step);
          }
          comet._nextAscentBurstIndex = 0;
        }
        if (comet._nextAscentBurstIndex < comet._ascentBurstMilestones.length) {
          const timeToApex = Math.max(0.1, comet.timeToApex || (comet.initialVy / 30) || 1.5);
          const climbProgress = Math.min(1.0, Math.max(0, comet.age / timeToApex));
          if (climbProgress >= comet._ascentBurstMilestones[comet._nextAscentBurstIndex]) {
            this.fireworkSystem.triggerAscentSubBurst(comet, comet._nextAscentBurstIndex);
            comet._nextAscentBurstIndex += 1;
          }
        }
      }

      // Crossette apex cross splitting
      if (
        comet.hasCrossette &&
        !comet.hasSplitCrossette &&
        (comet.state === CometEntity.STATE.DECAYING || comet.velocity.y <= 0)
      ) {
        comet.hasSplitCrossette = true;
        this.spawnCrossetteCross(
          comet.mesh.position,
          comet.color,
          comet.velocity
        );
      }

      // Bắt đầu xù hạt chúc xuống dưới tạo hình mũi tên từ tầm thấp (progress >= 0.28)
      const flurryStartProgress = FIREWORK_CONFIG.COMET_TADPOLE?.arrowFlurryStartProgress ?? 0.28;
      if (
        comet.isTadpole &&
        comet.state === CometEntity.STATE.LAUNCHING &&
        comet.tadpoleProgress !== undefined &&
        comet.tadpoleProgress >= flurryStartProgress
      ) {
        comet.tadpoleArrowTimer = (comet.tadpoleArrowTimer || 0) + deltaTime;
        const arrowInterval = FIREWORK_CONFIG.COMET_TADPOLE?.arrowInterval ?? 0.065;
        if (comet.tadpoleArrowTimer >= arrowInterval) {
          comet.tadpoleArrowTimer = 0;
          this.spawnTadpoleArrowSparks(
            comet.mesh.position,
            comet.color,
            comet.velocity,
            Boolean(comet.hasStrobe),
            Boolean(comet.hasCrackle),
            comet
          );
        }
      }

      // Tadpole flurry burst near apex ("khi gần tới điểm cao nhất thì sẽ xù tỏa nhiều hạt ra xung quanh")
      const isApex = comet.state === CometEntity.STATE.DECAYING ||
        (comet.tadpoleProgress !== undefined && comet.tadpoleProgress >= 0.88) ||
        (comet.initialVy > 15.0 && comet.velocity.y <= 6.0);
      if (
        comet.isTadpole &&
        !comet.hasFlurried &&
        isApex
      ) {
        comet.hasFlurried = true;
        this.spawnTadpoleFlurry(
          comet.mesh.position,
          comet.color,
          comet.velocity,
          Boolean(comet.hasStrobe),
          Boolean(comet.hasCrackle),
          comet
        );
      }

      // Second burst trigger on CometEntity stars
      if (
        comet.isSecondBurst &&
        !comet.secondBurstDone &&
        comet.secondBurstConfig &&
        comet.age >= (comet.secondBurstTime ?? comet.totalLifetime * 0.55) &&
        this.fireworkSystem &&
        typeof this.fireworkSystem.spawnSecondBurst === 'function'
      ) {
        comet.secondBurstDone = true;
        this.fireworkSystem.spawnSecondBurst(
          {
            position: comet.mesh.position.clone(),
            velocity: comet.velocity.clone(),
            color: comet.color.clone(),
            baseColor: comet.color.clone(),
            maxLife: comet.totalLifetime,
            shellId: comet.preset?._clusterShellId ?? Math.floor(Math.random() * 100000000),
            secondBurstConfig: comet.secondBurstConfig,
            preset: comet.preset
          },
          this.fireworkSystem.burstParticles
        );
      }

      // Crackle at apex
      if (
        comet.hasCrackle &&
        !comet.hasCrackled &&
        (comet.state === CometEntity.STATE.DECAYING || comet.velocity.y <= 0)
      ) {
        comet.hasCrackled = true;
        if (this.trailSystem && typeof this.trailSystem.spawnMicroCrackle === 'function') {
          for (let c = 0; c < 6; c++) {
            _tempJitter.set(
              (Math.random() - 0.5) * 4.5,
              (Math.random() - 0.5) * 4.5,
              (Math.random() - 0.5) * 4.5
            );
            _tempCracklePos.copy(comet.mesh.position).add(_tempJitter);
            this.trailSystem.spawnMicroCrackle(
              _tempCracklePos,
              comet.color
            );
          }
        }
      }

      const isCluster = Boolean(
        (comet.preset?.clusterCount && comet.preset.clusterCount > 1) ||
        comet.preset?.shellType?.startsWith('comet_cluster') ||
        comet.preset?.type === 'comet_cluster'
      );

      // Thicker trails for comets during launch (before reaching strobe threshold or if not dimmed/ghost-dark/ghost-hidden)
      if (comet.state === CometEntity.STATE.LAUNCHING) {
        if (isSmokeLaunch && !isGhostDark && !isGhostHidden) {
          const prevPos = comet.prevPosition || comet.mesh.position;
          const currPos = comet.mesh.position;
          _tempMoveVec.subVectors(
            currPos,
            prevPos
          );
          const moveDist = _tempMoveVec.length();

          if (moveDist > 0.001) {
            _tempMoveDir.copy(_tempMoveVec).normalize();
          } else if (comet.velocity && comet.velocity.lengthSq() > 0.01) {
            _tempMoveDir.copy(comet.velocity).normalize();
          } else {
            _tempMoveDir.set(0, 1, 0);
          }

          const smokeCfg = FIREWORK_CONFIG.SMOKE;
          const stepDist = smokeCfg?.flightSmokeStepDist || 1.2;
          const maxSubPoints = isCluster ? 3 : 8;
          const subPoints = Math.max(
            1,
            Math.min(
              maxSubPoints,
              Math.ceil(moveDist / stepDist)
            )
          );

          _tempSmokeColor.copy(_tempDefaultSmokeColor);
          if (comet.preset?.customSmokeColor && comet.preset?.smokeColor) {
            _tempSmokeColor.set(comet.preset.smokeColor);
          }

          for (let p = 1; p <= subPoints; p++) {
            const frac = p / subPoints;
            _tempSamplePos.lerpVectors(
              prevPos,
              currPos,
              frac
            );

            const taperJitter = (0.2 + 0.35 * (1.0 - frac)) * ((smokeCfg?.flightSmokeScale || 4.8) * 0.12);
            _tempSamplePos.x += (Math.random() - 0.5) * taperJitter;
            _tempSamplePos.y += (Math.random() - 0.5) * taperJitter;
            _tempSamplePos.z += (Math.random() - 0.5) * taperJitter;

            _tempJitter.set(
              (Math.random() - 0.5) * 0.8,
              0.3 + Math.random() * 0.8,
              (Math.random() - 0.5) * 0.8
            );
            _tempExhaustVel.copy(_tempMoveDir).multiplyScalar(
              (-1.6 - Math.random() * 1.2) * (0.8 + 0.4 * (1.0 - frac))
            ).add(_tempJitter);

            const smokeLife = (
              (smokeCfg?.flightSmokeLifeMin || 3.5) +
              Math.random() * ((smokeCfg?.flightSmokeLifeMax || 6.5) - (smokeCfg?.flightSmokeLifeMin || 3.5))
            );

            const smokeScale = (smokeCfg?.flightSmokeScale || 4.8) *
              (0.72 + 0.38 * (1.0 - frac)) +
              Math.random() * 1.2;

            const smokeOptions = {
              life: smokeLife,
              scale: smokeScale,
              growth: smokeCfg?.flightSmokeGrowth || 3.2,
              drag: smokeCfg?.flightSmokeDrag || 1.8,
              buoyancy: smokeCfg?.flightSmokeBuoyancy || 0.38,
              opacity: (smokeCfg?.flightSmokeOpacity || 0.28) *
                (1.15 - 0.25 * (1.0 - frac)),
              color: _tempSmokeColor
            };

            if (this.smokeSystem) {
              this.smokeSystem.addSmokePoint(
                _tempSamplePos,
                _tempExhaustVel,
                smokeOptions
              );
            } else {
              globalEventBus.emit(
                'smoke:spawn',
                {
                  position: _tempSamplePos.clone(),
                  velocity: _tempExhaustVel.clone(),
                  options: smokeOptions
                }
              );
            }
          }
        } else if (!isTrailDisabled && !isGhostDark && !isGhostHidden) {
          const isCoreVisible = comet.coreMesh ? (comet.coreMesh.visible || comet.preset?.sparkleAtEnd) : true;
          const currentOpacity = comet.coreMesh?.material?.opacity ?? 1.0;
          const lifeMul = comet.starLifeMultiplier ?? 1.0;
          const shellSizeScale = comet.shellSize ?? 1.0;
          const densityScale = Math.max(0.05, comet.particleCountMultiplier ?? 1.0);
          // Decouple trail lifetime from strict linear apex convergence so particles dissolve
          // progressively along the climb instead of vanishing simultaneously near apex
          const apexWindow = comet.velocity.y > 0 ? (comet.velocity.y / 30) * 0.85 : 0.12;
          const baseCustomLife = Math.min(1.25, Math.max(0.28, apexWindow));
          const customLife = baseCustomLife * lifeMul;

          if (isStrobeActive) {
            // Hạt Strobe Star: Thả dòng hạt con lấp lánh (Glitter / Strobe Stream) độc lập lệch pha
            if (comet.shouldSpawnTrail(0.49)) {
              this.spawnOrganicCometTrail(
                comet,
                comet.mesh.position,
                comet.color,
                0.8,
                true,
                customLife * 0.6,
                0.85,
                true, // strobe
                Math.random() * 1000
              );
            }
            if (Math.random() < 0.25 && !comet.preset?.sparkleAtEnd) {
              this.trailSystem.spawnEffectSpark(
                comet.mesh.position,
                comet.isGlitterStrobe ? GLITTER_STROBE_COLOR : comet.color,
                true,
                null,
                Math.random() * 1000,
                customLife * 0.5,
                false
              );
            }
          } else if (!isDimmedOut) {
            // Giai đoạn phóng chuẩn (trước khi đạt ngưỡng phân tách)
            if (isCoreVisible) {
              const isLaunchTrailComet = Boolean(
                comet.isLaunchTrailComet
                || comet.preset?.launchTrailComet
                || comet.preset?.shellType === 'comet_launch_trail'
              );
              const isSpiralComet = Boolean(
                comet.isSpiralComet
                || comet.preset?.spiralComet
                || comet.preset?.shellType === 'comet_spiral'
              );
              const isExplicitDetached = trailMode === 'detached';
              const isExplicitThick = trailMode === 'thick';
              const isExplicitThin = trailMode === 'thin';
              const isExplicitNormal = trailMode === 'normal';
              const isWiggleMode = trailMode === 'wiggle';

              if (isSpiralComet && !isExplicitDetached) {
                const spiralCfg = FIREWORK_CONFIG.COMET_SPIRAL || {};
                const prevPos = comet.prevPosition || comet.mesh.position;
                const currPos = comet.mesh.position;
                const moveDist = prevPos.distanceTo(currPos);
                const maxSpacing = spiralCfg.maxStepSpacing ?? 0.25;
                const maxAngleStep = spiralCfg.maxAngleStep ?? 0.25;
                const dtAge = Math.max(0, (comet.age ?? 0) - (comet.prevAge ?? comet.age ?? 0));
                const angleSteps = Math.ceil((dtAge * (comet.spiralCometAngularSpeed ?? 95.0)) / Math.max(0.08, maxAngleStep));
                const distSteps = Math.ceil(moveDist / Math.max(0.15, maxSpacing));
                const maxSubSteps = spiralCfg.maxSubSteps ?? 40;
                const subSteps = Math.max(
                  2,
                  Math.min(maxSubSteps, Math.max(distSteps, angleSteps))
                );
                const baseExpandSpeed = comet.spiralCometExpandSpeed ?? spiralCfg.tailExpandSpeed ?? 12.0;
                const jitterSpread = spiralCfg.tailJitterSpeed ?? 0.20;
                const baseTrailLife = (comet.spiralCometTailLife ?? spiralCfg.tailLife ?? 1.0) * lifeMul;
                const headFadeScale = comet.isFading
                  ? Math.max(0, Math.min(1, currentOpacity / Math.max(0.01, comet.initialCoreOpacity || 1.0)))
                  : 1.0;
                const baseTrailOpacity = (spiralCfg.tailOpacity ?? 0.90) * Math.max(0.15, headFadeScale);
                const trailLifeScale = (spiralCfg.tailLifeScale ?? 0.80) * shellSizeScale;
                const trailGravityScale = spiralCfg.tailGravityScale ?? 0.12;
                const trailDragScale = spiralCfg.tailDragScale ?? 0.28;
                const hasCurveInterp = typeof comet.computeSpiralCometOffset === 'function'
                  && comet.prevBallisticPosition
                  && comet.prevAge !== undefined;

                for (let s = 1; s <= subSteps; s += 1) {
                  const frac = s / subSteps;
                  if (hasCurveInterp) {
                    const stepAge = comet.prevAge + dtAge * frac;
                    _tempSpawnPos.lerpVectors(comet.prevBallisticPosition, comet.ballisticPosition, frac);
                    comet.computeSpiralCometOffset(stepAge, _tempSpiralAxis);
                    _tempSpawnPos.addScaledVector(_tempSpiralAxis, comet.spiralCometRadius);
                  } else {
                    _tempSpawnPos.lerpVectors(prevPos, currPos, frac);
                    _tempSpiralAxis.subVectors(_tempSpawnPos, comet.ballisticPosition);
                    if (_tempSpiralAxis.lengthSq() > 0.0001) {
                      _tempSpiralAxis.normalize();
                    } else if (comet.spiralCometOutwardDir) {
                      _tempSpiralAxis.copy(comet.spiralCometOutwardDir);
                    } else {
                      _tempSpiralAxis.set(1, 0, 0);
                    }
                  }

                  const expandSpeed = baseExpandSpeed * (0.65 + Math.random() * 0.70);
                  _tempSpiralExpandVel.copy(_tempSpiralAxis).multiplyScalar(expandSpeed);
                  _tempSpiralExpandVel.x += (Math.random() - 0.5) * jitterSpread;
                  _tempSpiralExpandVel.y += (Math.random() - 0.5) * jitterSpread * 0.5;
                  _tempSpiralExpandVel.z += (Math.random() - 0.5) * jitterSpread;

                  const trailLife = computeOrganicTrailLife(baseTrailLife, 1.0);
                  const trailOpacity = computeOrganicTrailOpacity(baseTrailOpacity, 1.0);

                  this.trailSystem.spawnTrailParticle(
                    _tempSpawnPos,
                    comet.color,
                    trailLifeScale,
                    false,
                    trailLife,
                    trailOpacity,
                    false,
                    _tempSpiralExpandVel,
                    trailGravityScale,
                    trailDragScale,
                    false,
                    null
                  );

                  if (Math.random() < (spiralCfg.sparkChance ?? 0.16)) {
                    _tempParticleColor.copy(comet.color).offsetHSL(0, 0, 0.2);
                    this.trailSystem.spawnEffectSpark(
                      _tempSpawnPos,
                      _tempParticleColor,
                      false,
                      _tempSpiralExpandVel,
                      0,
                      0.45 + Math.random() * 0.35
                    );
                  }
                }
              } else if (isWiggleMode) {
                const wiggleCfg = FIREWORK_CONFIG.WIGGLE_TRAIL || {};
                const prevPos = comet.prevPosition || comet.mesh.position;
                const currPos = comet.mesh.position;
                const moveDist = prevPos.distanceTo(currPos);
                const maxSpacing = wiggleCfg.maxStepSpacing ?? 0.65;
                const subSteps = Math.max(
                  1,
                  Math.min(10, Math.ceil(moveDist / Math.max(0.2, maxSpacing)))
                );
                const wiggleLifeMul = (wiggleCfg.trailLifeScale ?? 0.32) * shellSizeScale;
                const wiggleCustomLife = Math.min(
                  customLife,
                  wiggleCfg.trailCustomLife ?? 0.26
                );
                const wiggleOpacity = Math.min(
                  1.0,
                  (wiggleCfg.trailOpacity ?? 0.65) * Math.max(0.2, currentOpacity)
                );

                for (let s = 1; s <= subSteps; s += 1) {
                  const frac = s / subSteps;
                  _tempSpawnPos.lerpVectors(prevPos, currPos, frac);
                  this.spawnOrganicCometTrail(
                    comet,
                    _tempSpawnPos,
                    comet.color,
                    wiggleLifeMul,
                    false,
                    wiggleCustomLife,
                    wiggleOpacity,
                    false
                  );
                }
              } else if (isLaunchTrailComet && !isExplicitDetached) {
                const ascentCfg = FIREWORK_CONFIG.ASCENT || {};
                const launchCfg = FIREWORK_CONFIG.COMET_LAUNCH_TRAIL || {};
                const timeToApex = Math.max(0.1, comet.timeToApex || (comet.initialVy / 30) || 1.5);
                const progress = Math.min(1.0, Math.max(0, comet.age / timeToApex));
                const ovalFactor = Math.sin(Math.PI * progress);
                const trailIntensity = Math.max(0.15, Math.min(1.0, currentOpacity));

                const modeLifeMul = isExplicitThick ? 1.40 : (isExplicitThin ? 0.62 : 1.0);
                const modeDispMul = isExplicitThick ? 1.45 : (isExplicitThin ? 0.45 : 1.0);
                const modeStepsMul = isExplicitThick ? 1.40 : (isExplicitThin ? 0.55 : 1.0);
                const modeOpacityMul = isExplicitThick ? 1.0 : (isExplicitThin ? 0.55 : 1.0);

                const baseLifeMul = ascentCfg.trailLifeMultiplier ?? 0.55;
                const lifeMultiplier = baseLifeMul * (0.6 + 0.4 * trailIntensity) * shellSizeScale * modeLifeMul;
                const opacity = Math.min(
                  1.0,
                  (ascentCfg.trailOpacity ?? 1.0) * trailIntensity * modeOpacityMul
                );

                const baseDispersion = ascentCfg.trailDispersion ?? 0.22;
                const midDispBoost = ascentCfg.midDispersionBoost ?? 2.2;
                const dispersion = baseDispersion * (
                  0.5 + midDispBoost * Math.pow(ovalFactor, 0.9)
                ) * modeDispMul;

                const prevPos = comet.prevPosition || comet.mesh.position;
                const currPos = comet.mesh.position;
                const moveDist = prevPos.distanceTo(currPos);
                const maxStepSpacing = launchCfg.maxStepSpacing ?? 0.55;
                const distSteps = Math.ceil(moveDist / Math.max(0.15, maxStepSpacing));
                const baseSubSteps = ascentCfg.subSteps ?? 2;
                const midBonus = ascentCfg.midSubStepsBonus ?? 2;
                const ascentSteps = baseSubSteps + Math.round(
                  midBonus * Math.pow(ovalFactor, 0.85)
                );
                const subSteps = Math.max(
                  1,
                  Math.min(
                    16,
                    Math.round(
                      Math.max(distSteps, ascentSteps)
                      * Math.min(2.0, Math.max(0.5, densityScale))
                      * modeStepsMul
                    )
                  )
                );
                const extraChance = (ascentCfg.midExtraParticleChance ?? 0.75) * Math.pow(ovalFactor, 0.85) * modeStepsMul;
                const launchCustomLife = Math.max(0.35, customLife * 0.75 * modeLifeMul);

                for (let s = 1; s <= subSteps; s += 1) {
                  const frac = s / subSteps;
                  _tempSpawnPos.lerpVectors(prevPos, currPos, frac);
                  if (dispersion > 0.02) {
                    _tempSpawnPos.x += (Math.random() - 0.5) * dispersion;
                    _tempSpawnPos.z += (Math.random() - 0.5) * dispersion;
                  }

                  this.spawnOrganicCometTrail(
                    comet,
                    _tempSpawnPos,
                    comet.color,
                    lifeMultiplier,
                    false,
                    launchCustomLife,
                    opacity,
                    false
                  );

                  if (extraChance > 0.2 && Math.random() < extraChance) {
                    const angle = Math.random() * Math.PI * 2;
                    const lateralR = (0.25 + 0.75 * Math.random()) * dispersion;
                    _tempSamplePos.copy(_tempSpawnPos);
                    _tempSamplePos.x += Math.cos(angle) * lateralR;
                    _tempSamplePos.z += Math.sin(angle) * lateralR;
                    this.spawnOrganicCometTrail(
                      comet,
                      _tempSamplePos,
                      comet.color,
                      lifeMultiplier * 0.9,
                      false,
                      launchCustomLife,
                      opacity * 0.95,
                      false
                    );
                  }

                  if (trailIntensity >= 0.85 && Math.random() < (launchCfg.sparkChance ?? 0.22) * (0.65 + 0.35 * ovalFactor)) {
                    _tempParticleColor.copy(comet.color).offsetHSL(0, 0, 0.2);
                    this.trailSystem.spawnEffectSpark(
                      _tempSpawnPos,
                      _tempParticleColor,
                      false,
                      null,
                      0,
                      0.6 + Math.random() * 0.5
                    );
                  }
                }
              } else {
              const isDetached = isExplicitDetached;
              const isCascade = Boolean(comet.preset?.isCascade)
                || comet.preset?.shellType === 'comet_cluster_cascade';
              const hasExplicitStyleOverride = isExplicitThick || isExplicitThin || isExplicitNormal || isExplicitDetached;

              const clusterLoadFactor = this.activeComets.length > 50
                ? Math.min(2.5, 1.0 + (this.activeComets.length - 50) * 0.01)
                : 1.0;

              let baseMinDistSq = 0.64;
              if (isExplicitThick) {
                baseMinDistSq = 0.34;
              } else if (isExplicitThin) {
                baseMinDistSq = 1.15;
              } else if (isDetached) {
                baseMinDistSq = 1.0;
              } else if (isExplicitNormal) {
                baseMinDistSq = 0.64;
              } else if (comet.isTadpole) {
                baseMinDistSq = 1.44;
              } else if (isCascade) {
                baseMinDistSq = 0.90;
              }

              const minDistSq = (baseMinDistSq / densityScale) * clusterLoadFactor;

              if (comet.shouldSpawnTrail(minDistSq)) {
                let spawnPos = comet.mesh.position;
                if (isDetached) {
                  const vel = comet.velocity;
                  const velSpeed = vel ? vel.length() : 0;
                  if (velSpeed > 0.1) {
                    _tempVelDir.copy(vel).normalize();
                  } else {
                    _tempVelDir.set(0, 1, 0);
                  }
                  const gapDistance = Math.max(16.0, Math.min(28.0, velSpeed * 0.22));
                  _tempSpawnPos.copy(comet.mesh.position).addScaledVector(
                    _tempVelDir,
                    -gapDistance
                  );
                  spawnPos = _tempSpawnPos;
                }

                if (isDetached) {
                  _tempParticleColor.copy(comet.color).offsetHSL(0, -0.15, -0.12);
                  this.spawnOrganicCometTrail(
                    comet,
                    spawnPos,
                    _tempParticleColor,
                    0.5 * shellSizeScale,
                    false,
                    customLife * 0.5,
                    0.38,
                    false
                  );
                } else if (isExplicitThick) {
                  this.spawnOrganicCometTrail(
                    comet,
                    comet.mesh.position,
                    comet.color,
                    1.55 * shellSizeScale,
                    false,
                    customLife * 1.1,
                    0.92,
                    false
                  );
                } else if (isExplicitThin) {
                  this.spawnOrganicCometTrail(
                    comet,
                    comet.mesh.position,
                    comet.color,
                    0.65 * shellSizeScale,
                    false,
                    customLife * 0.65,
                    0.22,
                    false
                  );
                } else if (comet.isTadpole && !hasExplicitStyleOverride) {
                  // Kéo dãn vệt: Tăng thời gian sống của hạt và giảm tỷ lệ sinh để không bị vón cục
                  const tadpoleLife = Math.max(0.75, customLife * 0.90);
                  this.spawnOrganicCometTrail(
                    comet,
                    comet.mesh.position,
                    comet.color,
                    1.4 * shellSizeScale,
                    false,
                    tadpoleLife,
                    0.80,
                    false
                  );
                } else if (isCascade && !hasExplicitStyleOverride) {
                  this.spawnOrganicCometTrail(
                    comet,
                    comet.mesh.position,
                    comet.color,
                    1.4 * shellSizeScale,
                    false,
                    Math.min(1.5 * lifeMul, customLife * 0.70),
                    0.85,
                    false
                  );
                } else {
                  this.spawnOrganicCometTrail(
                    comet,
                    comet.mesh.position,
                    comet.color,
                    1.0 * shellSizeScale,
                    true,
                    customLife,
                    0.48,
                    false
                  );
                }
              }

              const sparkChance = (isCascade ? 0.015 : 0.08) / clusterLoadFactor;
              if (Math.random() < sparkChance && !comet.preset?.sparkleAtEnd && !isDetached) {
                this.trailSystem.spawnEffectSpark(
                  comet.mesh.position,
                  comet.color,
                  false
                );
              }

              const launchSmokeChance = (isCluster ? 0.10 : 0.25) / clusterLoadFactor;
              if (comet.preset?.launchSmoke && Math.random() < launchSmokeChance && !isDetached) {
                _tempSmokeVel.copy(comet.velocity).multiplyScalar(-0.12);
                _tempSmokeColor.copy(_tempDefaultSmokeColor);
                if (comet.preset?.customSmokeColor && comet.preset?.smokeColor) {
                  _tempSmokeColor.set(comet.preset.smokeColor);
                }
                const smokeOptions = {
                  life: 1.5 + Math.random() * 0.7,
                  scale: 4.8 + Math.random() * 2.2,
                  growth: 3.2,
                  opacity: 0.22,
                  color: _tempSmokeColor
                };
                if (this.smokeSystem) {
                  this.smokeSystem.addSmokePoint(
                    comet.mesh.position,
                    _tempSmokeVel,
                    smokeOptions
                  );
                } else {
                  globalEventBus.emit(
                    'smoke:spawn',
                    {
                      position: comet.mesh.position.clone(),
                      velocity: _tempSmokeVel.clone(),
                      options: smokeOptions
                    }
                  );
                }
              }
              }
            }
          } else if (currentOpacity > 0.08) {
            // Các hạt đang mờ dần: Nhả vệt đuôi mờ dần tỷ lệ thuận theo opacity
            if (comet.shouldSpawnTrail(1.2) && Math.random() < 0.35 * currentOpacity) {
              this.trailSystem.spawnTrailParticle(
                comet.mesh.position,
                comet.color,
                0.5,
                true,
                customLife * 0.4,
                0.15 * currentOpacity,
                false
              );
            }
          }
        }

        // Hiệu ứng crackle (tia lửa li ti nổ lách tách) dọc theo đường bay
        if (comet.hasCrackle && Math.random() < 0.10) {
          this.trailSystem.spawnMicroCrackle(
            comet.mesh.position,
            comet.color
          );
        }

        // Thêm hiệu ứng khói ở đuôi
        if (this.smokeSystem && comet.preset?.launchSmoke && !isTrailDisabled && Math.random() < (isCluster ? 0.08 : 0.20)) {
          _tempDrift.set(
            (Math.random() - 0.5) * 0.5,
            Math.random() * 0.5 + 0.2,
            (Math.random() - 0.5) * 0.5
          );
          this.smokeSystem.spawnPuff(
            comet.mesh.position,
            _tempDrift,
            {
              life: 1.0 + Math.random() * 0.5,
              scale: 2.5 + Math.random() * 2.0,
              growth: 2.5,
              opacity: 0.12 + Math.random() * 0.08,
              color: LAUNCH_SMOKE_COLOR
            }
          );
        }
      }
      if (
        comet.state === CometEntity.STATE.DECAYING ||
        comet.isFading ||
        comet.isGhostFlaring
      ) {
        // Ghost 3-Stage Flare: Bừng sáng chói lòa và tung chùm tia sáng lóe tại đỉnh
        if (comet.isGhostFlaring && !comet.hasEmittedGhostFlare) {
          comet.hasEmittedGhostFlare = true;
          for (let s = 0; s < 4; s++) {
            this.trailSystem.spawnEffectSpark(
              comet.mesh.position,
              WHITE_COLOR,
              true,
              null,
              Math.random() * 1000,
              0.35 + Math.random() * 0.20,
              false
            );
          }
          if (comet.hasCrackle) {
            this.trailSystem.spawnMicroCrackle(
              comet.mesh.position,
              comet.color
            );
          }
        }

        if (!comet.hasNoBurst) {
          if (comet.preset?.sparkleAtEnd) {
            const decayRatio = comet.decayTime / comet.maxDecayTime;
            if (decayRatio > 0.4) {
              // Tần suất lấp lánh tăng dần theo lũy thừa khi càng về cuối vòng đời
              const sparkleChance = 0.25 + Math.pow(decayRatio - 0.4, 2) * 0.75;
              if (Math.random() < sparkleChance) {
                const sparkleColor = Math.random() < 0.55 ? _tempSparkleColorA : _tempSparkleColorB;
                this.trailSystem.spawnEffectSpark(
                  comet.mesh.position,
                  sparkleColor,
                  Boolean(comet.hasStrobe)
                );
              }
            }
          }

          // Crackle lách tách khi đang tàn phai ở đỉnh
          if (comet.hasCrackle && Math.random() < 0.10) {
            this.trailSystem.spawnMicroCrackle(
              comet.mesh.position,
              comet.color
            );
          }
        }
      }

      // Water impact collision check at Y <= 0
      if (comet.mesh.position.y <= 0 && comet.age > 0.1) {
        if (this.smokeSystem) {
          _tempExhaustVel.set(
            (Math.random() - 0.5) * 0.8,
            1.0 + Math.random() * 0.8,
            (Math.random() - 0.5) * 0.8
          );
          _tempSamplePos.set(
            comet.mesh.position.x,
            0.05,
            comet.mesh.position.z
          );
          this.smokeSystem.spawnPuff(
            _tempSamplePos,
            _tempExhaustVel,
            {
              life: 0.9 + Math.random() * 0.5,
              scale: 2.8 + Math.random() * 1.5,
              growth: 2.5,
              opacity: 0.16,
              color: WATER_STEAM_COLOR
            }
          );
        }
        isDead = true;
      }

      if (isDead) {
        if (comet.mesh?.parent) {
          comet.mesh.parent.remove(comet.mesh);
        } else if (comet.mesh && this.scene && typeof this.scene.remove === 'function') {
          this.scene.remove(comet.mesh);
        }
        comet.dispose();
      } else {
        if (i !== activeCount) {
          this.activeComets[activeCount] = comet;
        }
        activeCount++;
      }
    }

    this.activeComets.length = activeCount;

    if (this.instancedCometRenderer) {
      this.instancedCometRenderer.update(this.activeComets);
    }
  }
}
