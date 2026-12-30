import * as THREE from 'three';
import { LAYER_REFLECTION } from '../config/layers.js';
import { FIREWORK_CONFIG } from '../config/fireworks.js';
import { atmosphereManager } from '../environment/AtmosphereManager.js';
import { BurstParticleFactory } from '../factories/BurstParticleFactory.js';
import { BurstEffectProcessor } from '../factories/BurstEffectProcessor.js';
import { globalEventBus } from '../core/EventBus.js';
import { createStarHeadMaterial } from '../render/StarHeadMaterial.js';

const COMET_CORE_SIZE = 1.2;

const _tempMoveDir = new THREE.Vector3();
const _tempVelocityDir = new THREE.Vector3();
const _tempQuaternion = new THREE.Quaternion();
const _vUp = new THREE.Vector3(0, 1, 0);
const _vX = new THREE.Vector3(1, 0, 0);
const _tempTadpoleDir = new THREE.Vector3();
const _tempTadpoleRight = new THREE.Vector3();
const _tempTadpoleUp = new THREE.Vector3();
const _tempTadpoleOffset = new THREE.Vector3();
const _tempSpiralDir = new THREE.Vector3();
const _tempSpiralRight = new THREE.Vector3();
const _tempSpiralUp = new THREE.Vector3();
const _tempSmokeVel = new THREE.Vector3();
const _tempSmokeColor = new THREE.Color();
const _tempDefaultSmokeColor = new THREE.Color(0xf2f5f8);

export class CometEntity {
  static STATE = {
    INIT: 'init',
    LAUNCHING: 'launching',
    DECAYING: 'decaying',
    DEAD: 'dead'
  };

