import * as THREE from 'three';
import { globalEventBus } from '../core/EventBus.js';
import { renderingConfig } from '../config/rendering.js';
import { FIREWORK_CONFIG } from '../config/fireworks.js';
import { LAYER_REFLECTION } from '../config/layers.js';
import { atmosphereManager } from '../environment/AtmosphereManager.js';

const QUALITY_CAPACITIES = renderingConfig.smoke?.qualityCapacities
  ?? FIREWORK_CONFIG.SMOKE?.qualityCapacities
  ?? {
    off: {
      launch: 0,
      aerial: 0
    },
    low: {
      launch: 150,
      aerial: 450
    },
    medium: {
      launch: 450,
      aerial: 1350
    },
    high: {
      launch: 5000,
      aerial: 10000
    },
    unlimited: {
      launch: 10000,
      aerial: 15000
    }
  };

const BUFFER_CAPACITY = (QUALITY_CAPACITIES.unlimited?.launch ?? 10000)
  + (QUALITY_CAPACITIES.unlimited?.aerial ?? 15000);

const MAX_SMOKE_LIGHTS = renderingConfig.smoke?.maxLights
  ?? FIREWORK_CONFIG.SMOKE?.maxLights
  ?? 4;

const EXPIRY_BUCKET_DT = 0.25;
const EXPIRY_BUCKET_COUNT = 256;
const EXPIRY_BUCKET_MASK = EXPIRY_BUCKET_COUNT - 1;

const DEFAULT_SMOKE_COLOR = new THREE.Color(0xf2f5f9);
const _scratchBurstPos = new THREE.Vector3();
const _scratchBlowoutDir = new THREE.Vector3();
const _scratchOffset = new THREE.Vector3();
const _scratchDir = new THREE.Vector3();
const _scratchPos = new THREE.Vector3();
const _scratchVel = new THREE.Vector3();
const _scratchLobeCenter = new THREE.Vector3();
const _scratchJitter = new THREE.Vector3();

export class SmokeSystem {
  constructor(sceneManager, options = {}) {
    this.atmosphereManager = atmosphereManager;
    this.scene = sceneManager.instance;
    this.quality = renderingConfig.smoke?.quality ?? 'medium';
    this.density = renderingConfig.smoke?.density ?? 1.0;
    this.windSpeed = renderingConfig.wind?.speed ?? renderingConfig.smoke?.windSpeed ?? 1.0;
    this.windDirection = renderingConfig.wind?.direction ?? renderingConfig.smoke?.windDirection ?? 25;
    this.unlimited = Boolean(renderingConfig.smoke?.unlimited);
    this.lifespanMultiplier = renderingConfig.smoke?.lifespanMultiplier ?? 1.0;
    this.activePuffCount = 0;
    this.activeLaunchCount = 0;
    this.activeAerialCount = 0;
    this.updateCapacities();

    const isTestEnv = (
      typeof process !== 'undefined'
      && (process.env?.VITEST || process.env?.NODE_ENV === 'test')
    ) || (typeof window === 'undefined');

    this.useGpuSimulation = options.useGpuSimulation !== undefined
      ? Boolean(options.useGpuSimulation)
      : (!isTestEnv && Boolean(renderingConfig.smoke?.gpuSimulation ?? true));

    const maxGpuSmoke = renderingConfig.smoke?.maxGpuParticles
      ?? FIREWORK_CONFIG.SMOKE?.maxGpuParticles
      ?? 35000;
    this.maxGpuSmokeParticles = maxGpuSmoke;
    this.allocatedCapacity = Math.max(BUFFER_CAPACITY, maxGpuSmoke);

    // Contiguous GPU Ring-Buffer with reserved logical launch/aerial quotas
    this.gpuCursor = 0;
    this.gpuParticleCount = 0;
    this.gpuDirtyMin = -1;
    this.gpuDirtyMax = -1;
    this.gpuDirtyWrapped = false;
    this.maxAliveExpiryTime = -Infinity;
    this.currentTime = 0;

    // O(1) Time-Bucketed Occupancy Rings (per category) for Zero-Popping & Pressure-Driven Spawn LOD
    this.expiryBuckets = new Int32Array(EXPIRY_BUCKET_COUNT);
    this.launchExpiryBuckets = new Int32Array(EXPIRY_BUCKET_COUNT);
    this.aerialExpiryBuckets = new Int32Array(EXPIRY_BUCKET_COUNT);
    this.liveGpuCount = 0;
    this.liveLaunchGpuCount = 0;
    this.liveAerialGpuCount = 0;
    this.lastSweptBucket = 0;
    this.slotExpiryBucket = new Int32Array(this.allocatedCapacity);
    this.slotExpiryBucket.fill(-1);
    this.slotCategory = new Uint8Array(this.allocatedCapacity);
    this.slotOriginType = new Uint8Array(this.allocatedCapacity); // 0 = general/launch, 1 = burst-smoke / smoke-trail
    this.slotMergeCount = new Uint8Array(this.allocatedCapacity);
    this.slotDissolving = new Uint8Array(this.allocatedCapacity);
    this.slotContributed = this.slotDissolving;
    this.slotBaseLife = new Float32Array(this.allocatedCapacity);
    this.spatialHash = new Map();
    this.midAirHash = new Map();
    this.midAirConsolidationTimer = 0;
    this.midAirMergeCount = 0;

    // Tier-3 CPU-Managed Macro Smoke Canopy (Instanced Billboard Quads with Per-Pixel Volumetric Lighting)
    const macroCfg = FIREWORK_CONFIG.SMOKE?.macroCanopy;
    const rawMacroMode = options.macroCanopyMode
      ?? (options.macroCanopy === false
        ? 'off'
        : (options.macroCanopy === true
          ? 'always'
          : (renderingConfig.smoke?.macroMode
            ?? (macroCfg?.enabled === false
              ? 'off'
              : (macroCfg?.pressureGate?.defaultMode ?? 'always')))));
    this.macroCanopyMode = this.normalizeMacroCanopyMode(rawMacroMode);
    this.macroCanopyEnabled = this.macroCanopyMode !== 'off';
    this.maxGeneralMacroClouds = macroCfg?.maxClouds ?? 30;
    this.maxBurstTrailMacroClouds = macroCfg?.maxBurstTrailClouds ?? 45;
    this.maxLaunchMacroClouds = macroCfg?.maxLaunchClouds ?? 18;
    this.maxMacroClouds = this.maxGeneralMacroClouds
      + this.maxBurstTrailMacroClouds
      + this.maxLaunchMacroClouds;
    this.macroClouds = [];
    this.macroPromotionCount = 0;
    this.overflowMacroAbsorbCount = 0;
    this.macroSpawnInterceptCount = 0;
    this._macroSpawnAccumulator = 0;
    this._macroSpawnRateEma = 0;
    this._macroAutoGateActive = false;
    this._macroAutoExitTimer = 0;
    this.spatialCoalescenceEnabled = options.spatialCoalescence !== undefined
      ? Boolean(options.spatialCoalescence)
      : Boolean(FIREWORK_CONFIG.SMOKE?.spatialCoalescence?.enabled ?? true);

    this.smokeTexture = this.createSmokeTexture();
    this.puffs = [];
    this.eventSubscriptions = [];

    // Huong gio mac dinh (tinh theo windDirection va windSpeed)
    this.baseWind = new THREE.Vector3();
    this.currentWind = new THREE.Vector3();
    this.updateWindVectors();

    // Pre-allocated Float32Array ring buffers to eliminate GC pauses
    this.positionsArray = new Float32Array(this.allocatedCapacity * 3);
    this.velocitiesArray = new Float32Array(this.allocatedCapacity * 3);
    this.colorsArray = new Float32Array(this.allocatedCapacity * 3);
    this.sizesArray = new Float32Array(this.allocatedCapacity);
    this.opacitiesArray = new Float32Array(this.allocatedCapacity);
    this.seedsArray = new Float32Array(this.allocatedCapacity);
    this.lifeDataArray = new Float32Array(this.allocatedCapacity * 4);
    this.smokeParamsArray = new Float32Array(this.allocatedCapacity * 4);
    this.isLaunchArray = new Float32Array(this.allocatedCapacity);
    this.priorityArray = new Uint8Array(this.allocatedCapacity);

    this.lifeDataArray.fill(-999999.0);

    this.smokeGeometry = new THREE.BufferGeometry();

    this.positionsAttr = new THREE.BufferAttribute(
      this.positionsArray,
      3
    );
    this.positionsAttr.setUsage(THREE.DynamicDrawUsage);
    this.smokeGeometry.setAttribute(
      'position',
      this.positionsAttr
    );

    this.velocitiesAttr = new THREE.BufferAttribute(
      this.velocitiesArray,
      3
    );
    this.velocitiesAttr.setUsage(THREE.DynamicDrawUsage);
    this.smokeGeometry.setAttribute(
      'aVelocity',
      this.velocitiesAttr
    );

    this.colorsAttr = new THREE.BufferAttribute(
      this.colorsArray,
      3
    );
    this.colorsAttr.setUsage(THREE.DynamicDrawUsage);
    this.smokeGeometry.setAttribute(
      'color',
      this.colorsAttr
    );

    this.sizesAttr = new THREE.BufferAttribute(
      this.sizesArray,
      1
    );
    this.sizesAttr.setUsage(THREE.DynamicDrawUsage);
    this.smokeGeometry.setAttribute(
      'aSize',
      this.sizesAttr
    );

    this.opacitiesAttr = new THREE.BufferAttribute(
      this.opacitiesArray,
      1
    );
    this.opacitiesAttr.setUsage(THREE.DynamicDrawUsage);
    this.smokeGeometry.setAttribute(
      'aOpacity',
      this.opacitiesAttr
    );

    this.seedsAttr = new THREE.BufferAttribute(
      this.seedsArray,
      1
    );
    this.seedsAttr.setUsage(THREE.DynamicDrawUsage);
    this.smokeGeometry.setAttribute(
      'aSeed',
      this.seedsAttr
    );

    this.lifeDataAttr = new THREE.BufferAttribute(
      this.lifeDataArray,
      4
    );
    this.lifeDataAttr.setUsage(THREE.DynamicDrawUsage);
    this.smokeGeometry.setAttribute(
      'aLifeData',
      this.lifeDataAttr
    );

    this.smokeParamsAttr = new THREE.BufferAttribute(
      this.smokeParamsArray,
      4
    );
    this.smokeParamsAttr.setUsage(THREE.DynamicDrawUsage);
    this.smokeGeometry.setAttribute(
      'aSmokeParams',
      this.smokeParamsAttr
    );

    this.isLaunchAttr = new THREE.BufferAttribute(
      this.isLaunchArray,
      1
    );
    this.isLaunchAttr.setUsage(THREE.DynamicDrawUsage);
    this.smokeGeometry.setAttribute(
      'aIsLaunch',
      this.isLaunchAttr
    );

    this.smokeUniforms = {
      uTime: {
        value: 0
      },
      uGpuSim: {
        value: this.useGpuSimulation ? 1.0 : 0.0
      },
      uWind: {
        value: this.currentWind
      },
      uActiveLightCount: {
        value: 0.0
      },
      uVolumetricScattering: {
        value: this.quality === 'low' ? 0.0 : 1.0
      },
      uLightPositions: {
        value: [
          new THREE.Vector3(0, 100, 0),
          new THREE.Vector3(0, 100, 0),
          new THREE.Vector3(0, 100, 0),
          new THREE.Vector3(0, 100, 0)
        ]
      },
      uLightColors: {
        value: [
          new THREE.Color(0x000000),
          new THREE.Color(0x000000),
          new THREE.Color(0x000000),
          new THREE.Color(0x000000)
        ]
      },
      uLightIntensities: {
        value: new Float32Array(MAX_SMOKE_LIGHTS)
      },
      uLightRadii: {
        value: new Float32Array([
          650.0,
          650.0,
          650.0,
          650.0
        ])
      },
      uFlashPos: {
        value: new THREE.Vector3(0, 100, 0)
      },
      uFlashColor: {
        value: new THREE.Color(0x000000)
      },
      uFlashIntensity: {
        value: 0.0
      },
      uFlashRadius: {
        value: 650.0
      },
      uSmokeTintStrength: {
        value: FIREWORK_CONFIG.SMOKE?.lighting?.tintStrength ?? 0.28
      },
      uSmokeProximityExponent: {
        value: FIREWORK_CONFIG.SMOKE?.lighting?.proximityExponent ?? 2.8
      }
    };

    // Pre-allocated slot match scratch flags for zero-allocation temporal light smoothing
    this._matchedMultiSlotFlags = new Uint8Array(MAX_SMOKE_LIGHTS);
    this._matchedMultiInFlags = new Uint8Array(MAX_SMOKE_LIGHTS);
    this._matchedParticleSlotFlags = new Uint8Array(8);
    this._matchedParticleInFlags = new Uint8Array(8);

    this.smokeMaterial = new THREE.PointsMaterial({
      map: this.smokeTexture,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.NormalBlending,
      vertexColors: true
    });

    // Custom GLSL shader with per-point size, opacity, atmospheric haze, and dynamic multi-burst illumination
    this.smokeMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.smokeUniforms.uTime;
      shader.uniforms.uGpuSim = this.smokeUniforms.uGpuSim;
      shader.uniforms.uWind = this.smokeUniforms.uWind;
      shader.uniforms.uActiveLightCount = this.smokeUniforms.uActiveLightCount;
      shader.uniforms.uVolumetricScattering = this.smokeUniforms.uVolumetricScattering;
      shader.uniforms.uLightPositions = this.smokeUniforms.uLightPositions;
      shader.uniforms.uLightColors = this.smokeUniforms.uLightColors;
      shader.uniforms.uLightIntensities = this.smokeUniforms.uLightIntensities;
      shader.uniforms.uLightRadii = this.smokeUniforms.uLightRadii;
      shader.uniforms.uFlashPos = this.smokeUniforms.uFlashPos;
      shader.uniforms.uFlashColor = this.smokeUniforms.uFlashColor;
      shader.uniforms.uFlashIntensity = this.smokeUniforms.uFlashIntensity;
      shader.uniforms.uFlashRadius = this.smokeUniforms.uFlashRadius;
      shader.uniforms.uSmokeTintStrength = this.smokeUniforms.uSmokeTintStrength;
      shader.uniforms.uSmokeProximityExponent = this.smokeUniforms.uSmokeProximityExponent;

      shader.vertexShader = `
        uniform float uTime;
        uniform float uGpuSim;
        uniform vec3 uWind;
        attribute vec3 aVelocity;
        attribute vec4 aLifeData;
        attribute vec4 aSmokeParams;
        attribute float aIsLaunch;
        attribute float aSize;
        attribute float aOpacity;
        attribute float aSeed;
        varying float vOpacity;
        varying float vSeed;
        varying vec3 vWorldPos;
        varying float vGpuIsDead;
        varying float vLifeProgress;
      ` + shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vGpuIsDead = 0.0;
        vLifeProgress = 0.0;
        if (uGpuSim > 0.5) {
          float birthTime = aLifeData.x;
          float life = aLifeData.y;
          float age = uTime - birthTime;

          if (age < 0.0 || age >= life) {
            transformed = vec3(0.0, -99999.0, 0.0);
            vGpuIsDead = 1.0;
            vOpacity = 0.0;
            vLifeProgress = 1.0;
          } else {
            float driftDelay = aLifeData.z;
            float seed = aLifeData.w;
            float growth = aSmokeParams.y;
            float dragScale = max(0.001, aSmokeParams.z);
            float buoyancy = aSmokeParams.w;

            float k = max(0.001, dragScale);
            float dragFactor = (1.0 - exp(-k * age)) / k;

            vec3 calculatedPos = position + aVelocity * dragFactor;
            calculatedPos.y += (buoyancy / k) * (age - dragFactor);

            float windActive = step(driftDelay, age);
            float windAge = max(0.0, age - driftDelay);
            float windShear = 0.78 + 0.44 * seed;
            calculatedPos.x += uWind.x * windShear * windAge * 0.72;
            calculatedPos.z += uWind.z * windShear * windAge * 0.72;
            calculatedPos.y += uWind.y * windAge * 0.50;

            float horizontalWindSpeed = length(uWind.xz);
            calculatedPos.y += horizontalWindSpeed * 0.25 * windAge * 0.50 * aIsLaunch;

            float turbPhase = seed * 6.2831853;
            float turbFreq = 1.0 + fract(seed * 13.37) * 0.8;
            float turbWave = sin(age * turbFreq + turbPhase);
            float turbWaveZ = cos(age * turbFreq * 1.1 + turbPhase);
            calculatedPos.x += turbWave * 0.45 * min(age, 2.5);
            calculatedPos.z += turbWaveZ * 0.45 * min(age, 2.5);
            calculatedPos.y += turbWave * 0.18 * min(age, 2.5);

            float tRatio = clamp(age / life, 0.0, 1.0);
            float disp = mix(0.05, 0.35 + 1.2 * tRatio, windActive);
            float dispAngle = seed * 6.2831853;
            vec2 dispDir = vec2(cos(dispAngle), sin(dispAngle));
            calculatedPos.x += dispDir.x * disp * age * 0.18;
            calculatedPos.z += dispDir.y * disp * age * 0.18;

            transformed = calculatedPos;

            float isDelayActive = step(age, driftDelay) * step(0.001, driftDelay);
            float growthCurve = pow(tRatio, 0.55);
            float growthScale = mix(
              1.0 + growth * growthCurve * 0.45,
              1.0 + growth * 0.15 * (age / max(0.001, driftDelay)),
              isDelayActive
            );

            vWorldPos = transformed;
            vSeed = seed;
            vLifeProgress = tRatio;

            float fade = max(0.0, 1.0 - tRatio);
            float expansionThinned = 1.0 / sqrt(max(1.0, growthScale * 0.25));
            vOpacity = fade * fade * aOpacity * expansionThinned;
          }
        } else {
          vWorldPos = position;
          vSeed = aSeed;
          vOpacity = aOpacity;
          vLifeProgress = clamp(1.0 - aOpacity * 3.0, 0.0, 1.0);
        }
        `
      ).replace(
        'gl_PointSize = size;',
        `
        if (uGpuSim > 0.5) {
          if (vGpuIsDead > 0.5) {
            gl_PointSize = 0.0;
          } else {
            float seed = aLifeData.w;
            float age = uTime - aLifeData.x;
            float life = aLifeData.y;
            float tRatio = clamp(age / life, 0.0, 1.0);
            float driftDelay = aLifeData.z;
            float isDelayActive = step(age, driftDelay) * step(0.001, driftDelay);
            float growthCurve = pow(tRatio, 0.55);
            float growthScale = mix(
              1.0 + aSmokeParams.y * growthCurve * 0.45,
              1.0 + aSmokeParams.y * 0.15 * (age / max(0.001, driftDelay)),
              isDelayActive
            );
            float sizeNoise = (fract(seed * 7.13) - 0.5) * 0.12;
            gl_PointSize = aSize * growthScale * (1.0 + sizeNoise);
          }
        } else {
          float sizeNoise = (fract(aSeed * 7.13) - 0.5) * 0.12;
          gl_PointSize = aSize * (1.0 + sizeNoise);
        }
        `
      );

      shader.fragmentShader = `
        #define MAX_LIGHTS 4
        uniform float uTime;
        uniform float uActiveLightCount;
        uniform float uVolumetricScattering;
        uniform vec3 uLightPositions[MAX_LIGHTS];
        uniform vec3 uLightColors[MAX_LIGHTS];
        uniform float uLightIntensities[MAX_LIGHTS];
        uniform float uLightRadii[MAX_LIGHTS];
        uniform vec3 uFlashPos;
        uniform vec3 uFlashColor;
        uniform float uFlashIntensity;
        uniform float uFlashRadius;
        uniform float uSmokeTintStrength;
        uniform float uSmokeProximityExponent;
        varying float vOpacity;
        varying float vSeed;
        varying vec3 vWorldPos;
        varying float vGpuIsDead;
        varying float vLifeProgress;
      ` + shader.fragmentShader.replace(
        '#include <map_particle_fragment>',
        `
        if (vGpuIsDead > 0.5) discard;
        #ifdef USE_MAP
          float angle = vSeed * 6.2831853 + uTime * (0.04 + fract(vSeed * 9.17) * 0.05);
          vec2 centered = gl_PointCoord - vec2(0.5);
          float s = sin(angle);
          float c = cos(angle);
          vec2 rotated = vec2(
            centered.x * c - centered.y * s,
            centered.x * s + centered.y * c
          );

          // Organic harmonic contour warping that softens as the cloud expands and diffuses
          float pAngle = atan(rotated.y, rotated.x);
          float pDist = length(rotated);
          float warpStrength = mix(1.0, 0.45, vLifeProgress);
          float warp = (
            sin(pAngle * 3.0 + vSeed * 11.3 + uTime * 0.22) * 0.11
            + cos(pAngle * 5.0 - vSeed * 7.7 - uTime * 0.16) * 0.07
          ) * warpStrength;
          vec2 warpedCoord = rotated * (1.0 + warp) + vec2(0.5);
          vec4 mapTexel = texture2D( map, warpedCoord );

          // Progressive Radial Diffusion: crisp cauliflower at birth, ultra-soft Gaussian veil as it expands
          float innerEdge = mix(0.36, 0.08, vLifeProgress);
          float edgeCutoff = smoothstep(0.50, innerEdge, pDist * (1.0 + warp * 0.55));

          // Soft Internal Billowing: gentle internal rolling density (0.80..1.0), never punches holes to 0
          vec2 billowUv = rotated * 3.6
            + vec2(vSeed * 17.3, -vSeed * 11.9)
            + vec2(uTime * 0.20, -uTime * 0.14);
          float b1 = sin(billowUv.x + sin(billowUv.y * 1.3 + vSeed * 6.2831)) * 0.5 + 0.5;
          float b2 = cos(billowUv.y * 1.8 - cos(billowUv.x * 1.6 + uTime * 0.30)) * 0.5 + 0.5;
          float billowNoise = b1 * 0.60 + b2 * 0.40;
          float billowDensity = mix(0.80, 1.0, billowNoise);

          mapTexel.a *= edgeCutoff * billowDensity;
          diffuseColor *= mapTexel;
        #endif

        // Troi dem: khoi khong tu phat sang, co mau tram toi mac dinh
        vec3 nightAmbient = diffuseColor.rgb * 0.16;
        vec3 weightedTintSum = vec3(0.0);
        float totalTintWeight = 0.0;
        float totalIllumAccum = 0.0;

        // Pseudo-spherical normal across billboard point sprite
        vec2 centeredP = gl_PointCoord - vec2(0.5);
        float r2 = clamp(dot(centeredP, centeredP) * 4.0, 0.0, 1.0);
        float nz = sqrt(max(0.0, 1.0 - r2));
        float edgeScattering = pow(1.0 - nz, 1.6) * 0.55;
        vec3 viewToSmokeDir = normalize(vWorldPos - cameraPosition);

        int activeLights = int(clamp(uActiveLightCount, 0.0, float(MAX_LIGHTS)));

        if (activeLights > 0) {
          for (int i = 0; i < MAX_LIGHTS; i++) {
            if (i >= activeLights) {
              break;
            }
            float lIntensity = uLightIntensities[i];
            if (lIntensity <= 0.001) {
              continue;
            }

            vec3 lPos = uLightPositions[i];
            vec3 lColor = uLightColors[i];
            float lRadius = max(10.0, uLightRadii[i]);

            vec3 toLight = lPos - vWorldPos;
            float distToLight = length(toLight);
            if (distToLight >= lRadius) {
              continue;
            }

            float lightAtten = clamp(1.0 - distToLight / lRadius, 0.0, 1.0);
            lightAtten = lightAtten * lightAtten;

            vec2 dirToLight2D = normalize(toLight.xz + vec2(0.0001));
            float NdotL = clamp(
              dot(centeredP * 2.0, dirToLight2D) * 0.45 + nz * 0.55 + 0.2,
              0.2,
              1.25
            );

            float scatteringTerm = edgeScattering;
            float phaseFactor = 1.0;
            if (uVolumetricScattering > 0.5) {
              vec3 lightDir3D = toLight / max(distToLight, 0.001);
              // cosTheta: +1 when explosion is behind smoke (silver-lining backlit), -1 when in front
              float cosTheta = dot(viewToSmokeDir, lightDir3D);
              float gFwd = 0.52;
              float hgFwd = (1.0 - gFwd * gFwd) / pow(max(0.08, 1.0 + gFwd * gFwd - 2.0 * gFwd * cosTheta), 1.5);
              float gBack = -0.25;
              float hgBack = (1.0 - gBack * gBack) / pow(max(0.08, 1.0 + gBack * gBack - 2.0 * gBack * cosTheta), 1.5);
              phaseFactor = clamp(0.60 * hgFwd + 0.40 * hgBack, 0.45, 1.65);

              // Self-shadowing optical depth: dense center absorbs backlit energy while ruffled rims glow
              float rimGlow = pow(1.0 - nz, 1.45) * clamp(hgFwd * 0.42, 0.12, 0.85);
              float coreTransmittance = mix(1.0, 0.72 + 0.28 * (1.0 - nz), clamp(cosTheta * 0.5 + 0.5, 0.0, 1.0));
              scatteringTerm = rimGlow;
              NdotL *= coreTransmittance;
            }

            float lightIllum = (NdotL + scatteringTerm) * phaseFactor * lightAtten * lIntensity * 2.35;
            float illumFactor = clamp(lightIllum, 0.0, 1.0);

            // Proximity-dominant weighting: nearest light dominates smoke tint smoothly without hard switching
            float proxWeight = pow(max(0.001, lightAtten), uSmokeProximityExponent) * max(0.05, illumFactor);
            weightedTintSum += lColor * proxWeight;
            totalTintWeight += proxWeight;
            totalIllumAccum += lightIllum;
          }

          if (totalIllumAccum > 0.001) {
            float blendWeight = clamp(totalIllumAccum, 0.0, 1.0);
            vec3 dominantTint = totalTintWeight > 0.0001
              ? (weightedTintSum / totalTintWeight)
              : vec3(1.0);
            // White-dominant smoke illuminated with a subtle tint from the nearest firework
            vec3 illuminatedWhite = diffuseColor.rgb * 1.48;
            vec3 softlyTinted = mix(
              illuminatedWhite,
              illuminatedWhite * (vec3(0.45) + dominantTint * 0.95),
              uSmokeTintStrength
            );
            float energyBoost = 0.88 + min(totalIllumAccum, 1.8) * 0.24;
            diffuseColor.rgb = mix(
              nightAmbient,
              softlyTinted * energyBoost,
              blendWeight
            );
          } else {
            diffuseColor.rgb = nightAmbient;
          }
        } else if (uFlashIntensity > 0.001) {
          // Fallback legacy single-light path
          vec3 toLight = uFlashPos - vWorldPos;
          float distToFlash = length(toLight);
          float flashAtten = clamp(1.0 - distToFlash / uFlashRadius, 0.0, 1.0);
          flashAtten = flashAtten * flashAtten;

          vec2 dirToLight2D = normalize(toLight.xz + vec2(0.0001));
          float NdotL = clamp(
            dot(centeredP * 2.0, dirToLight2D) * 0.45 + nz * 0.55 + 0.2,
            0.2,
            1.25
          );

          float totalIllum = (NdotL + edgeScattering) * flashAtten * uFlashIntensity * 2.5;
          float maxChan = max(uFlashColor.r, max(uFlashColor.g, uFlashColor.b));
          float minChan = min(uFlashColor.r, min(uFlashColor.g, uFlashColor.b));
          float colorSat = (maxChan > 0.001) ? ((maxChan - minChan) / maxChan) : 0.0;

          vec3 illuminatedWhite = diffuseColor.rgb * 1.45;
          float dyeRatio = clamp(0.35 + colorSat * 0.60, 0.35, 0.95);
          vec3 dyedColor = mix(
            illuminatedWhite,
            uFlashColor * 1.85,
            dyeRatio
          );

          float illumFactor = clamp(totalIllum, 0.0, 1.0);
          diffuseColor.rgb = mix(
            nightAmbient,
            dyedColor,
            illumFactor
          );
          diffuseColor.rgb += dyedColor * (max(0.0, totalIllum - 1.0) * 0.35);
        } else {
          diffuseColor.rgb = nightAmbient;
        }
        `
      ).replace(
        'vec4 diffuseColor = vec4( diffuse, opacity );',
        `
        vec4 diffuseColor = vec4( diffuse, opacity * vOpacity );
        `
      );
    };

    this.smokePoints = new THREE.Points(
      this.smokeGeometry,
      this.smokeMaterial
    );
    this.smokePoints.frustumCulled = false;
    this.scene.add(this.smokePoints);

    this.initMacroCanopyMesh();

    this.setupEventListeners();
  }

  initMacroCanopyMesh() {
    const maxClouds = this.maxMacroClouds;
    const basePlane = new THREE.PlaneGeometry(1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = basePlane.index;
    geo.attributes.position = basePlane.attributes.position;
    geo.attributes.uv = basePlane.attributes.uv;

    this.macroCenterArray = new Float32Array(maxClouds * 3);
    this.macroColorArray = new Float32Array(maxClouds * 3);
    // x = scale, y = opacity, z = rotation, w = seed
    this.macroDataArray = new Float32Array(maxClouds * 4);

    this.macroCenterAttr = new THREE.InstancedBufferAttribute(this.macroCenterArray, 3);
    this.macroColorAttr = new THREE.InstancedBufferAttribute(this.macroColorArray, 3);
    this.macroDataAttr = new THREE.InstancedBufferAttribute(this.macroDataArray, 4);

    geo.setAttribute('aMacroCenter', this.macroCenterAttr);
    geo.setAttribute('aMacroColor', this.macroColorAttr);
    geo.setAttribute('aMacroData', this.macroDataAttr);
    geo.instanceCount = 0;

    const mc = FIREWORK_CONFIG.SMOKE?.macroCanopy;
    const shapeCfg = mc?.shape || {};
    const distCfg = mc?.disturbance || {};
    const pLightCfg = mc?.particleLighting || {};
    const maxDisturbances = 8;
    const maxParticleLights = 8;

    this.macroDisturbances = [];
    this.macroDisturbancePosUniform = Array.from(
      { length: maxDisturbances },
      () => new THREE.Vector4(0, 0, 0, 0)
    );
    this.macroDisturbanceMetaUniform = Array.from(
      { length: maxDisturbances },
      () => new THREE.Vector4(0, 0, 0, 0)
    );
    this.macroParticleLightCountUniform = { value: 0.0 };
    this.macroParticleLightPosUniform = Array.from(
      { length: maxParticleLights },
      () => new THREE.Vector4(0, 0, 0, 0)
    );
    this.macroParticleLightColorUniform = Array.from(
      { length: maxParticleLights },
      () => new THREE.Vector4(0, 0, 0, 0)
    );

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.NormalBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: this.smokeTexture },
        uTime: this.smokeUniforms.uTime,
        uWind: this.smokeUniforms.uWind,
        uActiveLightCount: this.smokeUniforms.uActiveLightCount,
        uVolumetricScattering: this.smokeUniforms.uVolumetricScattering,
        uLightPositions: this.smokeUniforms.uLightPositions,
        uLightColors: this.smokeUniforms.uLightColors,
        uLightIntensities: this.smokeUniforms.uLightIntensities,
        uLightRadii: this.smokeUniforms.uLightRadii,
        uFlashPos: this.smokeUniforms.uFlashPos,
        uFlashColor: this.smokeUniforms.uFlashColor,
        uFlashIntensity: this.smokeUniforms.uFlashIntensity,
        uFlashRadius: this.smokeUniforms.uFlashRadius,
        uShapeAspectX: {
          value: new THREE.Vector2(
            shapeCfg.aspectXMin ?? 1.28,
            shapeCfg.aspectXMax ?? 1.72
          )
        },
        uShapeAspectY: {
          value: new THREE.Vector2(
            shapeCfg.aspectYMin ?? 0.76,
            shapeCfg.aspectYMax ?? 1.04
          )
        },
        uShapeWindShear: { value: shapeCfg.windShearStrength ?? 0.24 },
        uShapeParams: {
          value: new THREE.Vector2(
            shapeCfg.lobeSpread ?? 0.17,
            shapeCfg.detailWarpStrength ?? 0.14
          )
        },
        uEdgeCarve: {
          value: new THREE.Vector2(
            shapeCfg.edgeCarveMin ?? 0.14,
            shapeCfg.edgeCarveMax ?? 0.72
          )
        },
        uDisturbanceUvPush: { value: distCfg.uvPushStrength ?? 0.24 },
        uDisturbancePos: { value: this.macroDisturbancePosUniform },
        uDisturbanceMeta: { value: this.macroDisturbanceMetaUniform },
        uParticleLightCount: this.macroParticleLightCountUniform,
        uParticleLightDye: { value: pLightCfg.dyeStrength ?? 1.95 },
        uParticleLightPos: { value: this.macroParticleLightPosUniform },
        uParticleLightColor: { value: this.macroParticleLightColorUniform },
        uSmokeTintStrength: this.smokeUniforms.uSmokeTintStrength,
        uSmokeProximityExponent: this.smokeUniforms.uSmokeProximityExponent
      },
      vertexShader: /* glsl */ `
        attribute vec3 aMacroCenter;
        attribute vec3 aMacroColor;
        attribute vec4 aMacroData;

        uniform vec3 uWind;
        uniform vec2 uShapeAspectX;
        uniform vec2 uShapeAspectY;
        uniform float uShapeWindShear;

        varying vec2 vUv;
        varying vec3 vColor;
        varying float vOpacity;
        varying float vSeed;
        varying vec3 vWorldPos;
        varying vec3 vCamRight;
        varying vec3 vCamUp;

        void main() {
          vUv = uv;
          vColor = aMacroColor;
          vOpacity = aMacroData.y;
          vSeed = aMacroData.w;

          // Anisotropic wind-sheared camera-facing billboard (breaks circular symmetry)
          vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
          vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          vCamRight = camRight;
          vCamUp = camUp;

          float h1 = fract(sin(vSeed * 127.1 + 1.3) * 43758.5453);
          float h2 = fract(sin(vSeed * 269.5 + 4.7) * 43758.5453);
          float aspectX = mix(uShapeAspectX.x, uShapeAspectX.y, h1);
          float aspectY = mix(uShapeAspectY.x, uShapeAspectY.y, h2);

          vec2 shapedPos = vec2(position.x * aspectX, position.y * aspectY);
          float windAlongRight = clamp(dot(uWind, camRight) * 0.03, -0.45, 0.45);
          shapedPos.x += shapedPos.y * windAlongRight * uShapeWindShear;

          float rot = aMacroData.z;
          float c = cos(rot);
          float s = sin(rot);
          vec2 rotPos = vec2(
            shapedPos.x * c - shapedPos.y * s,
            shapedPos.x * s + shapedPos.y * c
          );
          vec3 worldPos = aMacroCenter + (camRight * rotPos.x + camUp * rotPos.y) * aMacroData.x;
          vWorldPos = worldPos;
          gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        #define MAX_LIGHTS 4
        #define MAX_DISTURBANCES 8
        #define MAX_PARTICLE_LIGHTS 8
        uniform sampler2D uMap;
        uniform float uTime;
        uniform float uActiveLightCount;
        uniform float uVolumetricScattering;
        uniform vec3 uLightPositions[MAX_LIGHTS];
        uniform vec3 uLightColors[MAX_LIGHTS];
        uniform float uLightIntensities[MAX_LIGHTS];
        uniform float uLightRadii[MAX_LIGHTS];
        uniform vec3 uFlashPos;
        uniform vec3 uFlashColor;
        uniform float uFlashIntensity;
        uniform float uFlashRadius;
        uniform float uSmokeTintStrength;
        uniform float uSmokeProximityExponent;
        uniform vec2 uShapeParams;
        uniform vec2 uEdgeCarve;
        uniform float uDisturbanceUvPush;
        uniform vec4 uDisturbancePos[MAX_DISTURBANCES];
        uniform vec4 uDisturbanceMeta[MAX_DISTURBANCES];
        uniform float uParticleLightCount;
        uniform float uParticleLightDye;
        uniform vec4 uParticleLightPos[MAX_PARTICLE_LIGHTS];
        uniform vec4 uParticleLightColor[MAX_PARTICLE_LIGHTS];
        uniform float uSmokeTintStrength;
        uniform float uSmokeProximityExponent;

        varying vec2 vUv;
        varying vec3 vColor;
        varying float vOpacity;
        varying float vSeed;
        varying vec3 vWorldPos;
        varying vec3 vCamRight;
        varying vec3 vCamUp;

        float hash11(float p) {
          return fract(sin(p * 127.1) * 43758.5453123);
        }

        float evalLobe(vec2 p, vec2 center, vec2 radii) {
          vec2 q = (p - center) / radii;
          float d2 = dot(q, q);
          return exp(-d2 * 1.85);
        }

        void main() {
          if (vOpacity <= 0.001) discard;

          vec2 centered = vUv - vec2(0.5);
          // Quad-edge safety envelope: guarantees 0% square clipping even under strong warp or tearing
          vec2 edgeAbs = abs(centered);
          float quadEdgeMask = smoothstep(0.495, 0.32, max(edgeAbs.x, edgeAbs.y));
          if (quadEdgeMask <= 0.002) discard;

          // Shockwave blast & rocket pierce tearing in true 3D world space
          vec2 tearUvOffset = vec2(0.0);
          float tearCarve = 0.0;
          for (int dIdx = 0; dIdx < MAX_DISTURBANCES; dIdx++) {
            vec4 dPos = uDisturbancePos[dIdx];
            vec4 dMeta = uDisturbanceMeta[dIdx];
            float dStrength = dMeta.y;
            if (dStrength <= 0.001 || dPos.w <= 0.5) continue;

            vec3 toPixel = vWorldPos - dPos.xyz;
            float dist3D = length(toPixel);
            float prog = clamp(dMeta.x, 0.0, 1.0);
            float isLaunch = dMeta.z;
            float effRadius = dPos.w * (isLaunch > 0.5
              ? (0.65 + 0.55 * prog)
              : (0.42 + 0.78 * smoothstep(0.0, 0.65, prog))
            );
            if (dist3D < effRadius) {
              float falloff = clamp(1.0 - dist3D / effRadius, 0.0, 1.0);
              float smoothFalloff = pow(falloff, 1.35);
              vec2 push2D = vec2(dot(toPixel, vCamRight), dot(toPixel, vCamUp));
              float pushLen = length(push2D);
              vec2 pushDir = pushLen > 0.001 ? (push2D / pushLen) : vec2(0.0, 1.0);
              tearUvOffset -= pushDir * smoothFalloff * dStrength * uDisturbanceUvPush;
              tearCarve += smoothFalloff * dStrength * (isLaunch > 0.5 ? 0.88 : 1.08);
            }
          }

          vec2 samplePos = centered + tearUvOffset;

          // Asymmetric 4-lobe organic cloud silhouette derived deterministically from vSeed
          float spread = uShapeParams.x;
          float a0 = vSeed * 6.283185;
          vec2 o1 = vec2(cos(a0), sin(a0) * 0.55) * (spread * (0.55 + 0.45 * hash11(vSeed + 1.1)));
          vec2 o2 = vec2(cos(a0 + 2.15), sin(a0 + 2.15) * 0.55) * (spread * (0.65 + 0.35 * hash11(vSeed + 2.3)));
          vec2 o3 = vec2(cos(a0 + 4.25), sin(a0 + 4.25) * 0.55) * (spread * (0.50 + 0.50 * hash11(vSeed + 3.7)));
          vec2 o4 = vec2((hash11(vSeed + 5.1) - 0.5) * spread * 1.4, -spread * 0.25);

          float lobeMask = 0.0;
          lobeMask = max(lobeMask, evalLobe(samplePos, o1, vec2(0.27, 0.22)));
          lobeMask = max(lobeMask, evalLobe(samplePos, o2, vec2(0.24, 0.19)) * 0.92);
          lobeMask = max(lobeMask, evalLobe(samplePos, o3, vec2(0.22, 0.18)) * 0.85);
          lobeMask = max(lobeMask, evalLobe(samplePos, o4, vec2(0.29, 0.20)) * 0.90);

          // Dual-tap uMap domain warp for ragged wispy edges (fill-rate friendly)
          vec2 detailUv = fract(
            samplePos * 1.45
            + vec2(vSeed * 3.7 + uTime * 0.022, -vSeed * 2.9 - uTime * 0.015)
          );
          vec4 detailTex = texture2D(uMap, detailUv);
          vec2 warpVec = (detailTex.rg - vec2(0.5)) * uShapeParams.y;
          vec2 mainUv = clamp(samplePos + warpVec + vec2(0.5), 0.0, 1.0);
          vec4 tex = texture2D(uMap, mainUv);

          // Subtle low-cost internal wisp modulation
          vec2 billowUv = samplePos * 3.2 + vec2(vSeed * 17.3 + uTime * 0.09, -vSeed * 11.9 - uTime * 0.06);
          float b1 = sin(billowUv.x + sin(billowUv.y * 1.4 + vSeed * 6.2831)) * 0.5 + 0.5;
          float b2 = cos(billowUv.y * 1.6 - cos(billowUv.x * 1.3 + uTime * 0.14)) * 0.5 + 0.5;
          float wispMod = mix(0.68, 1.12, b1 * 0.55 + b2 * 0.45);

          float rawDensity = lobeMask
            * mix(0.52, 1.24, tex.a)
            * mix(0.65, 1.18, detailTex.a)
            * wispMod
            - tearCarve * mix(0.72, 1.35, detailTex.a);

          float shapedAlpha = smoothstep(uEdgeCarve.x, uEdgeCarve.y, rawDensity);
          float alpha = shapedAlpha * quadEdgeMask * vOpacity;
          if (alpha <= 0.002) discard;

          vec3 baseRgb = vColor * tex.rgb;
          vec3 nightAmbient = baseRgb * 0.14;
          vec3 weightedTintSum = vec3(0.0);
          float totalTintWeight = 0.0;
          float totalIllumAccum = 0.0;

          float r2 = clamp(dot(centered, centered) * 4.0, 0.0, 1.0);
          float nz = sqrt(max(0.0, 1.0 - r2));
          float edgeScattering = pow(1.0 - nz, 1.5) * 0.52;
          vec3 viewToSmokeDir = normalize(vWorldPos - cameraPosition);

          int activeLights = int(clamp(uActiveLightCount, 0.0, float(MAX_LIGHTS)));
          for (int i = 0; i < MAX_LIGHTS; i++) {
            if (i >= activeLights) break;
            float lIntensity = uLightIntensities[i];
            if (lIntensity <= 0.001) continue;

            vec3 lPos = uLightPositions[i];
            vec3 lColor = uLightColors[i];
            float lRadius = max(10.0, uLightRadii[i] * 1.15);

            vec3 toLight = lPos - vWorldPos;
            float distToLight = length(toLight);
            if (distToLight >= lRadius) continue;

            float lightAtten = clamp(1.0 - distToLight / lRadius, 0.0, 1.0);
            lightAtten = lightAtten * lightAtten;

            vec2 dirToLight2D = normalize(toLight.xz + vec2(0.0001));
            float NdotL = clamp(
              dot(centered * 2.0, dirToLight2D) * 0.45 + nz * 0.55 + 0.2,
              0.2,
              1.25
            );

            float scatteringTerm = edgeScattering;
            float phaseFactor = 1.0;
            if (uVolumetricScattering > 0.5) {
              vec3 lightDir3D = toLight / max(distToLight, 0.001);
              float cosTheta = dot(viewToSmokeDir, lightDir3D);
              float gFwd = 0.52;
              float hgFwd = (1.0 - gFwd * gFwd) / pow(max(0.08, 1.0 + gFwd * gFwd - 2.0 * gFwd * cosTheta), 1.5);
              float gBack = -0.25;
              float hgBack = (1.0 - gBack * gBack) / pow(max(0.08, 1.0 + gBack * gBack - 2.0 * gBack * cosTheta), 1.5);
              phaseFactor = clamp(0.60 * hgFwd + 0.40 * hgBack, 0.45, 1.65);

              float rimGlow = pow(1.0 - nz, 1.45) * clamp(hgFwd * 0.42, 0.12, 0.85);
              float coreTransmittance = mix(1.0, 0.72 + 0.28 * (1.0 - nz), clamp(cosTheta * 0.5 + 0.5, 0.0, 1.0));
              scatteringTerm = rimGlow;
              NdotL *= coreTransmittance;
            }

            float lightIllum = (NdotL + scatteringTerm) * phaseFactor * lightAtten * lIntensity * 2.25;
            float illumFactor = clamp(lightIllum, 0.0, 1.0);
            float proxWeight = pow(max(0.001, lightAtten), uSmokeProximityExponent) * max(0.05, illumFactor);
            weightedTintSum += lColor * proxWeight;
            totalTintWeight += proxWeight;
            totalIllumAccum += lightIllum;
          }

          // Local firework particle illumination (rising launch shells + stable burst star centroids)
          int activeParticleLights = int(clamp(uParticleLightCount, 0.0, float(MAX_PARTICLE_LIGHTS)));
          for (int pIdx = 0; pIdx < MAX_PARTICLE_LIGHTS; pIdx++) {
            if (pIdx >= activeParticleLights) break;
            vec4 plPos = uParticleLightPos[pIdx];
            vec4 plCol = uParticleLightColor[pIdx];
            float plIntensity = plCol.w;
            if (plIntensity <= 0.001 || plPos.w <= 1.0) continue;

            vec3 toPl = plPos.xyz - vWorldPos;
            float distPl = length(toPl);
            if (distPl >= plPos.w) continue;

            float plAtten = clamp(1.0 - distPl / plPos.w, 0.0, 1.0);
            plAtten = plAtten * plAtten;
            float plNdotL = clamp(nz * 0.65 + 0.35 + edgeScattering * 0.85, 0.25, 1.4);
            float plIllum = plNdotL * plAtten * plIntensity * uParticleLightDye;
            float plFactor = clamp(plIllum, 0.0, 1.0);

            float proxWeight = pow(max(0.001, plAtten), uSmokeProximityExponent) * max(0.05, plFactor) * 1.15;
            weightedTintSum += plCol.rgb * proxWeight;
            totalTintWeight += proxWeight;
            totalIllumAccum += plIllum;
          }

          vec3 finalRgb = nightAmbient;
          if (totalIllumAccum > 0.001) {
            float blendWeight = clamp(totalIllumAccum, 0.0, 1.0);
            vec3 dominantTint = totalTintWeight > 0.0001
              ? (weightedTintSum / totalTintWeight)
              : vec3(1.0);
            vec3 illuminatedWhite = baseRgb * 1.48;
            vec3 softlyTinted = mix(
              illuminatedWhite,
              illuminatedWhite * (vec3(0.45) + dominantTint * 0.95),
              uSmokeTintStrength
            );
            float energyBoost = 0.88 + min(totalIllumAccum, 1.8) * 0.24;
            finalRgb = mix(nightAmbient, softlyTinted * energyBoost, blendWeight);
          }

          if (uFlashIntensity > 0.001) {
            vec3 toFlash = uFlashPos - vWorldPos;
            float fDist = length(toFlash);
            float fRad = max(10.0, uFlashRadius * 1.15);
            if (fDist < fRad) {
              float fAtten = clamp(1.0 - fDist / fRad, 0.0, 1.0);
              fAtten = fAtten * fAtten * uFlashIntensity * 1.0;
              vec3 flashWhite = mix(baseRgb * 1.35, uFlashColor * 1.35, uSmokeTintStrength);
              finalRgb += flashWhite * fAtten * 0.45;
            }
          }

          gl_FragColor = vec4(finalRgb, alpha);
        }
      `
    });

    this.macroCanopyGeometry = geo;
    this.macroCanopyMaterial = mat;
    this.macroCanopyMesh = new THREE.Mesh(geo, mat);
    this.macroCanopyMesh.frustumCulled = false;
    this.macroCanopyMesh.renderOrder = -2;
    this.macroCanopyMesh.layers.enable(LAYER_REFLECTION);
    this.scene.add(this.macroCanopyMesh);
  }

  getMacroWindDispersion() {
    const mc = FIREWORK_CONFIG.SMOKE?.macroCanopy;
    const disperseFactor = mc?.windDisperseFactor ?? 0.18;
    const windMag = Math.hypot(this.currentWind.x, this.currentWind.z);
    // Normalize horizontal wind magnitude (~0 at calm, ~1 at moderate 10 m/s, ~2+ at strong wind)
    const windNorm = Math.max(0.0, windMag / 10.0);
    return {
      opacityFactor: Math.max(0.65, 1.0 - windNorm * disperseFactor * 0.85),
      lifeFactor: Math.max(0.55, 1.0 - windNorm * disperseFactor * 1.15),
      decayRate: Math.min(1.55, 1.0 + windNorm * disperseFactor * 1.25)
    };
  }

  isMacroCloudSaturated(cloud, mc = FIREWORK_CONFIG.SMOKE?.macroCanopy) {
    if (!cloud) return true;
    if (cloud.isSaturated) return true;
    const isLaunchPool = cloud.pool === 'launch';
    const launchCfg = mc?.launch;
    const maxAbsorbs = mc?.maxAbsorbs ?? 30;
    const maxAbsorbLifeRatio = mc?.maxAbsorbLifeRatio ?? 0.65;
    const maxScale = isLaunchPool ? (launchCfg?.maxScale ?? 95.0) : (mc?.maxScale ?? 225.0);
    const wind = this.getMacroWindDispersion();
    const baseMaxOpacity = isLaunchPool ? (launchCfg?.maxOpacity ?? 0.26) : (mc?.maxOpacity ?? 0.24);
    const maxOpacity = baseMaxOpacity
      * Math.min(1.35, Math.max(0.5, this.density))
      * wind.opacityFactor;
    const maxLife = (isLaunchPool ? (launchCfg?.maxLife ?? 24.0) : (mc?.maxLife ?? 32.0))
      * this.lifespanMultiplier;

    if (
      cloud.absorbedCount >= maxAbsorbs
      || (cloud.life > 0 && (cloud.age / cloud.life) >= maxAbsorbLifeRatio)
      || cloud.life >= maxLife * 0.99
      || (cloud.targetScale >= maxScale * 0.96 && cloud.targetOpacity >= maxOpacity * 0.94)
    ) {
      cloud.isSaturated = true;
      return true;
    }
    return false;
  }

  normalizeMacroCanopyMode(mode) {
    if (mode === 'off' || mode === false) {
      return 'off';
    }
    if (mode === 'auto') {
      return 'auto';
    }
    return 'always';
  }

  setMacroCanopyMode(mode) {
    const normalized = this.normalizeMacroCanopyMode(mode);
    this.macroCanopyMode = normalized;
    this.macroCanopyEnabled = normalized !== 'off';
    if (normalized === 'off') {
      if (this.macroClouds) {
        this.macroClouds.length = 0;
      }
      if (this.macroCanopyGeometry) {
        this.macroCanopyGeometry.instanceCount = 0;
      }
      if (this.macroCanopyMesh) {
        this.macroCanopyMesh.visible = false;
      }
      this._macroAutoGateActive = false;
      this._macroAutoExitTimer = 0;
    } else if (normalized === 'always') {
      this._macroAutoExitTimer = 0;
    }
  }

  setMacroCanopyEnabled(enabled) {
    if (!enabled) {
      this.setMacroCanopyMode('off');
    } else if (this.macroCanopyMode === 'off') {
      this.setMacroCanopyMode('always');
    }
  }

  isMacroCanopyActive() {
    if (this.macroCanopyMode === 'off' || !this.macroCanopyEnabled) {
      return false;
    }
    if (this.macroCanopyMode === 'auto') {
      return this._macroAutoGateActive;
    }
    return true;
  }

  updateMacroPressureGate(deltaTime) {
    const dt = Math.max(0.001, deltaTime);
    const pg = FIREWORK_CONFIG.SMOKE?.macroCanopy?.pressureGate;
    const tau = Math.max(0.05, pg?.rateTimeConstantSec ?? 1.35);
    const instantRate = this._macroSpawnAccumulator / dt;
    this._macroSpawnAccumulator = 0;
    const alpha = 1.0 - Math.exp(-dt / tau);
    this._macroSpawnRateEma += (instantRate - this._macroSpawnRateEma) * alpha;

    if (this.macroCanopyMode !== 'auto') {
      this._macroAutoGateActive = false;
      this._macroAutoExitTimer = 0;
      return;
    }

    const enterRate = pg?.enterSpawnRatePerSec ?? 120;
    const exitRate = pg?.exitSpawnRatePerSec ?? 50;
    const enterOcc = pg?.enterOccupancy ?? 0.38;
    const exitOcc = pg?.exitOccupancy ?? 0.20;
    const exitHoldSec = Math.max(0.0, pg?.exitHoldSec ?? 2.0);
    const occupancy = Math.max(
      this.getOccupancyPressure('aerial'),
      this.getOccupancyPressure('launch')
    );

    if (this._macroSpawnRateEma >= enterRate || occupancy >= enterOcc) {
      this._macroAutoGateActive = true;
      this._macroAutoExitTimer = 0;
    } else if (this._macroAutoGateActive) {
      if (this._macroSpawnRateEma <= exitRate && occupancy <= exitOcc) {
        this._macroAutoExitTimer += dt;
        if (this._macroAutoExitTimer >= exitHoldSec) {
          this._macroAutoGateActive = false;
          this._macroAutoExitTimer = 0;
        }
      } else {
        this._macroAutoExitTimer = 0;
      }
    }
  }

  applyMacroCloudGrowth(cloud, donorScale, mc, growthMultiplier = 1.0) {
    const maxScale = cloud.pool === 'launch'
      ? (mc?.launch?.maxScale ?? 95.0)
      : (mc?.maxScale ?? 225.0);
    const scaleWeight = (mc?.absorbScaleWeight ?? 1.0) * growthMultiplier;
    const linearFactor = (mc?.absorbLinearGrowthFactor ?? 0.035) * growthMultiplier;
    const sizeDamp = Math.min(1.0, donorScale / Math.max(1.0, cloud.targetScale));
    const linearGrowth = linearFactor * donorScale * sizeDamp;
    cloud.targetScale = Math.min(
      maxScale,
      Math.cbrt(
        (cloud.targetScale * cloud.targetScale * cloud.targetScale)
        + (donorScale * donorScale * donorScale) * scaleWeight
      ) + linearGrowth
    );
  }

  tryInterceptSpawnIntoMacroCloud(x, y, z, donorScale, donorOpacity, r, g, b, isLaunchSpawn = false) {
    const mc = FIREWORK_CONFIG.SMOKE?.macroCanopy;
    if (!mc || mc.enabled === false || this.macroClouds.length === 0) {
      return false;
    }
    if (isLaunchSpawn && mc.launch?.enabled === false) {
      return false;
    }
    const pg = mc.pressureGate;
    const launchCfg = mc.launch;
    const radiusFactor = isLaunchSpawn
      ? (launchCfg?.absorbRadiusFactor ?? 0.55)
      : (pg?.interceptRadiusFactor ?? 0.55);
    const minRadius = isLaunchSpawn
      ? (launchCfg?.minAbsorbRadius ?? 22.0)
      : (pg?.interceptMinRadius ?? 38.0);

    let targetCloud = null;
    let bestDistSq = Infinity;
    for (let m = 0; m < this.macroClouds.length; m++) {
      const cloud = this.macroClouds[m];
      const isCloudLaunch = cloud.pool === 'launch';
      if (isCloudLaunch !== isLaunchSpawn) {
        continue;
      }
      if (this.isMacroCloudSaturated(cloud, mc)) {
        continue;
      }
      const radius = Math.max(minRadius, cloud.scale * radiusFactor);
      const dx = x - cloud.x;
      const dy = y - cloud.y;
      const dz = z - cloud.z;
      const dSq = dx * dx + dy * dy + dz * dz;
      if (dSq <= radius * radius && dSq < bestDistSq) {
        bestDistSq = dSq;
        targetCloud = cloud;
      }
    }

    if (!targetCloud) {
      return false;
    }

    const wind = this.getMacroWindDispersion();
    const baseMaxOpacity = isLaunchSpawn ? (launchCfg?.maxOpacity ?? 0.26) : (mc.maxOpacity ?? 0.24);
    const maxOpacity = baseMaxOpacity
      * Math.min(1.35, Math.max(0.5, this.density))
      * wind.opacityFactor;
    const maxLife = (isLaunchSpawn ? (launchCfg?.maxLife ?? 24.0) : (mc.maxLife ?? 32.0))
      * this.lifespanMultiplier;
    const interceptGrowthScale = mc.interceptGrowthScale ?? 0.45;
    const opacityStep = mc.absorbOpacityStep ?? 0.14;
    const lifeBonus = (mc.absorbLifeBonusSec ?? 0.85) * this.lifespanMultiplier * wind.lifeFactor;

    this.applyMacroCloudGrowth(targetCloud, donorScale, mc, interceptGrowthScale);
    targetCloud.targetOpacity = Math.min(
      maxOpacity,
      1.0 - (1.0 - targetCloud.targetOpacity) * (1.0 - Math.min(0.32, donorOpacity * opacityStep))
    );
    targetCloud.targetR += (r - targetCloud.targetR) * 0.12;
    targetCloud.targetG += (g - targetCloud.targetG) * 0.12;
    targetCloud.targetB += (b - targetCloud.targetB) * 0.12;
    targetCloud.life = Math.min(maxLife, targetCloud.life + lifeBonus);
    targetCloud.absorbedCount += 1;
    this.isMacroCloudSaturated(targetCloud, mc);
    return true;
  }

  promoteToMacroCloud(x, y, z, donorScale, donorOpacity, r, g, b, radiusScale = 1.0, pool = 'general') {
    const mc = FIREWORK_CONFIG.SMOKE?.macroCanopy;
    if (!this.isMacroCanopyActive() || !mc || mc.enabled === false || this.quality === 'off') {
      return false;
    }

    const normalizedPool = pool === 'launch'
      ? 'launch'
      : (pool === 'burstTrail' ? 'burstTrail' : 'general');
    const isLaunchPool = normalizedPool === 'launch';
    const launchCfg = mc.launch;
    if (isLaunchPool && launchCfg?.enabled === false) {
      return false;
    }

    const wind = this.getMacroWindDispersion();
    const mergeRadius = (isLaunchPool ? (launchCfg?.mergeRadius ?? 36.0) : (mc.mergeRadius ?? 75.0))
      * radiusScale;
    const mergeRadiusSq = mergeRadius * mergeRadius;
    const maxOpacity = (isLaunchPool ? (launchCfg?.maxOpacity ?? 0.26) : (mc.maxOpacity ?? 0.24))
      * Math.min(1.35, Math.max(0.5, this.density))
      * wind.opacityFactor;
    const maxLife = (isLaunchPool ? (launchCfg?.maxLife ?? 24.0) : (mc.maxLife ?? 32.0))
      * this.lifespanMultiplier;

    let nearest = null;
    let nearestDistSq = mergeRadiusSq;
    let poolCount = 0;
    for (let i = 0; i < this.macroClouds.length; i++) {
      const cloud = this.macroClouds[i];
      if (cloud.pool === normalizedPool) {
        poolCount++;
      }
      if ((cloud.pool === 'launch') !== isLaunchPool) {
        continue;
      }
      if (this.isMacroCloudSaturated(cloud, mc)) continue;
      const dx = x - cloud.x;
      const dy = y - cloud.y;
      const dz = z - cloud.z;
      const dSq = dx * dx + dy * dy + dz * dz;
      if (dSq < nearestDistSq) {
        nearestDistSq = dSq;
        nearest = cloud;
      }
    }

    if (nearest) {
      this.applyMacroCloudGrowth(nearest, donorScale, mc, 1.0);
      nearest.targetOpacity = Math.min(
        maxOpacity,
        1.0 - (1.0 - nearest.targetOpacity) * (1.0 - Math.min(0.45, donorOpacity * 0.22))
      );
      nearest.targetR += (r - nearest.targetR) * 0.22;
      nearest.targetG += (g - nearest.targetG) * 0.22;
      nearest.targetB += (b - nearest.targetB) * 0.22;
      nearest.targetX += (x - nearest.targetX) * 0.12;
      nearest.targetY += (y - nearest.targetY) * 0.12;
      nearest.targetZ += (z - nearest.targetZ) * 0.12;
      if (isLaunchPool) {
        const floorY = launchCfg?.groundFloorY ?? -46.0;
        const clearance = nearest.targetScale * (launchCfg?.groundClearanceScaleFactor ?? 0.34);
        if (nearest.targetY < floorY + clearance) {
          nearest.targetY = floorY + clearance;
        }
      }
      nearest.life = Math.min(maxLife, nearest.life + 2.2 * this.lifespanMultiplier * wind.lifeFactor);
      nearest.absorbedCount += 1;
      this.isMacroCloudSaturated(nearest, mc);
      this.macroPromotionCount++;
      return true;
    }

    const poolCap = isLaunchPool
      ? this.maxLaunchMacroClouds
      : (normalizedPool === 'burstTrail' ? this.maxBurstTrailMacroClouds : this.maxGeneralMacroClouds);
    if (poolCount >= poolCap || this.macroClouds.length >= this.maxMacroClouds) {
      return false;
    }

    const baseScaleMin = isLaunchPool ? (launchCfg?.baseScaleMin ?? 22.0) : (mc.baseScaleMin ?? 48.0);
    const baseScaleMax = isLaunchPool ? (launchCfg?.baseScaleMax ?? 32.0) : (mc.baseScaleMax ?? 62.0);
    const initScale = Math.max(
      baseScaleMin,
      Math.min(baseScaleMax, (donorScale > 0 ? donorScale * 1.12 : baseScaleMin))
    );
    const baseOp = Math.min(
      maxOpacity,
      (isLaunchPool ? (launchCfg?.baseOpacity ?? 0.13) : (mc.baseOpacity ?? 0.11))
        * Math.min(1.3, Math.max(0.5, this.density))
        * wind.opacityFactor
    );
    const lifeMin = isLaunchPool ? (launchCfg?.lifeMin ?? 12.0) : (mc.lifeMin ?? 18.0);
    const lifeMax = isLaunchPool ? (launchCfg?.lifeMax ?? 18.0) : (mc.lifeMax ?? 26.0);
    const life = (lifeMin + Math.random() * (lifeMax - lifeMin)) * this.lifespanMultiplier;
    let initY = y;
    if (isLaunchPool) {
      const floorY = launchCfg?.groundFloorY ?? -46.0;
      const clearance = initScale * (launchCfg?.groundClearanceScaleFactor ?? 0.34);
      initY = Math.max(initY, floorY + clearance);
    }

    this.macroClouds.push({
      pool: normalizedPool,
      x,
      y: initY,
      z,
      targetX: x,
      targetY: initY,
      targetZ: z,
      scale: initScale * 0.92,
      targetScale: initScale,
      opacity: baseOp,
      targetOpacity: baseOp,
      r,
      g,
      b,
      targetR: r,
      targetG: g,
      targetB: b,
      age: 0,
      life,
      fadeInSec: isLaunchPool ? (launchCfg?.fadeInSec ?? 1.5) : (mc.fadeInSec ?? 1.4),
      rotation: (Math.random() - 0.5) * 2.0 * (mc.shape?.maxTiltRad ?? 0.36),
      rotSpeed: (Math.random() - 0.5) * 0.025,
      seed: Math.random(),
      absorbedCount: 0,
      isSaturated: false
    });
    this.macroPromotionCount++;
    return true;
  }

  tryAbsorbChildIntoMacroCloud(
    slotIdx,
    estX,
    estY,
    estZ,
    donorScale,
    donorOpacity,
    r,
    g,
    b,
    age,
    progress,
    driftDelay,
    dissolveSec,
    reclaimProgress,
    currentBucket,
    isLaunchChild = false
  ) {
    const mc = FIREWORK_CONFIG.SMOKE?.macroCanopy;
    if (!this.isMacroCanopyActive() || !mc || mc.enabled === false || this.macroClouds.length === 0) {
      return false;
    }

    const launchCfg = mc.launch;
    const absorbRadiusFactor = isLaunchChild
      ? (launchCfg?.absorbRadiusFactor ?? 0.55)
      : (mc.absorbRadiusFactor ?? 0.52);
    const minAbsorbRadius = isLaunchChild
      ? (launchCfg?.minAbsorbRadius ?? 22.0)
      : (mc.minAbsorbRadius ?? 42.0);
    let targetCloud = null;
    let bestDistSq = Infinity;

    for (let m = 0; m < this.macroClouds.length; m++) {
      const cloud = this.macroClouds[m];
      if ((cloud.pool === 'launch') !== isLaunchChild) {
        continue;
      }
      if (this.isMacroCloudSaturated(cloud, mc)) {
        continue;
      }
      const absorbRadius = Math.max(minAbsorbRadius, cloud.scale * absorbRadiusFactor);
      const dx = estX - cloud.x;
      const dy = estY - cloud.y;
      const dz = estZ - cloud.z;
      const dSq = dx * dx + dy * dy + dz * dz;
      if (dSq <= absorbRadius * absorbRadius && dSq < bestDistSq) {
        bestDistSq = dSq;
        targetCloud = cloud;
      }
    }

    if (!targetCloud) {
      return false;
    }

    const wind = this.getMacroWindDispersion();
    const maxOpacity = (isLaunchChild ? (launchCfg?.maxOpacity ?? 0.26) : (mc.maxOpacity ?? 0.24))
      * Math.min(1.35, Math.max(0.5, this.density))
      * wind.opacityFactor;
    const maxLife = (isLaunchChild ? (launchCfg?.maxLife ?? 24.0) : (mc.maxLife ?? 32.0))
      * this.lifespanMultiplier;
    const opacityStep = mc.absorbOpacityStep ?? 0.14;
    const lifeBonus = (mc.absorbLifeBonusSec ?? 0.85) * this.lifespanMultiplier * wind.lifeFactor;

    this.applyMacroCloudGrowth(targetCloud, donorScale, mc, 1.0);
    targetCloud.targetOpacity = Math.min(
      maxOpacity,
      1.0 - (1.0 - targetCloud.targetOpacity) * (1.0 - Math.min(0.45, donorOpacity * opacityStep))
    );
    targetCloud.targetR += (r - targetCloud.targetR) * 0.12;
    targetCloud.targetG += (g - targetCloud.targetG) * 0.12;
    targetCloud.targetB += (b - targetCloud.targetB) * 0.12;
    targetCloud.targetX += (estX - targetCloud.targetX) * 0.05;
    targetCloud.targetY += (estY - targetCloud.targetY) * 0.05;
    targetCloud.targetZ += (estZ - targetCloud.targetZ) * 0.05;
    targetCloud.life = Math.min(maxLife, targetCloud.life + lifeBonus);
    targetCloud.absorbedCount += 1;
    this.isMacroCloudSaturated(targetCloud, mc);

    // Strictly Non-Destructive: mark slotContributed = 1 so this GPU child puff only contributes
    // energy once, while continuing to expand and fade out naturally on GPU with 0% popping.
    this.slotContributed[slotIdx] = 1;
    return true;
  }

  registerMacroDisturbance(x, y, z, radius, strength, durationSec, mode = 0) {
    const distCfg = FIREWORK_CONFIG.SMOKE?.macroCanopy?.disturbance;
    if (!distCfg || distCfg.enabled === false || !this.macroClouds || this.macroClouds.length === 0) {
      return false;
    }
    const maxSlots = Math.min(8, distCfg.maxCount ?? 8);
    if (!this.macroDisturbances) {
      this.macroDisturbances = [];
    }
    const entry = {
      x,
      y,
      z,
      radius: Math.max(1.0, radius),
      strength: Math.max(0.0, strength),
      age: 0,
      duration: Math.max(0.1, durationSec),
      mode
    };
    if (this.macroDisturbances.length < maxSlots) {
      this.macroDisturbances.push(entry);
    } else {
      let replaceIdx = 0;
      let maxProg = -1;
      for (let i = 0; i < this.macroDisturbances.length; i++) {
        const d = this.macroDisturbances[i];
        const prog = d.age / Math.max(0.1, d.duration);
        if (prog > maxProg) {
          maxProg = prog;
          replaceIdx = i;
        }
      }
      this.macroDisturbances[replaceIdx] = entry;
    }
    return true;
  }

  registerLaunchWake(position, velocity = null, shellItem = null) {
    const distCfg = FIREWORK_CONFIG.SMOKE?.macroCanopy?.disturbance;
    if (
      !position
      || !distCfg
      || distCfg.enabled === false
      || !this.macroClouds
      || this.macroClouds.length === 0
    ) {
      return false;
    }

    const launchRadius = distCfg.launchRadius ?? 24.0;
    const minStepDist = distCfg.launchMinStepDist ?? 10.0;

    if (shellItem && shellItem._lastMacroWakePos) {
      const dx = position.x - shellItem._lastMacroWakePos.x;
      const dy = position.y - shellItem._lastMacroWakePos.y;
      const dz = position.z - shellItem._lastMacroWakePos.z;
      if ((dx * dx + dy * dy + dz * dz) < (minStepDist * minStepDist)) {
        return false;
      }
    }

    let intersectsCloud = false;
    for (let i = 0; i < this.macroClouds.length; i++) {
      const cloud = this.macroClouds[i];
      const checkRad = cloud.scale * 0.85 + launchRadius;
      const dx = position.x - cloud.x;
      const dy = position.y - cloud.y;
      const dz = position.z - cloud.z;
      if ((dx * dx + dy * dy + dz * dz) <= (checkRad * checkRad)) {
        intersectsCloud = true;
        break;
      }
    }
    if (!intersectsCloud) {
      return false;
    }

    if (shellItem) {
      if (!shellItem._lastMacroWakePos) {
        shellItem._lastMacroWakePos = { x: position.x, y: position.y, z: position.z };
      } else {
        shellItem._lastMacroWakePos.x = position.x;
        shellItem._lastMacroWakePos.y = position.y;
        shellItem._lastMacroWakePos.z = position.z;
      }
    }

    return this.registerMacroDisturbance(
      position.x,
      position.y,
      position.z,
      launchRadius,
      distCfg.launchStrength ?? 0.72,
      distCfg.launchDurationSec ?? 2.4,
      1
    );
  }

  updateMacroDisturbances(deltaTime) {
    if (!this.macroDisturbancePosUniform || !this.macroDisturbanceMetaUniform) {
      return;
    }
    const maxSlots = this.macroDisturbancePosUniform.length;
    if (!this.macroDisturbances || this.macroDisturbances.length === 0) {
      for (let i = 0; i < maxSlots; i++) {
        this.macroDisturbancePosUniform[i].set(0, 0, 0, 0);
        this.macroDisturbanceMetaUniform[i].set(0, 0, 0, 0);
      }
      return;
    }

    let writeIdx = 0;
    for (let i = 0; i < this.macroDisturbances.length; i++) {
      const d = this.macroDisturbances[i];
      d.age += deltaTime;
      if (d.age >= d.duration) {
        continue;
      }
      if (writeIdx !== i) {
        this.macroDisturbances[writeIdx] = d;
      }
      if (writeIdx < maxSlots) {
        const progress = d.age / d.duration;
        const fade = Math.pow(Math.max(0.0, 1.0 - progress), 1.35);
        this.macroDisturbancePosUniform[writeIdx].set(d.x, d.y, d.z, d.radius);
        this.macroDisturbanceMetaUniform[writeIdx].set(progress, d.strength * fade, d.mode, 0);
      }
      writeIdx++;
    }
    this.macroDisturbances.length = writeIdx;

    for (let i = writeIdx; i < maxSlots; i++) {
      this.macroDisturbancePosUniform[i].set(0, 0, 0, 0);
      this.macroDisturbanceMetaUniform[i].set(0, 0, 0, 0);
    }
  }

  updateMacroCanopy(deltaTime) {
    if (!this.macroCanopyGeometry) {
      return;
    }

    this.updateMacroDisturbances(deltaTime);

    const mc = FIREWORK_CONFIG.SMOKE?.macroCanopy;
    const wind = this.getMacroWindDispersion();
    const windFactorMin = mc?.windFactorMin ?? 0.32;
    const windFactorMax = mc?.windFactorMax ?? 0.50;
    const baseScaleMin = mc?.baseScaleMin ?? 48.0;
    const maxScale = mc?.maxScale ?? 225.0;
    const scaleSpan = Math.max(1.0, maxScale - baseScaleMin);
    const buoyancy = mc?.buoyancy ?? 0.10;
    const stateLerpRate = Math.min(1.0, deltaTime * (mc?.stateLerpRate ?? 1.1));
    const scaleLerpRate = Math.min(1.0, deltaTime * (mc?.scaleLerpRate ?? 0.30));
    const maxScaleStep = (mc?.maxScaleGrowthPerSec ?? 7.5) * deltaTime;
    const naturalGrowthFactor = mc?.naturalGrowthFactor ?? 0.45;
    const naturalGrowthExponent = mc?.naturalGrowthExponent ?? 1.15;

    let writeIdx = 0;
    for (let i = 0; i < this.macroClouds.length; i++) {
      const cloud = this.macroClouds[i];
      cloud.age += deltaTime * wind.decayRate;
      if (cloud.age >= cloud.life) {
        continue;
      }
      this.isMacroCloudSaturated(cloud, mc);

      const isLaunchCloud = cloud.pool === 'launch';
      const launchCfg = mc?.launch;
      const cloudBaseMin = isLaunchCloud ? (launchCfg?.baseScaleMin ?? 22.0) : baseScaleMin;
      const cloudMaxScale = isLaunchCloud ? (launchCfg?.maxScale ?? 95.0) : maxScale;
      const cloudSpan = Math.max(1.0, cloudMaxScale - cloudBaseMin);
      const cloudBuoyancy = isLaunchCloud ? (launchCfg?.buoyancy ?? 0.55) : buoyancy;

      // Size-Dependent Wind Inertia: larger Hạt khói siêu to carries more inertia and drifts slower,
      // so faster downwind child smoke (~0.72x wind) naturally catches up and merges into it.
      const sizeRatio = Math.min(1.0, Math.max(0.0, (cloud.scale - cloudBaseMin) / cloudSpan));
      const cloudWindFactor = windFactorMax + (windFactorMin - windFactorMax) * sizeRatio;
      const windShear = 0.90 + 0.20 * cloud.seed;
      const dxWind = this.currentWind.x * windShear * cloudWindFactor * deltaTime;
      const dyWind = (cloudBuoyancy + this.currentWind.y * 0.35) * deltaTime;
      const dzWind = this.currentWind.z * windShear * cloudWindFactor * deltaTime;

      cloud.targetX += dxWind;
      cloud.targetY += dyWind;
      cloud.targetZ += dzWind;
      if (isLaunchCloud) {
        const floorY = launchCfg?.groundFloorY ?? -46.0;
        const clearance = cloud.scale * (launchCfg?.groundClearanceScaleFactor ?? 0.34);
        if (cloud.targetY < floorY + clearance) {
          cloud.targetY = floorY + clearance;
        }
      }
      cloud.x += (cloud.targetX - cloud.x) * stateLerpRate;
      cloud.y += (cloud.targetY - cloud.y) * stateLerpRate;
      cloud.z += (cloud.targetZ - cloud.z) * stateLerpRate;

      const rawScaleDelta = (cloud.targetScale - cloud.scale) * scaleLerpRate;
      cloud.scale += rawScaleDelta > 0
        ? Math.min(rawScaleDelta, maxScaleStep)
        : rawScaleDelta;
      cloud.opacity += (cloud.targetOpacity - cloud.opacity) * stateLerpRate;
      cloud.r += (cloud.targetR - cloud.r) * stateLerpRate;
      cloud.g += (cloud.targetG - cloud.g) * stateLerpRate;
      cloud.b += (cloud.targetB - cloud.b) * stateLerpRate;
      cloud.rotation += cloud.rotSpeed * deltaTime;

      const t = Math.min(1.0, Math.max(0.0, cloud.age / cloud.life));
      const fadeIn = THREE.MathUtils.smoothstep(cloud.age, 0.0, cloud.fadeInSec);
      // Natural atmospheric expansion + optical thinning (convex curve avoids sudden ballooning at birth)
      const naturalGrowth = 1.0 + naturalGrowthFactor * Math.pow(t, naturalGrowthExponent);
      const expansionThinned = 1.0 / Math.sqrt(naturalGrowth);
      const fadeOut = Math.pow(Math.max(0.0, 1.0 - t), 1.85);
      const effectiveOpacity = cloud.opacity * fadeIn * fadeOut * expansionThinned;
      const effectiveScale = Math.min(cloudMaxScale * 1.15, cloud.scale * naturalGrowth);

      const p3 = writeIdx * 3;
      const p4 = writeIdx * 4;
      this.macroCenterArray[p3] = cloud.x;
      this.macroCenterArray[p3 + 1] = cloud.y;
      this.macroCenterArray[p3 + 2] = cloud.z;

      this.macroColorArray[p3] = cloud.r;
      this.macroColorArray[p3 + 1] = cloud.g;
      this.macroColorArray[p3 + 2] = cloud.b;

      this.macroDataArray[p4] = effectiveScale;
      this.macroDataArray[p4 + 1] = effectiveOpacity;
      this.macroDataArray[p4 + 2] = cloud.rotation;
      this.macroDataArray[p4 + 3] = cloud.seed;

      if (writeIdx !== i) {
        this.macroClouds[writeIdx] = cloud;
      }
      writeIdx++;
    }

    this.macroClouds.length = writeIdx;
    this.macroCanopyGeometry.instanceCount = writeIdx;
    if (writeIdx > 0) {
      this.macroCenterAttr.needsUpdate = true;
      this.macroColorAttr.needsUpdate = true;
      this.macroDataAttr.needsUpdate = true;
    }
    this.macroCanopyMesh.visible = writeIdx > 0;
  }

  setParticleLights(lights = [], deltaTime = 0) {
    if (
      !this.macroParticleLightCountUniform
      || !this.macroParticleLightPosUniform
      || !this.macroParticleLightColorUniform
    ) {
      return;
    }
    const pLightCfg = FIREWORK_CONFIG.SMOKE?.macroCanopy?.particleLighting;
    if (pLightCfg?.enabled === false) {
      this.macroParticleLightCountUniform.value = 0.0;
      return;
    }
    const maxSlots = Math.min(
      this.macroParticleLightPosUniform.length,
      pLightCfg?.maxLights ?? 8
    );
    const inCount = Math.min(maxSlots, Array.isArray(lights) ? lights.length : 0);

    // Synchronous path (tests / clear / dt <= 0): direct write
    if (!(deltaTime > 0)) {
      this.macroParticleLightCountUniform.value = inCount;
      for (let i = 0; i < this.macroParticleLightPosUniform.length; i++) {
        if (i < inCount && lights[i]) {
          const l = lights[i];
          this.macroParticleLightPosUniform[i].set(
            l.x ?? l.position?.x ?? 0,
            l.y ?? l.position?.y ?? 0,
            l.z ?? l.position?.z ?? 0,
            l.radius ?? 80.0
          );
          this.macroParticleLightColorUniform[i].set(
            l.r ?? l.color?.r ?? 1.0,
            l.g ?? l.color?.g ?? 0.9,
            l.b ?? l.color?.b ?? 0.7,
            l.intensity ?? 1.0
          );
        } else {
          this.macroParticleLightPosUniform[i].set(0, 0, 0, 0);
          this.macroParticleLightColorUniform[i].set(0, 0, 0, 0);
        }
      }
      return;
    }

    // Temporal EMA smoothing with spatial nearest-slot matching (zero allocation, zero flicker)
    const lightCfg = FIREWORK_CONFIG.SMOKE?.lighting;
    const posAlpha = 1.0 - Math.exp(-(lightCfg?.lightPosLerpRate ?? 8.0) * deltaTime);
    const colAlpha = 1.0 - Math.exp(-(lightCfg?.lightColorLerpRate ?? 4.5) * deltaTime);
    const attackAlpha = 1.0 - Math.exp(-(lightCfg?.lightIntensityAttackRate ?? 10.0) * deltaTime);
    const decayAlpha = 1.0 - Math.exp(-(lightCfg?.lightIntensityDecayRate ?? 3.0) * deltaTime);
    const matchRad = lightCfg?.slotMatchRadius ?? 90.0;
    const matchRadSq = matchRad * matchRad;

    const slotMatched = this._matchedParticleSlotFlags;
    const inMatched = this._matchedParticleInFlags;
    slotMatched.fill(0);
    inMatched.fill(0);

    for (let j = 0; j < inCount; j++) {
      const l = lights[j];
      if (!l) continue;
      const lx = l.x ?? l.position?.x ?? 0;
      const ly = l.y ?? l.position?.y ?? 0;
      const lz = l.z ?? l.position?.z ?? 0;
      let bestSlot = -1;
      let bestDistSq = matchRadSq;
      for (let i = 0; i < maxSlots; i++) {
        if (slotMatched[i] || this.macroParticleLightColorUniform[i].w <= 0.002) continue;
        const p = this.macroParticleLightPosUniform[i];
        const dx = lx - p.x;
        const dy = ly - p.y;
        const dz = lz - p.z;
        const dSq = dx * dx + dy * dy + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestSlot = i;
        }
      }
      if (bestSlot !== -1) {
        slotMatched[bestSlot] = 1;
        inMatched[j] = 1;
        const p = this.macroParticleLightPosUniform[bestSlot];
        const c = this.macroParticleLightColorUniform[bestSlot];
        const tInt = Math.max(0, l.intensity ?? 1.0);
        const intAlpha = tInt >= c.w ? attackAlpha : decayAlpha;
        p.x += (lx - p.x) * posAlpha;
        p.y += (ly - p.y) * posAlpha;
        p.z += (lz - p.z) * posAlpha;
        p.w += ((l.radius ?? 80.0) - p.w) * posAlpha;
        c.x += ((l.r ?? l.color?.r ?? 1.0) - c.x) * colAlpha;
        c.y += ((l.g ?? l.color?.g ?? 0.9) - c.y) * colAlpha;
        c.z += ((l.b ?? l.color?.b ?? 0.7) - c.z) * colAlpha;
        c.w += (tInt - c.w) * intAlpha;
      }
    }

    for (let j = 0; j < inCount; j++) {
      if (inMatched[j] || !lights[j]) continue;
      const l = lights[j];
      let targetSlot = -1;
      let lowestInt = Infinity;
      for (let i = 0; i < maxSlots; i++) {
        if (slotMatched[i]) continue;
        const w = this.macroParticleLightColorUniform[i].w;
        if (w <= 0.002) {
          targetSlot = i;
          break;
        }
        if (w < lowestInt) {
          lowestInt = w;
          targetSlot = i;
        }
      }
      if (targetSlot !== -1) {
        slotMatched[targetSlot] = 1;
        const p = this.macroParticleLightPosUniform[targetSlot];
        const c = this.macroParticleLightColorUniform[targetSlot];
        const lx = l.x ?? l.position?.x ?? 0;
        const ly = l.y ?? l.position?.y ?? 0;
        const lz = l.z ?? l.position?.z ?? 0;
        const lr = l.r ?? l.color?.r ?? 1.0;
        const lg = l.g ?? l.color?.g ?? 0.9;
        const lb = l.b ?? l.color?.b ?? 0.7;
        const tInt = Math.max(0, l.intensity ?? 1.0);
        if (c.w <= 0.002) {
          p.set(lx, ly, lz, l.radius ?? 80.0);
          c.set(lr, lg, lb, tInt * attackAlpha);
        } else {
          p.x += (lx - p.x) * posAlpha;
          p.y += (ly - p.y) * posAlpha;
          p.z += (lz - p.z) * posAlpha;
          p.w += ((l.radius ?? 80.0) - p.w) * posAlpha;
          c.x += (lr - c.x) * colAlpha;
          c.y += (lg - c.y) * colAlpha;
          c.z += (lb - c.z) * colAlpha;
          c.w += (tInt - c.w) * (tInt >= c.w ? attackAlpha : decayAlpha);
        }
      }
    }

    let highestActive = 0;
    for (let i = 0; i < maxSlots; i++) {
      const c = this.macroParticleLightColorUniform[i];
      if (!slotMatched[i]) {
        c.w *= (1.0 - decayAlpha);
        if (c.w <= 0.002) {
          c.w = 0.0;
          this.macroParticleLightPosUniform[i].w = 0.0;
        }
      }
      if (c.w > 0.002) {
        highestActive = i + 1;
      }
    }
    this.macroParticleLightCountUniform.value = highestActive;
  }

  setMultiLights(lights = [], deltaTime = 0) {
    const qualityLimits = FIREWORK_CONFIG.SMOKE?.qualityMaxLights ?? {
      low: 1,
      medium: 2,
      high: MAX_SMOKE_LIGHTS,
      unlimited: MAX_SMOKE_LIGHTS
    };
    const maxLightsByQuality = qualityLimits[this.quality] ?? MAX_SMOKE_LIGHTS;
    const maxSlots = Math.min(maxLightsByQuality, MAX_SMOKE_LIGHTS);
    const inCount = Math.min(maxSlots, Array.isArray(lights) ? lights.length : 0);

    // Synchronous path (tests / dt <= 0): direct write for deterministic assertions
    if (!(deltaTime > 0)) {
      this.smokeUniforms.uActiveLightCount.value = inCount;

      for (let i = 0; i < MAX_SMOKE_LIGHTS; i++) {
        if (i < inCount) {
          const light = lights[i];
          if (light.position) {
            this.smokeUniforms.uLightPositions.value[i].copy(light.position);
          }
          if (light.color) {
            this.smokeUniforms.uLightColors.value[i].copy(light.color);
          }
          this.smokeUniforms.uLightIntensities.value[i] = Math.max(
            0,
            Number(light.intensity) || 0
          );
          this.smokeUniforms.uLightRadii.value[i] = Math.max(
            10,
            Number(light.radius) || 450
          );
        } else {
          this.smokeUniforms.uLightIntensities.value[i] = 0.0;
        }
      }

      if (inCount > 0) {
        const primary = lights[0];
        if (primary.position) {
          this.smokeUniforms.uFlashPos.value.copy(primary.position);
        }
        if (primary.color) {
          this.smokeUniforms.uFlashColor.value.copy(primary.color);
        }
        this.smokeUniforms.uFlashIntensity.value = primary.intensity || 0.0;
        this.smokeUniforms.uFlashRadius.value = primary.radius || 650.0;
      } else {
        this.smokeUniforms.uFlashIntensity.value = 0.0;
      }
      return;
    }

    // Temporal EMA smoothing with spatial nearest-slot matching
    const lightCfg = FIREWORK_CONFIG.SMOKE?.lighting;
    const posAlpha = 1.0 - Math.exp(-(lightCfg?.lightPosLerpRate ?? 8.0) * deltaTime);
    const colAlpha = 1.0 - Math.exp(-(lightCfg?.lightColorLerpRate ?? 4.5) * deltaTime);
    const attackAlpha = 1.0 - Math.exp(-(lightCfg?.lightIntensityAttackRate ?? 10.0) * deltaTime);
    const decayAlpha = 1.0 - Math.exp(-(lightCfg?.lightIntensityDecayRate ?? 3.0) * deltaTime);
    const matchRad = lightCfg?.slotMatchRadius ?? 90.0;
    const matchRadSq = matchRad * matchRad;

    const slotMatched = this._matchedMultiSlotFlags;
    const inMatched = this._matchedMultiInFlags;
    slotMatched.fill(0);
    inMatched.fill(0);

    const positions = this.smokeUniforms.uLightPositions.value;
    const colors = this.smokeUniforms.uLightColors.value;
    const intensities = this.smokeUniforms.uLightIntensities.value;
    const radii = this.smokeUniforms.uLightRadii.value;

    for (let j = 0; j < inCount; j++) {
      const light = lights[j];
      if (!light || !light.position) continue;
      let bestSlot = -1;
      let bestDistSq = matchRadSq;
      for (let i = 0; i < maxSlots; i++) {
        if (slotMatched[i] || intensities[i] <= 0.002) continue;
        const dSq = positions[i].distanceToSquared(light.position);
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestSlot = i;
        }
      }
      if (bestSlot !== -1) {
        slotMatched[bestSlot] = 1;
        inMatched[j] = 1;
        const tInt = Math.max(0, Number(light.intensity) || 0);
        const intAlpha = tInt >= intensities[bestSlot] ? attackAlpha : decayAlpha;
        positions[bestSlot].lerp(light.position, posAlpha);
        if (light.color) {
          colors[bestSlot].lerp(light.color, colAlpha);
        }
        intensities[bestSlot] += (tInt - intensities[bestSlot]) * intAlpha;
        radii[bestSlot] += (Math.max(10, Number(light.radius) || 450) - radii[bestSlot]) * posAlpha;
      }
    }

    for (let j = 0; j < inCount; j++) {
      if (inMatched[j] || !lights[j]) continue;
      const light = lights[j];
      let targetSlot = -1;
      let lowestInt = Infinity;
      for (let i = 0; i < maxSlots; i++) {
        if (slotMatched[i]) continue;
        if (intensities[i] <= 0.002) {
          targetSlot = i;
          break;
        }
        if (intensities[i] < lowestInt) {
          lowestInt = intensities[i];
          targetSlot = i;
        }
      }
      if (targetSlot !== -1) {
        slotMatched[targetSlot] = 1;
        const tInt = Math.max(0, Number(light.intensity) || 0);
        const tRad = Math.max(10, Number(light.radius) || 450);
        if (intensities[targetSlot] <= 0.002) {
          if (light.position) positions[targetSlot].copy(light.position);
          if (light.color) colors[targetSlot].copy(light.color);
          intensities[targetSlot] = tInt * attackAlpha;
          radii[targetSlot] = tRad;
        } else {
          if (light.position) positions[targetSlot].lerp(light.position, posAlpha);
          if (light.color) colors[targetSlot].lerp(light.color, colAlpha);
          intensities[targetSlot] += (tInt - intensities[targetSlot]) * (tInt >= intensities[targetSlot] ? attackAlpha : decayAlpha);
          radii[targetSlot] += (tRad - radii[targetSlot]) * posAlpha;
        }
      }
    }

    let highestActive = 0;
    let strongestIdx = -1;
    let strongestVal = 0;
    for (let i = 0; i < MAX_SMOKE_LIGHTS; i++) {
      if (i >= maxSlots || !slotMatched[i]) {
        intensities[i] *= (1.0 - decayAlpha);
        if (intensities[i] <= 0.002) {
          intensities[i] = 0.0;
        }
      }
      if (intensities[i] > 0.002) {
        highestActive = i + 1;
        if (intensities[i] > strongestVal) {
          strongestVal = intensities[i];
          strongestIdx = i;
        }
      }
    }
    this.smokeUniforms.uActiveLightCount.value = highestActive;

    if (strongestIdx !== -1) {
      this.smokeUniforms.uFlashPos.value.copy(positions[strongestIdx]);
      this.smokeUniforms.uFlashColor.value.copy(colors[strongestIdx]);
      this.smokeUniforms.uFlashIntensity.value = intensities[strongestIdx];
      this.smokeUniforms.uFlashRadius.value = radii[strongestIdx];
    } else {
      this.smokeUniforms.uFlashIntensity.value = 0.0;
    }
  }

  setBurstFlash(position, color, intensity, radius = 650.0) {
    if (position) {
      this.smokeUniforms.uFlashPos.value.copy(position);
    }
    if (color) {
      this.smokeUniforms.uFlashColor.value.copy(color);
    }
    this.smokeUniforms.uFlashIntensity.value = intensity || 0.0;
    this.smokeUniforms.uFlashRadius.value = radius || 650.0;

    if (intensity > 0.001 && position && color) {
      this.setMultiLights([
        {
          position,
          color,
          intensity,
          radius
        }
      ]);
    } else {
      this.setMultiLights([]);
    }
  }

  setupEventListeners() {
    this.eventSubscriptions.push(
      globalEventBus.on(
        'firework:launch',
        (detail) => this.onLaunch(detail)
      ),
      globalEventBus.on(
        'firework:burst',
        (detail) => this.onBurst(detail)
      ),
      globalEventBus.on(
        'firework:clear',
        () => this.clear()
      ),
      globalEventBus.on(
        'smoke:spawn',
        (detail) => {
          if (detail && detail.position && detail.velocity) {
            this.spawnPuff(
              detail.position,
              detail.velocity,
              detail.options
            );
          }
        }
      )
    );
  }

  updateCapacities() {
    const raw = this.unlimited
      ? QUALITY_CAPACITIES.unlimited
      : (QUALITY_CAPACITIES[this.quality] ?? QUALITY_CAPACITIES.medium);

    const launchCap = typeof raw === 'number'
      ? Math.round(raw * 0.25)
      : (raw?.launch ?? 450);

    const aerialCap = typeof raw === 'number'
      ? Math.round(raw * 0.75)
      : (raw?.aerial ?? 1350);

    this.maxPuffs = {
      launch: launchCap,
      aerial: aerialCap,
      total: launchCap + aerialCap
    };

    if (this.useGpuSimulation) {
      const activeCap = this.getActiveGpuCapacity();
      if (activeCap <= 0) {
        this.gpuCursor = 0;
        this.gpuParticleCount = 0;
      } else {
        this.gpuCursor = this.gpuCursor % activeCap;
        if (this.gpuParticleCount > activeCap) {
          this.gpuParticleCount = activeCap;
        }
      }
    }
  }

  getActiveGpuCapacity() {
    const qualityTotal = this.maxPuffs?.total ?? this.maxGpuSmokeParticles;
    return Math.max(
      0,
      Math.min(
        this.maxGpuSmokeParticles,
        this.allocatedCapacity,
        qualityTotal
      )
    );
  }

  getGpuPartition(category) {
    const activeCap = this.getActiveGpuCapacity();
    if (activeCap <= 0) {
      return { start: 0, capacity: 0 };
    }
    const desiredLaunch = Math.max(0, this.maxPuffs?.launch ?? 0);
    const desiredTotal = Math.max(1, this.maxPuffs?.total ?? activeCap);
    const launchCap = activeCap >= desiredTotal
      ? Math.min(activeCap, desiredLaunch)
      : Math.max(1, Math.min(activeCap - 1, Math.round(activeCap * (desiredLaunch / desiredTotal))));
    if (category === 'launch') {
      return { start: 0, capacity: launchCap };
    }
    return {
      start: launchCap,
      capacity: Math.max(0, activeCap - launchCap)
    };
  }

  computeSpatialCellKey(x, y, z, cellSize, categoryId) {
    const inv = 1.0 / Math.max(1.0, cellSize);
    const gx = Math.max(-2047, Math.min(2047, Math.floor(x * inv))) + 2048;
    const gy = Math.max(-2047, Math.min(2047, Math.floor(y * inv))) + 2048;
    const gz = Math.max(-2047, Math.min(2047, Math.floor(z * inv))) + 2048;
    return ((categoryId & 3) * 68719476736) + (gx * 16777216) + (gy * 4096) + gz;
  }

  trySpatialMergeGpu(
    origin,
    category,
    baseScale,
    baseOpacity,
    effectiveLife,
    pColor,
    options = {},
    radiusScale = 1.0
  ) {
    const sc = FIREWORK_CONFIG.SMOKE?.spatialCoalescence;
    if (!sc || !this.spatialCoalescenceEnabled || options.disableCoalescence) {
      return false;
    }

    const isLaunchCat = category === 'launch';
    const catId = isLaunchCat ? 1 : (options.isSmokeTrail ? 2 : 0);
    const cellSize = isLaunchCat
      ? (sc.launchCellSize ?? 9.0)
      : (options.isSmokeTrail ? (sc.trailCellSize ?? 7.0) : (sc.aerialCellSize ?? 15.0));

    const cellKey = this.computeSpatialCellKey(
      origin.x,
      origin.y,
      origin.z,
      cellSize,
      catId
    );
    const slotIdx = this.spatialHash.get(cellKey);
    if (slotIdx === undefined) {
      return false;
    }

    const expectedSlotCat = isLaunchCat ? 1 : 0;
    if (this.slotCategory[slotIdx] !== expectedSlotCat) {
      this.spatialHash.delete(cellKey);
      return false;
    }

    const p4 = slotIdx * 4;
    const birthTime = this.lifeDataArray[p4];
    const curLife = this.lifeDataArray[p4 + 1];
    const age = this.currentTime - birthTime;
    const mergeWindow = sc.mergeWindowSec ?? 5.5;
    const mergeWindowRatio = sc.mergeWindowRatio ?? 0.78;
    const maxMergeAge = Math.max(mergeWindow, curLife * mergeWindowRatio);
    const maxMerges = sc.maxMerges ?? 36;

    if (
      birthTime < 0
      || curLife <= 0
      || age < 0
      || age >= curLife
      || age > maxMergeAge
      || this.slotDissolving[slotIdx] === 1
      || this.slotMergeCount[slotIdx] >= maxMerges
    ) {
      this.spatialHash.delete(cellKey);
      return false;
    }

    // Estimate current drifted position using closed-form GPU kinematics
    const p3 = slotIdx * 3;
    const dragScale = Math.max(0.001, this.smokeParamsArray[p4 + 2] || 1.0);
    const buoyancy = this.smokeParamsArray[p4 + 3] || 0.0;
    const driftDelay = this.lifeDataArray[p4 + 2] || 0.0;
    const seed = this.lifeDataArray[p4 + 3] || 0.5;
    const dragFactor = (1.0 - Math.exp(-dragScale * age)) / dragScale;
    const windAge = Math.max(0.0, age - driftDelay);
    const windShear = 0.78 + 0.44 * seed;

    const estX = this.positionsArray[p3]
      + this.velocitiesArray[p3] * dragFactor
      + this.currentWind.x * windShear * windAge * 0.72;
    const estY = this.positionsArray[p3 + 1]
      + this.velocitiesArray[p3 + 1] * dragFactor
      + (buoyancy / dragScale) * (age - dragFactor)
      + this.currentWind.y * windAge * 0.50;
    const estZ = this.positionsArray[p3 + 2]
      + this.velocitiesArray[p3 + 2] * dragFactor
      + this.currentWind.z * windShear * windAge * 0.72;

    const dx = origin.x - estX;
    const dy = origin.y - estY;
    const dz = origin.z - estZ;
    const maxDist = cellSize * 1.15 * radiusScale;
    if ((dx * dx + dy * dy + dz * dz) > (maxDist * maxDist)) {
      return false;
    }

    // Volume-conserving cubic-root scale merge (reduces 2D pixel overdraw!)
    const curScale = this.sizesArray[slotIdx];
    const volumeWeight = sc.volumeWeight ?? 0.65;
    const maxMergedScale = sc.maxMergedScale ?? 42.0;
    const nextScale = Math.min(
      maxMergedScale,
      Math.cbrt(
        (curScale * curScale * curScale)
        + (baseScale * baseScale * baseScale) * volumeWeight
      )
    );
    this.sizesArray[slotIdx] = nextScale;
    this.smokeParamsArray[p4] = nextScale;

    // Asymptotic opacity merge (softly thickens without harsh whiteout)
    const curOpacity = this.opacitiesArray[slotIdx];
    const opacityWeight = sc.opacityWeight ?? 0.45;
    const maxMergedOpacity = sc.maxMergedOpacity ?? 0.34;
    const nextOpacity = Math.min(
      maxMergedOpacity,
      1.0 - (1.0 - curOpacity) * (1.0 - Math.min(0.95, baseOpacity * opacityWeight))
    );
    this.opacitiesArray[slotIdx] = nextOpacity;

    // Smooth RGB color mixing weighted by accumulated merge count
    const mergeCount = this.slotMergeCount[slotIdx];
    const blendWeight = 1.0 / (mergeCount + 2);
    this.colorsArray[p3] += (pColor.r - this.colorsArray[p3]) * blendWeight;
    this.colorsArray[p3 + 1] += (pColor.g - this.colorsArray[p3 + 1]) * blendWeight;
    this.colorsArray[p3 + 2] += (pColor.b - this.colorsArray[p3 + 2]) * blendWeight;

    // Modest life extension with synchronized O(1) expiry buckets
    const lifeExtendFactor = sc.lifeExtendFactor ?? 0.12;
    const maxLifeMult = sc.maxLifeMultiplier ?? 1.45;
    const origLife = this.slotBaseLife[slotIdx] > 0 ? this.slotBaseLife[slotIdx] : curLife;
    const nextLife = Math.min(
      origLife * maxLifeMult,
      curLife + effectiveLife * lifeExtendFactor
    );

    if (nextLife > curLife + 0.001) {
      this.lifeDataArray[p4 + 1] = nextLife;
      const reclaimProgress = FIREWORK_CONFIG.SMOKE?.zeroPopping?.reclaimProgress ?? 0.88;
      const currentBucket = Math.floor(this.currentTime / EXPIRY_BUCKET_DT);
      const newReclaimTime = birthTime + nextLife * reclaimProgress;
      const rawBucket = Math.floor(newReclaimTime / EXPIRY_BUCKET_DT);
      const bucketDelta = Math.max(
        1,
        Math.min(EXPIRY_BUCKET_COUNT - 1, rawBucket - currentBucket)
      );
      const newBucket = currentBucket + bucketDelta;
      const oldBucket = this.slotExpiryBucket[slotIdx];

      if (oldBucket !== newBucket && oldBucket > this.lastSweptBucket) {
        const oldIdx = oldBucket & EXPIRY_BUCKET_MASK;
        const newIdx = newBucket & EXPIRY_BUCKET_MASK;
        if (this.expiryBuckets[oldIdx] > 0) this.expiryBuckets[oldIdx]--;
        this.expiryBuckets[newIdx]++;
        if (isLaunchCat) {
          if (this.launchExpiryBuckets[oldIdx] > 0) this.launchExpiryBuckets[oldIdx]--;
          this.launchExpiryBuckets[newIdx]++;
        } else {
          if (this.aerialExpiryBuckets[oldIdx] > 0) this.aerialExpiryBuckets[oldIdx]--;
          this.aerialExpiryBuckets[newIdx]++;
        }
        this.slotExpiryBucket[slotIdx] = newBucket;
      }

      const newExpiry = birthTime + nextLife;
      if (newExpiry > this.maxAliveExpiryTime) {
        this.maxAliveExpiryTime = newExpiry;
      }
    }

    this.slotMergeCount[slotIdx] = mergeCount + 1;
    this.markGpuIndexDirty(slotIdx);

    const mc = FIREWORK_CONFIG.SMOKE?.macroCanopy;
    const launchCfg = mc?.launch;
    const canPromoteLaunch = isLaunchCat && launchCfg?.enabled !== false;
    const promoteMinMerges = isLaunchCat
      ? (launchCfg?.promoteMinMerges ?? 4)
      : (mc?.promoteMinMerges ?? 5);
    const promoteMinScale = isLaunchCat
      ? (launchCfg?.promoteMinScale ?? 24.0)
      : (mc?.promoteMinScale ?? 44.0);
    if (
      (!isLaunchCat || canPromoteLaunch)
      && this.isMacroCanopyActive()
      && mc?.enabled !== false
      && (
        this.slotMergeCount[slotIdx] >= promoteMinMerges
        || nextScale >= promoteMinScale
      )
    ) {
      const targetPool = isLaunchCat
        ? 'launch'
        : ((this.slotOriginType[slotIdx] === 1 || options.isSmokeTrail || options.isBurstSmoke || options.category === 'burst')
          ? 'burstTrail'
          : 'general');
      this.promoteToMacroCloud(
        estX,
        estY,
        estZ,
        nextScale,
        nextOpacity,
        this.colorsArray[p3],
        this.colorsArray[p3 + 1],
        this.colorsArray[p3 + 2],
        1.0,
        targetPool
      );
    }
    return true;
  }

  /**
   * Periodic non-destructive mid-air consolidation (~2 Hz).
   * GPU smoke puffs are strictly immutable after birth so they always expand, soften,
   * and fade out naturally with 0% popping. Mature aerial puffs contribute their energy
   * (read-only, once per puff) into CPU-managed Hạt khói siêu to which smoothly fade in and swell.
   */
  consolidateMidAirGpu() {
    const sc = FIREWORK_CONFIG.SMOKE?.spatialCoalescence;
    if (
      !this.spatialCoalescenceEnabled
      || !sc
      || sc.midAirEnabled === false
      || !this.isMacroCanopyActive()
    ) {
      return 0;
    }

    const activeCount = Math.min(this.gpuParticleCount, this.getActiveGpuCapacity());
    if (activeCount < 1 || (activeCount < 2 && this.macroClouds.length === 0)) {
      return 0;
    }

    const minAge = sc.midAirMinAgeSec ?? 1.4;
    const cellScale = sc.midAirCellScale ?? 1.35;
    const dissolveSec = Math.max(0.05, sc.midAirDissolveSec ?? 1.15);
    const reclaimProgress = FIREWORK_CONFIG.SMOKE?.zeroPopping?.reclaimProgress ?? 0.88;
    const currentBucket = Math.floor(this.currentTime / EXPIRY_BUCKET_DT);

    this.midAirHash.clear();
    let mergedThisPass = 0;

    for (let i = 0; i < activeCount; i++) {
      if (this.slotContributed[i] === 1) {
        continue;
      }

      const isLaunchCat = this.slotCategory[i] === 1;
      const launchMacroEnabled = FIREWORK_CONFIG.SMOKE?.macroCanopy?.launch?.enabled !== false;
      if (isLaunchCat && !launchMacroEnabled) {
        continue;
      }

      const p4 = i * 4;
      const birthTime = this.lifeDataArray[p4];
      const curLife = this.lifeDataArray[p4 + 1];
      if (birthTime < 0 || curLife <= 0) {
        continue;
      }

      const age = this.currentTime - birthTime;
      const effectiveMinAge = isLaunchCat ? minAge * 0.65 : minAge;
      if (age < effectiveMinAge || age >= curLife) {
        continue;
      }

      const progress = age / curLife;
      if (progress >= 0.82) {
        continue;
      }

      const cellSize = (isLaunchCat ? (sc.launchCellSize ?? 10.0) : (sc.aerialCellSize ?? 18.0)) * cellScale;

      const p3 = i * 3;
      const dragScale = Math.max(0.001, this.smokeParamsArray[p4 + 2] || 1.0);
      const buoyancy = this.smokeParamsArray[p4 + 3] || 0.0;
      const driftDelay = this.lifeDataArray[p4 + 2] || 0.0;
      const seed = this.lifeDataArray[p4 + 3] || 0.5;
      const dragFactor = (1.0 - Math.exp(-dragScale * age)) / dragScale;
      const windAge = Math.max(0.0, age - driftDelay);
      const windShear = 0.78 + 0.44 * seed;

      const estX = this.positionsArray[p3]
        + this.velocitiesArray[p3] * dragFactor
        + this.currentWind.x * windShear * windAge * 0.72;
      const estY = this.positionsArray[p3 + 1]
        + this.velocitiesArray[p3 + 1] * dragFactor
        + (buoyancy / dragScale) * (age - dragFactor)
        + this.currentWind.y * windAge * 0.50;
      const estZ = this.positionsArray[p3 + 2]
        + this.velocitiesArray[p3 + 2] * dragFactor
        + this.currentWind.z * windShear * windAge * 0.72;

      // Priority 1: Non-destructive energy absorption into nearby non-saturated Hạt khói siêu to
      if (
        this.macroClouds.length > 0
        && this.tryAbsorbChildIntoMacroCloud(
          i,
          estX,
          estY,
          estZ,
          this.sizesArray[i],
          this.opacitiesArray[i],
          this.colorsArray[p3],
          this.colorsArray[p3 + 1],
          this.colorsArray[p3 + 2],
          age,
          progress,
          driftDelay,
          dissolveSec,
          reclaimProgress,
          currentBucket,
          isLaunchCat
        )
      ) {
        mergedThisPass++;
        this.midAirMergeCount++;
        continue;
      }

      // Priority 2: When 2+ mature puffs gather in the same cell, spawn/feed a Hạt khói siêu to
      // smoothly on CPU while leaving both GPU puffs 100% untouched to expand and fade out naturally.
      const cellKey = this.computeSpatialCellKey(
        estX,
        estY,
        estZ,
        cellSize,
        isLaunchCat ? 1 : 0
      );

      const hostIdx = this.midAirHash.get(cellKey);
      if (hostIdx === undefined) {
        this.midAirHash.set(cellKey, i);
        continue;
      }

      const h3 = hostIdx * 3;
      const combinedScale = Math.cbrt(
        Math.pow(this.sizesArray[hostIdx], 3) + Math.pow(this.sizesArray[i], 3)
      );
      const combinedOpacity = Math.max(this.opacitiesArray[hostIdx], this.opacitiesArray[i]);
      const avgR = (this.colorsArray[h3] + this.colorsArray[p3]) * 0.5;
      const avgG = (this.colorsArray[h3 + 1] + this.colorsArray[p3 + 1]) * 0.5;
      const avgB = (this.colorsArray[h3 + 2] + this.colorsArray[p3 + 2]) * 0.5;

      const targetPool = isLaunchCat
        ? 'launch'
        : ((this.slotOriginType[hostIdx] === 1 || this.slotOriginType[i] === 1)
          ? 'burstTrail'
          : 'general');

      if (
        this.promoteToMacroCloud(
          estX,
          estY,
          estZ,
          combinedScale,
          combinedOpacity,
          avgR,
          avgG,
          avgB,
          1.0,
          targetPool
        )
      ) {
        this.slotContributed[hostIdx] = 1;
        this.slotContributed[i] = 1;
        this.midAirHash.delete(cellKey);
        mergedThisPass++;
        this.midAirMergeCount++;
      }
    }

    return mergedThisPass;
  }

  sweepExpiryBuckets() {
    const currentBucket = Math.floor(this.currentTime / EXPIRY_BUCKET_DT);
    if (currentBucket < this.lastSweptBucket) {
      this.expiryBuckets.fill(0);
      this.launchExpiryBuckets.fill(0);
      this.aerialExpiryBuckets.fill(0);
      this.liveGpuCount = 0;
      this.liveLaunchGpuCount = 0;
      this.liveAerialGpuCount = 0;
      this.lastSweptBucket = currentBucket;
      return;
    }

    const steps = currentBucket - this.lastSweptBucket;
    if (steps <= 0) {
      return;
    }

    if (steps >= EXPIRY_BUCKET_COUNT) {
      this.expiryBuckets.fill(0);
      this.launchExpiryBuckets.fill(0);
      this.aerialExpiryBuckets.fill(0);
      this.liveGpuCount = 0;
      this.liveLaunchGpuCount = 0;
      this.liveAerialGpuCount = 0;
      this.lastSweptBucket = currentBucket;
      return;
    }

    for (let b = this.lastSweptBucket + 1; b <= currentBucket; b++) {
      const idx = b & EXPIRY_BUCKET_MASK;
      const expiredLaunch = this.launchExpiryBuckets[idx];
      if (expiredLaunch > 0) {
        this.liveLaunchGpuCount = Math.max(0, this.liveLaunchGpuCount - expiredLaunch);
        this.launchExpiryBuckets[idx] = 0;
      }
      const expiredAerial = this.aerialExpiryBuckets[idx];
      if (expiredAerial > 0) {
        this.liveAerialGpuCount = Math.max(0, this.liveAerialGpuCount - expiredAerial);
        this.aerialExpiryBuckets[idx] = 0;
      }
      const expired = this.expiryBuckets[idx];
      if (expired > 0) {
        this.liveGpuCount = Math.max(0, this.liveGpuCount - expired);
        this.expiryBuckets[idx] = 0;
      }
    }
    this.liveGpuCount = this.liveLaunchGpuCount + this.liveAerialGpuCount;
    this.lastSweptBucket = currentBucket;
  }

  getOccupancyPressure(category = null) {
    if (this.useGpuSimulation) {
      this.sweepExpiryBuckets();
      if (category === 'launch') {
        const part = this.getGpuPartition('launch');
        if (part.capacity <= 0) return 1.0;
        return Math.min(1.0, Math.max(0.0, this.liveLaunchGpuCount / part.capacity));
      }
      if (category === 'aerial') {
        const part = this.getGpuPartition('aerial');
        if (part.capacity <= 0) return 1.0;
        return Math.min(1.0, Math.max(0.0, this.liveAerialGpuCount / part.capacity));
      }
      const activeCap = this.getActiveGpuCapacity();
      if (activeCap <= 0) {
        return 1.0;
      }
      return Math.min(1.0, Math.max(0.0, this.liveGpuCount / activeCap));
    }

    if (category === 'launch') {
      const cap = this.maxPuffs?.launch ?? 0;
      if (cap <= 0) return 1.0;
      return Math.min(1.0, Math.max(0.0, this.activeLaunchCount / cap));
    }
    if (category === 'aerial') {
      const cap = this.maxPuffs?.aerial ?? 0;
      if (cap <= 0) return 1.0;
      return Math.min(1.0, Math.max(0.0, this.activeAerialCount / cap));
    }
    const totalCap = this.maxPuffs?.total ?? 0;
    if (totalCap <= 0) {
      return 1.0;
    }
    return Math.min(1.0, Math.max(0.0, this.puffs.length / totalCap));
  }

  computeSpawnLod(pressure) {
    const zp = FIREWORK_CONFIG.SMOKE?.zeroPopping;
    if (zp && zp.enabled === false) {
      return {
        lodScale: 1.0,
        allowStreaks: true,
        allowTufts: true,
        allowLobes: true,
        allowCore: true,
        scaleBoost: 1.0,
        opacityScale: 1.0
      };
    }

    const startP = zp?.lodStartPressure ?? 0.45;
    if (pressure < startP) {
      return {
        lodScale: 1.0,
        allowStreaks: true,
        allowTufts: true,
        allowLobes: true,
        allowCore: true,
        scaleBoost: 1.0,
        opacityScale: 1.0
      };
    }

    const t = Math.min(1.0, (pressure - startP) / Math.max(0.05, 0.95 - startP));
    const lodScale = Math.max(0.15, 1.0 - t * 0.85);
    const streakDropP = zp?.streakDropPressure ?? 0.55;
    const tuftDropP = zp?.tuftDropPressure ?? 0.68;
    const lobeDropP = zp?.lobeDropPressure ?? 0.82;
    const volCompMax = zp?.volumeCompensationMax ?? 0.25;
    const alphaSoftenMax = zp?.alphaSoftenMax ?? 0.12;

    return {
      lodScale,
      allowStreaks: pressure < streakDropP,
      allowTufts: pressure < tuftDropP,
      allowLobes: pressure < lobeDropP,
      allowCore: pressure < 0.98,
      scaleBoost: 1.0 + (1.0 - lodScale) * volCompMax,
      opacityScale: 1.0 - (1.0 - lodScale) * alphaSoftenMax
    };
  }

  setQuality(qualityStr) {
    this.quality = qualityStr;
    if (this.smokeUniforms?.uVolumetricScattering) {
      this.smokeUniforms.uVolumetricScattering.value = (
        qualityStr === 'medium' || qualityStr === 'high'
      )
        ? 1.0
        : 0.0;
    }
    this.updateCapacities();
    if (this.quality === 'off') {
      this.clear();
      this.smokePoints.visible = false;
    } else {
      this.smokePoints.visible = true;
    }
  }

  setUnlimited(enabled) {
    this.unlimited = Boolean(enabled);
    this.updateCapacities();
  }

  setLifespanMultiplier(multiplier) {
    this.lifespanMultiplier = Math.max(
      0.5,
      Math.min(10.0, Number(multiplier) || 1.0)
    );
  }

  setDensity(densityVal) {
    this.density = Math.max(
      0.1,
      densityVal
    );
  }

  updateWindVectors() {
    this.atmosphereManager.windDirection = this.windDirection;
    this.atmosphereManager.windSpeed = this.windSpeed;
    this.atmosphereManager.updateWindVectors();
    this.baseWind.copy(this.atmosphereManager.baseWind);
    this.currentWind.copy(this.atmosphereManager.currentWind);
  }

  setWindDirection(degrees) {
    this.windDirection = Number(degrees) || 0;
    this.updateWindVectors();
  }

  setWindSpeed(speedVal) {
    this.windSpeed = Math.max(
      0,
      speedVal
    );
    this.updateWindVectors();
  }

  setGpuSimulation(enabled) {
    this.useGpuSimulation = Boolean(enabled);
    if (this.smokeUniforms?.uGpuSim) {
      this.smokeUniforms.uGpuSim.value = this.useGpuSimulation ? 1.0 : 0.0;
    }
    this.clear();
  }

  isGpuSimulationEnabled() {
    return Boolean(this.useGpuSimulation);
  }

  markGpuIndexDirty(index) {
    if (this.gpuDirtyMin === -1) {
      this.gpuDirtyMin = index;
      this.gpuDirtyMax = index;
    } else {
      if (index < this.gpuDirtyMin) this.gpuDirtyMin = index;
      if (index > this.gpuDirtyMax) this.gpuDirtyMax = index;
    }
  }

  destroy() {
    for (const unsubscribe of this.eventSubscriptions) {
      unsubscribe();
    }
    this.clear();
    if (this.smokeTexture) {
      this.smokeTexture.dispose();
    }
    if (this.smokeGeometry) {
      this.smokeGeometry.dispose();
    }
    if (this.smokeMaterial) {
      this.smokeMaterial.dispose();
    }
    this.scene.remove(this.smokePoints);
  }

  createSmokeTexture() {
    if (typeof document === 'undefined') {
      return null;
    }
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const half = size * 0.5;

    // Organic cauliflower cloud puff with asymmetric lobes and uneven radii
    // Khong dung gradient tron dong tam phu toan bo canvas de tao vien loi lom meo mo
    const puffBlobs = [
      // Core mass
      {
        x: half - 2,
        y: half + 1,
        r: 25,
        alpha: 0.72
      },
      {
        x: half + 3,
        y: half - 3,
        r: 21,
        alpha: 0.62
      },
      // Irregular perimeter bulges (cac thuy may loi lom khong doi xung)
      {
        x: half + 17,
        y: half - 11,
        r: 21,
        alpha: 0.54
      },
      {
        x: half - 18,
        y: half - 7,
        r: 22,
        alpha: 0.50
      },
      {
        x: half - 11,
        y: half + 18,
        r: 20,
        alpha: 0.48
      },
      {
        x: half + 19,
        y: half + 13,
        r: 18,
        alpha: 0.45
      },
      {
        x: half + 2,
        y: half - 21,
        r: 18,
        alpha: 0.46
      },
      {
        x: half - 21,
        y: half + 6,
        r: 17,
        alpha: 0.44
      },
      {
        x: half + 21,
        y: half - 2,
        r: 16,
        alpha: 0.40
      },
      {
        x: half + 6,
        y: half + 23,
        r: 16,
        alpha: 0.42
      }
    ];

    puffBlobs.forEach((blob) => {
      const g = ctx.createRadialGradient(
        blob.x,
        blob.y,
        blob.r * 0.1,
        blob.x,
        blob.y,
        blob.r
      );
      g.addColorStop(
        0,
        `rgba(255, 255, 255, ${blob.alpha})`
      );
      g.addColorStop(
        0.45,
        `rgba(255, 255, 255, ${blob.alpha * 0.65})`
      );
      g.addColorStop(
        0.8,
        `rgba(255, 255, 255, ${blob.alpha * 0.2})`
      );
      g.addColorStop(
        1,
        'rgba(255, 255, 255, 0.0)'
      );

      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(
        blob.x,
        blob.y,
        blob.r,
        0,
        Math.PI * 2
      );
      ctx.fill();
    });

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }

  // Fast direct particle injection method (bypasses EventBus for high performance)
  addSmokePoint(origin, velocity, options = {}) {
    if (this.quality === 'off') return;
    const cfg = FIREWORK_CONFIG.SMOKE;
    if (cfg?.disableFlightSmoke && options.category !== 'burst' && !options.force) {
      return;
    }
    this.spawnPuff(
      origin,
      velocity,
      {
        category: 'aerial',
        ...options
      }
    );
  }

  spawnPuff(origin, velocity, options = {}) {
    if (this.quality === 'off') {
      return;
    }

    const category = options.category === 'launch'
      ? 'launch'
      : 'aerial';

    const cfg = FIREWORK_CONFIG.SMOKE;
    const defaultLife = cfg.trailLifeMin + Math.random() * (cfg.trailLifeMax - cfg.trailLifeMin);
    const rawLife = options.life ?? defaultLife;
    const effectiveLife = rawLife * this.lifespanMultiplier;

    if (this.useGpuSimulation && !options.cpuOnly) {
      const activeCap = this.getActiveGpuCapacity();
      const part = this.getGpuPartition(category);
      if (activeCap <= 0 || part.capacity <= 0) {
        return;
      }

      this.sweepExpiryBuckets();

      const isLaunchCat = category === 'launch';
      this._macroSpawnAccumulator += 1;
      const pColorPre = options.color || DEFAULT_SMOKE_COLOR;
      const baseScalePre = (options.scale ?? cfg.trailBaseScale) * this.density;
      const baseOpacityPre = (options.opacity ?? cfg.trailOpacity) * this.density;

      // Spawn-time Interception in heavy-smoke auto mode: absorb incoming small puffs directly
      // into an existing nearby non-saturated Hạt khói siêu to at 0 GPU slot cost (replaces small puffs smoothly).
      if (
        !options.disableCoalescence
        && this.macroCanopyMode === 'auto'
        && this._macroAutoGateActive
        && this.macroClouds.length > 0
        && this.tryInterceptSpawnIntoMacroCloud(
          origin.x,
          origin.y,
          origin.z,
          baseScalePre,
          baseOpacityPre,
          pColorPre.r,
          pColorPre.g,
          pColorPre.b,
          isLaunchCat
        )
      ) {
        this.macroSpawnInterceptCount++;
        return;
      }
      const oc = cfg?.overflowCascade;
      const overflowEnabled = oc ? oc.enabled !== false : true;
      const retentionFloor = oc?.retentionFloor ?? 0.80;
      const aerialPressure = !isLaunchCat && activeCap >= 64
        ? this.getOccupancyPressure('aerial')
        : 0;
      const inRetentionZone = overflowEnabled && !isLaunchCat && activeCap >= 64 && aerialPressure >= retentionFloor;
      const spawnMergeRadiusScale = inRetentionZone
        ? (oc?.stage1MergeRadiusScale ?? 1.5)
        : 1.0;

      // Layer 2: O(1) Spawn-Time Spatial Hash Coalescence (merge into live nearby nucleus)
      // Skip spawn-time merge for smoke trails / star wisps so ribbons stay silky-continuous at birth,
      // then coalesce smoothly via periodic mid-air consolidation (consolidateMidAirGpu) once mature.
      // Under >= 80% occupancy pressure (Stage 1), widen merge radius to absorb incoming smoke at 0 slot cost.
      if (
        this.spatialCoalescenceEnabled
        && !options.disableCoalescence
        && (!options.isSmokeTrail || inRetentionZone)
        && (!options.skipSpawnMerge || inRetentionZone)
        && activeCap >= 64
        && this.trySpatialMergeGpu(
          origin,
          category,
          baseScalePre,
          baseOpacityPre,
          effectiveLife,
          pColorPre,
          options,
          spawnMergeRadiusScale
        )
      ) {
        return;
      }

      // Layer 1: Universal GPU Progressive Coalescence (satellites dissolve early so only large merged clouds linger)
      const scCfg = cfg?.spatialCoalescence;
      const isSatelliteGpu = (
        cfg?.coalescenceEnabled !== false
        && options.isNucleus === false
        && !options.disableCoalescence
        && activeCap >= 64
      );
      const satelliteMaxLife = (scCfg?.satelliteMaxLife ?? 6.5) * this.lifespanMultiplier;
      const gpuEffectiveLife = isSatelliteGpu
        ? Math.min(
          satelliteMaxLife,
          effectiveLife * (scCfg?.satelliteLifeRatio ?? 0.24)
        )
        : effectiveLife;

      // Enforce reserved launch floor & Stage 2 Zero-Slot Macro Absorption when aerial partition is full
      const zp = cfg?.zeroPopping;
      const zeroPopEnabled = zp ? zp.enabled !== false : true;
      const reclaimProgress = inRetentionZone
        ? (oc?.stage1ReclaimProgress ?? 0.80)
        : (zp?.reclaimProgress ?? 0.88);
      const macroAbsorbRadiusScale = oc?.macroAbsorptionRadiusScale ?? 1.5;

      const isBurstOrTrailOrigin = Boolean(
        options.isSmokeTrail
        || options.isBurstSmoke
        || options.category === 'burst'
      );
      const overflowPool = isBurstOrTrailOrigin ? 'burstTrail' : 'general';

      if (
        zeroPopEnabled
        && !isLaunchCat
        && activeCap >= 64
        && this.liveAerialGpuCount >= part.capacity
      ) {
        // Stage 2: Route overflow aerial smoke into Tier-3 Macro Canopy (0 GPU slots consumed)
        if (
          overflowEnabled
          && this.promoteToMacroCloud(
            origin.x,
            origin.y,
            origin.z,
            baseScalePre,
            baseOpacityPre,
            pColorPre.r,
            pColorPre.g,
            pColorPre.b,
            macroAbsorbRadiusScale,
            overflowPool
          )
        ) {
          this.overflowMacroAbsorbCount++;
        }
        return;
      }

      const isHighPriority = isLaunchCat
        || options.category === 'burst'
        || Boolean(options.isNucleus);
      const newPriority = isHighPriority ? 2 : 1;

      let targetIndex = -1;
      let reclaimableCandidate = -1;
      let fallbackCandidate = -1;
      const maxProbes = Math.min(24, activeCap);
      const startCursor = this.gpuCursor % activeCap;

      for (let i = 0; i < maxProbes; i++) {
        const candidate = (startCursor + i) % activeCap;
        const p4 = candidate * 4;
        const birthTime = this.lifeDataArray[p4];
        const life = this.lifeDataArray[p4 + 1];
        const age = this.currentTime - birthTime;
        const isDead = birthTime < 0 || life <= 0 || age >= life;

        if (isDead) {
          targetIndex = candidate;
          break;
        }

        const progress = age / life;
        if (progress >= reclaimProgress && reclaimableCandidate === -1) {
          reclaimableCandidate = candidate;
          continue;
        }

        if (!zeroPopEnabled) {
          const slotPriority = this.priorityArray[candidate];
          if (newPriority > slotPriority && fallbackCandidate === -1) {
            fallbackCandidate = candidate;
          } else if (newPriority === slotPriority && slotPriority < 2 && fallbackCandidate === -1) {
            fallbackCandidate = candidate;
          }
        }
      }

      if (targetIndex === -1 && reclaimableCandidate !== -1) {
        targetIndex = reclaimableCandidate;
      } else if (targetIndex === -1 && !zeroPopEnabled && fallbackCandidate !== -1) {
        targetIndex = fallbackCandidate;
      } else if (
        targetIndex === -1
        && isLaunchCat
        && activeCap >= 64
        && this.gpuParticleCount < activeCap
      ) {
        // Launch smoke has reserved capacity in the contiguous tail: claim it in O(1) without starvation
        targetIndex = this.gpuParticleCount;
      }

      // Zero-Popping Invariant: NEVER overwrite protected 80% living smoke.
      // Route overflow aerial smoke into Tier-3 Macro Canopy instead of silent drop.
      if (targetIndex === -1) {
        this.gpuCursor = (startCursor + maxProbes) % activeCap;
        if (
          overflowEnabled
          && !isLaunchCat
          && this.promoteToMacroCloud(
            origin.x,
            origin.y,
            origin.z,
            baseScalePre,
            baseOpacityPre,
            pColorPre.r,
            pColorPre.g,
            pColorPre.b,
            macroAbsorbRadiusScale,
            overflowPool
          )
        ) {
          this.overflowMacroAbsorbCount++;
        }
        return;
      }

      const idx = targetIndex;

      // If reclaiming a slot whose expiry bucket has not been swept yet, remove it from its old bucket
      const prevBucket = this.slotExpiryBucket[idx];
      if (prevBucket > this.lastSweptBucket) {
        const prevIdx = prevBucket & EXPIRY_BUCKET_MASK;
        if (this.expiryBuckets[prevIdx] > 0) {
          this.expiryBuckets[prevIdx]--;
        }
        if (this.slotCategory[idx] === 1) {
          if (this.launchExpiryBuckets[prevIdx] > 0) {
            this.launchExpiryBuckets[prevIdx]--;
          }
          this.liveLaunchGpuCount = Math.max(0, this.liveLaunchGpuCount - 1);
        } else {
          if (this.aerialExpiryBuckets[prevIdx] > 0) {
            this.aerialExpiryBuckets[prevIdx]--;
          }
          this.liveAerialGpuCount = Math.max(0, this.liveAerialGpuCount - 1);
        }
        this.liveGpuCount = this.liveLaunchGpuCount + this.liveAerialGpuCount;
      }

      const p3 = idx * 3;
      const p4 = idx * 4;

      this.positionsArray[p3] = origin.x;
      this.positionsArray[p3 + 1] = origin.y;
      this.positionsArray[p3 + 2] = origin.z;

      this.velocitiesArray[p3] = velocity.x;
      this.velocitiesArray[p3 + 1] = velocity.y;
      this.velocitiesArray[p3 + 2] = velocity.z;

      const pColor = options.color || DEFAULT_SMOKE_COLOR;
      this.colorsArray[p3] = pColor.r;
      this.colorsArray[p3 + 1] = pColor.g;
      this.colorsArray[p3 + 2] = pColor.b;

      const stage1ScaleMult = inRetentionZone ? (oc?.stage1ScaleBoost ?? 1.32) : 1.0;
      const baseScale = (options.scale ?? cfg.trailBaseScale) * this.density * stage1ScaleMult;
      const baseOpacity = (options.opacity ?? cfg.trailOpacity) * this.density;
      const seed = options.seed ?? Math.random();

      this.sizesArray[idx] = baseScale;
      this.opacitiesArray[idx] = baseOpacity;
      this.seedsArray[idx] = seed;

      this.lifeDataArray[p4] = this.currentTime;
      this.lifeDataArray[p4 + 1] = gpuEffectiveLife;
      this.lifeDataArray[p4 + 2] = options.driftDelay ?? 0;
      this.lifeDataArray[p4 + 3] = seed;

      // Apply nucleusBoost to growth for GPU/CPU visual parity
      const isNucleusGpu = Boolean(options.isNucleus);
      const rawGrowth = options.growth ?? cfg.trailGrowth;
      const nucleusBoostGpu = isNucleusGpu
        ? Math.max(1.0, Number(options.nucleusBoost ?? cfg.coalescenceExpansionBoost ?? 1.5))
        : 1.0;
      const growth = isNucleusGpu ? (rawGrowth * nucleusBoostGpu) : rawGrowth;
      const drag = options.drag ?? cfg.trailDrag;
      const buoyancy = options.buoyancy ?? cfg.trailBuoyancy;

      this.smokeParamsArray[p4] = baseScale;
      this.smokeParamsArray[p4 + 1] = growth;
      this.smokeParamsArray[p4 + 2] = drag;
      this.smokeParamsArray[p4 + 3] = buoyancy;

      this.isLaunchArray[idx] = isLaunchCat ? 1.0 : 0.0;
      this.priorityArray[idx] = newPriority;
      this.slotCategory[idx] = isLaunchCat ? 1 : 0;
      this.slotOriginType[idx] = isBurstOrTrailOrigin ? 1 : 0;
      this.slotMergeCount[idx] = 0;
      this.slotDissolving[idx] = 0;
      this.slotBaseLife[idx] = gpuEffectiveLife;

      // Register nucleus in O(1) Spatial Hash for future nearby merges
      if (
        isNucleusGpu
        && this.spatialCoalescenceEnabled
        && !options.disableCoalescence
        && activeCap >= 64
      ) {
        const catId = isLaunchCat ? 1 : (options.isSmokeTrail ? 2 : 0);
        const cellSize = isLaunchCat
          ? (scCfg?.launchCellSize ?? 9.0)
          : (options.isSmokeTrail ? (scCfg?.trailCellSize ?? 7.0) : (scCfg?.aerialCellSize ?? 15.0));
        const cellKey = this.computeSpatialCellKey(
          origin.x,
          origin.y,
          origin.z,
          cellSize,
          catId
        );
        this.spatialHash.set(cellKey, idx);
      }

      // Register reclaim timestamp in O(1) occupancy rings
      const currentBucket = Math.floor(this.currentTime / EXPIRY_BUCKET_DT);
      const reclaimTime = this.currentTime + gpuEffectiveLife * reclaimProgress;
      const rawBucket = Math.floor(reclaimTime / EXPIRY_BUCKET_DT);
      const bucketDelta = Math.max(
        1,
        Math.min(EXPIRY_BUCKET_COUNT - 1, rawBucket - currentBucket)
      );
      const targetBucket = currentBucket + bucketDelta;
      const targetBucketIdx = targetBucket & EXPIRY_BUCKET_MASK;
      this.expiryBuckets[targetBucketIdx]++;
      if (isLaunchCat) {
        this.launchExpiryBuckets[targetBucketIdx]++;
        this.liveLaunchGpuCount++;
      } else {
        this.aerialExpiryBuckets[targetBucketIdx]++;
        this.liveAerialGpuCount++;
      }
      this.slotExpiryBucket[idx] = targetBucket;
      this.liveGpuCount = this.liveLaunchGpuCount + this.liveAerialGpuCount;

      const expiryTime = this.currentTime + gpuEffectiveLife;
      if (expiryTime > this.maxAliveExpiryTime) {
        this.maxAliveExpiryTime = expiryTime;
      }

      this.markGpuIndexDirty(idx);
      const nextCursor = (idx + 1) % activeCap;
      if (nextCursor < startCursor) {
        this.gpuDirtyWrapped = true;
      }
      this.gpuCursor = nextCursor;
      if (this.gpuParticleCount < activeCap) {
        this.gpuParticleCount = Math.min(
          activeCap,
          Math.max(this.gpuParticleCount, idx + 1)
        );
      }
      this.activePuffCount = this.gpuParticleCount;
      if (isLaunchCat) {
        this.activeLaunchCount = Math.min(
          part.capacity,
          this.activeLaunchCount + 1
        );
      } else {
        this.activeAerialCount = Math.min(
          part.capacity,
          this.activeAerialCount + 1
        );
      }
      return;
    }

    const maxForCategory = this.maxPuffs[category] ?? 0;
    const currentCount = category === 'launch'
      ? this.activeLaunchCount
      : this.activeAerialCount;

    if (
      maxForCategory === 0 ||
      currentCount >= maxForCategory ||
      this.puffs.length >= BUFFER_CAPACITY
    ) {
      return;
    }

    const growth = options.growth ?? cfg.trailGrowth;
    const isHaze = Boolean(options.isHaze);
    const hazeChance = cfg.hazeChance ?? 0.22;
    const isNucleus = Boolean(
      options.isNucleus !== undefined
        ? options.isNucleus
        : (options.isHazePromoter !== undefined
          ? options.isHazePromoter
          : Math.random() < hazeChance)
    );
    const isHazePromoter = !isHaze && isNucleus;
    const nucleusBoost = options.nucleusBoost
      ?? (cfg.coalescenceExpansionBoost ?? 3.5);

    this.puffs.push({
      category: category,
      position: origin.clone(),
      velocity: velocity.clone(),
      age: 0,
      life: effectiveLife,
      initialLife: effectiveLife,
      growth: growth,
      drag: options.drag ?? cfg.trailDrag,
      buoyancy: options.buoyancy ?? cfg.trailBuoyancy,
      seed: options.seed ?? Math.random(),
      color: options.color ? options.color.clone() : new THREE.Color(0xf2f5f9),
      baseScale: (options.scale ?? cfg.trailBaseScale) * this.density,
      baseOpacity: (options.opacity ?? cfg.trailOpacity) * this.density,
      isHaze: isHaze,
      isHazePromoter: isHazePromoter,
      isNucleus: isNucleus,
      nucleusBoost: nucleusBoost,
      driftDelay: options.driftDelay ?? 0
    });

    if (category === 'launch') {
      this.activeLaunchCount++;
    } else {
      this.activeAerialCount++;
    }
    this.activePuffCount = this.puffs.length;
  }

  // Trail Emitter: Sinh vet khoi manh cho rocket phong len
  onLaunch(detail = {}) {
    if (this.quality === 'off') return;
    const cfg = FIREWORK_CONFIG.SMOKE;
    const launchPos = new THREE.Vector3(
      detail.position?.x ?? 0,
      (detail.position?.y ?? -50) + 2,
      detail.position?.z ?? 0
    );

    const baseCount = this.unlimited
      ? 14
      : (this.quality === 'high' ? 8 : (this.quality === 'low' ? 3 : 5));
    const pressure = this.getOccupancyPressure('launch');
    const lod = this.computeSpawnLod(pressure);
    if (!lod.allowCore) {
      return;
    }
    const count = Math.max(1, Math.round(baseCount * lod.lodScale));

    const defaultNeutralSmoke = new THREE.Color(0xd8dee9);
    let launchSmokeBaseColor = defaultNeutralSmoke;
    if (detail.hasCustomSmokeColor !== undefined) {
      if (detail.hasCustomSmokeColor) {
        const customHex = detail.smokeColorHex ?? detail.smokeColor ?? detail.colorHex;
        if (customHex !== undefined && customHex !== null) {
          launchSmokeBaseColor = new THREE.Color(customHex);
        }
      }
    } else if (detail.hasCustomColor && detail.colorHex !== undefined) {
      launchSmokeBaseColor = defaultNeutralSmoke.clone().lerp(
        new THREE.Color(detail.colorHex),
        0.22
      );
    }

    const launchDir = new THREE.Vector3(
      detail.direction?.x ?? 0,
      detail.direction?.y ?? 1,
      detail.direction?.z ?? 0
    );
    if (launchDir.lengthSq() < 0.0001) {
      launchDir.set(0, 1, 0);
    } else {
      launchDir.normalize();
    }

    const baseScale = cfg.launchBaseScale ?? 7.5;
    const scaleVariance = cfg.launchScaleVariance ?? 9.5;
    const nucleusBoost = cfg.launchNucleusBoost ?? 1.8;
    const launchBuoyancy = cfg.launchBuoyancy ?? 2.2;
    const launchDrag = cfg.launchDrag ?? 0.72;
    const launchLifeMin = cfg.launchLifeMin ?? 2.2;
    const launchLifeMax = cfg.launchLifeMax ?? 4.8;
    const launchGrowth = cfg.launchGrowth ?? 2.8;
    const launchOpacityMin = cfg.launchOpacityMin ?? 0.22;
    const launchOpacityMax = cfg.launchOpacityMax ?? 0.34;
    const windLoft = cfg.launchWindLoftFactor ?? 0.25;
    const turbAmp = cfg.launchTurbulenceAmplitude ?? 0.45;

    for (let i = 0; i < count; i++) {
      const isNucleus = (i === 0);
      const tNorm = count > 1 ? i / (count - 1) : 0.5;
      const axialOffset = 0.4 + tNorm * (4.0 + Math.random() * 5.0);
      const radialRadius = (0.8 + tNorm * 2.4) * Math.random();
      const radialAngle = Math.random() * Math.PI * 2;
      const offset = launchDir.clone().multiplyScalar(axialOffset).add(
        new THREE.Vector3(
          Math.cos(radialAngle) * radialRadius,
          Math.random() * 1.2,
          Math.sin(radialAngle) * radialRadius
        )
      );

      const axialSpeed = 4.5 + tNorm * 9.5 + Math.random() * 5.0;
      const lateralSpread = 2.6 + turbAmp * 2.2;
      const drift = launchDir.clone().multiplyScalar(axialSpeed).add(
        new THREE.Vector3(
          (Math.random() - 0.5) * lateralSpread + windLoft * (Math.random() - 0.3) * 2.0,
          Math.random() * 2.5,
          (Math.random() - 0.5) * lateralSpread
        )
      );

      const puffColor = launchSmokeBaseColor.clone().offsetHSL(
        0,
        0,
        (Math.random() - 0.5) * 0.08
      );
      const puffBuoyancy = launchBuoyancy * (0.65 + Math.random() * 0.85);

      this.spawnPuff(
        launchPos.clone().add(offset),
        drift,
        {
          category: 'launch',
          isNucleus: isNucleus,
          nucleusBoost: nucleusBoost,
          life: launchLifeMin + Math.random() * (launchLifeMax - launchLifeMin),
          scale: (baseScale + Math.random() * scaleVariance) * lod.scaleBoost,
          growth: launchGrowth * (0.8 + Math.random() * 0.45),
          drag: launchDrag,
          buoyancy: puffBuoyancy,
          opacity: (launchOpacityMin + Math.random() * (launchOpacityMax - launchOpacityMin)) * lod.opacityScale,
          color: puffColor
        }
      );
    }
  }

  // Burst Cloud Emitter: Mo phong the tich dam khoi phao hoa hinh dang tron meo mo go ghe (asymmetric cauliflower cloud)
  onBurst(detail = {}) {
    if (this.quality === 'off') return;

    const cfg = FIREWORK_CONFIG.SMOKE;
    const burstPos = _scratchBurstPos.set(
      detail.position?.x ?? 0,
      detail.position?.y ?? 160,
      detail.position?.z ?? 0
    );

    const intensity = THREE.MathUtils.clamp(
      detail.intensity ?? 0.5,
      0.1,
      1.0
    );

    const fireworkSpread = detail.burstRadius
      ? detail.burstRadius
      : (38.0 + intensity * 22.0);

    // Blast Wave Displacement: Song xung kich vu no thoi dat cac cum khoi hien huu xung quanh
    if (this.puffs.length > 0) {
      const blastEffectiveRadius = fireworkSpread * (cfg.blastImpulseRadiusMultiplier ?? 1.5);
      const blastImpulseScale = (cfg.blastImpulseScale ?? 22.0) * intensity;

      for (let i = 0; i < this.puffs.length; i++) {
        const puff = this.puffs[i];
        const dist = puff.position.distanceTo(burstPos);
        if (dist < blastEffectiveRadius && dist > 0.05) {
          const falloff = 1.0 - (dist / blastEffectiveRadius);
          const impulse = falloff * falloff * blastImpulseScale;
          _scratchDir.copy(puff.position).sub(burstPos).normalize();
          puff.velocity.addScaledVector(
            _scratchDir,
            impulse
          );

          const maxSpeed = 35.0;
          if (puff.velocity.lengthSq() > maxSpeed * maxSpeed) {
            puff.velocity.normalize().multiplyScalar(maxSpeed);
          }
        }
      }
    }

    // Blast Shockwave Tear on Hạt khói siêu to: register GPU tear disturbance + gentle CPU outward nudge
    const distCfg = cfg?.macroCanopy?.disturbance;
    if (this.macroClouds && this.macroClouds.length > 0 && distCfg?.enabled !== false) {
      const blastRad = fireworkSpread * (distCfg?.burstRadiusMultiplier ?? 1.35);
      const blastStrength = (distCfg?.burstStrength ?? 0.92) * (0.65 + 0.35 * intensity);
      const blastDuration = distCfg?.burstDurationSec ?? 3.2;
      this.registerMacroDisturbance(
        burstPos.x,
        burstPos.y,
        burstPos.z,
        blastRad,
        blastStrength,
        blastDuration,
        0
      );

      const cpuPushScale = (distCfg?.burstCpuPushScale ?? 16.0) * intensity;
      for (let i = 0; i < this.macroClouds.length; i++) {
        const cloud = this.macroClouds[i];
        const dx = cloud.x - burstPos.x;
        const dy = cloud.y - burstPos.y;
        const dz = cloud.z - burstPos.z;
        const dist = Math.hypot(dx, dy, dz);
        const effPushRad = blastRad + cloud.scale * 0.5;
        if (dist > 0.5 && dist < effPushRad) {
          const falloff = 1.0 - dist / effPushRad;
          const push = falloff * falloff * cpuPushScale;
          const invDist = 1.0 / dist;
          cloud.targetX += dx * invDist * push;
          cloud.targetY += dy * invDist * push * 0.65;
          cloud.targetZ += dz * invDist * push;
        }
      }
    }

    // Khoi mac dinh mau trang; chi khi bat customSmokeColor (hoac legacy hasCustomColor) moi nhan mau tuy chinh
    let smokeColor = DEFAULT_SMOKE_COLOR;
    if (detail.hasCustomSmokeColor !== undefined) {
      if (detail.hasCustomSmokeColor) {
        const customHex = detail.smokeColorHex ?? detail.smokeColor ?? detail.colorHex;
        if (customHex !== undefined && customHex !== null) {
          smokeColor = new THREE.Color(customHex);
        }
      }
    } else if (detail.hasCustomColor && detail.colorHex !== undefined) {
      smokeColor = new THREE.Color(detail.colorHex);
    }

    const hasBurstSmoke = Boolean(detail.hasBurstSmoke)
      || Boolean(detail.burstSmoke)
      || Boolean(detail['burst-smoke'])
      || (
        Array.isArray(detail.effects)
        && detail.effects.some(
          (e) => (typeof e === 'object' && e !== null ? (e.type || e.key) : e) === 'burst-smoke'
        )
      );

    if (!hasBurstSmoke) {
      return;
    }

    // 1. Bien dang the tich 3D khong doi xung (anisotropic stretch tensor)
    // Thiet lap ti le det truc doc Y de khoi bung rong be ngang tu nhien hon
    const stretchX = 0.85 + Math.random() * 0.55;
    const stretchY = 0.58 + Math.random() * 0.42;
    const stretchZ = 0.85 + Math.random() * 0.55;

    // Huong bung phinh bat doi xung cuc dai (dominant blowout vector)
    const blowoutAzimuth = Math.random() * Math.PI * 2;
    const blowoutElev = (Math.random() - 0.5) * Math.PI * 0.65;
    const blowoutDir = _scratchBlowoutDir.set(
      Math.cos(blowoutElev) * Math.cos(blowoutAzimuth),
      Math.sin(blowoutElev),
      Math.cos(blowoutElev) * Math.sin(blowoutAzimuth)
    ).normalize();

    const harmonicPhase = Math.random() * Math.PI * 2;
    // Cohesive overlapping burst cloud radius so lobes hug and bridge into the dense central core
    const burstSpreadRadius = fireworkSpread * (0.08 + 0.04 * intensity);

    const pressure = this.getOccupancyPressure('aerial');
    const lod = this.computeSpawnLod(pressure);
    if (!lod.allowCore) {
      return;
    }

    // Phase 1: Dense Cohesive Center Core (khói dày và liên kết chặt nhất ngay tâm vụ nổ)
    const baseCoreCount = this.unlimited
      ? 6
      : (this.quality === 'high' ? 5 : (this.quality === 'low' ? 2 : 3));
    const coreCount = lod.allowLobes
      ? baseCoreCount
      : Math.max(1, Math.round(baseCoreCount * Math.max(0.5, lod.lodScale)));

    for (let i = 0; i < coreCount; i++) {
      const isNucleus = (i === 0);
      _scratchOffset.set(
        (Math.random() - 0.5) * 3.2 * stretchX,
        (Math.random() - 0.5) * 2.4 * stretchY,
        (Math.random() - 0.5) * 3.2 * stretchZ
      );
      _scratchPos.copy(burstPos).add(_scratchOffset);
      _scratchVel.copy(_scratchOffset).normalize().multiplyScalar(
        0.4 + Math.random() * 0.8
      );
      const burstLife = cfg.burstLifeMin + Math.random() * (cfg.burstLifeMax - cfg.burstLifeMin);
      const burstDrag = cfg.burstDragMin + Math.random() * (cfg.burstDragMax - cfg.burstDragMin);
      const burstBuoyancy = cfg.burstBuoyancyMin + Math.random() * (cfg.burstBuoyancyMax - cfg.burstBuoyancyMin);

      this.spawnPuff(
        _scratchPos,
        _scratchVel,
        {
          category: 'aerial',
          isBurstSmoke: true,
          isNucleus: isNucleus,
          nucleusBoost: 1.4,
          life: burstLife,
          scale: ((cfg.burstBaseScale * 1.05) + Math.random() * 2.2) * lod.scaleBoost,
          growth: (cfg.burstGrowth * 0.52) + Math.random() * 0.5,
          drag: burstDrag,
          buoyancy: burstBuoyancy,
          seed: (i * 0.23) % 1.0,
          opacity: (cfg.burstOpacity * 0.95 + Math.random() * 0.04) * lod.opacityScale,
          color: smokeColor
        }
      );
    }

    // Phase 2: Detached Radial Smoke Pockets (Cac cum goi khoi nho bi keo tach ra ngoai)
    const baseLobeCount = this.unlimited
      ? 8
      : (this.quality === 'high' ? 6 : (this.quality === 'low' ? 3 : 4));
    const basePuffsPerLobe = this.unlimited ? 2 : (this.quality === 'high' ? 2 : 1);
    const lobeCount = lod.allowLobes
      ? Math.max(2, Math.round(baseLobeCount * lod.lodScale))
      : 0;
    const puffsPerLobe = lod.lodScale < 0.65
      ? Math.max(1, basePuffsPerLobe - 1)
      : basePuffsPerLobe;

    for (let l = 0; l < lobeCount; l++) {
      const lobeAzimuth = (l / lobeCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const lobeElevation = (Math.random() - 0.5) * Math.PI * 0.75;

      _scratchDir.set(
        Math.cos(lobeElevation) * Math.cos(lobeAzimuth),
        Math.sin(lobeElevation),
        Math.cos(lobeElevation) * Math.sin(lobeAzimuth)
      ).normalize();

      // Song dieu hoa khong gian tao goc loi/lom tu nhien quanh duong bien
      const harmonic = Math.sin(lobeAzimuth * 2.0 + harmonicPhase) * 0.25
        + Math.cos(lobeAzimuth * 3.0 - harmonicPhase * 0.5) * 0.16
        + Math.sin(lobeElevation * 2.5) * 0.14;

      const blowoutAlign = Math.max(0.0, _scratchDir.dot(blowoutDir));
      const blowoutBoost = Math.pow(blowoutAlign, 1.6) * 0.40;
      const indent = Math.max(0.0, -_scratchDir.dot(blowoutDir)) * 0.22;

      const lobeDistortion = Math.max(0.55, 0.82 + harmonic + blowoutBoost - indent);
      const lobeDist = burstSpreadRadius * lobeDistortion;

      _scratchOffset.set(
        _scratchDir.x * lobeDist * stretchX,
        _scratchDir.y * lobeDist * stretchY,
        _scratchDir.z * lobeDist * stretchZ
      );

      const isDominantLobe = blowoutAlign > 0.6;
      const lobeScaleMult = isDominantLobe
        ? (1.15 + Math.random() * 0.25)
        : (0.88 + Math.random() * 0.26);

      _scratchLobeCenter.copy(burstPos).add(_scratchOffset);
      const lobeSeed = Math.random();

      for (let p = 0; p < puffsPerLobe; p++) {
        const isNucleus = (p === 0);
        _scratchJitter.set(
          (Math.random() - 0.5) * 3.0 * stretchX,
          (Math.random() - 0.5) * 2.2 * stretchY,
          (Math.random() - 0.5) * 3.0 * stretchZ
        );
        _scratchPos.copy(_scratchLobeCenter).add(_scratchJitter);

        _scratchVel.copy(_scratchOffset).normalize().multiplyScalar(
          0.5 + Math.random() * 0.8
        );
        _scratchVel.x += (Math.random() - 0.5) * 0.6;
        _scratchVel.y += 0.25 + Math.random() * 0.6;
        _scratchVel.z += (Math.random() - 0.5) * 0.6;

        const burstLife = cfg.burstLifeMin + Math.random() * (cfg.burstLifeMax - cfg.burstLifeMin);
        const burstDrag = cfg.burstDragMin + Math.random() * (cfg.burstDragMax - cfg.burstDragMin);
        const burstBuoyancy = cfg.burstBuoyancyMin + Math.random() * (cfg.burstBuoyancyMax - cfg.burstBuoyancyMin);

        this.spawnPuff(
          _scratchPos,
          _scratchVel,
          {
            category: 'aerial',
            isBurstSmoke: true,
            isNucleus: isNucleus,
            nucleusBoost: 1.5,
            life: burstLife,
            scale: ((cfg.burstBaseScale * lobeScaleMult) + Math.random() * 2.2) * lod.scaleBoost,
            growth: (cfg.burstGrowth * 0.52) + Math.random() * 0.6,
            drag: burstDrag,
            buoyancy: burstBuoyancy,
            seed: (lobeSeed + p * 0.19) % 1.0,
            opacity: (cfg.burstOpacity * 0.88 + Math.random() * 0.06) * lod.opacityScale,
            color: smokeColor
          }
        );
      }
    }

    // Phase 3: Perimeter Breakout Tufts (Cac vet mun khoi ria nho gon)
    const baseTuftCount = this.unlimited
      ? 10
      : (this.quality === 'high' ? 7 : (this.quality === 'low' ? 2 : 4));
    const tuftCount = lod.allowTufts
      ? Math.max(1, Math.round(baseTuftCount * lod.lodScale))
      : 0;

    for (let t = 0; t < tuftCount; t++) {
      const tuftAzimuth = Math.random() * Math.PI * 2;
      const tuftElev = (Math.random() - 0.5) * Math.PI * 0.8;
      _scratchDir.set(
        Math.cos(tuftElev) * Math.cos(tuftAzimuth),
        Math.sin(tuftElev),
        Math.cos(tuftElev) * Math.sin(tuftAzimuth)
      ).normalize();

      const tuftDist = burstSpreadRadius * (0.82 + Math.random() * 0.42);
      _scratchPos.set(
        burstPos.x + _scratchDir.x * tuftDist * stretchX,
        burstPos.y + _scratchDir.y * tuftDist * stretchY,
        burstPos.z + _scratchDir.z * tuftDist * stretchZ
      );
      _scratchVel.copy(_scratchDir).multiplyScalar(3.5 + Math.random() * 4.5);

      const burstLife = cfg.burstLifeMin * 0.8 + Math.random() * 4.0;
      const burstDrag = cfg.burstDragMin + Math.random() * 0.8;
      const burstBuoyancy = cfg.burstBuoyancyMin + Math.random() * 0.3;

      this.spawnPuff(
        _scratchPos,
        _scratchVel,
        {
          isNucleus: false,
          life: burstLife,
          scale: (cfg.burstBaseScale * 0.55) + Math.random() * 2.5,
          growth: (cfg.burstGrowth * 0.45) + Math.random() * 0.5,
          drag: burstDrag,
          buoyancy: burstBuoyancy,
          seed: Math.random(),
          opacity: cfg.burstOpacity * 0.72 + Math.random() * 0.05,
          color: smokeColor
        }
      );
    }

    // Phase 4: Radial Burst Streaks (Tia khoi nho bi dau hat phao keo ra)
    if (!cfg.onlyBurstSmoke && lod.allowStreaks) {
      const baseStreakCount = this.unlimited
        ? 14
        : (this.quality === 'high' ? 9 : (this.quality === 'low' ? 3 : 6));
      const streakCount = Math.max(1, Math.round(baseStreakCount * lod.lodScale));

      for (let s = 0; s < streakCount; s++) {
        const sAzimuth = Math.random() * Math.PI * 2;
        const sElev = (Math.random() - 0.5) * Math.PI * 0.85;
        _scratchDir.set(
          Math.cos(sElev) * Math.cos(sAzimuth),
          Math.sin(sElev),
          Math.cos(sElev) * Math.sin(sAzimuth)
        ).normalize();

        const maxStreakDist = fireworkSpread * (0.28 + Math.random() * 0.16);
        const pointsOnStreak = this.quality === 'low' ? 2 : 3;

        for (let p = 1; p <= pointsOnStreak; p++) {
          const frac = p / pointsOnStreak;
          const d = maxStreakDist * (frac * 0.75 + 0.25 * Math.random());
          _scratchPos.set(
            burstPos.x + _scratchDir.x * d * stretchX,
            burstPos.y + _scratchDir.y * d * stretchY,
            burstPos.z + _scratchDir.z * d * stretchZ
          );

          _scratchVel.copy(_scratchDir).multiplyScalar(
            (3.4 + Math.random() * 3.8) * (1.15 - frac * 0.35)
          );
          _scratchVel.x += (Math.random() - 0.5) * 1.2;
          _scratchVel.y += 0.4 + Math.random() * 1.0;
          _scratchVel.z += (Math.random() - 0.5) * 1.2;

          const burstLife = cfg.burstLifeMin * 0.85 + Math.random() * 3.5;
          const burstDrag = cfg.burstDragMin + Math.random() * 0.6;
          const burstBuoyancy = cfg.burstBuoyancyMin + Math.random() * 0.25;

          this.spawnPuff(
            _scratchPos,
            _scratchVel,
            {
              isNucleus: false,
              life: burstLife,
              scale: (cfg.burstBaseScale * (0.45 + 0.25 * (1.0 - frac * 0.5))) + Math.random() * 1.4,
              growth: (cfg.burstGrowth * 0.45) + Math.random() * 0.5,
              drag: burstDrag,
              buoyancy: burstBuoyancy,
              seed: (s * 0.17 + p * 0.29) % 1.0,
              opacity: (cfg.burstOpacity * (0.80 - frac * 0.22)) + Math.random() * 0.04,
              color: smokeColor
            }
          );
        }
      }
    }
  }

  spawnAmbientBurstSmoke(
    burstPos,
    intensity,
    smokeColor,
    cfg
  ) {
    const puffCounts = cfg.ambientBurstPuffCount ?? {
      low: 1,
      medium: 2,
      high: 2,
      unlimited: 3
    };
    const count = this.unlimited
      ? (puffCounts.unlimited ?? 3)
      : (puffCounts[this.quality] ?? 2);

    const scaleMult = cfg.ambientBurstScaleMultiplier ?? 0.95;
    const opacityMult = cfg.ambientBurstOpacityMultiplier ?? 0.75;

    for (let i = 0; i < count; i++) {
      const offset = new THREE.Vector3(
        (Math.random() - 0.5) * 8.0,
        (Math.random() - 0.5) * 6.0,
        (Math.random() - 0.5) * 8.0
      );
      const velocity = offset.clone().normalize().multiplyScalar(
        0.6 + Math.random() * 1.5
      );
      const life = (
        cfg.burstLifeMin +
        Math.random() * (cfg.burstLifeMax - cfg.burstLifeMin)
      ) * 0.85;
      const drag = cfg.burstDragMin + Math.random() * (cfg.burstDragMax - cfg.burstDragMin);
      const buoyancy = (
        cfg.burstBuoyancyMin +
        Math.random() * (cfg.burstBuoyancyMax - cfg.burstBuoyancyMin)
      ) * 0.75;

      const largeScale = (cfg.burstBaseScale * (0.90 + Math.random() * 0.25)) * scaleMult;
      const softOpacity = (cfg.burstOpacity * (0.85 + Math.random() * 0.15)) * opacityMult;

      this.spawnPuff(
        burstPos.clone().add(offset),
        velocity,
        {
          category: 'aerial',
          isNucleus: i === 0,
          nucleusBoost: 1.8,
          life: life,
          scale: largeScale,
          growth: cfg.burstGrowth * 0.65,
          drag: drag,
          buoyancy: buoyancy,
          seed: Math.random(),
          opacity: softOpacity,
          color: smokeColor
        }
      );
    }
  }

  update(deltaTime) {
    if (this.quality === 'off') {
      if (this.activePuffCount > 0) {
        this.clear();
      }
      return;
    }

    this.currentTime += deltaTime;

    if (this.useGpuSimulation) {
      this.smokeUniforms.uTime.value = this.currentTime;
      this.sweepExpiryBuckets();
      this.updateWindVectors();
      if (this.smokeUniforms.uWind) {
        this.smokeUniforms.uWind.value.copy(this.currentWind);
      }

      this.updateMacroPressureGate(deltaTime);

      const midAirInterval = FIREWORK_CONFIG.SMOKE?.spatialCoalescence?.midAirIntervalSec ?? 0.50;
      this.midAirConsolidationTimer += deltaTime;
      if (this.midAirConsolidationTimer >= midAirInterval) {
        this.midAirConsolidationTimer = 0;
        this.consolidateMidAirGpu();
      }
      this.updateMacroCanopy(deltaTime);

      const activeCap = this.getActiveGpuCapacity();
      if (
        this.gpuParticleCount > 0
        && this.currentTime > this.maxAliveExpiryTime
      ) {
        this.gpuParticleCount = 0;
        this.gpuCursor = 0;
        this.gpuLaunchCursor = 0;
        this.gpuAerialCursor = 0;
        this.activePuffCount = 0;
        this.activeLaunchCount = 0;
        this.activeAerialCount = 0;
        this.liveGpuCount = 0;
        this.liveLaunchGpuCount = 0;
        this.liveAerialGpuCount = 0;
        this.expiryBuckets.fill(0);
        this.launchExpiryBuckets.fill(0);
        this.aerialExpiryBuckets.fill(0);
        this.slotExpiryBucket.fill(-1);
        this.slotMergeCount.fill(0);
        this.slotDissolving.fill(0);
        this.slotBaseLife.fill(0);
        this.spatialHash.clear();
        this.midAirHash.clear();
        this.midAirConsolidationTimer = 0;
        this.lastSweptBucket = Math.floor(this.currentTime / EXPIRY_BUCKET_DT);
        this.maxAliveExpiryTime = -Infinity;
        this.gpuDirtyMin = -1;
        this.gpuDirtyMax = -1;
        this.gpuDirtyWrapped = false;
        this.smokeGeometry.setDrawRange(
          0,
          0
        );
        return;
      }

      if (this.gpuDirtyMin !== -1) {
        const offset = this.gpuDirtyWrapped ? 0 : this.gpuDirtyMin;
        const count = this.gpuDirtyWrapped
          ? activeCap
          : (this.gpuDirtyMax - this.gpuDirtyMin + 1);

        this.positionsAttr.needsUpdate = true;
        this.velocitiesAttr.needsUpdate = true;
        this.colorsAttr.needsUpdate = true;
        this.sizesAttr.needsUpdate = true;
        this.opacitiesAttr.needsUpdate = true;
        this.seedsAttr.needsUpdate = true;
        this.lifeDataAttr.needsUpdate = true;
        this.smokeParamsAttr.needsUpdate = true;
        this.isLaunchAttr.needsUpdate = true;

        if (this.positionsAttr.updateRange) {
          this.positionsAttr.updateRange.offset = offset * 3;
          this.positionsAttr.updateRange.count = count * 3;
        }
        if (this.velocitiesAttr.updateRange) {
          this.velocitiesAttr.updateRange.offset = offset * 3;
          this.velocitiesAttr.updateRange.count = count * 3;
        }
        if (this.colorsAttr.updateRange) {
          this.colorsAttr.updateRange.offset = offset * 3;
          this.colorsAttr.updateRange.count = count * 3;
        }
        if (this.sizesAttr.updateRange) {
          this.sizesAttr.updateRange.offset = offset;
          this.sizesAttr.updateRange.count = count;
        }
        if (this.opacitiesAttr.updateRange) {
          this.opacitiesAttr.updateRange.offset = offset;
          this.opacitiesAttr.updateRange.count = count;
        }
        if (this.seedsAttr.updateRange) {
          this.seedsAttr.updateRange.offset = offset;
          this.seedsAttr.updateRange.count = count;
        }
        if (this.lifeDataAttr.updateRange) {
          this.lifeDataAttr.updateRange.offset = offset * 4;
          this.lifeDataAttr.updateRange.count = count * 4;
        }
        if (this.smokeParamsAttr.updateRange) {
          this.smokeParamsAttr.updateRange.offset = offset * 4;
          this.smokeParamsAttr.updateRange.count = count * 4;
        }
        if (this.isLaunchAttr.updateRange) {
          this.isLaunchAttr.updateRange.offset = offset;
          this.isLaunchAttr.updateRange.count = count;
        }

        this.gpuDirtyMin = -1;
        this.gpuDirtyMax = -1;
        this.gpuDirtyWrapped = false;
      }

      this.smokeGeometry.setDrawRange(
        0,
        Math.min(this.gpuParticleCount, activeCap)
      );
      return;
    }

    const elapsed = performance.now() / 1000;
    this.smokeUniforms.uTime.value = elapsed;
    const alive = [];
    const cfg = FIREWORK_CONFIG.SMOKE;
    const isHazeEnabled = renderingConfig.smoke?.hazeConsolidation
      ?? cfg.hazeConsolidation
      ?? true;
    const handoverRatio = cfg.hazeHandoverRatio ?? 0.30;
    const hazeRatio = cfg.hazeLifeRatio ?? 0.70;
    const nonPromoterCutoffRatio = cfg.nonPromoterCutoffRatio ?? (handoverRatio * 1.25);

    // Cap nhat dong luc hoc hat (Kinematics with exponential drag, buoyancy, wind shear & turbulent dispersion)
    for (let i = 0; i < this.puffs.length; i++) {
      const puff = this.puffs[i];
      puff.age += deltaTime;

      if (puff.isHaze) {
        // Hat da chuyen sinh: ton tai trong 70% tong thoi gian
        if (puff.age < puff.life) {
          const tHaze = puff.age / puff.life;
          const dragFactor = Math.exp(-puff.drag * deltaTime);
          puff.velocity.multiplyScalar(dragFactor);

          const windActive = puff.age >= (puff.driftDelay || 0);
          if (windActive) {
            const windShear = 0.78 + 0.44 * puff.seed;
            const localWindX = this.currentWind.x * windShear;
            const localWindZ = this.currentWind.z * windShear;
            const localWindY = this.currentWind.y;

            puff.velocity.x = THREE.MathUtils.lerp(
              puff.velocity.x,
              localWindX,
              deltaTime * 0.72
            );
            puff.velocity.z = THREE.MathUtils.lerp(
              puff.velocity.z,
              localWindZ,
              deltaTime * 0.72
            );
            puff.velocity.y = THREE.MathUtils.lerp(
              puff.velocity.y,
              localWindY,
              deltaTime * 0.5
            );
          }

          const dispersionStrength = windActive ? (0.45 + 2.2 * tHaze) : 0.05;
          const noiseX = Math.sin(elapsed * 1.6 + puff.seed * 19.3) * dispersionStrength;
          const noiseZ = Math.cos(elapsed * 1.4 + puff.seed * 23.7) * dispersionStrength;
          puff.velocity.x += noiseX * deltaTime;
          puff.velocity.z += noiseZ * deltaTime;
          puff.velocity.y += puff.buoyancy * deltaTime;

          if (puff.category === 'launch') {
            const horizontalWindSpeed = Math.sqrt(
              this.currentWind.x * this.currentWind.x +
              this.currentWind.z * this.currentWind.z
            );
            const windLoft = horizontalWindSpeed * (cfg.launchWindLoftFactor ?? 0.25);
            const turbFreq = 1.0 + puff.seed * 0.8;
            const turbPhase = puff.seed * 6.2831853;
            const turbAmp = (cfg.launchTurbulenceAmplitude ?? 0.45) * 0.75;
            const wave = Math.sin(elapsed * turbFreq + turbPhase);
            const waveZ = Math.cos(elapsed * turbFreq * 1.1 + turbPhase);
            puff.velocity.x += wave * turbAmp * deltaTime;
            puff.velocity.z += waveZ * turbAmp * deltaTime;
            puff.velocity.y += (windLoft + wave * 0.15) * deltaTime;
          }

          puff.position.addScaledVector(
            puff.velocity,
            deltaTime
          );
          alive.push(puff);
        }
      } else {
        // Giai doan sinh ban dau (30% tong thoi gian)
        const t = puff.age / puff.life;

        // Kiem tra ban giao som sang Ambient Haze o moc 30%
        if (isHazeEnabled && puff.isHazePromoter && t >= handoverRatio) {
          const growthCurve = Math.pow(t, 0.55);
          const growthScale = 1.0 + puff.growth * growthCurve * 0.45;
          const coalescenceMult = puff.isNucleus
            ? (1.0 + (puff.nucleusBoost - 1.0) * THREE.MathUtils.smoothstep(t, 0.05, handoverRatio))
            : 1.0;
          const currentSize = puff.baseScale * growthScale * coalescenceMult;

          const fade = Math.max(0.0, 1.0 - t);
          const expansionThinned = 1.0 / Math.sqrt(Math.max(1.0, growthScale * coalescenceMult * 0.28));
          const currentOpacity = fade * fade * puff.baseOpacity * expansionThinned;

          puff.isHaze = true;
          puff.isHazePromoter = false;
          puff.age = 0;
          puff.life = (puff.initialLife || puff.life) * hazeRatio;
          puff.baseScale = currentSize;
          puff.baseOpacity = currentOpacity;
          puff.drag = cfg.hazeDrag ?? 0.65;
          puff.buoyancy = cfg.hazeBuoyancy ?? 0.16;
          puff.growth = cfg.hazeGrowth ?? 1.45;
          puff.velocity.multiplyScalar(0.45);

          alive.push(puff);
        } else {
          // Hat thuong chua hoac khong chuyen sinh
          // Giai phong hat som: hat khong chuyen sinh chet o moc nonPromoterCutoffRatio (~37.5%)
          const maxSpawnT = puff.isHazePromoter ? handoverRatio : nonPromoterCutoffRatio;

          if (t < maxSpawnT) {
            const dragFactor = Math.exp(-puff.drag * deltaTime);
            puff.velocity.multiplyScalar(dragFactor);

            if (!puff.isNucleus && t > 0.06) {
              // Hat ve tinh ham toc nhe de chim tron vao vung hat nhan dang no to
              puff.velocity.multiplyScalar(Math.exp(-0.85 * deltaTime));
            }

            const windActive = puff.age >= (puff.driftDelay || 0);
            if (windActive) {
              const windShear = 0.78 + 0.44 * puff.seed;
              const localWindX = this.currentWind.x * windShear;
              const localWindZ = this.currentWind.z * windShear;
              const localWindY = this.currentWind.y;

              puff.velocity.x = THREE.MathUtils.lerp(
                puff.velocity.x,
                localWindX,
                deltaTime * 0.72
              );
              puff.velocity.z = THREE.MathUtils.lerp(
                puff.velocity.z,
                localWindZ,
                deltaTime * 0.72
              );
              puff.velocity.y = THREE.MathUtils.lerp(
                puff.velocity.y,
                localWindY,
                deltaTime * 0.5
              );
            }

            const dispersionStrength = windActive ? (0.45 + 2.2 * t) : 0.05;
            const noiseX = Math.sin(elapsed * 1.6 + puff.seed * 19.3) * dispersionStrength;
            const noiseZ = Math.cos(elapsed * 1.4 + puff.seed * 23.7) * dispersionStrength;
            puff.velocity.x += noiseX * deltaTime;
            puff.velocity.z += noiseZ * deltaTime;
            puff.velocity.y += puff.buoyancy * deltaTime;

            if (puff.category === 'launch') {
              const horizontalWindSpeed = Math.sqrt(
                this.currentWind.x * this.currentWind.x +
                this.currentWind.z * this.currentWind.z
              );
              const windLoft = horizontalWindSpeed * (cfg.launchWindLoftFactor ?? 0.25);
              const turbFreq = 1.0 + puff.seed * 0.8;
              const turbPhase = puff.seed * 6.2831853;
              const turbAmp = cfg.launchTurbulenceAmplitude ?? 0.45;
              const wave = Math.sin(elapsed * turbFreq + turbPhase);
              const waveZ = Math.cos(elapsed * turbFreq * 1.1 + turbPhase);
              puff.velocity.x += wave * turbAmp * deltaTime;
              puff.velocity.z += waveZ * turbAmp * deltaTime;
              puff.velocity.y += (windLoft + wave * 0.18) * deltaTime;
            }

            puff.position.addScaledVector(
              puff.velocity,
              deltaTime
            );
            alive.push(puff);
          }
        }
      }
    }

    let nextLaunchCount = 0;
    let nextAerialCount = 0;
    for (let i = 0; i < alive.length; i++) {
      if (alive[i].category === 'launch') {
        nextLaunchCount++;
      } else {
        nextAerialCount++;
      }
    }
    this.activeLaunchCount = nextLaunchCount;
    this.activeAerialCount = nextAerialCount;
    this.puffs = alive;
    this.activePuffCount = this.puffs.length;

    // Cap nhat Float32Array buffers
    const activeCount = this.puffs.length;
    for (let i = 0; i < activeCount; i++) {
      const puff = this.puffs[i];

      this.positionsArray[i * 3] = puff.position.x;
      this.positionsArray[i * 3 + 1] = puff.position.y;
      this.positionsArray[i * 3 + 2] = puff.position.z;

      this.colorsArray[i * 3] = puff.color.r;
      this.colorsArray[i * 3 + 1] = puff.color.g;
      this.colorsArray[i * 3 + 2] = puff.color.b;

      const t = puff.age / puff.life;

      if (puff.isHaze) {
        // Pha suong mu nen: Da sap nhap thanh khoi vi mo, tiep tuc no rong nhe nhang va suy giam don dieu
        const growthHaze = 1.0 + (puff.growth * 0.35) * Math.pow(t, 0.60);
        this.sizesArray[i] = puff.baseScale * growthHaze;

        // Suy giam do mo muon muot ma, khong dung expansionThinned hai lan gay sut do mo dot ngot
        const fadeHaze = Math.max(0.0, 1.0 - t);
        this.opacitiesArray[i] = puff.baseOpacity * Math.pow(fadeHaze, 1.35);
      } else {
        // Pha sinh va sap nhap (Coalescence Window)
        const isDelayActive = (puff.driftDelay || 0) > 0 && puff.age < puff.driftDelay;
        const growthCurve = Math.pow(t, 0.55);
        const growthScale = isDelayActive
          ? (1.0 + puff.growth * 0.15 * (puff.age / puff.driftDelay))
          : (1.0 + puff.growth * growthCurve * 0.45);

        if (puff.isNucleus) {
          // Hat nhan: No phong to dan theo smoothstep de hap thu the tich cac hat ve tinh xung quanh
          const mergeProgress = THREE.MathUtils.smoothstep(t, 0.05, handoverRatio);
          const coalescenceScale = 1.0 + (puff.nucleusBoost - 1.0) * mergeProgress;
          this.sizesArray[i] = puff.baseScale * growthScale * coalescenceScale;

          const fade = Math.max(0.0, 1.0 - t);
          const expansionThinned = 1.0 / Math.sqrt(Math.max(1.0, growthScale * coalescenceScale * 0.28));
          this.opacitiesArray[i] = fade * fade * puff.baseOpacity * expansionThinned;
        } else {
          // Hat ve tinh: Giu kich thuoc goc, tan bien deu de nhuong the tich cho hat nhan
          this.sizesArray[i] = puff.baseScale * growthScale;

          // Chuan hoa dung cu phap: THREE.MathUtils.smoothstep(x, min, max)
          // fadeProgress giam deu tu 1.0 xuong 0.0 giup hat tieu bien hoan toan truoc khi bi cull
          const fadeProgress = 1.0 - THREE.MathUtils.smoothstep(t, 0.06, nonPromoterCutoffRatio);
          const expansionThinned = 1.0 / Math.sqrt(Math.max(1.0, growthScale * 0.25));
          this.opacitiesArray[i] = fadeProgress * fadeProgress * puff.baseOpacity * expansionThinned;
        }
      }

      this.seedsArray[i] = puff.seed;
    }

    if (activeCount > 0) {
      this.smokeGeometry.getAttribute('position').needsUpdate = true;
      this.smokeGeometry.getAttribute('color').needsUpdate = true;
      this.smokeGeometry.getAttribute('aSize').needsUpdate = true;
      this.smokeGeometry.getAttribute('aOpacity').needsUpdate = true;
      this.smokeGeometry.getAttribute('aSeed').needsUpdate = true;
      this.smokeGeometry.setDrawRange(
        0,
        activeCount
      );
    } else {
      this.smokeGeometry.setDrawRange(
        0,
        0
      );
    }
  }

  clear() {
    this.puffs = [];
    this.activePuffCount = 0;
    this.activeLaunchCount = 0;
    this.activeAerialCount = 0;
    this.gpuCursor = 0;
    this.gpuLaunchCursor = 0;
    this.gpuAerialCursor = 0;
    this.gpuParticleCount = 0;
    this.gpuDirtyMin = -1;
    this.gpuDirtyMax = -1;
    this.gpuDirtyWrapped = false;
    this.maxAliveExpiryTime = -Infinity;
    this.liveGpuCount = 0;
    this.liveLaunchGpuCount = 0;
    this.liveAerialGpuCount = 0;
    this.lastSweptBucket = Math.floor(this.currentTime / EXPIRY_BUCKET_DT);
    if (this.expiryBuckets) {
      this.expiryBuckets.fill(0);
    }
    if (this.launchExpiryBuckets) {
      this.launchExpiryBuckets.fill(0);
    }
    if (this.aerialExpiryBuckets) {
      this.aerialExpiryBuckets.fill(0);
    }
    if (this.slotExpiryBucket) {
      this.slotExpiryBucket.fill(-1);
    }
    if (this.slotCategory) {
      this.slotCategory.fill(0);
    }
    if (this.slotOriginType) {
      this.slotOriginType.fill(0);
    }
    if (this.slotMergeCount) {
      this.slotMergeCount.fill(0);
    }
    if (this.slotDissolving) {
      this.slotDissolving.fill(0);
    }
    if (this.slotBaseLife) {
      this.slotBaseLife.fill(0);
    }
    if (this.spatialHash) {
      this.spatialHash.clear();
    }
    if (this.midAirHash) {
      this.midAirHash.clear();
    }
    this.midAirConsolidationTimer = 0;
    this.midAirMergeCount = 0;
    if (this.macroClouds) {
      this.macroClouds.length = 0;
    }
    if (this.macroDisturbances) {
      this.macroDisturbances.length = 0;
    }
    this.updateMacroDisturbances(0);
    this.setParticleLights([]);
    this.macroPromotionCount = 0;
    this.overflowMacroAbsorbCount = 0;
    this.macroSpawnInterceptCount = 0;
    this._macroSpawnAccumulator = 0;
    this._macroSpawnRateEma = 0;
    this._macroAutoGateActive = false;
    this._macroAutoExitTimer = 0;
    if (this.macroCanopyGeometry) {
      this.macroCanopyGeometry.instanceCount = 0;
    }
    if (this.macroCanopyMesh) {
      this.macroCanopyMesh.visible = false;
    }
    if (this.lifeDataArray) {
      this.lifeDataArray.fill(-999999.0);
    }
    if (this.isLaunchArray) {
      this.isLaunchArray.fill(0);
    }
    if (this.priorityArray) {
      this.priorityArray.fill(0);
    }
    if (this.smokeGeometry) {
      this.smokeGeometry.setDrawRange(
        0,
        0
      );
      const positionAttribute = this.smokeGeometry.getAttribute('position');
      if (positionAttribute) positionAttribute.needsUpdate = true;
    }
  }
}