  constructor({
    position,
    velocity,
    color,
    preset = null,
    spiral = null,
    lifetime = null
  }) {
    this.type = 'comet';
    this.velocity = velocity;
    this.color = color;
    this.preset = preset;
    this.gravityScale = preset?.gravityScale !== undefined ? preset.gravityScale : 1.0;
    this.spiral = spiral || preset?.spiral || null;
    this.age = 0;
    this.prevAge = 0;
    this.decayTime = 0;
    this.ballisticPosition = position.clone();
    this.prevBallisticPosition = position.clone();
    this.prevPosition = position.clone();
    this.lastTrailSpawnPos = new THREE.Vector3(Infinity, Infinity, Infinity);
    const baseDecay = preset?.maxDecayTime ?? 0.8;
    this.maxDecayTime = baseDecay * (0.8 + Math.random() * 0.4); // Randomize decay time (+/- 20%)
    this.state = CometEntity.STATE.INIT;
    this.mesh = new THREE.Group();
    this.coreColor = color.clone();
    this.initialVy = velocity.y;
    this.launchY = position.y;
    this.timeToApex = this.initialVy / 30;
    const fadeStartRatio = 0.65 + Math.random() * 0.3;
    this.fadeStartTime = this.timeToApex * fadeStartRatio;
    this.synchronizedLifetime = Number.isFinite(lifetime) && lifetime > 0 ? lifetime : null;
    if (this.synchronizedLifetime !== null) {
      this.maxDecayTime = Math.min(1.1, this.synchronizedLifetime * 0.6);
      this.fadeStartTime = this.synchronizedLifetime - this.maxDecayTime;
    }
    this.totalLifetime = this.synchronizedLifetime ?? (this.timeToApex + this.maxDecayTime);
    this.isFading = false;

    // Visual Effect Tags normalization
    const rawEffects = Array.isArray(preset?.effects) ? preset.effects : [];
    const effectKeys = rawEffects.map((e) => (typeof e === 'object' && e !== null ? (e.type || e.key) : e));
    const effects = effectKeys;
    const effectType = preset?.effectType || '';

    this.hasLongBurn = Boolean(
      preset?.longBurn ||
      effects.includes('long-burn') ||
      effectType === 'long-burn'
    );
    const rawLifeMul = Number(preset?.starLifeMultiplier);
    const cometLifeMul = (preset?.starLifeMultiplier !== undefined && Number.isFinite(rawLifeMul) && rawLifeMul > 0)
      ? rawLifeMul
      : (this.hasLongBurn ? 2.0 : 1.0);
    this.starLifeMultiplier = cometLifeMul;
    const rawShellSize = Number(preset?.shellSize);
    this.shellSize = (preset?.shellSize !== undefined && Number.isFinite(rawShellSize) && rawShellSize > 0)
      ? rawShellSize
      : 1.0;
    const rawDensity = Number(preset?.particleCountMultiplier);
    this.particleCountMultiplier = (
      preset?.particleCountMultiplier !== undefined
      && Number.isFinite(rawDensity)
      && rawDensity > 0
    )
      ? rawDensity
      : 1.0;
    if (cometLifeMul !== 1.0) {
      this.maxDecayTime *= cometLifeMul;
      this.totalLifetime = this.synchronizedLifetime ?? (this.timeToApex + this.maxDecayTime);
      this.fadeStartTime = Math.max(this.fadeStartTime, this.totalLifetime - this.maxDecayTime);
    }

    const sbAssignment = preset?._secondBurstAssignment || null;
    this.isSecondBurst = Boolean(sbAssignment);
    this.secondBurstConfig = sbAssignment?.childShell || null;
    this.secondBurstTime = this.totalLifetime * (sbAssignment?.timingRatio ?? 0.55);
    this.secondBurstDone = false;

    this.hasApexHang = Boolean(
      preset?.apexHang ||
      effects.includes('apex-hang') ||
      effectType === 'apex-hang'
    );
    if (this.hasApexHang) {
      this.maxDecayTime = Math.max(this.maxDecayTime, 1.8);
      this.totalLifetime = this.synchronizedLifetime ?? (this.timeToApex + this.maxDecayTime);
      this.fadeStartTime = Math.max(this.fadeStartTime, this.totalLifetime - this.maxDecayTime);
    }

    this.hasSlowBurst = Boolean(
      preset?.slowBurst ||
      preset?.['slow-burst'] ||
      preset?.slow_burst ||
      effects.includes('slow-burst') ||
      effects.includes('slow_burst') ||
      effectType === 'slow-burst' ||
      effectType === 'slow_burst'
    );

    this.hasCrackle = Boolean(preset?.crackle || effects.includes('crackle') || effectType === 'crackle');
    this.hasCrossette = Boolean(preset?.crossette || effects.includes('crossette') || effectType === 'crossette');
    this.flowTimings = BurstParticleFactory.getEffectTimings(rawEffects, 'flow', this.totalLifetime);
    this.hasFlow = Boolean(
      preset?.flow
      || effects.includes('flow')
      || effectType === 'flow'
      || this.flowTimings.length > 0
    );
    this.hasGhost = Boolean(preset?.ghost || effects.includes('ghost') || effectType === 'ghost');
    this.hasGhostFlare = Boolean(
      preset?.ghostFlare ||
      preset?.['ghost-flare'] ||
      effects.includes('ghost-flare') ||
      effectType === 'ghost-kamuro'
    );
    this.isGhostFlare = this.hasGhostFlare;
    const noTrailTiming = BurstParticleFactory.getEffectTiming(rawEffects, 'no-trail', this.totalLifetime)
      || BurstParticleFactory.getEffectTiming(rawEffects, 'notrail', this.totalLifetime)
      || BurstParticleFactory.getEffectTiming(rawEffects, 'noTrail', this.totalLifetime);
    this.noTrailTiming = noTrailTiming;
    this.hasNoTrail = Boolean(
      preset?.noTrail ||
      effects.includes('no-trail') ||
      effects.includes('notrail') ||
      effectType === 'no-trail' ||
      effectType === 'notrail' ||
      preset?.shellType === 'comet_cluster_notrail'
    );
    this.hasNoBurst = Boolean(preset?.noBurst || effects.includes('no-burst') || effectType === 'no-burst');
    this.isLaunchTrailComet = Boolean(
      preset?.launchTrailComet
      || preset?.shellType === 'comet_launch_trail'
    );
    if (this.isLaunchTrailComet) {
      const cfg = FIREWORK_CONFIG.COMET_LAUNCH_TRAIL || {};
      const minAmp = cfg.apexDriftAmpMin ?? 1.6;
      const maxAmp = cfg.apexDriftAmpMax ?? 3.0;
      this.apexDriftAngle = Math.random() * Math.PI * 2;
      this.apexDriftAmp = minAmp + Math.random() * Math.max(0, maxAmp - minAmp);
    }

    this.isSpiralComet = Boolean(
      preset?.spiralComet
      || preset?.shellType === 'comet_spiral'
    );
    this.isTextWordComet = Boolean(
      preset?.isDetachedTextWord
      || preset?.shapeType === 'text_word'
    );
    if (this.isSpiralComet) {
      const spiralCfg = FIREWORK_CONFIG.COMET_SPIRAL || {};
      const rMin = spiralCfg.radiusMin ?? 0.95;
      const rMax = spiralCfg.radiusMax ?? 1.55;
      const startMin = spiralCfg.startRatioMin ?? 0.0;
      const startMax = spiralCfg.startRatioMax ?? 0.1;
      const wMin = spiralCfg.angularSpeedMin ?? 78.0;
      const wMax = spiralCfg.angularSpeedMax ?? 115.0;
      const eMin = spiralCfg.tailExpandSpeedMin ?? 9.5;
      const eMax = spiralCfg.tailExpandSpeedMax ?? 15.5;
      const lMin = spiralCfg.tailLifeMin ?? 0.85;
      const lMax = spiralCfg.tailLifeMax ?? 1.20;

      this.spiralCometRadius = (rMin + Math.random() * Math.max(0, rMax - rMin))
        * Math.max(0.01, Math.sqrt(Math.max(0.01, this.shellSize)));
      this.spiralCometAngularSpeed = wMin + Math.random() * Math.max(0, wMax - wMin);
      this.spiralCometExpandSpeed = eMin + Math.random() * Math.max(0, eMax - eMin);
      this.spiralCometTailLife = lMin + Math.random() * Math.max(0, lMax - lMin);
      this.spiralCometDir = Math.random() < 0.5 ? 1 : -1;
      this.spiralCometPhase = Math.random() * Math.PI * 2;
      const rawStartRatio = preset?.spiralStartRatio;
      this.spiralCometStartRatio = Number.isFinite(rawStartRatio)
        ? Math.max(0, Math.min(1, rawStartRatio))
        : startMin + Math.random() * Math.max(0, startMax - startMin);
      this.spiralCometRampInRatio = Math.max(0.01, spiralCfg.rampInRatio ?? 0.30);
      this.spiralCometEccentricity = Math.random() * (spiralCfg.eccentricityMax ?? 0.20);
      this.spiralCometHarmonicAmp = Math.random() * (spiralCfg.harmonicAmpMax ?? 0.16);
      this.spiralCometHarmonicFreq = 2.5 + Math.random() * 3.5;
      this.spiralCometHarmonicPhase = Math.random() * Math.PI * 2;
      this.spiralCometAxisDriftAmp = Math.random() * (spiralCfg.axisDriftAmpMax ?? 0.65);
      this.spiralCometAxisDriftFreq = 1.8 + Math.random() * 2.2;
      this.spiralCometAxisDriftPhase = Math.random() * Math.PI * 2;
      this.spiralCometAxis = velocity.lengthSq() > 0.01
        ? velocity.clone().normalize()
        : new THREE.Vector3(0, 1, 0);
      this.spiralCometOutwardDir = new THREE.Vector3(1, 0, 0);
      this.spiralCometCurrentRadius = this.spiralCometRadius;
    }

    this.isWiggleTrail = Boolean(preset?.wiggleTrail) || preset?.cometTrail === 'wiggle';
    if (this.isWiggleTrail) {
      const wCfg = FIREWORK_CONFIG.WIGGLE_TRAIL || {};
      this.wiggleAmp = (wCfg.wiggleAmpMin ?? 1.4) + Math.random() * ((wCfg.wiggleAmpMax ?? 2.8) - (wCfg.wiggleAmpMin ?? 1.4));
      this.wiggleFreq = (wCfg.wiggleFreqMin ?? 11.0) + Math.random() * ((wCfg.wiggleFreqMax ?? 16.5) - (wCfg.wiggleFreqMin ?? 11.0));
      this.wigglePhase1 = Math.random() * Math.PI * 2;
      this.wigglePhase2 = Math.random() * Math.PI * 2;
      this.wigglePlaneAngle = Math.random() * Math.PI * 2;
      this.wiggleTurnRate = (Math.random() < 0.5 ? 1 : -1) * (0.9 + Math.random() * 1.1);
      this.wiggleHasTwist = Math.random() < (wCfg.twistChance ?? 0.48);
      this.wiggleTwistDir = Math.random() < 0.5 ? 1 : -1;
      this.wiggleTwistRadius = (wCfg.twistRadiusMin ?? 1.8) + Math.random() * ((wCfg.twistRadiusMax ?? 3.4) - (wCfg.twistRadiusMin ?? 1.8));
      this.wiggleTwistSpinFreq = (wCfg.twistSpinFreqMin ?? 18.0) + Math.random() * ((wCfg.twistSpinFreqMax ?? 26.0) - (wCfg.twistSpinFreqMin ?? 18.0));
      this.wiggleTwistCycleFreq = (wCfg.twistCycleFreqMin ?? 2.2) + Math.random() * ((wCfg.twistCycleFreqMax ?? 3.6) - (wCfg.twistCycleFreqMin ?? 2.2));
      this.wiggleTwistPhase = Math.random() * Math.PI * 2;
    }

    // Burst smoke trajectory wake detection (Active Effects Universality)
    this.hasBurstSmoke = Boolean(
      preset?.['burst-smoke'] ||
      preset?.burstSmoke ||
      preset?.['burst_smoke'] ||
      preset?.smokeTrail ||
      preset?.['smoke-trail'] ||
      preset?.smoke_trail ||
      effects.includes('burst-smoke') ||
      effects.includes('burst_smoke') ||
      effects.includes('smoke_trail') ||
      effects.includes('smoke-trail') ||
      effects.some?.((e) => ['burst-smoke', 'burst_smoke', 'smoke_trail', 'smoke-trail'].includes(typeof e === 'object' ? (e?.type || e?.key) : e)) ||
      effectType === 'burst-smoke' ||
      effectType === 'burst_smoke' ||
      effectType === 'smoke_trail' ||
      effectType === 'smoke-trail'
    );
    this.trajectorySmokeCount = 0;
    this.maxTrajectorySmoke = FIREWORK_CONFIG.COMET_TRAJECTORY_SMOKE?.maxPuffs ?? 14;
    this.lastTrajectorySmokePos = null;
    this.smokeSystem = null;

    this.isTadpole = Boolean(
      preset?.isTadpole ||
      preset?.shellType === 'comet_tadpole_burst' ||
      preset?.dynamicsType === 'tadpole-spiral' ||
      preset?.dynamics === 'tadpole-spiral' ||
      effects.includes('tadpole-flurry') ||
      effects.includes('tadpole_flurry') ||
      effectType === 'tadpole-flurry' ||
      effectType === 'tadpole_flurry'
    );

    this.tadpoleColor = preset?.tadpoleColor || null;
    this.tadpoleFlurryColor = preset?.tadpoleFlurryColor || this.tadpoleColor || null;

    if (this.isTadpole) {
      const varCfg = FIREWORK_CONFIG.COMET_TADPOLE?.variance || {};
      const isWild = Math.random() < (varCfg.wildDeflectionChance ?? 0.30);
      this.tadpoleDeflectionScale = isWild
        ? (1.8 + Math.random() * ((varCfg.deflectionMax ?? 3.2) - 1.8))
        : ((varCfg.deflectionMin ?? 0.25) + Math.random() * 0.75);
      this.tadpoleSizeScale = (varCfg.sizeMin ?? 0.55)
        + Math.random() * ((varCfg.sizeMax ?? 1.65) - (varCfg.sizeMin ?? 0.55));
      this.tadpoleDensityScale = (varCfg.densityMin ?? 0.50)
        + Math.random() * ((varCfg.densityMax ?? 1.80) - (varCfg.densityMin ?? 0.50));
    }

    this.isWhiteStrobe = effects.includes('white-strobe') || effectType === 'white-strobe';
    this.isGlitterStrobe = effects.includes('glitter-strobe') || effectType === 'glitter-strobe';
    this.hasStrobe = Boolean(
      preset?.strobe ||
      effects.includes('strobe') ||
      this.isWhiteStrobe ||
      this.isGlitterStrobe
    );

    if (this.hasFlow) {
      this.flowPhase = Math.random() * Math.PI * 2;
      this.flowSpeed = 4.5 + Math.random() * 2.0;
      this.flowAmp = 3.5 + Math.random() * 2.0;
    }

    if (this.hasGhost) {
      this.ghostIgniteTime = this.timeToApex * (0.42 + Math.random() * 0.12);
    }

    // Stochastic Strobe / Glitter State Machine driven by unified STROBE_PROFILES
    const strobeProfileKey = this.isWhiteStrobe ? 'white' : (this.isGlitterStrobe ? 'glitter' : 'standard');
    const cometStrobeCfg = FIREWORK_CONFIG.STROBE_PROFILES?.[strobeProfileKey]?.comet || {
      flashRateMin: 4.5,
      flashRateRange: 3.0,
      flashColor: 0xffffff,
      flashDurationMin: 0.045,
      flashDurationRange: 0.025,
      peakScaleMin: 2.0,
      peakScaleRange: 0.8,
      peakEmissionMin: 2.5,
      peakEmissionRange: 1.5,
      doubleFlashChance: 0.15,
      forceAllStars: false
    };
    const flashRate = cometStrobeCfg.flashRateMin + Math.random() * cometStrobeCfg.flashRateRange;
    const flashColor = new THREE.Color(cometStrobeCfg.flashColor);

    this.strobe = {
      state: 'smolder', // 'smolder', 'flash', 'recovery'
      stateTime: 0,
      nextFlashInterval: -Math.log(1 - Math.random() * 0.99) / flashRate,
      flashDuration: cometStrobeCfg.flashDurationMin + Math.random() * cometStrobeCfg.flashDurationRange,
      recoveryDuration: 0.03 + Math.random() * 0.02,
      flashRate,
      activationThreshold: 0.50 + Math.random() * 0.18, // 50% - 68%
      energy: 0,
      intensity: 0,
      peakScaleBoost: cometStrobeCfg.peakScaleMin + Math.random() * cometStrobeCfg.peakScaleRange,
      peakEmission: cometStrobeCfg.peakEmissionMin + Math.random() * cometStrobeCfg.peakEmissionRange,
      attackRate: 150.0,
      decayRate: 40.0,
      doubleFlashChance: cometStrobeCfg.doubleFlashChance,
      isDoubleFlash: false,
      flashColor,
      tempColor: new THREE.Color()
    };

    if (this.isGhostFlare) {
      this.ghostFlare = {
        stage: 'ascent', // 'ascent' -> 'dark' -> 'flare' -> 'decayed'
        flarePeakScale: 0.78, // Sáng lại nhưng kích thước nhỏ hơn ban đầu (78%)
        flareMaxOpacity: 0.65, // Đỉnh sáng lại yếu hơn ban đầu (65% so với 100% ban đầu)
        tempColor: new THREE.Color()
      };
    }

    // Tỷ lệ hạt lấp lánh
    this.isStrobeStar = preset?.isStrobeStar !== undefined
      ? preset.isStrobeStar
      : (this.hasStrobe && (cometStrobeCfg.forceAllStars || Math.random() < (preset?.strobeRatio ?? 0.30)));
    this.dimStartTime = this.timeToApex * (0.45 + Math.random() * 0.15);

    if (this.preset?.shellType === 'comet_cluster_cc' && this.preset?.secondColor) {
      this.color1 = color.clone();
      this.color2 = new THREE.Color(this.preset.secondColor);
      this.color2.offsetHSL(
        (Math.random() - 0.5) * 0.05,
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.2
      );
    }

    const isDetached = Boolean(this.preset?.detachedTrail)
      || this.preset?.cometTrail === 'detached'
      || this.preset?.cometTrail === 'detached-trail'
      || this.preset?.shellType === 'comet_cluster_detached';
    const isNoTrailHead = this.preset?.shellType === 'comet_cluster_notrail' || this.hasNoTrail;
    const detachedHeadScale = isDetached
      ? (Number.isFinite(preset?.detachedHeadScale) && preset.detachedHeadScale > 0
        ? preset.detachedHeadScale : 0.42)
      : (isNoTrailHead && Number.isFinite(preset?.noTrailHeadScale) && preset.noTrailHeadScale > 0
        ? preset.noTrailHeadScale
        : 1);
    const hdrMult = isNoTrailHead
      ? (FIREWORK_CONFIG.COMET_CLUSTER_NOTRAIL?.hdrMultiplier ?? 2.3)
      : 4.0;
    if (isNoTrailHead) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3)
      );
      geometry.setAttribute(
        'color',
        new THREE.BufferAttribute(
          new Float32Array([
            color.r * hdrMult,
            color.g * hdrMult,
            color.b * hdrMult
          ]),
          3
        )
      );

      const { material } = createStarHeadMaterial({
        size: 34 * detachedHeadScale * this.shellSize,
        opacity: 0.95,
        toneMapped: false,
        edgeSoftness: FIREWORK_CONFIG.PARTICLE_RENDERING?.edgeSoftness ?? 1.0,
        usePerParticleAttributes: false
      });

      this.coreMesh = new THREE.Points(geometry, material);
      this.coreMesh.frustumCulled = false;
      this.mesh.add(this.coreMesh);
    } else {
      // Use a slightly vertically elongated core for motion blur feel
      const isTadpole = Boolean(this.isTadpole);
      const isLaunchTrailHead = Boolean(this.isLaunchTrailComet);
      const isSpiralHead = Boolean(this.isSpiralComet);
      const isSingleCometHead = !isDetached
        && !isLaunchTrailHead
        && !isSpiralHead
        && !isTadpole
        && (Boolean(this.preset?.isSingleComet) || this.preset?.shellType === 'comet_single');
      const isSuperBright = !isLaunchTrailHead && !isSpiralHead && (
        isDetached
        || isSingleCometHead
        || Boolean(this.preset?.superBrightHead)
        || isTadpole
      );
      const isSparkly = Boolean(this.isStrobeStar);
      const effectiveHeadColor = (isTadpole && this.tadpoleColor)
        ? new THREE.Color(this.tadpoleColor)
        : color;
      const singleHeadCfg = isSingleCometHead ? (FIREWORK_CONFIG.COMET_SINGLE || {}) : null;

      if (isSpiralHead) {
        const spiralCfg = FIREWORK_CONFIG.COMET_SPIRAL || {};
        const headBrightness = spiralCfg.headBrightness ?? 0.55;
        this.coreColor = effectiveHeadColor.clone().multiplyScalar(headBrightness);
      } else if (isLaunchTrailHead) {
        const launchCfg = FIREWORK_CONFIG.COMET_LAUNCH_TRAIL || {};
        const headBrightness = launchCfg.headBrightness ?? 3.2;
        this.coreColor = effectiveHeadColor.clone().offsetHSL(0, 0.04, 0.12).multiplyScalar(headBrightness);
      } else if (isSingleCometHead) {
        const headBrightness = singleHeadCfg.headBrightness ?? 5.0;
        this.coreColor = effectiveHeadColor.clone().offsetHSL(0, 0.05, 0.18).multiplyScalar(headBrightness);
      } else if (isSuperBright) {
        this.coreColor = effectiveHeadColor.clone().offsetHSL(0, 0.05, 0.30).multiplyScalar(9.0);
      } else if (isSparkly) {
        this.coreColor.multiplyScalar(0.4);
      } else {
        // All cluster and standard comet stars now have firework star radiance (bloom + color luminance)
        this.coreColor = effectiveHeadColor.clone().offsetHSL(0, 0.04, 0.15).multiplyScalar(4.5);
      }

      const spiralHeadCfg = isSpiralHead ? (FIREWORK_CONFIG.COMET_SPIRAL || {}) : null;
      const launchHeadScale = isSpiralHead
        ? (spiralHeadCfg.headScale ?? 0.22)
        : (isLaunchTrailHead
          ? (FIREWORK_CONFIG.COMET_LAUNCH_TRAIL?.headScale ?? 0.34)
          : 1.0);
      const coreSize = (isTadpole
        ? COMET_CORE_SIZE * 1.6
        : (isSuperBright ? COMET_CORE_SIZE * 1.6 : COMET_CORE_SIZE))
        * detachedHeadScale
        * launchHeadScale
        * this.shellSize;
      const coreGeometry = new THREE.SphereGeometry(coreSize, 8, 8);
      const coreMaterial = new THREE.MeshBasicMaterial({
        color: this.coreColor,
        transparent: true,
        opacity: isSpiralHead ? (spiralHeadCfg.headOpacity ?? 0.28) : (isSparkly ? 0.85 : 1.0),
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false
      });
      this.coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
      if (isSpiralHead) {
        this.coreMesh.scale.set(0.5, 0.7, 0.5);
      } else if (isLaunchTrailHead) {
        this.coreMesh.scale.set(0.55, 1.15, 0.55);
      } else if (isSparkly) {
        this.coreMesh.scale.set(0.4, 1.2, 0.4);
      } else if (isTadpole) {
        this.coreMesh.scale.set(0.9, 1.6, 0.9);
      } else if (isSingleCometHead) {
        const sScale = singleHeadCfg.headScale ?? 0.40;
        const sx = (singleHeadCfg.coreScaleX ?? 0.85) * sScale;
        const sy = (singleHeadCfg.coreScaleY ?? 1.7) * sScale;
        this.coreMesh.scale.set(sx, sy, sx);
      } else if (isSuperBright) {
        this.coreMesh.scale.set(0.85, 1.7, 0.85);
      } else {
        this.coreMesh.scale.set(0.65, 1.65, 0.65);
      }
      this.mesh.add(this.coreMesh);

      // Hot white burning core for all firework star heads
      const innerSizeRatio = isSpiralHead
        ? 0.45
        : (isLaunchTrailHead
          ? 0.55
          : (isTadpole
            ? 0.68
            : (isSingleCometHead
              ? (singleHeadCfg.innerSizeRatio ?? 0.52)
              : (isSuperBright ? 0.70 : 0.60))));
      const innerBrightness = isSpiralHead
        ? (spiralHeadCfg.innerBrightness ?? 0.65)
        : (isLaunchTrailHead
          ? (FIREWORK_CONFIG.COMET_LAUNCH_TRAIL?.innerBrightness ?? 4.5)
          : (isTadpole
            ? 11.0
            : (isSingleCometHead
              ? (singleHeadCfg.innerBrightness ?? 6.5)
              : (isSuperBright ? 12.0 : 8.0))));
      const innerGeometry = new THREE.SphereGeometry(coreSize * innerSizeRatio, 8, 8);
      const innerBaseColor = isTadpole
        ? effectiveHeadColor.clone().lerp(new THREE.Color(0xffffff), 0.35).multiplyScalar(innerBrightness * 0.75)
        : new THREE.Color(0xffffff).multiplyScalar(innerBrightness);
      const innerMaterial = new THREE.MeshBasicMaterial({
        color: innerBaseColor,
        transparent: true,
        opacity: isSpiralHead ? (spiralHeadCfg.innerOpacity ?? 0.22) : (isSparkly ? 0.85 : 1.0),
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false
      });
      this.innerMesh = new THREE.Mesh(innerGeometry, innerMaterial);
      const innerScaleX = isSpiralHead
        ? 0.45
        : (isLaunchTrailHead
          ? 0.55
          : (isSparkly
            ? 0.4
            : (isTadpole
              ? 0.85
              : (isSingleCometHead
                ? (singleHeadCfg.coreScaleX ?? 0.85) * (singleHeadCfg.headScale ?? 0.40)
                : (isSuperBright ? 0.85 : 0.65)))));
      const innerScaleY = isSpiralHead
        ? 0.65
        : (isLaunchTrailHead
          ? 1.15
          : (isSparkly
            ? 1.2
            : (isTadpole
              ? 1.55
              : (isSingleCometHead
                ? (singleHeadCfg.coreScaleY ?? 1.7) * (singleHeadCfg.headScale ?? 0.40)
                : (isSuperBright ? 1.7 : 1.65)))));
      this.innerMesh.scale.set(innerScaleX, innerScaleY, innerScaleX);
      this.mesh.add(this.innerMesh);
    }

    this.mesh.traverse((child) => {
      child.layers.enable(LAYER_REFLECTION);
    });

    if (this.isSpiralComet) {
      this.computeSpiralCometOffset(0, this.spiralCometOutwardDir);
      this.mesh.position.copy(position).addScaledVector(
        this.spiralCometOutwardDir,
        this.spiralCometRadius
      );
      this.prevPosition.copy(this.mesh.position);
    } else {
      this.mesh.position.copy(position);
    }
    // Orient the comet towards velocity if needed, but since it falls down, 
    // basic spherical with scale might need to look at velocity.
    // For simplicity, just let it be stretched in local Y and we can rotate it to velocity direction.
    this.updateRotation();

    this.state = CometEntity.STATE.LAUNCHING;
    this.initialCoreOpacity = this.coreMesh.material.opacity;
    this.initialPointSize = this.coreMesh.isPoints ? this.coreMesh.material.size : null;
    this.burstParticle = BurstParticleFactory.createParticle({
      position,
      velocity,
      baseColor: color,
      maxLife: this.totalLifetime,
      preset: preset || {},
      particleIndex: 0,
      totalParticleCount: 1
    });
  }

  get isGhostDarkPhase() {
    return Boolean(this.isGhostFlare && this.ghostFlare?.stage === 'dark');
  }

  get isGhostFlaring() {
    return Boolean(this.isGhostFlare && this.ghostFlare?.stage === 'flare');
  }

  get isGhostInvisible() {
    return Boolean(this.hasGhost && this.age < this.ghostIgniteTime);
  }

  shouldSpawnTrail(minDistanceSq = 0.64) {
    if (this.hasNoTrail || this.isGhostDarkPhase || this.isGhostInvisible) {
      return false;
    }
    if (this.lastTrailSpawnPos.distanceToSquared(this.mesh.position) >= minDistanceSq) {
      this.lastTrailSpawnPos.copy(this.mesh.position);
      return true;
    }
    return false;
  }

  computeSpiralCometEnvelope(age) {
    const grav = Math.max(0.1, 30 * (this.gravityScale ?? 1.0));
    const ascentDuration = Math.max(0.1, this.initialVy > 0 ? this.initialVy / grav : (this.timeToApex || 1.5));
    const progress = Math.min(1.0, Math.max(0, age / ascentDuration));
    const startRatio = this.spiralCometStartRatio ?? 0;
    if (progress <= startRatio) {
      return 0;
    }
    const remaining = Math.max(1e-4, 1.0 - startRatio);
    const u = Math.min(1.0, (progress - startRatio) / remaining);
    const rampIn = Math.max(0.01, this.spiralCometRampInRatio ?? 0.30);
    const t = Math.min(1.0, u / rampIn);
    return t * t * (3 - 2 * t);
  }

  computeSpiralCometOffset(age, outDir) {
    const envelope = this.computeSpiralCometEnvelope(age);
    if (envelope <= 0) {
      outDir.set(0, 0, 0);
      return;
    }
    const grav = Math.max(0.1, 30 * (this.gravityScale ?? 1.0));
    const ascentDuration = Math.max(0.1, this.initialVy > 0 ? this.initialVy / grav : (this.timeToApex || 1.5));
    const spiralAge = Math.max(0, age - (this.spiralCometStartRatio ?? 0) * ascentDuration);
    const axis = this.velocity.lengthSq() > 0.04
      ? _tempSpiralDir.copy(this.velocity).normalize()
      : this.spiralCometAxis;
    const refUp = Math.abs(axis.y) > 0.88 ? _vX : _vUp;
    _tempSpiralRight.crossVectors(axis, refUp).normalize();
    _tempSpiralUp.crossVectors(_tempSpiralRight, axis).normalize();
    const angle = this.spiralCometPhase + this.spiralCometDir * this.spiralCometAngularSpeed * spiralAge;
    const ecc = this.spiralCometEccentricity ?? 0;
    const rx = 1.0 + ecc;
    const rz = Math.max(0.5, 1.0 - ecc * 0.7);
    const harmonic = 1.0 + (this.spiralCometHarmonicAmp ?? 0) * Math.sin(
      spiralAge * (this.spiralCometHarmonicFreq ?? 3.5) + (this.spiralCometHarmonicPhase ?? 0)
    );
    const driftAmp = this.spiralCometAxisDriftAmp ?? 0;
    const driftAngle = spiralAge * (this.spiralCometAxisDriftFreq ?? 2.2) + (this.spiralCometAxisDriftPhase ?? 0);
    outDir
      .set(0, 0, 0)
      .addScaledVector(_tempSpiralRight, Math.cos(angle) * rx * harmonic + Math.cos(driftAngle) * (driftAmp / Math.max(0.5, this.spiralCometRadius)))
      .addScaledVector(_tempSpiralUp, Math.sin(angle) * rz * harmonic + Math.sin(driftAngle * 1.3) * (driftAmp / Math.max(0.5, this.spiralCometRadius)))
      .multiplyScalar(envelope);
  }

  updateRotation() {
    _tempMoveDir.subVectors(
      this.mesh.position,
      this.prevPosition
    );
    if (_tempMoveDir.lengthSq() > 0.0001) {
      _tempMoveDir.normalize();
      _tempQuaternion.setFromUnitVectors(_vUp, _tempMoveDir);
      this.mesh.setRotationFromQuaternion(_tempQuaternion);
    } else if (this.velocity.lengthSq() > 0) {
      _tempVelocityDir.copy(this.velocity).normalize();
      _tempQuaternion.setFromUnitVectors(_vUp, _tempVelocityDir);
      this.mesh.setRotationFromQuaternion(_tempQuaternion);
    }
  }

  calculateFlashEnvelope(t, attackRate, decayRate) {
    if (t <= 0) return 0.0;
    const raw = (1.0 - Math.exp(-attackRate * t)) * Math.exp(-decayRate * t);
    const tPeak = Math.log(1.0 + attackRate / decayRate) / attackRate;
    const maxRaw = (1.0 - Math.exp(-attackRate * tPeak)) * Math.exp(-decayRate * tPeak);
    return Math.min(1.0, raw / (maxRaw || 1.0));
  }

  setSmokeSystem(smokeSystem) {
    this.smokeSystem = smokeSystem;
    if (smokeSystem?.useGpuSimulation) {
      this.maxTrajectorySmoke = FIREWORK_CONFIG.COMET_TRAJECTORY_SMOKE?.gpuMaxPuffs ?? 48;
    }
  }

  updateTrajectorySmoke(smokeSystem = this.smokeSystem) {
    if (smokeSystem?.useGpuSimulation && this.maxTrajectorySmoke < (FIREWORK_CONFIG.COMET_TRAJECTORY_SMOKE?.gpuMaxPuffs ?? 48)) {
      this.maxTrajectorySmoke = FIREWORK_CONFIG.COMET_TRAJECTORY_SMOKE?.gpuMaxPuffs ?? 48;
    }
    if (!this.hasBurstSmoke || this.state !== CometEntity.STATE.LAUNCHING || this.trajectorySmokeCount >= this.maxTrajectorySmoke) {
      return false;
    }
    const currentPos = this.mesh.position;
    let shouldSpawn = false;

    if (!this.lastTrajectorySmokePos) {
      this.lastTrajectorySmokePos = currentPos.clone();
      shouldSpawn = true;
    } else {
      const distTraveled = currentPos.distanceTo(this.lastTrajectorySmokePos);
      const estDist = (this.initialVy * this.initialVy) / 60;
      const isGpu = Boolean(smokeSystem?.useGpuSimulation);
      const stepDist = isGpu
        ? Math.max(0.7, Math.min(2.0, estDist / (this.maxTrajectorySmoke - 1)))
        : Math.max(1.8, Math.min(4.5, estDist / (this.maxTrajectorySmoke - 1)));
      if (distTraveled >= stepDist) {
        this.lastTrajectorySmokePos.copy(currentPos);
        shouldSpawn = true;
      }
    }

    if (shouldSpawn) {
      this.trajectorySmokeCount++;
      const cfg = FIREWORK_CONFIG.COMET_TRAJECTORY_SMOKE || {};
      const smokeLife = (cfg.lifeMin ?? 6.0) + Math.random() * ((cfg.lifeMax ?? 9.0) - (cfg.lifeMin ?? 6.0));
      _tempSmokeVel.copy(this.velocity).multiplyScalar(cfg.wakeVelocityRatio ?? 0.04);
      _tempSmokeColor.copy(_tempDefaultSmokeColor).lerp(this.color, 0.20);

      const smokeOptions = {
        category: 'aerial',
        isNucleus: true,
        isHazePromoter: true,
        nucleusBoost: cfg.nucleusBoost ?? 3.8,
        driftDelay: cfg.driftDelay ?? 1.2,
        life: smokeLife,
        scale: cfg.baseScale ?? 2.4,
        growth: cfg.growth ?? 2.2,
        drag: cfg.drag ?? 0.95,
        buoyancy: cfg.buoyancy ?? 0.15,
        opacity: cfg.opacity ?? 0.28,
        color: _tempSmokeColor
      };

      if (smokeSystem) {
        smokeSystem.spawnPuff(
          currentPos,
          _tempSmokeVel,
          smokeOptions
        );
      } else {
        globalEventBus.emit('smoke:puff', {
          position: currentPos.clone(),
          velocity: _tempSmokeVel.clone(),
          options: smokeOptions
        });
      }
      return true;
    }
    return false;
  }

  update(deltaTime, windOverride = null) {
    if (this.state === CometEntity.STATE.DEAD) {
      return true;
    }

    const wind = windOverride
      || (this.smokeSystem && this.smokeSystem.currentWind)
      || atmosphereManager.currentWind
      || null;

    if (this.state === CometEntity.STATE.LAUNCHING) {
      this.prevPosition.copy(this.mesh.position);
      this.prevBallisticPosition.copy(this.ballisticPosition);
      this.prevAge = this.age;
      const launchWindDrag = this.isTextWordComet
        ? 0
        : (FIREWORK_CONFIG.WIND?.cometLaunchWindDrag ?? 0.08);
      if (wind && launchWindDrag > 0) {
        const wDecay = Math.exp(-launchWindDrag * deltaTime);
        this.velocity.x = wind.x + (this.velocity.x - wind.x) * wDecay;
        this.velocity.z = wind.z + (this.velocity.z - wind.z) * wDecay;
      }
      this.velocity.y += -30 * this.gravityScale * deltaTime; // Gravity
      this.ballisticPosition.addScaledVector(this.velocity, deltaTime);
      this.age += deltaTime;

      if (this.isGhostFlare) {
        if (this.ghostFlare.stage === 'ascent' && this.age >= this.ghostFlare.darkStartTime) {
          this.ghostFlare.stage = 'dark';
        }
      }

      if (this.isTadpole) {
        const totalDuration = this.preset?.maxDecayTime ?? (this.initialVy > 0 ? Math.max(0.1, this.initialVy / 30) : 1.8);
        const progress = Math.min(1.0, this.age / totalDuration);
        this.tadpoleProgress = progress;

        // Lắc nhẹ nhàng tự nhiên (gentle sway) theo mặt phẳng trực giao với hướng bay
        const swayAmp = 0.30 + 0.40 * Math.sin(progress * Math.PI * 0.95);
        const swayFreq = 1.85 * Math.PI * 2;
        this.tadpolePhase = (this.tadpolePhase || 0) + swayFreq * deltaTime;

        // Góc lắc cố định tự nhiên cho mỗi quả
        if (this.tadpoleSwayAngle === undefined) {
          this.tadpoleSwayAngle = Math.random() * Math.PI * 2;
        }

        const lateralOffset = Math.sin(this.tadpolePhase) * swayAmp;
        const depthOffset = Math.sin(this.tadpolePhase * 0.6) * (swayAmp * 0.25);

        const velLenSq = this.velocity.lengthSq();
        if (velLenSq > 0.04) {
          _tempTadpoleDir.copy(this.velocity).normalize();
          const refUp = Math.abs(_tempTadpoleDir.y) > 0.88 ? _vX : _vUp;
          _tempTadpoleRight.crossVectors(
            _tempTadpoleDir,
            refUp
          ).normalize();
          _tempTadpoleUp.crossVectors(
            _tempTadpoleRight,
            _tempTadpoleDir
          ).normalize();

          _tempTadpoleOffset.set(0, 0, 0)
            .addScaledVector(
              _tempTadpoleRight,
              lateralOffset * Math.cos(this.tadpoleSwayAngle) - depthOffset * Math.sin(this.tadpoleSwayAngle)
            )
            .addScaledVector(
              _tempTadpoleUp,
              lateralOffset * Math.sin(this.tadpoleSwayAngle) + depthOffset * Math.cos(this.tadpoleSwayAngle)
            );

          this.mesh.position.copy(this.ballisticPosition).add(_tempTadpoleOffset);
        } else {
          this.mesh.position.copy(this.ballisticPosition);
        }
      } else if (this.isSpiralComet) {
        this.computeSpiralCometOffset(this.age, this.spiralCometOutwardDir);
        this.mesh.position.copy(this.ballisticPosition).addScaledVector(
          this.spiralCometOutwardDir,
          this.spiralCometRadius
        );
      } else if (this.spiral) {
        const timeToApex = Math.max(0.1, this.initialVy / 30);
        const flightRatio = Math.min(1.0, this.age / timeToApex);

        const envelope = Math.sin(flightRatio * Math.PI * 0.95);
        const curRadius = (this.spiral.radius ?? 11.5) * (0.25 + 0.75 * envelope);
        const spinSpeed = (this.spiral.frequency ?? 4.6) * Math.PI * 2;
        const currentAngle = (this.spiral.phase ?? 0) +
          (this.spiral.direction ?? 1) * spinSpeed * (this.age / timeToApex);

        const offsetX = curRadius * Math.cos(currentAngle);
        const offsetZ = curRadius * Math.sin(currentAngle);

        this.mesh.position.set(
          this.ballisticPosition.x + offsetX,
          this.ballisticPosition.y,
          this.ballisticPosition.z + offsetZ
        );
      } else if (this.isWiggleTrail) {
        const env = Math.min(1.0, this.age / 0.14);
        const planeAngle = this.wigglePlaneAngle + this.wiggleTurnRate * this.age;
        const sway = (
          Math.sin(this.age * this.wiggleFreq + this.wigglePhase1) * this.wiggleAmp
          + Math.sin(this.age * this.wiggleFreq * 0.53 + this.wigglePhase2) * (this.wiggleAmp * 0.38)
        ) * env;
        let lateralA = Math.cos(planeAngle) * sway;
        let lateralB = Math.sin(planeAngle) * sway;

        if (this.wiggleHasTwist) {
          const twistWave = Math.max(0, Math.sin(this.age * this.wiggleTwistCycleFreq + this.wiggleTwistPhase));
          const twistWindow = Math.pow(twistWave, 4) * env;
          if (twistWindow > 0.01) {
            const spin = this.wiggleTwistDir * this.age * this.wiggleTwistSpinFreq;
            const r = this.wiggleTwistRadius * twistWindow;
            lateralA += Math.cos(spin) * r;
            lateralB += Math.sin(spin) * r;
          }
        }

        const velLenSq = this.velocity.lengthSq();
        if (velLenSq > 0.04) {
          _tempTadpoleDir.copy(this.velocity).normalize();
          const refUp = Math.abs(_tempTadpoleDir.y) > 0.88 ? _vX : _vUp;
          _tempTadpoleRight.crossVectors(_tempTadpoleDir, refUp).normalize();
          _tempTadpoleUp.crossVectors(_tempTadpoleRight, _tempTadpoleDir).normalize();
          _tempTadpoleOffset.set(0, 0, 0)
            .addScaledVector(_tempTadpoleRight, lateralA)
            .addScaledVector(_tempTadpoleUp, lateralB);
          this.mesh.position.copy(this.ballisticPosition).add(_tempTadpoleOffset);
        } else {
          this.mesh.position.set(
            this.ballisticPosition.x + lateralA,
            this.ballisticPosition.y,
            this.ballisticPosition.z + lateralB
          );
        }
      } else if (this.isLaunchTrailComet) {
        const cfg = FIREWORK_CONFIG.COMET_LAUNCH_TRAIL || {};
        const driftStart = cfg.apexDriftStart ?? 0.62;
        const timeToApex = Math.max(0.1, this.timeToApex || (this.initialVy / 30) || 1.5);
        const progress = Math.min(1.0, Math.max(0, this.age / timeToApex));
        if (progress > driftStart) {
          const tApex = (progress - driftStart) / Math.max(0.05, 1.0 - driftStart);
          const bend = tApex * tApex * (this.apexDriftAmp ?? 2.2);
          this.mesh.position.set(
            this.ballisticPosition.x + Math.cos(this.apexDriftAngle || 0) * bend,
            this.ballisticPosition.y,
            this.ballisticPosition.z + Math.sin(this.apexDriftAngle || 0) * bend
          );
        } else {
          this.mesh.position.copy(this.ballisticPosition);
        }
      } else if (this.hasFlow) {
        const isFlowActive = this.flowTimings.length === 0 || this.flowTimings.some(
          (w) => this.age >= w.start && this.age <= (w.end ?? this.totalLifetime)
        );
        if (isFlowActive) {
          const flowT = this.age * this.flowSpeed + this.flowPhase;
          const flowOffsetX = Math.sin(flowT) * this.flowAmp;
          const flowOffsetZ = Math.cos(flowT * 1.3) * (this.flowAmp * 0.8);
          this.mesh.position.set(
            this.ballisticPosition.x + flowOffsetX,
            this.ballisticPosition.y,
            this.ballisticPosition.z + flowOffsetZ
          );
        } else {
          this.mesh.position.copy(this.ballisticPosition);
        }
      } else {
        this.mesh.position.copy(this.ballisticPosition);
      }

      this.updateRotation();

      if (this.preset?.shellType === 'comet_cluster_cc' && this.color2) {
        const timeToApex = this.initialVy / 30;
        const lifeRatio = Math.min(1.0, this.age / timeToApex);

        let fade = 1.0;
        let activeColor = this.color1;

        if (lifeRatio < 0.4) {
          activeColor = this.color1;
          fade = 1.0;
        } else if (lifeRatio < 0.5) {
          activeColor = this.color1;
          fade = (0.5 - lifeRatio) / 0.1;
        } else if (lifeRatio < 0.6) {
          activeColor = this.color2;
          fade = (lifeRatio - 0.5) / 0.1;
        } else {
          activeColor = this.color2;
          fade = 1.0;
        }

        this.color.setRGB(activeColor.r * fade, activeColor.g * fade, activeColor.b * fade);
        this.coreColor.copy(this.color).multiplyScalar(4.5);
        if (this.coreMesh && this.coreMesh.material) {
          this.coreMesh.material.color.copy(this.coreColor);
        }
      }

      if (this.hasBurstSmoke) {
        this.updateTrajectorySmoke(this.smokeSystem);
      }

      // Check if it reached the apex (velocity.y <= 0)
      if (this.velocity.y <= 0) {
        this.state = CometEntity.STATE.DECAYING;
        if (this.isGhostFlare && this.synchronizedLifetime === null && (this.ghostFlare.stage === 'dark' || this.ghostFlare.stage === 'ascent')) {
          this.ghostFlare.stage = 'flare';
          this.ghostFlare.flareTimer = 0;
        }
      }
    } else if (this.state === CometEntity.STATE.DECAYING) {
      if (this.synchronizedLifetime !== null || this.isGhostFlare) this.age += deltaTime;
      this.prevPosition.copy(this.mesh.position);
      // Apply aerodynamic drag and natural gravity droop matching firework burst star physics
      const decayDrag = this.hasApexHang ? 4.2 : 2.6;
      const decayGravity = this.hasApexHang ? 6.5 : 10.5;
      const decayExp = Math.exp(-decayDrag * deltaTime);
      const decayWindCoupling = this.isTextWordComet
        ? 0
        : (FIREWORK_CONFIG.WIND?.cometDecayWindCoupling ?? 0.45);
      if (wind && decayWindCoupling > 0) {
        const wx = wind.x * decayWindCoupling;
        const wz = wind.z * decayWindCoupling;
        this.velocity.x = wx + (this.velocity.x - wx) * decayExp;
        this.velocity.z = wz + (this.velocity.z - wz) * decayExp;
      } else {
        this.velocity.x *= decayExp;
        this.velocity.z *= decayExp;
      }
      this.velocity.y *= decayExp;
      this.velocity.y -= decayGravity * this.gravityScale * deltaTime;
      this.ballisticPosition.addScaledVector(this.velocity, deltaTime);
      if (this.isSpiralComet && this.spiralCometOutwardDir) {
        this.mesh.position.copy(this.ballisticPosition).addScaledVector(
          this.spiralCometOutwardDir,
          this.spiralCometRadius
        );
      } else {
        this.mesh.position.copy(this.ballisticPosition);
      }
      if (this.velocity.lengthSq() > 0.01) {
        this.updateRotation();
      }
      if (this.isGhostFlare && this.synchronizedLifetime === null && (this.ghostFlare.stage === 'dark' || this.ghostFlare.stage === 'ascent')) {
        this.ghostFlare.stage = 'flare';
        this.ghostFlare.flareTimer = 0;
      }
    }

    // Fading logic for standard comets (when not ghost flare)
    if (!this.isGhostFlare) {
      if (
        !this.isFading &&
        (this.age >= this.fadeStartTime ||
          (this.synchronizedLifetime === null && this.state === CometEntity.STATE.DECAYING))
      ) {
        this.isFading = true;
      }

      if (this.isFading) {
        this.decayTime = this.synchronizedLifetime !== null
          ? Math.max(0, this.age - this.fadeStartTime)
          : this.decayTime + deltaTime;
        const decayRatio = Math.min(1.0, this.decayTime / this.maxDecayTime);

        if (decayRatio >= 1.0) {
          if (this.synchronizedLifetime !== null) {
            this.coreMesh.material.opacity = 0;
            if (this.innerMesh) this.innerMesh.material.opacity = 0;
          }
          this.state = CometEntity.STATE.DEAD;
        } else {
          const synchronized = this.synchronizedLifetime !== null;
          const fadeRatio = synchronized
            ? decayRatio * decayRatio * (3 - 2 * decayRatio)
            : Math.pow(decayRatio, 2.2);
          const opacity = synchronized
            ? this.initialCoreOpacity * Math.pow(1 - fadeRatio, 2)
            : 1.0 - fadeRatio;
          // Fade out opacity
          this.coreMesh.material.opacity = opacity;
          if (this.innerMesh && this.innerMesh.material) {
            this.innerMesh.material.opacity = opacity;
          }
          // Points sprites ignore object scale when calculating pixel size.
          if (this.initialPointSize !== null) {
            this.coreMesh.material.size = this.initialPointSize * (0.3 + 0.7 * (1 - fadeRatio));
          }
          // Shrink core
          const scale = 1.0 - fadeRatio * 0.8;
          if (this.preset?.shellType !== 'comet_cluster_notrail') {
            const isSuperBright = Boolean(this.preset?.detachedTrail)
              || this.preset?.cometTrail === 'detached'
              || this.preset?.cometTrail === 'detached-trail'
              || this.preset?.shellType === 'comet_cluster_detached'
              || Boolean(this.preset?.isSingleComet)
              || Boolean(this.preset?.superBrightHead)
              || this.preset?.shellType === 'comet_single';
            const baseScaleX = this.preset?.sparkleAtEnd ? 0.4 : (isSuperBright ? 0.85 : 0.65);
            const baseScaleY = this.preset?.sparkleAtEnd ? 1.2 : (isSuperBright ? 1.7 : 1.65);
            this.coreMesh.scale.set(
              baseScaleX * scale,
              baseScaleY * scale,
              baseScaleX * scale
            );
            if (this.innerMesh) {
              this.innerMesh.scale.set(
                baseScaleX * scale,
                baseScaleY * scale,
                baseScaleX * scale
              );
            }
          }
        }
      }
    }

    if (this.burstParticle) {
      this.burstParticle.age = this.age;
      this.burstParticle.position.copy(this.mesh.position);
      this.burstParticle.velocity.copy(this.velocity);

      const isDarkPhaseActive = BurstEffectProcessor.isEffectActive(this.burstParticle, 'dark_phase')
        && (
          this.burstParticle.darkPhaseStart === undefined
          || (this.age >= this.burstParticle.darkPhaseStart && this.age <= (this.burstParticle.darkPhaseEnd ?? this.totalLifetime))
        );
      if (isDarkPhaseActive) {
        this.coreMesh.visible = false;
        if (this.innerMesh) this.innerMesh.visible = false;
      }
    }

    const H_max = this.initialVy ? (this.initialVy * this.initialVy) / 60 : 0;
    const currentHeight = this.mesh.position.y - (this.launchY ?? 0);
    const heightRatio = H_max > 0 ? (currentHeight / H_max) : 0;

    const hasStrobeTag = Boolean(
      this.preset?.strobe ||
      (Array.isArray(this.preset?.effects) && (
        this.preset.effects.includes('strobe') ||
        this.preset.effects.includes('white-strobe') ||
        this.preset.effects.includes('glitter-strobe')
      ))
    );

    const isStrobeActive = hasStrobeTag &&
      this.isStrobeStar &&
      this.state === CometEntity.STATE.LAUNCHING &&
      heightRatio >= (this.strobe?.activationThreshold ?? 0.5) &&
      !this.isFading &&
      !this.isGhostFlare;

    const isDimmingNonStrobe = hasStrobeTag &&
      this.synchronizedLifetime === null &&
      !this.isStrobeStar &&
      this.state === CometEntity.STATE.LAUNCHING &&
      this.age >= this.dimStartTime &&
      !this.isGhostFlare;

    // Stochastic Strobe / Glitter State Machine
    if (isStrobeActive) {
      this.strobe.stateTime += deltaTime;

      switch (this.strobe.state) {
        case 'smolder': {
          this.strobe.energy = 0.0;
          this.strobe.intensity = 0.0;
          if (this.strobe.stateTime >= this.strobe.nextFlashInterval) {
            this.strobe.state = 'flash';
            this.strobe.stateTime = 0.0;
            this.strobe.flashDuration = 0.045 + Math.random() * 0.025;
          }
          break;
        }

        case 'flash': {
          const env = this.calculateFlashEnvelope(
            this.strobe.stateTime,
            this.strobe.attackRate,
            this.strobe.decayRate
          );
          this.strobe.intensity = env;
          this.strobe.energy = Math.pow(env, 0.55);

          if (this.strobe.stateTime >= this.strobe.flashDuration) {
            if (!this.strobe.isDoubleFlash && Math.random() < this.strobe.doubleFlashChance) {
              this.strobe.isDoubleFlash = true;
              this.strobe.state = 'smolder';
              this.strobe.stateTime = 0.0;
              this.strobe.nextFlashInterval = 0.02 + Math.random() * 0.03;
            } else {
              this.strobe.isDoubleFlash = false;
              this.strobe.state = 'recovery';
              this.strobe.stateTime = 0.0;
            }
          }
          break;
        }

        case 'recovery': {
          const progress = Math.min(1.0, this.strobe.stateTime / this.strobe.recoveryDuration);
          this.strobe.energy = (1.0 - progress) * 0.08;
          this.strobe.intensity = this.strobe.energy;

          if (progress >= 1.0) {
            this.strobe.state = 'smolder';
            this.strobe.stateTime = 0.0;
            this.strobe.nextFlashInterval = -Math.log(1 - Math.random() * 0.99) / this.strobe.flashRate;
          }
          break;
        }
      }

      this.coreMesh.visible = true;
      if (this.innerMesh) {
        this.innerMesh.visible = true;
      }
      const energy = this.strobe.energy;

      // 1. Opacity: 0.18 tối âm ỉ -> 1.0 chớp sáng
      this.coreMesh.material.opacity = 0.18 + energy * 0.82;
      if (this.innerMesh && this.innerMesh.material) {
        this.innerMesh.material.opacity = 0.18 + energy * 0.82;
      }

      // 2. Scale: Phình to tức thì ngay tại thời điểm lóe xung nhọn
      const scaleMultiplier = 1.0 + energy * (this.strobe.peakScaleBoost - 1.0);
      const isSuperBright = Boolean(this.preset?.detachedTrail)
        || this.preset?.cometTrail === 'detached'
        || this.preset?.cometTrail === 'detached-trail'
        || this.preset?.shellType === 'comet_cluster_detached'
        || Boolean(this.preset?.isSingleComet)
        || Boolean(this.preset?.superBrightHead)
        || this.preset?.shellType === 'comet_single';
      const baseScaleX = this.preset?.sparkleAtEnd ? 0.4 : (isSuperBright ? 0.85 : 0.65);
      const baseScaleY = this.preset?.sparkleAtEnd ? 1.2 : (isSuperBright ? 1.7 : 1.65);
      this.coreMesh.scale.set(
        baseScaleX * scaleMultiplier,
        baseScaleY * scaleMultiplier,
        baseScaleX * scaleMultiplier
      );
      if (this.innerMesh) {
        this.innerMesh.scale.set(
          baseScaleX * scaleMultiplier,
          baseScaleY * scaleMultiplier,
          baseScaleX * scaleMultiplier
        );
      }

      // 3. Color Temperature & Emission
      if (this.coreMesh.material && this.coreMesh.material.color) {
        const flashLerp = Math.pow(energy, 1.2);
        this.strobe.tempColor.copy(this.coreColor).lerp(this.strobe.flashColor, flashLerp);
        if (energy > 0.05) {
          this.strobe.tempColor.multiplyScalar(1.0 + energy * this.strobe.peakEmission);
        }
        this.coreMesh.material.color.copy(this.strobe.tempColor);
      }
    } else if (isDimmingNonStrobe) {
      // Các hạt không lấp lánh sẽ mờ dần và thu nhỏ êm dịu
      const dimDuration = Math.max(0.1, this.timeToApex - this.dimStartTime);
      const dimProgress = Math.min(1.0, (this.age - this.dimStartTime) / dimDuration);
      const fadeFactor = Math.max(0.0, 1.0 - Math.pow(dimProgress, 1.3));

      this.coreMesh.visible = fadeFactor > 0.02;
      if (this.innerMesh) {
        this.innerMesh.visible = this.coreMesh.visible;
      }
      if (this.coreMesh.material) {
        this.coreMesh.material.opacity = fadeFactor;
        if (this.innerMesh && this.innerMesh.material) {
          this.innerMesh.material.opacity = fadeFactor;
        }
        if (this.coreMesh.material.color) {
          this.coreMesh.material.color.copy(this.coreColor);
        }
      }
      const scaleFactor = Math.max(0.1, 1.0 - dimProgress * 0.75);
      const isSuperBright = Boolean(this.preset?.detachedTrail)
        || this.preset?.cometTrail === 'detached'
        || this.preset?.cometTrail === 'detached-trail'
        || this.preset?.shellType === 'comet_cluster_detached'
        || Boolean(this.preset?.isSingleComet)
        || Boolean(this.preset?.superBrightHead)
        || this.preset?.shellType === 'comet_single';
      const baseScaleX = this.preset?.sparkleAtEnd ? 0.4 : (isSuperBright ? 0.85 : 0.65);
      const baseScaleY = this.preset?.sparkleAtEnd ? 1.2 : (isSuperBright ? 1.7 : 1.65);
      this.coreMesh.scale.set(
        baseScaleX * scaleFactor,
        baseScaleY * scaleFactor,
        baseScaleX * scaleFactor
      );
      if (this.innerMesh) {
        this.innerMesh.scale.set(
          baseScaleX * scaleFactor,
          baseScaleY * scaleFactor,
          baseScaleX * scaleFactor
        );
      }
    } else if (this.isGhostFlare) {
      // 4-Phase Ghost Flare Lifecycle (synchronized to lifeRatio, matching firework optics)
      const totalLifetime = this.totalLifetime || this.synchronizedLifetime || (this.timeToApex + this.maxDecayTime);
      const lifeRatio = totalLifetime > 0 ? Math.min(1.0, this.age / totalLifetime) : 1.0;

      if (lifeRatio >= 1.0) {
        this.ghostFlare.stage = 'decayed';
        this.coreMesh.material.opacity = 0;
        if (this.innerMesh && this.innerMesh.material) this.innerMesh.material.opacity = 0;
        this.state = CometEntity.STATE.DEAD;
        return true;
      }

      let currentOpacity = 0.0;
      let currentScale = 1.0;
      let currentBrightness = 1.0;

      if (lifeRatio < 0.35) {
        // Pha 1: Sáng ban đầu (Ascent phase)
        this.ghostFlare.stage = 'ascent';
        currentOpacity = this.initialCoreOpacity;
        currentScale = 1.0;
        currentBrightness = 1.0;
      } else if (lifeRatio < 0.60) {
        // Pha 2: Tối đi (Dark smolder phase)
        this.ghostFlare.stage = 'dark';
        const darkTransition = Math.min(1.0, (lifeRatio - 0.35) / 0.15);
        const smoothDark = darkTransition * darkTransition * (3 - 2 * darkTransition);
        currentOpacity = THREE.MathUtils.lerp(this.initialCoreOpacity, 0.06, smoothDark);
        currentScale = THREE.MathUtils.lerp(1.0, 0.35, smoothDark);
        currentBrightness = Math.max(0.15, 1.0 - smoothDark * 0.75);
      } else if (lifeRatio < 0.76) {
        // Pha 3: Sáng lại - nhưng yếu hơn ban đầu (Re-ignition phase)
        this.ghostFlare.stage = 'flare';
        const t = (lifeRatio - 0.60) / 0.16;
        const smoothReignite = t * t * (3 - 2 * t);
        const maxOpacity = this.ghostFlare.flareMaxOpacity ?? 0.65;
        const peakScale = this.ghostFlare.flarePeakScale ?? 0.78;
        currentOpacity = THREE.MathUtils.lerp(0.06, maxOpacity, smoothReignite);
        currentScale = THREE.MathUtils.lerp(0.35, peakScale, smoothReignite);
        currentBrightness = 0.25 + 0.45 * smoothReignite;
      } else {
        // Pha 4: Tối dần (Fade-out phase)
        this.ghostFlare.stage = 'flare';
        const t = Math.min(1.0, Math.max(0.0, (lifeRatio - 0.76) / 0.24));
        const decayFactor = Math.pow(1.0 - t, 3.5);
        const maxOpacity = this.ghostFlare.flareMaxOpacity ?? 0.65;
        const peakScale = this.ghostFlare.flarePeakScale ?? 0.78;
        currentOpacity = maxOpacity * decayFactor;
        currentScale = peakScale * decayFactor;
        currentBrightness = 0.70 * decayFactor;
      }

      this.coreMesh.visible = currentOpacity > 0.005;
      if (this.coreMesh.material) {
        this.coreMesh.material.opacity = currentOpacity;
        if (this.initialPointSize !== null) {
          this.coreMesh.material.size = this.initialPointSize * currentScale;
        }
        if (this.coreMesh.material.color) {
          this.ghostFlare.tempColor.copy(this.coreColor).multiplyScalar(currentBrightness);
          this.coreMesh.material.color.copy(this.ghostFlare.tempColor);
        }
      }

      if (this.preset?.shellType !== 'comet_cluster_notrail') {
        const isSuperBright = Boolean(this.preset?.detachedTrail)
          || this.preset?.cometTrail === 'detached'
          || this.preset?.cometTrail === 'detached-trail'
          || this.preset?.shellType === 'comet_cluster_detached'
          || Boolean(this.preset?.isSingleComet)
          || Boolean(this.preset?.superBrightHead)
          || this.preset?.shellType === 'comet_single';
        const baseScaleX = this.preset?.sparkleAtEnd ? 0.4 : (isSuperBright ? 0.85 : 0.65);
        const baseScaleY = this.preset?.sparkleAtEnd ? 1.2 : (isSuperBright ? 1.7 : 1.65);
        this.coreMesh.scale.set(
          baseScaleX * currentScale,
          baseScaleY * currentScale,
          baseScaleX * currentScale
        );
      }

      if (this.innerMesh) {
        this.innerMesh.visible = this.coreMesh.visible;
        if (this.innerMesh.material) {
          this.innerMesh.material.opacity = this.coreMesh.material.opacity;
        }
        this.innerMesh.scale.copy(this.coreMesh.scale);
      }
    } else {
      if (this.isGhostInvisible) {
        this.coreMesh.visible = false;
        if (this.innerMesh) {
          this.innerMesh.visible = false;
        }
      } else {
        let ghostOpacity = 1.0;
        if (this.hasGhost) {
          const igniteElapsed = this.age - this.ghostIgniteTime;
          ghostOpacity = Math.min(1.0, Math.max(0.0, igniteElapsed / 0.12));
        }

        const isVisible = this.preset?.sparkleAtEnd
          ? (this.state === CometEntity.STATE.DECAYING || this.isFading)
          : true;
        this.coreMesh.visible = isVisible;
        if (this.innerMesh) {
          this.innerMesh.visible = isVisible;
        }

        if (this.coreMesh.material && this.coreMesh.material.color) {
          this.coreMesh.material.color.copy(this.coreColor);
          if (this.hasGhost) {
            this.coreMesh.material.opacity = ghostOpacity;
            if (this.innerMesh && this.innerMesh.material) {
              this.innerMesh.material.opacity = ghostOpacity;
            }
          }
        }
        // Khôi phục scale gốc
        if (
          !this.isFading &&
          this.preset?.shellType !== 'comet_cluster_notrail'
        ) {
          const isTadpole = Boolean(this.isTadpole);
          const isSuperBright = Boolean(this.preset?.detachedTrail)
            || this.preset?.cometTrail === 'detached'
            || this.preset?.cometTrail === 'detached-trail'
            || this.preset?.shellType === 'comet_cluster_detached'
            || Boolean(this.preset?.isSingleComet)
            || Boolean(this.preset?.superBrightHead)
            || isTadpole
            || this.preset?.shellType === 'comet_single';
          const baseScaleX = this.preset?.sparkleAtEnd
            ? 0.4
            : (isTadpole ? 0.9 : (isSuperBright ? 0.85 : 0.65));
          const baseScaleY = this.preset?.sparkleAtEnd
            ? 1.2
            : (isTadpole ? 1.6 : (isSuperBright ? 1.7 : 1.65));
          const scaleMod = this.hasGhost ? (0.3 + 0.7 * ghostOpacity) : 1.0;
          this.coreMesh.scale.set(
            baseScaleX * scaleMod,
            baseScaleY * scaleMod,
            baseScaleX * scaleMod
          );
          if (this.innerMesh) {
            this.innerMesh.scale.set(
              baseScaleX * scaleMod,
              baseScaleY * scaleMod,
              baseScaleX * scaleMod
            );
          }
        }
      }
    }

    // Return true if it is completely dead so the system can remove it
    return this.state === CometEntity.STATE.DEAD;
  }

  markDead() {
    this.state = CometEntity.STATE.DEAD;
  }

  dispose() {
    this.mesh.traverse((child) => {
      if (child.isMesh || child.isPoints) {
        if (child.geometry) {
          child.geometry.dispose();
        }
        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(m => m.dispose());
          } else {
            child.material.dispose();
          }
        }
      }
    });
  }
}
