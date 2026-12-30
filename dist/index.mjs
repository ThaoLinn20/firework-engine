import * as e from "three";
// src/config/fireworks.js
var t = {
	baseSpeed: 96,
	baseDrag: .46,
	dragJitter: .2,
	speedJitter: .1,
	lifeJitter: .15,
	hasApexBrake: !1,
	delayedGravity: !0,
	gravityRampStart: .32,
	gravityRampFull: .55,
	minGravity: .05,
	terminalVelocity: -15,
	flashEnd: .12,
	attenuationStart: .35,
	dissolveStart: .6,
	coolingStart: .55,
	emberStart: .85,
	thermalCooling: !0
}, n = {
	GRAVITY: -30,
	SYSTEM: {
		maxBurstParticles: 1e5,
		maxTrailParticles: 3e5,
		qualityMaxTrailParticles: {
			low: 18e4,
			medium: 3e5,
			high: 5e5
		},
		trailAdaptiveThrottling: {
			enabled: !0,
			startBurstCount: 3500,
			fullBurstCount: 12e3,
			maxStrideMultiplier: 3.2,
			minSpawnChanceMultiplier: .42
		},
		crackleCloudSpeed: 24,
		baseBurstPointSize: 18,
		maxBurstPointSize: 20,
		starHeadCoreRadius: .068,
		starHeadOuterRatio: .4,
		starHeadHaloStop1Alpha: .36,
		starHeadHaloStop2Alpha: .14,
		starHeadColorBoost: 1.85,
		starHeadCoreColorMix: .38,
		burstFadeExponent: 2.15,
		defaultTrailColor: new e.Color(16766720),
		crackleSparkColor: new e.Color(16766842),
		colors: [
			16766720,
			16729344,
			49151,
			16738740,
			8388564,
			9055202
		]
	},
	BURST: {
		baseSpeed: t.baseSpeed,
		baseLife: 2.3,
		dissolveStart: t.dissolveStart,
		attenuationStart: t.attenuationStart,
		baseDrag: t.baseDrag,
		dragJitter: t.dragJitter,
		speedJitter: t.speedJitter,
		lifeJitter: t.lifeJitter,
		baseParticles: 85,
		minParticles: 45,
		maxParticles: 220,
		longBurnMultiplier: 2.2,
		longBurnDissolveStart: .72,
		longBurnGravityScale: .85,
		apexHangStart: .28,
		apexHangEnd: .48,
		apexHangBrakeRate: 9.5,
		apexExpansionDrag: 1.35,
		apexGravityThreshold: .14,
		apexSpeedMultiplier: 1.35,
		apexHangGravityScale: .38,
		apexHangTerminalVelocity: -7,
		terminalVelocity: t.terminalVelocity,
		phaseExpansionEnd: .35,
		phaseApexEnd: .65,
		quadraticDragScale: .11,
		windCouplingScale: .25,
		windInfluenceLongBurn: .16,
		windInfluenceDyingEmber: .21,
		windInfluenceFloating: .11,
		windInfluenceLatePhase: .14,
		starSizeVariance: .06,
		starBrightnessVariance: .1,
		trailStride: .45,
		maxTrailSubSteps: 3,
		defaultTrailSpawnChance: .95,
		defaultTrailColor: 16764764,
		trailLifeScaling: {
			baseScale: .5,
			minRatio: .05,
			kneeRatio: 1.5,
			maxEffectiveRatio: 2.8,
			jitterMin: .88,
			jitterRange: .24,
			thickScale: 1.25,
			thinScale: .65
		},
		throttling: {
			enabled: !0,
			threshold: .7,
			minFloor: .5,
			outlineMinFloor: .7
		}
	},
	DYNAMICS_PROFILES: {
		standard: { ...t },
		geometric: {
			...t,
			baseSpeed: 54,
			baseDrag: .4,
			dragJitter: .05,
			speedJitter: .04,
			lifeJitter: .1,
			gravityRampStart: .35,
			gravityRampFull: .6,
			minGravity: .08,
			terminalVelocity: -14
		},
		willow: {
			...t,
			baseSpeed: 58,
			baseDrag: .2,
			dragJitter: .12,
			lifeJitter: .25,
			gravityRampStart: .2,
			gravityRampFull: .45,
			minGravity: .1,
			terminalVelocity: -9.5,
			attenuationStart: .45,
			dissolveStart: .72,
			thermalCooling: !1
		},
		floating: {
			...t,
			baseSpeed: 36,
			baseDrag: .7,
			dragJitter: .16,
			speedJitter: .12,
			lifeJitter: .2,
			delayedGravity: !1,
			terminalVelocity: -5,
			attenuationStart: .3,
			dissolveStart: .65,
			thermalCooling: !1
		},
		crossette: {
			...t,
			baseSpeed: 62,
			baseDrag: .38,
			dragJitter: .1,
			speedJitter: .08,
			lifeJitter: .1,
			minGravity: .06,
			terminalVelocity: -14
		},
		horsetail: {
			...t,
			baseSpeed: 38,
			baseLife: 3.8,
			baseDrag: .18,
			dragJitter: .08,
			speedJitter: .06,
			lifeJitter: .15,
			gravityRampStart: .1,
			gravityRampFull: .32,
			minGravity: .2,
			terminalVelocity: -17,
			attenuationStart: .52,
			dissolveStart: .82,
			thermalCooling: !1
		},
		comet: {
			...t,
			baseSpeed: 70,
			baseDrag: .3,
			dragJitter: .14,
			gravityRampStart: .28,
			gravityRampFull: .52,
			minGravity: .06,
			terminalVelocity: -16
		}
	},
	SHAPE_MULTIPLIERS: {
		sphere: 1,
		ring: 1.4,
		heart: 1.81,
		flower: 1.58,
		cat: 1.55,
		fish: 1.48,
		smiley: 1.55,
		oval: 1.45,
		willow: 1.35,
		lightning: 1.4,
		star: 1.48,
		"double-helix": 1.15,
		"sparkling-branches": 1.25,
		sphere_uniform: 1.15,
		"sphere-uniform": 1.15,
		egg: 1.5,
		sphere_rings: 1.55,
		"sphere-rings": 1.55,
		horsetail: .58,
		text_word: 1,
		"text-word": 1
	},
	EFFECT_MULTIPLIERS: {
		standard: 1,
		crackle: 1.15,
		floral: 1.18,
		"falling-leaves": .78,
		heart: 1.22,
		strobe: 1.08,
		wave: 1.1,
		flow: 1.08,
		snow: 1.08,
		oval: 1.08,
		flower: 1.12,
		"crysanthemum-spiral": 1.25,
		"crysanthemum-spiral-v2": 1.35,
		"crysanthemum-cc": 1.25,
		"ghost-kamuro": .8,
		ghost: 1.15,
		"double-helix": .9,
		crossette: .6,
		"sparkle-trail": 1,
		"sparkling-branch-comet": 1,
		"sparkle-apex": 1,
		crysanthemum_discrete_trail: 1.25,
		"crysanthemum-discrete-trail": 1.25,
		horsetail: 1
	},
	STROBE_PROFILES: {
		standard: {
			burst: {
				useBaseColor: !0,
				freqMs: 150,
				dutyModulo: 3,
				offFloor: 0,
				peakMultiplier: 1
			},
			comet: {
				flashRateMin: 4.5,
				flashRateRange: 3,
				flashColor: 16777215,
				flashDurationMin: .045,
				flashDurationRange: .025,
				peakScaleMin: 2,
				peakScaleRange: .8,
				peakEmissionMin: 2.5,
				peakEmissionRange: 1.5,
				doubleFlashChance: .15,
				forceAllStars: !1
			}
		},
		white: {
			burst: {
				useBaseColor: !1,
				freqMs: 150,
				rampStartFreqMs: 450,
				rampSlope: 600,
				dutyModulo: 3,
				offFloor: .05,
				peakMultiplier: 1
			},
			comet: {
				flashRateMin: 4.5,
				flashRateRange: 3,
				flashColor: 16777215,
				flashDurationMin: .045,
				flashDurationRange: .025,
				peakScaleMin: 2,
				peakScaleRange: .8,
				peakEmissionMin: 4.2,
				peakEmissionRange: 0,
				doubleFlashChance: .15,
				forceAllStars: !1
			}
		},
		glitter: {
			burst: {
				useBaseColor: !1,
				freqMs: 90,
				dutyModulo: 4,
				offFloor: 0,
				peakMultiplier: 1.5
			},
			comet: {
				flashRateMin: 6.5,
				flashRateRange: 2.5,
				flashColor: 16770457,
				flashDurationMin: .035,
				flashDurationRange: .02,
				peakScaleMin: 2.6,
				peakScaleRange: 0,
				peakEmissionMin: 3.6,
				peakEmissionRange: 0,
				doubleFlashChance: .35,
				forceAllStars: !0
			}
		}
	},
	BOUQUET: {
		default: {
			clusterCountMin: 10,
			clusterCountMax: 20,
			starLife: 3500,
			trailChance: 1
		},
		cometSphere: {
			clusterCountMin: 35,
			clusterCountMax: 45,
			starLife: 3500,
			trailChance: .9
		},
		v2: {
			clusterCountMin: 12,
			clusterCountMax: 22,
			particleCountMultiplier: .65,
			trailChance: 1
		}
	},
	COMET_TADPOLE: {
		headScale: 1.6,
		headBrightness: 11,
		trailLifeMultiplier: .9,
		trailWidthMultiplier: 1.4,
		trailMinDistSq: 1.44,
		swayAmpBase: .3,
		swayAmpMax: .7,
		swayFreq: 1.85,
		arrowFlurryStartProgress: .28,
		standoffDistance: .25,
		arrowInterval: .045,
		arrowSparksMin: 5,
		arrowSparksMax: 8,
		collarRadiusMin: .55,
		collarRadiusMax: 2.6,
		collarBackMin: .45,
		collarBackMax: 2.2,
		arrowConeMinRad: .14,
		arrowConeMaxRad: .38,
		arrowSpeedMin: 14,
		arrowSpeedMax: 24,
		needleDragScale: .65,
		arrowStarLife: .28,
		flurryCount: 36,
		flurryStarLife: .58,
		sparkBrightnessMultiplier: 4.2,
		centerCoreBrightness: 7.5,
		variance: {
			sizeMin: .55,
			sizeMax: 1.65,
			densityMin: .5,
			densityMax: 1.8,
			deflectionMin: .25,
			deflectionMax: 3.2,
			wildDeflectionChance: .3,
			kickImpulseBase: 2.8
		},
		burstShell: {
			clusterCountMin: 18,
			clusterCountMax: 26,
			burstSpeedMin: 45,
			burstSpeedMax: 68,
			childStarLife: 2.2,
			gravityScale: .45
		},
		burstActivationRatio: .35
	},
	COMET_TRAJECTORY_SMOKE: {
		maxPuffs: 14,
		gpuMaxPuffs: 48,
		lifeMin: 5.5,
		lifeMax: 8.5,
		baseScale: 3.6,
		growth: 2.2,
		drag: .95,
		buoyancy: .15,
		opacity: .38,
		nucleusBoost: 2.4,
		driftDelay: .2,
		wakeVelocityRatio: .04
	},
	BURST_SMOKE_TRAIL: {
		maxLeaders: 20,
		gpuMaxLeaders: 36,
		maxPuffsPerLeader: 20,
		gpuMaxPuffsPerLeader: 44,
		minStepDist: .7,
		gpuStepDist: .42,
		maxSubStepsPerFrame: 5,
		lateralJitter: .18,
		lifeMin: 4.5,
		lifeMax: 7.5,
		baseScale: 6.2,
		growth: 1.65,
		drag: 1.15,
		opacity: .24,
		driftDelay: .22,
		nucleusBoost: 1.8,
		wakeVelocityRatio: .05
	},
	ERRATIC_DART: {
		activationRatio: .4,
		triggerRatioMin: .7,
		triggerRatioMax: .76,
		dartSpeedMin: 36,
		dartSpeedMax: 54,
		maxKinks: 2,
		kinkAngleMin: 42,
		kinkAngleMax: 68,
		kinkFlashMultiplier: 2,
		turnRateMax: 6.8,
		turnFreq: 7.2,
		wobbleAmp: 26,
		wobbleFreq: 22,
		dragAfterDart: .12,
		boostLifeDuration: .95,
		flashBrightnessMultiplier: 2.2,
		streakBrightnessMultiplier: 1.35,
		trailOpacity: .48,
		trailInterval: .075,
		trailParticleLife: .9,
		deflectionJitter: .85
	},
	ASCENT: {
		wobbleEnabled: !0,
		maxWobbleAmp: 1.15,
		midWobbleBoost: 1.5,
		baseWobbleFreq: 15,
		freqJitterRatio: .22,
		speedModulationAmp: .22,
		eccentricityMin: .12,
		eccentricityMax: .32,
		harmonicRatioMin: .18,
		harmonicRatioMax: .32,
		axisDriftAmp: .22,
		heightExponent: 1.4,
		trailDispersion: .22,
		midDispersionBoost: 2.2,
		subSteps: 2,
		midSubStepsBonus: 2,
		midExtraParticleChance: .75,
		trailLifeMultiplier: .65,
		trailOpacity: 1
	},
	SHELL_COMET_PHASES: {
		launchEndRatio: .35,
		launchStartIntensity: .25,
		fadeStartMin: .72,
		fadeStartMax: .82,
		turnOffChance: .75,
		dimTargetMin: .15,
		dimTargetMax: .25,
		sputterEnabled: !0,
		sputterShellChance: .4,
		sputterIntervalMin: .22,
		sputterIntervalMax: .48,
		sputterDurationMin: .035,
		sputterDurationMax: .075,
		sputterKickAmp: .85,
		endFlicker: !0,
		strobeFlashScaleMin: .95,
		strobeFlashScaleMax: 1.22,
		strobeDimScale: .38,
		strobeFlashOpacity: .85,
		strobeDimOpacity: .2
	},
	SMOKE: {
		maxGpuParticles: 35e3,
		gpuSimulation: !0,
		qualityCapacities: {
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
				launch: 5e3,
				aerial: 1e4
			},
			unlimited: {
				launch: 1e4,
				aerial: 15e3
			}
		},
		trailLifeMin: 6,
		trailLifeMax: 15,
		burstLifeMin: 25,
		burstLifeMax: 45,
		trailDrag: 1.6,
		burstDragMin: 2.8,
		burstDragMax: 3.6,
		trailBuoyancy: .35,
		launchBuoyancy: 2.2,
		launchDrag: .72,
		launchLifeMin: 2.2,
		launchLifeMax: 4.8,
		burstBuoyancyMin: .55,
		burstBuoyancyMax: .9,
		trailBaseScale: 14,
		launchBaseScale: 7.5,
		launchScaleVariance: 9.5,
		launchNucleusBoost: 1.8,
		launchGrowth: 2.8,
		launchOpacityMin: .22,
		launchOpacityMax: .34,
		launchWindLoftFactor: .25,
		launchTurbulenceAmplitude: .45,
		trailGrowth: 3.5,
		burstBaseScale: 12.5,
		burstGrowth: 2.4,
		trailOpacity: .24,
		burstOpacity: .16,
		burstStarSmoke: {
			lifeRatioLimit: .14,
			wakeVelocityRatio: .12,
			scaleMin: 6.2,
			scaleMax: 10.2,
			growth: 2.2,
			drag: 2.2,
			opacity: .15,
			moduloHigh: 2,
			moduloDefault: 3
		},
		disableFlightSmoke: !0,
		flightSmokeLifeMin: 3.5,
		flightSmokeLifeMax: 6.5,
		flightSmokeStepDist: 2.5,
		flightSmokeScale: 8.2,
		flightSmokeGrowth: 3.8,
		flightSmokeDrag: 1.8,
		flightSmokeBuoyancy: .38,
		flightSmokeOpacity: .21,
		hazeConsolidation: !0,
		hazeChance: .4,
		handoverRatio: .3,
		hazeLifeRatio: .7,
		hazeLifeMin: 10,
		hazeLifeMax: 18,
		hazeDrag: .65,
		hazeBuoyancy: .16,
		hazeGrowth: 1.45,
		coalescenceEnabled: !0,
		coalescenceNucleusRatio: .25,
		coalescenceExpansionBoost: 3.5,
		spatialCoalescence: {
			enabled: !0,
			launchCellSize: 10,
			aerialCellSize: 18,
			trailCellSize: 8.5,
			mergeWindowSec: 7.5,
			mergeWindowRatio: .78,
			maxMerges: 36,
			volumeWeight: 1.35,
			opacityWeight: .48,
			maxMergedScale: 72,
			maxMergedOpacity: .36,
			lifeExtendFactor: .28,
			maxLifeMultiplier: 2.2,
			satelliteLifeRatio: .24,
			satelliteMaxLife: 6.5,
			midAirEnabled: !0,
			midAirIntervalSec: .5,
			midAirMinAgeSec: 1.4,
			midAirCellScale: 1.35,
			midAirDissolveSec: 1.15
		},
		macroCanopy: {
			enabled: !0,
			maxClouds: 30,
			maxBurstTrailClouds: 45,
			maxLaunchClouds: 18,
			launch: {
				enabled: !0,
				promoteMinMerges: 4,
				promoteMinScale: 24,
				mergeRadius: 36,
				baseScaleMin: 22,
				baseScaleMax: 32,
				maxScale: 95,
				baseOpacity: .13,
				maxOpacity: .26,
				lifeMin: 12,
				lifeMax: 18,
				maxLife: 24,
				fadeInSec: 1.5,
				buoyancy: .55,
				groundFloorY: -46,
				groundClearanceScaleFactor: .34,
				absorbRadiusFactor: .55,
				minAbsorbRadius: 22
			},
			promoteMinMerges: 5,
			promoteMinScale: 44,
			mergeRadius: 75,
			baseScaleMin: 48,
			baseScaleMax: 62,
			maxScale: 225,
			baseOpacity: .11,
			maxOpacity: .24,
			lifeMin: 18,
			lifeMax: 26,
			maxLife: 32,
			fadeInSec: 2,
			windFactorMin: .32,
			windFactorMax: .5,
			buoyancy: .1,
			absorbRadiusFactor: .52,
			minAbsorbRadius: 42,
			maxAbsorbs: 30,
			maxAbsorbLifeRatio: .65,
			absorbLifeBonusSec: .85,
			absorbOpacityStep: .14,
			absorbScaleWeight: 1,
			absorbLinearGrowthFactor: .035,
			interceptGrowthScale: .45,
			stateLerpRate: 1.1,
			scaleLerpRate: .3,
			maxScaleGrowthPerSec: 7.5,
			naturalGrowthFactor: .45,
			naturalGrowthExponent: 1.15,
			windDisperseFactor: .12,
			pressureGate: {
				defaultMode: "always",
				rateTimeConstantSec: 1.35,
				enterSpawnRatePerSec: 120,
				exitSpawnRatePerSec: 50,
				enterOccupancy: .38,
				exitOccupancy: .2,
				exitHoldSec: 2,
				interceptRadiusFactor: .55,
				interceptMinRadius: 38
			},
			shape: {
				aspectXMin: 1.28,
				aspectXMax: 1.72,
				aspectYMin: .76,
				aspectYMax: 1.04,
				maxTiltRad: .36,
				windShearStrength: .24,
				lobeSpread: .17,
				detailWarpStrength: .14,
				edgeCarveMin: .14,
				edgeCarveMax: .72
			},
			disturbance: {
				enabled: !0,
				maxCount: 8,
				burstRadiusMultiplier: 1.35,
				burstDurationSec: 3.2,
				burstStrength: .92,
				burstCpuPushScale: 16,
				launchRadius: 24,
				launchDurationSec: 2.4,
				launchStrength: .72,
				launchMinStepDist: 10,
				uvPushStrength: .24
			},
			particleLighting: {
				enabled: !0,
				maxLights: 8,
				launchLightRadius: 72,
				launchLightIntensity: 1.55,
				burstClusterRadius: 95,
				burstClusterIntensity: 1.35,
				dyeStrength: 1.95
			}
		},
		overflowCascade: {
			enabled: !0,
			retentionFloor: .8,
			stage1MergeRadiusScale: 1.5,
			stage1ScaleBoost: 1.32,
			stage1ReclaimProgress: .9,
			macroAbsorptionRadiusScale: 1.5
		},
		maxLights: 4,
		qualityMaxLights: {
			low: 1,
			medium: 2,
			high: 4,
			unlimited: 4
		},
		lighting: {
			tintStrength: .28,
			proximityExponent: 2.8,
			lightPosLerpRate: 8,
			lightColorLerpRate: 4.5,
			lightIntensityAttackRate: 10,
			lightIntensityDecayRate: 3,
			strobeSmokeDamping: .12,
			slotMatchRadius: 90
		},
		blastImpulseScale: 22,
		blastImpulseRadiusMultiplier: 1.5,
		ambientBurstSmokeChance: 1,
		ambientBurstPuffCount: {
			low: 1,
			medium: 2,
			high: 2,
			unlimited: 3
		},
		ambientBurstScaleMultiplier: .95,
		ambientBurstOpacityMultiplier: .75,
		zeroPopping: {
			enabled: !0,
			reclaimProgress: .88,
			lodStartPressure: .45,
			streakDropPressure: .55,
			tuftDropPressure: .68,
			lobeDropPressure: .82,
			volumeCompensationMax: .25,
			alphaSoftenMax: .12
		}
	},
	SECOND_BURST: {
		minParticlesPerChild: 10,
		maxParticlesPerChild: 48,
		defaultScale: .35,
		minScale: .15,
		maxScale: .8,
		defaultLife: .9,
		lifeJitter: .2,
		baseSpeed: 38,
		maxConcurrentChildParticles: 35e3,
		audioThrottleMs: 45,
		maxAudioTriggersPerWindow: 3
	},
	CROSSETTE: {
		minSplitParticles: 6,
		maxSplitParticles: 8,
		branchSpeedMin: 8.5,
		branchSpeedMax: 11,
		trailSpawnChance: .4,
		trailLife: .3,
		trailIntensity: .6
	},
	HORSETAIL: {
		trailLife: .92,
		trailIntensity: .9,
		horizontalDragFactor: .995,
		gravityScale: .38
	},
	CASCADE_WAVE: {
		defaultDuration: .8,
		minDuration: .1,
		maxDuration: 6,
		defaultMode: "parallel-rings",
		defaultRings: 8,
		minRings: 3,
		maxRings: 24,
		defaultAngle: 45,
		minAngle: 0,
		maxAngle: 360,
		lifeJitter: 0,
		dissolveStart: .92,
		attenuationStart: .75
	},
	TERMINAL_FLARE: {
		defaultTriggerRatio: .85,
		minTriggerRatio: .6,
		maxTriggerRatio: .98,
		defaultDuration: .15,
		minDuration: .05,
		maxDuration: .4,
		defaultIntensity: 1.6,
		minIntensity: 1,
		maxIntensity: 6,
		defaultSizeMultiplier: 1.15,
		minSizeMultiplier: 1,
		maxSizeMultiplier: 2.5,
		defaultColor: "random",
		palette: [
			"#ffffff",
			"#ffd700",
			"#00f5ff",
			"#ff007f",
			"#39ff14",
			"#ff5f00",
			"#bf55ec",
			"#0099ff"
		]
	},
	COMET_CLUSTER_NOTRAIL: {
		clusterCountMin: 26,
		clusterCountMax: 32,
		coneHalfAngleDeg: 15,
		axialHeightMinRatio: .76,
		axialHeightMaxRatio: 1.06,
		headScale: .55,
		hdrMultiplier: 2.3
	},
	COMET_LAUNCH_TRAIL: {
		defaultColor: 16766858,
		headScale: .34,
		headBrightness: 3.2,
		innerBrightness: 4.5,
		apexDriftStart: .62,
		apexDriftAmpMin: 1.6,
		apexDriftAmpMax: 3,
		maxStepSpacing: .55,
		sparkChance: .22
	},
	WIGGLE_TRAIL: {
		wiggleAmpMin: 1.4,
		wiggleAmpMax: 2.8,
		wiggleFreqMin: 11,
		wiggleFreqMax: 16.5,
		twistChance: .48,
		twistRadiusMin: 1.8,
		twistRadiusMax: 3.4,
		twistSpinFreqMin: 18,
		twistSpinFreqMax: 26,
		twistCycleFreqMin: 2.2,
		twistCycleFreqMax: 3.6,
		trailLifeScale: .62,
		trailCustomLife: .85,
		trailOpacity: .85,
		maxStepSpacing: .5
	},
	COMET_SINGLE: {
		headScale: .22,
		headBrightness: 6.5,
		innerBrightness: 8,
		innerSizeRatio: .52,
		coreScaleX: .85,
		coreScaleY: 1.7
	},
	WIND: {
		trailWindScale: 1,
		cometLaunchWindDrag: .08,
		cometDecayWindCoupling: .45,
		shellWindFactor: 0
	},
	COMET_DETACHED_TEXT: {
		defaultWord: "HELLO",
		defaultScale: .38,
		defaultLetterSpacing: 1.5,
		defaultTiltAngleDeg: 18,
		worldSpreadScale: 10,
		maxPoints: 240,
		headScale: .26
	},
	COMET_SPIRAL: {
		radius: 1.2,
		radiusMin: .95,
		radiusMax: 1.55,
		startRatioMin: 0,
		startRatioMax: .1,
		rampInRatio: .3,
		angularSpeed: 95,
		angularSpeedMin: 78,
		angularSpeedMax: 115,
		headScale: .22,
		headBrightness: .55,
		headOpacity: .28,
		innerBrightness: .65,
		innerOpacity: .22,
		centerCoreEnabled: !0,
		centerCoreRadius: 1.92,
		centerCoreScaleX: .85,
		centerCoreScaleY: 1.7,
		centerCoreBrightness: 9,
		centerCoreOpacity: 1,
		centerCoreInnerScale: .7,
		centerCoreInnerBrightness: 12,
		centerCoreInnerOpacity: 1,
		tailExpandSpeed: 12,
		tailExpandSpeedMin: 9.5,
		tailExpandSpeedMax: 15.5,
		tailJitterSpeed: .35,
		eccentricityMax: .2,
		harmonicAmpMax: .16,
		axisDriftAmpMax: .65,
		tailLife: 1,
		tailLifeMin: .85,
		tailLifeMax: 1.2,
		tailLifeScale: .8,
		tailOpacity: .9,
		tailGravityScale: .12,
		tailDragScale: .28,
		maxStepSpacing: .25,
		maxAngleStep: .25,
		maxSubSteps: 40,
		sparkChance: .08
	},
	BREATHING_PULSE: {
		frequency: 3,
		dutyRatio: .52,
		inhaleRatio: .14,
		minIntensity: 0,
		maxIntensity: 1.45,
		hotCoreMax: .2,
		colorMaxClamp: 1.85,
		decayRate: 1.55,
		phaseSpread: .17,
		scintillationMinScale: 0,
		scintillationMaxScale: 1.35
	},
	COMET_TRAIL_ORGANIC_FADE: {
		enabled: !0,
		minLife: .04,
		earlyFadeChance: .2,
		earlyFadeMin: .25,
		earlyFadeMax: .58,
		jitterMin: .55,
		jitterMax: 1.45,
		lingerChance: .26,
		lingerMin: 1.55,
		lingerMax: 2.85,
		lingerOpacityScale: .68,
		opacityVariance: .28,
		microDriftSpeed: 1.35,
		spawnSpreadRadius: .85,
		thinSpreadScale: .25,
		thickSpreadScale: 1.45
	}
}, r = Object.freeze({
	particleCountMultiplier: Object.freeze({
		name: "particleCountMultiplier",
		labelKey: "particleCountMultiplier",
		defaultValue: 1,
		softMin: .25,
		softMax: 3,
		softStep: .25,
		hardMin: 0,
		hardMax: 20,
		unit: "x",
		formatValue: (e) => `${Number(e).toFixed(2)}x`
	}),
	starLifeMultiplier: Object.freeze({
		name: "starLifeMultiplier",
		labelKey: "starLifeMultiplier",
		defaultValue: 1,
		softMin: .2,
		softMax: 2.5,
		softStep: .05,
		hardMin: .001,
		hardMax: 10,
		unit: "x",
		formatValue: (e) => `${Number(e).toFixed(2)}x`
	}),
	shellSize: Object.freeze({
		name: "shellSize",
		labelKey: "shellSize",
		defaultValue: 1,
		softMin: .5,
		softMax: 3,
		softStep: .1,
		hardMin: .01,
		hardMax: 20,
		unit: "x",
		formatValue: (e) => `${Number(e) < .1 ? Number(e).toFixed(2) : Number(e).toFixed(1)}x`
	}),
	soundVolume: Object.freeze({
		name: "soundVolume",
		labelKey: "soundVolume",
		defaultValue: 1,
		softMin: 0,
		softMax: 2,
		softStep: .05,
		hardMin: 0,
		hardMax: 5,
		unit: "x",
		formatValue: (e) => `${Number(e).toFixed(2)}x`
	}),
	textScale: Object.freeze({
		name: "textScale",
		labelKey: "textScale",
		defaultValue: .38,
		softMin: .1,
		softMax: 2,
		softStep: .02,
		hardMin: .01,
		hardMax: 20,
		unit: "x",
		formatValue: (e) => `${Number(e).toFixed(2)}x`
	}),
	cascadeDuration: Object.freeze({
		name: "cascadeDuration",
		labelKey: "cascadeDuration",
		defaultValue: .8,
		softMin: .1,
		softMax: 6,
		softStep: .05,
		hardMin: .05,
		hardMax: 30,
		unit: "s",
		formatValue: (e) => `${Number(e).toFixed(2)}s`
	}),
	terminalFlareTriggerRatio: Object.freeze({
		name: "terminalFlareTriggerRatio",
		labelKey: "terminalFlareTriggerRatio",
		defaultValue: .85,
		softMin: .7,
		softMax: .95,
		softStep: .01,
		hardMin: .5,
		hardMax: .99,
		unit: "",
		formatValue: (e) => `${Math.round(Number(e) * 100)}%`
	}),
	terminalFlareDuration: Object.freeze({
		name: "terminalFlareDuration",
		labelKey: "terminalFlareDuration",
		defaultValue: .15,
		softMin: .05,
		softMax: .35,
		softStep: .01,
		hardMin: .01,
		hardMax: 1,
		unit: "s",
		formatValue: (e) => `${Number(e).toFixed(2)}s`
	}),
	terminalFlareIntensity: Object.freeze({
		name: "terminalFlareIntensity",
		labelKey: "terminalFlareIntensity",
		defaultValue: 1.6,
		softMin: 1,
		softMax: 4.5,
		softStep: .1,
		hardMin: 1,
		hardMax: 10,
		unit: "x",
		formatValue: (e) => `${Number(e).toFixed(1)}x`
	}),
	terminalFlareSizeMultiplier: Object.freeze({
		name: "terminalFlareSizeMultiplier",
		labelKey: "terminalFlareSizeMultiplier",
		defaultValue: 1.15,
		softMin: 1,
		softMax: 2.2,
		softStep: .05,
		hardMin: .5,
		hardMax: 5,
		unit: "x",
		formatValue: (e) => `${Number(e).toFixed(2)}x`
	}),
	terminalFlareColor: Object.freeze({
		name: "terminalFlareColor",
		labelKey: "terminalFlareColor",
		defaultValue: "random",
		type: "color",
		normalize: (e) => {
			if (typeof e == "string") {
				let t = e.trim().toLowerCase();
				if (t === "random") return "random";
				if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(t)) return t.length === 4 ? "#" + t[1] + t[1] + t[2] + t[2] + t[3] + t[3] : t;
			}
			return "random";
		}
	}),
	smokeTrailStartTime: Object.freeze({
		name: "smokeTrailStartTime",
		labelKey: "smokeTrailStartTime",
		defaultValue: 0,
		softMin: 0,
		softMax: 2,
		softStep: .05,
		hardMin: 0,
		hardMax: 5,
		unit: "s",
		formatValue: (e) => `${Number(e).toFixed(2)}s`
	}),
	smokeTrailDuration: Object.freeze({
		name: "smokeTrailDuration",
		labelKey: "smokeTrailDuration",
		defaultValue: 1.5,
		softMin: .2,
		softMax: 4,
		softStep: .1,
		hardMin: .1,
		hardMax: 8,
		unit: "s",
		formatValue: (e) => `${Number(e).toFixed(2)}s`
	})
});
function i(e) {
	return r[e] || null;
}
function a(e, t) {
	let n = r[e];
	if (!n) {
		let e = Number(t);
		return isNaN(e) ? 1 : e;
	}
	if (typeof n.normalize == "function") return n.normalize(t);
	if (t == null || isNaN(Number(t))) return n.defaultValue;
	let i = Number(t);
	return Math.max(n.hardMin, Math.min(n.hardMax, i));
}
function o(e) {
	return !e || typeof e != "object" || (e.particleCountMultiplier !== void 0 && (e.particleCountMultiplier = a("particleCountMultiplier", e.particleCountMultiplier)), e.starLifeMultiplier !== void 0 && (e.starLifeMultiplier = a("starLifeMultiplier", e.starLifeMultiplier)), e.shellSize !== void 0 && (e.shellSize = a("shellSize", e.shellSize)), e.textScale !== void 0 && (e.textScale = a("textScale", e.textScale)), e.soundVolume !== void 0 && (e.soundVolume = a("soundVolume", e.soundVolume)), e.cascadeDuration !== void 0 && (e.cascadeDuration = a("cascadeDuration", e.cascadeDuration)), e.terminalFlareTriggerRatio !== void 0 && (e.terminalFlareTriggerRatio = a("terminalFlareTriggerRatio", e.terminalFlareTriggerRatio)), e.terminalFlareDuration !== void 0 && (e.terminalFlareDuration = a("terminalFlareDuration", e.terminalFlareDuration)), e.terminalFlareIntensity !== void 0 && (e.terminalFlareIntensity = a("terminalFlareIntensity", e.terminalFlareIntensity)), e.terminalFlareSizeMultiplier !== void 0 && (e.terminalFlareSizeMultiplier = a("terminalFlareSizeMultiplier", e.terminalFlareSizeMultiplier)), e.terminalFlareColor !== void 0 && (e.terminalFlareColor = a("terminalFlareColor", e.terminalFlareColor)), e.smokeTrailStartTime !== void 0 && (e.smokeTrailStartTime = a("smokeTrailStartTime", e.smokeTrailStartTime)), e.smokeTrailDuration !== void 0 && (e.smokeTrailDuration = a("smokeTrailDuration", e.smokeTrailDuration))), e;
}
// src/config/layers.js
var s = 0, c = 1, l = 2, u = {
	center: new e.Vector3(0, .5, 340),
	launchRadiusX: 120,
	launchRadiusZ: 22,
	noEntryHalfWidth: 100,
	noEntryHalfDepth: 200,
	minBurstY: .5,
	randomMinBurstY: 75,
	maxBurstY: 300,
	minLaunchSpeedY: 65,
	maxLaunchSpeedY: 120,
	boundaryPadding: 12,
	arcRadius: 360,
	sectors: [
		{
			id: "right",
			minAngle: -40 * Math.PI / 180,
			maxAngle: 40 * Math.PI / 180
		},
		{
			id: "center",
			minAngle: 50 * Math.PI / 180,
			maxAngle: 130 * Math.PI / 180
		},
		{
			id: "left",
			minAngle: 140 * Math.PI / 180,
			maxAngle: 220 * Math.PI / 180
		}
	],
	get width() {
		return this.launchRadiusX * 2;
	},
	get depth() {
		return this.launchRadiusZ * 2;
	}
}, d = {
	renderer: {
		antialias: !0,
		exposure: 1.08,
		maxPixelRatio: 2
	},
	post: {
		enabled: !0,
		particleEdgeSoftness: .75,
		bloom: {
			enabled: !0,
			strength: .34,
			radius: .45,
			threshold: .62
		},
		aa: {
			enabled: !1,
			mode: "fxaa"
		}
	},
	wind: {
		speed: 1,
		direction: 25
	},
	smoke: {
		quality: "medium",
		density: 1,
		windSpeed: 1,
		windDirection: 25,
		unlimited: !1,
		lifespanMultiplier: 1,
		hazeConsolidation: !0,
		maxLights: 4,
		gpuSimulation: !0,
		maxGpuParticles: 35e3
	},
	sky: {
		cloudCoverage: .55,
		cloudSpeed: 1,
		cloudDensity: 1,
		cloudScale: 1,
		moonDay: 15,
		moonPhase: "full",
		moonPosition: .8,
		moonAltitude: 500,
		moonSize: 85
	},
	performance: {
		fpsThreshold: 70,
		minFrameCount: 40
	},
	camera: {
		mode: "free",
		speed: 1
	},
	water: {
		mirrorEnabled: !0,
		reflectionResolution: "medium",
		resolutionScale: .5
	}
}, f = class {
	constructor() {
		this.listeners = {};
	}
	on(e, t) {
		return this.listeners[e] || (this.listeners[e] = []), this.listeners[e].push(t), () => this.off(e, t);
	}
	off(e, t) {
		this.listeners[e] && (this.listeners[e] = this.listeners[e].filter((e) => e !== t));
	}
	emit(e, t) {
		if (this.listeners[e]) for (let n of this.listeners[e]) try {
			n(t);
		} catch (t) {
			console.error(`Error in event listener for event "${e}":`, t);
		}
	}
}, p = new f(), m = class {
	constructor(t = {}) {
		this.windSpeed = t.windSpeed ?? d.wind?.speed ?? d.smoke?.windSpeed ?? 1, this.windDirection = t.windDirection ?? d.wind?.direction ?? d.smoke?.windDirection ?? 25, this.turbulenceStrength = t.turbulenceStrength ?? .22, this.thermalDraft = t.thermalDraft ?? .8, this.baseWind = new e.Vector3(), this.currentWind = new e.Vector3(), this.eventSubscriptions = [], this.updateWindVectors(), this.setupEventListeners();
	}
	destroy() {
		for (let e of this.eventSubscriptions) e();
		this.eventSubscriptions = [];
	}
	setupEventListeners() {
		this.eventSubscriptions.push(p.on("wind:speed", (e) => this.setWindSpeed(e)), p.on("wind:direction", (e) => this.setWindDirection(e)));
	}
	updateWindVectors() {
		let e = this.windDirection % 360 * Math.PI / 180, t = 6.04;
		this.baseWind.set(Math.cos(e) * t, this.thermalDraft, Math.sin(e) * t), this.currentWind.copy(this.baseWind).multiplyScalar(this.windSpeed);
	}
	setWindSpeed(e) {
		this.windSpeed = Math.max(0, Number(e) || 0), this.updateWindVectors();
	}
	setWindDirection(e) {
		this.windDirection = Number(e) || 0, this.updateWindVectors();
	}
	setTurbulenceStrength(e) {
		this.turbulenceStrength = Math.max(0, Number(e) || 0);
	}
	getWindVectorAt(t = null, n = 0, r = null) {
		let i = r || new e.Vector3();
		if (i.copy(this.currentWind), t && this.turbulenceStrength > .001) {
			let e = .012, r = Math.sin(t.x * e + n * 1.25) * Math.cos(t.z * e), a = Math.cos(t.z * e + n * 1.15) * Math.sin(t.y * e);
			i.x += r * this.turbulenceStrength * 2.8, i.z += a * this.turbulenceStrength * 2.8;
		}
		return i;
	}
}, h = new m(), g = {
	0: {
		width: 7,
		height: 10,
		points: [
			{
				x: 0,
				y: 9
			},
			{
				x: 1,
				y: 9
			},
			{
				x: 2,
				y: 9
			},
			{
				x: 3,
				y: 9
			},
			{
				x: 4,
				y: 9
			},
			{
				x: 5,
				y: 9
			},
			{
				x: 6,
				y: 9
			},
			{
				x: 0,
				y: 8
			},
			{
				x: 1,
				y: 8
			},
			{
				x: 2,
				y: 8
			},
			{
				x: 3,
				y: 8
			},
			{
				x: 4,
				y: 8
			},
			{
				x: 5,
				y: 8
			},
			{
				x: 6,
				y: 8
			},
			{
				x: 0,
				y: 7
			},
			{
				x: 1,
				y: 7
			},
			{
				x: 5,
				y: 7
			},
			{
				x: 6,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 1,
				y: 6
			},
			{
				x: 5,
				y: 6
			},
			{
				x: 6,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 1,
				y: 5
			},
			{
				x: 5,
				y: 5
			},
			{
				x: 6,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 1,
				y: 4
			},
			{
				x: 5,
				y: 4
			},
			{
				x: 6,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 1,
				y: 3
			},
			{
				x: 5,
				y: 3
			},
			{
				x: 6,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 1,
				y: 2
			},
			{
				x: 5,
				y: 2
			},
			{
				x: 6,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			},
			{
				x: 4,
				y: 1
			},
			{
				x: 5,
				y: 1
			},
			{
				x: 6,
				y: 1
			},
			{
				x: 0,
				y: 0
			},
			{
				x: 1,
				y: 0
			},
			{
				x: 2,
				y: 0
			},
			{
				x: 3,
				y: 0
			},
			{
				x: 4,
				y: 0
			},
			{
				x: 5,
				y: 0
			},
			{
				x: 6,
				y: 0
			}
		]
	},
	1: {
		width: 3,
		height: 10,
		points: [
			{
				x: 2,
				y: 9
			},
			{
				x: 3,
				y: 9
			},
			{
				x: 4,
				y: 9
			},
			{
				x: 2,
				y: 8
			},
			{
				x: 3,
				y: 8
			},
			{
				x: 4,
				y: 8
			},
			{
				x: 2,
				y: 7
			},
			{
				x: 3,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 2,
				y: 6
			},
			{
				x: 3,
				y: 6
			},
			{
				x: 4,
				y: 6
			},
			{
				x: 2,
				y: 5
			},
			{
				x: 3,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 3,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 2,
				y: 3
			},
			{
				x: 3,
				y: 3
			},
			{
				x: 4,
				y: 3
			},
			{
				x: 2,
				y: 2
			},
			{
				x: 3,
				y: 2
			},
			{
				x: 4,
				y: 2
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			},
			{
				x: 4,
				y: 1
			},
			{
				x: 2,
				y: 0
			},
			{
				x: 3,
				y: 0
			},
			{
				x: 4,
				y: 0
			}
		]
	},
	2: {
		width: 7,
		height: 10,
		points: [
			{
				x: 0,
				y: 9
			},
			{
				x: 1,
				y: 9
			},
			{
				x: 2,
				y: 9
			},
			{
				x: 3,
				y: 9
			},
			{
				x: 4,
				y: 9
			},
			{
				x: 5,
				y: 9
			},
			{
				x: 6,
				y: 9
			},
			{
				x: 0,
				y: 8
			},
			{
				x: 1,
				y: 8
			},
			{
				x: 2,
				y: 8
			},
			{
				x: 3,
				y: 8
			},
			{
				x: 4,
				y: 8
			},
			{
				x: 5,
				y: 8
			},
			{
				x: 6,
				y: 8
			},
			{
				x: 5,
				y: 7
			},
			{
				x: 6,
				y: 7
			},
			{
				x: 5,
				y: 6
			},
			{
				x: 6,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 1,
				y: 5
			},
			{
				x: 2,
				y: 5
			},
			{
				x: 3,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 5,
				y: 5
			},
			{
				x: 6,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 1,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 3,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 5,
				y: 4
			},
			{
				x: 6,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 1,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 1,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			},
			{
				x: 4,
				y: 1
			},
			{
				x: 5,
				y: 1
			},
			{
				x: 6,
				y: 1
			},
			{
				x: 0,
				y: 0
			},
			{
				x: 1,
				y: 0
			},
			{
				x: 2,
				y: 0
			},
			{
				x: 3,
				y: 0
			},
			{
				x: 4,
				y: 0
			},
			{
				x: 5,
				y: 0
			},
			{
				x: 6,
				y: 0
			}
		]
	},
	3: {
		width: 7,
		height: 10,
		points: [
			{
				x: 0,
				y: 9
			},
			{
				x: 1,
				y: 9
			},
			{
				x: 2,
				y: 9
			},
			{
				x: 3,
				y: 9
			},
			{
				x: 4,
				y: 9
			},
			{
				x: 5,
				y: 9
			},
			{
				x: 6,
				y: 9
			},
			{
				x: 0,
				y: 8
			},
			{
				x: 1,
				y: 8
			},
			{
				x: 2,
				y: 8
			},
			{
				x: 3,
				y: 8
			},
			{
				x: 4,
				y: 8
			},
			{
				x: 5,
				y: 8
			},
			{
				x: 6,
				y: 8
			},
			{
				x: 5,
				y: 7
			},
			{
				x: 6,
				y: 7
			},
			{
				x: 5,
				y: 6
			},
			{
				x: 6,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 1,
				y: 5
			},
			{
				x: 2,
				y: 5
			},
			{
				x: 3,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 5,
				y: 5
			},
			{
				x: 6,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 1,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 3,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 5,
				y: 4
			},
			{
				x: 6,
				y: 4
			},
			{
				x: 5,
				y: 3
			},
			{
				x: 6,
				y: 3
			},
			{
				x: 5,
				y: 2
			},
			{
				x: 6,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			},
			{
				x: 4,
				y: 1
			},
			{
				x: 5,
				y: 1
			},
			{
				x: 6,
				y: 1
			},
			{
				x: 0,
				y: 0
			},
			{
				x: 1,
				y: 0
			},
			{
				x: 2,
				y: 0
			},
			{
				x: 3,
				y: 0
			},
			{
				x: 4,
				y: 0
			},
			{
				x: 5,
				y: 0
			},
			{
				x: 6,
				y: 0
			}
		]
	},
	4: {
		width: 7,
		height: 10,
		points: [
			{
				x: 0,
				y: 9
			},
			{
				x: 1,
				y: 9
			},
			{
				x: 5,
				y: 9
			},
			{
				x: 6,
				y: 9
			},
			{
				x: 0,
				y: 8
			},
			{
				x: 1,
				y: 8
			},
			{
				x: 5,
				y: 8
			},
			{
				x: 6,
				y: 8
			},
			{
				x: 0,
				y: 7
			},
			{
				x: 1,
				y: 7
			},
			{
				x: 5,
				y: 7
			},
			{
				x: 6,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 1,
				y: 6
			},
			{
				x: 5,
				y: 6
			},
			{
				x: 6,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 1,
				y: 5
			},
			{
				x: 2,
				y: 5
			},
			{
				x: 3,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 5,
				y: 5
			},
			{
				x: 6,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 1,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 3,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 5,
				y: 4
			},
			{
				x: 6,
				y: 4
			},
			{
				x: 5,
				y: 3
			},
			{
				x: 6,
				y: 3
			},
			{
				x: 5,
				y: 2
			},
			{
				x: 6,
				y: 2
			},
			{
				x: 5,
				y: 1
			},
			{
				x: 6,
				y: 1
			},
			{
				x: 5,
				y: 0
			},
			{
				x: 6,
				y: 0
			}
		]
	},
	5: {
		width: 7,
		height: 10,
		points: [
			{
				x: 0,
				y: 9
			},
			{
				x: 1,
				y: 9
			},
			{
				x: 2,
				y: 9
			},
			{
				x: 3,
				y: 9
			},
			{
				x: 4,
				y: 9
			},
			{
				x: 5,
				y: 9
			},
			{
				x: 6,
				y: 9
			},
			{
				x: 0,
				y: 8
			},
			{
				x: 1,
				y: 8
			},
			{
				x: 2,
				y: 8
			},
			{
				x: 3,
				y: 8
			},
			{
				x: 4,
				y: 8
			},
			{
				x: 5,
				y: 8
			},
			{
				x: 6,
				y: 8
			},
			{
				x: 0,
				y: 7
			},
			{
				x: 1,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 1,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 1,
				y: 5
			},
			{
				x: 2,
				y: 5
			},
			{
				x: 3,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 5,
				y: 5
			},
			{
				x: 6,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 1,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 3,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 5,
				y: 4
			},
			{
				x: 6,
				y: 4
			},
			{
				x: 5,
				y: 3
			},
			{
				x: 6,
				y: 3
			},
			{
				x: 5,
				y: 2
			},
			{
				x: 6,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			},
			{
				x: 4,
				y: 1
			},
			{
				x: 5,
				y: 1
			},
			{
				x: 6,
				y: 1
			},
			{
				x: 0,
				y: 0
			},
			{
				x: 1,
				y: 0
			},
			{
				x: 2,
				y: 0
			},
			{
				x: 3,
				y: 0
			},
			{
				x: 4,
				y: 0
			},
			{
				x: 5,
				y: 0
			},
			{
				x: 6,
				y: 0
			}
		]
	},
	6: {
		width: 7,
		height: 10,
		points: [
			{
				x: 0,
				y: 9
			},
			{
				x: 1,
				y: 9
			},
			{
				x: 2,
				y: 9
			},
			{
				x: 3,
				y: 9
			},
			{
				x: 4,
				y: 9
			},
			{
				x: 5,
				y: 9
			},
			{
				x: 6,
				y: 9
			},
			{
				x: 0,
				y: 8
			},
			{
				x: 1,
				y: 8
			},
			{
				x: 2,
				y: 8
			},
			{
				x: 3,
				y: 8
			},
			{
				x: 4,
				y: 8
			},
			{
				x: 5,
				y: 8
			},
			{
				x: 6,
				y: 8
			},
			{
				x: 0,
				y: 7
			},
			{
				x: 1,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 1,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 1,
				y: 5
			},
			{
				x: 2,
				y: 5
			},
			{
				x: 3,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 5,
				y: 5
			},
			{
				x: 6,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 1,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 3,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 5,
				y: 4
			},
			{
				x: 6,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 1,
				y: 3
			},
			{
				x: 5,
				y: 3
			},
			{
				x: 6,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 1,
				y: 2
			},
			{
				x: 5,
				y: 2
			},
			{
				x: 6,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			},
			{
				x: 4,
				y: 1
			},
			{
				x: 5,
				y: 1
			},
			{
				x: 6,
				y: 1
			},
			{
				x: 0,
				y: 0
			},
			{
				x: 1,
				y: 0
			},
			{
				x: 2,
				y: 0
			},
			{
				x: 3,
				y: 0
			},
			{
				x: 4,
				y: 0
			},
			{
				x: 5,
				y: 0
			},
			{
				x: 6,
				y: 0
			}
		]
	},
	7: {
		width: 7,
		height: 10,
		points: [
			{
				x: 0,
				y: 9
			},
			{
				x: 1,
				y: 9
			},
			{
				x: 2,
				y: 9
			},
			{
				x: 3,
				y: 9
			},
			{
				x: 4,
				y: 9
			},
			{
				x: 5,
				y: 9
			},
			{
				x: 6,
				y: 9
			},
			{
				x: 0,
				y: 8
			},
			{
				x: 1,
				y: 8
			},
			{
				x: 2,
				y: 8
			},
			{
				x: 3,
				y: 8
			},
			{
				x: 4,
				y: 8
			},
			{
				x: 5,
				y: 8
			},
			{
				x: 6,
				y: 8
			},
			{
				x: 5,
				y: 7
			},
			{
				x: 6,
				y: 7
			},
			{
				x: 5,
				y: 6
			},
			{
				x: 6,
				y: 6
			},
			{
				x: 5,
				y: 5
			},
			{
				x: 6,
				y: 5
			},
			{
				x: 5,
				y: 4
			},
			{
				x: 6,
				y: 4
			},
			{
				x: 5,
				y: 3
			},
			{
				x: 6,
				y: 3
			},
			{
				x: 5,
				y: 2
			},
			{
				x: 6,
				y: 2
			},
			{
				x: 5,
				y: 1
			},
			{
				x: 6,
				y: 1
			},
			{
				x: 5,
				y: 0
			},
			{
				x: 6,
				y: 0
			}
		]
	},
	8: {
		width: 7,
		height: 10,
		points: [
			{
				x: 0,
				y: 9
			},
			{
				x: 1,
				y: 9
			},
			{
				x: 2,
				y: 9
			},
			{
				x: 3,
				y: 9
			},
			{
				x: 4,
				y: 9
			},
			{
				x: 5,
				y: 9
			},
			{
				x: 6,
				y: 9
			},
			{
				x: 0,
				y: 8
			},
			{
				x: 1,
				y: 8
			},
			{
				x: 2,
				y: 8
			},
			{
				x: 3,
				y: 8
			},
			{
				x: 4,
				y: 8
			},
			{
				x: 5,
				y: 8
			},
			{
				x: 6,
				y: 8
			},
			{
				x: 0,
				y: 7
			},
			{
				x: 1,
				y: 7
			},
			{
				x: 5,
				y: 7
			},
			{
				x: 6,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 1,
				y: 6
			},
			{
				x: 5,
				y: 6
			},
			{
				x: 6,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 1,
				y: 5
			},
			{
				x: 2,
				y: 5
			},
			{
				x: 3,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 5,
				y: 5
			},
			{
				x: 6,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 1,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 3,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 5,
				y: 4
			},
			{
				x: 6,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 1,
				y: 3
			},
			{
				x: 5,
				y: 3
			},
			{
				x: 6,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 1,
				y: 2
			},
			{
				x: 5,
				y: 2
			},
			{
				x: 6,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			},
			{
				x: 4,
				y: 1
			},
			{
				x: 5,
				y: 1
			},
			{
				x: 6,
				y: 1
			},
			{
				x: 0,
				y: 0
			},
			{
				x: 1,
				y: 0
			},
			{
				x: 2,
				y: 0
			},
			{
				x: 3,
				y: 0
			},
			{
				x: 4,
				y: 0
			},
			{
				x: 5,
				y: 0
			},
			{
				x: 6,
				y: 0
			}
		]
	},
	9: {
		width: 7,
		height: 10,
		points: [
			{
				x: 0,
				y: 9
			},
			{
				x: 1,
				y: 9
			},
			{
				x: 2,
				y: 9
			},
			{
				x: 3,
				y: 9
			},
			{
				x: 4,
				y: 9
			},
			{
				x: 5,
				y: 9
			},
			{
				x: 6,
				y: 9
			},
			{
				x: 0,
				y: 8
			},
			{
				x: 1,
				y: 8
			},
			{
				x: 2,
				y: 8
			},
			{
				x: 3,
				y: 8
			},
			{
				x: 4,
				y: 8
			},
			{
				x: 5,
				y: 8
			},
			{
				x: 6,
				y: 8
			},
			{
				x: 0,
				y: 7
			},
			{
				x: 1,
				y: 7
			},
			{
				x: 5,
				y: 7
			},
			{
				x: 6,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 1,
				y: 6
			},
			{
				x: 5,
				y: 6
			},
			{
				x: 6,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 1,
				y: 5
			},
			{
				x: 2,
				y: 5
			},
			{
				x: 3,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 5,
				y: 5
			},
			{
				x: 6,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 1,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 3,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 5,
				y: 4
			},
			{
				x: 6,
				y: 4
			},
			{
				x: 5,
				y: 3
			},
			{
				x: 6,
				y: 3
			},
			{
				x: 5,
				y: 2
			},
			{
				x: 6,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			},
			{
				x: 4,
				y: 1
			},
			{
				x: 5,
				y: 1
			},
			{
				x: 6,
				y: 1
			},
			{
				x: 0,
				y: 0
			},
			{
				x: 1,
				y: 0
			},
			{
				x: 2,
				y: 0
			},
			{
				x: 3,
				y: 0
			},
			{
				x: 4,
				y: 0
			},
			{
				x: 5,
				y: 0
			},
			{
				x: 6,
				y: 0
			}
		]
	},
	A: {
		width: 5,
		height: 8,
		points: [
			{
				x: 2,
				y: 7
			},
			{
				x: 1,
				y: 6
			},
			{
				x: 3,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 1,
				y: 3
			},
			{
				x: 2,
				y: 3
			},
			{
				x: 3,
				y: 3
			},
			{
				x: 4,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 4,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 4,
				y: 1
			},
			{
				x: 0,
				y: 0
			},
			{
				x: 4,
				y: 0
			}
		]
	},
	B: {
		width: 5,
		height: 8,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 1,
				y: 7
			},
			{
				x: 2,
				y: 7
			},
			{
				x: 3,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 4,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 1,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 3,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 4,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 4,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 4,
				y: 1
			},
			{
				x: 0,
				y: 0
			},
			{
				x: 1,
				y: 0
			},
			{
				x: 2,
				y: 0
			},
			{
				x: 3,
				y: 0
			}
		]
	},
	C: {
		width: 5,
		height: 7,
		points: [
			{
				x: 1,
				y: 7
			},
			{
				x: 2,
				y: 7
			},
			{
				x: 3,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			},
			{
				x: 4,
				y: 1
			}
		]
	},
	D: {
		width: 5,
		height: 7,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 1,
				y: 7
			},
			{
				x: 2,
				y: 7
			},
			{
				x: 3,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 4,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 4,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 4,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			}
		]
	},
	E: {
		width: 5,
		height: 7,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 1,
				y: 7
			},
			{
				x: 2,
				y: 7
			},
			{
				x: 3,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 1,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 3,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			},
			{
				x: 4,
				y: 1
			}
		]
	},
	F: {
		width: 5,
		height: 7,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 1,
				y: 7
			},
			{
				x: 2,
				y: 7
			},
			{
				x: 3,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 1,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 3,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 0,
				y: 1
			}
		]
	},
	G: {
		width: 5,
		height: 7,
		points: [
			{
				x: 1,
				y: 7
			},
			{
				x: 2,
				y: 7
			},
			{
				x: 3,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 3,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 4,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 4,
				y: 2
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			},
			{
				x: 4,
				y: 1
			}
		]
	},
	H: {
		width: 5,
		height: 8,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 4,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 1,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 3,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 4,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 4,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 4,
				y: 1
			},
			{
				x: 0,
				y: 0
			},
			{
				x: 4,
				y: 0
			}
		]
	},
	I: {
		width: 5,
		height: 7,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 1,
				y: 7
			},
			{
				x: 2,
				y: 7
			},
			{
				x: 3,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 2,
				y: 6
			},
			{
				x: 2,
				y: 5
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 2,
				y: 3
			},
			{
				x: 2,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			},
			{
				x: 4,
				y: 1
			}
		]
	},
	J: {
		width: 5,
		height: 7,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 1,
				y: 7
			},
			{
				x: 2,
				y: 7
			},
			{
				x: 3,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 4,
				y: 6
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 4,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 4,
				y: 2
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			}
		]
	},
	K: {
		width: 5,
		height: 7,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 3,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 2,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 1,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 2,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 3,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 4,
				y: 1
			}
		]
	},
	L: {
		width: 5,
		height: 7,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			},
			{
				x: 4,
				y: 1
			}
		]
	},
	M: {
		width: 5,
		height: 8,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 1,
				y: 6
			},
			{
				x: 3,
				y: 6
			},
			{
				x: 4,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 2,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 4,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 4,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 4,
				y: 1
			},
			{
				x: 0,
				y: 0
			},
			{
				x: 4,
				y: 0
			}
		]
	},
	N: {
		width: 5,
		height: 8,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 1,
				y: 6
			},
			{
				x: 4,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 2,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 3,
				y: 3
			},
			{
				x: 4,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 3,
				y: 2
			},
			{
				x: 4,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 4,
				y: 1
			},
			{
				x: 0,
				y: 0
			},
			{
				x: 4,
				y: 0
			}
		]
	},
	O: {
		width: 5,
		height: 7,
		points: [
			{
				x: 1,
				y: 7
			},
			{
				x: 2,
				y: 7
			},
			{
				x: 3,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 4,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 4,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 4,
				y: 2
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			}
		]
	},
	P: {
		width: 5,
		height: 7,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 1,
				y: 7
			},
			{
				x: 2,
				y: 7
			},
			{
				x: 3,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 4,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 1,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 3,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 0,
				y: 1
			}
		]
	},
	Q: {
		width: 5,
		height: 8,
		points: [
			{
				x: 1,
				y: 7
			},
			{
				x: 2,
				y: 7
			},
			{
				x: 3,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 4,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 4,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 2,
				y: 2
			},
			{
				x: 4,
				y: 2
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			},
			{
				x: 4,
				y: 0
			}
		]
	},
	R: {
		width: 5,
		height: 7,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 1,
				y: 7
			},
			{
				x: 2,
				y: 7
			},
			{
				x: 3,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 4,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 1,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 3,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 2,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 3,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 4,
				y: 1
			}
		]
	},
	S: {
		width: 5,
		height: 7,
		points: [
			{
				x: 1,
				y: 7
			},
			{
				x: 2,
				y: 7
			},
			{
				x: 3,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 1,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 3,
				y: 4
			},
			{
				x: 4,
				y: 3
			},
			{
				x: 4,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			}
		]
	},
	T: {
		width: 5,
		height: 7,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 1,
				y: 7
			},
			{
				x: 2,
				y: 7
			},
			{
				x: 3,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 2,
				y: 6
			},
			{
				x: 2,
				y: 5
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 2,
				y: 3
			},
			{
				x: 2,
				y: 2
			},
			{
				x: 2,
				y: 1
			}
		]
	},
	U: {
		width: 5,
		height: 7,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 4,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 4,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 4,
				y: 2
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			}
		]
	},
	V: {
		width: 5,
		height: 7,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 4,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 1,
				y: 3
			},
			{
				x: 3,
				y: 3
			},
			{
				x: 1,
				y: 2
			},
			{
				x: 3,
				y: 2
			},
			{
				x: 2,
				y: 1
			}
		]
	},
	W: {
		width: 5,
		height: 7,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 4,
				y: 6
			},
			{
				x: 0,
				y: 5
			},
			{
				x: 4,
				y: 5
			},
			{
				x: 0,
				y: 4
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 4,
				y: 4
			},
			{
				x: 0,
				y: 3
			},
			{
				x: 2,
				y: 3
			},
			{
				x: 4,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 1,
				y: 2
			},
			{
				x: 3,
				y: 2
			},
			{
				x: 4,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 4,
				y: 1
			}
		]
	},
	X: {
		width: 5,
		height: 7,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 4,
				y: 6
			},
			{
				x: 1,
				y: 5
			},
			{
				x: 3,
				y: 5
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 1,
				y: 3
			},
			{
				x: 3,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 4,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 4,
				y: 1
			}
		]
	},
	Y: {
		width: 5,
		height: 7,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 0,
				y: 6
			},
			{
				x: 4,
				y: 6
			},
			{
				x: 1,
				y: 5
			},
			{
				x: 3,
				y: 5
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 2,
				y: 3
			},
			{
				x: 2,
				y: 2
			},
			{
				x: 2,
				y: 1
			}
		]
	},
	Z: {
		width: 5,
		height: 7,
		points: [
			{
				x: 0,
				y: 7
			},
			{
				x: 1,
				y: 7
			},
			{
				x: 2,
				y: 7
			},
			{
				x: 3,
				y: 7
			},
			{
				x: 4,
				y: 7
			},
			{
				x: 4,
				y: 6
			},
			{
				x: 3,
				y: 5
			},
			{
				x: 2,
				y: 4
			},
			{
				x: 1,
				y: 3
			},
			{
				x: 0,
				y: 2
			},
			{
				x: 0,
				y: 1
			},
			{
				x: 1,
				y: 1
			},
			{
				x: 2,
				y: 1
			},
			{
				x: 3,
				y: 1
			},
			{
				x: 4,
				y: 1
			}
		]
	}
};
function _(e) {
	if (!e || typeof e != "string") return "";
	let t = e.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
	return t = t.replace(/đ/g, "d").replace(/Đ/g, "D"), t = t.toUpperCase().replace(/[^A-Z0-9\s]/g, " "), t.replace(/\s+/g, " ").trim();
}
function v(e, t = 4, n = 8) {
	let r = _(e);
	if (!r) return [];
	let i = r.split(/\s+/), a = [];
	for (let e of i) {
		if (!e) continue;
		let r = e.length > n ? e.slice(0, n) : e;
		if (a.push(r), a.length >= t) break;
	}
	return a;
}
function y(t, n = {}) {
	if (!t || typeof t != "string") return [];
	let r = _(t).replace(/\s+/g, "");
	if (!r) return [];
	let i = n.scale ?? .38, a = n.letterSpacing ?? 1.5, o = [], s = 0;
	for (let e = 0; e < r.length; e++) {
		let t = g[r[e]];
		t && (o.push({
			glyph: t,
			offsetX: s
		}), s += t.width + a);
	}
	if (o.length === 0) return [];
	let c = (s - a) * .5, l = [];
	for (let t = 0; t < o.length; t++) {
		let { glyph: n, offsetX: r } = o[t];
		for (let t = 0; t < n.points.length; t++) {
			let a = n.points[t], o = (r + a.x - c) * i, s = (a.y - 4) * i, u = (Math.random() - .5) * .05;
			l.push(new e.Vector3(o, s, u));
		}
	}
	return l;
}
var b = {
	TEXT_GLYPHS: g,
	sanitizeText: _,
	splitCommentIntoWords: v,
	layoutWord: y
}, x = /* @__PURE__ */ new Map(), S = 128;
function C(e, t) {
	let n = `${e}_${t}`, r = x.get(n);
	if (r) return r;
	let i = Math.PI / 180 * 70, a = new Float32Array(e), o = new Float32Array(e);
	for (let t = 0; t < e; t++) {
		let n = e === 1 ? 0 : i - 2 * i * t / (e - 1);
		a[t] = n, o[t] = Math.max(.2, Math.cos(n));
	}
	let s = 0;
	for (let t = 0; t < e; t++) s += o[t];
	let c = new Int32Array(e), l = 0;
	for (let n = 0; n < e; n++) {
		let e = Math.max(4, Math.round(t * o[n] / s));
		c[n] = e, l += e;
	}
	let u = t - l;
	if (u !== 0) {
		let t = 0;
		for (let n = 1; n < e; n++) o[n] > o[t] && (t = n);
		c[t] = Math.max(4, c[t] + u);
	}
	let d = new Int32Array(e), f = 0;
	for (let t = 0; t < e; t++) f += c[t], d[t] = f;
	if (r = {
		ringCount: e,
		safeCount: t,
		latitudes: a,
		ringCounts: c,
		ringThresholds: d
	}, x.size >= S) {
		let e = x.keys().next().value;
		x.delete(e);
	}
	return x.set(n, r), r;
}
var w = class {
	static heartPoint(e) {
		return {
			x: 16 * Math.sin(e) ** 3,
			y: 13 * Math.cos(e) - 5 * Math.cos(2 * e) - 2 * Math.cos(3 * e) - Math.cos(4 * e)
		};
	}
	static rotate3D(e, t, n, r, i, a) {
		let o = e, s = t, c = n, l = Math.cos(r), u = Math.sin(r), d = s * l - c * u, f = s * u + c * l;
		s = d, c = f;
		let p = Math.cos(i), m = Math.sin(i), h = o * p + c * m, g = -o * m + c * p;
		o = h, c = g;
		let _ = Math.cos(a), v = Math.sin(a);
		return {
			x: o * _ - s * v,
			y: o * v + s * _,
			z: c
		};
	}
	static resolveShape(e) {
		switch (e) {
			case "ring":
			case "heart":
			case "star":
			case "willow":
			case "willow-up":
			case "lightning":
			case "oval":
			case "flower":
			case "cat":
			case "fish":
			case "smiley":
			case "galaxy":
			case "double-helix":
			case "sparkling-branches":
			case "sphere_uniform":
			case "egg":
			case "sphere_rings":
			case "sphere_meridians":
			case "horsetail":
			case "text_word": return e;
			case "text-word":
			case "text": return "text_word";
			case "horsetail_waterfall":
			case "waterfall": return "horsetail";
			case "sphere-rings": return "sphere_rings";
			case "sphere-meridians": return "sphere_meridians";
			case "sphere-uniform": return "sphere_uniform";
			case "sparkling-comet-branches":
			case "sparklingCometBranches": return "sparkling-branches";
			case "half-flash": return "half-flash";
			case "split-flash": return "split-flash";
			case "upward-spray": return "upward-spray";
			case "hearth": return "heart";
			default: return "sphere";
		}
	}
	static direction(t, n, r, i, a = null) {
		if (t === "text_word") {
			let t = a?.textWord || a?.word || "HELLO", n = a?.textScale ?? .38, i = a?.letterSpacing ?? 1.5, o = `${t}_${n}_${i}`, s = a?.textPoints;
			if (s && Array.isArray(s) && s.length !== 0 && a?._glyphCacheKey === o || (s = y(t, {
				scale: n,
				letterSpacing: i
			}), a && (a.textPoints = s, a._glyphCacheKey = o)), !s || s.length === 0) return new e.Vector3(0, 1, 0);
			let c = s[r % s.length], l = (a?.tiltAngle ?? 18) * (Math.PI / 180), u = Math.cos(l), d = Math.sin(l), f = c.y * u - c.z * d, p = c.y * d + c.z * u;
			return new e.Vector3(c.x, f, p);
		}
		if (t === "sparkling-branches" || t === "sparkling-comet-branches") {
			let t = a?.branchCount || 5, n = a?.cometsPerBranch || 5, i = Math.floor(r / n) % t, o = i / t * Math.PI * 2, s = i % 3, c = s === 0 ? .65 : s === 1 ? .28 : -.12, l = new e.Vector3(Math.cos(o), c, Math.sin(o)).normalize(), u = Math.abs(l.y) > .9 ? new e.Vector3(1, 0, 0) : new e.Vector3(0, 1, 0), d = new e.Vector3().crossVectors(l, u).normalize(), f = new e.Vector3().crossVectors(d, l).normalize(), p = .05 + Math.random() * .12, m = Math.random() * Math.PI * 2, h = .9 + Math.random() * .25;
			return l.clone().addScaledVector(d, Math.cos(m) * Math.sin(p)).addScaledVector(f, Math.sin(m) * Math.sin(p)).normalize().multiplyScalar(h * 1.65);
		}
		if (t === "upward-spray") {
			let t = Math.random() * Math.PI / 2.2, n = Math.random() * Math.PI * 2, r = Math.sin(t) * Math.cos(n), i = Math.sin(t) * Math.sin(n), a = Math.cos(t) + 1.2;
			return new e.Vector3(r, a, i).normalize();
		}
		if (t === "galaxy") {
			let t = r % 3, n = Math.max(1, Math.floor(Math.max(i, 1) / 3)), a = Math.floor(r / 3) / n, o = a * Math.PI * 5 + Math.PI * 2 / 3 * t, s = .65 + .85 * a, c = Math.cos(o) * s, l = Math.sin(o) * s, u = (Math.random() - .5) * .1 * s;
			return new e.Vector3(c, l, u);
		}
		if (t === "double-helix") {
			let t = r % 2, n = Math.max(1, Math.floor(Math.max(i, 1) / 2)), a = Math.floor(r / 2) / Math.max(1, n - 1), o = a * 3.5 * Math.PI * 2 + t * Math.PI, s = (a - .5) * 2, c = Math.sqrt(Math.max(.08, 1 - s * s * .45)) * .95, l = Math.cos(o) * c + (Math.random() - .5) * .08, u = Math.sin(o) * c + (Math.random() - .5) * .08, d = s + (Math.random() - .5) * .06;
			return new e.Vector3(l, d, u);
		}
		if (t === "split-flash") {
			let t = Math.max(i - 5, 1);
			if (r < t) {
				let n = r % 2 == 0, i = .2 + (Math.floor(r / 2) / Math.max(Math.floor(t / 2), 1)) ** .3 * .8, a = Math.sqrt(Math.max(0, 1 - i * i)), o = Math.PI * (3 - Math.sqrt(5)) * r, s = .02, c = n ? i : -i;
				return new e.Vector3(Math.cos(o) * a + (Math.random() - .5) * s, c + (Math.random() - .5) * s * .7, Math.sin(o) * a + (Math.random() - .5) * s).normalize();
			}
			{
				let n = (r - t) / 5 * Math.PI * 2, i = Math.cos(n), a = Math.sin(n);
				return new e.Vector3(i, 0, a).normalize().multiplyScalar(1.25);
			}
		}
		if (t === "half-flash") {
			let t = Math.max(i - 4, 1);
			if (r < t) {
				let n = r / t, i = Math.sqrt(Math.max(0, 1 - n * n)), a = Math.PI * (3 - Math.sqrt(5)) * r, o = .02;
				return new e.Vector3(Math.cos(a) * i + (Math.random() - .5) * o, n + (Math.random() - .5) * o * .7, Math.sin(a) * i + (Math.random() - .5) * o).normalize();
			}
			{
				let n = (r - t) / 4 * Math.PI * 2, i = Math.cos(n) * .707, a = Math.sin(n) * .707;
				return new e.Vector3(i, -.707, a).normalize().multiplyScalar(1.15);
			}
		}
		if (t === "sphere") {
			let t = Math.max(i, 1), n = 1 - (r + .5) / t * 2, a = Math.sqrt(Math.max(0, 1 - n * n)), o = Math.PI * (3 - Math.sqrt(5)) * r, s = .045;
			return new e.Vector3(Math.cos(o) * a + (Math.random() - .5) * s, n + (Math.random() - .5) * s * .7, Math.sin(o) * a + (Math.random() - .5) * s).normalize();
		}
		if (t === "heart") {
			let t = a?.heartRotation;
			t || (t = {
				x: (Math.random() - .5) * .3,
				y: (Math.random() - .5) * .3,
				z: (Math.random() - .5) * .2
			}, a && (a.heartRotation = t));
			let n = a?.shapeRenderMode === "outline" || !a?.shapeRenderMode, i;
			i = n ? r % 120 / 120 * Math.PI * 2 : Math.random() * Math.PI * 2;
			let o = 16 * Math.sin(i) ** 3, s = 13 * Math.cos(i) - 5 * Math.cos(2 * i) - 2 * Math.cos(3 * i) - Math.cos(4 * i), c = 1 + (Math.sin(i * 3) * .04 + Math.cos(i * 5) * .03);
			o *= c, s *= c;
			let l = this.rotate3D(o, s, 0, t.x, t.y, t.z), u = new e.Vector3(l.x, l.y, l.z), d = u.length();
			return d === 0 ? new e.Vector3(0, 1, 0) : u.normalize().multiplyScalar(d / 20);
		}
		if (t === "ring") {
			let t = !!a?.doubleRing, o = a?.shapeRenderMode === "outline" || !a?.shapeRenderMode, s = a?.shapeRenderMode === "jupiter";
			if (Math.max(.01, a?.outlineThickness ?? (o ? .03 : .06)), s) {
				let t = Math.min(.9, Math.max(.1, a?.ringCoreRatio ?? .42)), i = Math.max(.01, a?.ringCoreJitter ?? .08);
				if (r % Math.max(2, Math.round(1 / t)) === 0) {
					let t = .2 + Math.random() * .22, r = n + (Math.random() - .5) * .08;
					return new e.Vector3(Math.cos(r) * t + (Math.random() - .5) * i, (Math.random() - .5) * i * .7, Math.sin(r) * t + (Math.random() - .5) * i).normalize();
				}
			}
			let c = r / Math.max(1, i) * Math.PI * 2 * (t ? 2 : 1), l = 0, u = 0, d = a?.shellType === "ring", f = a?.shellType === "ringV2" || a?.shellType === "ring_v2";
			!d && !f && (l = Math.sin(c * 3) * .05 + Math.cos(c * 5) * .03, u = (Math.random() - .5) * .02);
			let p = .78 + l + u, m = (Math.random() - .5) * .03;
			return t && (m += r % 2 == 0 ? .08 : -.08), new e.Vector3(Math.cos(c) * p, m, Math.sin(c) * p);
		}
		if (t === "star") {
			let t = a?.starRotation;
			t || (t = {
				x: (Math.random() - .5) * .3,
				y: (Math.random() - .5) * .3,
				z: (Math.random() - .5) * .2
			}, a && (a.starRotation = t));
			let r = n % (Math.PI * 2 / 5) / (Math.PI * 2 / 5), i = .38 + .62 * Math.abs(r * 2 - 1) ** 1.8, o = Math.cos(n) * i, s = Math.sin(n) * i, c = (Math.random() - .5) * .08, l = this.rotate3D(o, s, c, t.x, t.y, t.z);
			return new e.Vector3(l.x, l.y, l.z);
		}
		if (t === "willow") return new e.Vector3((Math.random() - .5) * .85, .25 + Math.random() * .55, (Math.random() - .5) * .85).normalize();
		if (t === "willow-up") return new e.Vector3((Math.random() - .5) * 2, Math.random() * 1 + .2, (Math.random() - .5) * 2).normalize();
		if (t === "lightning") {
			let t = Math.sin(n * 6) * .55;
			return new e.Vector3(t + (Math.random() - .5) * .25, .55 + Math.random() * .45, (Math.random() - .5) * .3).normalize();
		}
		if (t === "oval") return new e.Vector3(Math.cos(n) * 1, Math.sin(n) * .55, (Math.random() - .5) * .22).normalize();
		if (t === "flower") {
			let t = .32 + Math.abs(Math.sin(n * 6)) * .95;
			return new e.Vector3(Math.cos(n) * t, Math.sin(n) * t, (Math.random() - .5) * .2).normalize();
		}
		if (t === "cat") {
			let t = r / Math.max(i - 1, 1);
			return t < .2 ? new e.Vector3(-.45 + Math.random() * .2, .9 + Math.random() * .15, (Math.random() - .5) * .1).normalize() : t < .4 ? new e.Vector3(.25 + Math.random() * .2, .9 + Math.random() * .15, (Math.random() - .5) * .1).normalize() : new e.Vector3(Math.cos(n) * .78, Math.sin(n) * .62, (Math.random() - .5) * .16).normalize();
		}
		if (t === "fish") {
			let t = .55 + Math.random() * .4;
			return new e.Vector3(Math.cos(n) * 1.1 * t, Math.sin(n) * .4 * t, (Math.random() - .5) * .16).normalize();
		}
		if (t === "smiley") {
			let t = r / Math.max(i - 1, 1);
			if (t < .12) return new e.Vector3(-.35 + Math.random() * .08, .35 + Math.random() * .08, (Math.random() - .5) * .08).normalize();
			if (t < .24) return new e.Vector3(.28 + Math.random() * .08, .35 + Math.random() * .08, (Math.random() - .5) * .08).normalize();
			if (t < .68) {
				let n = (t - .24) / .44, r = Math.PI + n * Math.PI;
				return new e.Vector3(Math.cos(r) * .48, Math.sin(r) * .42 + .05, (Math.random() - .5) * .08).normalize();
			}
			return new e.Vector3(Math.cos(n) * .92, Math.sin(n) * .92, (Math.random() - .5) * .12).normalize();
		}
		if (t === "egg") {
			let t = Math.max(1, i), n = Math.PI * (3 - Math.sqrt(5)), a = 1 - (2 * r + 1) / t, o = Math.sqrt(Math.max(0, 1 - a * a)), s = r * n, c = Math.cos(s) * o, l = Math.sin(s) * o, u = 1 - .16 * a, d = a * 1.18, f = c * u, p = l * u, m = 1 + (Math.random() - .5) * .09;
			return new e.Vector3(f * m, d * m, p * m);
		}
		if (t === "sphere_rings" || t === "sphere-rings") {
			let t = Math.max(1, i), n = a?.cascadeRings ?? a?.ringCount ?? 5, o = Math.max(2, Math.round(Number(n) || 5)), s = C(o, t), c = s.ringThresholds, l = s.ringCounts, u = s.latitudes, d = 0, f = 0;
			for (let e = 0; e < o; e++) if (r < c[e] || e === o - 1) {
				d = e, f = e === 0 ? 0 : c[e - 1];
				break;
			}
			let p = l[d] || Math.max(1, t), m = r - f, h = u[d], g = Math.cos(h), _ = Math.sin(h), v = d * 1.6180339887, y = m / Math.max(1, p) * Math.PI * 2 + v, b = 1 + (Math.random() - .5) * .02, x = new e.Vector3(g * Math.cos(y) * b, _, g * Math.sin(y) * b);
			return x.ringIndex = d, x.ringCount = o, x.latitude = h, x;
		}
		if (t === "sphere_meridians" || t === "sphere-meridians") {
			let t = Math.max(1, i), n = a?.cascadeRings ?? a?.ringCount ?? 5, o = Math.max(1, Math.round(Number(n) || 5));
			if (t === 1 || r === 0) {
				let t = new e.Vector3(0, 1, 0);
				return t.ringIndex = 0, t.ringCount = o, t;
			}
			if (r === 1) {
				let t = new e.Vector3(0, -1, 0);
				return t.ringIndex = 0, t.ringCount = o, t;
			}
			let s = t - 2, c = o * 2, l = Math.floor(s / c), u = s % c, d = r - 2, f = 0, p = 0, m = 1, h = 0;
			for (let e = 0; e < c; e++) {
				let t = l + +(e < u);
				if (d < f + t || e === c - 1) {
					p = e, m = Math.max(1, t), h = d - f;
					break;
				}
				f += t;
			}
			let g = p % o, _ = p >= o, v = g / o * Math.PI + (_ ? Math.PI : 0), y = (h + 1) / (m + 1) * Math.PI, b = Math.sin(y), x = new e.Vector3(b * Math.cos(v), Math.cos(y), b * Math.sin(v));
			return x.ringIndex = g, x.ringCount = o, x;
		}
		if (t === "sphere_uniform" || t === "sphere-uniform") {
			let t = Math.max(1, i), n = Math.PI * (3 - Math.sqrt(5)), a = 1 - (2 * r + 1) / t, o = Math.sqrt(Math.max(0, 1 - a * a)), s = r * n, c = Math.cos(s) * o, l = Math.sin(s) * o;
			return new e.Vector3(c, a, l).normalize();
		}
		if (t === "horsetail" || t === "waterfall") {
			let t = Math.max(i || 1, 1), n = r === void 0 ? Math.floor(Math.random() * t) : r, a = Math.PI * (3 - Math.sqrt(5)) * n, o = (n + .5) / t, s = .2 + Math.sqrt(o) * .64, c = Math.cos(s), l = Math.sin(s), u = Math.cos(a) * l, d = Math.sin(a) * l;
			return new e.Vector3(u, c, d).normalize();
		}
		return new e.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1).normalize();
	}
	static hasCustomShapeTransform(e) {
		if (!e || typeof e != "object") return !1;
		let t = Number(e.scaleX), n = Number(e.scaleY), r = Number(e.scaleZ), i = Number(e.rotX), a = Number(e.rotY), o = Number(e.rotZ);
		return Number.isFinite(t) && Math.abs(t - 1) > 1e-4 || Number.isFinite(n) && Math.abs(n - 1) > 1e-4 || Number.isFinite(r) && Math.abs(r - 1) > 1e-4 || Number.isFinite(i) && Math.abs(i) > 1e-4 || Number.isFinite(a) && Math.abs(a) > 1e-4 || Number.isFinite(o) && Math.abs(o) > 1e-4;
	}
	static applyShapeTransform(e, t) {
		if (!e || !t) return e;
		let n = Number.isFinite(Number(t.scaleX)) && Number(t.scaleX) > 0 ? Number(t.scaleX) : 1, r = Number.isFinite(Number(t.scaleY)) && Number(t.scaleY) > 0 ? Number(t.scaleY) : 1, i = Number.isFinite(Number(t.scaleZ)) && Number(t.scaleZ) > 0 ? Number(t.scaleZ) : 1, a = e.x * n, o = e.y * r, s = e.z * i, c = Math.PI / 180, l = (Number.isFinite(Number(t.rotX)) ? Number(t.rotX) : 0) * c, u = (Number.isFinite(Number(t.rotY)) ? Number(t.rotY) : 0) * c, d = (Number.isFinite(Number(t.rotZ)) ? Number(t.rotZ) : 0) * c;
		if (Math.abs(l) > 1e-6) {
			let e = Math.cos(l), t = Math.sin(l), n = o * e - s * t, r = o * t + s * e;
			o = n, s = r;
		}
		if (Math.abs(u) > 1e-6) {
			let e = Math.cos(u), t = Math.sin(u), n = a * e + s * t, r = -a * t + s * e;
			a = n, s = r;
		}
		if (Math.abs(d) > 1e-6) {
			let e = Math.cos(d), t = Math.sin(d), n = a * e - o * t, r = a * t + o * e;
			a = n, o = r;
		}
		return e.x = a, e.y = o, e.z = s, e;
	}
}, T = class t {
	static getDynamicsProfile(e, t, r = null) {
		let i = n.DYNAMICS_PROFILES;
		if (!i) return null;
		if (r?.dynamicsProfile && i[r.dynamicsProfile]) return i[r.dynamicsProfile];
		let a = (e || r?.dynamicsType || r?.dynamics || r?.effectType || "").toLowerCase();
		if (a === "willow" || a === "willow-up" || a === "willow-arch" || a === "kamuro" || a === "ghost-kamuro" || a === "falling-comets" || a === "falling-comets-glitter") return i.willow;
		if (a === "crossette") return i.crossette;
		if (a === "horsetail" || a === "horsetail_waterfall" || a === "waterfall") return i.horsetail;
		if (a === "flow" || a === "snow" || a === "slow-burst" || a === "slow_burst" || a === "wave" || a === "falling-leaves" || a === "swimming-star" || a === "galaxy-spin") return i.floating;
		if (a === "bouquet-comet" || a === "comet-ring" || a === "sparkling-branches" || a === "sparkling-branch-comet" || a === "tadpole-spiral" || a === "half-flash" || a === "split-flash") return i.comet;
		let o = (t || r?.shapeType || r?.shape || "").toLowerCase();
		return o === "ring" || o === "heart" || o === "star" || o === "smiley" || o === "cat" || o === "fish" || o === "flower" ? i.geometric : i.standard;
	}
	static computeBreathingIntensity(t, r = 0) {
		let i = n.BREATHING_PULSE || {}, a = i.frequency ?? 3, o = i.dutyRatio ?? .52, s = i.inhaleRatio ?? .14, c = i.minIntensity ?? 0, l = i.maxIntensity ?? 1, u = i.decayRate ?? 1.55, d = i.phaseSpread ?? .17, f = (t.phase || 0) + (t.particleIndex || 0) % 7 * d, p = (t.age * a + f) % 1, m = p < 0 ? p + 1 : p, h = 0;
		if (m <= o) {
			let e = m / Math.max(.01, o);
			h = 1 - e * e * (3 - 2 * e);
		} else if (m >= 1 - s) {
			let e = (m - (1 - s)) / Math.max(.01, s);
			h = e * e * (3 - 2 * e);
		}
		let g = Math.max(0, Math.min(1, r || 0)), _ = l * Math.exp(-u * g);
		return e.MathUtils.lerp(c, _, h);
	}
	static isEffectActive(e, t) {
		if (!e) return !1;
		let n = e.age ?? 0, r = t === "noTrail" || t === "notrail" ? "no-trail" : t === "tadpole_flurry" ? "tadpole-flurry" : t === "erratic_dart" ? "erratic-dart" : t === "dark-phase" || t === "darkPhase" ? "dark_phase" : t === "sync-strobe" || t === "syncStrobe" ? "sync_strobe" : t === "ghost_flare" || t === "ghostFlare" ? "ghost-flare" : t === "breathing_pulse" || t === "breathingPulse" ? "breathing-pulse" : t === "diamond_scintillation" || t === "diamondScintillation" ? "diamond-scintillation" : t;
		if (e.effectWindows && e.effectWindows[r]) {
			let t = e.effectWindows[r];
			for (let e = 0; e < t.length; e++) {
				let r = t[e];
				if (n >= r.start && n <= r.end) return !0;
			}
			return !1;
		}
		if (t === "strobe" || t === "white-strobe" || t === "glitter-strobe") {
			if (e.strobeStart !== void 0) return n >= e.strobeStart && n <= e.strobeEnd;
		} else if (t === "sync_strobe" || t === "sync-strobe" || t === "syncStrobe") {
			if (e.syncStrobeStart !== void 0) return n >= e.syncStrobeStart && n <= e.syncStrobeEnd;
		} else if (t === "dark_phase" || t === "dark-phase" || t === "darkPhase") {
			if (e.darkPhaseStart !== void 0) return n >= e.darkPhaseStart && n <= e.darkPhaseEnd;
		} else if (t === "ghost") {
			if (e.ghostStart !== void 0) return n >= e.ghostStart && n <= e.ghostEnd;
		} else if (t === "crackle") {
			if (e.crackleStart !== void 0) return n >= e.crackleStart && n <= e.crackleEnd;
		} else if (t === "tadpole-flurry" || t === "tadpole_flurry") {
			if (e.tadpoleStart !== void 0) return n >= e.tadpoleStart && n <= e.tadpoleEnd;
		} else if (t === "burst-smoke") {
			if (e.burstSmokeStart !== void 0) return n >= e.burstSmokeStart && n <= e.burstSmokeEnd;
		} else if (t === "no-trail" || t === "noTrail" || t === "notrail") {
			if (e.noTrailStart !== void 0) return n >= e.noTrailStart && n <= (e.noTrailEnd ?? e.maxLife ?? 9999);
			if (e.hasNoTrail) return !0;
		}
		if (e.effectType === t || (t === "no-trail" || t === "noTrail" || t === "notrail") && (e.effectType === "no-trail" || e.effectType === "notrail" || e.effectType === "noTrail")) return !0;
		let i = Array.isArray(e.effects) && e.effects.length > 0 ? e.effects : Array.isArray(e.preset?.effects) ? e.preset.effects : null;
		if (!i) return !1;
		let a = t === "noTrail" || t === "notrail" ? "no-trail" : t === "dark-phase" || t === "darkPhase" ? "dark_phase" : t === "sync-strobe" || t === "syncStrobe" ? "sync_strobe" : t;
		for (let t = 0; t < i.length; t++) {
			let r = i[t];
			if (typeof r == "string") {
				if ((r === "noTrail" || r === "notrail" ? "no-trail" : r === "dark-phase" || r === "darkPhase" ? "dark_phase" : r === "sync-strobe" || r === "syncStrobe" ? "sync_strobe" : r) === a) return !0;
			} else if (r && typeof r == "object") {
				let t = r.type || r.key;
				if ((t === "noTrail" || t === "notrail") && (t = "no-trail"), (t === "dark-phase" || t === "darkPhase") && (t = "dark_phase"), (t === "sync-strobe" || t === "syncStrobe") && (t = "sync_strobe"), t === a) {
					let t = r.start === void 0 ? 0 : Number(r.start), i = r.end === void 0 ? e.maxLife ?? 9999 : Number(r.end);
					if (r.startRatio !== void 0 && !isNaN(r.startRatio) && (t = Number(r.startRatio) * (e.maxLife ?? 1)), r.endRatio !== void 0 && !isNaN(r.endRatio) && (i = Number(r.endRatio) * (e.maxLife ?? 1)), n >= t && n <= i) return !0;
				}
			}
		}
		return !1;
	}
	static SUPPORTED_EFFECTS = /* @__PURE__ */ new Set(/* @__PURE__ */ "standard.crackle.flow.snow.wave.flower.floral.falling-leaves.strobe.white-strobe.glitter-strobe.sync_strobe.sync-strobe.dark_phase.dark-phase.cascade-wave.cascade_wave.cascadeWave.heart.oval.falling-comets.falling-comets-glitter.crysanthemum-trail.crysanthemum-smoke.crysanthemum-spiral.crysanthemum-spiral-v2.crysanthemum-cc.ghost.galaxy-spin.comet-ring.bouquet-comet.willow.swimming-star.ghost-kamuro.double-helix.no-trail.notrail.no-burst.crossette.sparkle-trail.sparkle-apex.sparkling-branch-comet.tadpole-spiral.long-burn.apex-hang.crysanthemum_discrete_trail.crysanthemum-discrete-trail.sphere_rings_wave.sphere-rings-wave.slow-burst.slow_burst.horsetail.horsetail_waterfall".split("."));
	static effectsRegistry = /* @__PURE__ */ new Map();
	static registerEffect(e, t) {
		this.effectsRegistry.set(e, t), this.SUPPORTED_EFFECTS.add(e);
	}
	static normalizeEffectType(e) {
		return this.SUPPORTED_EFFECTS.has(e) ? e : "standard";
	}
	static clamp(e, t, n) {
		return Math.min(n, Math.max(t, e));
	}
	static lerp(e, t, n) {
		return e + (t - e) * n;
	}
	static createHeightProfile(e, t = {}) {
		let n = t.minBurstY ?? 40, r = t.maxBurstY ?? 300, i = t.sizeMin ?? .85, a = t.sizeMax ?? 1.55, o = t.brightnessMin ?? .9, s = t.brightnessMax ?? 1.9, c = t.sizeCurve ?? .9, l = t.brightnessCurve ?? 1.15, u = this.clamp((e - n) / Math.max(r - n, 1), 0, 1), d = u ** +c, f = u ** +l;
		return {
			normalized: u,
			sizeMultiplier: this.lerp(i, a, d),
			brightnessMultiplier: this.lerp(o, s, f)
		};
	}
	static extractEffectTimings(e, t) {
		if (!Array.isArray(e) || e.length === 0) return [];
		let n = [];
		for (let r = 0; r < e.length; r++) {
			let i = e[r];
			if (!i || typeof i != "object") continue;
			let a = i.type || i.key;
			t.includes(a) && (i.start !== void 0 || i.end !== void 0 || i.startRatio !== void 0 || i.endRatio !== void 0) && n.push({
				start: i.start === void 0 ? void 0 : Number(i.start),
				end: i.end === void 0 ? void 0 : Number(i.end),
				startRatio: i.startRatio === void 0 ? void 0 : Number(i.startRatio),
				endRatio: i.endRatio === void 0 ? void 0 : Number(i.endRatio)
			});
		}
		return n;
	}
	static isTimingWindowActive(e, t, n) {
		if (!Array.isArray(e) || e.length === 0) return !0;
		let r = Number.isFinite(n) && n > 0;
		for (let i = 0; i < e.length; i++) {
			let a = e[i], o = Number.isFinite(a.startRatio) && r ? a.startRatio * n : Number.isFinite(a.start) ? a.start : 0, s = Number.isFinite(a.endRatio) && r ? a.endRatio * n : Number.isFinite(a.end) ? a.end : r ? n : Infinity;
			if (t >= o && t <= s) return !0;
		}
		return !1;
	}
	static initialize(t, n, r = null) {
		let i = this.normalizeEffectType(t), a = Array.isArray(r?.effects) ? r.effects : [], o = a.map((e) => typeof e == "object" && e ? e.type || e.key : e), s = !!r?.strobe || o.includes("strobe") || o.includes("white-strobe") || o.includes("glitter-strobe"), c = !!r?.crackle || o.includes("crackle"), l = !!r?.ghost || o.includes("ghost") || i === "ghost", u = !!r?.flow || o.includes("flow") || i === "flow", d = !!r?.crossette || o.includes("crossette") || i === "crossette", f = !!r?.slowBurst || !!r?.["slow-burst"] || !!r?.slow_burst || o.includes("slow-burst") || o.includes("slow_burst") || i === "slow-burst" || i === "slow_burst", p = {
			flow: this.extractEffectTimings(a, ["flow"]),
			strobe: this.extractEffectTimings(a, [
				"strobe",
				"white-strobe",
				"glitter-strobe"
			]),
			crackle: this.extractEffectTimings(a, ["crackle"]),
			slowBurst: this.extractEffectTimings(a, ["slow-burst", "slow_burst"]),
			noTrail: this.extractEffectTimings(a, [
				"no-trail",
				"notrail",
				"noTrail"
			])
		}, m = !!r?.noTrail || o.includes("no-trail") || o.includes("notrail") || i === "notrail" || i === "no-trail", h = p.noTrail.length > 0 ? p.noTrail[0] : null, g = new Float32Array(n), _ = new Float32Array(n), v = new Float32Array(n), y = 0;
		for (let e = 0; e < n; e++) g[e] = (Math.random() - .5) * 3.2, s || i === "strobe" || i === "white-strobe" || i === "glitter-strobe" || i === "falling-comets-glitter" ? (e % 12 == 0 && (y = Math.random() * Math.PI * 2), _[e] = y) : _[e] = Math.random() * Math.PI * 2, v[e] = .25 + Math.random() * .95;
		let b = {
			x: 1,
			y: 0,
			z: 0
		};
		if (l) {
			let t = new e.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize();
			b = {
				x: t.x,
				y: t.y,
				z: t.z
			};
		}
		return {
			effectType: i,
			strobe: s,
			crackle: c,
			ghost: l,
			flow: u,
			crossette: d,
			slowBurst: f,
			noTrail: m && !h,
			noTrailTiming: h,
			effectTimings: p,
			spin: g,
			phase: _,
			turbulence: v,
			ghostAxis: b
		};
	}
	static materialOpacity(e, t, n, r) {
		let i = this.normalizeEffectType(e), a = this.effectsRegistry.get(i);
		return a && typeof a.materialOpacity == "function" ? a.materialOpacity(t, n, r) : r;
	}
	static updateVelocity(e, t, n, r, i, a) {
		let o = this.normalizeEffectType(a?.effectType ?? "standard"), s = .3, c, l = !1, u = !1, d = .8, f = .35, p, m = !1, h = 2.5, g = .15, _ = this.effectsRegistry.get(o);
		if (_ && typeof _.updateVelocity == "function") {
			let o = _.updateVelocity(e, t, n, r, i, a);
			o && (o.gravityScale !== void 0 && (s = o.gravityScale), o.dragCoefficient !== void 0 && (c = o.dragCoefficient), o.drag !== void 0 && (c = o.drag), o.emitSpark !== void 0 && (l = o.emitSpark), o.spawnTrail !== void 0 && (u = o.spawnTrail), o.trailLife !== void 0 && (d = o.trailLife), o.trailIntensity !== void 0 && (f = o.trailIntensity), o.trailSpawnChance !== void 0 && (p = o.trailSpawnChance), o.spawnSmoke !== void 0 && (m = o.spawnSmoke), o.smokeLife !== void 0 && (h = o.smokeLife), o.smokeOpacity !== void 0 && (g = o.smokeOpacity));
		}
		let v = this.isTimingWindowActive(a?.effectTimings?.strobe, r, i), y = this.isTimingWindowActive(a?.effectTimings?.crackle, r, i), b = this.isTimingWindowActive(a?.effectTimings?.flow, r, i), x = this.isTimingWindowActive(a?.effectTimings?.slowBurst, r, i);
		if (a?.strobe && v && o !== "strobe" && o !== "white-strobe" && o !== "glitter-strobe" && (s = .2, e.multiplyScalar(.996)), a?.crackle && y && o !== "crackle") {
			s = .18;
			let n = (a.turbulence[t] || 1) * .03;
			e.x += (Math.random() - .5) * n, e.y += (Math.random() - .5) * n * .5, e.z += (Math.random() - .5) * n, l = !1;
		}
		if (a?.flow && b && o !== "flow") {
			let i = (a.spin[t] || 0) * n, o = Math.cos(i), c = Math.sin(i), l = e.x, p = e.z;
			e.x = l * o - p * c, e.z = l * c + p * o, e.y += Math.sin(r * 3 + (a.phase[t] || 0)) * .02, e.multiplyScalar(.998), s = Math.min(s, .12), u = !0, d = Math.max(d, .25), f = Math.max(f, .3);
		}
		if (a?.slowBurst && x && o !== "snow" && o !== "slow-burst" && o !== "slow_burst") {
			let o = Math.sin(r * 2 + (a.phase[t] || 0)) * .04;
			e.x += o * n, e.z += o * n * .7, e.multiplyScalar(.996);
			let c = i > 0 ? Math.min(1, r / i) : 0, l = .05;
			if (c > .5) {
				let e = (c - .5) / .5;
				l = .05 + e * e * .55;
			}
			s = Math.min(s, l);
		}
		if (a?.shapeType === "half-flash" && t >= a.phase.length - 4 && (u = !0, d = .42, f = .85), a?.shapeType === "split-flash" && t >= a.phase.length - 5 && (u = !0, d = .38, f = .9), a?.noTrail) u = !1;
		else if (a?.effectTimings?.noTrail?.length > 0) this.isTimingWindowActive(a.effectTimings.noTrail, r, i) && (u = !1);
		else if (a?.noTrailTiming) {
			let e = a.noTrailTiming, t = e.startRatio === void 0 ? e.start ?? 0 : e.startRatio * i, n = e.endRatio === void 0 ? e.end ?? i : e.endRatio * i;
			r >= t && r <= n && (u = !1);
		}
		return {
			gravityScale: s,
			dragCoefficient: c,
			emitSpark: l,
			spawnTrail: u,
			trailLife: d,
			trailIntensity: f,
			trailSpawnChance: p,
			spawnSmoke: m,
			smokeLife: h,
			smokeOpacity: g
		};
	}
	static processErraticDart(t, r, i, a) {
		if (!t.hasErraticDart) return a;
		let o = n.ERRATIC_DART || {}, s = t.erraticDartTriggerTime === void 0 ? i >= (t.erraticDartTriggerRatio ?? .72) : t.age >= t.erraticDartTriggerTime;
		if (!t.erraticDartTriggered && s) {
			t.erraticDartTriggered = !0;
			let n = o.dartSpeedMin ?? 36, r = o.dartSpeedMax ?? 54, i = n + Math.random() * (r - n), a = Math.random() * Math.PI * 2, s = Math.acos(Math.random() * 2 - 1), c = new e.Vector3(Math.sin(s) * Math.cos(a), Math.sin(s) * Math.sin(a), Math.cos(s));
			if (t.velocity.length() > .1) {
				let e = t.velocity.clone().normalize();
				c.addScaledVector(e, .2).normalize();
			}
			t.velocity.copy(c.multiplyScalar(i)), t.dragCoefficient = o.dragAfterDart ?? .12;
			let l = o.boostLifeDuration ?? .95;
			t.maxLife = t.age + l, t.erraticDartFlash = o.flashBrightnessMultiplier ?? 3.8;
			let u = o.maxKinks ?? 2, d = Math.random() < .6 && u >= 2 ? 2 : 1, f = .1 + Math.random() * .08;
			t.erraticDartKinkTimes = d === 2 ? [f, f + .22 + Math.random() * .16] : [.14 + Math.random() * .14], t.erraticDartKinkIndex = 0, t.erraticDartTimer = 0;
		}
		let c = a;
		if (t.erraticDartTriggered) {
			if (c = .05, t.erraticDartFlash && t.erraticDartFlash > 1 && (t.erraticDartFlash = Math.max(1, t.erraticDartFlash - r * 1.8)), !t.erraticDartKinkTimes) {
				let e = o.maxKinks ?? 2, n = Math.random() < .6 && e >= 2 ? 2 : 1, r = .1 + Math.random() * .08;
				t.erraticDartKinkTimes = n === 2 ? [r, r + .22 + Math.random() * .16] : [.14 + Math.random() * .14], t.erraticDartKinkIndex = 0, t.erraticDartTimer = 0;
			}
			t.erraticDartTimer = (t.erraticDartTimer || 0) + r;
			let n = t.velocity.length();
			if (n > 1 && t.erraticDartKinkTimes) {
				let r = t.erraticDartKinkIndex ?? 0;
				if (r < t.erraticDartKinkTimes.length && t.erraticDartTimer >= t.erraticDartKinkTimes[r]) {
					t.erraticDartKinkIndex = r + 1;
					let i = t.velocity.clone().normalize(), a = Math.abs(i.y) > .88 ? new e.Vector3(1, 0, 0) : new e.Vector3(0, 1, 0), s = new e.Vector3().crossVectors(i, a).normalize(), c = new e.Vector3().crossVectors(s, i).normalize(), l = Math.random() * Math.PI * 2, u = new e.Vector3().addScaledVector(s, Math.cos(l)).addScaledVector(c, Math.sin(l)).normalize(), d = o.kinkAngleMin ?? 42, f = o.kinkAngleMax ?? 68, p = (d + Math.random() * (f - d)) * Math.PI / 180, m = new e.Vector3().addScaledVector(i, Math.cos(p)).addScaledVector(u, Math.sin(p)).normalize();
					t.velocity.copy(m.multiplyScalar(n));
					let h = o.kinkFlashMultiplier ?? 2.6;
					t.erraticDartFlash = Math.max(t.erraticDartFlash || 1, h);
				}
			}
		}
		return c;
	}
	static resolveParticleColor(r, i, a = {}, o = null) {
		let { strobeFreqMultiplier: s = 1, isSpiralIgnited: c = !0, spiralFlashBonus: l = 1, isRingIgnited: u = !0, ringFlashBonus: d = 1, hasGhostFlare: f = !1, profile: p = null } = a, m = r.baseColor.r, h = r.baseColor.g, g = r.baseColor.b, _ = t.isEffectActive(r, "sync_strobe") || t.isEffectActive(r, "sync-strobe") || !!(r.preset?.syncStrobe || r.preset?.["sync-strobe"] || r.preset?.sync_strobe), v = t.isEffectActive(r, "dark_phase") || t.isEffectActive(r, "dark-phase") || !!(r.preset?.darkPhase || r.preset?.["dark-phase"] || r.preset?.dark_phase);
		if (r.hasErraticDart && r.erraticDartTriggered) {
			if (r.effectType === "white-strobe" || Array.isArray(r.effects) && r.effects.includes("white-strobe") || Array.isArray(r.preset?.effects) && r.preset.effects.includes("white-strobe")) {
				let t = (Math.sin(r.age * 38 * s) + 1) * .5;
				m = e.MathUtils.lerp(m, 2.2, t), h = e.MathUtils.lerp(h, 2.2, t), g = e.MathUtils.lerp(g, 2.2, t);
			}
			return v && (m = 0, h = 0, g = 0), o ? (o.r = m, o.g = h, o.b = g, o) : {
				r: m,
				g: h,
				b: g
			};
		}
		let y = r.effectWindows && (r.effectWindows.strobe || r.effectWindows["white-strobe"] || r.effectWindows["glitter-strobe"] || r.effectWindows.sync_strobe || r.effectWindows["sync-strobe"]) || Array.isArray(r.effects) && r.effects.some((e) => typeof e == "object" && !!e && [
			"strobe",
			"white-strobe",
			"glitter-strobe",
			"sync_strobe",
			"sync-strobe"
		].includes(e.type || e.key)), b = t.isEffectActive(r, "white-strobe"), x = t.isEffectActive(r, "glitter-strobe") || r.effectType === "falling-comets-glitter", S = (t.isEffectActive(r, "strobe") || !y && (r.preset?.strobe || r.effectState?.strobe)) && r.preset?.shellType !== "crysanthemumNested", C = r.effectWindows && r.effectWindows.ghost || Array.isArray(r.effects) && r.effects.some((e) => typeof e == "object" && !!e && (e.type || e.key) === "ghost"), w = t.isEffectActive(r, "ghost") || !C && (!!r.preset?.ghost || r.preset?.shellType === "ghost"), T = !!(r.effectWindows && r.effectWindows["breathing-pulse"] || Array.isArray(r.effects) && r.effects.some((e) => typeof e == "object" && !!e && ["breathing-pulse", "breathing_pulse"].includes(e.type || e.key))), E = t.isEffectActive(r, "breathing-pulse") || t.isEffectActive(r, "breathing_pulse") || !T && (Array.isArray(r.effects) && (r.effects.includes("breathing-pulse") || r.effects.includes("breathing_pulse")) || !!r.preset?.breathingPulse || !!r.preset?.["breathing-pulse"] || !!r.preset?.breathing_pulse), D = !!(r.effectWindows && r.effectWindows["diamond-scintillation"] || Array.isArray(r.effects) && r.effects.some((e) => typeof e == "object" && !!e && ["diamond-scintillation", "diamond_scintillation"].includes(e.type || e.key))), O = t.isEffectActive(r, "diamond-scintillation") || t.isEffectActive(r, "diamond_scintillation") || !D && (Array.isArray(r.effects) && (r.effects.includes("diamond-scintillation") || r.effects.includes("diamond_scintillation")) || !!r.preset?.diamondScintillation || !!r.preset?.["diamond-scintillation"] || !!r.preset?.diamond_scintillation), k = r.effectType === "crysanthemum-cc" || Array.isArray(r.effects) && r.effects.includes("crysanthemum-cc") || Array.isArray(r.preset?.effects) && r.preset.effects.includes("crysanthemum-cc") || r.preset?.shellType === "crysanthemumCC";
		if (r.effectType === "sparking") {
			let e = .46 + r.particleIndex * 7 % 11 * .01, t = e + .08;
			if (r.particleIndex % 2 != 0) {
				if (i > t) m = 0, h = 0, g = 0;
				else if (i > e) {
					let n = (t - i) / (t - e);
					m = r.baseColor.r * n, h = r.baseColor.g * n, g = r.baseColor.b * n;
				}
			}
		} else if (r.isDyingEmber || r.preset?.shellType === "crysanthemumNestedChild" && r.preset?.strobe) {
			let e = (r.age + r.phase) * 1e3, t = 120 * s, n = Math.floor(e / t) % 7 == 0 ? 1.5 : .06, a = (1 - i) ** .85;
			m = r.baseColor.r * n * a, h = r.baseColor.g * n * a, g = r.baseColor.b * n * a;
		} else if (b || x || S) {
			if (!b && !x && (r.effectType === "sphere_rings_wave" || r.effectType === "sphere-rings-wave") && !u) m = 0, h = 0, g = 0;
			else {
				let e = (n.STROBE_PROFILES || {})[b ? "white" : x ? "glitter" : "standard"]?.burst || {
					useBaseColor: !0,
					freqMs: 150,
					dutyModulo: 3,
					offFloor: 0,
					peakMultiplier: 1
				}, t = (r.age + r.phase) * 1e3, a = (e.rampStartFreqMs === void 0 ? e.freqMs : Math.max(e.freqMs, e.rampStartFreqMs - (i - .5) * (e.rampSlope || 600))) * s, o = Math.floor(t / a) % e.dutyModulo === 0 ? e.peakMultiplier : e.offFloor;
				!e.useBaseColor || r.preset?.shellType === "strobe" ? (m = o, h = o, g = o) : (m = r.baseColor.r * o, h = r.baseColor.g * o, g = r.baseColor.b * o);
			}
		} else if (_) {
			let e = r.age * 1e3, t = 140 * s, n = +(Math.floor(e / t) % 3 == 0);
			r.preset?.shellType === "sync_strobe" || r.preset?.shellType === "strobe" ? (m = n, h = n, g = n) : (m = r.baseColor.r * n, h = r.baseColor.g * n, g = r.baseColor.b * n);
		} else if (w) {
			let t = 0;
			if (i < .4) t = 0;
			else if (i < .48) {
				let n = (i - .4) / .08;
				t = e.MathUtils.lerp(0, 1.35, Math.sin(n * Math.PI * .5));
			} else if (i < .85) t = 1;
			else {
				let e = (i - .85) / .15;
				t = Math.max(0, 1 - e);
			}
			m = r.baseColor.r * t, h = r.baseColor.g * t, g = r.baseColor.b * t;
		} else if (O) {
			let a = [
				16717636,
				2718207,
				58998,
				13959417,
				16766464,
				58879,
				16777215
			], o = r.particleIndex === void 0 ? 0 : r.particleIndex, s = Math.floor(r.age * 4.5) + o, c = a[Math.abs(s) % a.length], l = (c >> 16 & 255) / 255, u = (c >> 8 & 255) / 255, d = (c & 255) / 255, f = Math.floor(r.age * 6.5 + o * 3) % 4 == 0 ? 2.5 : 1.1;
			if (E) {
				let a = n.BREATHING_PULSE || {}, o = t.computeBreathingIntensity(r, i);
				f *= e.MathUtils.lerp(a.scintillationMinScale ?? .25, a.scintillationMaxScale ?? 1, o);
			}
			m = l * f, h = u * f, g = d * f;
		} else if (E) {
			let e = n.BREATHING_PULSE || {}, a = t.computeBreathingIntensity(r, i), o = e.hotCoreMax ?? .2, s = e.colorMaxClamp ?? 1.85, c = Math.max(.01, e.maxIntensity ?? 1.45), l = Math.min(1, a / c), u = l > .65 ? (l - .65) / .35 * o : 0;
			m = Math.min(s, (r.baseColor.r + u) * a), h = Math.min(s, (r.baseColor.g + u) * a), g = Math.min(s, (r.baseColor.b + u) * a);
		} else if (k && r.color2) {
			if (i < .4) m = r.baseColor.r, h = r.baseColor.g, g = r.baseColor.b;
			else if (i < .48) {
				let t = (i - .4) / .08, n = 1 + Math.sin(t * Math.PI) * .35;
				m = e.MathUtils.lerp(r.baseColor.r, r.color2.r, t) * n, h = e.MathUtils.lerp(r.baseColor.g, r.color2.g, t) * n, g = e.MathUtils.lerp(r.baseColor.b, r.color2.b, t) * n;
			} else if (i < .85) m = r.color2.r, h = r.color2.g, g = r.color2.b;
			else {
				let e = (i - .85) / .15, t = Math.max(0, 1 - e);
				m = r.color2.r * t, h = r.color2.g * t, g = r.color2.b * t;
			}
		} else if (r.effectType === "crysanthemum-spiral" || r.effectType === "crysanthemum-spiral-v2") c ? (m = Math.min(2, r.baseColor.r * l), h = Math.min(2, r.baseColor.g * l), g = Math.min(2, r.baseColor.b * l)) : (m = r.baseColor.r * .02, h = r.baseColor.g * .02, g = r.baseColor.b * .02);
		else if (r.effectType === "sphere_rings_wave" || r.effectType === "sphere-rings-wave") u ? (m = Math.min(2.5, r.baseColor.r * d), h = Math.min(2.5, r.baseColor.g * d), g = Math.min(2.5, r.baseColor.b * d)) : (m = r.baseColor.r * .01, h = r.baseColor.g * .01, g = r.baseColor.b * .01);
		else if (f) {
			let e = r.effectWindows?.["ghost-flare"];
			if (Array.isArray(e) && e.length > 0) {
				let t = e.find((e) => r.age >= e.start && r.age <= e.end);
				if (t) {
					let e = Math.max(.001, t.end - t.start), n = Math.max(0, Math.min(1, (r.age - t.start) / e));
					if (n <= .45) m = r.baseColor.r * .02, h = r.baseColor.g * .02, g = r.baseColor.b * .02;
					else {
						let e = 1.6 * (1 - (n - .45) / .55 * .4);
						m = Math.min(2, r.baseColor.r * e), h = Math.min(2, r.baseColor.g * e), g = Math.min(2, r.baseColor.b * e);
					}
				}
			} else if (i < .32) m = r.baseColor.r, h = r.baseColor.g, g = r.baseColor.b;
			else if (i <= .6) m = r.baseColor.r * .02, h = r.baseColor.g * .02, g = r.baseColor.b * .02;
			else {
				let e = 1.6 * (1 - (i - .6) / .4 * .4);
				m = Math.min(2, r.baseColor.r * e), h = Math.min(2, r.baseColor.g * e), g = Math.min(2, r.baseColor.b * e);
			}
		} else if (r.effectType === "double-helix") {
			if (r.color2) {
				let e = r.particleIndex % 2 == 0 ? 0 : .4, t = Math.min(1, i * .7 + e);
				m = r.baseColor.r * (1 - t) + r.color2.r * t, h = r.baseColor.g * (1 - t) + r.color2.g * t, g = r.baseColor.b * (1 - t) + r.color2.b * t;
			}
		} else if (p?.thermalCooling !== !1) {
			if (r.isSecondBurstChild) {
				let t = p?.attenuationStart ?? .35;
				if (i < .12) {
					let e = 1 - i / .12;
					m *= 1 + e * .15, h *= 1 + e * .15, g *= 1 + e * .15;
				} else if (i >= t && i <= .65) {
					let e = 1 - (i - t) / (.65 - t) * .15;
					m *= e, h *= e, g *= e;
				} else if (i > .65) {
					if (i < .9) {
						let t = (i - .65) / .25;
						m = e.MathUtils.lerp(m, m * .75, t), h = e.MathUtils.lerp(h, h * .75, t), g = e.MathUtils.lerp(g, g * .75, t);
					} else {
						let t = (i - .9) / .1;
						m = e.MathUtils.lerp(m * .75, m * .45, t), h = e.MathUtils.lerp(h * .75, h * .45, t), g = e.MathUtils.lerp(g * .75, g * .45, t);
					}
				}
			} else {
				let t = .035, n = p?.flashEnd ?? .12, r = p?.attenuationStart ?? .35, a = p?.coolingStart ?? .55, o = p?.emberStart ?? .85;
				if (i < n) {
					let r;
					if (i < t) {
						let n = i / t;
						r = e.MathUtils.smoothstep(n, 0, 1);
					} else r = 1 - (i - t) / (n - t);
					let a = 1 + r * .35;
					m *= a, h *= a, g *= a;
				} else if (i >= r && i < a) {
					let e = 1 - (i - r) / (a - r) * .2;
					m *= e, h *= e, g *= e;
				} else if (i >= a) {
					if (i < o) {
						let t = (i - a) / (o - a), n = .8 * (1 - t * .2);
						m = e.MathUtils.lerp(m * n, 1 * n, t * .55), h = e.MathUtils.lerp(h * n, .46 * n, t * .55), g = e.MathUtils.lerp(g * n, .08 * n, t * .78);
					} else {
						let t = (i - o) / (1 - o);
						m = e.MathUtils.lerp(m * .64, .45, t), h = e.MathUtils.lerp(h * .36, .06, t), g = e.MathUtils.lerp(g * .14, .01, t);
					}
				}
			}
		}
		if (r.frictionHeat && r.frictionHeat > .02) {
			let e = 1 + Math.min(1, r.frictionHeat) * .45;
			m *= e, h *= e, g *= e;
		}
		return v && (m = 0, h = 0, g = 0), o ? (o.r = m, o.g = h, o.b = g, o) : {
			r: m,
			g: h,
			b: g
		};
	}
};
T.registerEffect("standard", { updateVelocity() {
	return { gravityScale: .3 };
} }), T.registerEffect("flow", { updateVelocity(e, t, n, r, i, a) {
	if (!T.isTimingWindowActive(a?.effectTimings?.flow, r, i)) return {};
	let o = (a.spin[t] || 0) * n, s = Math.cos(o), c = Math.sin(o), l = e.x, u = e.z;
	return e.x = l * s - u * c, e.z = l * c + u * s, e.y += Math.sin(r * 3 + (a.phase[t] || 0)) * .02, e.multiplyScalar(.998), {
		gravityScale: .08,
		spawnTrail: !0,
		trailLife: .25,
		trailIntensity: .3
	};
} }), T.registerEffect("snow", { updateVelocity(e, t, n, r, i, a) {
	let o = Math.sin(r * 2 + (a.phase[t] || 0)) * .04;
	e.x += o * n, e.z += o * n * .7, e.multiplyScalar(.996);
	let s = i > 0 ? Math.min(1, r / i) : 0, c = .05;
	if (s > .5) {
		let e = (s - .5) / .5;
		c = .05 + e * e * .55;
	}
	return { gravityScale: c };
} });
var E = T.effectsRegistry.get("snow");
T.registerEffect("slow-burst", E), T.registerEffect("slow_burst", E), T.registerEffect("crackle", { updateVelocity(e, t, n, r, i, a) {
	let o = (a.turbulence[t] || 1) * .03;
	return e.x += (Math.random() - .5) * o, e.y += (Math.random() - .5) * o * .5, e.z += (Math.random() - .5) * o, {
		gravityScale: .18,
		emitSpark: !1
	};
} }), T.registerEffect("wave", {
	materialOpacity(e, t, n) {
		let r = Math.sin(e * 38) > 0 ? 1 : .2;
		return Math.max(0, Math.min(1, n * r));
	},
	updateVelocity(e, t, n, r, i, a) {
		return e.y += Math.sin(r * 8 + (a.phase[t] || 0)) * .03, { gravityScale: .22 };
	}
});
var D = { updateVelocity(e) {
	return e.multiplyScalar(.996), { gravityScale: .2 };
} };
T.registerEffect("strobe", D), T.registerEffect("white-strobe", D), T.registerEffect("glitter-strobe", D), T.registerEffect("heart", {
	materialOpacity(e, t, n) {
		let r = .78 + Math.sin(e * 12) * .18;
		return Math.max(0, Math.min(1, n * r));
	},
	updateVelocity(e, t, n, r, i, a) {
		return e.y += Math.sin(r * 6 + (a.phase[t] || 0)) * .018, e.x *= .998, e.z *= .998, { gravityScale: .24 };
	}
}), T.registerEffect("oval", {
	materialOpacity(e, t, n) {
		let r = .88 + Math.sin(e * 4.5) * .08;
		return Math.max(0, Math.min(1, n * r));
	},
	updateVelocity(e, t, n, r, i, a) {
		let o = (a.spin[t] || 0) * n * .4, s = Math.cos(o), c = Math.sin(o), l = e.x, u = e.z;
		return e.x = l * s - u * c, e.z = l * c + u * s, e.multiplyScalar(.997), { gravityScale: .16 };
	}
}), T.registerEffect("flower", { updateVelocity(e) {
	return e.multiplyScalar(.997), { gravityScale: .2 };
} }), T.registerEffect("floral", { updateVelocity(e) {
	return e.multiplyScalar(.997), { gravityScale: .2 };
} }), T.registerEffect("falling-leaves", { updateVelocity(e, t, n, r, i, a) {
	let o = Math.sin(r * 3 + (a.phase[t] || 0)) * .06;
	return e.x += o * n, e.z += o * n * .8, e.multiplyScalar(.995), { gravityScale: .06 };
} }), T.registerEffect("falling-comets", { updateVelocity() {
	return {
		gravityScale: .25,
		spawnTrail: !0,
		trailLife: .55,
		trailIntensity: .35
	};
} }), T.registerEffect("falling-comets-glitter", { updateVelocity() {
	return {
		gravityScale: .25,
		spawnTrail: !0,
		trailLife: .55,
		trailIntensity: .35
	};
} }), T.registerEffect("crysanthemum-trail", { updateVelocity() {
	return {
		gravityScale: .3,
		spawnTrail: !0,
		trailLife: .45,
		trailIntensity: .9
	};
} }), T.registerEffect("crysanthemum-smoke", { updateVelocity() {
	return {
		gravityScale: .3,
		spawnSmoke: !0,
		smokeLife: 3.8,
		smokeOpacity: .2
	};
} }), T.registerEffect("crysanthemum-spiral", { updateVelocity(e) {
	return e.multiplyScalar(.996), {
		gravityScale: .28,
		spawnTrail: !0,
		trailLife: .45,
		trailIntensity: .95
	};
} }), T.registerEffect("crysanthemum-spiral-v2", { updateVelocity(e) {
	return e.multiplyScalar(.996), {
		gravityScale: .28,
		spawnTrail: !0,
		trailLife: .5,
		trailIntensity: 1
	};
} }), T.registerEffect("crysanthemum_discrete_trail", { updateVelocity(e, t, n, r) {
	return e.multiplyScalar(.992), {
		gravityScale: .32,
		dragCoefficient: .68,
		spawnTrail: !0,
		trailLife: 1.45,
		trailIntensity: .9,
		trailSpawnChance: Math.sin(r * 20 + t * 7.13 % 6.28) > .55 ? .42 : .04
	};
} }), T.registerEffect("crysanthemum-discrete-trail", { updateVelocity(e, t, n, r, i, a) {
	return T.effectsRegistry.get("crysanthemum_discrete_trail").updateVelocity(e, t, n, r, i, a);
} }), T.registerEffect("crysanthemum-cc", {
	materialOpacity(e, t, n) {
		let r = t > 0 ? e / t : 0;
		if (r < .85) return n;
		{
			let e = (r - .85) / .15;
			return Math.max(0, n * (1 - e));
		}
	},
	updateVelocity(e, t, n, r, i) {
		let a = i > 0 ? r / i : 0;
		return a < .38 ? (e.multiplyScalar(.994), {
			gravityScale: .02,
			spawnTrail: !1
		}) : a < .48 ? (e.multiplyScalar(.02 ** (n * 14)), {
			gravityScale: .01,
			spawnTrail: !1
		}) : (e.multiplyScalar(.92), {
			gravityScale: .03,
			spawnTrail: !1
		});
	}
}), T.registerEffect("ghost", {
	materialOpacity(t, n, r) {
		let i = n > 0 ? t / n : 0;
		if (i < .4) return 0;
		if (i < .48) {
			let t = (i - .4) / .08;
			return r * e.MathUtils.lerp(0, 1, t);
		}
		if (i < .85) return r;
		{
			let e = (i - .85) / .15;
			return Math.max(0, r * (1 - e));
		}
	},
	updateVelocity(e, t, n, r, i) {
		let a = i > 0 ? r / i : 0;
		return a < .38 ? (e.multiplyScalar(.994), {
			gravityScale: .02,
			spawnTrail: !1
		}) : a < .48 ? (e.multiplyScalar(.02 ** (n * 14)), {
			gravityScale: .01,
			spawnTrail: !1
		}) : (e.multiplyScalar(.92), {
			gravityScale: .03,
			spawnTrail: !1
		});
	}
}), T.registerEffect("galaxy-spin", {
	materialOpacity(e, t, n) {
		return Math.max(0, Math.min(1, n * .72));
	},
	updateVelocity(e, t, n, r, i, a) {
		let o = 2.5 * (1 - (i > 0 ? r / i : 0)) * n, s = Math.cos(o), c = Math.sin(o), l = e.x, u = e.y;
		return e.x = l * s - u * c, e.y = l * c + u * s, e.multiplyScalar(.992), {
			gravityScale: .05,
			spawnTrail: !0,
			trailLife: .24,
			trailIntensity: .22
		};
	}
}), T.registerEffect("comet-ring", { updateVelocity(e) {
	return e.multiplyScalar(.985), {
		gravityScale: .06,
		spawnTrail: !0,
		trailLife: 1.4,
		trailIntensity: .85
	};
} }), T.registerEffect("sparking", { updateVelocity(e, t, n, r, i) {
	return { gravityScale: .35 };
} }), T.registerEffect("sparking-v2", { updateVelocity(e, t, n, r, i) {
	return { gravityScale: .35 };
} }), T.registerEffect("bouquet-comet", { updateVelocity(e, t, n, r, i) {
	return e.multiplyScalar(.993), {
		gravityScale: .1 + Math.min(.25, Math.max(0, r - .25) * .18),
		spawnTrail: !0,
		trailLife: .95,
		trailIntensity: .9
	};
} }), T.registerEffect("willow", { updateVelocity(e) {
	return e.multiplyScalar(.988), {
		gravityScale: .22,
		spawnTrail: !0,
		trailLife: .85,
		trailIntensity: .95
	};
} }), T.registerEffect("horsetail", { updateVelocity(e, t, r, i, a) {
	let o = n.HORSETAIL?.horizontalDragFactor ?? .982;
	e.x *= o, e.z *= o;
	let s = a > 0 ? i / a : 0, c = n.HORSETAIL?.gravityScale ?? .38;
	return {
		gravityScale: s < .12 ? .18 : c + Math.min(.35, s * .4),
		spawnTrail: !0,
		trailLife: n.HORSETAIL?.trailLife ?? .92,
		trailIntensity: n.HORSETAIL?.trailIntensity ?? .9,
		spawnSmoke: !1
	};
} }), T.registerEffect("horsetail_waterfall", { updateVelocity(...e) {
	return T.effectsRegistry.get("horsetail").updateVelocity(...e);
} }), T.registerEffect("swimming-star", { updateVelocity(e, t, n, r, i, a) {
	let o = (a?.spin?.[t] || 0) * n * .85, s = Math.cos(o), c = Math.sin(o), l = e.x, u = e.z;
	return e.x = l * s - u * c, e.z = l * c + u * s, e.y += Math.sin(r * 2.8 + (a?.phase?.[t] || 0)) * .018, e.multiplyScalar(.994), {
		gravityScale: .08,
		spawnTrail: !1
	};
} }), T.registerEffect("no-trail", { updateVelocity() {
	return {
		gravityScale: .3,
		spawnTrail: !1
	};
} }), T.registerEffect("notrail", { updateVelocity() {
	return {
		gravityScale: .3,
		spawnTrail: !1
	};
} }), T.registerEffect("no-burst", { updateVelocity() {
	return {
		gravityScale: .25,
		spawnTrail: !0
	};
} }), T.registerEffect("ghost-kamuro", { updateVelocity(e, t, n, r, i) {
	e.x *= .994, e.z *= .994, e.y = e.y * .994 - r / Math.max(.1, i) * .05 * 9.8 * n;
	let a = (i > 0 ? r / i : 0) > .6;
	return {
		gravityScale: a ? .38 : .18,
		spawnTrail: a,
		trailLife: .95,
		trailIntensity: 1.4
	};
} }), T.registerEffect("double-helix", { updateVelocity(e, t, n, r, i) {
	let a = 1.2 * (1 - (i > 0 ? r / i : 0) * .5) * n, o = Math.cos(a), s = Math.sin(a), c = e.x, l = e.z;
	return e.x = c * o - l * s, e.z = c * s + l * o, e.multiplyScalar(.994), {
		gravityScale: .16,
		spawnTrail: !0,
		trailLife: .5,
		trailIntensity: .55
	};
} }), T.registerEffect("crossette", { updateVelocity() {
	return {
		gravityScale: .26,
		spawnTrail: !0,
		trailLife: .65,
		trailIntensity: .95
	};
} }), T.registerEffect("sparkle-trail", { updateVelocity(e) {
	return e.multiplyScalar(.996), {
		gravityScale: .28,
		spawnTrail: !0,
		trailLife: .22,
		trailIntensity: .18,
		spawnSmoke: !1
	};
} }), T.registerEffect("sparkle-apex", { updateVelocity(e) {
	return e.multiplyScalar(.996), {
		gravityScale: .28,
		spawnTrail: !0,
		trailLife: .22,
		trailIntensity: .18,
		spawnSmoke: !1
	};
} }), T.registerEffect("sparkling-branch-comet", { updateVelocity(e) {
	return e.multiplyScalar(.996), {
		gravityScale: .28,
		spawnTrail: !0,
		trailLife: .22,
		trailIntensity: .18,
		spawnSmoke: !1
	};
} }), T.registerEffect("apex-hang", { updateVelocity(t, r, i, a, o, s) {
	let c = n.BURST?.apexExpansionDrag ?? 3.8, l = Math.exp(-c * i);
	t.multiplyScalar(l);
	let u = s?.initialSpeeds?.[r] ?? 0, d = n.BURST?.apexGravityThreshold ?? .18, f = n.BURST?.apexHangGravityScale ?? .38;
	if (u > .001) {
		let n = t.length() / u;
		if (n > d) return {
			gravityScale: 0,
			spawnTrail: !1
		};
		let r = 1 - n / d;
		return {
			gravityScale: f * e.MathUtils.smoothstep(r, 0, 1),
			spawnTrail: !1
		};
	}
	let p = o > 0 ? a / o : 1, m = n.BURST?.apexHangEnd ?? .48;
	if (p <= m) return {
		gravityScale: 0,
		spawnTrail: !1
	};
	let h = Math.min(1, (p - m) / .18);
	return {
		gravityScale: f * e.MathUtils.smoothstep(h, 0, 1),
		spawnTrail: !1
	};
} });
// src/factories/BurstParticleFactory.js
var O = n.BURST.baseDrag ?? 2.2, k = n.SYSTEM.baseBurstPointSize ?? 18, A = class t {
	static createRandomBurstRotation() {
		let t = new e.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1).normalize(), n = Math.random() * Math.PI * 2;
		return new e.Quaternion().setFromAxisAngle(t, n);
	}
	static resolveActiveEffectFlags({ preset: e = {}, effects: t = [], dynamicsType: n = "" } = {}) {
		let r = (Array.isArray(t) && t.length > 0 ? t : Array.isArray(e?.effects) ? e.effects : []).map((e) => typeof e == "object" && e ? e.type || e.key : e), i = (n || e?.dynamicsType || e?.dynamics || e?.effectType || "").toLowerCase(), a = !!(e?.crossette || r.includes("crossette") || i === "crossette"), o = !!(e?.isTadpoleShell || e?.tadpoleFlurry || r.includes("tadpole-flurry") || r.includes("tadpole_flurry") || Array.isArray(e?.effects) && (e.effects.includes("tadpole-flurry") || e.effects.includes("tadpole_flurry")) || i === "tadpole-flurry"), s = !!(e?.erraticDart || e?.hasErraticDart || r.includes("erratic-dart") || r.includes("erratic_dart") || Array.isArray(e?.effects) && (e.effects.includes("erratic-dart") || e.effects.includes("erratic_dart")) || i === "erratic-dart"), c = !!(!e?.noBurst && (r.includes("burst-smoke") || Array.isArray(e?.effects) && e.effects.some((e) => (typeof e == "object" && e ? e.type || e.key : e) === "burst-smoke") || e?.["burst-smoke"] || e?.burstSmoke)), l = !!(i === "ghost" || r.includes("ghost") || Array.isArray(e?.effects) && e.effects.includes("ghost") || e?.ghost || e?.shellType === "ghost"), u = !!(i === "crysanthemum-cc" || r.includes("crysanthemum-cc") || Array.isArray(e?.effects) && e.effects.includes("crysanthemum-cc") || e?.shellType === "crysanthemumCC"), d = !!(e?.longBurn || r.includes("long-burn") || Array.isArray(e?.effects) && e.effects.includes("long-burn") || i === "long-burn" || e?.effectType === "long-burn"), f = !!(e?.apexHang || r.includes("apex-hang") || Array.isArray(e?.effects) && e.effects.includes("apex-hang") || i === "apex-hang" || e?.effectType === "apex-hang"), p = !!(e?.noTrail || r.includes("no-trail") || r.includes("notrail") || Array.isArray(e?.effects) && (e.effects.includes("no-trail") || e.effects.includes("notrail") || e.effects.some((e) => typeof e == "object" && ((e.type || e.key) === "no-trail" || (e.type || e.key) === "notrail"))) || i === "no-trail" || i === "notrail"), m = !!(e?.noHead || e?.["no-head"] || r.includes("no-head") || r.includes("nohead") || Array.isArray(e?.effects) && (e.effects.includes("no-head") || e.effects.includes("nohead") || e.effects.some((e) => typeof e == "object" && [
			"no-head",
			"nohead",
			"noHead"
		].includes(e.type || e.key)))), h = !!(e?.slowBurst || e?.["slow-burst"] || e?.slow_burst || r.includes("slow-burst") || r.includes("slow_burst") || Array.isArray(e?.effects) && (e.effects.includes("slow-burst") || e.effects.includes("slow_burst") || e.effects.some((e) => typeof e == "object" && ((e.type || e.key) === "slow-burst" || (e.type || e.key) === "slow_burst"))) || i === "slow-burst" || i === "slow_burst" || e?.effectType === "slow-burst" || e?.effectType === "slow_burst"), g = !!(e?.breathingPulse || e?.["breathing-pulse"] || e?.breathing_pulse || r.includes("breathing-pulse") || r.includes("breathing_pulse") || Array.isArray(e?.effects) && (e.effects.includes("breathing-pulse") || e.effects.includes("breathing_pulse")) || i === "breathing-pulse" || i === "breathing_pulse"), _ = !!(e?.diamondScintillation || e?.["diamond-scintillation"] || e?.diamond_scintillation || r.includes("diamond-scintillation") || r.includes("diamond_scintillation") || Array.isArray(e?.effects) && (e.effects.includes("diamond-scintillation") || e.effects.includes("diamond_scintillation")) || i === "diamond-scintillation" || i === "diamond_scintillation"), v = !!(e?.cascadeWave || e?.["cascade-wave"] || e?.cascade_wave || r.includes("cascade-wave") || r.includes("cascade_wave") || r.includes("cascadeWave") || Array.isArray(e?.effects) && (e.effects.includes("cascade-wave") || e.effects.includes("cascade_wave") || e.effects.includes("cascadeWave") || e.effects.some((e) => typeof e == "object" && [
			"cascade-wave",
			"cascade_wave",
			"cascadeWave"
		].includes(e.type || e.key))) || i === "cascade-wave" || i === "cascade_wave" || i === "cascadewave"), y = !!(e?.terminalFlare || e?.["terminal-flare"] || e?.terminal_flare || e?.burnoutFlash || e?.["burnout-flash"] || e?.burnout_flash || r.includes("terminal-flare") || r.includes("terminal_flare") || r.includes("terminalFlare") || r.includes("burnout-flash") || r.includes("burnout_flash") || Array.isArray(e?.effects) && (e.effects.includes("terminal-flare") || e.effects.includes("terminal_flare") || e.effects.includes("terminalFlare") || e.effects.includes("burnout-flash") || e.effects.includes("burnout_flash") || e.effects.some((e) => typeof e == "object" && [
			"terminal-flare",
			"terminal_flare",
			"terminalFlare",
			"burnout-flash",
			"burnout_flash"
		].includes(e.type || e.key))) || i === "terminal-flare" || i === "terminal_flare" || i === "burnout-flash" || i === "burnout_flash");
		return {
			isCrossetteShell: a,
			isTadpoleFlurryShell: o,
			isErraticDartShell: s,
			hasBurstSmoke: c,
			hasSmokeTrail: !!(e?.smokeTrail || e?.["smoke-trail"] || e?.smoke_trail || r.includes("smoke_trail") || r.includes("smoke-trail") || Array.isArray(e?.effects) && (e.effects.includes("smoke_trail") || e.effects.includes("smoke-trail") || e.effects.some((e) => typeof e == "object" && ["smoke_trail", "smoke-trail"].includes(e.type || e.key))) || i === "smoke_trail" || i === "smoke-trail"),
			isGhostEffect: l,
			isCCEffect: u,
			isLongBurn: d,
			isApexHang: f,
			isSlowBurst: h,
			hasNoTrail: p,
			hasNoHead: m,
			hasBreathingPulse: g,
			hasDiamondScintillation: _,
			hasCascadeWave: v,
			hasTerminalFlare: y,
			effectsList: r
		};
	}
	static getEffectTiming(e, t, n = 1) {
		if (!Array.isArray(e)) return null;
		for (let r = 0; r < e.length; r++) {
			let i = e[r];
			if (typeof i == "object" && i) {
				if ((i.type || i.key) === t) {
					let e = i.startRatio === void 0 ? void 0 : Number(i.startRatio), t = i.endRatio === void 0 ? void 0 : Number(i.endRatio), r = i.start === void 0 ? 0 : Number(i.start), a = i.end === void 0 ? null : Number(i.end);
					return e !== void 0 && !isNaN(e) && (r = e * n), t !== void 0 && !isNaN(t) && (a = t * n), {
						start: r,
						end: a,
						startRatio: e === void 0 ? n > 0 ? r / n : 0 : e,
						endRatio: t === void 0 ? a !== null && n > 0 ? a / n : 1 : t
					};
				}
			} else if (i === t) return {
				start: 0,
				end: null,
				startRatio: 0,
				endRatio: 1
			};
		}
		return null;
	}
	static getEffectTimings(e, t, n = 1) {
		if (!Array.isArray(e)) return [];
		let r = [];
		for (let i = 0; i < e.length; i++) {
			let a = e[i];
			if (typeof a == "object" && a) {
				if ((a.type || a.key) === t) {
					let e = a.startRatio === void 0 ? void 0 : Number(a.startRatio), t = a.endRatio === void 0 ? void 0 : Number(a.endRatio), i = a.start === void 0 ? 0 : Number(a.start), o = a.end === void 0 ? null : Number(a.end);
					e !== void 0 && !isNaN(e) && (i = e * n), t !== void 0 && !isNaN(t) && (o = t * n), r.push({
						start: i,
						end: o === null ? n : o,
						startRatio: e === void 0 ? n > 0 ? i / n : 0 : e,
						endRatio: t === void 0 ? o !== null && n > 0 ? o / n : 1 : t
					});
				}
			} else a === t && r.push({
				start: 0,
				end: n,
				startRatio: 0,
				endRatio: 1
			});
		}
		return r;
	}
	static createParticle(r = {}) {
		let { position: i = new e.Vector3(), velocity: a = new e.Vector3(), color: o = new e.Color(16777215), baseColor: s = null, color2: c = null, age: l = 0, maxLife: u = 1, effectType: d = "standard", effects: f = [], crackle: p = !1, crackleTriggered: m = !1, phase: h = 0, preset: g = {}, heightProfile: _ = null, effectState: v = null, ghostDot: y = 0, spiralIndex: b = 0, isSpiralArm: x = !1, particleIndex: S = 0, totalParticleCount: C = 1, shellId: w = null, isDyingEmber: T = !1, isNestedTrigger: E = !1, hasBurstSmoke: D = !1, burstSmokeLimit: A = .33, isCrossette: j = !1, crossetteSplitTime: M = 0, crossetteSplitDone: N = !0, isSecondBurst: P = !1, secondBurstDone: F = !0, secondBurstConfig: I = null, secondBurstTime: L = 0, isChromaticWave: R = !1, radialDistanceRatio: ee = 0, renderSize: z = k, renderOpacity: te = 1, dynamicsProfile: B = null, dragCoefficient: ne = O, hasTadpoleFlurry: re = !1, tadpoleColor: V = r.tadpoleColor ?? r.preset?.tadpoleColor ?? null, tadpoleFlurryColor: H = r.tadpoleFlurryColor ?? r.preset?.tadpoleFlurryColor ?? null, tadpoleArrowTimer: ie = 0, tadpoleDeflectionScale: ae = 1, tadpoleSizeScale: U = 1, tadpoleDensityScale: oe = 1, hasFlurried: se = !1, hasErraticDart: ce = !1, erraticDartTriggerRatio: W = .72, erraticDartTriggered: le = !1, erraticDartTrailTimer: ue = 0, erraticDartFlash: G = 1, erraticDartWigglePhase: K = 0, erraticDartWiggleFreq: de = 22, erraticDartWiggleAmp: fe = 26, isSecondBurstChild: pe = !1, isLongBurn: q = !1, isApexHang: me = !1, isSlowBurst: he = !1, hasNoTrail: ge = !1, hasNoHead: _e = !1, hasCascadeWave: ve = !1, phaseDelay: ye = 0, frictionHeat: be = 0, ringIndex: xe = null, sizeVariance: Se = null, brightnessVariance: Ce = null, hasTerminalFlare: we = !1, terminalFlareTriggerRatio: Te = null, terminalFlareDuration: Ee = null, terminalFlareIntensity: De = null, terminalFlareSizeMultiplier: Oe = null } = r, ke = n.BURST?.starSizeVariance ?? .06, Ae = n.BURST?.starBrightnessVariance ?? .1, je = Se === null ? 1 + (Math.random() + Math.random() - 1) * ke : Se, Me = Ce === null ? 1 + (Math.random() + Math.random() - 1) * Ae : Ce, Ne = s ? s.clone() : o.clone(), Pe = a.length(), Fe = Pe > 1e-4 ? a.clone().normalize() : new e.Vector3(0, 1, 0), J = Number(ye) || 0, Y = Array.isArray(f) && f.length > 0 ? f : Array.isArray(g?.effects) ? g.effects : [], Ie = t.getEffectTiming(Y, "crackle", u), Le = r.crackle === void 0 ? Ie !== null : !!r.crackle, Re = Ie ? Ie.start : Le ? u * .65 : void 0, ze = Ie && Ie.end !== null ? Ie.end : Le ? u : void 0, Be = Re === void 0 ? void 0 : Re + J, Ve = ze === void 0 ? void 0 : ze + J, He = t.getEffectTiming(Y, "tadpole-flurry", u) || t.getEffectTiming(Y, "tadpole_flurry", u), Ue = r.hasTadpoleFlurry === void 0 ? He !== null : !!r.hasTadpoleFlurry, We = He ? He.start : Ue ? u * .18 : void 0, Ge = He && He.end !== null ? He.end : Ue ? u * .85 : void 0, Ke = We === void 0 ? void 0 : We + J, qe = Ge === void 0 ? void 0 : Ge + J, X = t.getEffectTiming(Y, "erratic-dart", u) || t.getEffectTiming(Y, "erratic_dart", u), Je = r.hasErraticDart === void 0 ? X !== null : !!r.hasErraticDart, Ye = X && X.start > 0 ? X.start : Je ? u * W : void 0, Xe = X && X.end !== null ? X.end : Je ? u : void 0, Ze = Ye === void 0 ? void 0 : Ye + J, Qe = Xe === void 0 ? void 0 : Xe + J, $e = t.getEffectTiming(Y, "crossette", u), et = r.isCrossette === void 0 ? $e !== null : !!r.isCrossette, tt = ($e && $e.start > 0 ? $e.start : M > 0 ? M : u * .5) + J, nt = t.getEffectTiming(Y, "burst-smoke", u), rt = r.hasBurstSmoke === void 0 ? nt !== null : !!r.hasBurstSmoke, it = nt ? nt.start : rt ? 0 : void 0, at = nt && nt.end !== null ? nt.end : rt ? u * (A ?? .33) : void 0, ot = it === void 0 ? void 0 : it + J, st = at === void 0 ? void 0 : at + J, ct = t.getEffectTiming(Y, "smoke_trail", u) || t.getEffectTiming(Y, "smoke-trail", u), lt = !!(r.hasSmokeTrail || r.smokeTrail || r.smoke_trail || r["smoke-trail"] || ct !== null || Array.isArray(g?.effects) && (g.effects.includes("smoke_trail") || g.effects.includes("smoke-trail") || g.effects.some((e) => typeof e == "object" && ["smoke_trail", "smoke-trail"].includes(e?.type || e?.key)))), ut = ct ? ct.start : r.smokeTrailStartTime === void 0 ? g?.smokeTrailStartTime === void 0 ? 0 : Number(g.smokeTrailStartTime) : Number(r.smokeTrailStartTime), dt = ct && ct.end !== null ? Math.max(.1, ct.end - ut) : r.smokeTrailDuration === void 0 ? g?.smokeTrailDuration === void 0 ? n.BURST_SMOKE_TRAIL?.duration ?? 1.5 : Number(g.smokeTrailDuration) : Number(r.smokeTrailDuration), ft = ut + J, pt = ut + dt + J, mt = !!r.smokeSystem?.useGpuSimulation, ht = mt ? n.BURST_SMOKE_TRAIL?.gpuMaxLeaders ?? 40 : n.BURST_SMOKE_TRAIL?.maxLeaders ?? 20, gt = mt ? n.BURST_SMOKE_TRAIL?.gpuMaxPuffsPerLeader ?? 16 : n.BURST_SMOKE_TRAIL?.maxPuffsPerLeader ?? 8, _t = Math.max(1, Math.floor((C || 200) / ht)), vt = (lt || rt) && (r.isSmokeLeader === void 0 ? S % _t === 0 : !!r.isSmokeLeader), yt = t.getEffectTiming(Y, "strobe", u) || t.getEffectTiming(Y, "white-strobe", u) || t.getEffectTiming(Y, "glitter-strobe", u), bt = yt ? yt.start : void 0, Z = yt && yt.end !== null ? yt.end : yt ? u : void 0, xt = bt === void 0 ? void 0 : bt + J, St = Z === void 0 ? void 0 : Z + J, Ct = t.getEffectTiming(Y, "ghost", u), wt = Ct ? Ct.start : void 0, Tt = Ct && Ct.end !== null ? Ct.end : Ct ? u : void 0, Et = wt === void 0 ? void 0 : wt + J, Dt = Tt === void 0 ? void 0 : Tt + J, Ot = t.getEffectTiming(Y, "no-trail", u) || t.getEffectTiming(Y, "notrail", u) || t.getEffectTiming(Y, "noTrail", u), kt = r.hasNoTrail === void 0 ? g?.noTrail || Ot !== null : !!r.hasNoTrail, At = Ot ? Ot.start : kt ? 0 : void 0, jt = Ot && Ot.end !== null ? Ot.end : kt ? u : void 0, Mt = At === void 0 ? void 0 : At + J, Nt = jt === void 0 ? void 0 : jt + J, Pt = t.getEffectTiming(Y, "dark_phase", u) || t.getEffectTiming(Y, "dark-phase", u), Ft = Pt ? Pt.start : void 0, It = Pt && Pt.end !== null ? Pt.end : Pt ? u : void 0, Lt = Ft === void 0 ? void 0 : Ft + J, Rt = It === void 0 ? void 0 : It + J, Q = t.getEffectTiming(Y, "sync_strobe", u) || t.getEffectTiming(Y, "sync-strobe", u), zt = Q ? Q.start : void 0, Bt = Q && Q.end !== null ? Q.end : Q ? u : void 0, Vt = zt === void 0 ? void 0 : zt + J, Ht = Bt === void 0 ? void 0 : Bt + J, Ut = (e) => J === 0 || !Array.isArray(e) ? e : e.map((e) => ({
			...e,
			start: e.start + J,
			end: e.end !== null && e.end !== void 0 ? e.end + J : null
		})), Wt = Ut(t.getEffectTimings(Y, "strobe", u)), Gt = Ut(t.getEffectTimings(Y, "white-strobe", u)), Kt = Ut(t.getEffectTimings(Y, "glitter-strobe", u)), qt = Ut(t.getEffectTimings(Y, "ghost", u)), Jt = Ut(t.getEffectTimings(Y, "crackle", u)), Yt = Ut([
			...t.getEffectTimings(Y, "no-trail", u),
			...t.getEffectTimings(Y, "notrail", u),
			...t.getEffectTimings(Y, "noTrail", u)
		]), Xt = Ut([...t.getEffectTimings(Y, "tadpole-flurry", u), ...t.getEffectTimings(Y, "tadpole_flurry", u)]), Zt = Ut([...t.getEffectTimings(Y, "erratic-dart", u), ...t.getEffectTimings(Y, "erratic_dart", u)]), Qt = Ut([...t.getEffectTimings(Y, "dark_phase", u), ...t.getEffectTimings(Y, "dark-phase", u)]), $t = Ut([...t.getEffectTimings(Y, "sync_strobe", u), ...t.getEffectTimings(Y, "sync-strobe", u)]), en = Ut([...t.getEffectTimings(Y, "ghost-flare", u), ...t.getEffectTimings(Y, "ghost_flare", u)]), tn = Ut([...t.getEffectTimings(Y, "breathing-pulse", u), ...t.getEffectTimings(Y, "breathing_pulse", u)]), nn = Ut([...t.getEffectTimings(Y, "diamond-scintillation", u), ...t.getEffectTimings(Y, "diamond_scintillation", u)]), rn = Ut(t.getEffectTimings(Y, "flow", u)), an = {};
		Wt.length > 0 && (an.strobe = Wt), Gt.length > 0 && (an["white-strobe"] = Gt), Kt.length > 0 && (an["glitter-strobe"] = Kt), qt.length > 0 && (an.ghost = qt), en.length > 0 && (an["ghost-flare"] = en), Jt.length > 0 && (an.crackle = Jt), Yt.length > 0 && (an["no-trail"] = Yt), Xt.length > 0 && (an["tadpole-flurry"] = Xt), Zt.length > 0 && (an["erratic-dart"] = Zt), tn.length > 0 && (an["breathing-pulse"] = tn), nn.length > 0 && (an["diamond-scintillation"] = nn), rn.length > 0 && (an.flow = rn), Qt.length > 0 && (an.dark_phase = Qt, an["dark-phase"] = Qt), $t.length > 0 && (an.sync_strobe = $t, an["sync-strobe"] = $t);
		let on = !!(ve || J > 0), sn = t.getEffectTiming(Y, "terminal-flare", u) || t.getEffectTiming(Y, "terminal_flare", u) || t.getEffectTiming(Y, "burnout-flash", u) || t.getEffectTiming(Y, "burnout_flash", u), cn = r.hasTerminalFlare === void 0 ? !!(g?.terminalFlare || g?.["terminal-flare"] || g?.terminal_flare) || sn !== null : !!r.hasTerminalFlare, ln = r.terminalFlareTriggerRatio !== null && r.terminalFlareTriggerRatio !== void 0 ? Number(r.terminalFlareTriggerRatio) : g?.terminalFlareTriggerRatio === void 0 ? n.TERMINAL_FLARE?.defaultTriggerRatio ?? .85 : Number(g.terminalFlareTriggerRatio), un = r.terminalFlareDuration !== null && r.terminalFlareDuration !== void 0 ? Number(r.terminalFlareDuration) : g?.terminalFlareDuration === void 0 ? n.TERMINAL_FLARE?.defaultDuration ?? .15 : Number(g.terminalFlareDuration), dn = r.terminalFlareIntensity !== null && r.terminalFlareIntensity !== void 0 ? Number(r.terminalFlareIntensity) : g?.terminalFlareIntensity === void 0 ? n.TERMINAL_FLARE?.defaultIntensity ?? 2.2 : Number(g.terminalFlareIntensity), fn = r.terminalFlareSizeMultiplier !== null && r.terminalFlareSizeMultiplier !== void 0 ? Number(r.terminalFlareSizeMultiplier) : g?.terminalFlareSizeMultiplier === void 0 ? n.TERMINAL_FLARE?.defaultSizeMultiplier ?? 1.15 : Number(g.terminalFlareSizeMultiplier), pn = r.terminalFlareColor !== null && r.terminalFlareColor !== void 0 ? r.terminalFlareColor : g?.terminalFlareColor === void 0 ? n.TERMINAL_FLARE?.defaultColor ?? "random" : g.terminalFlareColor, mn = null;
		if (cn) {
			let t = n.TERMINAL_FLARE?.palette || [
				"#ffffff",
				"#ffd700",
				"#00f5ff",
				"#ff007f",
				"#39ff14",
				"#ff5f00",
				"#bf55ec",
				"#0099ff"
			];
			if (typeof pn == "string" && pn.toLowerCase() !== "random") try {
				mn = new e.Color(pn);
			} catch {
				mn = new e.Color(t[Math.floor(Math.random() * t.length)]);
			}
			else mn = new e.Color(t[Math.floor(Math.random() * t.length)]);
		}
		let hn = r.dissolveThreshold === void 0 ? on ? n.CASCADE_WAVE?.dissolveStart ?? .92 : q ? B?.longBurnDissolveStart ?? n.BURST?.longBurnDissolveStart ?? .72 : B?.dissolveStart ?? n.BURST?.dissolveStart ?? .85 : r.dissolveThreshold, gn = r.attenuationStart === void 0 ? on ? n.CASCADE_WAVE?.attenuationStart ?? .75 : B?.attenuationStart ?? n.BURST?.attenuationStart ?? .35 : r.attenuationStart, _n = r.fadeExp === void 0 ? on ? 1.5 : B?.dissolveExponent ?? n.SYSTEM?.burstFadeExponent ?? 2.8 : r.fadeExp, vn = r.minDissolveFloor === void 0 ? on ? 0 : .08 : r.minDissolveFloor;
		return {
			position: i.clone(),
			prevPosition: i.clone(),
			velocity: a.clone(),
			initialSpeed: Pe,
			ejectionDir: Fe,
			color: o.clone(),
			baseColor: Ne,
			color2: c ? c.clone() : null,
			sizeVariance: je,
			brightnessVariance: Me,
			age: l,
			maxLife: u,
			effectType: d,
			crackle: !!Le,
			crackleStart: Be,
			crackleEnd: Ve,
			crackleTriggered: !!m,
			phase: h,
			preset: g,
			heightProfile: _,
			effectState: v,
			ghostDot: y,
			spiralIndex: b,
			isSpiralArm: !!x,
			particleIndex: S,
			totalParticleCount: C,
			shellId: w ?? Math.floor(Math.random() * 1e8),
			isDyingEmber: !!T,
			isLongBurn: !!q,
			isApexHang: !!me,
			isSlowBurst: !!he,
			isNestedTrigger: !!E,
			effects: Array.isArray(f) ? [...f] : [],
			hasBurstSmoke: !!rt,
			burstSmokeStart: ot,
			burstSmokeEnd: st,
			burstSmokeLimit: A,
			isCrossette: !!et,
			crossetteSplitTime: tt,
			crossetteSplitDone: !!N,
			isSecondBurst: !!P,
			secondBurstDone: !!F,
			secondBurstConfig: I,
			secondBurstTime: L,
			isChromaticWave: !!R,
			radialDistanceRatio: ee,
			renderSize: z,
			renderOpacity: te,
			dynamicsProfile: B,
			dragCoefficient: ne,
			hasTadpoleFlurry: !!Ue,
			tadpoleColor: V,
			tadpoleFlurryColor: H || V,
			tadpoleStart: Ke,
			tadpoleEnd: qe,
			tadpoleArrowTimer: ie,
			tadpoleDeflectionScale: Number(ae) || 1,
			tadpoleSizeScale: Number(U) || 1,
			tadpoleDensityScale: Number(oe) || 1,
			hasFlurried: !!se,
			hasErraticDart: !!Je,
			erraticDartTriggerTime: Ze,
			erraticDartEnd: Qe,
			erraticDartTriggerRatio: W,
			erraticDartTriggered: !!le,
			erraticDartTrailTimer: ue,
			erraticDartFlash: G,
			erraticDartWigglePhase: K,
			erraticDartWiggleFreq: de,
			erraticDartWiggleAmp: fe,
			isSecondBurstChild: !!pe,
			strobeStart: xt,
			strobeEnd: St,
			syncStrobeStart: Vt,
			syncStrobeEnd: Ht,
			darkPhaseStart: Lt,
			darkPhaseEnd: Rt,
			ghostStart: Et,
			ghostEnd: Dt,
			hasNoTrail: !!kt,
			hasNoHead: !!(r.hasNoHead === void 0 ? g?.noHead || g?.["no-head"] || Y.includes("no-head") || Y.includes("nohead") : r.hasNoHead),
			noTrailStart: Mt,
			noTrailEnd: Nt,
			effectWindows: an,
			ringIndex: xe === null ? null : Number(xe),
			frictionHeat: Number(be) || 0,
			phaseDelay: J,
			hasCascadeWave: on,
			dissolveThreshold: hn,
			attenuationStart: gn,
			fadeExp: _n,
			minDissolveFloor: vn,
			hasTerminalFlare: cn,
			terminalFlareTriggerRatio: ln,
			terminalFlareDuration: un,
			terminalFlareIntensity: dn,
			terminalFlareSizeMultiplier: fn,
			terminalFlareColor: pn,
			terminalFlareTargetColor: mn,
			hasSmokeTrail: !!lt,
			isSmokeLeader: !!vt,
			smokeTrailStart: ft,
			smokeTrailEnd: pt,
			smokeTrailDuration: dt,
			smokeDistanceAcc: 0,
			smokePuffCount: 0,
			maxSmokePuffs: gt,
			lastSmokePos: null,
			lastVelocity: a ? a.clone() : new e.Vector3()
		};
	}
	static createCrossetteBranches({ parentParticle: t, branchDirs: r, speed: i, dir: a, splitOrigin: o, branchColor: s, remainingLife: c, hasNoTrail: l }) {
		let u = [], d = l ? "no-trail" : "crysanthemum-trail", f = l ? ["no-trail"] : ["crysanthemum-trail"], p = n.CROSSETTE || {}, m = p.branchSpeedMin ?? 8.5, h = p.branchSpeedMax ?? 11, g = i * .28;
		for (let n = 0; n < 4; n++) {
			let i = m + Math.random() * (h - m), p = r[n], _ = new e.Vector3(a.x * g + p.x * i, a.y * g + p.y * i, a.z * g + p.z * i), v = this.createParticle({
				position: new e.Vector3(o.x, o.y, o.z),
				velocity: _,
				color: s,
				baseColor: s,
				color2: null,
				age: 0,
				maxLife: c,
				effectType: d,
				crackle: !1,
				crackleTriggered: !1,
				phase: t.phase + n * .5,
				preset: {
					...t.preset,
					crossette: !1,
					noTrail: l,
					noHead: !!t.hasNoHead
				},
				heightProfile: t.heightProfile,
				effectState: t.effectState,
				hasNoHead: !!t.hasNoHead,
				ghostDot: 0,
				spiralIndex: 0,
				isSpiralArm: !1,
				particleIndex: t.particleIndex * 4 + n,
				totalParticleCount: t.totalParticleCount,
				shellId: t.shellId,
				isDyingEmber: !1,
				isNestedTrigger: !1,
				effects: f,
				hasBurstSmoke: !!t.hasBurstSmoke,
				burstSmokeLimit: t.burstSmokeLimit ?? .33,
				isCrossette: !1,
				crossetteSplitDone: !0,
				isSecondBurst: !1,
				secondBurstDone: !0,
				secondBurstConfig: null,
				isChromaticWave: !1,
				radialDistanceRatio: 0,
				renderSize: t.renderSize,
				renderOpacity: 1,
				dynamicsProfile: t.dynamicsProfile,
				dragCoefficient: t.dragCoefficient ?? O,
				frictionHeat: .95
			});
			v.isCrossetteBranch = !0, v.prevPosition = new e.Vector3(o.x, o.y, o.z), u.push(v);
		}
		return u;
	}
}, j = [
	"sphere",
	"ring",
	"heart",
	"star",
	"fish",
	"cat",
	"flower",
	"smiley",
	"galaxy",
	"lightning",
	"oval",
	"upward-spray",
	"willow",
	"willow-up",
	"willow-arch",
	"half-flash",
	"split-flash",
	"double-helix",
	"sparkling-branches",
	"sphere_uniform",
	"egg",
	"sphere_rings",
	"sphere_meridians",
	"horsetail",
	"text_word"
], M = /* @__PURE__ */ "standard.flow.willow.falling-leaves.falling-comets.falling-comets-glitter.snow.wave.galaxy-spin.bouquet-comet.comet-ring.crysanthemum-trail.crysanthemum-smoke.crysanthemum-spiral.crysanthemum-spiral-v2.sparking.sparking-v2.swimming-star.ghost-kamuro.double-helix.crossette.sparkle-trail.sparkling-branch-comet.tadpole-spiral.crysanthemum_discrete_trail.sphere_rings_wave.horsetail.text_word".split("."), N = [
	"pistil",
	"instantBurst",
	"cascade-wave",
	"cascade_wave",
	"cascadeWave"
], P = [
	"no-trail",
	"flow",
	"strobe",
	"white-strobe",
	"glitter-strobe",
	"crackle",
	"ghost",
	"ghost-flare",
	"crossette",
	"sparkle-apex",
	"tadpole-flurry",
	"erratic-dart",
	"breathing-pulse",
	"diamond-scintillation",
	"sync_strobe",
	"sync-strobe",
	"dark_phase",
	"dark-phase",
	"terminal_flare",
	"terminal-flare",
	"burnout_flash",
	"burnout-flash",
	"smoke_trail",
	"smoke-trail"
], F = [
	"burst-smoke",
	"pistil",
	"apex-hang",
	"long-burn",
	"slow-burst",
	"no-head",
	"cascade-wave",
	"cascade_wave",
	"cascadeWave",
	"terminal_flare",
	"terminal-flare",
	"burnout_flash",
	"burnout-flash"
], I = [...P, ...F], L = {
	strobe_breathing_pulse: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["breathing-pulse"]
	},
	glitter_diamond_scintillation: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["diamond-scintillation"]
	},
	text_word: {
		shape: "text_word",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	horsetail_waterfall: {
		shape: "horsetail",
		dynamics: "horsetail",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	egg_crysanthemum: {
		shape: "egg",
		dynamics: "crysanthemum-trail",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	random: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	comet_cluster: {
		shape: "sphere",
		dynamics: "bouquet-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	comet_cluster_notrail: {
		shape: "sphere",
		dynamics: "crysanthemum-trail",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	comet_cluster_cc: {
		shape: "sphere",
		dynamics: "bouquet-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	comet_cluster_thick: {
		shape: "sphere",
		dynamics: "bouquet-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	comet_cluster_detached: {
		shape: "sphere",
		dynamics: "bouquet-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["no-trail"]
	},
	comet_cluster_cascade: {
		shape: "sphere",
		dynamics: "bouquet-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	comet_single: {
		shape: "sphere",
		dynamics: "bouquet-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	comet_single_beam: {
		shape: "sphere",
		dynamics: "bouquet-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	comet_launch_trail: {
		shape: "sphere",
		dynamics: "bouquet-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	cometLaunchTrail: {
		shape: "sphere",
		dynamics: "bouquet-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	comet_spiral: {
		shape: "sphere",
		dynamics: "bouquet-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	cometSpiral: {
		shape: "sphere",
		dynamics: "bouquet-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	comet_tadpole_burst: {
		shape: "sphere",
		dynamics: "tadpole-spiral",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	cometTadpoleBurst: {
		shape: "sphere",
		dynamics: "tadpole-spiral",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	chrysanthemum_tadpole_burst: {
		shape: "sphere",
		dynamics: "tadpole-spiral",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["tadpole-flurry"]
	},
	chrysanthemumTadpoleBurst: {
		shape: "sphere",
		dynamics: "tadpole-spiral",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["tadpole-flurry"]
	},
	crysanthemum: {
		shape: "sphere",
		dynamics: "crysanthemum-trail",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	crysanthemum_uniform_sphere: {
		shape: "sphere_uniform",
		dynamics: "crysanthemum_discrete_trail",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	crysanthemum_sphere_rings: {
		shape: "sphere_rings",
		dynamics: "crysanthemum-trail",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	crysanthemumSphereRings: {
		shape: "sphere_rings",
		dynamics: "crysanthemum-trail",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	sphere_rings_cascade: {
		shape: "sphere_rings",
		dynamics: "sphere_rings_wave",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	sphereRingsCascade: {
		shape: "sphere_rings",
		dynamics: "sphere_rings_wave",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	sphere_rings_strobe: {
		shape: "sphere_rings",
		dynamics: "sphere_rings_wave",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["strobe"]
	},
	sphereRingsStrobe: {
		shape: "sphere_rings",
		dynamics: "sphere_rings_wave",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["strobe"]
	},
	egg_crysanthemum: {
		shape: "egg",
		dynamics: "crysanthemum-trail",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	crysanthemumV2: {
		shape: "sphere",
		dynamics: "crysanthemum-trail",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	crysanthemumSmoke: {
		shape: "sphere",
		dynamics: "crysanthemum-smoke",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	crysanthemumSpiral: {
		shape: "sphere",
		dynamics: "crysanthemum-spiral",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	crysanthemumSpiralV2: {
		shape: "sphere",
		dynamics: "crysanthemum-spiral-v2",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	crysanthemumCC: {
		shape: "sphere",
		dynamics: "crysanthemum-cc",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["crysanthemum-cc"]
	},
	crysanthemum_nested: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	crysanthemumNested: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	multi_nested: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	multiNested: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	strobeDyingEmbers: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["strobe"]
	},
	sparking: {
		shape: "sphere",
		dynamics: "sparking",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	sparkingV2: {
		shape: "sphere",
		dynamics: "sparking-v2",
		modifiers: {
			pistil: !1,
			instantBurst: !0
		},
		effects: []
	},
	crackle: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["crackle"]
	},
	strobe: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["strobe"]
	},
	whiteStrobe: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["white-strobe"]
	},
	glitterStrobe: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["glitter-strobe"]
	},
	sync_strobe: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["sync_strobe"]
	},
	dark_phase: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["dark_phase"]
	},
	weepingWillowComets: {
		shape: "willow",
		dynamics: "falling-comets",
		modifiers: {
			pistil: !1,
			instantBurst: !0
		},
		effects: []
	},
	weepingWillowCometsV2: {
		shape: "willow-up",
		dynamics: "falling-comets",
		modifiers: {
			pistil: !1,
			instantBurst: !0
		},
		effects: []
	},
	weepingWillowCometsV3: {
		shape: "willow-up",
		dynamics: "falling-comets-glitter",
		modifiers: {
			pistil: !1,
			instantBurst: !0
		},
		effects: ["glitter-strobe"]
	},
	weepingWillowArch: {
		shape: "willow-arch",
		dynamics: "bouquet-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !0
		},
		effects: []
	},
	fallingLeaves: {
		shape: "sphere",
		dynamics: "falling-leaves",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["glitter-strobe"]
	},
	floral: {
		shape: "flower",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	bouquet: {
		shape: "upward-spray",
		dynamics: "bouquet-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	bouquetComet: {
		shape: "upward-spray",
		dynamics: "bouquet-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	bouquetCometSphere: {
		shape: "sphere",
		dynamics: "bouquet-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	bouquetV2: {
		shape: "upward-spray",
		dynamics: "bouquet-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["glitter-strobe"]
	},
	bouquetV2Multicolor: {
		shape: "upward-spray",
		dynamics: "bouquet-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["glitter-strobe"]
	},
	rumble: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["crackle"]
	},
	flower: {
		shape: "flower",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	cat: {
		shape: "cat",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	ring: {
		shape: "ring",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	ringV2: {
		shape: "ring",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	ringComet: {
		shape: "ring",
		dynamics: "comet-ring",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	oval: {
		shape: "oval",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	snow: {
		shape: "sphere",
		dynamics: "snow",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	fish: {
		shape: "fish",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	fishV2: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["flow"]
	},
	fishV3: {
		shape: "sphere",
		dynamics: "swimming-star",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	smiley: {
		shape: "smiley",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	wave: {
		shape: "sphere",
		dynamics: "wave",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	heart: {
		shape: "heart",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	star: {
		shape: "star",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	ghost: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["ghost"]
	},
	"falling-comets": {
		shape: "sphere",
		dynamics: "falling-leaves",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	halfFlash: {
		shape: "half-flash",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	splitFlash: {
		shape: "split-flash",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	sparkling_comet: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["crackle"]
	},
	galaxy: {
		shape: "galaxy",
		dynamics: "galaxy-spin",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	ghostKamuro: {
		shape: "sphere",
		dynamics: "ghost-kamuro",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	ghost_kamuro: {
		shape: "sphere",
		dynamics: "ghost-kamuro",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	doubleHelix: {
		shape: "double-helix",
		dynamics: "double-helix",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	double_helix: {
		shape: "double-helix",
		dynamics: "double-helix",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	crossette: {
		shape: "sphere",
		dynamics: "crossette",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["crossette"]
	},
	sparkling_comet_branches: {
		shape: "sparkling-branches",
		dynamics: "sparkling-branch-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["sparkle-apex"]
	},
	sparklingCometBranches: {
		shape: "sparkling-branches",
		dynamics: "sparkling-branch-comet",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["sparkle-apex"]
	},
	sphere_erratic_dart: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["erratic-dart"]
	},
	sphereErraticDart: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["erratic-dart"]
	},
	peony: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	willow: {
		shape: "sphere",
		dynamics: "willow",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	},
	dahlia: {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !0
		},
		effects: []
	},
	brocade_crown: {
		shape: "sphere",
		dynamics: "willow",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["glitter-strobe"]
	},
	brocadeCrown: {
		shape: "sphere",
		dynamics: "willow",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: ["glitter-strobe"]
	}
};
function R(e) {
	if (!e) return L.random;
	if (L[e]) return L[e];
	let t = String(e).replace(/_([a-z0-9])/g, (e, t) => t.toUpperCase());
	if (L[t]) return L[t];
	let n = String(e).replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
	return L[n] ? L[n] : L.random;
}
function ee(e) {
	if (!e) return {
		shape: "sphere",
		dynamics: "standard",
		modifiers: {
			pistil: !1,
			instantBurst: !1
		},
		effects: []
	};
	let t = R(typeof e.preset == "string" ? e.preset : e.preset?.type || e.type || "random"), n = e.shapeType || e.shape || t.shape, r = e.dynamicsType || e.dynamics || (e.flow ? "flow" : null) || t.dynamics, i = {
		pistil: e.pistil === void 0 ? t.modifiers.pistil : !!e.pistil,
		instantBurst: e.instantBurst === void 0 ? t.modifiers.instantBurst : !!e.instantBurst
	}, a = [];
	return Array.isArray(e.effects) ? a = [...e.effects] : (a = [...t.effects], e.strobe && !a.includes("strobe") && a.push("strobe"), e.crackle && !a.includes("crackle") && a.push("crackle"), e.ghost && !a.includes("ghost") && a.push("ghost"), e.ghostFlare && !a.includes("ghost-flare") && a.push("ghost-flare"), e.flow && !a.includes("flow") && a.push("flow"), e.noTrail && !a.includes("no-trail") && a.push("no-trail"), (e.tadpoleFlurry || e.isTadpole) && !a.includes("tadpole-flurry") && a.push("tadpole-flurry"), (e.erraticDart || e.hasErraticDart) && !a.includes("erratic-dart") && a.push("erratic-dart"), (e.slowBurst || e["slow-burst"] || e.slow_burst) && !a.includes("slow-burst") && a.push("slow-burst"), (e.terminalFlare || e["terminal-flare"] || e.terminal_flare || e.burnoutFlash || e["burnout-flash"] || e.burnout_flash) && !a.includes("terminal_flare") && a.push("terminal_flare")), {
		shape: n,
		dynamics: r,
		modifiers: i,
		effects: a
	};
}
var z = [
	"custom",
	"peony",
	"crysanthemum",
	"willow",
	"crossette",
	"strobe",
	"strobe_white",
	"strobe_glitter",
	"dahlia",
	"brocade_crown",
	"crackle",
	"ghost_flare",
	"ring",
	"flow"
], te = {
	ratio: .2,
	triggerTiming: .5,
	distributionMode: "random",
	preset: "custom",
	shapeType: "sphere",
	dynamicsType: "standard",
	pistil: !1,
	pistilColor: "#ffffff",
	instantBurst: !1,
	color: "#ffd700",
	scale: .35,
	effects: [],
	burstSound: "standard"
}, B = {
	enabled: !1,
	childShells: [{ ...te }]
}, ne = /* @__PURE__ */ "terminalFlare.terminal-flare.terminalFlareTriggerRatio.terminalFlareDuration.terminalFlareIntensity.terminalFlareSizeMultiplier.terminalFlareColor.tadpoleColor.tadpoleFlurryColor.cascadeWave.cascade-wave.cascade_wave.cascadeMode.cascadeDuration.cascadeRings.cascadeAngle.cascadeDirection.ringCount.cascadeWaveMode.cascadeWaveDuration.cascadeWaveDirection.cascadeWaveAngle.burstSmoke.burst-smoke.customSmokeColor.smokeColor.smokeTrail.smoke-trail.smokeTrailStartTime.smokeTrailDuration.trailColor.strobeColor.strobeFrequency.strobePhase.noHead.no-head".split(".");
function re(e) {
	if (!e || typeof e != "object") return {};
	let t = {};
	for (let n of ne) e[n] !== void 0 && (t[n] = e[n]);
	return t;
}
function V(e) {
	if (!e) return {
		...B,
		enabled: !1
	};
	let t = e.secondBurst || (e.secondBurstEnabled ? B : null);
	if (!t) return {
		...B,
		enabled: !1
	};
	let n = e.secondBurstEnabled === void 0 ? !!t.enabled : !!e.secondBurstEnabled, r = typeof t.ratio == "number" ? Math.max(.01, Math.min(1, t.ratio)) : .2, i = typeof t.triggerTiming == "number" ? Math.max(.15, Math.min(.9, t.triggerTiming)) : .5, a = [
		"random",
		"sequential",
		"simultaneous"
	], o = a.includes(t.distributionMode) ? t.distributionMode : "random", s = [];
	return s = Array.isArray(t.childShells) && t.childShells.length > 0 ? t.childShells.map((e) => {
		let t = typeof e.ratio == "number" ? Math.max(.01, Math.min(1, e.ratio)) : r, n = typeof e.triggerTiming == "number" ? Math.max(.15, Math.min(.9, e.triggerTiming)) : i, s = a.includes(e.distributionMode) ? e.distributionMode : o, c = e.preset && e.preset !== "custom" ? R(e.preset) : null, l = e.shapeType || c?.shape || "sphere", u = e.dynamicsType || c?.dynamics || "standard", d = e.pistil === void 0 ? c?.modifiers?.pistil ?? !1 : !!e.pistil, f = e.instantBurst === void 0 ? c?.modifiers?.instantBurst ?? !1 : !!e.instantBurst, p = Array.isArray(e.effects) ? [...e.effects] : c?.effects ? [...c.effects] : ["strobe"];
		return {
			...re(e),
			ratio: t,
			triggerTiming: n,
			distributionMode: s,
			preset: e.preset || "custom",
			shapeType: l,
			dynamicsType: u,
			pistil: d,
			pistilColor: e.pistilColor || "#ffffff",
			instantBurst: f,
			color: e.color || "#ffd700",
			scale: typeof e.scale == "number" ? Math.max(.15, Math.min(.8, e.scale)) : .35,
			effects: p,
			burstSound: e.burstSound || "standard"
		};
	}) : [{
		ratio: r,
		triggerTiming: i,
		distributionMode: o,
		preset: "custom",
		shapeType: "sphere",
		dynamicsType: "standard",
		pistil: !1,
		pistilColor: "#ffffff",
		instantBurst: !1,
		color: "#ffd700",
		scale: .35,
		effects: [],
		burstSound: "standard"
	}], {
		enabled: n,
		childShells: s
	};
}
// src/factories/ShellPresetFactory.js
var H = {
	Red: "red",
	Gold: "gold",
	White: "white",
	Blue: "blue"
}, ie = [
	16766720,
	16729344,
	49151,
	16738740,
	8388564,
	9055202
], ae = class {
	constructor() {
		this.palette = [
			H.Red,
			H.Gold,
			H.White,
			H.Blue
		], this.shapeRegistry = /* @__PURE__ */ new Set(/* @__PURE__ */ "sphere.ring.heart.willow.willow-up.willow-arch.star.lightning.oval.flower.cat.fish.smiley.half-flash.split-flash.galaxy.upward-spray.double-helix.sparkling-branches.sphere_uniform.sphere-uniform.egg.sphere_rings.sphere_meridians.sphere-meridians.horsetail.text_word.text-word".split(".")), this.effectRegistry = /* @__PURE__ */ new Set(/* @__PURE__ */ "standard.crackle.flow.snow.wave.flower.floral.falling-leaves.falling-comets.falling-comets-glitter.crysanthemum-trail.crysanthemum-smoke.crysanthemum-spiral.crysanthemum-spiral-v2.crysanthemum-cc.crysanthemum_discrete_trail.crysanthemum-discrete-trail.ghost.ghost-kamuro.galaxy-spin.comet-ring.bouquet-comet.willow.sparking.sparking-v2.swimming-star.double-helix.strobe.heart.oval.no-trail.notrail.no-burst.crossette.sparkle-trail.sparkle-apex.sparkling-branch-comet.tadpole-spiral.sphere_rings_wave.sphere-rings-wave.horsetail.horsetail_waterfall".split(".")), this.presetMenuEntries = [
			{
				key: "random",
				label: "Random"
			},
			{
				key: "multi_nested",
				label: "★ Multi Nested Shell"
			},
			{
				key: "comet_cluster_notrail",
				label: "★ Comet Cluster"
			},
			{
				key: "comet_cluster",
				label: "Comet Cluster Classic"
			},
			{
				key: "comet_cluster_cc",
				label: "Comet Cluster Color Change"
			},
			{
				key: "comet_cluster_thick",
				label: "Comet Cluster Thick Trail"
			},
			{
				key: "comet_cluster_detached",
				label: "Comet Cluster Detached Beam"
			},
			{
				key: "comet_cluster_cascade",
				label: "Comet Cluster Cascade"
			},
			{
				key: "comet_single",
				label: "Single Comet Beam"
			},
			{
				key: "comet_launch_trail",
				label: "Comet Launch Trail"
			},
			{
				key: "comet_spiral",
				label: "Spiral Comet"
			},
			{
				key: "comet_tadpole_burst",
				label: "Comet Tadpole Burst"
			},
			{
				key: "sparkling_comet_branches",
				label: "Sparkling Comet Multi Branch"
			},
			{
				key: "crysanthemum",
				label: "Chrysanthemum"
			},
			{
				key: "crysanthemum_sphere_rings",
				label: "Chrysanthemum Sphere Rings"
			},
			{
				key: "sphere_rings_cascade",
				label: "Sphere Rings Cascade"
			},
			{
				key: "sphere_rings_strobe",
				label: "Sphere Rings Synchronous Strobe"
			},
			{
				key: "egg_crysanthemum",
				label: "Egg Chrysanthemum"
			},
			{
				key: "crysanthemum_uniform_sphere",
				label: "Chrysanthemum Uniform Sphere"
			},
			{
				key: "crysanthemum_v2",
				label: "Chrysanthemum V2"
			},
			{
				key: "crysanthemum_smoke",
				label: "Chrysanthemum Smoke"
			},
			{
				key: "crysanthemum_spiral",
				label: "Chrysanthemum Spiral"
			},
			{
				key: "crysanthemum_spiral_v2",
				label: "Chrysanthemum Spiral V2"
			},
			{
				key: "crysanthemum_cc",
				label: "Chrysanthemum Color Change"
			},
			{
				key: "crysanthemum_nested",
				label: "Chrysanthemum Nested"
			},
			{
				key: "chrysanthemum_tadpole_burst",
				label: "Chrysanthemum Tadpole Burst"
			},
			{
				key: "strobe_dying_embers",
				label: "Strobe Embers"
			},
			{
				key: "sparking",
				label: "Sparking Ember Decay"
			},
			{
				key: "sparking_v2",
				label: "Sparking V2 Instant Ember"
			},
			{
				key: "crackle",
				label: "Crackle"
			},
			{
				key: "strobe",
				label: "Strobe"
			},
			{
				key: "white_strobe",
				label: "White Strobe"
			},
			{
				key: "glitter_strobe",
				label: "Glitter Strobe"
			},
			{
				key: "strobe_breathing_pulse",
				label: "Breathing Pulse"
			},
			{
				key: "glitter_diamond_scintillation",
				label: "Diamond Scintillation"
			},
			{
				key: "weeping_willow_comets",
				label: "Weeping Willow Comets"
			},
			{
				key: "weeping_willow_comets_v2",
				label: "Weeping Willow Comets V2"
			},
			{
				key: "weeping_willow_comets_v3",
				label: "Weeping Willow Comets V3"
			},
			{
				key: "weeping_willow_arch",
				label: "Weeping Willow Arch"
			},
			{
				key: "falling_leaves",
				label: "Falling Leaves"
			},
			{
				key: "floral",
				label: "Floral"
			},
			{
				key: "bouquet",
				label: "Bouquet Cluster"
			},
			{
				key: "bouquet_comet",
				label: "Bouquet Comets"
			},
			{
				key: "bouquet_comet_sphere",
				label: "Bouquet Sphere"
			},
			{
				key: "bouquet_v2",
				label: "Bouquet V2"
			},
			{
				key: "bouquet_v2_multicolor",
				label: "Bouquet V2 Multi Color"
			},
			{
				key: "rumble",
				label: "Rumble"
			},
			{
				key: "flower",
				label: "Flower"
			},
			{
				key: "cat",
				label: "Cat"
			},
			{
				key: "ring",
				label: "Ring"
			},
			{
				key: "ring_v2",
				label: "Ring V2"
			},
			{
				key: "ring_comet",
				label: "Comet Ring"
			},
			{
				key: "oval",
				label: "Oval"
			},
			{
				key: "snow",
				label: "Snow"
			},
			{
				key: "fish",
				label: "Fish"
			},
			{
				key: "fish_v2",
				label: "Fish V2 Spherical"
			},
			{
				key: "fish_v3",
				label: "Fish V3 Chrysanthemum Swimming"
			},
			{
				key: "smiley",
				label: "Smiley"
			},
			{
				key: "wave",
				label: "Wave"
			},
			{
				key: "heart",
				label: "Heart"
			},
			{
				key: "star",
				label: "Star"
			},
			{
				key: "ghost",
				label: "Ghost"
			},
			{
				key: "falling_comets",
				label: "Falling Comets"
			},
			{
				key: "half_flash",
				label: "Half Sphere Flash"
			},
			{
				key: "split_flash",
				label: "Split Sphere Flash"
			},
			{
				key: "sparkling_comet",
				label: "Sparkling Comet Apex Spark"
			},
			{
				key: "galaxy",
				label: "Spiral Galaxy"
			},
			{
				key: "ghost_kamuro",
				label: "Ghost Kamuro"
			},
			{
				key: "double_helix",
				label: "Double Helix"
			},
			{
				key: "crossette",
				label: "Crossette"
			},
			{
				key: "sphere_erratic_dart",
				label: "Sphere Erratic Dart"
			},
			{
				key: "horsetail_waterfall",
				label: "Horsetail Waterfall"
			},
			{
				key: "text_word",
				label: "Text Word"
			}
		], this.presetsRegistry = /* @__PURE__ */ new Map(), this.initializePresetsRegistry();
	}
	registerPreset(e, t, n = null) {
		this.presetsRegistry.set(e, t), n && this.presetMenuEntries.push(n);
	}
	initializePresetsRegistry() {
		let e = (e, t, n) => {
			this.presetsRegistry.set(e, n), t && t !== e && this.presetsRegistry.set(t, n);
		};
		e("crysanthemum", "crysanthemum", (e) => this.crysanthemumShell(e)), e("crysanthemum_sphere_rings", "crysanthemumSphereRings", (e) => this.crysanthemumSphereRingsShell(e)), e("sphere_rings_cascade", "sphereRingsCascade", (e) => this.sphereRingsCascadeShell(e)), e("sphere_rings_strobe", "sphereRingsStrobe", (e) => this.sphereRingsStrobeShell(e)), e("egg_crysanthemum", "egg_crysanthemum", (e) => this.eggChrysanthemumShell(e)), e("crysanthemum_uniform_sphere", "crysanthemum_uniform_sphere", (e) => this.crysanthemumUniformSphereShell(e)), e("crysanthemum_v2", "crysanthemumV2", (e) => this.crysanthemumV2Shell(e)), e("crysanthemum_smoke", "crysanthemumSmoke", (e) => this.crysanthemumSmokeShell(e)), e("crysanthemum_spiral", "crysanthemumSpiral", (e) => this.crysanthemumSpiralShell(e)), e("crysanthemum_spiral_v2", "crysanthemumSpiralV2", (e) => this.crysanthemumSpiralV2Shell(e)), e("crysanthemum_cc", "crysanthemumCC", (e) => this.crysanthemumCCShell(e)), e("crysanthemum_nested", "crysanthemumNested", (e) => this.crysanthemumNestedShell(e)), e("multi_nested", "multiNested", (e) => this.multiNestedShell(e)), e("sparking", "sparking", (e) => this.sparkingShell(e)), e("sparking_v2", "sparkingV2", (e) => this.sparkingV2Shell(e)), e("crackle", "crackle", (e) => this.crackleShell(e)), e("strobe", "strobe", (e) => this.strobeShell(e)), e("sync_strobe", "syncStrobe", (e) => this.syncStrobeShell(e)), e("dark_phase", "darkPhase", (e) => this.darkPhaseShell(e)), e("strobe_dying_embers", "strobeDyingEmbers", (e) => this.strobeDyingEmbersShell(e)), e("white_strobe", "whiteStrobe", (e) => this.whiteStrobeShell(e)), e("glitter_strobe", "glitterStrobe", (e) => this.glitterStrobeShell(e)), e("strobe_breathing_pulse", "strobeBreathingPulse", (e) => this.strobeBreathingPulseShell(e)), e("glitter_diamond_scintillation", "glitterDiamondScintillation", (e) => this.glitterDiamondScintillationShell(e)), e("weeping_willow_comets", "weepingWillowComets", (e) => this.weepingWillowCometsShell(e)), e("weeping_willow_comets_v2", "weepingWillowCometsV2", (e) => this.weepingWillowCometsV2Shell(e)), e("weeping_willow_comets_v3", "weepingWillowCometsV3", (e) => this.weepingWillowCometsV3Shell(e)), e("weeping_willow_arch", "weepingWillowArch", (e) => this.weepingWillowArchShell(e)), e("falling_leaves", "fallingLeaves", (e) => this.fallingLeavesShell(e)), e("floral", "floral", (e) => this.floralShell(e)), e("bouquet", "bouquet", (e) => this.bouquetShell(e)), e("bouquet_comet", "bouquetComet", (e) => this.bouquetCometShell(e)), e("bouquet_comet_sphere", "bouquetCometSphere", (e) => this.bouquetCometSphereShell(e)), e("bouquet_v2", "bouquetV2", (e) => this.bouquetV2Shell(e)), e("bouquet_v2_multicolor", "bouquetV2Multicolor", (e) => this.bouquetV2MulticolorShell(e)), e("rumble", "rumble", (e) => this.rumbleShell(e)), e("flower", "flower", (e) => this.flowerShell(e)), e("cat", "cat", (e) => this.catShell(e)), e("ring", "ring", (e) => this.ringShell(e)), e("ring_v2", "ringV2", (e) => this.ringShellV2(e)), e("ring_comet", "ringComet", (e) => this.cometRingShell(e)), e("oval", "oval", (e) => this.ovalShell(e)), e("snow", "snow", (e) => this.snowShell(e)), e("fish", "fish", (e) => this.fishShell(e)), e("fish_v2", "fishV2", (e) => this.fishV2Shell(e)), e("fish_v3", "fishV3", (e) => this.fishV3Shell(e)), e("smiley", "smiley", (e) => this.smileyShell(e)), e("wave", "wave", (e) => this.waveShell(e)), e("heart", "heart", (e) => this.hearthShell(e)), e("star", "star", (e) => this.starShell(e)), e("ghost", "ghost", (e) => this.ghostShell(e)), e("falling_comets", "falling-comets", (e) => this.fallingCometsShell(e)), e("half_flash", "halfFlash", (e) => this.halfFlashShell(e)), e("split_flash", "splitFlash", (e) => this.splitFlashShell(e)), e("comet_cluster", "comet_cluster", (e) => this.cometCluster(e)), e("comet_cluster_notrail", "comet_cluster_notrail", (e) => this.cometClusterNoTrail(e)), e("comet_cluster_cc", "comet_cluster_cc", (e) => this.cometClusterCC(e)), e("comet_cluster_thick", "comet_cluster_thick", (e) => this.cometClusterThick(e)), e("comet_cluster_detached", "comet_cluster_detached", (e) => this.cometClusterDetached(e)), e("comet_cluster_cascade", "comet_cluster_cascade", (e) => this.cometClusterCascade(e)), e("comet_single", "comet_single", (e) => this.cometSingle(e)), e("comet_single_beam", "comet_single_beam", (e) => this.cometSingle(e)), e("comet_launch_trail", "cometLaunchTrail", (e) => this.cometLaunchTrail(e)), e("comet_spiral", "cometSpiral", (e) => this.cometSpiral(e)), e("comet_tadpole_burst", "cometTadpoleBurst", (e) => this.cometTadpoleBurst(e)), e("chrysanthemum_tadpole_burst", "chrysanthemumTadpoleBurst", (e) => this.chrysanthemumTadpoleBurst(e)), e("sparkling_comet", "sparkling_comet", (e) => this.sparklingComet(e)), e("sparkling_comet_branches", "sparklingCometBranches", (e) => this.sparklingCometBranchesShell(e)), e("galaxy", "galaxy", (e) => this.galaxyShell(e)), e("ghost_kamuro", "ghostKamuro", (e) => this.ghostKamuroShell(e)), e("double_helix", "doubleHelix", (e) => this.doubleHelixShell(e)), e("crossette", "crossette", (e) => this.crossetteShell(e)), e("sphere_erratic_dart", "sphereErraticDart", (e) => this.sphereErraticDartShell(e)), e("horsetail_waterfall", "horsetailWaterfall", (e) => this.horsetailWaterfallShell(e)), e("text_word", "textWord", (e) => this.textWordShell(e)), e("horsetail", "horsetail", (e) => this.horsetailWaterfallShell(e));
	}
	randomPreset() {
		let e = Math.random();
		return e < .1 ? this.crysanthemumShell() : e < .14 ? this.crysanthemumV2Shell() : e < .22 ? this.crackleShell() : e < .27 ? this.strobeShell() : e < .32 ? this.whiteStrobeShell() : e < .37 ? this.glitterStrobeShell() : e < .42 ? this.weepingWillowCometsShell() : e < .47 ? this.fallingLeavesShell() : e < .52 ? this.floralShell() : e < .57 ? this.rumbleShell() : e < .61 ? this.flowerShell() : e < .67 ? this.catShell() : e < .74 ? this.ringShell() : e < .82 ? this.cometRingShell() : e < .86 ? this.ringShellV2() : e < .9 ? this.ovalShell() : e < .93 ? this.snowShell() : e < .96 ? this.fishShell() : e < .972 ? this.smileyShell() : e < .982 ? this.waveShell() : e < .988 ? this.fallingCometsShell() : e < .992 ? this.starShell() : e < .995 ? this.halfFlashShell() : e < .998 ? this.splitFlashShell() : this.hearthShell();
	}
	getPresetMenuEntries() {
		return this.presetMenuEntries.map((e) => ({ ...e }));
	}
	createPresetByKey(e) {
		let t = this.presetsRegistry.get(e);
		return t ? this.validatePreset(t()) : null;
	}
	basePreset(e = 1) {
		let t = Math.random() < .25, n = Math.random() < .72, r = this.randomColor(n ? { limitWhite: !0 } : void 0), i = n && Math.random() < .42, a = i ? this.makePistilColor(r) : null, o = n && (Math.random() < .2 || r === H.White) ? a || this.randomColor({
			notColor: r,
			limitWhite: !0
		}) : null, s = !i && r !== H.White && Math.random() < .42, c = t ? 1.1 : 1.25;
		return c *= 1, {
			shellSize: e,
			spreadSize: 300 + e * 100,
			starLife: 900 + e * 200,
			starDensity: c,
			color: r,
			secondColor: o,
			glitter: t ? "light" : "",
			glitterColor: this.whiteOrGold(),
			pistil: i,
			pistilColor: a,
			streamers: s,
			shellType: "generic",
			shapeType: "sphere",
			effectType: "standard",
			shapeRenderMode: "filled",
			particleCountMultiplier: 1,
			strobe: !1,
			crackle: !1,
			launchTrail: !0
		};
	}
	crysanthemumShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "crysanthemum",
			shapeType: "sphere",
			effectType: "standard",
			flower: !1,
			smiley: !1,
			hearth: !1,
			star: !1,
			doubleRing: !1
		};
	}
	eggChrysanthemumShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "egg_crysanthemum",
			shape: "egg",
			shapeType: "egg",
			effectType: "crysanthemum-trail",
			dynamicsType: "crysanthemum-trail",
			launchTrail: !0,
			starLifeMultiplier: 1.15,
			starLife: 1500 + e * 200,
			particleCountMultiplier: 1,
			hasBurstSmoke: !1,
			noSmoke: !0,
			pistil: !1
		};
	}
	crysanthemumSphereRingsShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "crysanthemum_sphere_rings",
			shape: "sphere_rings",
			shapeType: "sphere_rings",
			effectType: "crysanthemum-trail",
			dynamicsType: "crysanthemum-trail",
			launchTrail: !0,
			ringCount: 5,
			starLifeMultiplier: 1.2,
			starLife: 1600 + e * 200,
			particleCountMultiplier: 1.1,
			hasBurstSmoke: !1,
			noSmoke: !0,
			pistil: !1
		};
	}
	sphereRingsCascadeShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "sphere_rings_cascade",
			shape: "sphere_rings",
			shapeType: "sphere_rings",
			effectType: "sphere_rings_wave",
			dynamicsType: "sphere_rings_wave",
			ringWaveMode: "equator-outward",
			ringCount: 5,
			launchTrail: !0,
			starLifeMultiplier: 1.35,
			starLife: 1800 + e * 250,
			particleCountMultiplier: 1.25,
			hasBurstSmoke: !1,
			noSmoke: !0,
			pistil: !1
		};
	}
	sphereRingsStrobeShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "sphere_rings_strobe",
			shape: "sphere_rings",
			shapeType: "sphere_rings",
			effectType: "strobe",
			dynamicsType: "standard",
			activeEffects: ["strobe"],
			strobe: !0,
			ringCount: 5,
			launchTrail: !0,
			starLifeMultiplier: 1.3,
			starLife: 1700 + e * 200,
			particleCountMultiplier: 1.2,
			hasBurstSmoke: !1,
			noSmoke: !0,
			pistil: !1
		};
	}
	crysanthemumUniformSphereShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "crysanthemum_uniform_sphere",
			shapeType: "sphere_uniform",
			effectType: "crysanthemum_discrete_trail",
			dynamicsType: "crysanthemum_discrete_trail",
			launchTrail: !0,
			drag: .68,
			starLifeMultiplier: 1.25,
			starLife: 1600 + e * 250,
			particleCountMultiplier: 1.35,
			pistil: !1
		};
	}
	crysanthemumNestedShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "crysanthemumNested",
			shapeType: "sphere",
			effectType: "standard",
			nestedBurst: !0,
			starLife: 1e3 + e * 150,
			flower: !1,
			smiley: !1,
			hearth: !1,
			star: !1,
			doubleRing: !1
		};
	}
	multiNestedShell(e = 1, t = null, n = "concentric") {
		return {
			...this.basePreset(e),
			shellType: "multiNested",
			multiNested: !0,
			nestingMode: n || "concentric",
			shapeType: "sphere",
			dynamicsType: "standard",
			effectType: "standard",
			stages: t || [
				{
					shapeType: "sphere",
					dynamicsType: "standard",
					color: "#ff4400",
					delay: 0,
					scale: 1,
					particleCountMultiplier: 1,
					effects: ["strobe"]
				},
				{
					shapeType: "ring",
					dynamicsType: "flow",
					color: "#00e5ff",
					delay: .45,
					scale: .82,
					particleCountMultiplier: 1,
					effects: []
				},
				{
					shapeType: "sphere",
					dynamicsType: "crossette",
					color: "#ffd700",
					delay: .9,
					scale: .65,
					particleCountMultiplier: 1,
					effects: ["crossette"]
				},
				{
					shapeType: "sphere",
					dynamicsType: "willow",
					color: "#ffffff",
					delay: 1.35,
					scale: .5,
					particleCountMultiplier: 1,
					effects: ["glitter-strobe"]
				}
			],
			flower: !1,
			smiley: !1,
			hearth: !1,
			star: !1,
			doubleRing: !1
		};
	}
	crysanthemumV2Shell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "crysanthemumV2",
			shapeType: "sphere",
			effectType: "crysanthemum-trail",
			flower: !1,
			smiley: !1,
			hearth: !1,
			star: !1,
			doubleRing: !1
		};
	}
	crysanthemumSmokeShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "crysanthemumSmoke",
			shapeType: "sphere",
			effectType: "crysanthemum-smoke",
			starLife: 1800 + e * 400,
			flower: !1,
			smiley: !1,
			hearth: !1,
			star: !1,
			doubleRing: !1
		};
	}
	crysanthemumSpiralShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "crysanthemumSpiral",
			shapeType: "sphere",
			effectType: "crysanthemum-spiral",
			particleCountMultiplier: 1.25,
			starLife: 1600 + e * 350,
			launchTrail: !0,
			flower: !1,
			smiley: !1,
			hearth: !1,
			star: !1,
			doubleRing: !1
		};
	}
	crysanthemumSpiralV2Shell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "crysanthemumSpiralV2",
			shapeType: "sphere",
			effectType: "crysanthemum-spiral-v2",
			particleCountMultiplier: 1.35,
			starLife: 1700 + e * 350,
			launchTrail: !0,
			flower: !1,
			smiley: !1,
			hearth: !1,
			star: !1,
			doubleRing: !1
		};
	}
	sparkingShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "sparking",
			shapeType: "sphere",
			effectType: "sparking",
			starLife: 1600 + e * 400,
			particleCountMultiplier: 1.6,
			flower: !1,
			smiley: !1,
			hearth: !1,
			star: !1,
			pistil: !1,
			doubleRing: !1
		};
	}
	sparkingV2Shell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "sparkingV2",
			shapeType: "sphere",
			effectType: "sparking-v2",
			starLife: 1600 + e * 400,
			particleCountMultiplier: 1.6,
			flower: !1,
			smiley: !1,
			hearth: !1,
			star: !1,
			pistil: !1,
			doubleRing: !1
		};
	}
	crysanthemumCCShell(e = 1) {
		let t = this.basePreset(e), n = t.color, r = {
			white: 16729344,
			16766720: 49151,
			16729344: 8388564,
			49151: 16738740,
			16738740: 8388564,
			8388564: 9055202,
			9055202: 16766720
		}[n] || 16777215;
		return {
			...t,
			color: n,
			secondColor: r,
			shellType: "crysanthemumCC",
			shapeType: "sphere",
			effectType: "crysanthemum-cc",
			effects: ["crysanthemum-cc"],
			particleCountMultiplier: 1.35,
			starLife: 2800 + e * 400,
			flower: !1,
			smiley: !1,
			hearth: !1,
			star: !1,
			doubleRing: !1
		};
	}
	rumbleShell(e = 1) {
		return {
			...this.basePreset(e),
			pistil: !0,
			shellType: "rumble",
			shapeType: "sphere",
			effectType: "standard",
			crackle: !0,
			half: !0
		};
	}
	crackleShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "crackle",
			shapeType: "sphere",
			effectType: "standard",
			flower: !1,
			smiley: !1,
			hearth: !1,
			star: !1,
			doubleRing: !1,
			crackle: !0
		};
	}
	flowerShell(e = 1) {
		return {
			...this.basePreset(e),
			pistil: !0,
			shellType: "flower",
			shapeType: "flower",
			effectType: "flower",
			flower: !0
		};
	}
	catShell(e = 1) {
		return {
			...this.basePreset(e),
			pistil: !1,
			shellType: "cat",
			shapeType: "cat",
			effectType: "standard",
			cat: !0
		};
	}
	ringShellV2(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "ringV2",
			shapeType: "ring",
			effectType: "standard",
			strobe: !1,
			shapeRenderMode: "outline",
			particleCountMultiplier: 1.2,
			outlineThickness: .04,
			ringColorMode: "sequential",
			ringPalette: this.palette,
			ringColorSpeed: 1,
			ringLoop: !1,
			doubleRing: !0
		};
	}
	ringShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "ring",
			shapeType: "ring",
			particleCount: Math.round(120 * e),
			effectType: "standard",
			shapeRenderMode: "jupiter",
			particleCountMultiplier: .67,
			outlineThickness: .035,
			ringCoreRatio: .42,
			ringCoreJitter: .08,
			doubleRing: !1,
			streamers: Math.random() < .3
		};
	}
	cometRingShell(e = 1.8) {
		return {
			...this.basePreset(e),
			shellType: "ringComet",
			shapeType: "ring",
			effectType: "comet-ring",
			shapeRenderMode: "outline",
			outlineThickness: .035,
			doubleRing: !1,
			particleCountMultiplier: .85,
			color: this.whiteOrGold(),
			streamers: !1,
			pistil: !1,
			particleSize: 14
		};
	}
	strobeShell(e = 1.25) {
		return {
			...this.basePreset(e),
			shellType: "strobe",
			shapeType: "sphere",
			effectType: "standard",
			strobe: !0,
			starLife: 1e3 + e * 150,
			particleCountMultiplier: 1.25,
			pistil: Math.random() < .4
		};
	}
	syncStrobeShell(e = 1.25) {
		return {
			...this.basePreset(e),
			shellType: "sync_strobe",
			shapeType: "sphere",
			effectType: "standard",
			effects: ["sync_strobe"],
			starLife: 1e3 + e * 150,
			particleCountMultiplier: 1.25,
			pistil: Math.random() < .4
		};
	}
	darkPhaseShell(e = 1.25) {
		return {
			...this.basePreset(e),
			shellType: "dark_phase",
			shapeType: "sphere",
			effectType: "standard",
			effects: [{
				type: "dark_phase",
				startRatio: .3,
				endRatio: .6
			}],
			starLife: 1200 + e * 150,
			particleCountMultiplier: 1.25,
			pistil: !1
		};
	}
	strobeDyingEmbersShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "strobeDyingEmbers",
			shapeType: "sphere",
			effectType: "strobe",
			strobe: !0,
			starLife: 2e3 + e * 400,
			particleCountMultiplier: .85
		};
	}
	whiteStrobeShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "whiteStrobe",
			shapeType: "sphere",
			effectType: "white-strobe",
			strobe: !0,
			starLife: 1200 + e * 150,
			particleCountMultiplier: 1.3,
			pistil: Math.random() < .4
		};
	}
	strobeBreathingPulseShell(e = 1) {
		return {
			...this.basePreset(e),
			color: 16738740,
			shellType: "strobe_breathing_pulse",
			shapeType: "sphere",
			dynamicsType: "standard",
			effectType: "standard",
			effects: ["breathing-pulse"],
			starLife: 3200 + e * 400,
			burstSmoke: !1,
			hasBurstSmoke: !1,
			noSmoke: !0
		};
	}
	glitterDiamondScintillationShell(e = 1) {
		return {
			...this.basePreset(e),
			color: 16777215,
			shellType: "glitter_diamond_scintillation",
			shapeType: "sphere",
			dynamicsType: "standard",
			effectType: "standard",
			effects: ["diamond-scintillation"],
			starLife: 3e3 + e * 400,
			burstSmoke: !1,
			hasBurstSmoke: !1,
			noSmoke: !0
		};
	}
	glitterStrobeShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "glitterStrobe",
			shapeType: "sphere",
			effectType: "glitter-strobe",
			strobe: !0,
			starLife: 1500 + e * 200,
			particleCountMultiplier: 1.6,
			pistil: !1
		};
	}
	floralShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "floral",
			shapeType: "flower",
			effectType: "floral",
			particleCountMultiplier: 1.25,
			floral: !0,
			starDensity: .12,
			starLife: 500 + e * 50,
			starLifeVariation: .5,
			pistil: !1,
			streamers: !1
		};
	}
	bouquetShell(e = 1) {
		return {
			type: "bouquet",
			shellType: "bouquet",
			shapeType: "sphere",
			effectType: "standard",
			shellSize: e
		};
	}
	bouquetCometShell(e = 1) {
		return {
			type: "bouquetComet",
			shellType: "bouquetComet",
			shapeType: "sphere",
			effectType: "standard",
			shellSize: e
		};
	}
	bouquetCometSphereShell(e = 1) {
		return {
			type: "bouquetCometSphere",
			shellType: "bouquetCometSphere",
			shapeType: "sphere",
			effectType: "standard",
			shellSize: e
		};
	}
	bouquetV2Shell(e = 1) {
		return {
			type: "bouquetv2",
			shellType: "bouquetv2",
			shapeType: "sphere",
			effectType: "standard",
			shellSize: e,
			colorMode: "parent",
			launchTrail: !0
		};
	}
	bouquetV2MulticolorShell(e = 1) {
		return {
			type: "bouquetv2",
			shellType: "bouquetv2",
			shapeType: "sphere",
			effectType: "standard",
			shellSize: e,
			colorMode: "random",
			launchTrail: !0
		};
	}
	fallingLeavesShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "fallingLeaves",
			shapeType: "sphere",
			effectType: "falling-leaves",
			particleCountMultiplier: .75,
			fallingLeaves: !0,
			starDensity: .12,
			starLife: 1200 + e * 120,
			starLifeVariation: .5,
			glitter: "light",
			glitterColor: H.Gold,
			pistil: !1,
			streamers: !1
		};
	}
	ovalShell(e = 1) {
		return {
			...this.basePreset(e),
			pistil: !1,
			shellType: "oval",
			shapeType: "oval",
			effectType: "oval",
			oval: !0
		};
	}
	snowShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "snow",
			shapeType: "sphere",
			effectType: "snow",
			snow: !0
		};
	}
	fishShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "fish",
			shapeType: "fish",
			effectType: "flow",
			fish: !0
		};
	}
	fishV2Shell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "fishV2",
			shapeType: "sphere",
			effectType: "flow",
			fish: !0
		};
	}
	fishV3Shell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "fishV3",
			shapeType: "sphere",
			effectType: "swimming-star",
			dynamicsType: "swimming-star",
			effects: [],
			fish: !0,
			flow: !0,
			noTrail: !0,
			pistil: !1,
			pistilColor: null,
			glitter: "",
			streamers: !1,
			nestedBurst: !1,
			isNestedChild: !1,
			flower: !1,
			smiley: !1,
			hearth: !1,
			star: !1,
			doubleRing: !1
		};
	}
	smileyShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "smiley",
			shapeType: "smiley",
			effectType: "strobe",
			smiley: !0
		};
	}
	waveShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "wave",
			shapeType: "sphere",
			effectType: "wave",
			strobe: !0,
			wave: !0
		};
	}
	hearthShell(e = 1) {
		return {
			...this.basePreset(e),
			pistil: !1,
			starLife: 850 + e * 150,
			shellType: "heart",
			shapeType: "heart",
			effectType: "heart",
			shapeRenderMode: "outline",
			particleCountMultiplier: .85,
			outlineThickness: .03,
			heartEdgeBias: 1,
			heartSegmentCount: 96,
			heartEdgeSharpness: 1.06,
			hearth: !0
		};
	}
	starShell(e = 1) {
		return {
			...this.basePreset(e),
			pistil: !1,
			starLife: 850 + e * 150,
			shellType: "star",
			shapeType: "star",
			effectType: "star",
			shapeRenderMode: "outline",
			particleCountMultiplier: .9,
			star: !0
		};
	}
	ghostShell(e = 1) {
		let t = this.basePreset(e), n = t.color;
		return {
			...t,
			color: n,
			shellType: "ghost",
			shapeType: "sphere",
			effectType: "ghost",
			effects: ["ghost"],
			particleCountMultiplier: 1.35,
			starLife: 2800 + e * 400,
			ghost: !0
		};
	}
	cometCluster(e = 1) {
		return {
			type: "comet_cluster",
			shellType: "comet_cluster",
			shapeType: "sphere",
			effectType: "standard",
			clusterCount: 8 + Math.floor(Math.random() * 4),
			particleCountMultiplier: 1.5,
			crackle: !1,
			launchTrail: !0
		};
	}
	cometClusterNoTrail(e = 1) {
		let t = n.COMET_CLUSTER_NOTRAIL || {}, r = t.clusterCountMin ?? 26, i = t.clusterCountMax ?? 32, a = Math.max(0, i - r);
		return {
			type: "comet_cluster",
			shellType: "comet_cluster_notrail",
			shapeType: "sphere",
			effectType: "crysanthemum-trail",
			effects: [],
			noTrail: !1,
			clusterCount: r + Math.floor(Math.random() * (a + 1)),
			noTrailHeadScale: t.headScale ?? .55,
			particleCountMultiplier: 1.5,
			crackle: !1,
			launchTrail: !1,
			launchSmoke: !0
		};
	}
	cometClusterCC(e = 1) {
		return {
			type: "comet_cluster",
			shellType: "comet_cluster_cc",
			shapeType: "sphere",
			effectType: "standard",
			effects: [],
			clusterCount: 8 + Math.floor(Math.random() * 4),
			particleCountMultiplier: 1.5,
			crackle: !1,
			launchTrail: !0,
			launchSmoke: !0
		};
	}
	cometClusterThick(e = 1) {
		return {
			type: "comet_cluster",
			shellType: "comet_cluster_thick",
			shapeType: "sphere",
			effectType: "standard",
			effects: [],
			clusterCount: 8 + Math.floor(Math.random() * 4),
			particleCountMultiplier: 1.5,
			crackle: !1,
			launchTrail: !0,
			thickTrail: !0
		};
	}
	cometClusterDetached(e = 1) {
		return {
			type: "comet_cluster",
			shellType: "comet_cluster_detached",
			shapeType: "sphere",
			effectType: "standard",
			effects: ["no-trail"],
			noTrail: !0,
			clusterCount: 36 + Math.floor(Math.random() * 9),
			detachedHeadScale: .42,
			detachedLifetime: 2.5,
			detachedSweepDuration: .22,
			particleCountMultiplier: 1.5,
			crackle: !1,
			launchTrail: !0,
			detachedTrail: !0,
			cometTrail: "detached"
		};
	}
	cometClusterCascade(e = 1) {
		return {
			type: "comet_cluster",
			shellType: "comet_cluster_cascade",
			shapeType: "sphere",
			effectType: "standard",
			clusterCount: 18 + Math.floor(Math.random() * 5),
			particleCountMultiplier: 1.5,
			crackle: !1,
			launchTrail: !0,
			thickTrail: !0,
			isCascade: !0,
			shellSize: e
		};
	}
	cometSingle(e = 1) {
		return {
			type: "comet_cluster",
			shellType: "comet_single",
			shapeType: "sphere",
			effectType: "standard",
			clusterCount: 1,
			isSingleComet: !0,
			superBrightHead: !0,
			particleCountMultiplier: 1,
			crackle: !1,
			launchTrail: !0,
			color: this.randomColor({ limitWhite: !0 }),
			shellSize: e
		};
	}
	cometLaunchTrail(e = 1) {
		return {
			type: "comet_cluster",
			shellType: "comet_launch_trail",
			shapeType: "sphere",
			effectType: "standard",
			clusterCount: 1,
			isSingleComet: !0,
			launchTrailComet: !0,
			superBrightHead: !1,
			particleCountMultiplier: 1,
			crackle: !1,
			launchTrail: !0,
			launchSmoke: !1,
			burstSmoke: !1,
			color: (n.COMET_LAUNCH_TRAIL || {}).defaultColor ?? 16766858,
			shellSize: e
		};
	}
	cometSpiral(e = 1) {
		return {
			type: "comet_cluster",
			shellType: "comet_spiral",
			shapeType: "sphere",
			effectType: "standard",
			clusterCount: 1,
			isSingleComet: !0,
			spiralComet: !0,
			superBrightHead: !1,
			particleCountMultiplier: 1,
			crackle: !1,
			launchTrail: !0,
			launchSmoke: !1,
			burstSmoke: !1,
			color: this.randomColor({ limitWhite: !0 }),
			shellSize: e
		};
	}
	cometTadpoleBurst(e = 1) {
		return {
			type: "comet_cluster",
			shellType: "comet_tadpole_burst",
			shapeType: "sphere",
			dynamicsType: "tadpole-spiral",
			effectType: "standard",
			effects: [],
			clusterCount: 1,
			isTadpole: !0,
			particleCountMultiplier: 1.2,
			launchTrail: !0,
			burstSmoke: !1,
			noSmoke: !0,
			launchSmoke: !1,
			color: this.randomColor({ limitWhite: !0 }),
			shellSize: e
		};
	}
	chrysanthemumTadpoleBurst(e = 1) {
		return {
			type: "shell",
			shellType: "chrysanthemum_tadpole_burst",
			shapeType: "sphere",
			dynamicsType: "tadpole-spiral",
			effectType: "tadpole-flurry",
			effects: ["tadpole-flurry"],
			isTadpoleShell: !0,
			clusterCount: 22,
			particleCountMultiplier: 2.2,
			burstSmoke: !1,
			noSmoke: !0,
			launchSmoke: !1,
			color: this.randomColor({ limitWhite: !0 }),
			shellSize: e
		};
	}
	sparklingComet(e = 1) {
		return {
			type: "comet_cluster",
			shellType: "comet_cluster",
			shapeType: "sphere",
			effectType: "standard",
			clusterCount: 6 + Math.floor(Math.random() * 3),
			particleCountMultiplier: 1.2,
			crackle: !1,
			launchTrail: !0,
			sparkleAtEnd: !0,
			maxDecayTime: 1.8,
			strobe: !0
		};
	}
	sparklingCometBranchesShell(e = 1) {
		return {
			type: "sparkling_comet_branches",
			shellType: "sparkling_comet_branches",
			shapeType: "sparkling-branches",
			dynamicsType: "sparkling-branch-comet",
			effectType: "sparkle-trail",
			effects: ["sparkle-apex"],
			branchCount: 5,
			cometsPerBranch: 5,
			sparkleAtEnd: !0,
			thinTrail: !0,
			launchTrail: !0,
			instantBurst: !1,
			color: this.randomColor({ limitWhite: !0 }),
			shellSize: e
		};
	}
	fallingCometsShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "fallingComets",
			shapeType: "sphere",
			effectType: "falling-comets",
			particleCountMultiplier: .4,
			starLife: 2e3 + e * 500,
			color: this.whiteOrGold(),
			crackle: !1,
			launchTrail: !0,
			pistil: !1,
			streamers: !1
		};
	}
	validatePreset(e) {
		let t = e?.shapeType ?? "sphere", n = e?.effectType ?? "standard", r = !this.shapeRegistry.has(t), i = !this.effectRegistry.has(n), a = [];
		return r && a.push(`[ShellPresetFactory] Unknown shapeType "${t}". Falling back to sphere.`), i && a.push(`[ShellPresetFactory] Unknown effectType "${n}". Falling back to standard.`), o({
			...e,
			shapeType: r ? "sphere" : t,
			effectType: i ? "standard" : n,
			strobe: !!e?.strobe,
			crackle: !!e?.crackle,
			__contract: {
				shapeFallback: r,
				effectFallback: i,
				warnings: a
			}
		});
	}
	weepingWillowCometsShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "weepingWillow",
			shapeType: "willow",
			effectType: "falling-comets",
			instantBurst: !0,
			color: this.whiteOrGold(),
			particleCountMultiplier: .7,
			starLife: 2e3 + e * 500,
			pistil: !1
		};
	}
	weepingWillowCometsV2Shell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "weepingWillowV2",
			shapeType: "willow-up",
			effectType: "falling-comets",
			instantBurst: !0,
			color: this.whiteOrGold(),
			particleCountMultiplier: .8,
			starLife: 2500 + e * 500,
			pistil: !1
		};
	}
	weepingWillowCometsV3Shell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "weepingWillowV3",
			shapeType: "willow-up",
			effectType: "falling-comets-glitter",
			instantBurst: !0,
			color: this.whiteOrGold(),
			particleCountMultiplier: .8,
			starLife: 2500 + e * 500,
			pistil: !1
		};
	}
	weepingWillowArchShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "weepingWillowArch",
			shapeType: "willow-arch",
			dynamicsType: "bouquet-comet",
			effectType: "falling-comets",
			instantBurst: !0,
			color: this.whiteOrGold(),
			particleCountMultiplier: 1,
			starLife: 3800,
			pistil: !1
		};
	}
	splitFlashShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "splitFlash",
			shapeType: "split-flash",
			effectType: "standard",
			particleCountMultiplier: 2.2,
			launchTrail: !0
		};
	}
	halfFlashShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "halfFlash",
			shapeType: "half-flash",
			effectType: "standard",
			particleCountMultiplier: 2.1,
			launchTrail: !0
		};
	}
	randomColor(e = {}) {
		let t = ie[Math.floor(Math.random() * ie.length)];
		return e.limitWhite && Math.random() < .2 ? H.White : (e.notColor, t);
	}
	makePistilColor(e) {
		return e === H.White ? H.Gold : H.White;
	}
	whiteOrGold() {
		return Math.random() < .5 ? H.White : H.Gold;
	}
	galaxyShell(e = 1.45) {
		let t = Math.random() < .5 ? 46296 : 43158;
		return {
			...this.basePreset(e),
			shellType: "galaxy",
			shapeType: "galaxy",
			effectType: "galaxy-spin",
			color: t,
			secondColor: 16766720,
			strobe: !1,
			pistil: !1,
			glitter: "light",
			glitterColor: 16766720,
			particleCountMultiplier: .65,
			shellSize: e
		};
	}
	ghostKamuroShell(e = 1.45) {
		return {
			...this.basePreset(e),
			shellType: "ghostKamuro",
			shapeType: "sphere",
			effectType: "ghost-kamuro",
			color: 16766720,
			secondColor: 16769126,
			starLife: 2400 + e * 450,
			particleCountMultiplier: .75,
			crackle: !1,
			strobe: !1,
			pistil: !1,
			launchTrail: !0,
			thickTrail: !0
		};
	}
	doubleHelixShell(e = 1) {
		let t = this.randomColor({ limitWhite: !0 }), n = this.randomColor({
			notColor: t,
			limitWhite: !0
		});
		return {
			...this.basePreset(e),
			shellType: "doubleHelix",
			shapeType: "double-helix",
			effectType: "double-helix",
			color: t,
			secondColor: n,
			starLife: 1800 + e * 300,
			particleCountMultiplier: .85,
			crackle: !1,
			strobe: !1,
			pistil: !1,
			launchTrail: !0
		};
	}
	crossetteShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "crossette",
			shapeType: "sphere",
			dynamicsType: "crossette",
			effectType: "crossette",
			crossette: !0,
			color: this.randomColor({ limitWhite: !0 }),
			particleCountMultiplier: 1.15,
			starLife: 2600 + e * 300,
			pistil: !1,
			launchTrail: !0
		};
	}
	sphereErraticDartShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "sphere_erratic_dart",
			shapeType: "sphere",
			dynamicsType: "standard",
			effectType: "erratic-dart",
			effects: ["erratic-dart"],
			erraticDart: !0,
			color: this.randomColor({ limitWhite: !0 }),
			particleCountMultiplier: 1.05,
			starLife: 2600 + e * 300,
			pistil: !1,
			launchTrail: !0,
			burstSmoke: !1
		};
	}
	horsetailWaterfallShell(e = 1) {
		return {
			...this.basePreset(e),
			shellType: "horsetail_waterfall",
			shapeType: "horsetail",
			dynamicsType: "horsetail",
			effectType: "horsetail",
			color: 16758832,
			color2: 16765557,
			particleCountMultiplier: .2,
			starLife: 3800 + e * 400,
			particleSize: 14,
			pistil: !1,
			launchTrail: !0,
			burstSmoke: !1
		};
	}
	textWordShell(e = 1, t = {}) {
		let n = 1, r = "HELLO";
		typeof e == "string" ? (r = e, n = t.size ?? 1) : (n = e, r = t.word || t.textWord || "HELLO");
		let i = _(r) || "HELLO", a = y(i, {
			scale: t.textScale ?? .38,
			letterSpacing: t.letterSpacing ?? 1.5
		}), o = t.textScale ?? .38, s = t.letterSpacing ?? 1.5;
		return {
			...this.basePreset(n),
			shellType: "text_word",
			shapeType: "text_word",
			dynamicsType: "standard",
			effectType: t.effectType ?? "standard",
			color: t.color || 16638023,
			textWord: i,
			textPoints: a,
			_glyphCacheKey: `${i}_${o}_${s}`,
			textScale: o,
			letterSpacing: s,
			tiltAngle: t.tiltAngle ?? 18,
			drag: 1.85,
			starLife: 2400 + n * 400,
			starLifeMultiplier: 1.2,
			pistil: !1,
			instantBurst: !1,
			burstSmoke: !1,
			launchSmoke: !1
		};
	}
}, U = [
	{
		name: "ruby_gold",
		primary: "#ff2244",
		secondary: "#ffbb22"
	},
	{
		name: "electric_cyan",
		primary: "#00e5ff",
		secondary: "#ffffff"
	},
	{
		name: "emerald_lime",
		primary: "#00e676",
		secondary: "#b2ff59"
	},
	{
		name: "amethyst_rose",
		primary: "#d500f9",
		secondary: "#ff4081"
	},
	{
		name: "royal_twilight",
		primary: "#3d5afe",
		secondary: "#ff9100"
	},
	{
		name: "golden_kamuro",
		primary: "#ffaa00",
		secondary: "#ffe082"
	},
	{
		name: "silver_strobe",
		primary: "#ffffff",
		secondary: "#80d8ff"
	}
], oe = {
	mini: {
		minParticles: 120,
		maxParticles: 220,
		allowedShapes: [
			"sphere",
			"ring",
			"heart",
			"star",
			"flower"
		],
		allowedDynamics: [
			"standard",
			"flow",
			"falling-leaves",
			"sparking"
		],
		allowedEffects: [
			"strobe",
			"white-strobe",
			"glitter-strobe",
			"sparkle-apex"
		],
		pistilChance: .15,
		strobeChance: .4
	},
	medium: {
		minParticles: 280,
		maxParticles: 450,
		allowedShapes: [
			"sphere",
			"ring",
			"heart",
			"star",
			"flower",
			"galaxy",
			"oval"
		],
		allowedDynamics: [
			"willow",
			"falling-comets",
			"crysanthemum-spiral-v2",
			"crossette",
			"flow"
		],
		allowedEffects: [
			"strobe",
			"glitter-strobe",
			"crackle",
			"ghost",
			"crossette"
		],
		pistilChance: .45,
		strobeChance: .6
	},
	grand: {
		minParticles: 550,
		maxParticles: 850,
		allowedShapes: [
			"sphere",
			"galaxy",
			"double-helix",
			"star",
			"ring",
			"sparkling-branches"
		],
		allowedDynamics: [
			"willow",
			"falling-comets-glitter",
			"crysanthemum-spiral-v2",
			"double-helix",
			"ghost-kamuro"
		],
		allowedEffects: [
			"strobe",
			"crackle",
			"ghost",
			"crossette",
			"tadpole-flurry",
			"diamond-scintillation"
		],
		pistilChance: .8,
		strobeChance: .85
	},
	super: {
		minParticles: 900,
		maxParticles: 1250,
		allowedShapes: [
			"sphere",
			"galaxy",
			"double-helix",
			"sparkling-branches",
			"sphere_rings"
		],
		allowedDynamics: [
			"ghost-kamuro",
			"falling-comets-glitter",
			"crysanthemum-spiral-v2",
			"willow"
		],
		allowedEffects: [
			"strobe",
			"glitter-strobe",
			"crackle",
			"ghost",
			"crossette",
			"breathing-pulse"
		],
		pistilChance: 1,
		strobeChance: .95
	}
}, se = class {
	constructor() {
		this.history = [];
	}
	generate(e = {}) {
		let t = e.tier && oe[e.tier] ? e.tier : "mini", n = oe[t], r = e.shape || this.pickRandom(n.allowedShapes), i = e.dynamics || this.pickRandom(n.allowedDynamics), a = e.palette || this.pickRandom(U), o = e.particleCount ? Math.max(n.minParticles, Math.min(n.maxParticles, e.particleCount)) : Math.floor(n.minParticles + Math.random() * (n.maxParticles - n.minParticles)), s = {}, c = [];
		(e.pistil === void 0 ? Math.random() < n.pistilChance : e.pistil) && (s.pistil = !0, s.pistilColor = a.secondary, s.pistilCount = Math.floor(o * .25));
		let l = e.effect || (Math.random() < n.strobeChance ? this.pickRandom(n.allowedEffects) : null);
		l && P.includes(l) && (c.push(l), s[l] = !0);
		let u = e.speed || (t === "super" ? 36 : t === "grand" ? 32 : t === "medium" ? 28 : 24);
		return {
			type: "firework",
			shape: r,
			shapeRenderMode: r === "heart" || r === "ring" || r === "star" ? "outline" : "standard",
			effect: i,
			color: e.color || a.primary,
			secondaryColor: a.secondary,
			particleCount: o,
			speed: u,
			size: e.size || (t === "super" ? 4.5 : t === "grand" ? 3.8 : t === "medium" ? 3.2 : 2.6),
			effectTags: c,
			modifiers: s,
			burstSmoke: !0,
			tier: t,
			proceduralName: "procedural_" + t + "_" + r + "_" + i
		};
	}
	generateVolley(e = 3, t = {}) {
		let n = [], r = Math.max(1, Math.min(e, 8));
		for (let e = 0; e < r; e++) {
			let i = e * .25, a = (e - (r - 1) * .5) * 6.5, o = this.generate(t);
			n.push({
				shell: o,
				delay: i,
				offsetPosition: {
					x: a,
					y: 0,
					z: (Math.random() - .5) * 6
				}
			});
		}
		return n;
	}
	pickRandom(e) {
		return !e || e.length === 0 ? null : e[Math.floor(Math.random() * e.length)];
	}
}, ce = new se(), W = .6, le = class t {
	static STATE = {
		INIT: "init",
		LAUNCHING: "launching",
		BURSTED: "bursted",
		DEAD: "dead"
	};
	constructor({ position: r, velocity: i, burstHeight: a, color: o, shape: s, shellType: c = null, shapeType: l = null, preset: u = null }) {
		this.type = "shell", this.velocity = i, this.burstHeight = a, this.color = o, this.shape = s, this.shellType = c ?? s, this.shapeType = l ?? s, this.preset = u, this.gravityScale = u?.gravityScale === void 0 ? 1 : u.gravityScale, this.age = 0, this.state = t.STATE.INIT, this.basePosition = r.clone(), this.prevPosition = r.clone(), this.initialY = r.y, this.trailOffset = new e.Vector3(0, 0, 0), this.prevTrailOffset = new e.Vector3(0, 0, 0), this.sputterKick = new e.Vector3(0, 0, 0);
		let d = n.ASCENT;
		if (this.isWiggleTrail = !!u?.wiggleTrail || u?.cometTrail === "wiggle", this.isWiggleTrail) {
			let e = n.WIGGLE_TRAIL || {};
			this.wiggleAmp = (e.wiggleAmpMin ?? 1.4) + Math.random() * ((e.wiggleAmpMax ?? 2.8) - (e.wiggleAmpMin ?? 1.4)), this.wiggleFreq = (e.wiggleFreqMin ?? 11) + Math.random() * ((e.wiggleFreqMax ?? 16.5) - (e.wiggleFreqMin ?? 11)), this.wigglePhase1 = Math.random() * Math.PI * 2, this.wigglePhase2 = Math.random() * Math.PI * 2, this.wigglePlaneAngle = Math.random() * Math.PI * 2, this.wiggleTurnRate = (Math.random() < .5 ? 1 : -1) * (.9 + Math.random() * 1.1), this.wiggleHasTwist = Math.random() < (e.twistChance ?? .48), this.wiggleTwistDir = Math.random() < .5 ? 1 : -1, this.wiggleTwistRadius = (e.twistRadiusMin ?? 1.8) + Math.random() * ((e.twistRadiusMax ?? 3.4) - (e.twistRadiusMin ?? 1.8)), this.wiggleTwistSpinFreq = (e.twistSpinFreqMin ?? 18) + Math.random() * ((e.twistSpinFreqMax ?? 26) - (e.twistSpinFreqMin ?? 18)), this.wiggleTwistCycleFreq = (e.twistCycleFreqMin ?? 2.2) + Math.random() * ((e.twistCycleFreqMax ?? 3.6) - (e.twistCycleFreqMin ?? 2.2)), this.wiggleTwistPhase = Math.random() * Math.PI * 2;
		}
		this.wobbleEnabled = d?.wobbleEnabled !== !1, this.wobblePhase = Math.random() * Math.PI * 2;
		let f = d?.baseWobbleFreq ?? 15;
		this.wobbleFreq = f * (.45 + Math.random() * .55);
		let p = d?.maxWobbleAmp ?? 1.15;
		(this.shellType === "floral-child" || this.preset?.thinTrail) && (p *= .12), this.wobbleMaxAmp = p * (.35 + Math.random() * .65), this.heightExponent = d?.heightExponent ?? 1.4;
		let m = Math.max(1, d?.midWobbleBoost ?? 1.5);
		this.midWobbleBoost = 1 + Math.random() * (m - 1), this.spinDirection = Math.random() < .5 ? 1 : -1, this.spinAngle = this.wobblePhase, this.speedModulationAmp = d?.speedModulationAmp ?? .22, this.phaseMod1 = Math.random() * Math.PI * 2, this.phaseMod2 = Math.random() * Math.PI * 2;
		let h = d?.eccentricityMin ?? .12, g = d?.eccentricityMax ?? .32;
		this.eccentricity = h + Math.random() * (g - h);
		let _ = d?.harmonicRatioMin ?? .18, v = d?.harmonicRatioMax ?? .32;
		this.harmonicRatio = _ + Math.random() * (v - _), this.harmonicPhase = Math.random() * Math.PI * 2, this.harmonicMultiplier = 1.9 + Math.random() * .5, this.jitterPhase1 = Math.random() * Math.PI * 2, this.jitterPhase2 = Math.random() * Math.PI * 2, this.axisDriftAmp = (d?.axisDriftAmp ?? .38) * this.wobbleMaxAmp, this.driftPhaseX = Math.random() * Math.PI * 2, this.driftPhaseZ = Math.random() * Math.PI * 2;
		let y = n.SHELL_COMET_PHASES;
		this.launchEndRatio = y?.launchEndRatio ?? .35, this.launchStartIntensity = y?.launchStartIntensity ?? .25;
		let b = y?.fadeStartMin ?? .72, x = y?.fadeStartMax ?? .82;
		this.endFadeStart = b + Math.random() * (x - b);
		let S = y?.turnOffChance ?? .75;
		if (Math.random() < S) this.endTargetIntensity = 0;
		else {
			let e = y?.dimTargetMin ?? .15, t = y?.dimTargetMax ?? .25;
			this.endTargetIntensity = e + Math.random() * (t - e);
		}
		this.currentTrailIntensity = this.launchStartIntensity, this.sputterEnabled = y?.sputterEnabled !== !1;
		let C = y?.sputterShellChance ?? .7;
		this.hasSputter = this.sputterEnabled && Math.random() < C, this.shellType === "floral-child" && (this.hasSputter = !1, this.launchStartIntensity = 1), this.sputterTimer = 0, this.sputterIntervalMin = y?.sputterIntervalMin ?? .22, this.sputterIntervalMax = y?.sputterIntervalMax ?? .48, this.nextSputterTime = this.sputterIntervalMin + Math.random() * (this.sputterIntervalMax - this.sputterIntervalMin), this.sputterDurationMin = y?.sputterDurationMin ?? .035, this.sputterDurationMax = y?.sputterDurationMax ?? .075, this.sputterKickAmp = y?.sputterKickAmp ?? .85, this.currentSputterRemaining = 0, this.isSputtering = !1, this.endFlicker = y?.endFlicker !== !1;
		let w = Array.isArray(u?.effects) ? u.effects : [];
		this.isStrobe = !!u?.strobe || w.includes("strobe") || w.includes("white-strobe") || w.includes("glitter-strobe") || u?.effectType === "glitter-strobe" || u?.effectType === "falling-comets-glitter", this.strobePhase = Math.random() * Math.PI * 2, this.strobeSpeed = 38 + Math.random() * 16, this.headFlickerFreq1 = 15 + Math.random() * 15, this.headFlickerFreq2 = 26 + Math.random() * 22, this.headFlickerPhase1 = Math.random() * Math.PI * 2, this.headFlickerPhase2 = Math.random() * Math.PI * 2, this.headFlickerTimer = 0, this.headFlickerInterval = .025 + Math.random() * .07, this.headFlickerTarget = 1, this.headFlickerValue = 1, this.mesh = new e.Group();
		let T = !!u?.detachedTrail || u?.cometTrail === "detached" || u?.cometTrail === "detached-trail" || this.shellType === "comet_cluster_detached", E = !!u?.thinTrail && !T, D = T ? W * 1.85 : E ? W * 1.35 : W, O = new e.SphereGeometry(D, 8, 8), k = T ? o.clone().offsetHSL(0, .05, .3).multiplyScalar(8.5) : E ? o.clone().offsetHSL(0, .05, .22).multiplyScalar(3.5) : o.clone().multiplyScalar(3.2), A = new e.MeshBasicMaterial({
			color: k,
			transparent: !0,
			opacity: 1,
			depthWrite: !1,
			blending: e.AdditiveBlending,
			toneMapped: !1
		});
		this.coreMesh = new e.Mesh(O, A), this.mesh.add(this.coreMesh);
		let j = T ? .7 : E ? .55 : .5, M = T ? 10 : E ? 4 : 3.5, N = new e.SphereGeometry(D * j, 8, 8), P = new e.MeshBasicMaterial({
			color: new e.Color(16777215).multiplyScalar(M),
			transparent: !0,
			opacity: 1,
			depthWrite: !1,
			blending: e.AdditiveBlending,
			toneMapped: !1
		});
		this.innerCoreMesh = new e.Mesh(N, P), this.mesh.add(this.innerCoreMesh), this.haloPoints = null, this.mesh.position.copy(r), this.state = t.STATE.LAUNCHING;
	}
	getProgress() {
		if (this.shellType === "floral-child") {
			let e = this.preset?.starLife ? this.preset.starLife / 1e3 : 2.5;
			return Math.min(1, Math.max(0, this.age / e));
		}
		let e = Math.max(15, this.burstHeight - this.initialY), t = Math.max(0, this.basePosition.y - this.initialY);
		return Math.min(1, Math.max(0, t / e));
	}
	getTrailIntensity() {
		return this.currentTrailIntensity === void 0 ? 1 : this.currentTrailIntensity;
	}
	update(r) {
		if (this.state !== t.STATE.LAUNCHING) return !1;
		this.velocity.y += -30 * this.gravityScale * r, this.basePosition.addScaledVector(this.velocity, r), this.age += r, this.prevPosition.copy(this.mesh.position), this.prevTrailOffset.copy(this.trailOffset), this.sputterKick.lengthSq() > 1e-4 && this.sputterKick.multiplyScalar(Math.max(0, 1 - r * 3.5));
		let i = this.getProgress();
		if (this.hasSputter && i > this.launchEndRatio * .4) {
			if (this.isSputtering) {
				if (this.currentSputterRemaining -= r, this.currentSputterRemaining <= 0) {
					this.isSputtering = !1, this.sputterTimer = 0, this.nextSputterTime = this.sputterIntervalMin + Math.random() * (this.sputterIntervalMax - this.sputterIntervalMin), this.spinAngle += (.6 + Math.random() * .9) * Math.PI * (Math.random() < .5 ? 1 : -1), this.driftPhaseX = Math.random() * Math.PI * 2, this.driftPhaseZ = Math.random() * Math.PI * 2, this.harmonicPhase = Math.random() * Math.PI * 2;
					let e = this.sputterKickAmp * this.wobbleMaxAmp, t = Math.random() * Math.PI * 2;
					this.sputterKick.set(Math.cos(t) * e, 0, Math.sin(t) * e);
				}
			} else this.sputterTimer += r, this.sputterTimer >= this.nextSputterTime && (this.isSputtering = !0, this.currentSputterRemaining = this.sputterDurationMin + Math.random() * (this.sputterDurationMax - this.sputterDurationMin));
		}
		let a = 1;
		if (this.shellType === "floral-child") {
			if (i > .85) {
				let t = (i - .85) / .15;
				a = e.MathUtils.lerp(1, .25, t);
			} else a = 1;
		} else if (i < this.launchEndRatio) {
			let t = i / Math.max(.01, this.launchEndRatio);
			a = e.MathUtils.lerp(this.launchStartIntensity, 1, t);
		} else if (i < this.endFadeStart) a = 1;
		else {
			let t = e.MathUtils.clamp((i - this.endFadeStart) / Math.max(.01, 1 - this.endFadeStart), 0, 1);
			a = e.MathUtils.lerp(1, this.endTargetIntensity, t), this.endFlicker && this.endTargetIntensity === 0 && t < .85 && Math.sin(this.age * 36) < -.3 && (a = 0);
		}
		if (this.isSputtering && (a = 0), this.currentTrailIntensity = a, this.isWiggleTrail) {
			let e = Math.min(1, this.age / .14), t = this.wigglePlaneAngle + this.wiggleTurnRate * this.age, n = (Math.sin(this.age * this.wiggleFreq + this.wigglePhase1) * this.wiggleAmp + Math.sin(this.age * this.wiggleFreq * .53 + this.wigglePhase2) * (this.wiggleAmp * .38)) * e, r = Math.cos(t) * n, i = Math.sin(t) * n;
			if (this.wiggleHasTwist) {
				let t = Math.max(0, Math.sin(this.age * this.wiggleTwistCycleFreq + this.wiggleTwistPhase)) ** 4 * e;
				if (t > .01) {
					let e = this.wiggleTwistDir * this.age * this.wiggleTwistSpinFreq, n = this.wiggleTwistRadius * t;
					r += Math.cos(e) * n, i += Math.sin(e) * n;
				}
			}
			this.trailOffset.set(0, 0, 0), this.mesh.position.set(this.basePosition.x + r, this.basePosition.y, this.basePosition.z + i);
		} else if (this.wobbleEnabled) {
			let e = 1 + this.speedModulationAmp * Math.sin(this.age * 12 + this.phaseMod1) + this.speedModulationAmp * .6 * Math.cos(this.age * 5.5 + this.phaseMod2);
			this.spinAngle += this.spinDirection * this.wobbleFreq * e * r;
			let t = Math.sin(Math.PI * i), n = this.wobbleMaxAmp * (.28 + (this.midWobbleBoost - .28) * t ** .9), a = 1 + .18 * Math.sin(this.spinAngle * .45 + this.jitterPhase1) + .12 * Math.cos(this.age * 15 + this.jitterPhase2), o = n * Math.max(.25, a), s = this.spinAngle * this.harmonicMultiplier + this.harmonicPhase, c = o * this.harmonicRatio, l = o * (1 + this.eccentricity), u = o * (1 - this.eccentricity), d = Math.sin(this.age * 3.8 + this.driftPhaseX) * (this.axisDriftAmp * t), f = Math.cos(this.age * 3.2 + this.driftPhaseZ) * (this.axisDriftAmp * t), p = Math.cos(this.spinAngle) * l + Math.sin(s) * c + d + this.sputterKick.x, m = Math.sin(this.spinAngle) * u + Math.cos(s) * c + f + this.sputterKick.z;
			this.trailOffset.set(p, 0, m);
		} else this.trailOffset.set(0, 0, 0);
		this.isWiggleTrail || this.mesh.position.copy(this.basePosition);
		let o = !!(this.preset?.sparkleAtEnd && i > .6), s = this.isStrobe && !this.preset?.sparkleAtEnd || o, c = e.MathUtils.clamp((i - .58) / .42, 0, 1), l = e.MathUtils.lerp(1, .12, c * c), u = e.MathUtils.lerp(1, .52, c);
		this.headFlickerTimer += r, this.headFlickerTimer >= this.headFlickerInterval && (this.headFlickerTimer = 0, this.headFlickerInterval = .024 + Math.random() * .072, this.headFlickerTarget = .74 + Math.random() * .44);
		let d = Math.min(1, r * 28);
		this.headFlickerValue = e.MathUtils.lerp(this.headFlickerValue, this.headFlickerTarget, d);
		let f = 1 + .07 * Math.sin(this.age * this.headFlickerFreq1 + this.headFlickerPhase1) + .05 * Math.sin(this.age * this.headFlickerFreq2 + this.headFlickerPhase2), p = e.MathUtils.clamp(this.headFlickerValue * f, .66, 1.24), m = e.MathUtils.lerp(.9, 1.12, (p - .66) / .58);
		if (this.launchHeadBrightness = l * p, s) {
			let e = n.SHELL_COMET_PHASES || {}, t = e.strobeFlashScaleMin ?? .95, r = e.strobeFlashScaleMax ?? 1.22, i = e.strobeDimScale ?? .38, a = e.strobeFlashOpacity ?? .85, s = e.strobeDimOpacity ?? .2, c = Math.sin(this.age * this.strobeSpeed + this.strobePhase) > .35, d = (c ? t + Math.random() * Math.max(0, r - t) : i) * u;
			this.mesh.scale.setScalar(d), this.coreMesh.material && (o && c && this.coreMesh.material.color.setHex(16777215), this.coreMesh.material.opacity = (c ? a : s) * l), this.innerCoreMesh?.material && (this.innerCoreMesh.material.opacity = (c ? a : s) * l);
		} else this.mesh.scale.setScalar(u * m), this.coreMesh.material && (this.coreMesh.material.opacity = l * p), this.innerCoreMesh?.material && (this.innerCoreMesh.material.opacity = l * p);
		return this.canBurst();
	}
	canBurst() {
		if (this.preset?.noBurst) {
			let e = this.preset.starLife / 1e3 || 2.5;
			return this.age >= e;
		}
		return this.basePosition.y >= this.burstHeight || this.velocity.y <= 0;
	}
	markBursted() {
		this.state = t.STATE.BURSTED;
	}
	markDead() {
		this.state = t.STATE.DEAD;
	}
};
// src/render/StarHeadMaterial.js
function ue(t = {}) {
	let { size: r = 1, opacity: i = 1, toneMapped: a = !1, edgeSoftness: o = d.post?.particleEdgeSoftness ?? .75, usePerParticleAttributes: s = !1 } = t, c = n.SYSTEM || {}, l = (c.starHeadCoreRadius ?? .11).toFixed(4), u = (c.starHeadOuterRatio ?? .34).toFixed(4), f = (c.starHeadHaloStop1Alpha ?? .36).toFixed(4), p = (c.starHeadHaloStop2Alpha ?? .14).toFixed(4), m = (c.starHeadColorBoost ?? 1.85).toFixed(4), h = (c.starHeadCoreColorMix ?? .38).toFixed(4), g = { uEdgeSoftness: { value: o } }, _ = new e.PointsMaterial({
		size: r,
		opacity: i,
		sizeAttenuation: !1,
		vertexColors: !0,
		transparent: !0,
		depthTest: !0,
		depthWrite: !1,
		blending: e.AdditiveBlending,
		toneMapped: a
	});
	return _.onBeforeCompile = (e) => {
		e.uniforms.uEdgeSoftness = g.uEdgeSoftness, s && (e.vertexShader = "\n        attribute float aSize;\n        attribute float aOpacity;\n        varying float vOpacity;\n      " + e.vertexShader.replace("#include <common>", "\n        #include <common>\n        ").replace("gl_PointSize = size;", "\n        gl_PointSize = aSize;\n        vOpacity = aOpacity;\n        "));
		let t = s ? "varying float vOpacity;\n" : "", n = s ? " * vOpacity" : "";
		e.fragmentShader = `
      uniform float uEdgeSoftness;
      ${t}
    ` + e.fragmentShader.replace("#include <color_fragment>", `
      #include <color_fragment>

      vec2 coord = gl_PointCoord - vec2(0.5);
      float dist = length(coord) * 2.0;
      if (dist > uEdgeSoftness) discard;

      // Whiteness-Adaptive Optical Falloff:
      // Preserves 100% of warm colored halo for chromatic stars,
      // while cleanly suppressing the chalky grey circular fringe on pure white stars.
      vec3 baseRgb = clamp(diffuseColor.rgb, 0.0, 1.0);
      float lum = dot(baseRgb, vec3(0.2126, 0.7152, 0.0722));
      float maxC = max(max(baseRgb.r, baseRgb.g), baseRgb.b);
      float minC = min(min(baseRgb.r, baseRgb.g), baseRgb.b);
      float sat = maxC > 0.001 ? (maxC - minC) / maxC : 0.0;
      float whiteness = smoothstep(0.70, 0.98, lum) * (1.0 - smoothstep(0.05, 0.35, sat));
      float edgeDamp = mix(1.0, 0.70, whiteness);

      // HDR incandescent pinhole core: drives LensGlarePass streaks & starbursts on bright peaks
      // (terminal-flare, dense burst centers) while keeping chromatic halos rich and unbleached.
      float rawIntensity = diffuseColor.a${n};
      float coreHdr = 1.55 + max(0.0, rawIntensity - 1.0) * 1.45;
      float coreAlpha = min(rawIntensity, 1.65);
      float haloAlpha = min(rawIntensity, 1.35);

      vec4 stop0 = vec4(mix(vec3(coreHdr), diffuseColor.rgb * coreHdr, ${h}), 1.0);
      vec4 stop1 = vec4(diffuseColor.rgb * ${m}, ${f} * edgeDamp);
      vec4 stop2 = vec4(diffuseColor.rgb * ${m}, ${p} * edgeDamp);
      vec4 stop3 = vec4(diffuseColor.rgb, 0.0);

      float coreRadius = ${l};
      float outerStart = min(0.24, uEdgeSoftness * ${u});
      float midRadius = mix(coreRadius, outerStart, 0.42);
      vec4 gradientColor;
      if (dist < coreRadius) {
          gradientColor = stop0;
      } else if (dist < midRadius) {
          float t = (dist - coreRadius) / max(0.001, midRadius - coreRadius);
          gradientColor = mix(stop0, stop1, t);
      } else if (dist < outerStart) {
          float t = (dist - midRadius) / max(0.001, outerStart - midRadius);
          gradientColor = mix(stop1, stop2, t);
      } else {
          float t = (dist - outerStart) / max(0.001, uEdgeSoftness - outerStart);
          gradientColor = mix(stop2, stop3, t);
      }

      float radialAlphaScale = mix(coreAlpha, haloAlpha, smoothstep(coreRadius, 0.14, dist));
      diffuseColor = vec4(gradientColor.rgb, gradientColor.a * radialAlphaScale);
      `);
	}, {
		material: _,
		uniforms: g
	};
}
// src/entities/CometEntity.js
var G = 1.2, K = new e.Vector3(), de = new e.Vector3(), fe = new e.Quaternion(), pe = new e.Vector3(0, 1, 0), q = new e.Vector3(1, 0, 0), me = new e.Vector3(), he = new e.Vector3(), ge = new e.Vector3(), _e = new e.Vector3(), ve = new e.Vector3(), ye = new e.Vector3(), be = new e.Vector3(), xe = new e.Vector3(), Se = new e.Color(), Ce = new e.Color(15922680), we = class t {
	static STATE = {
		INIT: "init",
		LAUNCHING: "launching",
		DECAYING: "decaying",
		DEAD: "dead"
	};
	constructor({ position: r, velocity: i, color: a, preset: o = null, spiral: s = null, lifetime: c = null }) {
		this.type = "comet", this.velocity = i, this.color = a, this.preset = o, this.gravityScale = o?.gravityScale === void 0 ? 1 : o.gravityScale, this.spiral = s || o?.spiral || null, this.age = 0, this.prevAge = 0, this.decayTime = 0, this.ballisticPosition = r.clone(), this.prevBallisticPosition = r.clone(), this.prevPosition = r.clone(), this.lastTrailSpawnPos = new e.Vector3(Infinity, Infinity, Infinity);
		let l = o?.maxDecayTime ?? .8;
		this.maxDecayTime = l * (.8 + Math.random() * .4), this.state = t.STATE.INIT, this.mesh = new e.Group(), this.coreColor = a.clone(), this.initialVy = i.y, this.launchY = r.y, this.timeToApex = this.initialVy / 30;
		let u = .65 + Math.random() * .3;
		this.fadeStartTime = this.timeToApex * u, this.synchronizedLifetime = Number.isFinite(c) && c > 0 ? c : null, this.synchronizedLifetime !== null && (this.maxDecayTime = Math.min(1.1, this.synchronizedLifetime * .6), this.fadeStartTime = this.synchronizedLifetime - this.maxDecayTime), this.totalLifetime = this.synchronizedLifetime ?? this.timeToApex + this.maxDecayTime, this.isFading = !1;
		let d = Array.isArray(o?.effects) ? o.effects : [], f = d.map((e) => typeof e == "object" && e ? e.type || e.key : e), p = o?.effectType || "";
		this.hasLongBurn = !!(o?.longBurn || f.includes("long-burn") || p === "long-burn");
		let m = Number(o?.starLifeMultiplier), h = o?.starLifeMultiplier !== void 0 && Number.isFinite(m) && m > 0 ? m : this.hasLongBurn ? 2 : 1;
		this.starLifeMultiplier = h;
		let g = Number(o?.shellSize);
		this.shellSize = o?.shellSize !== void 0 && Number.isFinite(g) && g > 0 ? g : 1;
		let _ = Number(o?.particleCountMultiplier);
		this.particleCountMultiplier = o?.particleCountMultiplier !== void 0 && Number.isFinite(_) && _ > 0 ? _ : 1, h !== 1 && (this.maxDecayTime *= h, this.totalLifetime = this.synchronizedLifetime ?? this.timeToApex + this.maxDecayTime, this.fadeStartTime = Math.max(this.fadeStartTime, this.totalLifetime - this.maxDecayTime));
		let v = o?._secondBurstAssignment || null;
		this.isSecondBurst = !!v, this.secondBurstConfig = v?.childShell || null, this.secondBurstTime = this.totalLifetime * (v?.timingRatio ?? .55), this.secondBurstDone = !1, this.hasApexHang = !!(o?.apexHang || f.includes("apex-hang") || p === "apex-hang"), this.hasApexHang && (this.maxDecayTime = Math.max(this.maxDecayTime, 1.8), this.totalLifetime = this.synchronizedLifetime ?? this.timeToApex + this.maxDecayTime, this.fadeStartTime = Math.max(this.fadeStartTime, this.totalLifetime - this.maxDecayTime)), this.hasSlowBurst = !!(o?.slowBurst || o?.["slow-burst"] || o?.slow_burst || f.includes("slow-burst") || f.includes("slow_burst") || p === "slow-burst" || p === "slow_burst"), this.hasCrackle = !!(o?.crackle || f.includes("crackle") || p === "crackle"), this.hasCrossette = !!(o?.crossette || f.includes("crossette") || p === "crossette"), this.flowTimings = A.getEffectTimings(d, "flow", this.totalLifetime), this.hasFlow = !!(o?.flow || f.includes("flow") || p === "flow" || this.flowTimings.length > 0), this.hasGhost = !!(o?.ghost || f.includes("ghost") || p === "ghost"), this.hasGhostFlare = !!(o?.ghostFlare || o?.["ghost-flare"] || f.includes("ghost-flare") || p === "ghost-kamuro"), this.isGhostFlare = this.hasGhostFlare;
		let y = A.getEffectTiming(d, "no-trail", this.totalLifetime) || A.getEffectTiming(d, "notrail", this.totalLifetime) || A.getEffectTiming(d, "noTrail", this.totalLifetime);
		if (this.noTrailTiming = y, this.hasNoTrail = !!(o?.noTrail || f.includes("no-trail") || f.includes("notrail") || p === "no-trail" || p === "notrail" || o?.shellType === "comet_cluster_notrail"), this.hasNoBurst = !!(o?.noBurst || f.includes("no-burst") || p === "no-burst"), this.isLaunchTrailComet = !!(o?.launchTrailComet || o?.shellType === "comet_launch_trail"), this.isLaunchTrailComet) {
			let e = n.COMET_LAUNCH_TRAIL || {}, t = e.apexDriftAmpMin ?? 1.6, r = e.apexDriftAmpMax ?? 3;
			this.apexDriftAngle = Math.random() * Math.PI * 2, this.apexDriftAmp = t + Math.random() * Math.max(0, r - t);
		}
		if (this.isSpiralComet = !!(o?.spiralComet || o?.shellType === "comet_spiral"), this.isTextWordComet = !!(o?.isDetachedTextWord || o?.shapeType === "text_word"), this.isSpiralComet) {
			let t = n.COMET_SPIRAL || {}, r = t.radiusMin ?? .95, a = t.radiusMax ?? 1.55, s = t.startRatioMin ?? 0, c = t.startRatioMax ?? .1, l = t.angularSpeedMin ?? 78, u = t.angularSpeedMax ?? 115, d = t.tailExpandSpeedMin ?? 9.5, f = t.tailExpandSpeedMax ?? 15.5, p = t.tailLifeMin ?? .85, m = t.tailLifeMax ?? 1.2;
			this.spiralCometRadius = (r + Math.random() * Math.max(0, a - r)) * Math.max(.01, Math.sqrt(Math.max(.01, this.shellSize))), this.spiralCometAngularSpeed = l + Math.random() * Math.max(0, u - l), this.spiralCometExpandSpeed = d + Math.random() * Math.max(0, f - d), this.spiralCometTailLife = p + Math.random() * Math.max(0, m - p), this.spiralCometDir = Math.random() < .5 ? 1 : -1, this.spiralCometPhase = Math.random() * Math.PI * 2;
			let h = o?.spiralStartRatio;
			this.spiralCometStartRatio = Number.isFinite(h) ? Math.max(0, Math.min(1, h)) : s + Math.random() * Math.max(0, c - s), this.spiralCometRampInRatio = Math.max(.01, t.rampInRatio ?? .3), this.spiralCometEccentricity = Math.random() * (t.eccentricityMax ?? .2), this.spiralCometHarmonicAmp = Math.random() * (t.harmonicAmpMax ?? .16), this.spiralCometHarmonicFreq = 2.5 + Math.random() * 3.5, this.spiralCometHarmonicPhase = Math.random() * Math.PI * 2, this.spiralCometAxisDriftAmp = Math.random() * (t.axisDriftAmpMax ?? .65), this.spiralCometAxisDriftFreq = 1.8 + Math.random() * 2.2, this.spiralCometAxisDriftPhase = Math.random() * Math.PI * 2, this.spiralCometAxis = i.lengthSq() > .01 ? i.clone().normalize() : new e.Vector3(0, 1, 0), this.spiralCometOutwardDir = new e.Vector3(1, 0, 0), this.spiralCometCurrentRadius = this.spiralCometRadius;
		}
		if (this.isWiggleTrail = !!o?.wiggleTrail || o?.cometTrail === "wiggle", this.isWiggleTrail) {
			let e = n.WIGGLE_TRAIL || {};
			this.wiggleAmp = (e.wiggleAmpMin ?? 1.4) + Math.random() * ((e.wiggleAmpMax ?? 2.8) - (e.wiggleAmpMin ?? 1.4)), this.wiggleFreq = (e.wiggleFreqMin ?? 11) + Math.random() * ((e.wiggleFreqMax ?? 16.5) - (e.wiggleFreqMin ?? 11)), this.wigglePhase1 = Math.random() * Math.PI * 2, this.wigglePhase2 = Math.random() * Math.PI * 2, this.wigglePlaneAngle = Math.random() * Math.PI * 2, this.wiggleTurnRate = (Math.random() < .5 ? 1 : -1) * (.9 + Math.random() * 1.1), this.wiggleHasTwist = Math.random() < (e.twistChance ?? .48), this.wiggleTwistDir = Math.random() < .5 ? 1 : -1, this.wiggleTwistRadius = (e.twistRadiusMin ?? 1.8) + Math.random() * ((e.twistRadiusMax ?? 3.4) - (e.twistRadiusMin ?? 1.8)), this.wiggleTwistSpinFreq = (e.twistSpinFreqMin ?? 18) + Math.random() * ((e.twistSpinFreqMax ?? 26) - (e.twistSpinFreqMin ?? 18)), this.wiggleTwistCycleFreq = (e.twistCycleFreqMin ?? 2.2) + Math.random() * ((e.twistCycleFreqMax ?? 3.6) - (e.twistCycleFreqMin ?? 2.2)), this.wiggleTwistPhase = Math.random() * Math.PI * 2;
		}
		if (this.hasBurstSmoke = !!(o?.["burst-smoke"] || o?.burstSmoke || o?.burst_smoke || o?.smokeTrail || o?.["smoke-trail"] || o?.smoke_trail || f.includes("burst-smoke") || f.includes("burst_smoke") || f.includes("smoke_trail") || f.includes("smoke-trail") || f.some?.((e) => [
			"burst-smoke",
			"burst_smoke",
			"smoke_trail",
			"smoke-trail"
		].includes(typeof e == "object" ? e?.type || e?.key : e)) || p === "burst-smoke" || p === "burst_smoke" || p === "smoke_trail" || p === "smoke-trail"), this.trajectorySmokeCount = 0, this.maxTrajectorySmoke = n.COMET_TRAJECTORY_SMOKE?.maxPuffs ?? 14, this.lastTrajectorySmokePos = null, this.smokeSystem = null, this.isTadpole = !!(o?.isTadpole || o?.shellType === "comet_tadpole_burst" || o?.dynamicsType === "tadpole-spiral" || o?.dynamics === "tadpole-spiral" || f.includes("tadpole-flurry") || f.includes("tadpole_flurry") || p === "tadpole-flurry" || p === "tadpole_flurry"), this.tadpoleColor = o?.tadpoleColor || null, this.tadpoleFlurryColor = o?.tadpoleFlurryColor || this.tadpoleColor || null, this.isTadpole) {
			let e = n.COMET_TADPOLE?.variance || {}, t = Math.random() < (e.wildDeflectionChance ?? .3);
			this.tadpoleDeflectionScale = t ? 1.8 + Math.random() * ((e.deflectionMax ?? 3.2) - 1.8) : (e.deflectionMin ?? .25) + Math.random() * .75, this.tadpoleSizeScale = (e.sizeMin ?? .55) + Math.random() * ((e.sizeMax ?? 1.65) - (e.sizeMin ?? .55)), this.tadpoleDensityScale = (e.densityMin ?? .5) + Math.random() * ((e.densityMax ?? 1.8) - (e.densityMin ?? .5));
		}
		this.isWhiteStrobe = f.includes("white-strobe") || p === "white-strobe", this.isGlitterStrobe = f.includes("glitter-strobe") || p === "glitter-strobe", this.hasStrobe = !!(o?.strobe || f.includes("strobe") || this.isWhiteStrobe || this.isGlitterStrobe), this.hasFlow && (this.flowPhase = Math.random() * Math.PI * 2, this.flowSpeed = 4.5 + Math.random() * 2, this.flowAmp = 3.5 + Math.random() * 2), this.hasGhost && (this.ghostIgniteTime = this.timeToApex * (.42 + Math.random() * .12));
		let b = this.isWhiteStrobe ? "white" : this.isGlitterStrobe ? "glitter" : "standard", x = n.STROBE_PROFILES?.[b]?.comet || {
			flashRateMin: 4.5,
			flashRateRange: 3,
			flashColor: 16777215,
			flashDurationMin: .045,
			flashDurationRange: .025,
			peakScaleMin: 2,
			peakScaleRange: .8,
			peakEmissionMin: 2.5,
			peakEmissionRange: 1.5,
			doubleFlashChance: .15,
			forceAllStars: !1
		}, S = x.flashRateMin + Math.random() * x.flashRateRange, C = new e.Color(x.flashColor);
		this.strobe = {
			state: "smolder",
			stateTime: 0,
			nextFlashInterval: -Math.log(1 - Math.random() * .99) / S,
			flashDuration: x.flashDurationMin + Math.random() * x.flashDurationRange,
			recoveryDuration: .03 + Math.random() * .02,
			flashRate: S,
			activationThreshold: .5 + Math.random() * .18,
			energy: 0,
			intensity: 0,
			peakScaleBoost: x.peakScaleMin + Math.random() * x.peakScaleRange,
			peakEmission: x.peakEmissionMin + Math.random() * x.peakEmissionRange,
			attackRate: 150,
			decayRate: 40,
			doubleFlashChance: x.doubleFlashChance,
			isDoubleFlash: !1,
			flashColor: C,
			tempColor: new e.Color()
		}, this.isGhostFlare && (this.ghostFlare = {
			stage: "ascent",
			flarePeakScale: .78,
			flareMaxOpacity: .65,
			tempColor: new e.Color()
		}), this.isStrobeStar = o?.isStrobeStar === void 0 ? this.hasStrobe && (x.forceAllStars || Math.random() < (o?.strobeRatio ?? .3)) : o.isStrobeStar, this.dimStartTime = this.timeToApex * (.45 + Math.random() * .15), this.preset?.shellType === "comet_cluster_cc" && this.preset?.secondColor && (this.color1 = a.clone(), this.color2 = new e.Color(this.preset.secondColor), this.color2.offsetHSL((Math.random() - .5) * .05, (Math.random() - .5) * .1, (Math.random() - .5) * .2));
		let w = !!this.preset?.detachedTrail || this.preset?.cometTrail === "detached" || this.preset?.cometTrail === "detached-trail" || this.preset?.shellType === "comet_cluster_detached", T = this.preset?.shellType === "comet_cluster_notrail" || this.hasNoTrail, E = w ? Number.isFinite(o?.detachedHeadScale) && o.detachedHeadScale > 0 ? o.detachedHeadScale : .42 : T && Number.isFinite(o?.noTrailHeadScale) && o.noTrailHeadScale > 0 ? o.noTrailHeadScale : 1, D = T ? n.COMET_CLUSTER_NOTRAIL?.hdrMultiplier ?? 2.3 : 4;
		if (T) {
			let t = new e.BufferGeometry();
			t.setAttribute("position", new e.BufferAttribute(new Float32Array([
				0,
				0,
				0
			]), 3)), t.setAttribute("color", new e.BufferAttribute(new Float32Array([
				a.r * D,
				a.g * D,
				a.b * D
			]), 3));
			let { material: r } = ue({
				size: 34 * E * this.shellSize,
				opacity: .95,
				toneMapped: !1,
				edgeSoftness: n.PARTICLE_RENDERING?.edgeSoftness ?? 1,
				usePerParticleAttributes: !1
			});
			this.coreMesh = new e.Points(t, r), this.coreMesh.frustumCulled = !1, this.mesh.add(this.coreMesh);
		} else {
			let t = !!this.isTadpole, r = !!this.isLaunchTrailComet, i = !!this.isSpiralComet, o = !w && !r && !i && !t && (!!this.preset?.isSingleComet || this.preset?.shellType === "comet_single"), s = !r && !i && (w || o || !!this.preset?.superBrightHead || t), c = !!this.isStrobeStar, l = t && this.tadpoleColor ? new e.Color(this.tadpoleColor) : a, u = o ? n.COMET_SINGLE || {} : null;
			if (i) {
				let e = (n.COMET_SPIRAL || {}).headBrightness ?? .55;
				this.coreColor = l.clone().multiplyScalar(e);
			} else if (r) {
				let e = (n.COMET_LAUNCH_TRAIL || {}).headBrightness ?? 3.2;
				this.coreColor = l.clone().offsetHSL(0, .04, .12).multiplyScalar(e);
			} else if (o) {
				let e = u.headBrightness ?? 5;
				this.coreColor = l.clone().offsetHSL(0, .05, .18).multiplyScalar(e);
			} else s ? this.coreColor = l.clone().offsetHSL(0, .05, .3).multiplyScalar(9) : c ? this.coreColor.multiplyScalar(.4) : this.coreColor = l.clone().offsetHSL(0, .04, .15).multiplyScalar(4.5);
			let d = i ? n.COMET_SPIRAL || {} : null, f = i ? d.headScale ?? .22 : r ? n.COMET_LAUNCH_TRAIL?.headScale ?? .34 : 1, p = (t || s ? G * 1.6 : G) * E * f * this.shellSize, m = new e.SphereGeometry(p, 8, 8), h = new e.MeshBasicMaterial({
				color: this.coreColor,
				transparent: !0,
				opacity: i ? d.headOpacity ?? .28 : c ? .85 : 1,
				depthWrite: !1,
				blending: e.AdditiveBlending,
				toneMapped: !1
			});
			if (this.coreMesh = new e.Mesh(m, h), i) this.coreMesh.scale.set(.5, .7, .5);
			else if (r) this.coreMesh.scale.set(.55, 1.15, .55);
			else if (c) this.coreMesh.scale.set(.4, 1.2, .4);
			else if (t) this.coreMesh.scale.set(.9, 1.6, .9);
			else if (o) {
				let e = u.headScale ?? .4, t = (u.coreScaleX ?? .85) * e, n = (u.coreScaleY ?? 1.7) * e;
				this.coreMesh.scale.set(t, n, t);
			} else s ? this.coreMesh.scale.set(.85, 1.7, .85) : this.coreMesh.scale.set(.65, 1.65, .65);
			this.mesh.add(this.coreMesh);
			let g = i ? .45 : r ? .55 : t ? .68 : o ? u.innerSizeRatio ?? .52 : s ? .7 : .6, _ = i ? d.innerBrightness ?? .65 : r ? n.COMET_LAUNCH_TRAIL?.innerBrightness ?? 4.5 : t ? 11 : o ? u.innerBrightness ?? 6.5 : s ? 12 : 8, v = new e.SphereGeometry(p * g, 8, 8), y = t ? l.clone().lerp(new e.Color(16777215), .35).multiplyScalar(_ * .75) : new e.Color(16777215).multiplyScalar(_), b = new e.MeshBasicMaterial({
				color: y,
				transparent: !0,
				opacity: i ? d.innerOpacity ?? .22 : c ? .85 : 1,
				depthWrite: !1,
				blending: e.AdditiveBlending,
				toneMapped: !1
			});
			this.innerMesh = new e.Mesh(v, b);
			let x = i ? .45 : r ? .55 : c ? .4 : t ? .85 : o ? (u.coreScaleX ?? .85) * (u.headScale ?? .4) : s ? .85 : .65, S = i ? .65 : r ? 1.15 : c ? 1.2 : t ? 1.55 : o ? (u.coreScaleY ?? 1.7) * (u.headScale ?? .4) : s ? 1.7 : 1.65;
			this.innerMesh.scale.set(x, S, x), this.mesh.add(this.innerMesh);
		}
		this.mesh.traverse((e) => {
			e.layers.enable(1);
		}), this.isSpiralComet ? (this.computeSpiralCometOffset(0, this.spiralCometOutwardDir), this.mesh.position.copy(r).addScaledVector(this.spiralCometOutwardDir, this.spiralCometRadius), this.prevPosition.copy(this.mesh.position)) : this.mesh.position.copy(r), this.updateRotation(), this.state = t.STATE.LAUNCHING, this.initialCoreOpacity = this.coreMesh.material.opacity, this.initialPointSize = this.coreMesh.isPoints ? this.coreMesh.material.size : null, this.burstParticle = A.createParticle({
			position: r,
			velocity: i,
			baseColor: a,
			maxLife: this.totalLifetime,
			preset: o || {},
			particleIndex: 0,
			totalParticleCount: 1
		});
	}
	get isGhostDarkPhase() {
		return !!(this.isGhostFlare && this.ghostFlare?.stage === "dark");
	}
	get isGhostFlaring() {
		return !!(this.isGhostFlare && this.ghostFlare?.stage === "flare");
	}
	get isGhostInvisible() {
		return !!(this.hasGhost && this.age < this.ghostIgniteTime);
	}
	shouldSpawnTrail(e = .64) {
		return this.hasNoTrail || this.isGhostDarkPhase || this.isGhostInvisible ? !1 : this.lastTrailSpawnPos.distanceToSquared(this.mesh.position) >= e && (this.lastTrailSpawnPos.copy(this.mesh.position), !0);
	}
	computeSpiralCometEnvelope(e) {
		let t = Math.max(.1, 30 * (this.gravityScale ?? 1)), n = Math.max(.1, this.initialVy > 0 ? this.initialVy / t : this.timeToApex || 1.5), r = Math.min(1, Math.max(0, e / n)), i = this.spiralCometStartRatio ?? 0;
		if (r <= i) return 0;
		let a = Math.max(1e-4, 1 - i), o = Math.min(1, (r - i) / a), s = Math.max(.01, this.spiralCometRampInRatio ?? .3), c = Math.min(1, o / s);
		return c * c * (3 - 2 * c);
	}
	computeSpiralCometOffset(e, t) {
		let n = this.computeSpiralCometEnvelope(e);
		if (n <= 0) {
			t.set(0, 0, 0);
			return;
		}
		let r = Math.max(.1, 30 * (this.gravityScale ?? 1)), i = Math.max(.1, this.initialVy > 0 ? this.initialVy / r : this.timeToApex || 1.5), a = Math.max(0, e - (this.spiralCometStartRatio ?? 0) * i), o = this.velocity.lengthSq() > .04 ? ve.copy(this.velocity).normalize() : this.spiralCometAxis, s = Math.abs(o.y) > .88 ? q : pe;
		ye.crossVectors(o, s).normalize(), be.crossVectors(ye, o).normalize();
		let c = this.spiralCometPhase + this.spiralCometDir * this.spiralCometAngularSpeed * a, l = this.spiralCometEccentricity ?? 0, u = 1 + l, d = Math.max(.5, 1 - l * .7), f = 1 + (this.spiralCometHarmonicAmp ?? 0) * Math.sin(a * (this.spiralCometHarmonicFreq ?? 3.5) + (this.spiralCometHarmonicPhase ?? 0)), p = this.spiralCometAxisDriftAmp ?? 0, m = a * (this.spiralCometAxisDriftFreq ?? 2.2) + (this.spiralCometAxisDriftPhase ?? 0);
		t.set(0, 0, 0).addScaledVector(ye, Math.cos(c) * u * f + Math.cos(m) * (p / Math.max(.5, this.spiralCometRadius))).addScaledVector(be, Math.sin(c) * d * f + Math.sin(m * 1.3) * (p / Math.max(.5, this.spiralCometRadius))).multiplyScalar(n);
	}
	updateRotation() {
		K.subVectors(this.mesh.position, this.prevPosition), K.lengthSq() > 1e-4 ? (K.normalize(), fe.setFromUnitVectors(pe, K), this.mesh.setRotationFromQuaternion(fe)) : this.velocity.lengthSq() > 0 && (de.copy(this.velocity).normalize(), fe.setFromUnitVectors(pe, de), this.mesh.setRotationFromQuaternion(fe));
	}
	calculateFlashEnvelope(e, t, n) {
		if (e <= 0) return 0;
		let r = (1 - Math.exp(-t * e)) * Math.exp(-n * e), i = Math.log(1 + t / n) / t, a = (1 - Math.exp(-t * i)) * Math.exp(-n * i);
		return Math.min(1, r / (a || 1));
	}
	setSmokeSystem(e) {
		this.smokeSystem = e, e?.useGpuSimulation && (this.maxTrajectorySmoke = n.COMET_TRAJECTORY_SMOKE?.gpuMaxPuffs ?? 48);
	}
	updateTrajectorySmoke(e = this.smokeSystem) {
		if (e?.useGpuSimulation && this.maxTrajectorySmoke < (n.COMET_TRAJECTORY_SMOKE?.gpuMaxPuffs ?? 48) && (this.maxTrajectorySmoke = n.COMET_TRAJECTORY_SMOKE?.gpuMaxPuffs ?? 48), !this.hasBurstSmoke || this.state !== t.STATE.LAUNCHING || this.trajectorySmokeCount >= this.maxTrajectorySmoke) return !1;
		let r = this.mesh.position, i = !1;
		if (!this.lastTrajectorySmokePos) this.lastTrajectorySmokePos = r.clone(), i = !0;
		else {
			let t = r.distanceTo(this.lastTrajectorySmokePos), n = this.initialVy * this.initialVy / 60;
			t >= (e?.useGpuSimulation ? Math.max(.7, Math.min(2, n / (this.maxTrajectorySmoke - 1))) : Math.max(1.8, Math.min(4.5, n / (this.maxTrajectorySmoke - 1)))) && (this.lastTrajectorySmokePos.copy(r), i = !0);
		}
		if (i) {
			this.trajectorySmokeCount++;
			let t = n.COMET_TRAJECTORY_SMOKE || {}, i = (t.lifeMin ?? 6) + Math.random() * ((t.lifeMax ?? 9) - (t.lifeMin ?? 6));
			xe.copy(this.velocity).multiplyScalar(t.wakeVelocityRatio ?? .04), Se.copy(Ce).lerp(this.color, .2);
			let a = {
				category: "aerial",
				isNucleus: !0,
				isHazePromoter: !0,
				nucleusBoost: t.nucleusBoost ?? 3.8,
				driftDelay: t.driftDelay ?? 1.2,
				life: i,
				scale: t.baseScale ?? 2.4,
				growth: t.growth ?? 2.2,
				drag: t.drag ?? .95,
				buoyancy: t.buoyancy ?? .15,
				opacity: t.opacity ?? .28,
				color: Se
			};
			return e ? e.spawnPuff(r, xe, a) : p.emit("smoke:puff", {
				position: r.clone(),
				velocity: xe.clone(),
				options: a
			}), !0;
		}
		return !1;
	}
	update(r, i = null) {
		if (this.state === t.STATE.DEAD) return !0;
		let a = i || this.smokeSystem && this.smokeSystem.currentWind || h.currentWind || null;
		if (this.state === t.STATE.LAUNCHING) {
			this.prevPosition.copy(this.mesh.position), this.prevBallisticPosition.copy(this.ballisticPosition), this.prevAge = this.age;
			let e = this.isTextWordComet ? 0 : n.WIND?.cometLaunchWindDrag ?? .08;
			if (a && e > 0) {
				let t = Math.exp(-e * r);
				this.velocity.x = a.x + (this.velocity.x - a.x) * t, this.velocity.z = a.z + (this.velocity.z - a.z) * t;
			}
			if (this.velocity.y += -30 * this.gravityScale * r, this.ballisticPosition.addScaledVector(this.velocity, r), this.age += r, this.isGhostFlare && this.ghostFlare.stage === "ascent" && this.age >= this.ghostFlare.darkStartTime && (this.ghostFlare.stage = "dark"), this.isTadpole) {
				let e = this.preset?.maxDecayTime ?? (this.initialVy > 0 ? Math.max(.1, this.initialVy / 30) : 1.8), t = Math.min(1, this.age / e);
				this.tadpoleProgress = t;
				let n = .3 + .4 * Math.sin(t * Math.PI * .95), i = 1.85 * Math.PI * 2;
				this.tadpolePhase = (this.tadpolePhase || 0) + i * r, this.tadpoleSwayAngle === void 0 && (this.tadpoleSwayAngle = Math.random() * Math.PI * 2);
				let a = Math.sin(this.tadpolePhase) * n, o = Math.sin(this.tadpolePhase * .6) * (n * .25);
				if (this.velocity.lengthSq() > .04) {
					me.copy(this.velocity).normalize();
					let e = Math.abs(me.y) > .88 ? q : pe;
					he.crossVectors(me, e).normalize(), ge.crossVectors(he, me).normalize(), _e.set(0, 0, 0).addScaledVector(he, a * Math.cos(this.tadpoleSwayAngle) - o * Math.sin(this.tadpoleSwayAngle)).addScaledVector(ge, a * Math.sin(this.tadpoleSwayAngle) + o * Math.cos(this.tadpoleSwayAngle)), this.mesh.position.copy(this.ballisticPosition).add(_e);
				} else this.mesh.position.copy(this.ballisticPosition);
			} else if (this.isSpiralComet) this.computeSpiralCometOffset(this.age, this.spiralCometOutwardDir), this.mesh.position.copy(this.ballisticPosition).addScaledVector(this.spiralCometOutwardDir, this.spiralCometRadius);
			else if (this.spiral) {
				let e = Math.max(.1, this.initialVy / 30), t = Math.min(1, this.age / e), n = Math.sin(t * Math.PI * .95), r = (this.spiral.radius ?? 11.5) * (.25 + .75 * n), i = (this.spiral.frequency ?? 4.6) * Math.PI * 2, a = (this.spiral.phase ?? 0) + (this.spiral.direction ?? 1) * i * (this.age / e), o = r * Math.cos(a), s = r * Math.sin(a);
				this.mesh.position.set(this.ballisticPosition.x + o, this.ballisticPosition.y, this.ballisticPosition.z + s);
			} else if (this.isWiggleTrail) {
				let e = Math.min(1, this.age / .14), t = this.wigglePlaneAngle + this.wiggleTurnRate * this.age, n = (Math.sin(this.age * this.wiggleFreq + this.wigglePhase1) * this.wiggleAmp + Math.sin(this.age * this.wiggleFreq * .53 + this.wigglePhase2) * (this.wiggleAmp * .38)) * e, r = Math.cos(t) * n, i = Math.sin(t) * n;
				if (this.wiggleHasTwist) {
					let t = Math.max(0, Math.sin(this.age * this.wiggleTwistCycleFreq + this.wiggleTwistPhase)) ** 4 * e;
					if (t > .01) {
						let e = this.wiggleTwistDir * this.age * this.wiggleTwistSpinFreq, n = this.wiggleTwistRadius * t;
						r += Math.cos(e) * n, i += Math.sin(e) * n;
					}
				}
				if (this.velocity.lengthSq() > .04) {
					me.copy(this.velocity).normalize();
					let e = Math.abs(me.y) > .88 ? q : pe;
					he.crossVectors(me, e).normalize(), ge.crossVectors(he, me).normalize(), _e.set(0, 0, 0).addScaledVector(he, r).addScaledVector(ge, i), this.mesh.position.copy(this.ballisticPosition).add(_e);
				} else this.mesh.position.set(this.ballisticPosition.x + r, this.ballisticPosition.y, this.ballisticPosition.z + i);
			} else if (this.isLaunchTrailComet) {
				let e = (n.COMET_LAUNCH_TRAIL || {}).apexDriftStart ?? .62, t = Math.max(.1, this.timeToApex || this.initialVy / 30 || 1.5), r = Math.min(1, Math.max(0, this.age / t));
				if (r > e) {
					let t = (r - e) / Math.max(.05, 1 - e), n = t * t * (this.apexDriftAmp ?? 2.2);
					this.mesh.position.set(this.ballisticPosition.x + Math.cos(this.apexDriftAngle || 0) * n, this.ballisticPosition.y, this.ballisticPosition.z + Math.sin(this.apexDriftAngle || 0) * n);
				} else this.mesh.position.copy(this.ballisticPosition);
			} else if (this.hasFlow) {
				if (this.flowTimings.length === 0 || this.flowTimings.some((e) => this.age >= e.start && this.age <= (e.end ?? this.totalLifetime))) {
					let e = this.age * this.flowSpeed + this.flowPhase, t = Math.sin(e) * this.flowAmp, n = Math.cos(e * 1.3) * (this.flowAmp * .8);
					this.mesh.position.set(this.ballisticPosition.x + t, this.ballisticPosition.y, this.ballisticPosition.z + n);
				} else this.mesh.position.copy(this.ballisticPosition);
			} else this.mesh.position.copy(this.ballisticPosition);
			if (this.updateRotation(), this.preset?.shellType === "comet_cluster_cc" && this.color2) {
				let e = this.initialVy / 30, t = Math.min(1, this.age / e), n = 1, r = this.color1;
				t < .4 ? (r = this.color1, n = 1) : t < .5 ? (r = this.color1, n = (.5 - t) / .1) : t < .6 ? (r = this.color2, n = (t - .5) / .1) : (r = this.color2, n = 1), this.color.setRGB(r.r * n, r.g * n, r.b * n), this.coreColor.copy(this.color).multiplyScalar(4.5), this.coreMesh && this.coreMesh.material && this.coreMesh.material.color.copy(this.coreColor);
			}
			this.hasBurstSmoke && this.updateTrajectorySmoke(this.smokeSystem), this.velocity.y <= 0 && (this.state = t.STATE.DECAYING, this.isGhostFlare && this.synchronizedLifetime === null && (this.ghostFlare.stage === "dark" || this.ghostFlare.stage === "ascent") && (this.ghostFlare.stage = "flare", this.ghostFlare.flareTimer = 0));
		} else if (this.state === t.STATE.DECAYING) {
			(this.synchronizedLifetime !== null || this.isGhostFlare) && (this.age += r), this.prevPosition.copy(this.mesh.position);
			let e = this.hasApexHang ? 4.2 : 2.6, t = this.hasApexHang ? 6.5 : 10.5, i = Math.exp(-e * r), o = this.isTextWordComet ? 0 : n.WIND?.cometDecayWindCoupling ?? .45;
			if (a && o > 0) {
				let e = a.x * o, t = a.z * o;
				this.velocity.x = e + (this.velocity.x - e) * i, this.velocity.z = t + (this.velocity.z - t) * i;
			} else this.velocity.x *= i, this.velocity.z *= i;
			this.velocity.y *= i, this.velocity.y -= t * this.gravityScale * r, this.ballisticPosition.addScaledVector(this.velocity, r), this.isSpiralComet && this.spiralCometOutwardDir ? this.mesh.position.copy(this.ballisticPosition).addScaledVector(this.spiralCometOutwardDir, this.spiralCometRadius) : this.mesh.position.copy(this.ballisticPosition), this.velocity.lengthSq() > .01 && this.updateRotation(), this.isGhostFlare && this.synchronizedLifetime === null && (this.ghostFlare.stage === "dark" || this.ghostFlare.stage === "ascent") && (this.ghostFlare.stage = "flare", this.ghostFlare.flareTimer = 0);
		}
		if (!this.isGhostFlare && (!this.isFading && (this.age >= this.fadeStartTime || this.synchronizedLifetime === null && this.state === t.STATE.DECAYING) && (this.isFading = !0), this.isFading)) {
			this.decayTime = this.synchronizedLifetime === null ? this.decayTime + r : Math.max(0, this.age - this.fadeStartTime);
			let e = Math.min(1, this.decayTime / this.maxDecayTime);
			if (e >= 1) this.synchronizedLifetime !== null && (this.coreMesh.material.opacity = 0, this.innerMesh && (this.innerMesh.material.opacity = 0)), this.state = t.STATE.DEAD;
			else {
				let t = this.synchronizedLifetime !== null, n = t ? e * e * (3 - 2 * e) : e ** 2.2, r = t ? this.initialCoreOpacity * (1 - n) ** 2 : 1 - n;
				this.coreMesh.material.opacity = r, this.innerMesh && this.innerMesh.material && (this.innerMesh.material.opacity = r), this.initialPointSize !== null && (this.coreMesh.material.size = this.initialPointSize * (.3 + .7 * (1 - n)));
				let i = 1 - n * .8;
				if (this.preset?.shellType !== "comet_cluster_notrail") {
					let e = !!this.preset?.detachedTrail || this.preset?.cometTrail === "detached" || this.preset?.cometTrail === "detached-trail" || this.preset?.shellType === "comet_cluster_detached" || !!this.preset?.isSingleComet || !!this.preset?.superBrightHead || this.preset?.shellType === "comet_single", t = this.preset?.sparkleAtEnd ? .4 : e ? .85 : .65, n = this.preset?.sparkleAtEnd ? 1.2 : e ? 1.7 : 1.65;
					this.coreMesh.scale.set(t * i, n * i, t * i), this.innerMesh && this.innerMesh.scale.set(t * i, n * i, t * i);
				}
			}
		}
		this.burstParticle && (this.burstParticle.age = this.age, this.burstParticle.position.copy(this.mesh.position), this.burstParticle.velocity.copy(this.velocity), T.isEffectActive(this.burstParticle, "dark_phase") && (this.burstParticle.darkPhaseStart === void 0 || this.age >= this.burstParticle.darkPhaseStart && this.age <= (this.burstParticle.darkPhaseEnd ?? this.totalLifetime)) && (this.coreMesh.visible = !1, this.innerMesh && (this.innerMesh.visible = !1)));
		let o = this.initialVy ? this.initialVy * this.initialVy / 60 : 0, s = this.mesh.position.y - (this.launchY ?? 0), c = o > 0 ? s / o : 0, l = !!(this.preset?.strobe || Array.isArray(this.preset?.effects) && (this.preset.effects.includes("strobe") || this.preset.effects.includes("white-strobe") || this.preset.effects.includes("glitter-strobe"))), u = l && this.isStrobeStar && this.state === t.STATE.LAUNCHING && c >= (this.strobe?.activationThreshold ?? .5) && !this.isFading && !this.isGhostFlare, d = l && this.synchronizedLifetime === null && !this.isStrobeStar && this.state === t.STATE.LAUNCHING && this.age >= this.dimStartTime && !this.isGhostFlare;
		if (u) {
			switch (this.strobe.stateTime += r, this.strobe.state) {
				case "smolder":
					this.strobe.energy = 0, this.strobe.intensity = 0, this.strobe.stateTime >= this.strobe.nextFlashInterval && (this.strobe.state = "flash", this.strobe.stateTime = 0, this.strobe.flashDuration = .045 + Math.random() * .025);
					break;
				case "flash": {
					let e = this.calculateFlashEnvelope(this.strobe.stateTime, this.strobe.attackRate, this.strobe.decayRate);
					this.strobe.intensity = e, this.strobe.energy = e ** .55, this.strobe.stateTime >= this.strobe.flashDuration && (!this.strobe.isDoubleFlash && Math.random() < this.strobe.doubleFlashChance ? (this.strobe.isDoubleFlash = !0, this.strobe.state = "smolder", this.strobe.stateTime = 0, this.strobe.nextFlashInterval = .02 + Math.random() * .03) : (this.strobe.isDoubleFlash = !1, this.strobe.state = "recovery", this.strobe.stateTime = 0));
					break;
				}
				case "recovery": {
					let e = Math.min(1, this.strobe.stateTime / this.strobe.recoveryDuration);
					this.strobe.energy = (1 - e) * .08, this.strobe.intensity = this.strobe.energy, e >= 1 && (this.strobe.state = "smolder", this.strobe.stateTime = 0, this.strobe.nextFlashInterval = -Math.log(1 - Math.random() * .99) / this.strobe.flashRate);
					break;
				}
			}
			this.coreMesh.visible = !0, this.innerMesh && (this.innerMesh.visible = !0);
			let e = this.strobe.energy;
			this.coreMesh.material.opacity = .18 + e * .82, this.innerMesh && this.innerMesh.material && (this.innerMesh.material.opacity = .18 + e * .82);
			let t = 1 + e * (this.strobe.peakScaleBoost - 1), n = !!this.preset?.detachedTrail || this.preset?.cometTrail === "detached" || this.preset?.cometTrail === "detached-trail" || this.preset?.shellType === "comet_cluster_detached" || !!this.preset?.isSingleComet || !!this.preset?.superBrightHead || this.preset?.shellType === "comet_single", i = this.preset?.sparkleAtEnd ? .4 : n ? .85 : .65, a = this.preset?.sparkleAtEnd ? 1.2 : n ? 1.7 : 1.65;
			if (this.coreMesh.scale.set(i * t, a * t, i * t), this.innerMesh && this.innerMesh.scale.set(i * t, a * t, i * t), this.coreMesh.material && this.coreMesh.material.color) {
				let t = e ** 1.2;
				this.strobe.tempColor.copy(this.coreColor).lerp(this.strobe.flashColor, t), e > .05 && this.strobe.tempColor.multiplyScalar(1 + e * this.strobe.peakEmission), this.coreMesh.material.color.copy(this.strobe.tempColor);
			}
		} else if (d) {
			let e = Math.max(.1, this.timeToApex - this.dimStartTime), t = Math.min(1, (this.age - this.dimStartTime) / e), n = Math.max(0, 1 - t ** 1.3);
			this.coreMesh.visible = n > .02, this.innerMesh && (this.innerMesh.visible = this.coreMesh.visible), this.coreMesh.material && (this.coreMesh.material.opacity = n, this.innerMesh && this.innerMesh.material && (this.innerMesh.material.opacity = n), this.coreMesh.material.color && this.coreMesh.material.color.copy(this.coreColor));
			let r = Math.max(.1, 1 - t * .75), i = !!this.preset?.detachedTrail || this.preset?.cometTrail === "detached" || this.preset?.cometTrail === "detached-trail" || this.preset?.shellType === "comet_cluster_detached" || !!this.preset?.isSingleComet || !!this.preset?.superBrightHead || this.preset?.shellType === "comet_single", a = this.preset?.sparkleAtEnd ? .4 : i ? .85 : .65, o = this.preset?.sparkleAtEnd ? 1.2 : i ? 1.7 : 1.65;
			this.coreMesh.scale.set(a * r, o * r, a * r), this.innerMesh && this.innerMesh.scale.set(a * r, o * r, a * r);
		} else if (this.isGhostFlare) {
			let n = this.totalLifetime || this.synchronizedLifetime || this.timeToApex + this.maxDecayTime, r = n > 0 ? Math.min(1, this.age / n) : 1;
			if (r >= 1) return this.ghostFlare.stage = "decayed", this.coreMesh.material.opacity = 0, this.innerMesh && this.innerMesh.material && (this.innerMesh.material.opacity = 0), this.state = t.STATE.DEAD, !0;
			let i = 0, a = 1, o = 1;
			if (r < .35) this.ghostFlare.stage = "ascent", i = this.initialCoreOpacity, a = 1, o = 1;
			else if (r < .6) {
				this.ghostFlare.stage = "dark";
				let t = Math.min(1, (r - .35) / .15), n = t * t * (3 - 2 * t);
				i = e.MathUtils.lerp(this.initialCoreOpacity, .06, n), a = e.MathUtils.lerp(1, .35, n), o = Math.max(.15, 1 - n * .75);
			} else if (r < .76) {
				this.ghostFlare.stage = "flare";
				let t = (r - .6) / .16, n = t * t * (3 - 2 * t), s = this.ghostFlare.flareMaxOpacity ?? .65, c = this.ghostFlare.flarePeakScale ?? .78;
				i = e.MathUtils.lerp(.06, s, n), a = e.MathUtils.lerp(.35, c, n), o = .25 + .45 * n;
			} else {
				this.ghostFlare.stage = "flare";
				let e = (1 - Math.min(1, Math.max(0, (r - .76) / .24))) ** 3.5, t = this.ghostFlare.flareMaxOpacity ?? .65, n = this.ghostFlare.flarePeakScale ?? .78;
				i = t * e, a = n * e, o = .7 * e;
			}
			if (this.coreMesh.visible = i > .005, this.coreMesh.material && (this.coreMesh.material.opacity = i, this.initialPointSize !== null && (this.coreMesh.material.size = this.initialPointSize * a), this.coreMesh.material.color && (this.ghostFlare.tempColor.copy(this.coreColor).multiplyScalar(o), this.coreMesh.material.color.copy(this.ghostFlare.tempColor))), this.preset?.shellType !== "comet_cluster_notrail") {
				let e = !!this.preset?.detachedTrail || this.preset?.cometTrail === "detached" || this.preset?.cometTrail === "detached-trail" || this.preset?.shellType === "comet_cluster_detached" || !!this.preset?.isSingleComet || !!this.preset?.superBrightHead || this.preset?.shellType === "comet_single", t = this.preset?.sparkleAtEnd ? .4 : e ? .85 : .65, n = this.preset?.sparkleAtEnd ? 1.2 : e ? 1.7 : 1.65;
				this.coreMesh.scale.set(t * a, n * a, t * a);
			}
			this.innerMesh && (this.innerMesh.visible = this.coreMesh.visible, this.innerMesh.material && (this.innerMesh.material.opacity = this.coreMesh.material.opacity), this.innerMesh.scale.copy(this.coreMesh.scale));
		} else if (this.isGhostInvisible) this.coreMesh.visible = !1, this.innerMesh && (this.innerMesh.visible = !1);
		else {
			let e = 1;
			if (this.hasGhost) {
				let t = this.age - this.ghostIgniteTime;
				e = Math.min(1, Math.max(0, t / .12));
			}
			let n = !this.preset?.sparkleAtEnd || this.state === t.STATE.DECAYING || this.isFading;
			if (this.coreMesh.visible = n, this.innerMesh && (this.innerMesh.visible = n), this.coreMesh.material && this.coreMesh.material.color && (this.coreMesh.material.color.copy(this.coreColor), this.hasGhost && (this.coreMesh.material.opacity = e, this.innerMesh && this.innerMesh.material && (this.innerMesh.material.opacity = e))), !this.isFading && this.preset?.shellType !== "comet_cluster_notrail") {
				let t = !!this.isTadpole, n = !!this.preset?.detachedTrail || this.preset?.cometTrail === "detached" || this.preset?.cometTrail === "detached-trail" || this.preset?.shellType === "comet_cluster_detached" || !!this.preset?.isSingleComet || !!this.preset?.superBrightHead || t || this.preset?.shellType === "comet_single", r = this.preset?.sparkleAtEnd ? .4 : t ? .9 : n ? .85 : .65, i = this.preset?.sparkleAtEnd ? 1.2 : t ? 1.6 : n ? 1.7 : 1.65, a = this.hasGhost ? .3 + .7 * e : 1;
				this.coreMesh.scale.set(r * a, i * a, r * a), this.innerMesh && this.innerMesh.scale.set(r * a, i * a, r * a);
			}
		}
		return this.state === t.STATE.DEAD;
	}
	markDead() {
		this.state = t.STATE.DEAD;
	}
	dispose() {
		this.mesh.traverse((e) => {
			(e.isMesh || e.isPoints) && (e.geometry && e.geometry.dispose(), e.material && (Array.isArray(e.material) ? e.material.forEach((e) => e.dispose()) : e.material.dispose()));
		});
	}
}, Te = new e.Color(16774880), Ee = new e.Color(), De = 22, Oe = class {
	constructor(t, n = 300) {
		this.scene = t, this.maxShells = n;
		let r = new e.SphereGeometry(.6, 8, 8), i = new e.MeshBasicMaterial({
			color: 16777215,
			transparent: !0,
			opacity: 1,
			depthWrite: !1,
			blending: e.AdditiveBlending,
			toneMapped: !1
		});
		this.coreMesh = new e.InstancedMesh(r, i, this.maxShells), this.coreMesh.frustumCulled = !1, this.scene.add(this.coreMesh), this.headPositions = new Float32Array(this.maxShells * 3), this.headColors = new Float32Array(this.maxShells * 3), this.headSizes = new Float32Array(this.maxShells), this.headOpacities = new Float32Array(this.maxShells), this.headGeometry = new e.BufferGeometry(), this.headGeometry.setAttribute("position", new e.BufferAttribute(this.headPositions, 3)), this.headGeometry.setAttribute("color", new e.BufferAttribute(this.headColors, 3)), this.headGeometry.setAttribute("aSize", new e.BufferAttribute(this.headSizes, 1)), this.headGeometry.setAttribute("aOpacity", new e.BufferAttribute(this.headOpacities, 1));
		let a = ue({
			toneMapped: !1,
			edgeSoftness: .9,
			usePerParticleAttributes: !0
		});
		this.headUniforms = a.uniforms, this.headMaterial = a.material, this.headPoints = new e.Points(this.headGeometry, this.headMaterial), this.headPoints.frustumCulled = !1, this.headPoints.layers.enable(1), this.scene.add(this.headPoints), this.haloPoints = null, this.dummy = new e.Object3D(), this.dummy.position.set(0, -1e3, 0), this.dummy.updateMatrix();
		let o = new e.Color(0, 0, 0);
		for (let e = 0; e < this.maxShells; e++) this.coreMesh.setMatrixAt(e, this.dummy.matrix), this.coreMesh.setColorAt(e, o);
		this.coreMesh.instanceMatrix.needsUpdate = !0, this.coreMesh.instanceColor && (this.coreMesh.instanceColor.needsUpdate = !0), this.headGeometry.setDrawRange(0, 0), this.headPoints.visible = !1;
	}
	update(e) {
		let t = Math.min(e.length, this.maxShells);
		this.coreMesh.count = t;
		for (let n = 0; n < t; n++) {
			let t = e[n];
			this.dummy.position.copy(t.mesh.position), this.dummy.scale.copy(t.mesh.scale), this.dummy.updateMatrix(), this.coreMesh.setMatrixAt(n, this.dummy.matrix);
			let r = t.coreMesh?.material ? t.coreMesh.material.opacity : 1;
			Ee.copy(t.color).lerp(Te, .62), this.headPositions[n * 3] = t.mesh.position.x, this.headPositions[n * 3 + 1] = t.mesh.position.y, this.headPositions[n * 3 + 2] = t.mesh.position.z, this.headColors[n * 3] = Ee.r, this.headColors[n * 3 + 1] = Ee.g, this.headColors[n * 3 + 2] = Ee.b;
			let i = Math.max(.3, t.mesh.scale.x || 1);
			this.headSizes[n] = De * i, this.headOpacities[n] = r * 1.45, Ee.multiplyScalar(r * 2.1), this.coreMesh.setColorAt(n, Ee);
		}
		for (let e = t; e < this.maxShells; e++) this.dummy.position.set(0, -1e3, 0), this.dummy.updateMatrix(), this.coreMesh.setMatrixAt(e, this.dummy.matrix);
		this.coreMesh.instanceMatrix.needsUpdate = !0, this.coreMesh.instanceColor && (this.coreMesh.instanceColor.needsUpdate = !0), t > 0 ? (this.headGeometry.getAttribute("position").needsUpdate = !0, this.headGeometry.getAttribute("color").needsUpdate = !0, this.headGeometry.getAttribute("aSize").needsUpdate = !0, this.headGeometry.getAttribute("aOpacity").needsUpdate = !0, this.headGeometry.setDrawRange(0, t), this.headPoints.visible = !0) : (this.headGeometry.setDrawRange(0, 0), this.headPoints.visible = !1);
	}
	destroy() {
		this.scene.remove(this.coreMesh), this.scene.remove(this.headPoints), this.coreMesh.geometry && this.coreMesh.geometry.dispose(), this.coreMesh.material && this.coreMesh.material.dispose(), this.headGeometry && this.headGeometry.dispose(), this.headMaterial && this.headMaterial.dispose();
	}
}, ke = n.GRAVITY, Ae = n.BURST.baseParticles, je = n.BURST.minParticles, Me = n.BURST.maxParticles, Ne = n.BURST.baseSpeed, Pe = n.BURST.baseLife, Fe = n.BURST.dissolveStart, J = n.BURST.baseDrag ?? 2.2, Y = n.BURST.dragJitter ?? .5, Ie = n.BURST.speedJitter ?? .15, Le = n.BURST.lifeJitter ?? .2, Re = n.SYSTEM.colors, ze = n.SYSTEM.burstFadeExponent;
n.SYSTEM.crackleCloudSpeed;
var Be = n.SYSTEM.baseBurstPointSize, Ve = n.SYSTEM.maxBurstPointSize ?? 20;
n.SYSTEM.defaultTrailColor;
var He = n.SYSTEM.crackleSparkColor;
function Ue(e, t = n.BURST) {
	let r = t?.baseLife || Pe, i = t?.trailLifeScaling || {}, a = i.baseScale ?? .5, o = i.minRatio ?? .05, s = i.kneeRatio ?? 1.5, c = i.maxEffectiveRatio ?? 2.8, l = (e || r) / r, u = l;
	if (l > s) {
		let e = Math.max(.01, c - s), t = l - s;
		u = s + e * (t / (t + e));
	}
	return Math.max(o, u * a);
}
var We = new e.Vector3(), Ge = new e.Vector3(), Ke = new e.Vector3(), qe = new e.Vector3(), X = [
	new e.Vector3(),
	new e.Vector3(),
	new e.Vector3(),
	new e.Vector3()
], Je = new e.Vector3(0, 0, 1), Ye = new e.Vector3(0, 1, 0), Xe = new e.Vector3(0, 1, 0), Ze = new e.Quaternion(), Qe = {
	strobeFreqMultiplier: 1,
	isSpiralIgnited: !0,
	spiralFlashBonus: 1,
	isRingIgnited: !0,
	ringFlashBonus: 1,
	hasGhostFlare: !1,
	profile: null
}, $e = {
	r: 0,
	g: 0,
	b: 0
}, et = new e.Vector3(), tt = new e.Vector3(), nt = new e.Vector3(), rt = new e.Color(), it = new e.Color(14542318), at = new e.Vector3(), ot = new e.Vector3(), st = new e.Color(), ct = new e.Color(15922680), lt = new e.Color(), ut = new e.Color(n.BURST?.defaultTrailColor ?? 16764764), dt = new e.Vector3(), ft = new e.Color(16777215), pt = class {
	constructor(t, n, r = null, i = null) {
		this.scene = t, this.trailSystem = n, this.smokeSystem = r, this.activeFireworks = [], this.shellPresetFactory = i || new ae(), this.launchZone = u, this.launchPosition = this.launchZone.center.clone(), this.autoLaunchEnabled = !1, this.autoLaunchTimer = 0, this.autoLaunchInterval = 3, this.shellSequence = 0, this.lastSecondBurstAudioTime = 0, this.diagnostics = {
			launched: 0,
			bursted: 0,
			shapeFallbacks: 0,
			effectFallbacks: 0,
			warnings: 0,
			lastWarning: "none"
		}, this.heightScalingConfig = {
			enabled: !0,
			minBurstY: this.launchZone.minBurstY,
			maxBurstY: this.launchZone.maxBurstY,
			sizeMin: 1.05,
			sizeMax: 1.95,
			brightnessMin: .9,
			brightnessMax: 1.45,
			sizeCurve: .9,
			brightnessCurve: 1.15
		}, this.instancedShellRenderer = new Oe(t), this.allocatedMaxBurstParticles = 1e5, this.maxBurstParticles = 6e3, this.graphicsQualityMultiplier = 1, this.burstParticles = [], this.burstPositionsArray = new Float32Array(this.allocatedMaxBurstParticles * 3), this.burstColorsArray = new Float32Array(this.allocatedMaxBurstParticles * 3), this.burstSizesArray = new Float32Array(this.allocatedMaxBurstParticles), this.burstOpacitiesArray = new Float32Array(this.allocatedMaxBurstParticles), this.globalBurstGeometry = new e.BufferGeometry(), this.globalBurstGeometry.setAttribute("position", new e.BufferAttribute(this.burstPositionsArray, 3)), this.globalBurstGeometry.setAttribute("color", new e.BufferAttribute(this.burstColorsArray, 3)), this.globalBurstGeometry.setAttribute("aSize", new e.BufferAttribute(this.burstSizesArray, 1)), this.globalBurstGeometry.setAttribute("aOpacity", new e.BufferAttribute(this.burstOpacitiesArray, 1));
		let a = ue({
			edgeSoftness: d.post?.particleEdgeSoftness ?? .75,
			usePerParticleAttributes: !0
		});
		this.burstUniforms = a.uniforms, this.globalBurstMaterial = a.material, this.globalBurstPoints = new e.Points(this.globalBurstGeometry, this.globalBurstMaterial), this.globalBurstPoints.frustumCulled = !1, this.globalBurstPoints.layers.enable(1), this.scene.add(this.globalBurstPoints), this.burstLinePositionsArray = new Float32Array(this.allocatedMaxBurstParticles * 2 * 3), this.burstLineColorsArray = new Float32Array(this.allocatedMaxBurstParticles * 2 * 3), this.burstLinesGeometry = new e.BufferGeometry(), this.burstLinesPositionsAttr = new e.BufferAttribute(this.burstLinePositionsArray, 3), this.burstLinesColorsAttr = new e.BufferAttribute(this.burstLineColorsArray, 3), this.burstLinesGeometry.setAttribute("position", this.burstLinesPositionsAttr), this.burstLinesGeometry.setAttribute("color", this.burstLinesColorsAttr), this.burstLinesGeometry.setDrawRange(0, 0), this.burstLinesMaterial = new e.LineBasicMaterial({
			vertexColors: !0,
			transparent: !0,
			depthTest: !0,
			depthWrite: !1,
			blending: e.AdditiveBlending
		}), this.burstLines = new e.LineSegments(this.burstLinesGeometry, this.burstLinesMaterial), this.burstLines.frustumCulled = !1, this.burstLines.layers.enable(1), this.scene.add(this.burstLines), this.scheduledBursts = [], this.burstPositionsAttr = this.globalBurstGeometry.getAttribute("position"), this.burstColorsAttr = this.globalBurstGeometry.getAttribute("color"), this.burstSizesAttr = this.globalBurstGeometry.getAttribute("aSize"), this.burstOpacitiesAttr = this.globalBurstGeometry.getAttribute("aOpacity"), this.activeShellIdsSet = /* @__PURE__ */ new Set(), this.eventSubscriptions = [], this.setGraphicsQuality(typeof localStorage < "u" && localStorage?.getItem && localStorage.getItem("graphics_quality") || "medium"), this.eventSubscriptions.push(p.on("graphics:quality", (e) => {
			this.setGraphicsQuality(e);
		}), p.on("firework:clear", () => {
			this.clear();
		}));
	}
	setParticleEdgeSoftness(e) {
		this.burstUniforms && this.burstUniforms.uEdgeSoftness && (this.burstUniforms.uEdgeSoftness.value = e), this.trailSystem && typeof this.trailSystem.setParticleEdgeSoftness == "function" && this.trailSystem.setParticleEdgeSoftness(e);
	}
	getParticleEdgeSoftness() {
		return this.burstUniforms?.uEdgeSoftness?.value ?? d.post?.particleEdgeSoftness ?? .75;
	}
	setGraphicsQuality(e) {
		let t = e === "low" || e === "medium" || e === "high" ? e : "medium";
		this.graphicsQuality = t;
		let r = n.SYSTEM.maxBurstParticles;
		t === "low" ? (this.graphicsQualityMultiplier = .65, this.maxBurstParticles = Math.min(this.allocatedMaxBurstParticles, Math.round(r * .5))) : t === "high" ? (this.graphicsQualityMultiplier = 1, this.maxBurstParticles = Math.min(this.allocatedMaxBurstParticles, Math.round(r * 2))) : (this.graphicsQualityMultiplier = 1, this.maxBurstParticles = Math.min(this.allocatedMaxBurstParticles, r));
	}
	emitFireworkEvent(e, t) {
		p.emit(e, t);
	}
	emitDiagnostics() {
		this.emitFireworkEvent("firework:diagnostics", { ...this.diagnostics });
	}
	registerWarning(e) {
		this.diagnostics.warnings += 1, this.diagnostics.lastWarning = e, console.warn(e), this.emitDiagnostics();
	}
	launchRandom(t = null, r = {}) {
		let { ratioX: i, ratioY: a, ratioZ: o, launchRatioX: s, targetRatioX: c, targetRatioY: l, isTargetedTrajectory: u, sectorId: d = "center", color: f, angleOffset: p = 0, effectOverrides: m } = r, h = t;
		typeof t == "string" && (h = this.shellPresetFactory.createPresetByKey(t)), m && typeof m == "object" && (m.textWord && (m.textPoints = null, m._glyphCacheKey = null), h = {
			...h,
			...m
		}, (m.textWord || m.textScale || m.letterSpacing) && (h.textPoints = null, h._glyphCacheKey = null));
		let g = this.shellPresetFactory.validatePreset(h ?? this.shellPresetFactory.randomPreset()), _ = ++this.shellSequence, v = !!(u || s !== void 0 || c !== void 0), y = s === void 0 ? i ?? Math.random() : s, b = o === void 0 ? v ? .5 : Math.random() : o, x = this.resolveLaunchPosition(y, b, d), S, C, w = null;
		if (v) {
			let t = c === void 0 ? i === void 0 ? y : i : c, r = l === void 0 ? a : l;
			w = this.resolveBurstPosition(t, r, b, d), S = w.y;
			let o = Math.abs(n.GRAVITY), s = Math.max(0, S - x.y);
			if (s < .05) C = new e.Vector3(0, 0, 0);
			else {
				let t = Math.sqrt(2 * s / o), n = Math.sqrt(2 * o * s), r = (w.x - x.x) / t, i = (w.z - x.z) / t;
				C = new e.Vector3(r, n, i);
			}
		} else S = this.resolveBurstHeight(g, a), C = this.resolveLaunchVelocity(S, p);
		let T = e.MathUtils.clamp((S - this.launchZone.minBurstY) / Math.max(this.launchZone.maxBurstY - this.launchZone.minBurstY, 1), 0, 1), E = e.MathUtils.lerp(.6, 1, T);
		g.shellSize = (g.shellSize ?? 1) * E;
		let D = !!f || !!m?.color || !!g.hasCustomColor || !!g.customColor;
		g.hasCustomColor = D;
		let O = m?.smokeColor ?? g.smokeColor, k = !!((m?.customSmokeColor ?? g.customSmokeColor) && O);
		g.customSmokeColor = k, k ? g.smokeColor = O : delete g.smokeColor;
		let A = k ? new e.Color(O).getHex() : void 0, j = f || (g.color ? g.color : Re[Math.floor(Math.random() * Re.length)]), M = new e.Color(j), N = Array.isArray(g.effects) && g.effects.includes("no-burst") || !!g["no-burst"], P = !!g.instantBurst || N, F = C && C.lengthSq() > .001 ? C.clone().normalize() : new e.Vector3(0, 1, 0);
		if (P) {
			this.emitFireworkEvent("firework:launch", {
				shellId: _,
				shellType: g.shellType ?? g.shapeType,
				shapeType: g.shapeType,
				effectType: g.effectType ?? "standard",
				colorHex: M.getHex(),
				hasCustomColor: D,
				hasCustomSmokeColor: k,
				smokeColorHex: A,
				sound: g.sound || null,
				position: {
					x: x.x,
					y: x.y,
					z: x.z
				},
				velocity: {
					x: C.x,
					y: C.y,
					z: C.z
				},
				direction: {
					x: F.x,
					y: F.y,
					z: F.z
				},
				intensity: .2 + (g.shellSize ?? 1) / 6 * .45
			});
			let t = w ? w.clone() : new e.Vector3(x.x, S, x.z), n = this.isBouquetShell(g), r = !!(g.multiNested || g.preset === "multi_nested" || g.preset === "multiNested" || Array.isArray(g.stages) && g.stages.length > 0);
			if (n) {
				let n = C && C.lengthSq() > .001 ? C.clone().normalize() : new e.Vector3(0, 1, 0);
				this.triggerBouquetBurst(t, M, g, _, n, C);
			} else r ? this.triggerMultiNestedBurst(t, M, g, _) : this.createBurst(t, M, g.shapeType ?? g.shape ?? "willow", g, _);
			this.diagnostics.bursted += 1;
			for (let e of g.__contract?.warnings ?? []) this.registerWarning(`[Shell ${_}] ${e}`);
			this.emitDiagnostics();
			let i = .35 + ((g.shellSize ?? 1) - 1) / 5 * .65, a = Array.isArray(g.effects) && g.effects.includes("strobe") || g.effectType === "strobe" || !!g.strobe, o = !!g.isDyingEmber, s = g?.starLifeMultiplier !== void 0 && !isNaN(Number(g.starLifeMultiplier)) ? Math.max(.01, Number(g.starLifeMultiplier)) : 1, c = !N && (Array.isArray(g.effects) && g.effects.some((e) => (typeof e == "object" && e ? e.type || e.key : e) === "burst-smoke") || !!g["burst-smoke"] || !!g.burstSmoke);
			this.emitFireworkEvent("firework:burst", {
				shellId: _,
				shellType: g.shellType ?? g.shapeType,
				shapeType: g.shapeType,
				effectType: g.effectType,
				effects: g.effects,
				hasBurstSmoke: c,
				burstSmoke: c,
				sound: g.sound || null,
				noBurstSound: N || !!g.noBurstSound,
				colorHex: M.getHex(),
				hasCustomSmokeColor: k,
				smokeColorHex: A,
				position: {
					x: t.x,
					y: t.y,
					z: t.z
				},
				intensity: i,
				duration: 1.25 + i * 1.1,
				particleLife: Pe * (o ? 2 : 1) * s,
				isStrobe: a
			});
			return;
		}
		let I = this.createShell(x, C, S, M, g, _);
		this.activeFireworks.push(I), this.diagnostics.launched += 1;
		for (let e of g.__contract?.warnings ?? []) this.registerWarning(`[Shell ${_}] ${e}`);
		this.emitDiagnostics(), this.emitFireworkEvent("firework:launch", {
			shellId: _,
			shellType: I.shellType,
			shapeType: I.shapeType,
			effectType: g.effectType ?? "standard",
			colorHex: M.getHex(),
			hasCustomColor: D,
			hasCustomSmokeColor: k,
			smokeColorHex: A,
			sound: g.sound || null,
			position: {
				x: x.x,
				y: x.y,
				z: x.z
			},
			velocity: {
				x: C.x,
				y: C.y,
				z: C.z
			},
			direction: {
				x: F.x,
				y: F.y,
				z: F.z
			},
			intensity: .2 + (g.shellSize ?? 1) / 6 * .45
		});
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
	resolveLaunchPosition(t, n, r = "center") {
		let i = t ?? Math.random(), a = n ?? Math.random(), o;
		r && this.launchZone.sectors && (o = this.launchZone.sectors.find((e) => e.id === r)), !o && this.launchZone.sectors && (o = this.launchZone.sectors.find((e) => e.id === "center") || this.launchZone.sectors[0]);
		let s = o ? o.minAngle : Math.PI / 4, c = o ? o.maxAngle : 3 * Math.PI / 4, l = c - i * (c - s);
		this._lastLaunchAngle = l;
		let u = (this.launchZone.arcRadius || 360) + (a - .5) * this.launchZone.launchRadiusZ * 2, d = u * Math.cos(l), f = -u * Math.sin(l);
		return this.launchZone.center.clone().add(new e.Vector3(d, 0, f));
	}
	resolveBurstPosition(t, n, r, i = "center") {
		let a = t ?? .5, o = r ?? .5, s;
		i && this.launchZone.sectors && (s = this.launchZone.sectors.find((e) => e.id === i)), !s && this.launchZone.sectors && (s = this.launchZone.sectors.find((e) => e.id === "center") || this.launchZone.sectors[0]);
		let c = s ? s.minAngle : Math.PI / 4, l = s ? s.maxAngle : 3 * Math.PI / 4, u = l - a * (l - c), d = (this.launchZone.arcRadius || 360) + (o - .5) * this.launchZone.launchRadiusZ * 2, f = d * Math.cos(u), p = -d * Math.sin(u), m = this.resolveBurstHeight(null, n);
		return this.launchZone.center.clone().add(new e.Vector3(f, 0, p)).setY(m);
	}
	resolveBurstHeight(t = null, n) {
		if (n !== void 0) return Math.max(this.launchZone.minBurstY, e.MathUtils.lerp(this.launchZone.minBurstY, this.launchZone.maxBurstY, n));
		let r = this.launchZone.randomMinBurstY ?? 75, i = (Math.max(1, Math.min(6, t?.shellSize ?? 1)) - 1) / 5, a = e.MathUtils.lerp(r, this.launchZone.maxBurstY, .42 + i * .32), o = e.MathUtils.lerp(16, 28, i);
		return e.MathUtils.clamp(a + (Math.random() - .5) * o, r, this.launchZone.maxBurstY);
	}
	resolveLaunchVelocity(t, r = 0) {
		let i = Math.abs(n.GRAVITY), a = this.launchZone.center.y, o = Math.max(t - a, 0);
		if (o < .05) return new e.Vector3(0, 0, 0);
		let s = Math.sqrt(2 * i * o) * 1.02, c = e.MathUtils.clamp((t - this.launchZone.minBurstY) / Math.max(this.launchZone.maxBurstY - this.launchZone.minBurstY, 1), 0, 1), l = e.MathUtils.lerp(5, 9, 1 - c), u = this._lastLaunchAngle || Math.PI / 2, d = Math.PI / 180 * 85, f = e.MathUtils.clamp(r, -d, d), p = s * Math.tan(f), m = 20 * Math.cos(u) + p * Math.sin(u) + (Math.random() - .5) * l, h = s, g = -20 * Math.sin(u) + p * Math.cos(u) + (Math.random() - .5) * l;
		return new e.Vector3(m, h, g);
	}
	pickFireworkShape() {
		let e = Math.random();
		return e < .48 ? "sphere" : e < .68 ? "ring" : e < .86 ? "heart" : e < .94 ? "willow" : e < .985 ? "star" : "lightning";
	}
	createShell(e, t, n, r, i = null, a = null) {
		let o = i?.shapeType ?? i?.shape ?? this.pickFireworkShape();
		return new le({
			shellId: a,
			position: e,
			velocity: t,
			burstHeight: n,
			color: r,
			shape: o,
			shellType: i?.shellType ?? i?.preset ?? o,
			shapeType: i?.shapeType ?? i?.shape ?? o,
			preset: i
		});
	}
	isBouquetShell(e) {
		if (!e) return !1;
		let t = (e.shellType || e.type || e.preset || "").toLowerCase();
		return t === "weepingwillowarch" || e.shapeType === "willow-arch" || t === "sparklingcometbranches" || t === "sparkling_comet_branches" || e.shapeType === "sparkling-branches" || e.dynamicsType === "sparkling-branch-comet" ? !0 : e.shapeType && e.shapeType !== "upward-spray" && e.dynamicsType && e.dynamicsType !== "bouquet-comet" ? !1 : e.dynamicsType === "bouquet-comet" || e.dynamics === "bouquet-comet" || e.shapeType === "upward-spray" || t === "bouquet" || t === "bouquetcomet" || t === "bouquetcometsphere" || t === "bouquetv2" || t === "bouquetv2multicolor";
	}
	triggerBouquetBurst(t, r, i, a, o = null, s = null) {
		let c = (i?.shellType || i?.type || i?.preset || "").toLowerCase(), l = new e.Vector3(0, 1, 0), u = new e.Vector3(0, 1, 0), d = !1;
		o && o.lengthSq() > .001 && (u.copy(o), u.x * u.x + u.z * u.z < .04 && u.y <= 0 ? u.set(0, 1, 0) : u.y < -.25 && (u.y = -.25, u.normalize()), d = !0);
		let f = new e.Quaternion();
		if (d && f.setFromUnitVectors(l, u), c === "weepingwillowarch" || i?.shapeType === "willow-arch") {
			let n = 6 + Math.floor(Math.random() * 4), o = Math.hypot(u.x, u.z), c = d && o > .15 ? Math.atan2(u.x, u.z) : Math.random() * Math.PI * 2;
			for (let o = 0; o < n; o++) {
				let l = r.clone(), u = o / Math.max(1, n - 1), d = 4 + u * 7.5 + (Math.random() - .5) * 1, f = 8 + u * 11 + (Math.random() - .5) * 1, p = (Math.random() - .5) * 1.2, m = Math.sin(c) * d + Math.cos(c) * p, h = Math.cos(c) * d - Math.sin(c) * p, g = f, _ = new e.Vector3(m, g, h);
				s && _.addScaledVector(s, .12);
				let v = t.y + 1e3, y = this.shellPresetFactory.basePreset(.65);
				y.isBouquetComet = !0, y.thickTrail = !0, y.noBurst = !0, y.gravityScale = .52, y.starLife = 4e3 + Math.random() * 800, y.trailLifeMultiplier = 1.05, y.trailChance = 1, y.color = r.getHex();
				let b = Array.isArray(i?.effects) ? i.effects : [], x = !!i?.strobe || b.includes("strobe") || b.includes("white-strobe") || b.includes("glitter-strobe") || i?.effectType === "glitter-strobe" || i?.effectType === "falling-comets-glitter";
				y.strobe = x, x && (y.effects = ["strobe"], y.effectType = "falling-comets-glitter");
				let S = this.createShell(t.clone(), _, v, l, y, a + "-arch-" + o);
				this.activeFireworks.push(S), this.diagnostics.launched += 1;
			}
		} else if (c === "sparklingcometbranches" || c === "sparkling_comet_branches" || i?.shapeType === "sparkling-branches") {
			let n = i?.branchCount ?? 5 + Math.floor(Math.random() * 2), o = i?.cometsPerBranch ?? 4 + Math.floor(Math.random() * 2), c = Math.random() * Math.PI * 2;
			for (let i = 0; i < n; i++) {
				let l = c + i / n * Math.PI * 2 + (Math.random() - .5) * .22, u = i % 3, d = (u === 0 ? .62 : u === 1 ? .28 : -.08) + (Math.random() - .5) * .12, f = new e.Vector3(Math.cos(l) * Math.cos(d), Math.sin(d), Math.sin(l) * Math.cos(d)).normalize(), p = Math.abs(f.y) > .9 ? new e.Vector3(1, 0, 0) : new e.Vector3(0, 1, 0), m = new e.Vector3().crossVectors(f, p).normalize(), h = new e.Vector3().crossVectors(m, f).normalize();
				for (let e = 0; e < o; e++) {
					let n = r.clone().offsetHSL((Math.random() - .5) * .04, (Math.random() - .5) * .08, (Math.random() - .5) * .12), o = .04 + Math.random() * .12, c = Math.random() * Math.PI * 2, l = 78 + Math.random() * 34, u = f.clone().addScaledVector(m, Math.cos(c) * Math.sin(o)).addScaledVector(h, Math.sin(c) * Math.sin(o)).normalize().multiplyScalar(l);
					s && u.addScaledVector(s, .18);
					let d = t.y + 950, p = this.shellPresetFactory.basePreset(.55);
					p.shellType = "sparklingCometBranchChild", p.isBouquetComet = !0, p.sparkleAtEnd = !0, p.thinTrail = !0, p.launchTrail = !0, p.noBurst = !0, p.strobe = !1, p.gravityScale = .52, p.starLife = 1800 + Math.random() * 500, p.trailLifeMultiplier = .85, p.trailChance = 1, p.color = n.getHex();
					let g = this.createShell(t.clone(), u, d, n, p, a + "-branch-" + i + "-comet-" + e);
					this.activeFireworks.push(g), this.diagnostics.launched += 1;
				}
			}
		} else if (c === "bouquet" || c === "bouquetcomet" || c === "bouquetcometsphere") {
			let i;
			if (c === "bouquetcometsphere") {
				let e = n.BOUQUET.cometSphere;
				i = e.clusterCountMin + Math.floor(Math.random() * (e.clusterCountMax - e.clusterCountMin + 1));
			} else {
				let e = n.BOUQUET.default;
				i = e.clusterCountMin + Math.floor(Math.random() * (e.clusterCountMax - e.clusterCountMin + 1));
			}
			for (let o = 0; o < i; o++) {
				let l = c === "bouquetcomet" || c === "bouquetcometsphere" ? r.getHex() : Re[Math.floor(Math.random() * Re.length)], u = new e.Color(l), p, m, h;
				if (c === "bouquetcometsphere") {
					let e = (o + .5) / i, t = Math.acos(1 - 2 * e), n = Math.PI * (1 + Math.sqrt(5)) * o, r = 55 + Math.random() * 5;
					p = Math.cos(n) * Math.sin(t) * r, m = Math.cos(t) * r, h = Math.sin(n) * Math.sin(t) * r;
				} else if (d) {
					let t = 35 + Math.random() * 45, n = .05 + Math.random() * .65, r = Math.random() * Math.PI * 2, i = new e.Vector3(Math.sin(n) * Math.cos(r), Math.cos(n), Math.sin(n) * Math.sin(r));
					i.applyQuaternion(f), p = i.x * t, m = i.y * t, h = i.z * t;
				} else {
					let e = 25 + Math.random() * 50, t = Math.random() * Math.PI / 2.2, n = Math.random() * Math.PI * 2;
					p = Math.sin(t) * Math.cos(n) * e, h = Math.sin(t) * Math.sin(n) * e, m = (Math.cos(t) * e + 30) * (.75 + Math.random() * .5);
				}
				let g = new e.Vector3(p, m, h);
				if (s) {
					let e = c === "bouquetcometsphere" ? .25 : .35;
					g.addScaledVector(s, e);
				}
				let _ = t.y + 1e3, v;
				if (c === "bouquetcomet" || c === "bouquetcometsphere") {
					v = this.shellPresetFactory.basePreset(.5), v.noBurst = !0, v.shellType = "floral-child", v.isBouquetComet = !0, v.thickTrail = !0;
					let e = c === "bouquetcometsphere" ? n.BOUQUET.cometSphere.starLife : n.BOUQUET.default.starLife;
					v.starLife = e * (.8 + Math.random() * .4), v.trailChance = 1;
				} else v = this.shellPresetFactory.glitterStrobeShell(.45), v.color = l, v.shellType = "floral-child", v.particleCountMultiplier = .5, v.starLife && (v.starLife *= .75 + Math.random() * .5), v.trailChance = n.BOUQUET.default.trailChance;
				let y = this.createShell(t.clone(), g, _, u, v, a + "-c" + o);
				this.activeFireworks.push(y), this.diagnostics.launched += 1;
			}
		} else if (c === "bouquetv2" || c === "bouquetv2multicolor") {
			let o = n.BOUQUET.v2, c = o.clusterCountMin + Math.floor(Math.random() * (o.clusterCountMax - o.clusterCountMin + 1)), l = i?.colorMode ?? "parent";
			for (let n = 0; n < c; n++) {
				let i = l === "random" ? Re[Math.floor(Math.random() * Re.length)] : r.getHex(), c = new e.Color(i), u, p, m;
				if (d) {
					let t = 40 + Math.random() * 35, n = .05 + Math.random() * .72, r = Math.random() * Math.PI * 2, i = new e.Vector3(Math.sin(n) * Math.cos(r), Math.cos(n), Math.sin(n) * Math.sin(r));
					i.applyQuaternion(f), u = i.x * t, p = i.y * t, m = i.z * t;
				} else {
					let e = 40 + Math.random() * 35, t = Math.random() * Math.PI / 2.2, n = Math.random() * Math.PI * 2;
					u = Math.sin(t) * Math.cos(n) * e, m = Math.sin(t) * Math.sin(n) * e, p = Math.cos(t) * e + 38;
				}
				let h = new e.Vector3(u, p, m);
				s && h.addScaledVector(s, .3);
				let g = t.y + 1e3, _ = this.shellPresetFactory.glitterStrobeShell(.5);
				_.color = i, _.shellType = "floral-child", _.particleCountMultiplier = o.particleCountMultiplier, _.launchTrail = !0, _.trailChance = o.trailChance;
				let v = this.createShell(t.clone(), h, g, c, _, a + "-c2-" + n);
				this.activeFireworks.push(v), this.diagnostics.launched += 1;
			}
		}
	}
	triggerTadpoleBurstShell(t, r, i, a, o = null, s = null) {
		let c = n.COMET_TADPOLE?.burstShell || {}, l = c.clusterCountMin || 18, u = c.clusterCountMax || 26, d = i?.clusterCount ?? l + Math.floor(Math.random() * (u - l + 1)), f = c.burstSpeedMin || 45, m = c.burstSpeedMax || 68, h = c.childStarLife || 2.2, g = c.gravityScale || .45;
		for (let n = 0; n < d; n++) {
			let a = (n + .5) / d, o = Math.acos(1 - 2 * a), c = Math.PI * (1 + Math.sqrt(5)) * n, l = new e.Vector3(Math.cos(c) * Math.sin(o), Math.cos(o), Math.sin(c) * Math.sin(o)).normalize();
			l.y < -.32 && (l.y = -.32, l.normalize());
			let u = f + Math.random() * (m - f), _ = l.multiplyScalar(u);
			s && _.addScaledVector(s, .15);
			let v = (i?.tadpoleColor ? new e.Color(i.tadpoleColor) : r).clone().offsetHSL((Math.random() - .5) * .06, .05, .08), y = {
				shellType: "comet_tadpole_burst",
				dynamicsType: "tadpole-spiral",
				isTadpole: !0,
				tadpoleColor: i?.tadpoleColor || null,
				tadpoleFlurryColor: i?.tadpoleFlurryColor || i?.tadpoleColor || null,
				maxDecayTime: h * (.85 + Math.random() * .3),
				gravityScale: g,
				thickTrail: !1,
				thinTrail: !0,
				launchTrail: !0,
				burstSmoke: !1,
				noSmoke: !0,
				launchSmoke: !1
			};
			p.emit("comet:spawn", {
				position: t.clone(),
				velocity: _,
				color: v,
				preset: y
			});
		}
		if (this.trailSystem && typeof this.trailSystem.spawnEffectSpark == "function") for (let n = 0; n < 36; n++) {
			let n = t.clone().add(new e.Vector3((Math.random() - .5) * 4.5, (Math.random() - .5) * 4.5, (Math.random() - .5) * 4.5));
			this.trailSystem.spawnEffectSpark(n, r, !0, null, Math.random() * 1e3, .6 + Math.random() * .35, !1);
		}
	}
	spawnBurstParticleArrowSparks(t, r = 1) {
		if (!this.trailSystem || typeof this.trailSystem.spawnTrailParticle != "function") return;
		let i = t.velocity;
		if (i.length() < .8) return;
		let a = i.clone().normalize(), o = Math.abs(a.y) > .88 ? new e.Vector3(1, 0, 0) : new e.Vector3(0, 1, 0), s = new e.Vector3().crossVectors(a, o).normalize(), c = new e.Vector3().crossVectors(s, a).normalize(), l = n.COMET_TADPOLE || {}, u = t?.tadpoleSizeScale ?? 1, d = t?.tadpoleDensityScale ?? 1, f = t?.tadpoleDeflectionScale ?? 1, p = l.standoffDistance ?? .25, m = t.position.clone().addScaledVector(a, -p), h = (l.sparkBrightnessMultiplier ?? 4.2) * r * (.85 + .3 * Math.random()), g = Math.max(1, Math.round((1 + +(Math.random() < .45)) * d)), _ = !!(t.isStrobe || Array.isArray(t.effects) && t.effects.includes("strobe")), v = (l.arrowSpeedMin ?? 14) * u, y = (l.arrowSpeedMax ?? 24) * u, b = l.needleDragScale ?? .65, x = (l.collarRadiusMin ?? .55) * u * .85, S = (l.collarRadiusMax ?? 2.6) * u * .85, C = (l.collarBackMin ?? .45) * u, w = (l.collarBackMax ?? 2.2) * u, T = l.arrowConeMinRad ?? .14, E = l.arrowConeMaxRad ?? .38, D = t.tadpoleColor ? new e.Color(t.tadpoleColor) : t.baseColor, O = (l.centerCoreBrightness ?? 7.5) * r * Math.min(1.4, Math.max(.7, u)), k = D.clone().lerp(new e.Color(16777215), .35).multiplyScalar(O * .72), A = a.clone().multiplyScalar(2.2);
		this.trailSystem.spawnTrailParticle(m, k, .9, !1, .14 + Math.random() * .08, .85, _, A, .2, 1, !1, null, !0);
		let j = Math.random() * Math.PI * 2;
		for (let n = 0; n < g; n++) {
			let r = j + (n + Math.random() * .75) / g * Math.PI * 2, o = Math.random(), d = x + o * (S - x), f = C + o * (w - C), p = t.position.clone().addScaledVector(a, -f).addScaledVector(s, Math.cos(r) * d).addScaledVector(c, Math.sin(r) * d), m = (T + o * (E - T)) * Math.min(1.15, Math.max(.85, u)), O = Math.cos(r) * Math.sin(m), k = Math.sin(r) * Math.sin(m), A = -Math.cos(m), M = new e.Vector3().addScaledVector(s, O).addScaledVector(c, k).addScaledVector(a, A).normalize(), N = (v + Math.random() * (y - v)) * .8, P = M.multiplyScalar(N);
			P.addScaledVector(i, .15);
			let F = D.clone().offsetHSL((Math.random() - .5) * .04, .08, .26 + Math.random() * .14).multiplyScalar(h), I = (l.arrowStarLife ?? .28) * Math.sqrt(u) * (.8 + Math.random() * .35);
			this.trailSystem.spawnTrailParticle(p, F, .95, !1, I, .85, _, P, .2, b, !1, null, !0);
		}
		if (t.crackle && Math.random() < .1 && typeof this.trailSystem.spawnMicroCrackle == "function" && this.trailSystem.spawnMicroCrackle(m, t.baseColor), i && f > .05) {
			let t = l.variance?.kickImpulseBase ?? 2.8, n = Math.random() * Math.PI * 2, r = t * f * (.7 + Math.random() * .6), a = new e.Vector3().addScaledVector(s, Math.cos(n) * r).addScaledVector(c, Math.sin(n) * r);
			i.add(a);
		}
	}
	spawnBurstParticleFlurry(t, r = 1) {
		if (!this.trailSystem || typeof this.trailSystem.spawnTrailParticle != "function") return;
		let i = t.velocity, a = i && i.lengthSq() > .01 ? i.clone().normalize() : new e.Vector3(0, 1, 0), o = Math.abs(a.y) > .88 ? new e.Vector3(1, 0, 0) : new e.Vector3(0, 1, 0), s = new e.Vector3().crossVectors(a, o).normalize(), c = new e.Vector3().crossVectors(s, a).normalize(), l = n.COMET_TADPOLE || {}, u = t?.tadpoleSizeScale ?? 1, d = t?.tadpoleDensityScale ?? 1, f = t?.tadpoleDeflectionScale ?? 1, p = l.standoffDistance ?? .25, m = t.position.clone().addScaledVector(a, -p), h = (l.sparkBrightnessMultiplier ?? 4.2) * r, g = 5 + Math.floor(Math.random() * 4), _ = Math.max(3, Math.round(g * d)), v = !!(t.isStrobe || Array.isArray(t.effects) && t.effects.includes("strobe")), y = (l.arrowSpeedMin ?? 28) * u, b = (l.arrowSpeedMax ?? 48) * u, x = l.needleDragScale ?? .38, S = t.tadpoleFlurryColor ? new e.Color(t.tadpoleFlurryColor) : t.tadpoleColor ? new e.Color(t.tadpoleColor) : t.baseColor, C = (l.centerCoreBrightness ?? 7.5) * 1.15 * r * u, w = S.clone().lerp(new e.Color(16777215), .3).multiplyScalar(C * .85);
		this.trailSystem.spawnTrailParticle(m, w, 1, !0, .18 + Math.random() * .1, 1, !1, null, 0, 1, !1, null, !0);
		for (let t = 0; t < _; t++) {
			let n = t / _ * Math.PI * 2 + (Math.random() - .5) * .35, r = (.95 + Math.random() * .5) * Math.min(1.15, Math.max(.85, u)), o = Math.cos(n) * Math.sin(r), d = Math.sin(n) * Math.sin(r), f = -Math.cos(r) * .4, p = new e.Vector3().addScaledVector(s, o).addScaledVector(c, d).addScaledVector(a, f).normalize(), g = (y + Math.random() * (b - y)) * .7, C = p.multiplyScalar(g);
			i && C.addScaledVector(i, .2);
			let w = S.clone().offsetHSL((Math.random() - .5) * .05, .08, .32 + Math.random() * .16).multiplyScalar(h), T = (l.flurryStarLife ?? .58) * Math.sqrt(u) * (.8 + Math.random() * .35);
			this.trailSystem.spawnTrailParticle(m, w, 1, !1, T, 1, v, C, .2, x, !1, null, !0);
		}
		if (t.crackle && Math.random() < .2 && typeof this.trailSystem.spawnMicroCrackle == "function" && this.trailSystem.spawnMicroCrackle(m, t.baseColor), i && f > .05) {
			let t = (l.variance?.kickImpulseBase ?? 2.8) * 1.35, n = Math.random() * Math.PI * 2, r = t * f * (.6 + Math.random() * .8), a = new e.Vector3().addScaledVector(s, Math.cos(n) * r).addScaledVector(c, Math.sin(n) * r);
			i.add(a);
		}
	}
	spawnErraticDartStreak(t, r = 1) {
		if (!this.trailSystem || typeof this.trailSystem.spawnTrailParticle != "function") return;
		let i = n.ERRATIC_DART || {}, a = r, o = i.streakBrightnessMultiplier ?? 1.35, s = i.trailOpacity ?? .48, c = !!(t.isStrobe || Array.isArray(t.effects) && t.effects.includes("strobe")), l = t.velocity ? t.velocity.clone().multiplyScalar(.015) : new e.Vector3(0, 0, 0), u = new e.Color(16777215), d = t.baseColor.clone().lerp(u, .18).multiplyScalar(a * o), f = (i.trailParticleLife ?? .9) * (.85 + Math.random() * .3);
		this.trailSystem.spawnTrailParticle(t.position, d, 1, !1, f, s, c, l, .03, .98, !1, null, !0), t.crackle && Math.random() < .15 && typeof this.trailSystem.spawnMicroCrackle == "function" && this.trailSystem.spawnMicroCrackle(t.position, t.baseColor);
	}
	getDefaultNestedStages(e = null) {
		return [
			{
				shapeType: "sphere",
				dynamicsType: "standard",
				color: e && e.getHexString ? "#" + e.getHexString() : "#ff4400",
				delay: 0,
				scale: 1,
				effects: ["strobe"]
			},
			{
				shapeType: "ring",
				dynamicsType: "flow",
				color: "#00e5ff",
				delay: .45,
				scale: .82,
				effects: []
			},
			{
				shapeType: "sphere",
				dynamicsType: "crossette",
				color: "#ffd700",
				delay: .9,
				scale: .65,
				effects: ["crossette"]
			},
			{
				shapeType: "sphere",
				dynamicsType: "willow",
				color: "#ffffff",
				delay: 1.35,
				scale: .5,
				effects: ["glitter-strobe"]
			}
		];
	}
	triggerMultiNestedBurst(t, n, r, i) {
		let o = (Array.isArray(r?.stages) && r.stages.length > 0 ? r.stages : this.getDefaultNestedStages(n)).slice(0, 8), s = r?.nestingMode === "satellite", c = a("shellSize", r?.shellSize ?? 1);
		for (let a = 0; a < o.length; a++) {
			let l = o[a], u = Math.max(0, l.delay ?? a * .45), d = Math.max(.01, Math.min(20, l.scale ?? 1 - a * .14)), f = l.color ? typeof l.color == "string" ? new e.Color(l.color) : l.color.clone() : n.clone(), p = t.clone();
			if (s && a > 0) {
				let e = (a - 1) / (o.length - 1) * Math.PI * 2 + Math.random() * .2, t = (16 + Math.random() * 8) * c, n = (Math.random() - .5) * 10 * c;
				p.x += Math.cos(e) * t, p.y += n, p.z += Math.sin(e) * t;
			}
			let m = 12 * c;
			l.offsetX !== void 0 && Number.isFinite(Number(l.offsetX)) && (p.x += Number(l.offsetX) * m), l.offsetY !== void 0 && Number.isFinite(Number(l.offsetY)) && (p.y += Number(l.offsetY) * m), l.offsetZ !== void 0 && Number.isFinite(Number(l.offsetZ)) && (p.z += Number(l.offsetZ) * m);
			let h = Array.isArray(l.effects) ? l.effects : [], g = h.map((e) => typeof e == "object" && e ? e.type || e.key : e), _ = l.particleCountMultiplier !== void 0 && !isNaN(Number(l.particleCountMultiplier)) ? Math.max(0, Number(l.particleCountMultiplier)) : 1, v = l.starLifeMultiplier !== void 0 && !isNaN(Number(l.starLifeMultiplier)) ? Math.max(.01, Number(l.starLifeMultiplier)) : r?.starLifeMultiplier === void 0 ? 1 : Number(r.starLifeMultiplier), y = l.sound || (l.burstSound ? {
				...r?.sound || {},
				burst: l.burstSound
			} : r?.sound), b = {
				...r,
				multiNested: !1,
				stages: null,
				shapeType: l.shapeType || "sphere",
				dynamicsType: l.dynamicsType || "standard",
				effects: h,
				shellSize: c * d,
				particleCountMultiplier: _,
				starLifeMultiplier: v,
				sound: y,
				strobe: g.includes("strobe") || !!l.strobe,
				crackle: g.includes("crackle") || !!l.crackle,
				noTrail: g.includes("no-trail") || !!l.noTrail,
				noHead: g.includes("no-head") || !!(l.noHead || l["no-head"]),
				"no-head": void 0,
				crossette: g.includes("crossette") || !!l.crossette,
				flow: g.includes("flow") || !!l.flow,
				ghost: g.includes("ghost") || !!l.ghost,
				ghostFlare: g.includes("ghost-flare") || !!(l.ghostFlare || l["ghost-flare"]),
				"ghost-flare": void 0,
				breathingPulse: void 0,
				"breathing-pulse": void 0,
				breathing_pulse: void 0,
				diamondScintillation: void 0,
				"diamond-scintillation": void 0,
				diamond_scintillation: void 0,
				syncStrobe: void 0,
				"sync-strobe": void 0,
				sync_strobe: void 0,
				darkPhase: void 0,
				"dark-phase": void 0,
				dark_phase: void 0,
				...l.pistil === void 0 ? {} : { pistil: !!l.pistil },
				...l.instantBurst === void 0 ? {} : { instantBurst: !!l.instantBurst },
				...l.ringCount === void 0 ? {} : { ringCount: Number(l.ringCount) },
				...l.textWord === void 0 ? {} : { textWord: l.textWord },
				...l.textScale === void 0 ? {} : { textScale: Number(l.textScale) },
				...l.scaleX === void 0 ? {} : { scaleX: Number(l.scaleX) },
				...l.scaleY === void 0 ? {} : { scaleY: Number(l.scaleY) },
				...l.scaleZ === void 0 ? {} : { scaleZ: Number(l.scaleZ) },
				...l.rotX === void 0 ? {} : { rotX: Number(l.rotX) },
				...l.rotY === void 0 ? {} : { rotY: Number(l.rotY) },
				...l.rotZ === void 0 ? {} : { rotZ: Number(l.rotZ) },
				terminalFlare: void 0,
				"terminal-flare": void 0,
				terminalFlareColor: void 0,
				terminalFlareTriggerRatio: void 0,
				terminalFlareDuration: void 0,
				terminalFlareIntensity: void 0,
				terminalFlareSizeMultiplier: void 0,
				cascadeWave: void 0,
				"cascade-wave": void 0,
				cascade_wave: void 0,
				cascadeDuration: void 0,
				cascadeMode: void 0,
				cascadeRings: void 0,
				cascadeAngle: void 0,
				cascadeDirection: void 0,
				...re(l)
			};
			u <= .001 ? this.createBurst(p, f, b.shapeType, b, i + "-stage-" + a) : this.scheduledBursts.push({
				timeRemaining: u,
				position: p,
				color: f,
				shape: b.shapeType,
				preset: b,
				shellId: i + "-stage-" + a
			});
		}
	}
	triggerAscentSubBurst(t, n) {
		let r = t.mesh.position.clone(), i = Math.random() * Math.PI * 2, o = 1 + Math.random() * 1.2;
		r.x += Math.cos(i) * o, r.z += Math.sin(i) * o;
		let s = t.preset?.ascentSubShellType || "random", c = null;
		if (s !== "random" && this.shellPresetFactory.presetsRegistry.has(s)) {
			let e = this.shellPresetFactory.presetsRegistry.get(s);
			c = e ? e(.18) : this.shellPresetFactory.createPresetByKey(s);
		} else c = s === "crossette" ? this.shellPresetFactory.crossetteShell(.18) : s === "strobe" ? this.shellPresetFactory.strobeShell(.18) : s === "crackle" ? this.shellPresetFactory.crackleShell(.18) : s === "willow" ? this.shellPresetFactory.weepingWillowCometsShell(.18) : s === "ring" ? this.shellPresetFactory.ringShell(.18) : s === "star" ? this.shellPresetFactory.starShell(.18) : s === "flow" ? this.shellPresetFactory.fishShell(.18) : s === "sparking" ? this.shellPresetFactory.sparkingShell(.18) : this.shellPresetFactory.crysanthemumShell(.18);
		c ||= this.shellPresetFactory.crysanthemumShell(.18);
		let l = a("shellSize", t.preset?.shellSize ?? 1);
		c.shellSize = .175 * l, c.isAscentChild = !0, c.multiNested = !1, c.stages = null, c.ascentBursts = !1, c.spreadSize = (c.spreadSize || 300) * .45, c.starLife = Math.min(650, (c.starLife || 800) * .6);
		let u = this.shellPresetFactory.randomColor(), d = new e.Color(u);
		this.createBurst(r, d, c.shapeType || "sphere", c, t.shellId + "-ascent-" + n), this.emitFireworkEvent("firework:burst", {
			shellId: t.shellId + "-ascent-" + n,
			shellType: c.shellType || "ascent-sub-shell",
			shapeType: c.shapeType || "sphere",
			effectType: c.effectType || "standard",
			colorHex: d.getHex(),
			position: {
				x: r.x,
				y: r.y,
				z: r.z
			},
			intensity: .15,
			duration: .5
		});
	}
	resolveBurstParticleCount(e, t, r) {
		if (e === "text_word" || r?.textWord) {
			let e = r?.textWord || r?.word || "HELLO", t = r?.textScale ?? .38, n = r?.letterSpacing ?? 1.5, i = `${e}_${t}_${n}`, a = r?.textPoints;
			return a && Array.isArray(a) && a.length !== 0 && r?._glyphCacheKey === i || (a = y(e, {
				scale: t,
				letterSpacing: n
			}), r && (r.textPoints = a, r._glyphCacheKey = i)), a && a.length > 0 ? a.length : 60;
		}
		if (r?.isAscentChild) return Math.round((14 + Math.floor(Math.random() * 6)) * this.graphicsQualityMultiplier);
		if (r?.shellType === "ringComet") return 10 + Math.floor(Math.random() * 6);
		if (r?.isNestedChild) return Math.round((10 + Math.floor(Math.random() * 3)) * this.graphicsQualityMultiplier);
		let i = n.SHAPE_MULTIPLIERS, o = n.EFFECT_MULTIPLIERS, s = r?.particleCountMultiplier !== void 0 && !isNaN(Number(r.particleCountMultiplier)), c = s ? Math.max(0, Number(r.particleCountMultiplier)) : 1;
		if (c === 0) return 0;
		let l = r?.shapeRenderMode === "outline" || r?.shapeRenderMode === "jupiter" ? 1.12 : 1, u = new Set(this.burstParticles.map((e) => e.shellId)).size, d = 1;
		this.graphicsQuality !== "high" && (u > 12 ? d = .72 : u > 8 && (d = .86));
		let f = Array.isArray(r?.effects) ? r.effects : [], p = !!r?.crossette || f.includes("crossette") || t === "crossette", m = p && t !== "crossette" ? .6 : 1, h = !!(r?.secondBurst?.enabled || r?.secondBurstEnabled), g = h ? .78 : 1, _ = n.BURST?.throttling || {
			enabled: !0,
			threshold: .7,
			minFloor: .5,
			outlineMinFloor: .7
		}, v = 1;
		if (_.enabled) {
			let t = (Array.isArray(this.burstParticles) ? this.burstParticles.length : 0) / Math.max(1, Math.min(this.maxBurstParticles || 6e3, this.allocatedMaxBurstParticles || 1e5));
			if (t > _.threshold) {
				let n = r?.shapeRenderMode === "outline" || e === "star" || e === "heart" || e === "ring" || e === "ring_v2" || e === "smiley" ? _.outlineMinFloor ?? .7 : _.minFloor ?? .5, i = Math.min(1, Math.max(0, (t - _.threshold) / (1 - _.threshold)));
				v = 1 - (1 - n) * i;
			}
		}
		let b = i[e] ?? 1, x = o[t] ?? 1, S = a("shellSize", r?.shellSize ?? 1), C = e === "horsetail" || r?.shapeType === "horsetail" || r?.dynamicsType === "horsetail" || r?.shellType === "horsetail_waterfall" ? 16 : p || h ? Math.round(je * .6) : je, w = Math.round(C * this.graphicsQualityMultiplier), T = Math.round(Me * Math.max(1, c) * this.graphicsQualityMultiplier), E = Ae * b * x * m * g * c * l * d * S * v * this.graphicsQualityMultiplier, D = s && c < 1 ? Math.max(1, Math.round(w * c)) : Math.max(16, Math.round(w * Math.max(.65, v)));
		return Math.max(D, Math.min(T, Math.round(E)));
	}
	createBurst(t, r, i = "sphere", o = null, s = null) {
		let c = o?.shapeType || o?.shape || i || "sphere", l = w.resolveShape(c);
		l !== c && (this.diagnostics.shapeFallbacks += 1, this.registerWarning(`[Burst] Shape fallback from "${c}" to "${l}".`));
		let u = Array.isArray(o?.effects) ? o.effects : [], d = u.map((e) => typeof e == "object" && e ? e.type || e.key : e), f = !!o?.crackle || d.includes("crackle"), p = o?.dynamicsType || o?.dynamics || (o?.flow === void 0 ? o?.effectType : o.flow ? "flow" : "standard") || l, m = T.normalizeEffectType(p);
		m !== p && (this.diagnostics.effectFallbacks += 1, this.registerWarning(`[Burst] Effect fallback from "${p}" to "${m}".`));
		let h = this.resolveBurstParticleCount(l, m, o), g = this.createRandomBurstRotation(), _ = Math.random() * Math.PI * 2, v = new e.Quaternion().setFromAxisAngle(new e.Vector3(0, 1, 0), _), y = this.heightScalingConfig.enabled ? T.createHeightProfile(t.y, this.heightScalingConfig) : {
			normalized: 0,
			sizeMultiplier: 1,
			brightnessMultiplier: 1
		}, b = Math.min(Math.max((y.brightnessMultiplier - 1) / 1.2, 0), .75), x = Math.min(Math.max(y.brightnessMultiplier, 1), 1.3), S = r.clone().lerp(new e.Color(16777215), b), C = new e.Color(16777215), E = {
			...T.initialize(m, h, o),
			shapeType: l
		}, D = m === "ghost" || Array.isArray(o?.effects) && o.effects.includes("ghost") || !!o?.ghost || o?.shellType === "ghost", O = m === "crysanthemum-cc" || Array.isArray(o?.effects) && o.effects.includes("crysanthemum-cc") || o?.shellType === "crysanthemumCC", k = null;
		if (D || O) {
			let t;
			if (o && o.secondColor && o.secondColor !== o.color) t = new e.Color(o.secondColor);
			else {
				let n = r.getHex(), i = {
					16766720: 49151,
					16729344: 8388564,
					49151: 16738740,
					16738740: 8388564,
					8388564: 9055202,
					9055202: 16766720,
					16777215: 16729344
				};
				if (i[n] !== void 0) t = new e.Color(i[n]);
				else {
					let n = {
						h: 0,
						s: 0,
						l: 0
					};
					if (r.getHSL(n), n.s < .1 || n.l > .95) t = new e.Color(16729344);
					else {
						let r = (n.h + .5) % 1;
						t = new e.Color().setHSL(r, n.s, n.l);
					}
				}
			}
			k = t.clone().lerp(new e.Color(16777215), b);
		}
		let j = l === "ring" && o?.shapeRenderMode === "jupiter", M = !!o?.pistil && !D && !O, N = j || M, P = 0;
		j ? P = Math.min(.85, Math.max(.15, o?.ringCoreRatio ?? .42)) : M && (P = h < 80 ? .5 : .65);
		let F = N ? Math.max(8, Math.floor(h * P)) : 0;
		N && h - F < 16 && (F = Math.max(8, h - 16));
		let I = Math.max(1, h - F), L = j ? {
			...o,
			shapeRenderMode: "outline"
		} : o;
		S.clone().multiplyScalar(x);
		let R = k ? k.clone().multiplyScalar(x) : null, ee = !(!o?.nestedBurst || o?.isNestedChild), z = /* @__PURE__ */ new Set();
		if (ee) for (let e = 0; e < 8; e++) {
			let t = Math.floor((e + .5) * (h / 8));
			z.add(t);
		}
		let te = Pe * .82, { isCrossetteShell: B, isTadpoleFlurryShell: ne, isErraticDartShell: re, hasBurstSmoke: H, hasSmokeTrail: ie, isLongBurn: ae, isApexHang: U, isSlowBurst: oe, hasNoTrail: se, hasNoHead: ce, hasCascadeWave: W, hasTerminalFlare: le } = A.resolveActiveEffectFlags({
			preset: o,
			effects: u,
			dynamicsType: m
		}), ue = o?.cascadeDuration !== void 0 && !isNaN(Number(o.cascadeDuration)) ? Math.max(.05, Number(o.cascadeDuration)) : n.CASCADE_WAVE?.defaultDuration ?? .6, G = o?.cascadeMode || o?.cascadeDirection || (n.CASCADE_WAVE?.defaultMode ?? "radial-outward"), K = Xe.set(0, 1, 0), de = Ze.identity(), fe = !1, pe = null;
		if (W) {
			if (G === "random" || G === "random-direction" || G === "random_direction" || G === "parallel-rings" || G === "parallel_rings" || G === "parallel-rings-top-down" || G === "parallel_rings_top_down") {
				let e = Math.random() * Math.PI * 2, t = (Math.random() - .5) * .4, n = Math.sqrt(Math.max(0, 1 - t * t));
				K.set(-Math.sin(e) * n, Math.cos(e) * n, t).normalize();
			} else if (G === "bottom-up" || G === "parallel-rings-bottom-up" || G === "parallel_rings_bottom_up") K.set(0, -1, 0);
			else if (G === "left-to-right" || G === "horizontal-left-right" || G === "horizontal_left_right") K.set(-1, 0, 0);
			else if (G === "right-to-left" || G === "horizontal-right-left" || G === "horizontal_right_left") K.set(1, 0, 0);
			else if (G === "diagonal-down" || G === "diagonal_down") K.set(-1, 1, 0).normalize();
			else if (G === "diagonal-up" || G === "diagonal_up") K.set(-1, -1, 0).normalize();
			else if (G === "custom-angle" || G === "custom_angle" || o?.cascadeAngle !== void 0 && !isNaN(Number(o.cascadeAngle))) {
				let e = (Number(o?.cascadeAngle) || 0) * Math.PI / 180;
				K.set(-Math.sin(e), Math.cos(e), 0).normalize();
			} else if (G === "random-shuffle" || G === "random_shuffle" || G === "random-rings") {
				fe = !0;
				let e = o?.cascadeRings ?? o?.ringCount ?? n.CASCADE_WAVE?.defaultRings ?? 8, t = Math.max(3, Math.min(24, Math.round(Number(e) || 8))), r = Array.from({ length: t }, (e, t) => t);
				for (let e = r.length - 1; e > 0; e--) {
					let t = Math.floor(Math.random() * (e + 1)), n = r[e];
					r[e] = r[t], r[t] = n;
				}
				pe = r;
			}
			Math.abs(K.y - 1) > 1e-4 && (Math.abs(K.y + 1) < 1e-4 ? de.setFromAxisAngle(Je, Math.PI) : de.setFromUnitVectors(Ye, K));
		}
		let q = o?.starLifeMultiplier !== void 0 && !isNaN(Number(o.starLifeMultiplier)) ? Math.max(.01, Number(o.starLifeMultiplier)) : ae ? n.BURST?.longBurnMultiplier ?? 2.2 : 1, me = ae || q >= 1.5, he = /* @__PURE__ */ new Map();
		if (B && h > 0) {
			let t = [];
			for (let e = 0; e < h; e++) N && e < F || t.push(e);
			let r = t.length >= 6 ? t : Array.from({ length: h }, (e, t) => t), i = n.CROSSETTE?.minSplitParticles ?? 6, a = n.CROSSETTE?.maxSplitParticles ?? 8, o = Math.min(r.length, i + Math.floor(Math.random() * (a - i + 1)));
			for (let e = 0; e < o; e++) {
				let t = e + Math.floor(Math.random() * (r.length - e)), n = r[e];
				r[e] = r[t], r[t] = n;
			}
			let s = r.slice(0, o);
			for (let e = 0; e < s.length; e++) {
				let t = e + Math.floor(Math.random() * (s.length - e)), n = s[e];
				s[e] = s[t], s[t] = n;
			}
			for (let t = 0; t < s.length; t++) {
				let n = s[t], r = .35 + (s.length > 1 ? t / (s.length - 1) : .5) * .3 + (Math.random() - .5) * .04;
				he.set(n, e.MathUtils.clamp(r, .32, .68));
			}
		}
		let ge = !!((o?.secondBurst?.enabled || o?.secondBurstEnabled) && h > 0), _e = /* @__PURE__ */ new Map();
		if (ge) {
			let t = V(o).childShells, n = [];
			for (let e = 0; e < h; e++) N && e < F || n.push(e);
			let r = n.length >= 8 ? [...n] : Array.from({ length: h }, (e, t) => t);
			for (let e = 0; e < r.length; e++) {
				let t = e + Math.floor(Math.random() * (r.length - e)), n = r[e];
				r[e] = r[t], r[t] = n;
			}
			let i = 0;
			t.forEach((t) => {
				let n = typeof t.ratio == "number" ? t.ratio : .2, a = Math.min(r.length - i, Math.max(1, Math.round(h * n)));
				if (a <= 0) return;
				let o = r.slice(i, i + a);
				i += a;
				let s = typeof t.triggerTiming == "number" ? t.triggerTiming : .5, c = t.distributionMode || "random";
				for (let n = 0; n < o.length; n++) {
					let r = o[n], i = s;
					if (c === "sequential") {
						let t = o.length > 1 ? n / (o.length - 1) : .5;
						i = e.MathUtils.clamp(s - .15 + t * .3 + (Math.random() - .5) * .02, .15, .85);
					} else i = c === "random" ? e.MathUtils.clamp(s + (Math.random() - .5) * .3, .15, .85) : e.MathUtils.clamp(s, .15, .85);
					_e.set(r, {
						childShell: t,
						timingRatio: i,
						isSimultaneous: c === "simultaneous"
					});
				}
			});
		}
		let ve = [];
		for (let r = 0; r < h; r++) {
			let i = N && r < F, c = i ? "sphere" : l, d = i ? r : r - F, p = i ? F : I, _ = d / p * Math.PI * 2, b = m === "crysanthemum-spiral-v2", j = b ? Math.floor(h * .38) : 0, M = b && r < j, P, V = null, ae = null;
			if (M) {
				let t = r / Math.max(1, j - 1), n = t * 3.5 * Math.PI * 2, i = Math.acos(Math.max(-1, Math.min(1, 1 - 2 * t)));
				P = new e.Vector3(Math.sin(i) * Math.cos(n), Math.cos(i), Math.sin(i) * Math.sin(n)).applyQuaternion(g);
			} else {
				V = w.direction(c, _, d, p, i ? o : L), ae = V.clone();
				let e = W && (G === "parallel-rings" || G === "parallel_rings" || G === "parallel-rings-top-down" || G === "parallel_rings_top_down" || G === "parallel-rings-bottom-up" || G === "parallel_rings_bottom_up" || G === "parallel-rings-equator-out" || G === "parallel_rings_equator_out" || G === "left-to-right" || G === "right-to-left" || G === "diagonal-down" || G === "diagonal-up" || G === "custom-angle" || G === "custom_angle" || G === "random" || G === "random-direction" || G === "random_direction" || G === "random-shuffle" || G === "random_shuffle" || G === "random-rings");
				P = w.hasCustomShapeTransform(o) ? V.clone() : c === "willow-arch" || c === "willow-up" ? V.applyQuaternion(v) : c === "sphere_rings" || c === "sphere-rings" || c === "sphere_meridians" || c === "sphere-meridians" || e ? V.applyQuaternion(de).applyQuaternion(v) : c === "heart" || c === "text_word" ? V.clone() : V.applyQuaternion(g);
			}
			let ye = w.hasCustomShapeTransform(o), be = !i && L?.shapeRenderMode === "outline" && (c === "ring" || c === "heart" || c === "star") || c === "half-flash" || c === "split-flash" || c === "galaxy" || c === "egg" || c === "sphere_rings" || c === "sphere_meridians" || c === "text_word";
			be || P.normalize(), ye && w.applyShapeTransform(P, o);
			let xe = .9 + Math.random() * .2, Se = .5 + Math.random() * .8, Ce = .34 + Math.random() * .18, we = T.getDynamicsProfile(m, c, i ? o : L), Te = we?.baseSpeed ?? Ne, Ee;
			if (i) Ee = Te * Ce;
			else if (c === "text_word") Ee = Te * (.98 + (Math.random() - .5) * .04);
			else if (c === "ring" || c === "heart" || c === "star") {
				let e = .12;
				(o?.shellType === "ring" || o?.shellType === "ringV2" || o?.shellType === "ring_v2") && (e = .015), Ee = Te * (1 + (Math.random() - .5) * e);
			} else if (c === "galaxy") Ee = Te * (1.15 + Math.random() * .2);
			else if (c === "egg") Ee = Te * (.96 + Math.random() * .08);
			else if (c === "sphere_rings" || c === "sphere_meridians") Ee = Te * (.98 + (Math.random() - .5) * .04);
			else if (c === "horsetail" || c === "waterfall") {
				let e = Math.max(p, 1);
				Ee = Te * (.9 + (d + .5) / e * .2 + (Math.random() - .5) * .05);
			} else Ee = c === "sphere" || c === "half-flash" || c === "split-flash" ? Te * (c === "half-flash" || c === "split-flash" ? .97 + Math.random() * .06 : xe) : Te * Se;
			let De = a("shellSize", o?.shellSize ?? 1), Oe = !W && (o?.shellType === "strobeDyingEmbers" && Math.random() < .5 || Math.random() < .05), ke = we?.speedJitter ?? Ie, Ae = c === "text_word" || c === "sphere_rings" || c === "sphere-rings" || c === "sphere_meridians" || c === "sphere-meridians" ? 1 : 1 + (Math.random() - .5) * (ke * 2), je = U ? n.BURST?.apexSpeedMultiplier ?? 3 : 1, Me = oe ? (n.DYNAMICS_PROFILES?.floating?.baseSpeed ?? 36) / (n.BURST?.baseSpeed ?? 74) : 1, Fe = Ee * (be ? 1.15 : 1) * De * Ae * (Oe ? .85 : 1) * je * Me, ze = P.clone().normalize(), Be = P.multiplyScalar(Fe), Ve = S;
			if (i) {
				let t = new e.Color(Re[Math.random() * Re.length | 0]);
				Ve = (o?.pistilColor ? new e.Color(o.pistilColor) : t).lerp(C, .08 + Math.random() * .12);
			} else if (m === "ghost") Ve = ze.x * E.ghostAxis.x + ze.y * E.ghostAxis.y + ze.z * E.ghostAxis.z < 0 ? S : k;
			else if (m === "crysanthemum-cc") Ve = S;
			else if ((c === "sphere_rings" || c === "sphere_meridians") && V?.ringIndex !== void 0) {
				if (o?.ringColors && Array.isArray(o.ringColors) && o.ringColors.length > 0) {
					let t = o.ringColors[V.ringIndex % o.ringColors.length];
					Ve = new e.Color(t);
				} else Ve = o?.colorPerRing && k ? V.ringIndex % 2 == 0 ? S : k : S;
			}
			let He = Ve.clone().multiplyScalar(x), Ue = 0;
			if (m === "ghost") {
				let e = Be.length(), t = e > 0 ? Be.x / e : 0, n = e > 0 ? Be.y / e : 0, r = e > 0 ? Be.z / e : 0;
				Ue = t * E.ghostAxis.x + n * E.ghostAxis.y + r * E.ghostAxis.z;
			}
			let We = 0;
			if (m === "crysanthemum-spiral") {
				let e = Be.length(), t = e > 0 ? Be.x / e : 0, n = e > 0 ? Be.y / e : 0, r = e > 0 ? Be.z / e : 0, i = (n + 1) * .5, a = (Math.atan2(r, t) + Math.PI) / (Math.PI * 2), o = (1 - i) * 3.5 + a;
				We = Math.max(0, Math.min(1, o / 4.5));
			} else m === "crysanthemum-spiral-v2" && (We = M ? r / Math.max(1, j - 1) : 1);
			let Ge = ee && z.has(r), Ke, qe = Be, X = 0;
			if (W && h > 1) {
				if (G === "parallel-rings-equator-out" || G === "parallel_rings_equator_out") {
					let e = o?.cascadeRings ?? o?.ringCount ?? n.CASCADE_WAVE?.defaultRings ?? 8, t = Math.max(3, Math.min(24, Math.round(Number(e) || 8)));
					if (V?.ringIndex !== void 0 && V?.ringIndex !== null) {
						let e = ((V?.ringCount ?? t) - 1) / 2;
						X = Math.abs(V.ringIndex - e) / Math.max(.5, e);
					} else {
						let e = Math.abs(P.dot(K));
						X = Math.min(t - 1, Math.floor(e * t)) / Math.max(1, t - 1);
					}
				} else if (fe && pe) {
					let e = o?.cascadeRings ?? o?.ringCount ?? n.CASCADE_WAVE?.defaultRings ?? 8, t = Math.max(3, Math.min(24, Math.round(Number(e) || 8)));
					if (V?.ringIndex !== void 0 && V?.ringIndex !== null) X = pe[V.ringIndex % pe.length] / Math.max(1, pe.length - 1);
					else {
						let e = P.dot(K), n = Math.max(0, Math.min(1, (1 - e) * .5)), r = Math.min(t - 1, Math.floor(n * t));
						X = pe[r % pe.length] / Math.max(1, pe.length - 1);
					}
				} else if (G === "random" || G === "random-direction" || G === "random_direction" || G === "custom-angle" || G === "custom_angle" || G === "left-to-right" || G === "right-to-left" || G === "diagonal-down" || G === "diagonal-up" || G === "parallel-rings" || G === "parallel_rings" || G === "parallel-rings-top-down" || G === "parallel_rings_top_down" || G === "parallel-rings-bottom-up" || G === "parallel_rings_bottom_up" || G === "top-down" || G === "top_down" || G === "bottom-up" || G === "bottom_up") {
					let e = o?.cascadeRings ?? o?.ringCount ?? n.CASCADE_WAVE?.defaultRings ?? 8, t = Math.max(3, Math.min(24, Math.round(Number(e) || 8)));
					if (V?.ringIndex !== void 0 && V?.ringIndex !== null) {
						let e = V?.ringCount ?? t;
						X = V.ringIndex / Math.max(1, e - 1);
					} else {
						let e = P.dot(K), n = Math.max(0, Math.min(1, (1 - e) * .5));
						X = Math.min(t - 1, Math.floor(n * t)) / Math.max(1, t - 1);
					}
				} else if (G === "clockwise" || G === "clockwise_sweep") {
					let e = ae || P;
					X = (Math.atan2(e.z, e.x) + Math.PI) / (Math.PI * 2);
				} else if (G === "counter-clockwise" || G === "counter_clockwise_sweep") {
					let e = ae || P;
					X = 1 - (Math.atan2(e.z, e.x) + Math.PI) / (Math.PI * 2);
				} else if (G === "sequential" || G === "index") X = r / Math.max(1, h - 1);
				else if (G === "radial-inward" || G === "radial_inward") {
					let e = Ee / (Te * 1.5 || 1);
					X = Math.max(0, Math.min(1, 1 - e));
				} else X = N ? i ? r / Math.max(1, F - 1) * .35 : .35 + (r - F) / Math.max(1, h - F - 1) * .65 : r / Math.max(1, h - 1), X = Math.max(0, Math.min(1, X));
			}
			let Je = W ? X * ue : 0, Ye = 0;
			if (Ge) {
				Ke = te, Ye = te;
				let e = Te * 1 * De;
				qe = P.clone().normalize().multiplyScalar(e);
			} else {
				let e = W ? n.CASCADE_WAVE?.lifeJitter ?? .02 : we?.lifeJitter ?? Le, t = Pe * (1 + (Math.random() - .5) * (e * 2)), r = U ? 1.35 : 1;
				Ke = t * (me ? q : Oe ? 2 * q : r * q) + Je, Ye = Pe * (me ? q : r * q);
			}
			let Xe = o?.drag === void 0 ? we?.baseDrag ?? J : o.drag, Ze = we?.dragJitter ?? Y, Qe = c === "text_word" ? 1 : 1 + (Math.random() - .5) * (Ze * 2), $e = Math.max(.1, Xe * Qe), et = ne && !Oe && Math.random() < (n.COMET_TADPOLE?.burstActivationRatio ?? .35), tt = n.COMET_TADPOLE?.variance || {}, nt = Math.random() < (tt.wildDeflectionChance ?? .3) ? 1.8 + Math.random() * ((tt.deflectionMax ?? 3.2) - 1.8) : (tt.deflectionMin ?? .25) + Math.random() * .75, rt = (tt.sizeMin ?? .55) + Math.random() * ((tt.sizeMax ?? 1.65) - (tt.sizeMin ?? .55)), it = (tt.densityMin ?? .5) + Math.random() * ((tt.densityMax ?? 1.8) - (tt.densityMin ?? .5)), at = re && !Oe && Math.random() < (n.ERRATIC_DART?.activationRatio ?? .4), ot = et && o?.tadpoleColor ? new e.Color(o.tadpoleColor).multiplyScalar(x) : He, st = A.createParticle({
				position: t,
				velocity: qe,
				color: ot,
				baseColor: ot,
				color2: R,
				age: 0,
				maxLife: Ke,
				isLongBurn: me,
				isApexHang: U,
				isSlowBurst: oe,
				effectType: D ? "ghost" : O ? "crysanthemum-cc" : m,
				crackle: !o?.isNestedChild && !Oe && (f || m === "crackle"),
				crackleTriggered: !1,
				phase: (c === "sphere_rings" || c === "sphere_meridians") && V?.ringIndex !== void 0 && V?.ringIndex !== null ? V.ringIndex * .75 : E.phase ? E.phase[r] : 0,
				preset: o,
				heightProfile: y,
				effectState: E,
				ghostDot: Ue,
				spiralIndex: We,
				isSpiralArm: !!M,
				ringIndex: V?.ringIndex ?? null,
				particleIndex: r,
				totalParticleCount: h,
				shellId: s ?? Math.floor(Math.random() * 1e8),
				isDyingEmber: Oe,
				isNestedTrigger: Ge,
				effects: u,
				hasNoTrail: se,
				hasNoHead: ce,
				dragCoefficient: $e,
				dynamicsProfile: we,
				hasBurstSmoke: H,
				hasSmokeTrail: ie,
				smokeTrailStartTime: o?.smokeTrailStartTime,
				smokeTrailDuration: o?.smokeTrailDuration,
				burstSmokeLimit: .28 + Math.random() * .1,
				isCrossette: B && !Oe && he.has(r),
				crossetteSplitTime: Ke * (he.get(r) ?? .5),
				crossetteSplitDone: !1,
				isSecondBurst: ge && !Oe && _e.has(r),
				secondBurstConfig: _e.get(r)?.childShell || null,
				secondBurstTime: _e.get(r)?.isSimultaneous ? Ye * (_e.get(r)?.timingRatio ?? .5) : Ke * (_e.get(r)?.timingRatio ?? .5),
				secondBurstDone: !1,
				hasTadpoleFlurry: et,
				tadpoleColor: o?.tadpoleColor || null,
				tadpoleFlurryColor: o?.tadpoleFlurryColor || o?.tadpoleColor || null,
				tadpoleArrowTimer: Math.random() * .065,
				tadpoleDeflectionScale: nt,
				tadpoleSizeScale: rt,
				tadpoleDensityScale: it,
				hasFlurried: !1,
				hasErraticDart: at,
				erraticDartTriggerRatio: (n.ERRATIC_DART?.triggerRatioMin ?? .7) + Math.random() * ((n.ERRATIC_DART?.triggerRatioMax ?? .76) - (n.ERRATIC_DART?.triggerRatioMin ?? .7)),
				erraticDartTriggered: !1,
				erraticDartTrailTimer: Math.random() * (n.ERRATIC_DART?.trailInterval ?? .032),
				erraticDartFlash: 1,
				erraticDartWigglePhase: Math.random() * Math.PI * 2,
				erraticDartWiggleFreq: (n.ERRATIC_DART?.wobbleFreq ?? 22) * (.85 + Math.random() * .3),
				erraticDartWiggleAmp: (n.ERRATIC_DART?.wobbleAmp ?? 26) * (.85 + Math.random() * .3),
				phaseDelay: Je,
				hasCascadeWave: W,
				hasTerminalFlare: le,
				terminalFlareTriggerRatio: o?.terminalFlareTriggerRatio,
				terminalFlareDuration: o?.terminalFlareDuration,
				terminalFlareIntensity: o?.terminalFlareIntensity,
				terminalFlareSizeMultiplier: o?.terminalFlareSizeMultiplier,
				terminalFlareColor: o?.terminalFlareColor
			});
			ve.push(st);
		}
		if (ne && ve.length > 0 && !ve.some((e) => e.hasTadpoleFlurry)) {
			let t = ve.find((e) => !e.isDyingEmber) || ve[0];
			t && (t.hasTadpoleFlurry = !0, o?.tadpoleColor && (t.color = new e.Color(o.tadpoleColor).multiplyScalar(x), t.baseColor = t.color.clone()));
		}
		if (re && ve.length > 0 && !ve.some((e) => e.hasErraticDart)) {
			let e = ve.find((e) => !e.isDyingEmber) || ve[0];
			e && (e.hasErraticDart = !0);
		}
		let ye = this.burstParticles.length + ve.length - this.maxBurstParticles;
		ye > 0 && this.burstParticles.splice(0, ye);
		for (let e = 0; e < ve.length; e++) this.burstParticles.push(ve[e]);
	}
	createRandomBurstRotation() {
		return A.createRandomBurstRotation();
	}
	buildCascadeWaveContext(t, r) {
		let i = r?.cascadeDuration ?? r?.cascadeWaveDuration, a = i !== void 0 && !isNaN(Number(i)) ? Math.max(.05, Number(i)) : n.CASCADE_WAVE?.defaultDuration ?? .6, o = r?.cascadeMode || r?.cascadeWaveMode || r?.cascadeDirection || r?.cascadeWaveDirection || (n.CASCADE_WAVE?.defaultMode ?? "radial-outward"), s = r?.cascadeRings ?? r?.ringCount ?? n.CASCADE_WAVE?.defaultRings ?? 8, c = Math.max(3, Math.min(24, Math.round(Number(s) || 8))), l = new e.Vector3(0, 1, 0), u = new e.Quaternion(), d = !1, f = null;
		if (t) {
			if (o === "random" || o === "random-direction" || o === "random_direction" || o === "parallel-rings" || o === "parallel_rings" || o === "parallel-rings-top-down" || o === "parallel_rings_top_down") {
				let e = Math.random() * Math.PI * 2, t = (Math.random() - .5) * .4, n = Math.sqrt(Math.max(0, 1 - t * t));
				l.set(-Math.sin(e) * n, Math.cos(e) * n, t).normalize();
			} else if (o === "bottom-up" || o === "parallel-rings-bottom-up" || o === "parallel_rings_bottom_up") l.set(0, -1, 0);
			else if (o === "left-to-right" || o === "horizontal-left-right" || o === "horizontal_left_right") l.set(-1, 0, 0);
			else if (o === "right-to-left" || o === "horizontal-right-left" || o === "horizontal_right_left") l.set(1, 0, 0);
			else if (o === "diagonal-down" || o === "diagonal_down") l.set(-1, 1, 0).normalize();
			else if (o === "diagonal-up" || o === "diagonal_up") l.set(-1, -1, 0).normalize();
			else if (o === "custom-angle" || o === "custom_angle" || r?.cascadeAngle !== void 0 && !isNaN(Number(r.cascadeAngle)) || r?.cascadeWaveAngle !== void 0 && !isNaN(Number(r.cascadeWaveAngle))) {
				let e = (Number(r?.cascadeAngle ?? r?.cascadeWaveAngle) || 0) * Math.PI / 180;
				l.set(-Math.sin(e), Math.cos(e), 0).normalize();
			} else if (o === "random-shuffle" || o === "random_shuffle" || o === "random-rings") {
				d = !0;
				let e = Array.from({ length: c }, (e, t) => t);
				for (let t = e.length - 1; t > 0; t--) {
					let n = Math.floor(Math.random() * (t + 1)), r = e[t];
					e[t] = e[n], e[n] = r;
				}
				f = e;
			}
			Math.abs(l.y - 1) > 1e-4 && (Math.abs(l.y + 1) < 1e-4 ? u.setFromAxisAngle(Je, Math.PI) : u.setFromUnitVectors(Ye, l));
		}
		return {
			hasCascadeWave: !!t,
			cascadeDuration: a,
			cascadeMode: o,
			ringCount: c,
			waveVector: l,
			waveQuat: u,
			isRandomShuffle: d,
			ringShuffleMap: f
		};
	}
	computeCascadeWaveDelay(e, t) {
		if (!e || !e.hasCascadeWave || !t || t.totalCount <= 1) return 0;
		let { cascadeDuration: n, cascadeMode: r, ringCount: i, waveVector: a, isRandomShuffle: o, ringShuffleMap: s } = e, { direction: c, localDir: l, rawDir: u, index: d, totalCount: f, speedNorm: p = .5 } = t, m = 0;
		if (r === "parallel-rings-equator-out" || r === "parallel_rings_equator_out") {
			if (u?.ringIndex !== void 0 && u?.ringIndex !== null) {
				let e = ((u?.ringCount ?? i) - 1) / 2;
				m = Math.abs(u.ringIndex - e) / Math.max(.5, e);
			} else {
				let e = Math.abs(c.dot(a));
				m = Math.min(i - 1, Math.floor(e * i)) / Math.max(1, i - 1);
			}
		} else if (o && s) {
			if (u?.ringIndex !== void 0 && u?.ringIndex !== null) m = s[u.ringIndex % s.length] / Math.max(1, s.length - 1);
			else {
				let e = c.dot(a), t = Math.max(0, Math.min(1, (1 - e) * .5));
				m = s[Math.min(i - 1, Math.floor(t * i)) % s.length] / Math.max(1, s.length - 1);
			}
		} else if (r === "random" || r === "random-direction" || r === "random_direction" || r === "custom-angle" || r === "custom_angle" || r === "left-to-right" || r === "right-to-left" || r === "diagonal-down" || r === "diagonal-up" || r === "parallel-rings" || r === "parallel_rings" || r === "parallel-rings-top-down" || r === "parallel_rings_top_down" || r === "parallel-rings-bottom-up" || r === "parallel_rings_bottom_up" || r === "top-down" || r === "top_down" || r === "bottom-up" || r === "bottom_up") {
			if (u?.ringIndex !== void 0 && u?.ringIndex !== null) {
				let e = u?.ringCount ?? i;
				m = u.ringIndex / Math.max(1, e - 1);
			} else {
				let e = c.dot(a), t = Math.max(0, Math.min(1, (1 - e) * .5));
				m = Math.min(i - 1, Math.floor(t * i)) / Math.max(1, i - 1);
			}
		} else if (r === "clockwise" || r === "clockwise_sweep") {
			let e = l || c;
			m = (Math.atan2(e.z, e.x) + Math.PI) / (Math.PI * 2);
		} else if (r === "counter-clockwise" || r === "counter_clockwise_sweep") {
			let e = l || c;
			m = 1 - (Math.atan2(e.z, e.x) + Math.PI) / (Math.PI * 2);
		} else m = r === "sequential" || r === "index" ? d / Math.max(1, f - 1) : r === "radial-inward" || r === "radial_inward" ? Math.max(0, Math.min(1, 1 - p)) : d / Math.max(1, f - 1);
		return Math.max(0, Math.min(1, m)) * n;
	}
	spawnSecondBurst(t, r) {
		if (!t || !t.secondBurstConfig) return;
		let i = t.secondBurstConfig, a = w.resolveShape(i.shapeType || "sphere"), o = i.dynamicsType || "standard", s = typeof i.scale == "number" ? i.scale : .35, c = !i.color || i.color === "random", l = new e.Color(c ? Re[Math.floor(Math.random() * Re.length)] : i.color), u = Array.isArray(i.effects) ? i.effects : [], d = !!i.instantBurst, f = !!i.pistil, p = n.SECOND_BURST || {}, m = p.minParticlesPerChild ?? 8, h = p.maxParticlesPerChild ?? 16, g = Number(i.particleCountMultiplier), _ = i.particleCountMultiplier !== void 0 && Number.isFinite(g) && g > 0 ? g : 1, v = Math.max(1, Math.round(e.MathUtils.lerp(m, h, (s - .15) / .65) * this.graphicsQualityMultiplier * _)), y = f ? Math.max(4, Math.min(18, Math.round(v * .4))) : 0, b = v + y, x = this.maxBurstParticles ?? n.SYSTEM?.maxBurstParticles ?? 2e4;
		if (r.length + b > x) return;
		let S = d ? 1.25 : 1, C = (p.baseSpeed ?? 38) * (.8 + s * .5) * S, E = (p.defaultLife ?? .9) * (.85 + Math.random() * (p.lifeJitter ?? .3)), D = t.velocity.clone().multiplyScalar(.2), O = t.position.clone(), k = this.createRandomBurstRotation(), { isCrossetteShell: j, isTadpoleFlurryShell: M, isErraticDartShell: N, hasBurstSmoke: P, hasSmokeTrail: F, hasCascadeWave: I, isGhostEffect: L, isCCEffect: R, isLongBurn: ee, isApexHang: z, isSlowBurst: te, hasNoTrail: B, hasNoHead: ne } = A.resolveActiveEffectFlags({
			preset: i,
			effects: u,
			dynamicsType: o
		}), V = this.buildCascadeWaveContext(I, i), H = i?.starLifeMultiplier !== void 0 && !isNaN(Number(i.starLifeMultiplier)) ? Math.max(.01, Number(i.starLifeMultiplier)) : ee ? n.BURST?.longBurnMultiplier ?? 2.2 : 1, ie = null;
		i.secondColor && i.secondColor !== "random" && i.secondColor !== i.color ? ie = new e.Color(i.secondColor) : i.secondColor === "random" ? ie = new e.Color(Re[Math.floor(Math.random() * Re.length)]) : (L || R) && (ie = l.clone());
		let ae = /* @__PURE__ */ new Map();
		if (j && v >= 4) {
			let t = Math.max(2, Math.min(4, Math.floor(v * .3))), n = Array.from({ length: v }, (e, t) => t);
			for (let e = 0; e < t; e++) {
				let t = e + Math.floor(Math.random() * (n.length - e)), r = n[e];
				n[e] = n[t], n[t] = r;
			}
			for (let r = 0; r < t; r++) {
				let i = n[r], a = .35 + r / Math.max(1, t - 1) * .25;
				ae.set(i, e.MathUtils.clamp(a, .3, .65));
			}
		}
		let U = u.map((e) => typeof e == "object" && e ? e.type || e.key : e), oe = {
			...T.initialize(o, v, {
				...i,
				effects: u,
				strobe: U.includes("strobe") || U.includes("white-strobe") || U.includes("glitter-strobe") || !!i.strobe,
				crackle: U.includes("crackle") || !!i.crackle,
				flow: U.includes("flow") || o === "flow",
				ghost: L,
				crossette: j
			}),
			shapeType: a
		}, se = T.getDynamicsProfile(o, a, i), ce = [];
		for (let c = 0; c < v; c++) {
			let f = c / v * Math.PI * 2, p = w.direction(a, f, c, v, i), m = p.clone(), h = p.clone().applyQuaternion(k).normalize(), g = this.computeCascadeWaveDelay(V, {
				direction: h,
				localDir: m,
				rawDir: p,
				index: c,
				totalCount: v,
				speedNorm: .5
			}), _ = (d ? .95 : .85) + Math.random() * .3, y = z ? n.BURST?.apexSpeedMultiplier ?? 3 : 1, b = te ? (n.DYNAMICS_PROFILES?.floating?.baseSpeed ?? 36) / (n.BURST?.baseSpeed ?? 74) : 1, x = h.multiplyScalar(C * _ * y * b).add(D), S = N && Math.random() < (n.ERRATIC_DART?.activationRatio ?? .4), T = M && Math.random() < (n.COMET_TADPOLE?.burstActivationRatio ?? .35), U = n.COMET_TADPOLE?.variance || {}, W = Math.random() < (U.wildDeflectionChance ?? .3) ? 1.8 + Math.random() * ((U.deflectionMax ?? 3.2) - 1.8) : (U.deflectionMin ?? .25) + Math.random() * .75, le = (U.sizeMin ?? .55) + Math.random() * ((U.sizeMax ?? 1.65) - (U.sizeMin ?? .55)), ue = (U.densityMin ?? .5) + Math.random() * ((U.densityMax ?? 1.8) - (U.densityMin ?? .5)), G = T && i?.tadpoleColor ? new e.Color(i.tadpoleColor).multiplyScalar(brightnessIntensity) : l, K = ee ? E * (n.BURST?.longBurnMultiplier ?? 2.2) : E * H * (z ? 1.35 : 1), de = A.createParticle({
				position: O,
				velocity: x,
				color: G,
				baseColor: G,
				color2: ie,
				age: 0,
				maxLife: K + g,
				isLongBurn: ee || H >= 1.5,
				isApexHang: z,
				isSlowBurst: te,
				hasCascadeWave: I,
				phaseDelay: g,
				effectType: L ? "ghost" : R ? "crysanthemum-cc" : o,
				crackle: u.includes("crackle") || !!i.crackle,
				phase: oe.phase && oe.phase[c] !== void 0 ? oe.phase[c] : Math.random() * Math.PI * 2,
				preset: {
					...re(i),
					shapeType: a,
					dynamicsType: o,
					effects: u,
					secondBurst: null
				},
				terminalFlareColor: i?.terminalFlareColor,
				heightProfile: t.heightProfile,
				effectState: oe,
				particleIndex: c,
				totalParticleCount: v,
				shellId: t.shellId,
				effects: u,
				hasNoTrail: B,
				hasNoHead: ne,
				hasBurstSmoke: P,
				hasSmokeTrail: F,
				smokeTrailStartTime: i?.smokeTrailStartTime ?? t.preset?.smokeTrailStartTime,
				smokeTrailDuration: i?.smokeTrailDuration ?? t.preset?.smokeTrailDuration,
				burstSmokeLimit: .28 + Math.random() * .1,
				isCrossette: j && ae.has(c),
				crossetteSplitTime: E * (ae.get(c) ?? .5),
				crossetteSplitDone: !1,
				renderSize: Math.min(Ve, Math.max(10, (t.renderSize || Be) * s * 1.15)),
				renderOpacity: .85,
				isSecondBurstChild: !0,
				dynamicsProfile: se,
				dragCoefficient: se?.baseDrag ?? J,
				hasTadpoleFlurry: T,
				tadpoleColor: i?.tadpoleColor || null,
				tadpoleFlurryColor: i?.tadpoleFlurryColor || i?.tadpoleColor || null,
				tadpoleArrowTimer: Math.random() * .065,
				tadpoleDeflectionScale: W,
				tadpoleSizeScale: le,
				tadpoleDensityScale: ue,
				hasErraticDart: S,
				erraticDartTriggerRatio: (n.ERRATIC_DART?.triggerRatioMin ?? .7) + Math.random() * ((n.ERRATIC_DART?.triggerRatioMax ?? .76) - (n.ERRATIC_DART?.triggerRatioMin ?? .7)),
				erraticDartTrailTimer: Math.random() * (n.ERRATIC_DART?.trailInterval ?? .032),
				erraticDartFlash: 1,
				erraticDartWigglePhase: Math.random() * Math.PI * 2,
				erraticDartWiggleFreq: (n.ERRATIC_DART?.wobbleFreq ?? 22) * (.85 + Math.random() * .3),
				erraticDartWiggleAmp: (n.ERRATIC_DART?.wobbleAmp ?? 26) * (.85 + Math.random() * .3)
			});
			ce.push(de), r.push(de);
		}
		if (N && ce.length > 0 && !ce.some((e) => e.hasErraticDart) && (ce[0].hasErraticDart = !0), M && ce.length > 0 && !ce.some((e) => e.hasTadpoleFlurry) && (ce[0].hasTadpoleFlurry = !0), f && y > 0) {
			let a = new e.Color(i.pistilColor || "#ffffff"), o = C * .42, c = {
				...T.initialize("standard", y, { effects: [] }),
				shapeType: "sphere"
			};
			for (let e = 0; e < y; e++) {
				let l = e / y * Math.PI * 2, u = w.direction("sphere", l, e, y, i).applyQuaternion(k).normalize(), d = .9 + Math.random() * .2, f = z ? n.BURST?.apexSpeedMultiplier ?? 3 : 1, p = u.multiplyScalar(o * d * f).add(D), m = A.createParticle({
					position: O,
					velocity: p,
					color: a,
					baseColor: a,
					color2: null,
					age: 0,
					maxLife: E * .85,
					isApexHang: z,
					effectType: "standard",
					crackle: !1,
					crackleTriggered: !1,
					phase: c.phase && c.phase[e] !== void 0 ? c.phase[e] : Math.random() * Math.PI * 2,
					preset: {
						shapeType: "sphere",
						dynamicsType: "standard",
						effects: [],
						secondBurst: null
					},
					heightProfile: t.heightProfile,
					effectState: c,
					particleIndex: e,
					totalParticleCount: y,
					shellId: t.shellId,
					renderSize: Math.min(Ve, Math.max(10, (t.renderSize || Be) * s * 1.05)),
					renderOpacity: .85,
					isSecondBurstChild: !0,
					dragCoefficient: J
				});
				r.push(m);
			}
		}
		let W = performance.now(), le = p.audioThrottleMs ?? 45;
		if (W - this.lastSecondBurstAudioTime > le) {
			this.lastSecondBurstAudioTime = W;
			let e = i.burstSound || "standard", t = .98 + Math.random() * .12;
			this.emitFireworkEvent("firework:burst", {
				position: {
					x: O.x,
					y: O.y,
					z: O.z
				},
				intensity: .65,
				isSubBurst: !0,
				isSecondBurst: !0,
				sound: {
					burst: e,
					volumeMultiplier: .85,
					pitchMultiplier: t
				}
			});
		}
	}
	handleShellUpdate(t, r, i) {
		let a = t.update(r);
		if (t.preset?.cometTrail === "ascent-bursts" || t.preset?.ascentBursts) {
			if (!t._ascentBurstMilestones) {
				let e = Math.max(2, Math.min(6, t.preset?.ascentBurstCount || 4));
				t._ascentBurstMilestones = [];
				let n = (.8 - .22) / Math.max(1, e - 1);
				for (let r = 0; r < e; r++) t._ascentBurstMilestones.push(.22 + r * n);
				t._nextAscentBurstIndex = 0;
			}
			t._nextAscentBurstIndex < t._ascentBurstMilestones.length && (t.getProgress ? t.getProgress() : 0) >= t._ascentBurstMilestones[t._nextAscentBurstIndex] && (this.triggerAscentSubBurst(t, t._nextAscentBurstIndex), t._nextAscentBurstIndex++);
		}
		let o = t.preset?.cometTrail === "smoke" || !!t.preset?.flightSmoke && t.preset?.launchTrail === !1, s = t.preset?.launchTrail !== !1 && !o, c = t.preset?.trailChance === void 0 ? 1 : t.preset.trailChance, l = t.getTrailIntensity ? t.getTrailIntensity() : 1;
		if (s && l > .01 && Math.random() < c) {
			let r = null;
			if (t.preset?.noBurst && t.preset?.starLife) {
				let e = t.preset.starLife / 1e3, n = Math.max(.1, e - t.age), i = (2 + Math.random() * 3) * .5;
				r = Math.min(i, n);
			}
			let i = t.shellType === "floral-child", a = !!t.preset?.wiggleTrail || t.preset?.cometTrail === "wiggle", o = !a && (!!t.preset?.detachedTrail || t.preset?.cometTrail === "detached" || t.preset?.cometTrail === "detached-trail" || t.shellType === "comet_cluster_detached"), s = (!!t.preset?.thinTrail || o || a) && !i, c = (t.preset?.isBouquetComet || i && t.preset?.thickTrail) && !s, u = (t.preset?.thickTrail || c) && !s, d = n.ASCENT, f = n.WIGGLE_TRAIL || {}, p;
			a ? (p = f.trailLifeScale ?? .32, r === null && (r = f.trailCustomLife ?? .26)) : p = o ? .2 : s ? .22 : c ? .95 : u ? .7 : d?.trailLifeMultiplier ?? .55;
			let m = a ? p : o ? .2 : s ? .22 : p * (.6 + .4 * l), h = a ? (f.trailOpacity ?? .65) * l : o ? .38 * l : s ? .65 * l : Math.min(1, (d?.trailOpacity ?? 1) * l * (c ? 1.4 : 1)), g = t.getProgress ? t.getProgress() : .5, _ = Math.sin(Math.PI * g), v = d?.trailDispersion ?? .22, y = d?.midDispersionBoost ?? 2.2, b;
			b = s || o ? 0 : c ? .35 + Math.random() * .2 : v * (.5 + y * _ ** .9);
			let x = t.prevPosition || t.mesh.position, S = t.mesh.position, C;
			if (a) {
				let e = x.distanceTo(S), t = f.maxStepSpacing ?? .65;
				C = Math.max(2, Math.min(10, Math.ceil(e / Math.max(.2, t))));
			} else if (s || o) C = 2;
			else if (c) C = 2;
			else {
				let e = d?.subSteps ?? 2, t = d?.midSubStepsBonus ?? 2;
				C = e + Math.round(t * _ ** .85);
			}
			let w = s || o ? 0 : c ? .85 : (d?.midExtraParticleChance ?? .75) * _ ** .85, T = c ? t.color.clone().offsetHSL(0, 0, .15) : o ? t.color.clone().offsetHSL(0, -.15, -.12) : s ? t.color.clone().offsetHSL(0, .05, .05) : t.color;
			for (let n = 1; n <= C; n++) {
				let i = n / C, a = new e.Vector3().lerpVectors(x, S, i);
				if (t.trailOffset) {
					let n = t.prevTrailOffset || t.trailOffset, r = t.trailOffset, o = new e.Vector3().lerpVectors(n, r, i);
					a.add(o);
				}
				if (o) {
					let n = t.velocity, r = n ? n.length() : 0, i = r > .1 ? n.clone().normalize() : new e.Vector3(0, 1, 0), o = Math.max(16, Math.min(28, r * .22));
					a.addScaledVector(i, -o);
				}
				if (b > .02 && (a.x += (Math.random() - .5) * b, a.z += (Math.random() - .5) * b), this.trailSystem.spawnTrailParticle(a, T, m, !1, r, h, !1), w > .2 && !o && Math.random() < w) {
					let e = a.clone(), t = Math.random() * Math.PI * 2, n = (.25 + .75 * Math.random()) * b;
					e.x += Math.cos(t) * n, e.z += Math.sin(t) * n, this.trailSystem.spawnTrailParticle(e, T, m * .9, !1, r, h * .95, !1);
				}
				if ((c ? Math.random() < .35 : l >= .85 && Math.random() < .2 + .15 * _) && !t.preset?.sparkleAtEnd && !o) {
					let e = c ? t.color.clone().offsetHSL(0, 0, .35) : t.color.clone().offsetHSL(0, 0, .2);
					this.trailSystem.spawnEffectSpark(a, e, !1, null, 0, .6 + Math.random() * .5);
				}
				if (t.preset?.sparkleAtEnd && g > .65) {
					let t = .38 + ((g - .65) / .35) ** 1.4 * .62;
					if (Math.random() < t) {
						let t = new e.Color(16777215), n = new e.Vector3((Math.random() - .5) * 4.5, -1.5 - Math.random() * 4, (Math.random() - .5) * 4.5);
						this.trailSystem.spawnEffectSpark(S, t, !0, n, Math.random() * 1e3, .3 + Math.random() * .25);
					}
				}
			}
		}
		if (o && l > .01) {
			let r = t.prevPosition || t.mesh.position, i = t.mesh.position, a = new e.Vector3().subVectors(i, r), o = a.length(), s = o > .001 ? a.clone().normalize() : t.velocity && t.velocity.lengthSq() > .01 ? t.velocity.clone().normalize() : new e.Vector3(0, 1, 0), c = n.SMOKE, u = c?.flightSmokeStepDist || 1.2, d = Math.max(1, Math.min(8, Math.ceil(o / u))), f = new e.Color(15922680), m = t.preset?.customSmokeColor && t.preset?.smokeColor ? new e.Color(t.preset.smokeColor) : f;
			for (let t = 1; t <= d; t++) {
				let n = t / d, a = new e.Vector3().lerpVectors(r, i, n), o = (.2 + .35 * (1 - n)) * ((c?.flightSmokeScale || 4.8) * .12);
				a.x += (Math.random() - .5) * o, a.y += (Math.random() - .5) * o, a.z += (Math.random() - .5) * o;
				let u = s.clone().multiplyScalar((-1.6 - Math.random() * 1.2) * (.8 + .4 * (1 - n))).add(new e.Vector3((Math.random() - .5) * .8, .3 + Math.random() * .8, (Math.random() - .5) * .8)), f = {
					life: ((c?.flightSmokeLifeMin || 3.5) + Math.random() * ((c?.flightSmokeLifeMax || 6.5) - (c?.flightSmokeLifeMin || 3.5))) * l,
					scale: (c?.flightSmokeScale || 4.8) * (.72 + .38 * (1 - n)) * (.7 + .3 * l) + Math.random() * 1.2,
					growth: c?.flightSmokeGrowth || 3.2,
					drag: c?.flightSmokeDrag || 1.8,
					buoyancy: c?.flightSmokeBuoyancy || .38,
					opacity: (c?.flightSmokeOpacity || .28) * (1.15 - .25 * (1 - n)) * l,
					color: m
				};
				c?.onlyBurstSmoke || (this.smokeSystem ? this.smokeSystem.addSmokePoint(a, u, f) : p.emit("smoke:spawn", {
					position: a,
					velocity: u,
					options: f
				}));
			}
		} else if (t.preset?.flightSmoke && l > .01 && Math.random() < .35 * l && !n.SMOKE?.onlyBurstSmoke) {
			let r = t.velocity ? t.velocity.clone().multiplyScalar(-.15) : new e.Vector3(0, -1.2, 0), i = n.SMOKE, a = {
				life: (i.trailLifeMin + Math.random() * (i.trailLifeMax - i.trailLifeMin)) * l,
				scale: (i.trailBaseScale * .8 + Math.random() * 2.5) * (.6 + .4 * l),
				growth: i.trailGrowth,
				drag: i.trailDrag,
				buoyancy: i.trailBuoyancy,
				opacity: i.trailOpacity * l,
				color: t.color ? t.color.clone() : new e.Color(15922680)
			};
			this.smokeSystem ? this.smokeSystem.addSmokePoint(t.mesh.position, r, a) : p.emit("smoke:spawn", {
				position: t.mesh.position.clone(),
				velocity: r,
				options: a
			});
		}
		if (this.smokeSystem && typeof this.smokeSystem.registerLaunchWake == "function" && this.smokeSystem.registerLaunchWake(t.mesh.position, t.velocity, t), !a) return;
		let u = t.mesh.position.clone(), d = !!(t.preset?.isTadpoleShell || t.preset?.shellType === "chrysanthemum_tadpole_burst" || t.shellType === "chrysanthemum_tadpole_burst");
		if (Array.isArray(t.preset?.effects) && (t.preset.effects.includes("tadpole-flurry") || t.preset.effects.includes("tadpole_flurry")) || Array.isArray(t.effects) && (t.effects.includes("tadpole-flurry") || t.effects.includes("tadpole_flurry")), d) {
			let n = t.velocity ? t.velocity.clone() : null, r = n && n.lengthSq() > .001 ? n.clone().normalize() : new e.Vector3(0, 1, 0);
			this.triggerTadpoleBurstShell(u, t.color, t.preset, t.shellId, r, n), t.markBursted?.(), i.push(t), this.diagnostics.bursted += 1, this.emitDiagnostics();
			let a = Array.isArray(t.preset?.effects) && t.preset.effects.includes("no-burst") || !!t.preset?.["no-burst"], o = .35 + (Math.max(1, Math.min(6, t.preset?.shellSize ?? 1)) - 1) / 5 * .65;
			this.emitFireworkEvent("firework:burst", {
				shellId: t.shellId,
				shellType: "chrysanthemum_tadpole_burst",
				shapeType: t.shapeType ?? "sphere",
				effectType: "tadpole-flurry",
				effects: ["tadpole-flurry"],
				sound: t.preset?.sound || null,
				hasBurstSmoke: !1,
				burstSmoke: !1,
				hasCustomColor: !!t.preset?.hasCustomColor,
				hasCustomSmokeColor: !!(t.preset?.customSmokeColor && t.preset?.smokeColor),
				smokeColorHex: t.preset?.customSmokeColor && t.preset?.smokeColor ? new e.Color(t.preset.smokeColor).getHex() : void 0,
				noBurstSound: a || !!t.preset?.noBurstSound,
				colorHex: t.color.getHex(),
				position: {
					x: u.x,
					y: u.y,
					z: u.z
				},
				intensity: o,
				duration: 1.25 + o * 1.1
			});
			return;
		}
		if (this.isBouquetShell(t) || this.isBouquetShell(t.preset)) {
			let n = t.velocity ? t.velocity.clone() : null, r = n && n.lengthSq() > .001 ? n.clone().normalize() : new e.Vector3(0, 1, 0);
			this.triggerBouquetBurst(u, t.color, t.preset, t.shellId, r, n), t.markBursted?.(), i.push(t);
			let a = .35 + (Math.max(1, Math.min(6, t.preset?.shellSize ?? 1)) - 1) / 5 * .65, o = Array.isArray(t.preset?.effects) && t.preset.effects.includes("no-burst") || !!t.preset?.["no-burst"], s = !o && (Array.isArray(t.preset?.effects) && t.preset.effects.some((e) => (typeof e == "object" && e ? e.type || e.key : e) === "burst-smoke") || !!t.preset?.["burst-smoke"] || !!t.preset?.burstSmoke);
			this.emitFireworkEvent("firework:burst", {
				shellId: t.shellId,
				shellType: t.shellType ?? t.shape,
				shapeType: t.shapeType ?? t.shape,
				effectType: t.preset?.effectType ?? t.shape,
				effects: t.preset?.effects,
				hasBurstSmoke: s,
				burstSmoke: s,
				hasCustomColor: !!t.preset?.hasCustomColor,
				hasCustomSmokeColor: !!(t.preset?.customSmokeColor && t.preset?.smokeColor),
				smokeColorHex: t.preset?.customSmokeColor && t.preset?.smokeColor ? new e.Color(t.preset.smokeColor).getHex() : void 0,
				noBurstSound: o || !!t.preset?.noBurstSound,
				colorHex: t.color.getHex(),
				position: {
					x: u.x,
					y: u.y,
					z: u.z
				},
				intensity: a,
				duration: 1.25 + a * 1.1
			});
			return;
		}
		if (t.preset?.noBurst) {
			if (t.preset?.sparkleAtEnd) {
				let t = 8 + Math.floor(Math.random() * 5);
				for (let n = 0; n < t; n++) {
					let t = new e.Color(16777215), n = new e.Vector3((Math.random() - .5) * 6.5, -1 - Math.random() * 4.5, (Math.random() - .5) * 6.5);
					this.trailSystem.spawnEffectSpark(u, t, !0, n, Math.random() * 1e3, .45 + Math.random() * .35);
				}
			}
			t.markBursted?.(), i.push(t);
			return;
		}
		t.preset?.multiNested || t.preset?.preset === "multi_nested" || t.preset?.preset === "multiNested" || Array.isArray(t.preset?.stages) && t.preset.stages.length > 0 ? this.triggerMultiNestedBurst(u, t.color, t.preset, t.shellId) : this.createBurst(u, t.color, t.shapeType ?? t.shape, t.preset, t.shellId);
		let f = Math.max(1, Math.min(6, t.preset?.shellSize ?? 1)), m = .35 + (f - 1) / 5 * .65;
		t.markBursted?.(), i.push(t), this.diagnostics.bursted += 1, this.emitDiagnostics();
		let h = Array.isArray(t.preset?.effects) && t.preset.effects.includes("no-burst") || !!t.preset?.["no-burst"], g = Array.isArray(t.preset?.effects) && t.preset.effects.includes("ghost") || t.preset?.effectType === "ghost" || !!t.preset?.ghost, _ = !h && (Array.isArray(t.preset?.effects) && t.preset.effects.some((e) => (typeof e == "object" && e ? e.type || e.key : e) === "burst-smoke") || !!t.preset?.["burst-smoke"] || !!t.preset?.burstSmoke), v = Array.isArray(t.preset?.effects) && t.preset.effects.includes("strobe") || t.preset?.effectType === "strobe" || !!t.preset?.strobe, y = !!t.preset?.isDyingEmber, b = t.preset?.starLifeMultiplier !== void 0 && !isNaN(Number(t.preset.starLifeMultiplier)) ? Math.max(.01, Number(t.preset.starLifeMultiplier)) : 1;
		this.emitFireworkEvent("firework:burst", {
			shellId: t.shellId,
			shellType: t.shellType ?? t.shape,
			shapeType: t.shapeType ?? t.shape,
			effectType: t.preset?.effectType ?? t.shape,
			effects: t.preset?.effects,
			sound: t.preset?.sound || null,
			hasBurstSmoke: _,
			burstSmoke: _,
			hasCustomColor: !!t.preset?.hasCustomColor,
			hasCustomSmokeColor: !!(t.preset?.customSmokeColor && t.preset?.smokeColor),
			smokeColorHex: t.preset?.customSmokeColor && t.preset?.smokeColor ? new e.Color(t.preset.smokeColor).getHex() : void 0,
			noBurstSound: h || !!t.preset?.noBurstSound,
			colorHex: t.color.getHex(),
			color2Hex: t.color2 ? t.color2.getHex() : null,
			position: {
				x: u.x,
				y: u.y,
				z: u.z
			},
			burstRadius: 45 * (.75 + .25 * f),
			intensity: g ? 0 : m,
			duration: 1.25 + m * 1.1,
			particleLife: Pe * (y ? 2 : 1) * b,
			isStrobe: v
		});
	}
	updateBurstParticles(t) {
		let r = [], i = [];
		this.activeShellIdsSet.clear();
		for (let e = 0; e < this.burstParticles.length && (this.activeShellIdsSet.add(this.burstParticles[e].shellId), !(this.activeShellIdsSet.size > 8)); e++);
		let a = this.activeShellIdsSet.size > 8 ? 1.25 : 1;
		for (let o = 0; o < this.burstParticles.length; o++) {
			let s = this.burstParticles[o];
			if (s.age += t, s.age >= s.maxLife) {
				s.isNestedTrigger && i.push({
					position: s.position.clone(),
					color: s.color.clone(),
					shellId: s.shellId,
					strobe: !!s.preset?.strobe
				});
				continue;
			}
			let { gravityScale: c, dragCoefficient: l, emitSpark: u, spawnTrail: d, trailLife: f, trailIntensity: m, trailSpawnChance: g, spawnSmoke: _, smokeLife: v, smokeOpacity: y } = T.updateVelocity(s.velocity, s.particleIndex, t, s.age, s.maxLife, s.effectState);
			if (s.isCrossetteBranch) {
				let e = n.CROSSETTE;
				f = e?.trailLife ?? .3, m = e?.trailIntensity ?? .6, g = e?.trailSpawnChance ?? .4, _ = !1;
			}
			let b = s.crackleStart === void 0 ? s.maxLife * .65 : s.crackleStart, x = s.crackleEnd === void 0 ? b : s.crackleEnd;
			if (s.crackle && !s.isDyingEmber) {
				if (s.age >= b && s.age < x) Math.random() < .2 && typeof this.trailSystem?.spawnMicroCrackle == "function" && this.trailSystem.spawnMicroCrackle(s.position, s.baseColor);
				else if (s.age >= x && !s.crackleTriggered) {
					if (s.crackleTriggered = !0, Math.random() < .65 && typeof this.trailSystem?.spawnMicroCrackle == "function") {
						let e = s.position.clone(), t = s.baseColor.clone();
						this.trailSystem.spawnMicroCrackle(e, t), this.emitFireworkEvent("firework:crackle", {
							sound: s.preset?.sound || null,
							isSubBurst: !!(s.isSecondBurst || s.secondBurstDone),
							source: "burst-particle",
							position: {
								x: e.x,
								y: e.y,
								z: e.z
							}
						});
					}
					s.baseColor.setRGB(0, 0, 0);
				}
			}
			if (s.isCrossette && !s.crossetteSplitDone && s.age >= s.crossetteSplitTime && s.baseColor.r + s.baseColor.g + s.baseColor.b > .01) {
				s.crossetteSplitDone = !0;
				let e = s.velocity.length();
				e > .001 ? We.copy(s.velocity).divideScalar(e) : We.set(0, 1, 0), Math.abs(We.y) > .85 ? Ge.set(1, 0, 0) : Ge.set(0, 1, 0), Ke.crossVectors(We, Ge).normalize(), qe.crossVectors(We, Ke).normalize(), X[0].copy(Ke), X[1].copy(Ke).negate(), X[2].copy(qe), X[3].copy(qe).negate();
				let t = Math.max(.65, s.maxLife - s.age), n = !!s.preset?.noTrail || !!(s.hasNoTrail && s.noTrailStart === void 0) || T.isEffectActive(s, "no-trail") || s.effectType === "no-trail" || s.effectType === "notrail", i = A.createCrossetteBranches({
					parentParticle: s,
					branchDirs: X,
					speed: e,
					dir: We,
					splitOrigin: s.position,
					branchColor: s.baseColor,
					remainingLife: t,
					hasNoTrail: n
				});
				for (let e = 0; e < i.length; e++) r.push(i[e]);
				s.baseColor.setRGB(0, 0, 0), s.renderOpacity = 0, s.age = s.maxLife;
				continue;
			}
			s.isSecondBurst && !s.secondBurstDone && s.age >= s.secondBurstTime && s.baseColor.r + s.baseColor.g + s.baseColor.b > .01 && (s.secondBurstDone = !0, this.spawnSecondBurst(s, r), s.baseColor.setRGB(0, 0, 0), s.renderOpacity = 0);
			let S = s.maxLife > 0 ? s.age / s.maxLife : 1;
			if (s.lastVelocity) {
				let e = s.velocity.x - s.lastVelocity.x, t = s.velocity.y - s.lastVelocity.y, n = s.velocity.z - s.lastVelocity.z, r = Math.sqrt(e * e + t * t + n * n);
				if (r > 1.8) {
					let e = Math.min(1, (r - 1.8) * .16);
					s.frictionHeat = Math.min(1.5, (s.frictionHeat || 0) + e);
				}
			}
			let C = s.velocity.x, w = s.velocity.y, E = s.velocity.z, D = T.processErraticDart(s, t, S, c), O = s.dynamicsProfile ?? n.DYNAMICS_PROFILES?.standard, k = l === void 0 ? s.dragCoefficient ?? O?.baseDrag ?? J : l;
			if (O?.delayedGravity && !s.preset?.fixedGravity && l === void 0) {
				let t = O.gravityRampStart ?? .32, n = O.gravityRampFull ?? .55, r = O.minGravity ?? .05, i = r + (1 - r) * e.MathUtils.smoothstep(S, t, n);
				D *= i;
			}
			let j = s.velocity.length(), M;
			if (M = s.hasErraticDart && s.erraticDartTriggered ? Math.exp(-k * t) : 1 / (1 + k * (n.BURST?.quadraticDragScale ?? .17) * j * t), s.velocity.x *= M, s.velocity.y *= M, s.velocity.z *= M, s.isLongBurn || s.isDyingEmber) {
				let e = s.isLongBurn ? n.BURST?.longBurnGravityScale ?? .85 : 1.3;
				D *= e, s.velocity.multiplyScalar(s.isLongBurn ? .995 : .994);
			}
			if (s.isApexHang) {
				let r = n.BURST?.apexHangStart ?? .28, i = n.BURST?.apexHangEnd ?? .48, a = S >= r && S <= i ? n.BURST?.apexHangBrakeRate ?? 9.5 : n.BURST?.apexExpansionDrag ?? 3.8, o = Math.exp(-a * t);
				s.velocity.x *= o, s.velocity.y *= o, s.velocity.z *= o;
				let c = s.ejectionDir, l = s.initialSpeed ?? 0;
				if (c && l > .001) {
					let t = Math.max(0, s.velocity.dot(c)) / l, r = n.BURST?.apexGravityThreshold ?? .18, i = n.BURST?.apexHangGravityScale ?? .38;
					if (t > r) D = 0;
					else {
						let n = 1 - t / r;
						D = i * e.MathUtils.smoothstep(n, 0, 1);
					}
				} else {
					let t = n.BURST?.apexHangEnd ?? .48;
					if (S < t) D = 0;
					else {
						let r = Math.min(1, (S - t) / .18);
						D = (n.BURST?.apexHangGravityScale ?? .38) * e.MathUtils.smoothstep(r, 0, 1);
					}
				}
			}
			let N = S >= (n.BURST?.phaseApexEnd ?? .65), P = this.smokeSystem && this.smokeSystem.currentWind || h.currentWind;
			if (P) {
				let r = s.isLongBurn || s.isDyingEmber || s.isSlowBurst || s.effectType === "willow" || s.effectType === "willow-arch" || s.effectType === "falling-leaves" || s.effectType === "kamuro";
				if (r || N) {
					let i = n.BURST, a = i?.windCouplingScale ?? .25, o = s.isLongBurn ? i?.windInfluenceLongBurn ?? .65 * a : s.isDyingEmber ? i?.windInfluenceDyingEmber ?? .85 * a : r ? i?.windInfluenceFloating ?? .45 * a : i?.windInfluenceLatePhase ?? .56 * a, c = 1 - Math.exp(-o * t);
					s.velocity.x = e.MathUtils.lerp(s.velocity.x, P.x, c), s.velocity.z = e.MathUtils.lerp(s.velocity.z, P.z, c);
				}
			}
			if (s.velocity.y += ke * t * D, N) {
				let r = n.BURST?.apexHangTerminalVelocity ?? -7, i = s.isApexHang ? r : O?.terminalVelocity ?? (s.isLongBurn ? -10 : n.BURST?.terminalVelocity ?? -15);
				s.velocity.y < i && (s.velocity.y = e.MathUtils.lerp(s.velocity.y, i, t * 4.5));
			}
			let F = s.velocity.x - C, I = s.velocity.y - w, L = s.velocity.z - E, R = Math.sqrt(F * F + I * I + L * L);
			if (R > 1.8) {
				let e = Math.min(1, (R - 1.8) * .16);
				s.frictionHeat = Math.min(1.5, (s.frictionHeat || 0) + e);
			}
			if (s.frictionHeat > .001 ? s.frictionHeat *= Math.exp(-t * 12) : s.frictionHeat = 0, s.lastVelocity ||= new e.Vector3(), s.lastVelocity.set(s.velocity.x, s.velocity.y, s.velocity.z), s.prevPosition ? s.prevPosition.copy(s.position) : s.prevPosition = s.position.clone(), s.position.addScaledVector(s.velocity, t), s.position.y <= 0) {
				if (s.baseColor.r + s.baseColor.g + s.baseColor.b > .08 && s.age < s.maxLife * .95) {
					if (Math.random() < .35) {
						tt.set((Math.random() - .5) * .8, .6 + Math.random() * .8, (Math.random() - .5) * .8), et.set(s.position.x, .05, s.position.z);
						let e = {
							life: .7 + Math.random() * .5,
							scale: 1.8 + Math.random() * 1.2,
							growth: 2.2,
							drag: 2.8,
							buoyancy: .9,
							opacity: .12,
							color: it
						};
						this.smokeSystem ? this.smokeSystem.addSmokePoint(et, tt, e) : p.emit("smoke:spawn", {
							position: et.clone(),
							velocity: tt.clone(),
							options: e
						});
					}
					Math.random() < .25 && (nt.set((Math.random() - .5) * 3.5, 1.2 + Math.random() * 2, (Math.random() - .5) * 3.5), et.set(s.position.x, .05, s.position.z), rt.copy(s.baseColor).lerp(ft, .5), this.trailSystem?.spawnEffectSpark?.(et, rt, !1, nt, 0, .15 + Math.random() * .1));
				}
				continue;
			}
			u && s.baseColor.r + s.baseColor.g + s.baseColor.b > .01 && this.trailSystem?.spawnEffectSpark?.(s.position, He);
			let ee = s.isLongBurn ? O?.longBurnDissolveStart ?? n.BURST?.longBurnDissolveStart ?? .72 : O?.dissolveStart ?? Fe, z = S > ee ? (1 - (S - ee) / (1 - ee)) ** 2 : 1, te = !0, B = 1;
			if (s.effectType === "crysanthemum-spiral") {
				let e = Math.min(1, S / .65), t = s.spiralIndex ?? 0;
				if (te = t <= e, te) {
					let n = e - t;
					n < .08 && (B = 1 + (1 - n / .08) * .75);
				}
			} else if (s.effectType === "crysanthemum-spiral-v2") {
				if (s.isSpiralArm) {
					let e = Math.min(1, S / .52), t = s.spiralIndex ?? 0;
					if (te = t <= e, te) {
						let n = e - t;
						n < .08 && (B = 1 + (1 - n / .08) * .85);
					}
				} else if (te = S >= .52, te) {
					let e = S - .52;
					e < .1 && (B = 1 + (1 - e / .1) * .95);
				}
			}
			let ne = !0, re = 1, V = s.effectType === "sphere_rings_wave" || s.effectType === "sphere-rings-wave" || s.preset?.dynamicsType === "sphere_rings_wave" || s.preset?.dynamicsType === "sphere-rings-wave";
			if (V) {
				let e = s.ringIndex !== null && s.ringIndex !== void 0 ? s.ringIndex : 2, t = s.preset?.ringWaveMode || "equator-outward", n = .08;
				if (n = t === "pole-to-pole" ? .06 + e * .08 : .08 + Math.abs(e - 2) * .14, ne = S >= n, ne) {
					let e = S - n;
					e < .08 && (re = 1 + (1 - e / .08) * 1.5);
				}
			}
			let H = s.effectType === "crysanthemum-spiral" || s.effectType === "crysanthemum-spiral-v2", ie = s.effectWindows && s.effectWindows.ghost || Array.isArray(s.effects) && s.effects.some((e) => typeof e == "object" && !!e && (e.type || e.key) === "ghost"), ae = T.isEffectActive(s, "ghost"), U = ae || !ie && (s.effectType === "ghost" || Array.isArray(s.effects) && s.effects.includes("ghost") || Array.isArray(s.preset?.effects) && s.preset.effects.includes("ghost") || !!s.preset?.ghost || s.preset?.shellType === "ghost");
			s.effectType === "crysanthemum-cc" || Array.isArray(s.effects) && s.effects.includes("crysanthemum-cc") || Array.isArray(s.preset?.effects) && s.preset.effects.includes("crysanthemum-cc") || s.preset?.shellType;
			let oe = ae || !ie && U && S < .4, se = !!(s.effectWindows && s.effectWindows["ghost-flare"] || Array.isArray(s.effects) && s.effects.some((e) => typeof e == "object" && !!e && ["ghost-flare", "ghost_flare"].includes(e.type || e.key))), ce = T.isEffectActive(s, "ghost-flare"), W = se ? ce : s.effects?.includes("ghost-flare") || s.preset?.effects?.includes("ghost-flare") || !!(s.preset?.ghostFlare || s.preset?.["ghost-flare"]) || s.effectType === "ghost-kamuro", le = !1;
			if (W) {
				if (se && Array.isArray(s.effectWindows?.["ghost-flare"])) {
					let e = s.effectWindows["ghost-flare"].find((e) => s.age >= e.start && s.age <= e.end);
					if (e) {
						let t = Math.max(.001, e.end - e.start);
						le = (s.age - e.start) / t <= .45;
					}
				} else le = S <= .6;
			}
			let ue = s.effectWindows && s.effectWindows["no-trail"] || Array.isArray(s.effects) && s.effects.some((e) => typeof e == "object" && !!e && [
				"no-trail",
				"notrail",
				"noTrail"
			].includes(e.type || e.key)), G = T.isEffectActive(s, "no-trail") || !ue && !!s.preset?.noTrail || s.effectType === "no-trail" || s.effectType === "notrail", K = !!(s.effectWindows && (s.effectWindows.dark_phase || s.effectWindows["dark-phase"]) || Array.isArray(s.effects) && s.effects.some((e) => typeof e == "object" && !!e && [
				"dark_phase",
				"dark-phase",
				"darkPhase"
			].includes(e.type || e.key))), de = T.isEffectActive(s, "dark_phase") || T.isEffectActive(s, "dark-phase") || !K && !!(s.preset?.darkPhase || s.preset?.["dark-phase"] || s.preset?.dark_phase);
			if (d && (!H || te) && (!V || ne) && !le && !oe && !G && !de && s.baseColor.r + s.baseColor.g + s.baseColor.b > .01) {
				let t = s.effectState?.shapeType === "half-flash" && s.particleIndex >= s.totalParticleCount - 4, r = s.effectState?.shapeType === "split-flash" && s.particleIndex >= s.totalParticleCount - 5, i = s.effectState?.effectType === "comet-ring", a = n.BURST, o = n.SYSTEM?.trailAdaptiveThrottling, c = 0;
				if (o && o.enabled !== !1) {
					let e = o.startBurstCount ?? 1800, t = Math.max(e + 1, o.fullBurstCount ?? 7500), n = this.burstParticles.length;
					n > e && (c = Math.min(1, (n - e) / (t - e)));
				}
				let l = 1 - c * (1 - (o?.minSpawnChanceMultiplier ?? .42)), u = a?.defaultTrailSpawnChance ?? .95, d = t || r || i || H ? .95 : S < .65 ? u : .8, p = Number.isFinite(s.trailDensityScale) ? s.trailDensityScale : 1, h = Math.min(1, (g === void 0 ? d : g) * Math.min(2, p) * l);
				if (Math.random() < h * z) {
					let t = s.trailThick ? 1.45 : s.trailThin ? .55 : 1, n = (m ?? .25) * z * t, r = s.preset?.trailColor;
					if (r === "gold") lt.copy(ut);
					else if (typeof r == "string" && r.length > 0 && r !== "shell") {
						if (s._cachedTrailColorHex !== r) {
							s._cachedTrailColorObj ||= new e.Color();
							try {
								s._cachedTrailColorObj.set(r);
							} catch {
								s._cachedTrailColorObj.copy(s.baseColor);
							}
							s._cachedTrailColorHex = r;
						}
						lt.copy(s._cachedTrailColorObj);
					} else typeof r == "number" && Number.isFinite(r) ? lt.setHex(r) : lt.copy(s.baseColor);
					lt.multiplyScalar(n);
					let l = a?.trailLifeScaling || {}, u = l.thickScale ?? 1.25, d = l.thinScale ?? .65, p = l.jitterMin ?? .88, h = l.jitterRange ?? .24, _ = s.trailThick ? u : s.trailThin ? d : 1;
					s.trailLifeJitter === void 0 && (s.trailLifeJitter = p + Math.random() * h), s._burstTrailLifeRatio === void 0 && (s._burstTrailLifeRatio = Ue(s.maxLife, a));
					let v = (f || .8) * (.2 + .8 * z) * _ * s._burstTrailLifeRatio * s.trailLifeJitter;
					dt.copy(s.velocity).multiplyScalar(i ? .7 : .25);
					let y = i ? 0 : .8, b = i ? 1.2 : 1.6, x = s.prevPosition || s.position, S = x.distanceTo(s.position), C = g !== void 0 && g < .5, w = (a?.trailStride ?? .45) * (1 + c * ((o?.maxStrideMultiplier ?? 3.2) - 1)), T = a?.maxTrailSubSteps ?? 3, E = C ? 1 : Math.min(c > .45 ? 1 : c > .2 ? Math.min(2, T) : T, Math.max(1, Math.ceil(S / w)));
					for (let e = 1; e <= E; e++) {
						let t = e / E;
						at.lerpVectors(x, s.position, t), this.trailSystem?.spawnTrailParticle?.(at, lt, i ? 1 : v, !1, i ? v : null, .65, !1, dt, y, b);
					}
				}
			}
			if (s.hasTadpoleFlurry && !oe && s.baseColor.r + s.baseColor.g + s.baseColor.b > .01) {
				let e = s.tadpoleStart === void 0 ? s.maxLife * .18 : s.tadpoleStart, r = s.tadpoleEnd === void 0 ? s.maxLife * .85 : s.tadpoleEnd;
				if (s.age >= e && s.age <= r) {
					s.tadpoleArrowTimer = (s.tadpoleArrowTimer || 0) + t;
					let e = n.COMET_TADPOLE?.arrowInterval ?? .065;
					s.tadpoleArrowTimer >= e && (s.tadpoleArrowTimer = 0, this.spawnBurstParticleArrowSparks(s, z));
				}
				s.age >= r && !s.hasFlurried && (s.hasFlurried = !0, this.spawnBurstParticleFlurry(s, z));
			}
			if (s.hasErraticDart && s.erraticDartTriggered && s.baseColor.r + s.baseColor.g + s.baseColor.b > .01) {
				s.erraticDartTrailTimer = (s.erraticDartTrailTimer || 0) + t;
				let e = (n.ERRATIC_DART || {}).trailInterval ?? .032;
				s.erraticDartTrailTimer >= e && (s.erraticDartTrailTimer = 0, this.spawnErraticDartStreak(s, z));
			}
			let fe = n.SMOKE?.burstStarSmoke || {}, pe = s.burstSmokeLimit ?? fe.lifeRatioLimit ?? .24, q = s.hasBurstSmoke && s.isSmokeLeader && !s.isCrossetteBranch && (s.burstSmokeEnd === void 0 ? S <= pe : s.age >= (s.burstSmokeStart ?? 0) && s.age <= s.burstSmokeEnd);
			if ((_ || q) && s.baseColor.r + s.baseColor.g + s.baseColor.b > .01 && !n.SMOKE?.onlyBurstSmoke) {
				let t = .5;
				t = q ? S < .14 ? .95 : .72 : S < .12 ? 1 : S < .52 ? .85 : .85 * (1 - (S - .52) / .48);
				let r = fe.moduloHigh ?? 2, i = fe.moduloDefault ?? 3, a = this.smokeSystem && this.smokeSystem.quality === "high" ? r : i;
				if (s.particleIndex % a === 0 && Math.random() < t) {
					let t = new e.Color(15922681), r = s.preset?.customSmokeColor && s.preset?.smokeColor ? new e.Color(s.preset.smokeColor) : t, i = q ? fe.wakeVelocityRatio ?? .34 : .14, a = s.velocity.clone().multiplyScalar(i), o = n.SMOKE, c = v || (o.trailLifeMin + o.trailLifeMax) * .5, l = q ? fe.scaleMin ?? 5.8 : 2.8, u = q ? fe.scaleMax ?? 9.6 : 4.6, d = l + Math.random() * Math.max(.1, u - l), f = q ? fe.opacity ?? .15 : y || .15, m = q ? Math.max(.45, 1.15 - S * 1.6) : S < .15 ? 1.25 : 1, h = {
						category: q ? "burst" : "aerial",
						isNucleus: !1,
						skipSpawnMerge: !0,
						force: q,
						life: c * (.8 + .4 * Math.random()),
						scale: d,
						growth: q ? fe.growth ?? 2.2 : 2.8,
						drag: q ? fe.drag ?? 2.2 : 2.5,
						buoyancy: o.trailBuoyancy,
						opacity: f * z * m,
						color: r
					};
					this.smokeSystem ? this.smokeSystem.addSmokePoint(s.position, a, h) : p.emit("smoke:spawn", {
						position: s.position.clone(),
						velocity: a,
						options: h
					});
				}
			}
			if (s.hasSmokeTrail && s.isSmokeLeader && s.smokePuffCount < s.maxSmokePuffs && s.age >= (s.smokeTrailStart ?? 0) && s.age <= (s.smokeTrailEnd ?? 999)) {
				let e = n.BURST_SMOKE_TRAIL || {}, t = this.smokeSystem?.useGpuSimulation ? e.gpuStepDist ?? .5 : e.minStepDist ?? .75, r = typeof this.smokeSystem?.getOccupancyPressure == "function" ? this.smokeSystem.getOccupancyPressure("aerial") : 0, i = Math.max(0, (r - .65) / .35), a = (1 - Math.min(1, Math.max(0, s.age / Math.max(.1, s.maxLife)))) ** 1.75, o = t * (1 + i * 1.25) * (1 + (1 - a) * 1.4), c = 1 + i * .2, l = e.maxSubStepsPerFrame ?? 5, u = e.lateralJitter ?? .18, d = (t) => {
					s.smokePuffCount++;
					let n = e.lifeMin ?? 4.5, r = e.lifeMax ?? 7.5, i = (n + Math.random() * (r - n)) * (.65 + .35 * a);
					ot.copy(s.velocity).multiplyScalar(e.wakeVelocityRatio ?? .05), s.preset?.customSmokeColor && s.preset?.smokeColor ? st.set(s.preset.smokeColor) : st.copy(ct).lerp(s.baseColor || s.color, .18);
					let o = (e.baseScale ?? 6.2) * c * (.65 + .65 * a) * (.9 + Math.random() * .2), l = (e.opacity ?? .24) * (.18 + .82 * a), u = s.smokePuffCount % 3 == 1, d = {
						category: "aerial",
						isSmokeTrail: !0,
						isNucleus: u,
						isHazePromoter: u,
						nucleusBoost: e.nucleusBoost ?? 1.8,
						driftDelay: e.driftDelay ?? .22,
						life: i,
						scale: o,
						growth: e.growth ?? 1.65,
						drag: e.drag ?? 1.15,
						opacity: l,
						color: st
					};
					this.smokeSystem ? this.smokeSystem.spawnPuff(t, ot, d) : p.emit("smoke:puff", {
						position: t.clone(),
						velocity: ot.clone(),
						options: d
					});
				};
				if (!s.lastSmokePos) s.lastSmokePos = s.position.clone(), d(s.position);
				else {
					let e = s.position.distanceTo(s.lastSmokePos);
					if (e >= o) {
						let t = Math.max(0, s.maxSmokePuffs - s.smokePuffCount), n = Math.min(l, t, Math.floor(e / o));
						if (n > 0) {
							for (let e = 1; e <= n; e++) {
								let t = e / n;
								at.lerpVectors(s.lastSmokePos, s.position, t), u > 0 && (at.x += (Math.random() - .5) * u, at.y += (Math.random() - .5) * u, at.z += (Math.random() - .5) * u), d(at);
							}
							s.lastSmokePos.copy(s.position);
						}
					}
				}
			}
			if ((s.effectType === "sparking" || s.effectType === "sparkling-branch-comet" || s.effectType === "sparkle-trail" || s.effectType === "sparkle-apex") && S > .4 && s.baseColor.r + s.baseColor.g + s.baseColor.b > .01) {
				let t = .46 + s.particleIndex * 7 % 11 * .01;
				if (s.particleIndex % 2 == 0 && S > t) {
					let n = .42 * (1 - (S - t) / (1 - t)) ** 1.8;
					if (Math.random() < n) {
						let t = Math.random(), n;
						n = t < .52 ? new e.Color(16746496).lerp(new e.Color(16766720), Math.random()) : t < .82 ? new e.Color(16777215).lerp(new e.Color(16775885), Math.random()) : new e.Color(4473924);
						let r = new e.Vector3((Math.random() - .5) * 4.5, -3 - Math.random() * 5, (Math.random() - .5) * 4.5), i = Math.floor(s.particleIndex / 12) * 180, a = .3 + Math.random() * .25;
						this.trailSystem.spawnEffectSpark(s.position, n, Math.random() < .85, r, i, a);
					}
				}
			}
			if (s.effectType === "sparking-v2" && s.baseColor.r + s.baseColor.g + s.baseColor.b > .01) {
				let t = .38 * (1 - S) ** 1.8;
				if (Math.random() < t) {
					let t = Math.random(), n;
					n = t < .52 ? new e.Color(16746496).lerp(new e.Color(16766720), Math.random()) : t < .82 ? new e.Color(16777215).lerp(new e.Color(16775885), Math.random()) : new e.Color(4473924);
					let r = new e.Vector3((Math.random() - .5) * 4.5, -3 - Math.random() * 5, (Math.random() - .5) * 4.5), i = Math.floor(s.particleIndex / 12) * 180, a = .3 + Math.random() * .25;
					this.trailSystem.spawnEffectSpark(s.position, n, Math.random() < .85, r, i, a);
				}
			}
			let me = s.heightProfile ?? {
				sizeMultiplier: 1,
				brightnessMultiplier: 1
			}, he = Math.min(Math.max(.82 + (me.brightnessMultiplier - 1) * .24, .72), 1.15), ge = he;
			s.isSecondBurstChild && (ge *= .85);
			let _e = s.dissolveThreshold === void 0 ? s.hasCascadeWave ? n.CASCADE_WAVE?.dissolveStart ?? .92 : s.isLongBurn ? O?.longBurnDissolveStart ?? n.BURST?.longBurnDissolveStart ?? .72 : O?.dissolveStart ?? Fe : s.dissolveThreshold, ve = s.attenuationStart === void 0 ? s.hasCascadeWave ? n.CASCADE_WAVE?.attenuationStart ?? .75 : O?.attenuationStart ?? n.BURST?.attenuationStart ?? .35 : s.attenuationStart;
			if (S > ve && S <= _e) {
				let e = (S - ve) / (_e - ve);
				ge *= 1 - e * .15;
			} else if (S > _e) {
				let t = e.MathUtils.clamp((S - _e) / (1 - _e), 0, 1), n = s.fadeExp === void 0 ? s.hasCascadeWave ? 1.5 : O?.dissolveExponent ?? ze : s.fadeExp, r = s.minDissolveFloor === void 0 ? s.hasCascadeWave ? 0 : .08 : s.minDissolveFloor;
				ge = Math.max((1 - t) ** n * (he * .85), (1 - t) * r);
			}
			if (s.hasErraticDart && s.erraticDartTriggered) {
				let e = n.ERRATIC_DART?.boostLifeDuration ?? .95, t = (s.maxLife - s.age) / e;
				ge = t > .12 ? Math.max(ge, .98) : Math.max(0, t / .12);
			}
			let ye = s.effectType;
			if (Array.isArray(s.effects)) {
				for (let e of s.effects) if (T.effectsRegistry.has(e) && typeof T.effectsRegistry.get(e)?.materialOpacity == "function") {
					ye = e;
					break;
				}
			}
			let be = T.materialOpacity(ye, s.age, s.maxLife, ge);
			Qe.strobeFreqMultiplier = a, Qe.isSpiralIgnited = te, Qe.spiralFlashBonus = B, Qe.isRingIgnited = ne, Qe.ringFlashBonus = re, Qe.hasGhostFlare = W, Qe.profile = O, T.resolveParticleColor(s, S, Qe, $e);
			let xe = s.brightnessVariance ?? 1;
			s.color.setRGB($e.r * xe, $e.g * xe, $e.b * xe);
			let Se = s.preset?.particleSize ?? Be, Ce = Se;
			if (U) {
				if (ie ? ae : S < .4) Ce = 0;
				else if (!ie && S < .48) {
					let t = (S - .4) / .08;
					Ce = Se * e.MathUtils.lerp(0, 1, t);
				}
			} else if (V && !ne) Ce = 0;
			else {
				let t = 1;
				if (s.hasErraticDart && s.erraticDartTriggered) t = 1;
				else if (S < .12) {
					let n = .035;
					if (S < n) {
						let r = S / n;
						t = e.MathUtils.lerp(.82, 1.25, e.MathUtils.smoothstep(r, 0, 1));
					} else t = 1.25 - (S - n) / .08499999999999999 * .25;
				} else S > ve && (t = 1 - (S - ve) / (1 - ve) * .45);
				let n = 1 + Math.min(.25, (s.frictionHeat || 0) * .2);
				Ce = Se * t * n;
			}
			if (s.hasTerminalFlare && S >= s.terminalFlareTriggerRatio) {
				let t = (S - s.terminalFlareTriggerRatio) / Math.max(.01, s.terminalFlareDuration);
				if (t >= 0 && t <= 1) {
					let n = t < .25 ? t / .25 : Math.max(0, (1 - t) / .75);
					if (n > 0) {
						let t = s.terminalFlareTargetColor || (s.terminalFlareColor && s.terminalFlareColor !== "random" ? new e.Color(s.terminalFlareColor) : new e.Color(1, 1, 1)), r = Math.min(1, n * 1.25);
						s.color.r = e.MathUtils.lerp(s.color.r, t.r, r), s.color.g = e.MathUtils.lerp(s.color.g, t.g, r), s.color.b = e.MathUtils.lerp(s.color.b, t.b, r);
						let i = Math.max(1.25, he) * s.terminalFlareIntensity;
						be = e.MathUtils.lerp(be, i, n);
						let a = Se * s.terminalFlareSizeMultiplier;
						Ce = e.MathUtils.lerp(Ce, a, n);
					}
				} else t > 1 && (be = 0, Ce = 0);
			}
			let we = T.isEffectActive(s, "dark_phase") || T.isEffectActive(s, "dark-phase") || !K && !!(s.preset?.darkPhase || s.preset?.["dark-phase"] || s.preset?.dark_phase), Te = !!(s.effectWindows && (s.effectWindows.sync_strobe || s.effectWindows["sync-strobe"]) || Array.isArray(s.effects) && s.effects.some((e) => typeof e == "object" && !!e && [
				"sync_strobe",
				"sync-strobe",
				"syncStrobe"
			].includes(e.type || e.key))), Ee = T.isEffectActive(s, "sync_strobe") || T.isEffectActive(s, "sync-strobe") || !Te && !!(s.preset?.syncStrobe || s.preset?.["sync-strobe"] || s.preset?.sync_strobe), De = !1;
			if (Ee) {
				let e = s.age * 1e3, t = 140 * a;
				De = Math.floor(e / t) % 3 == 0;
			}
			(we || Ee && !De) && (Ce = 0, be = 0);
			let Oe = s.sizeVariance ?? 1;
			s.renderSize = Math.min(Ve, Ce * Oe), s.renderOpacity = be, r.push(s);
		}
		if (this.burstParticles = r, i.length > 0) {
			let e = i[0];
			this.emitFireworkEvent("firework:crackle", {
				sound: e.preset?.sound || null,
				position: {
					x: e.position.x,
					y: e.position.y,
					z: e.position.z
				}
			});
			for (let e = 0; e < i.length; e++) {
				let t = i[e], n = {
					shellType: "crysanthemumNestedChild",
					shapeType: "sphere",
					effectType: "standard",
					dynamicsType: "standard",
					effects: [],
					shellSize: .55,
					particleSize: 18,
					starLife: 350,
					particleCountMultiplier: .1,
					isNestedChild: !0,
					crackle: !1,
					strobe: t.strobe
				};
				this.createBurst(t.position, t.color, "sphere", n, t.shellId + "-nested-child-" + e);
			}
		}
		let o = Math.min(this.burstParticles.length, this.maxBurstParticles, this.allocatedMaxBurstParticles), s = .038;
		for (let t = 0; t < o; t++) {
			let n = this.burstParticles[t];
			n.hasNoHead && (n.renderSize = 0, n.renderOpacity = 0), this.burstPositionsArray[t * 3] = n.position.x, this.burstPositionsArray[t * 3 + 1] = n.position.y, this.burstPositionsArray[t * 3 + 2] = n.position.z, this.burstColorsArray[t * 3] = n.color.r, this.burstColorsArray[t * 3 + 1] = n.color.g, this.burstColorsArray[t * 3 + 2] = n.color.b, this.burstSizesArray[t] = n.renderSize, this.burstOpacitiesArray[t] = n.renderOpacity;
			let r = t * 6, i = r + 3;
			this.burstLinePositionsArray[r] = n.position.x, this.burstLinePositionsArray[r + 1] = n.position.y, this.burstLinePositionsArray[r + 2] = n.position.z;
			let a = n.velocity?.x || 0, o = n.velocity?.y || 0, c = n.velocity?.z || 0, l = a * s, u = o * s, d = c * s, f = l * l + u * u + d * d;
			if (f > 6.25) {
				let e = 2.5 / Math.sqrt(f);
				l *= e, u *= e, d *= e;
			}
			this.burstLinePositionsArray[i] = n.position.x - l, this.burstLinePositionsArray[i + 1] = n.position.y - u, this.burstLinePositionsArray[i + 2] = n.position.z - d;
			let p = n.renderOpacity ?? 1;
			p > .001 && (n.renderSize || 0) > .001 && n.color.r + n.color.g + n.color.b > .001 ? (this.burstLineColorsArray[r] = e.MathUtils.lerp(n.color.r, 1, .65) * p, this.burstLineColorsArray[r + 1] = e.MathUtils.lerp(n.color.g, 1, .65) * p, this.burstLineColorsArray[r + 2] = e.MathUtils.lerp(n.color.b, 1, .65) * p, this.burstLineColorsArray[i] = n.color.r * p * .15, this.burstLineColorsArray[i + 1] = n.color.g * p * .15, this.burstLineColorsArray[i + 2] = n.color.b * p * .15) : (this.burstLineColorsArray[r] = 0, this.burstLineColorsArray[r + 1] = 0, this.burstLineColorsArray[r + 2] = 0, this.burstLineColorsArray[i] = 0, this.burstLineColorsArray[i + 1] = 0, this.burstLineColorsArray[i + 2] = 0);
		}
		o > 0 ? (this.burstPositionsAttr.needsUpdate = !0, this.burstColorsAttr.needsUpdate = !0, this.burstSizesAttr.needsUpdate = !0, this.burstOpacitiesAttr.needsUpdate = !0, this.burstPositionsAttr.updateRange && (this.burstPositionsAttr.updateRange.offset = 0, this.burstPositionsAttr.updateRange.count = o * 3), this.burstColorsAttr.updateRange && (this.burstColorsAttr.updateRange.offset = 0, this.burstColorsAttr.updateRange.count = o * 3), this.burstSizesAttr.updateRange && (this.burstSizesAttr.updateRange.offset = 0, this.burstSizesAttr.updateRange.count = o), this.burstOpacitiesAttr.updateRange && (this.burstOpacitiesAttr.updateRange.offset = 0, this.burstOpacitiesAttr.updateRange.count = o), this.globalBurstGeometry.setDrawRange(0, o), this.burstLinesPositionsAttr.needsUpdate = !0, this.burstLinesColorsAttr.needsUpdate = !0, this.burstLinesPositionsAttr.updateRange && (this.burstLinesPositionsAttr.updateRange.offset = 0, this.burstLinesPositionsAttr.updateRange.count = o * 6), this.burstLinesColorsAttr.updateRange && (this.burstLinesColorsAttr.updateRange.offset = 0, this.burstLinesColorsAttr.updateRange.count = o * 6), this.burstLinesGeometry.setDrawRange(0, o * 2)) : (this.globalBurstGeometry.setDrawRange(0, 0), this.burstLinesGeometry.setDrawRange(0, 0));
	}
	clear() {
		this.activeFireworks = [], this.instancedShellRenderer.update([]), this.burstParticles = [], this.scheduledBursts = [], this.updateBurstParticles(0);
	}
	destroy() {
		this.clear();
		for (let e of this.eventSubscriptions) typeof e == "function" && e();
		this.eventSubscriptions.length = 0, this.burstLines && (this.scene && this.scene.remove(this.burstLines), this.burstLinesGeometry?.dispose(), this.burstLinesMaterial?.dispose());
	}
	burstAll() {
		let e = this.activeFireworks.filter((e) => e.type === "shell" && e.state === le.STATE.LAUNCHING);
		for (let t of e) t.velocity.y = -1;
	}
	update(e) {
		if (this.autoLaunchEnabled && (this.autoLaunchTimer += e, this.autoLaunchTimer >= this.autoLaunchInterval && (this.launchRandom(null, { sectorId: "center" }), this.autoLaunchTimer = 0)), this.scheduledBursts && this.scheduledBursts.length > 0) for (let t = this.scheduledBursts.length - 1; t >= 0; t--) {
			let n = this.scheduledBursts[t];
			n.timeRemaining -= e, n.timeRemaining <= 0 && (this.createBurst(n.position, n.color, n.shape, n.preset, n.shellId), this.scheduledBursts.splice(t, 1));
		}
		let t = [];
		for (let n of this.activeFireworks) n.type === "shell" && this.handleShellUpdate(n, e, t);
		this.activeFireworks = this.activeFireworks.filter((e) => !t.includes(e));
		let n = this.activeFireworks.filter((e) => e.type === "shell");
		this.instancedShellRenderer.update(n), this.updateBurstParticles(e), this.updateSmokeParticleLights(n, e);
	}
	updateSmokeParticleLights(e = [], t = 0) {
		if (!this.smokeSystem || typeof this.smokeSystem.setParticleLights != "function") return;
		let r = n.SMOKE?.macroCanopy?.particleLighting;
		if (r?.enabled === !1 || !this.smokeSystem.macroClouds || this.smokeSystem.macroClouds.length === 0) {
			this.smokeSystem.setParticleLights([], t);
			return;
		}
		let i = Math.min(8, r?.maxLights ?? 8);
		this._scratchSmokeParticleLights || (this._scratchSmokeParticleLights = Array.from({ length: 8 }, () => ({
			x: 0,
			y: 0,
			z: 0,
			radius: 0,
			r: 1,
			g: 1,
			b: 1,
			intensity: 0
		})), this._scratchBurstClusters = Array.from({ length: 8 }, () => ({
			key: null,
			sumX: 0,
			sumY: 0,
			sumZ: 0,
			sumR: 0,
			sumG: 0,
			sumB: 0,
			sumWeight: 0,
			count: 0
		})), this._scratchSmokeLightsOut = []);
		let a = this._scratchSmokeParticleLights, o = this._scratchSmokeLightsOut;
		o.length = 0;
		let s = 0, c = r?.launchLightRadius ?? 72, l = r?.launchLightIntensity ?? 1.55, u = r?.burstClusterRadius ?? 95, d = r?.burstClusterIntensity ?? 1.35;
		for (let t = 0; t < e.length && s < i; t++) {
			let n = e[t];
			if (!n || !n.mesh || !n.mesh.position) continue;
			let r = a[s++];
			r.x = n.mesh.position.x, r.y = n.mesh.position.y, r.z = n.mesh.position.z, r.radius = c, n.color ? (r.r = Math.max(.25, n.color.r), r.g = Math.max(.25, n.color.g), r.b = Math.max(.25, n.color.b)) : (r.r = 1, r.g = .85, r.b = .55), r.intensity = l, o.push(r);
		}
		let f = this.burstParticles.length;
		if (f > 0 && s < i) {
			let e = i - s, t = this._scratchBurstClusters, n = 0, r = Math.max(1, Math.floor(f / 160));
			for (let i = 0; i < f; i += r) {
				let r = this.burstParticles[i];
				if (!r || !r.position || r.age >= r.maxLife) continue;
				let a = 1 - Math.min(1, r.age / Math.max(.05, r.maxLife));
				if (a <= .08) continue;
				let o = r.color || r.baseColor;
				if (!o || o.r + o.g + o.b <= .05) continue;
				let s = r.shellId ?? "default", c = null;
				for (let e = 0; e < n; e++) if (t[e].key === s) {
					c = t[e];
					break;
				}
				if (!c) {
					if (n >= e) continue;
					c = t[n++], c.key = s, c.sumX = 0, c.sumY = 0, c.sumZ = 0, c.sumR = 0, c.sumG = 0, c.sumB = 0, c.sumWeight = 0, c.count = 0;
				}
				let l = Math.sqrt(a);
				c.sumX += r.position.x * l, c.sumY += r.position.y * l, c.sumZ += r.position.z * l, c.sumR += Math.min(1, o.r) * l, c.sumG += Math.min(1, o.g) * l, c.sumB += Math.min(1, o.b) * l, c.sumWeight += l, c.count += 1;
			}
			for (let e = 0; e < n && s < i; e++) {
				let n = t[e];
				if (n.sumWeight <= .001) continue;
				let r = 1 / n.sumWeight, i = a[s++];
				i.x = n.sumX * r, i.y = n.sumY * r, i.z = n.sumZ * r, i.radius = u, i.r = n.sumR * r, i.g = n.sumG * r, i.b = n.sumB * r, i.intensity = d * Math.min(1, n.sumWeight / Math.max(1, n.count)), o.push(i);
			}
		}
		this.smokeSystem.setParticleLights(o, t);
	}
}, mt = n.GRAVITY, ht = new e.Color(16766720), gt = new e.Color(16766842), _t = new e.Color();
n.SYSTEM.maxTrailParticles;
var vt = class {
	constructor(t, r = {}) {
		this.scene = t, this.trailParticles = [], this.eventSubscriptions = [], this.particlePool = [], this.maxPoolSize = 1e5, this.currentTime = 0, this.windVector = new e.Vector3(0, 0, 0), this.windOverride = null, this.smokeSystem = r.smokeSystem || null;
		let i = n.SYSTEM.maxTrailParticles;
		this.allocatedMaxTrailParticles = Math.max(1e5, Math.round(i * 1.67)), this.maxTrailParticles = i;
		let a = typeof process < "u" && (process.env?.VITEST || process.env.NODE_ENV === "test") || typeof window > "u";
		this.useGpuSimulation = r.useGpuSimulation === void 0 ? !a : !!r.useGpuSimulation, this.gpuCursor = 0, this.gpuParticleCount = 0, this.gpuDirtyMin = -1, this.gpuDirtyMax = -1, this.gpuDirtyWrapped = !1, this.trailGeometry = new e.BufferGeometry(), this.positionsArray = new Float32Array(this.allocatedMaxTrailParticles * 3), this.velocitiesArray = new Float32Array(this.allocatedMaxTrailParticles * 3), this.colorsArray = new Float32Array(this.allocatedMaxTrailParticles * 4), this.baseColorsArray = new Float32Array(this.allocatedMaxTrailParticles * 4), this.paramsArray = new Float32Array(this.allocatedMaxTrailParticles * 4), this.effectParamsArray = new Float32Array(this.allocatedMaxTrailParticles * 4), this.paramsArray.fill(-999999), this.positionsAttr = new e.BufferAttribute(this.positionsArray, 3), this.positionsAttr.setUsage(e.DynamicDrawUsage), this.trailGeometry.setAttribute("position", this.positionsAttr), this.velocitiesAttr = new e.BufferAttribute(this.velocitiesArray, 3), this.velocitiesAttr.setUsage(e.DynamicDrawUsage), this.trailGeometry.setAttribute("aVelocity", this.velocitiesAttr), this.colorsAttr = new e.BufferAttribute(this.colorsArray, 4), this.colorsAttr.setUsage(e.DynamicDrawUsage), this.trailGeometry.setAttribute("color", this.colorsAttr), this.baseColorsAttr = new e.BufferAttribute(this.baseColorsArray, 4), this.baseColorsAttr.setUsage(e.DynamicDrawUsage), this.trailGeometry.setAttribute("aBaseColor", this.baseColorsAttr), this.paramsAttr = new e.BufferAttribute(this.paramsArray, 4), this.paramsAttr.setUsage(e.DynamicDrawUsage), this.trailGeometry.setAttribute("aParams", this.paramsAttr), this.effectParamsAttr = new e.BufferAttribute(this.effectParamsArray, 4), this.effectParamsAttr.setUsage(e.DynamicDrawUsage), this.trailGeometry.setAttribute("aEffectParams", this.effectParamsAttr), this.trailUniforms = {
			uEdgeSoftness: { value: d.post?.particleEdgeSoftness ?? .75 },
			uTime: { value: 0 },
			uGravity: { value: mt },
			uWind: { value: this.windVector },
			uGpuSim: { value: +!!this.useGpuSimulation }
		}, this.trailMaterial = new e.PointsMaterial({
			size: 8,
			color: 16777215,
			vertexColors: !0,
			transparent: !0,
			opacity: .95,
			depthWrite: !1,
			blending: e.AdditiveBlending
		}), this.trailMaterial.onBeforeCompile = (e) => {
			e.uniforms.uEdgeSoftness = this.trailUniforms.uEdgeSoftness, e.uniforms.uTime = this.trailUniforms.uTime, e.uniforms.uGravity = this.trailUniforms.uGravity, e.uniforms.uWind = this.trailUniforms.uWind, e.uniforms.uGpuSim = this.trailUniforms.uGpuSim, this.trailShader = e, e.vertexShader &&= "\n          attribute vec3 aVelocity;\n          attribute vec4 aBaseColor;\n          attribute vec4 aParams;\n          attribute vec4 aEffectParams;\n          uniform float uTime;\n          uniform float uGravity;\n          uniform vec3 uWind;\n          uniform float uGpuSim;\n          varying vec4 vGpuTrailColor;\n          varying float vGpuIsDead;\n        " + e.vertexShader.replace("#include <begin_vertex>", "\n          #include <begin_vertex>\n          vGpuIsDead = 0.0;\n          if (uGpuSim > 0.5) {\n            float birthTime = aParams.x;\n            float life = aParams.y;\n            float age = uTime - birthTime;\n\n            if (age < 0.0 || age >= life) {\n              transformed = vec3(0.0, -99999.0, 0.0);\n              vGpuTrailColor = vec4(0.0);\n              vGpuIsDead = 1.0;\n            } else {\n              float gravityScale = aParams.z;\n              float dragScale = aParams.w;\n              float k = max(0.001, 4.0 * dragScale);\n              float gEff = 0.5 * uGravity * gravityScale;\n              float dragFactor = (1.0 - exp(-k * age)) / k;\n\n              vec3 calculatedPos = position + aVelocity * dragFactor;\n              calculatedPos.y += (gEff / k) * (age - dragFactor);\n              calculatedPos += uWind * (age - dragFactor);\n\n              if (calculatedPos.y <= 0.0) {\n                transformed = vec3(0.0, -99999.0, 0.0);\n                vGpuTrailColor = vec4(0.0);\n                vGpuIsDead = 1.0;\n              } else {\n                transformed = calculatedPos;\n\n                float lifeRatio = clamp(age / life, 0.0, 1.0);\n                float invR = max(0.0, 1.0 - lifeRatio);\n                float mode = aEffectParams.x;\n\n                float decay = (mode == 3.0)\n                  ? pow(invR, 1.6)\n                  : (invR * invR * sqrt(invR));\n                float alphaBase = (mode == 3.0) ? 1.0 : 0.75;\n                float alpha = decay * aBaseColor.a * alphaBase;\n                vec3 c = aBaseColor.rgb;\n\n                if (mode == 0.0) {\n                  if (lifeRatio < 0.15) {\n                    float flashT = (1.0 - lifeRatio / 0.15) * 0.35;\n                    c.r += (max(c.r, 1.05) - c.r) * flashT;\n                    c.g += (max(c.g, 1.02) - c.g) * (flashT * 0.857);\n                    c.b += (max(c.b, 1.0) - c.b) * (flashT * 0.714);\n                  } else if (lifeRatio > 0.65) {\n                    float coolT = (lifeRatio - 0.65) / 0.35;\n                    c.r += (0.95 - c.r) * (coolT * 0.5);\n                    c.g += (0.38 - c.g) * (coolT * 0.6);\n                    c.b += (0.05 - c.b) * (coolT * 0.8);\n                  }\n                } else if (mode == 1.0) {\n                  float timeMs = uTime * 1000.0 + aEffectParams.y;\n                  float freq = max(1.0, aEffectParams.z);\n                  float duty = aEffectParams.w;\n                  float cycle = mod(timeMs, freq);\n                  if (cycle >= freq * duty) {\n                    alpha = 0.0;\n                  } else {\n                    c = vec3(1.0);\n                  }\n                } else if (mode == 2.0) {\n                  float timeMs = uTime * 1000.0 + aEffectParams.y;\n                  float speed = aEffectParams.z > 0.0 ? aEffectParams.z : 0.05;\n                  float sVal = 0.2 + 0.8 * abs(sin(timeMs * speed));\n                  alpha *= sVal;\n                  float blendFactor = 0.5 + 0.5 * sin(timeMs * speed);\n                  c = mix(c, vec3(1.0), blendFactor);\n                }\n\n                vGpuTrailColor = vec4(c, alpha);\n              }\n            }\n          } else {\n            vGpuTrailColor = vec4(1.0);\n          }\n          ").replace("gl_PointSize = size;", "\n          if (uGpuSim > 0.5 && vGpuIsDead > 0.5) {\n            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);\n            gl_PointSize = 0.0;\n          } else {\n            gl_PointSize = size;\n          }\n          "), e.fragmentShader &&= "\n          uniform float uEdgeSoftness;\n          uniform float uGpuSim;\n          varying vec4 vGpuTrailColor;\n        " + e.fragmentShader.replace("#include <color_fragment>", "\n          #include <color_fragment>\n          \n          vec2 coord = gl_PointCoord - vec2(0.5);\n          float dist = length(coord) * 2.0;\n          if (dist > uEdgeSoftness) discard;\n\n          vec3 baseRgb = (uGpuSim > 0.5) ? vGpuTrailColor.rgb : diffuseColor.rgb;\n          float baseAlpha = (uGpuSim > 0.5) ? vGpuTrailColor.a : diffuseColor.a;\n          if (baseAlpha <= 0.001) discard;\n\n          // Whiteness-Adaptive Optical Falloff for trail sparks\n          float lum = dot(baseRgb, vec3(0.2126, 0.7152, 0.0722));\n          float maxC = max(max(baseRgb.r, baseRgb.g), baseRgb.b);\n          float minC = min(min(baseRgb.r, baseRgb.g), baseRgb.b);\n          float sat = maxC > 0.001 ? (maxC - minC) / maxC : 0.0;\n          float whiteness = smoothstep(0.70, 0.98, lum) * (1.0 - smoothstep(0.05, 0.35, sat));\n          float edgeDamp = mix(1.0, 0.70, whiteness);\n\n          vec4 stop0 = vec4(1.0, 1.0, 1.0, 1.0);\n          vec4 stop1 = vec4(baseRgb, 0.3 * edgeDamp);\n          vec4 stop2 = vec4(baseRgb, 0.13 * edgeDamp);\n          vec4 stop3 = vec4(baseRgb, 0.0);\n          \n          float outerStart = min(0.32, uEdgeSoftness * 0.45);\n          vec4 gradientColor;\n          if (dist < 0.024) {\n              gradientColor = stop0;\n          } else if (dist < min(0.125, outerStart)) {\n              float t = (dist - 0.024) / max(0.001, min(0.125, outerStart) - 0.024);\n              gradientColor = mix(stop0, stop1, t);\n          } else if (dist < outerStart) {\n              float t = (dist - min(0.125, outerStart)) / max(0.001, outerStart - min(0.125, outerStart));\n              gradientColor = mix(stop1, stop2, t);\n          } else {\n              float t = (dist - outerStart) / max(0.001, uEdgeSoftness - outerStart);\n              gradientColor = mix(stop2, stop3, t);\n          }\n          \n          diffuseColor = vec4(gradientColor.rgb, gradientColor.a * baseAlpha);\n          ");
		}, this.trailPoints = new e.Points(this.trailGeometry, this.trailMaterial), this.trailPoints.frustumCulled = !1, this.trailPoints.layers.enable(1), this.scene.add(this.trailPoints), this.eventSubscriptions.push(p.on("firework:clear", () => this.clear()));
		let o = typeof localStorage < "u" && localStorage?.getItem && localStorage.getItem("graphics_quality") || "medium";
		this.setGraphicsQuality(o), this.eventSubscriptions.push(p.on("graphics:quality", (e) => this.setGraphicsQuality(e)));
	}
	setGpuSimulation(e) {
		this.useGpuSimulation = !!e, this.trailUniforms?.uGpuSim && (this.trailUniforms.uGpuSim.value = +!!this.useGpuSimulation), this.clear();
	}
	isGpuSimulationEnabled() {
		return this.useGpuSimulation;
	}
	markGpuIndexDirty(e) {
		this.gpuDirtyMin === -1 ? (this.gpuDirtyMin = e, this.gpuDirtyMax = e) : (e < this.gpuDirtyMin && (this.gpuDirtyMin = e), e > this.gpuDirtyMax && (this.gpuDirtyMax = e));
	}
	setParticleEdgeSoftness(e) {
		this.trailUniforms && this.trailUniforms.uEdgeSoftness && (this.trailUniforms.uEdgeSoftness.value = e);
	}
	getParticleEdgeSoftness() {
		return this.trailUniforms?.uEdgeSoftness?.value ?? d.post?.particleEdgeSoftness ?? .75;
	}
	setGraphicsQuality(e) {
		let t = n.SYSTEM.maxTrailParticles, r = n.SYSTEM.qualityMaxTrailParticles?.[e] ?? (e === "low" ? Math.round(t * .6) : t);
		this.maxTrailParticles = Math.min(this.allocatedMaxTrailParticles, r);
	}
	destroy() {
		for (let e of this.eventSubscriptions) e();
	}
	spawnTrailParticle(t, n, r = 1, i = !1, a = null, o = .65, s = !1, c = null, l = 1, u = 1, d = !1, f = null, p = !1) {
		p ? _t.copy(n) : Math.random() < .75 ? _t.copy(n).offsetHSL((Math.random() - .5) * .04, (Math.random() - .5) * .08, (Math.random() - .5) * .12) : _t.copy(ht);
		let m = c ? c.x : i ? 0 : (Math.random() - .5) * 5, h = c ? c.y : i ? 0 : (Math.random() - .5) * 5, g = c ? c.z : i ? 0 : (Math.random() - .5) * 5, _ = a === null ? (2 + Math.random() * 3) * r : a;
		if (this.useGpuSimulation) {
			let e = this.gpuCursor, n = e * 3, r = e * 4;
			this.positionsArray[n] = t.x, this.positionsArray[n + 1] = t.y, this.positionsArray[n + 2] = t.z, this.velocitiesArray[n] = m, this.velocitiesArray[n + 1] = h, this.velocitiesArray[n + 2] = g, this.baseColorsArray[r] = _t.r, this.baseColorsArray[r + 1] = _t.g, this.baseColorsArray[r + 2] = _t.b, this.baseColorsArray[r + 3] = o, this.paramsArray[r] = this.currentTime, this.paramsArray[r + 1] = _, this.paramsArray[r + 2] = l, this.paramsArray[r + 3] = u;
			let i = s ? 1 : d ? 2 : p ? 3 : 0, a = f === null ? Math.random() * 1e3 : f, c = 90 + Math.random() * 90, v = .25 + Math.random() * .2, y = .03 + Math.random() * .04;
			this.effectParamsArray[r] = i, this.effectParamsArray[r + 1] = a, this.effectParamsArray[r + 2] = s ? c : d ? y : 0, this.effectParamsArray[r + 3] = s ? v : 0, this.markGpuIndexDirty(e);
			let b = (this.gpuCursor + 1) % this.maxTrailParticles;
			b < this.gpuCursor && (this.gpuDirtyWrapped = !0), this.gpuCursor = b, this.gpuParticleCount < this.maxTrailParticles && this.gpuParticleCount++;
			return;
		}
		if (this.trailParticles.length >= this.maxTrailParticles) return;
		let v;
		this.particlePool.length > 0 ? (v = this.particlePool.pop(), v.position.set(t.x, t.y, t.z), v.velocity.set(m, h, g), v.color.copy(_t), v.life = _, v.age = 0, v.opacity = o, v.strobe = s, v.shimmer = d, v.exactColor = p, v.phase = f === null ? Math.random() * 1e3 : f, v.strobeFreq = 90 + Math.random() * 90, v.dutyRatio = .25 + Math.random() * .2, v.shimmerSpeed = .03 + Math.random() * .04, v.gravityScale = l, v.dragScale = u) : v = {
			position: new e.Vector3(t.x, t.y, t.z),
			velocity: new e.Vector3(m, h, g),
			color: _t.clone(),
			life: _,
			age: 0,
			opacity: o,
			strobe: s,
			shimmer: d,
			exactColor: p,
			phase: f === null ? Math.random() * 1e3 : f,
			strobeFreq: 90 + Math.random() * 90,
			dutyRatio: .25 + Math.random() * .2,
			shimmerSpeed: .03 + Math.random() * .04,
			gravityScale: l,
			dragScale: u
		}, this.trailParticles.push(v);
	}
	spawnEffectSpark(t, n, r = !1, i = null, a = null, o = null, s = !1) {
		let c = i ? i.x : (Math.random() - .5) * 6, l = i ? i.y : Math.random() * 5, u = i ? i.z : (Math.random() - .5) * 6, d = o === null ? 1.5 + Math.random() * 1.2 : o;
		if (this.useGpuSimulation) {
			let e = this.gpuCursor, i = e * 3, o = e * 4;
			this.positionsArray[i] = t.x, this.positionsArray[i + 1] = t.y, this.positionsArray[i + 2] = t.z, this.velocitiesArray[i] = c, this.velocitiesArray[i + 1] = l, this.velocitiesArray[i + 2] = u, this.baseColorsArray[o] = n.r, this.baseColorsArray[o + 1] = n.g, this.baseColorsArray[o + 2] = n.b, this.baseColorsArray[o + 3] = .65, this.paramsArray[o] = this.currentTime, this.paramsArray[o + 1] = d, this.paramsArray[o + 2] = 1, this.paramsArray[o + 3] = 1;
			let f = r ? 1 : s ? 2 : 0, p = a === null ? Math.random() * 1e3 : a, m = 90 + Math.random() * 90, h = .25 + Math.random() * .2, g = .03 + Math.random() * .04;
			this.effectParamsArray[o] = f, this.effectParamsArray[o + 1] = p, this.effectParamsArray[o + 2] = r ? m : s ? g : 0, this.effectParamsArray[o + 3] = r ? h : 0, this.markGpuIndexDirty(e);
			let _ = (this.gpuCursor + 1) % this.maxTrailParticles;
			_ < this.gpuCursor && (this.gpuDirtyWrapped = !0), this.gpuCursor = _, this.gpuParticleCount < this.maxTrailParticles && this.gpuParticleCount++;
			return;
		}
		if (this.trailParticles.length >= this.maxTrailParticles) return;
		let f;
		this.particlePool.length > 0 ? (f = this.particlePool.pop(), f.position.set(t.x, t.y, t.z), f.velocity.set(c, l, u), f.color.copy(n), f.life = d, f.age = 0, f.opacity = .65, f.strobe = r, f.shimmer = s, f.exactColor = !1, f.phase = a === null ? Math.random() * 1e3 : a, f.strobeFreq = 90 + Math.random() * 90, f.dutyRatio = .25 + Math.random() * .2, f.shimmerSpeed = .03 + Math.random() * .04, f.gravityScale = 1, f.dragScale = 1) : f = {
			position: new e.Vector3(t.x, t.y, t.z),
			velocity: new e.Vector3(c, l, u),
			color: n.clone(),
			life: d,
			age: 0,
			opacity: .65,
			strobe: r,
			shimmer: s,
			exactColor: !1,
			phase: a === null ? Math.random() * 1e3 : a,
			strobeFreq: 90 + Math.random() * 90,
			dutyRatio: .25 + Math.random() * .2,
			shimmerSpeed: .03 + Math.random() * .04,
			gravityScale: 1,
			dragScale: 1
		}, this.trailParticles.push(f);
	}
	spawnMicroCrackle(t, n) {
		let r = 12 + Math.floor(Math.random() * 4), i = n || gt;
		for (let n = 0; n < r; n++) {
			let n = Math.random(), r = Math.random(), a = n * 2 * Math.PI, o = Math.acos(2 * r - 1), s = Math.sin(o), c = (.5 + Math.random() * .5) * 14, l = s * Math.cos(a) * c, u = s * Math.sin(a) * c, d = Math.cos(o) * c, f = .8 + Math.random() * .4;
			if (this.useGpuSimulation) {
				let e = this.gpuCursor, n = e * 3, r = e * 4;
				this.positionsArray[n] = t.x, this.positionsArray[n + 1] = t.y, this.positionsArray[n + 2] = t.z, this.velocitiesArray[n] = l, this.velocitiesArray[n + 1] = u, this.velocitiesArray[n + 2] = d, this.baseColorsArray[r] = i.r, this.baseColorsArray[r + 1] = i.g, this.baseColorsArray[r + 2] = i.b, this.baseColorsArray[r + 3] = .75, this.paramsArray[r] = this.currentTime, this.paramsArray[r + 1] = f, this.paramsArray[r + 2] = 1, this.paramsArray[r + 3] = 1, this.effectParamsArray[r] = 0, this.effectParamsArray[r + 1] = 0, this.effectParamsArray[r + 2] = 0, this.effectParamsArray[r + 3] = 0, this.markGpuIndexDirty(e);
				let a = (this.gpuCursor + 1) % this.maxTrailParticles;
				a < this.gpuCursor && (this.gpuDirtyWrapped = !0), this.gpuCursor = a, this.gpuParticleCount < this.maxTrailParticles && this.gpuParticleCount++;
			} else {
				if (this.trailParticles.length >= this.maxTrailParticles) break;
				this.trailParticles.push({
					position: new e.Vector3(t.x, t.y, t.z),
					velocity: new e.Vector3(l, u, d),
					color: i.clone(),
					life: f,
					age: 0
				});
			}
		}
	}
	setWind(t) {
		t ? (this.windOverride ||= new e.Vector3(), this.windOverride.copy(t)) : this.windOverride = null;
	}
	getActiveWind() {
		let e = n.WIND?.trailWindScale ?? 1, t = this.windOverride || this.smokeSystem?.currentWind || h.currentWind;
		return t ? this.windVector.copy(t).multiplyScalar(e) : this.windVector.set(0, 0, 0), this.windVector;
	}
	update(e) {
		this.currentTime += e;
		let t = this.getActiveWind();
		if (this.useGpuSimulation) {
			if (this.trailUniforms?.uTime && (this.trailUniforms.uTime.value = this.currentTime), this.gpuDirtyMin !== -1) {
				let e = this.gpuDirtyWrapped ? 0 : this.gpuDirtyMin, t = this.gpuDirtyWrapped ? this.maxTrailParticles : this.gpuDirtyMax - this.gpuDirtyMin + 1;
				this.positionsAttr.needsUpdate = !0, this.velocitiesAttr.needsUpdate = !0, this.baseColorsAttr.needsUpdate = !0, this.paramsAttr.needsUpdate = !0, this.effectParamsAttr.needsUpdate = !0, this.positionsAttr.updateRange && (this.positionsAttr.updateRange.offset = e * 3, this.positionsAttr.updateRange.count = t * 3), this.velocitiesAttr.updateRange && (this.velocitiesAttr.updateRange.offset = e * 3, this.velocitiesAttr.updateRange.count = t * 3), this.baseColorsAttr.updateRange && (this.baseColorsAttr.updateRange.offset = e * 4, this.baseColorsAttr.updateRange.count = t * 4), this.paramsAttr.updateRange && (this.paramsAttr.updateRange.offset = e * 4, this.paramsAttr.updateRange.count = t * 4), this.effectParamsAttr.updateRange && (this.effectParamsAttr.updateRange.offset = e * 4, this.effectParamsAttr.updateRange.count = t * 4), this.gpuDirtyMin = -1, this.gpuDirtyMax = -1, this.gpuDirtyWrapped = !1;
			}
			this.trailGeometry.setDrawRange(0, this.gpuParticleCount);
			return;
		}
		let n = 0, r = performance.now(), i = e, a = t.x, o = t.y, s = t.z;
		for (let e = 0; e < this.trailParticles.length; e++) {
			let t = this.trailParticles[e], c = Math.max(.001, 4 * (t.dragScale ?? 1)), l = .5 * mt * (t.gravityScale ?? 1), u = Math.exp(-c * i), d = (1 - u) / c, f = i - d;
			if (t.position.x += t.velocity.x * d + a * f, t.position.y += t.velocity.y * d + o * f + l / c * f, t.position.z += t.velocity.z * d + s * f, t.velocity.x = a + (t.velocity.x - a) * u, t.velocity.y = o + (t.velocity.y - o) * u + l * d, t.velocity.z = s + (t.velocity.z - s) * u, t.age += i, t.position.y <= 0) this.particlePool.length < this.maxPoolSize && this.particlePool.push(t);
			else if (t.age < t.life) {
				if (n < this.maxTrailParticles) {
					let i = t.age / t.life, a = Math.max(0, 1 - i), o = t.exactColor ? 1 : .75, s = (t.exactColor ? a ** 1.6 : a * a * Math.sqrt(a)) * (t.opacity ?? .65) * o, c = t.color.r, l = t.color.g, u = t.color.b;
					if (!t.strobe && !t.shimmer && !t.exactColor) {
						if (i < .15) {
							let e = (1 - i / .15) * .35;
							c += (Math.max(c, 1.05) - c) * e, l += (Math.max(l, 1.02) - l) * (e * .857), u += (Math.max(u, 1) - u) * (e * .714);
						} else if (i > .65) {
							let e = (i - .65) / .35;
							c += (.95 - c) * (e * .5), l += (.38 - l) * (e * .6), u += (.05 - u) * (e * .8);
						}
					}
					if (t.strobe) {
						let e = r + (t.phase ?? 0), n = t.strobeFreq ?? 120;
						e % n < n * (t.dutyRatio ?? .35) ? (c = 1, l = 1, u = 1) : s = 0;
					} else if (t.shimmer) {
						let e = r + (t.phase ?? 0), n = t.shimmerSpeed ?? .05, i = .2 + .8 * Math.abs(Math.sin(e * n));
						s *= i;
						let a = .5 + .5 * Math.sin(e * n);
						c += (1 - c) * a, l += (1 - l) * a, u += (1 - u) * a;
					}
					let d = n * 3;
					this.positionsArray[d] = t.position.x, this.positionsArray[d + 1] = t.position.y, this.positionsArray[d + 2] = t.position.z;
					let f = n * 4;
					this.colorsArray[f] = c, this.colorsArray[f + 1] = l, this.colorsArray[f + 2] = u, this.colorsArray[f + 3] = s, e !== n && (this.trailParticles[n] = t), n++;
				}
			} else this.particlePool.length < this.maxPoolSize && this.particlePool.push(t);
		}
		this.trailParticles.length = n, n > 0 ? (this.positionsAttr.needsUpdate = !0, this.colorsAttr.needsUpdate = !0, this.positionsAttr.updateRange && (this.positionsAttr.updateRange.offset = 0, this.positionsAttr.updateRange.count = n * 3), this.colorsAttr.updateRange && (this.colorsAttr.updateRange.offset = 0, this.colorsAttr.updateRange.count = n * 4), this.trailGeometry.setDrawRange(0, n)) : this.trailGeometry.setDrawRange(0, 0);
	}
	clear() {
		if (this.gpuCursor = 0, this.gpuParticleCount = 0, this.gpuDirtyMin = -1, this.gpuDirtyMax = -1, this.gpuDirtyWrapped = !1, this.paramsArray && (this.paramsArray.fill(-999999), this.paramsAttr && (this.paramsAttr.needsUpdate = !0, this.paramsAttr.updateRange && (this.paramsAttr.updateRange.offset = 0, this.paramsAttr.updateRange.count = this.allocatedMaxTrailParticles * 4))), this.particlePool && this.trailParticles.length > 0) for (let e = 0; e < this.trailParticles.length; e++) this.particlePool.length < this.maxPoolSize && this.particlePool.push(this.trailParticles[e]);
		if (this.trailParticles = [], this.trailGeometry) {
			this.trailGeometry.setDrawRange(0, 0);
			let e = this.trailGeometry.getAttribute("position");
			e && (e.needsUpdate = !0);
		}
	}
}, yt = new e.Color(), bt = new e.Color(), Z = new e.Object3D(), xt = new e.Vector3(), St = new e.Color(0, 0, 0), Ct = class {
	constructor(t, n = 1200) {
		this.scene = t, this.maxComets = n, this.isAttached = !1;
		let r = Math.random;
		Math.random = () => .5;
		try {
			let t = new e.SphereGeometry(1, 8, 8), n = new e.MeshBasicMaterial({
				color: 16777215,
				transparent: !0,
				opacity: 1,
				depthWrite: !1,
				blending: e.AdditiveBlending,
				toneMapped: !1
			});
			this.coreMesh = new e.InstancedMesh(t, n, this.maxComets), this.coreMesh.frustumCulled = !1, this.coreMesh.instanceMatrix.setUsage(e.DynamicDrawUsage), this.coreMesh.instanceColor = new e.InstancedBufferAttribute(new Float32Array(this.maxComets * 3), 3), this.coreMesh.instanceColor.setUsage(e.DynamicDrawUsage), this.coreMesh.layers && typeof this.coreMesh.layers.enable == "function" && this.coreMesh.layers.enable(1);
			let r = new e.SphereGeometry(1, 8, 8), i = new e.MeshBasicMaterial({
				color: 16777215,
				transparent: !0,
				opacity: 1,
				depthWrite: !1,
				blending: e.AdditiveBlending,
				toneMapped: !1
			});
			this.innerMesh = new e.InstancedMesh(r, i, this.maxComets), this.innerMesh.frustumCulled = !1, this.innerMesh.instanceMatrix.setUsage(e.DynamicDrawUsage), this.innerMesh.instanceColor = new e.InstancedBufferAttribute(new Float32Array(this.maxComets * 3), 3), this.innerMesh.instanceColor.setUsage(e.DynamicDrawUsage), this.innerMesh.layers && typeof this.innerMesh.layers.enable == "function" && this.innerMesh.layers.enable(1), Z.position.set(0, -9999, 0), Z.scale.set(0, 0, 0), Z.updateMatrix();
			for (let e = 0; e < this.maxComets; e++) this.coreMesh.setMatrixAt(e, Z.matrix), this.coreMesh.setColorAt(e, St), this.innerMesh.setMatrixAt(e, Z.matrix), this.innerMesh.setColorAt(e, St);
			this.coreMesh.instanceMatrix.needsUpdate = !0, this.coreMesh.instanceColor && (this.coreMesh.instanceColor.needsUpdate = !0), this.innerMesh.instanceMatrix.needsUpdate = !0, this.innerMesh.instanceColor && (this.innerMesh.instanceColor.needsUpdate = !0), this.coreMesh.count = 0, this.innerMesh.count = 0;
		} finally {
			Math.random = r;
		}
	}
	update(e) {
		let t = 0, r = Array.isArray(e) ? e.length : 0;
		for (let i = 0; i < r && t < this.maxComets; i++) {
			let r = e[i];
			if (!r || r.state === "dead" || !r.coreMesh || r.coreMesh.isPoints) continue;
			let a = r.coreMesh.visible !== !1, o = r.coreMesh.material?.opacity ?? 1;
			if (!a || o <= .001) continue;
			Z.position.copy(r.mesh.position), Z.quaternion.copy(r.mesh.quaternion);
			let s = r.coreMesh.geometry?.parameters?.radius || 1;
			xt.set(s * r.coreMesh.scale.x * r.mesh.scale.x, s * r.coreMesh.scale.y * r.mesh.scale.y, s * r.coreMesh.scale.z * r.mesh.scale.z), Z.scale.copy(xt), Z.updateMatrix(), this.coreMesh.setMatrixAt(t, Z.matrix);
			let c = r.coreMesh.material?.color || r.coreColor;
			if (yt.copy(c).multiplyScalar(o), this.coreMesh.setColorAt(t, yt), r.innerMesh && r.innerMesh.visible !== !1) {
				let e = r.innerMesh.material?.opacity ?? 1, n = r.innerMesh.geometry?.parameters?.radius || 1;
				xt.set(n * r.innerMesh.scale.x * r.mesh.scale.x, n * r.innerMesh.scale.y * r.mesh.scale.y, n * r.innerMesh.scale.z * r.mesh.scale.z), Z.scale.copy(xt), Z.updateMatrix(), this.innerMesh.setMatrixAt(t, Z.matrix);
				let i = r.innerMesh.material?.color || St;
				bt.copy(i).multiplyScalar(e), this.innerMesh.setColorAt(t, bt);
			} else Z.scale.set(0, 0, 0), Z.updateMatrix(), this.innerMesh.setMatrixAt(t, Z.matrix), this.innerMesh.setColorAt(t, St);
			t++;
			let l = n.COMET_SPIRAL;
			if (r.isSpiralComet && r.ballisticPosition && l?.centerCoreEnabled !== !1 && t < this.maxComets) {
				let e = Math.max(.01, r.initialCoreOpacity || l?.headOpacity || .28), n = Math.max(0, Math.min(1, o / e)), i = Math.max(.01, r.shellSize ?? 1), a = (l?.centerCoreRadius ?? 1.92) * i, s = l?.centerCoreScaleX ?? .85, u = l?.centerCoreScaleY ?? 1.7;
				Z.position.copy(r.ballisticPosition), Z.quaternion.copy(r.mesh.quaternion), Z.scale.set(a * s, a * u, a * s), Z.updateMatrix(), this.coreMesh.setMatrixAt(t, Z.matrix), yt.copy(r.color || c).offsetHSL(0, .05, .3).multiplyScalar((l?.centerCoreBrightness ?? 9) * (l?.centerCoreOpacity ?? 1) * n), this.coreMesh.setColorAt(t, yt);
				let d = a * (l?.centerCoreInnerScale ?? .7);
				Z.scale.set(d * s, d * u, d * s), Z.updateMatrix(), this.innerMesh.setMatrixAt(t, Z.matrix), bt.setRGB(1, 1, 1).multiplyScalar((l?.centerCoreInnerBrightness ?? 12) * (l?.centerCoreInnerOpacity ?? 1) * n), this.innerMesh.setColorAt(t, bt), t++;
			}
		}
		this.coreMesh.count = t, this.innerMesh.count = t, t > 0 ? (!this.isAttached && this.scene && typeof this.scene.add == "function" && (this.scene.add(this.coreMesh), this.scene.add(this.innerMesh), this.isAttached = !0), this.coreMesh.instanceMatrix.needsUpdate = !0, this.coreMesh.instanceColor && (this.coreMesh.instanceColor.needsUpdate = !0), this.innerMesh.instanceMatrix.needsUpdate = !0, this.innerMesh.instanceColor && (this.innerMesh.instanceColor.needsUpdate = !0), this.coreMesh.visible = !0, this.innerMesh.visible = !0) : (this.isAttached && this.scene && typeof this.scene.remove == "function" && (this.scene.remove(this.coreMesh), this.scene.remove(this.innerMesh), this.isAttached = !1), this.coreMesh.visible = !1, this.innerMesh.visible = !1);
	}
	destroy() {
		this.isAttached && this.scene && typeof this.scene.remove == "function" && (this.scene.remove(this.coreMesh), this.scene.remove(this.innerMesh), this.isAttached = !1), this.coreMesh.geometry && this.coreMesh.geometry.dispose(), this.coreMesh.material && this.coreMesh.material.dispose(), this.innerMesh.geometry && this.innerMesh.geometry.dispose(), this.innerMesh.material && this.innerMesh.material.dispose();
	}
}, wt = [
	16766720,
	16729344,
	49151,
	16738740,
	8388564,
	9055202,
	16777215
], Tt = [
	[
		16719424,
		16742144,
		16765440,
		1096065,
		440020,
		9133302,
		16777215
	],
	[
		14222377,
		16347926,
		16498468,
		16777215
	],
	[
		1981066,
		165063,
		440020,
		3462041,
		16777215
	],
	[
		16007006,
		9133302,
		440020,
		16777215
	]
], Et = new e.Color(), Dt = new e.Color(), Ot = new e.Color(16769154), kt = new e.Color(16777215), At = new e.Color(7831696), jt = new e.Color(14542318);
function Mt(e, t) {
	let n = Math.max(0, Math.min(1, t)), r = e.length - 1, i = n * r, a = Math.min(Math.floor(i), r - 1), o = i - a;
	return Et.setHex(e[a]), Dt.setHex(e[a + 1]), Et.clone().lerp(Dt, o);
}
var Nt = new e.Vector3(), Pt = new e.Vector3(), Ft = new e.Vector3(), It = new e.Vector3(), Lt = new e.Vector3(), Rt = new e.Vector3(), Q = new e.Vector3(), zt = new e.Vector3(), Bt = new e.Vector3(), Vt = new e.Vector3(), Ht = new e.Vector3(), Ut = new e.Vector3(), Wt = new e.Vector3(), Gt = new e.Vector3(), Kt = new e.Color(), qt = new e.Color(15922680), Jt = new e.Color(), Yt = new e.Color(6710886), Xt = new e.Color(10057472);
function Zt(e, t = 1, r = Math.random) {
	let i = n.COMET_TRAIL_ORGANIC_FADE, a = i?.minLife ?? .04;
	if (!i || i.enabled === !1 || t <= 0 || e <= a) return e;
	let o = r(), s;
	if (o < (i.earlyFadeChance ?? .18)) {
		let e = i.earlyFadeMin ?? .35, t = i.earlyFadeMax ?? .65;
		s = e + r() * (t - e);
	} else if (o > 1 - (i.lingerChance ?? .14)) {
		let e = i.lingerMin ?? 1.35, t = i.lingerMax ?? 1.95;
		s = e + r() * (t - e);
	} else {
		let e = .5 * (r() + r()), t = i.jitterMin ?? .65;
		s = t + e * ((i.jitterMax ?? 1.35) - t);
	}
	let c = 1 + (s - 1) * t;
	return Math.max(a, e * c);
}
function Qt(e, t = 1, r = Math.random) {
	let i = n.COMET_TRAIL_ORGANIC_FADE;
	if (!i || i.enabled === !1 || t <= 0) return e;
	let a = (i.opacityVariance ?? .2) * Math.min(1.5, t), o = 1 + (r() * 2 - 1) * a;
	return Math.max(.02, Math.min(1, e * o));
}
var $t = class {
	constructor(e, t, n = null) {
		this.scene = e, this.trailSystem = t, this.smokeSystem = n, this.fireworkSystem = null, this.activeComets = [], this.pendingDetachedLaunches = [], this.simulationTime = 0, this.launchZone = u, this.shellPresetFactory = new ae(), this.instancedCometRenderer = new Ct(this.scene), this.eventSubscriptions = [], this.graphicsQualityMultiplier = 1, this.setGraphicsQuality(typeof localStorage < "u" && localStorage?.getItem && localStorage.getItem("graphics_quality") || "medium"), this.eventSubscriptions.push(p.on("graphics:quality", (e) => this.setGraphicsQuality(e)), p.on("firework:clear", () => this.clear()), p.on("comet:spawn", (e) => this.spawnComet(e)));
	}
	setGraphicsQuality(e) {
		this.graphicsQuality = e, this.graphicsQualityMultiplier = 1;
	}
	setSmokeSystem(e) {
		this.smokeSystem = e;
		for (let t = 0; t < this.activeComets.length; t++) this.activeComets[t].setSmokeSystem(e);
	}
	destroy() {
		this.clear();
		for (let e of this.eventSubscriptions) typeof e == "function" && e();
		this.eventSubscriptions.length = 0, this.instancedCometRenderer && this.instancedCometRenderer.destroy();
	}
	emitFireworkEvent(e, t) {
		p.emit(e, t);
	}
	spawnComet({ position: t, velocity: r, color: i, preset: a = null, spiral: s = null, lifetime: c = null }) {
		if (!t || !r) return null;
		let l = i instanceof e.Color ? i.clone() : new e.Color(i ?? 16777215);
		if ((a?.shellType === "comet_cluster_notrail" || a?.noTrail || Array.isArray(a?.effects) && a.effects.includes("no-trail")) && this.fireworkSystem && Array.isArray(this.fireworkSystem.burstParticles)) {
			let i = o(a || {}), s = {
				...a || {},
				fixedGravity: !0,
				gravityScale: .92,
				particleSize: a?.particleSize ?? 18
			}, c = A.resolveActiveEffectFlags({
				preset: s,
				effects: s.effects,
				dynamicsType: s.dynamicsType
			}), u = Math.max(.8, r.y / 30), d = Math.max(2.2, u + (.75 + Math.random() * .45)), f = Number.isFinite(i.starLifeMultiplier) ? i.starLifeMultiplier : 1, p = c.isLongBurn ? n.BURST?.longBurnMultiplier ?? 2.2 : 1, m = c.isApexHang ? 1.35 : 1, h = Number.isFinite(s._cascadePhaseDelay) ? s._cascadePhaseDelay : 0, g = d * f * p * m + h, _ = c.isGhostEffect ? "ghost" : c.isCCEffect ? "crysanthemum-cc" : s.dynamicsType || s.effectType || "crysanthemum-trail", v = !!(s.crackle || c.effectsList.includes("crackle") || _ === "crackle"), y = s._clusterEffectState || T.initialize(_, 1, s), b = Number.isInteger(s._clusterParticleIndex) ? s._clusterParticleIndex : 0, x = n.COMET_TADPOLE?.variance || {}, S = Math.random() < (x.wildDeflectionChance ?? .3) ? 1.8 + Math.random() * ((x.deflectionMax ?? 3.2) - 1.8) : (x.deflectionMin ?? .25) + Math.random() * .75, C = (x.sizeMin ?? .55) + Math.random() * ((x.sizeMax ?? 1.65) - (x.sizeMin ?? .55)), w = (x.densityMin ?? .5) + Math.random() * ((x.densityMax ?? 1.8) - (x.densityMin ?? .5)), E = c.isTadpoleFlurryShell && Math.random() < (n.COMET_TADPOLE?.burstActivationRatio ?? .35), D = c.isErraticDartShell && Math.random() < (n.ERRATIC_DART?.activationRatio ?? .4), O = s._secondBurstAssignment || null;
			if (!O && (s.secondBurst?.enabled || s.secondBurstEnabled)) {
				let e = V(s).childShells?.[0];
				e && (O = {
					childShell: e,
					timingRatio: typeof e.triggerTiming == "number" ? e.triggerTiming : .55
				});
			}
			let k = Number.isFinite(i.starSizeMultiplier) ? i.starSizeMultiplier : 1, j = Number.isFinite(i.shellSize) ? i.shellSize : 1, M = Number.isFinite(i.particleCountMultiplier) ? i.particleCountMultiplier : 1, N = Number(s.particleSize ?? 18) * k * j, P = s.secondColor ? new e.Color(s.secondColor) : null, F = s.cometTrail === "none", I = s.cometTrail === "smoke" || s.cometTrail === "smoke_trail" || !!s.flightSmoke, L = A.createParticle({
				position: t.clone(),
				velocity: r.clone(),
				color: l,
				baseColor: l,
				color2: P,
				maxLife: g,
				effectType: _,
				crackle: v,
				crackleTriggered: !1,
				preset: s,
				effectState: y,
				shellId: s._clusterShellId ?? Math.floor(Math.random() * 1e8),
				effects: Array.isArray(s.effects) ? s.effects : [],
				...F || I ? { hasNoTrail: !0 } : {},
				isLongBurn: c.isLongBurn,
				isApexHang: c.isApexHang,
				isSlowBurst: c.isSlowBurst,
				hasBurstSmoke: c.hasBurstSmoke,
				hasSmokeTrail: c.hasSmokeTrail || I,
				smokeTrailStartTime: s.smokeTrailStartTime,
				smokeTrailDuration: s.smokeTrailDuration,
				isCrossette: c.isCrossetteShell,
				crossetteSplitTime: g * (.45 + Math.random() * .15),
				crossetteSplitDone: !1,
				isSecondBurst: !!O,
				secondBurstConfig: O?.childShell || null,
				secondBurstTime: g * (O?.timingRatio ?? .55),
				secondBurstDone: !1,
				hasTadpoleFlurry: E,
				tadpoleColor: s.tadpoleColor || null,
				tadpoleFlurryColor: s.tadpoleFlurryColor || s.tadpoleColor || null,
				tadpoleArrowTimer: Math.random() * .065,
				tadpoleDeflectionScale: S,
				tadpoleSizeScale: C,
				tadpoleDensityScale: w,
				hasFlurried: !1,
				hasErraticDart: D,
				erraticDartTriggerRatio: (n.ERRATIC_DART?.triggerRatioMin ?? .7) + Math.random() * ((n.ERRATIC_DART?.triggerRatioMax ?? .76) - (n.ERRATIC_DART?.triggerRatioMin ?? .7)),
				erraticDartTriggered: !1,
				erraticDartTrailTimer: Math.random() * (n.ERRATIC_DART?.trailInterval ?? .032),
				erraticDartFlash: 1,
				erraticDartWigglePhase: Math.random() * Math.PI * 2,
				erraticDartWiggleFreq: (n.ERRATIC_DART?.wobbleFreq ?? 22) * (.85 + Math.random() * .3),
				erraticDartWiggleAmp: (n.ERRATIC_DART?.wobbleAmp ?? 26) * (.85 + Math.random() * .3),
				phaseDelay: h,
				hasCascadeWave: c.hasCascadeWave,
				hasTerminalFlare: c.hasTerminalFlare,
				terminalFlareTriggerRatio: s.terminalFlareTriggerRatio,
				terminalFlareDuration: s.terminalFlareDuration,
				terminalFlareIntensity: s.terminalFlareIntensity,
				terminalFlareSizeMultiplier: s.terminalFlareSizeMultiplier,
				terminalFlareColor: s.terminalFlareColor,
				renderSize: N,
				dragCoefficient: .22,
				gravityScale: .92,
				particleIndex: b,
				totalParticleCount: s.clusterCount ?? 28,
				smokeSystem: this.smokeSystem
			});
			return L.gravityScale = .92, L.trailDensityScale = M, L.trailThick = !!(s.thickTrail || s.cometTrail === "thick"), L.trailThin = !!(s.thinTrail || s.cometTrail === "thin"), this.fireworkSystem.burstParticles.push(L), L;
		}
		let u = new we({
			position: t.clone(),
			velocity: r.clone(),
			color: l,
			preset: a,
			spiral: s,
			lifetime: c
		});
		return u.mesh.traverse((e) => {
			e.layers.enable(1);
		}), u.coreMesh?.isPoints && this.scene.add(u.mesh), this.smokeSystem && u.setSmokeSystem(this.smokeSystem), this.activeComets.push(u), u;
	}
	launchRandom(t = null, r = {}) {
		let { ratioX: i, ratioY: a, ratioZ: s, launchRatioX: c, targetRatioX: l, targetRatioY: u, isTargetedTrajectory: d, sectorId: f = "center", angleOffset: p, color: m, effectOverrides: h, spiral: g } = r, _ = t;
		typeof t == "string" ? _ = this.shellPresetFactory.createPresetByKey(t) : t === null && (_ = this.shellPresetFactory.createPresetByKey("comet_cluster"));
		let v = _;
		h && typeof h == "object" && (v = {
			..._ || {},
			...h
		});
		let b = o(v || {}), x = Number.isFinite(b.shellSize) ? b.shellSize : 1, S = h && h.particleCountMultiplier !== void 0 && Number.isFinite(b.particleCountMultiplier) ? b.particleCountMultiplier : 1, C = h && h.starLifeMultiplier !== void 0 && Number.isFinite(b.starLifeMultiplier) ? b.starLifeMultiplier : 1;
		v = {
			...v || {},
			shellSize: x,
			particleCountMultiplier: S,
			starLifeMultiplier: C
		};
		let w = g || h?.spiral || v?.spiral || null, E = v?.clusterCount ?? 1, D = E > 1 ? Math.max(1, Math.round(E * S * this.graphicsQualityMultiplier)) : 1, O = c === void 0 ? i : c, k = this.resolveLaunchPosition(O, s, f), j = m ? new e.Color(m) : new e.Color(wt[Math.floor(Math.random() * wt.length)]);
		if (v?.shellType === "comet_cluster_cc" && this.preset?.secondColor) {
			let e = j.getHex();
			v.secondColor = {
				16777215: 16729344,
				16766720: 49151,
				16729344: 8388564,
				49151: 16738740,
				16738740: 8388564,
				8388564: 9055202,
				9055202: 16766720
			}[e] || 16777215;
		}
		let M = !!(v?.strobe || Array.isArray(v?.effects) && (v.effects.includes("strobe") || v.effects.includes("white-strobe") || v.effects.includes("glitter-strobe"))), N = M ? Math.max(1, Math.min(3, Math.round(D * .3))) : 0, P = !!v?.isCascade || v?.shellType === "comet_cluster_cascade", F = P && !m ? Tt[Math.floor(Math.random() * Tt.length)] : null, I = !P && D > 1 && !!(v?.shellType === "comet_cluster_detached" || v?.detachedTrail || ["detached", "detached-trail"].includes(v?.cometTrail)), L = I && (v?.shapeType === "text_word" || v?.shape === "text_word"), R = null;
		if (L) {
			let e = n.COMET_DETACHED_TEXT || {}, t = y(v?.textWord || v?.word || e.defaultWord || "HELLO", {
				scale: v?.textScale ?? e.defaultScale ?? .38,
				letterSpacing: v?.letterSpacing ?? e.defaultLetterSpacing ?? 1.5
			});
			if (t.length > 0) {
				let n = Math.max(1, Math.round((e.maxPoints ?? 240) * S * this.graphicsQualityMultiplier)), r = S < 1 ? Math.max(1, Math.round(t.length * S * this.graphicsQualityMultiplier)) : t.length, i = Math.min(n, r);
				R = i >= t.length ? t : Array.from({ length: i }, (e, n) => {
					let r = Math.floor(n * t.length / i);
					return t[r];
				}), D = R.length;
			}
		}
		let ee = !!(R && R.length > 0), z = !P && !I && D > 1 && !!(v?.shellType === "comet_cluster_notrail" || v?.noTrail || Array.isArray(v?.effects) && v.effects.includes("no-trail")), te = [];
		if (z) {
			let t = n.COMET_CLUSTER_NOTRAIL || {}, r = (t.coneHalfAngleDeg ?? 15) * Math.PI / 180, i = t.axialHeightMinRatio ?? .76, o = t.axialHeightMaxRatio ?? 1.06, s = Math.PI * (3 - Math.sqrt(5)), c = this.resolveBurstHeight(v, a), l = Array.from({ length: D }, (e, t) => t);
			for (let e = l.length - 1; e > 0; e--) {
				let t = Math.floor(Math.random() * (e + 1));
				[l[e], l[t]] = [l[t], l[e]];
			}
			for (let t = 0; t < D; t++) {
				let n = i + (l[t] + .5) / D * (o - i), a = this.resolveLaunchVelocity(Math.max(this.launchZone.minBurstY, c * n), p || 0), u = a.clone().normalize(), d = Math.abs(u.y) > .9 ? new e.Vector3(1, 0, 0) : new e.Vector3(0, 1, 0), f = new e.Vector3().crossVectors(u, d).normalize(), m = new e.Vector3().crossVectors(u, f).normalize(), h = Math.sqrt((t + .5) / D) * r, g = t * s + (Math.random() - .5) * .24, _ = a.length() * Math.tan(h) * Math.sqrt(x);
				a.addScaledVector(f, Math.cos(g) * _), a.addScaledVector(m, Math.sin(g) * _), te.push(a);
			}
		}
		let B = I ? this.resolveBurstHeight(v, a) : null, ne = I ? this.resolveLaunchVelocity(B, p || 0) : null, re = [], H = null;
		if (I) {
			if (ee) {
				let e = n.COMET_DETACHED_TEXT || {}, t = Math.max(.1, 30 * (v?.gravityScale ?? 1)), r = Math.max(.2, ne.y / t), i = (e.worldSpreadScale ?? 2.4) * Math.sqrt(x), a = (v?.tiltAngle ?? e.defaultTiltAngleDeg ?? 18) * (Math.PI / 180), o = Math.cos(a), s = Math.sin(a), c = p || 0, l = Math.cos(c), u = Math.sin(c);
				for (let e = 0; e < R.length; e++) {
					let t = R[e], n = t.x * i, a = (t.y * o - t.z * s) * i, c = (t.y * s + t.z * o) * i, d = n * l + c * u, f = -n * u + c * l, p = ne.clone();
					p.x += d / r, p.y += a / r, p.z += f / r, re.push(p);
				}
				H = Array(R.length).fill(0);
			} else {
				let t = ne.clone().normalize(), n = Math.abs(t.y) > .9 ? new e.Vector3(1, 0, 0) : new e.Vector3(0, 1, 0), r = new e.Vector3().crossVectors(t, n).normalize(), i = new e.Vector3().crossVectors(t, r).normalize(), a = (e) => {
					for (let t = e.length - 1; t > 0; t--) {
						let n = Math.floor(Math.random() * (t + 1));
						[e[t], e[n]] = [e[n], e[t]];
					}
					return e;
				}, o = ne.length(), s = a(Array.from({ length: D }, (e, t) => {
					let n = (t + Math.random()) / D, r = .22 + .94 * (.35 * n + .65 * n ** .9), i = (Math.random() - .5) * .04;
					return Math.max(.2, r + i);
				})), c = a(Array.from({ length: D }, (e, t) => 5 * Math.sqrt((t + Math.random()) / D))), l = a(Array.from({ length: D }, (e, t) => Math.PI * 2 * (t + Math.random()) / D));
				for (let e = 0; e < D; e++) {
					let t = l[e], n = s[e], a = Math.min(5, Math.max(1.5, n * o * Math.tan(.14))), u = .85 + Math.random() * .3, d = Math.min(c[e] * u, a), f = r.clone().multiplyScalar(Math.cos(t)).addScaledVector(i, Math.sin(t)).multiplyScalar(d);
					re.push(ne.clone().multiplyScalar(s[e]).add(f));
				}
				let u = re.map((e, t) => ({
					vy: e.y,
					index: t
				})).sort((e, t) => e.vy - t.vy);
				H = Array(D);
				for (let e = 0; e < u.length; e++) H[u[e].index] = D > 1 ? e / (D - 1) : 0;
			}
		}
		let ie = Date.now() + Math.floor(Math.random() * 1e4), ae = /* @__PURE__ */ new Map();
		if (v?.secondBurst?.enabled || v?.secondBurstEnabled) {
			let e = V(v).childShells || [], t = Array.from({ length: D }, (e, t) => t);
			for (let e = t.length - 1; e > 0; e--) {
				let n = Math.floor(Math.random() * (e + 1));
				[t[e], t[n]] = [t[n], t[e]];
			}
			let n = 0;
			e.forEach((e) => {
				let r = typeof e.ratio == "number" ? e.ratio : .2, i = Math.min(t.length - n, Math.max(1, Math.round(D * r)));
				if (i <= 0) return;
				let a = t.slice(n, n + i);
				n += i;
				let o = typeof e.triggerTiming == "number" ? e.triggerTiming : .55;
				a.forEach((t) => {
					ae.set(t, {
						childShell: e,
						timingRatio: Math.max(.15, Math.min(.85, o + (Math.random() - .5) * .16))
					});
				});
			});
		}
		let U = z ? A.resolveActiveEffectFlags({
			preset: v,
			effects: v?.effects,
			dynamicsType: v?.dynamicsType
		}) : null, oe = U?.hasCascadeWave ? Number(v?.cascadeDuration) || (n.CASCADE_WAVE?.defaultDuration ?? .45) : 0, se = U?.isGhostEffect ? "ghost" : U?.isCCEffect ? "crysanthemum-cc" : v?.dynamicsType || v?.effectType || "crysanthemum-trail", ce = z ? T.initialize(se, D, v) : null;
		for (let e = 0; e < D; e++) {
			let r, i, o;
			if (P) {
				let n = D > 1 ? e / (D - 1) : .5, s = Math.min(1, Math.max(0, n + (Math.random() - .5) * (.8 / D))), c = .3 + s * 1;
				r = this.resolveBurstHeight(t, a) * c, i = this.resolveLaunchVelocity(r, p || 0);
				let l = (1.2 + s * 6.8) * Math.sqrt(Math.random()), u = Math.random() * Math.PI * 2;
				i.x += Math.cos(u) * l, i.z += Math.sin(u) * l, v?.secondColor && m ? (Et.set(m), Dt.set(v.secondColor), o = Et.clone().lerp(Dt, s)) : o = m ? j.clone().offsetHSL((s - .5) * .16, .05, (s - .4) * .4) : Mt(F, s), o.offsetHSL((Math.random() - .5) * .02, (Math.random() - .5) * .03, (Math.random() - .5) * .05);
			} else {
				if (I ? i = re[e] : z ? i = te[e] : (r = this.resolveBurstHeight(t, a) * (.97 + Math.random() * .06), i = this.resolveLaunchVelocity(r, p || 0)), D > 1 && !I && !z) {
					let e = 5 * Math.sqrt(x);
					i.x += (Math.random() - .5) * e, i.z += (Math.random() - .5) * e, i.y *= .95 + Math.random() * .1;
				}
				o = D > 1 ? j.clone().offsetHSL((Math.random() - .5) * .05, (Math.random() - .5) * .1, (Math.random() - .5) * .2) : j.clone();
			}
			let s = n.COMET_DETACHED_TEXT || {}, c = ee ? s.headScale ?? .26 : Number.isFinite(v?.detachedHeadScale) && v.detachedHeadScale > 0 ? v.detachedHeadScale : .42, l = I ? c * (ee ? 1 : .8 + Math.random() * .4) : c, u = {
				...M ? {
					...v,
					isStrobeStar: e < N
				} : v,
				...I ? { detachedHeadScale: l } : {},
				...ee ? { isDetachedTextWord: !0 } : {},
				_secondBurstAssignment: ae.get(e) || null,
				...z ? {
					_clusterShellId: ie,
					_clusterEffectState: ce,
					_clusterParticleIndex: e,
					_cascadePhaseDelay: U?.hasCascadeWave && D > 1 ? e / (D - 1) * oe : 0
				} : {}
			}, d = Math.ceil(D * .25), f = I && !ee && e >= d, h = f ? .12 * (e - d + Math.random()) / (D - d) : 0, g = Number.isFinite(v?.detachedLifetime) && v.detachedLifetime > 0 ? v.detachedLifetime : 2.5, _ = Number.isFinite(v?.detachedSweepDuration) && v.detachedSweepDuration > 0 ? v.detachedSweepDuration : .12, y = g - .04, b = I && H ? H[e] * _ : 0, S = {
				position: k.clone(),
				velocity: i,
				color: o,
				preset: u,
				spiral: w,
				lifetime: I ? Math.max(.1, y + b - h) : null
			};
			if (f) {
				let e = (t) => typeof t != "object" || !t ? t : typeof t.clone == "function" ? t.clone() : Array.isArray(t) ? t.map(e) : Object.fromEntries(Object.entries(t).map(([t, n]) => [t, e(n)]));
				this.pendingDetachedLaunches.push({
					time: this.simulationTime + h,
					launch: e(S)
				});
			} else this.spawnComet(S);
		}
		this.pendingDetachedLaunches.sort((e, t) => e.time - t.time);
		let W = B ?? this.resolveBurstHeight(t, a), le = ne || this.resolveLaunchVelocity(W, p || 0), ue = le.lengthSq() > .001 ? le.clone().normalize() : new e.Vector3(0, 1, 0), G = v || t, K = !!(G?.customSmokeColor && G?.smokeColor), de = K ? new e.Color(G.smokeColor).getHex() : void 0;
		this.emitFireworkEvent("firework:launch", {
			shellId: Date.now(),
			shellType: "comet_cluster",
			shapeType: "comet",
			effectType: "comet",
			colorHex: j.getHex(),
			hasCustomSmokeColor: K,
			smokeColorHex: de,
			sound: G?.sound || null,
			position: {
				x: k.x,
				y: k.y,
				z: k.z
			},
			velocity: {
				x: le.x,
				y: le.y,
				z: le.z
			},
			direction: {
				x: ue.x,
				y: ue.y,
				z: ue.z
			},
			intensity: .8
		});
	}
	resolveLaunchPosition(t, n, r = "center") {
		let i = t ?? Math.random(), a = n ?? Math.random(), o;
		r && this.launchZone.sectors && (o = this.launchZone.sectors.find((e) => e.id === r)), !o && this.launchZone.sectors && (o = this.launchZone.sectors.find((e) => e.id === "center") || this.launchZone.sectors[0]);
		let s = o ? o.minAngle : Math.PI / 4, c = o ? o.maxAngle : 3 * Math.PI / 4, l = c - i * (c - s);
		this._lastLaunchAngle = l;
		let u = (this.launchZone.arcRadius || 360) + (a - .5) * this.launchZone.launchRadiusZ * 2, d = u * Math.cos(l), f = -u * Math.sin(l);
		return this.launchZone.center.clone().add(new e.Vector3(d, 0, f));
	}
	resolveBurstHeight(t = null, n) {
		let r = this.launchZone.randomMinBurstY ?? 75, i = e.MathUtils.lerp(r, this.launchZone.maxBurstY, .65), a = this.launchZone.minBurstY;
		return n === void 0 ? e.MathUtils.lerp(30, i, .35 + Math.random() * .2) : Math.max(a, e.MathUtils.lerp(a, i, n));
	}
	resolveLaunchVelocity(t, n = 0) {
		let r = this.launchZone.center.y, i = Math.max(t - r, 0);
		if (i < .05) return new e.Vector3(0, 0, 0);
		let a = Math.sqrt(60 * i), o = this._lastLaunchAngle || Math.PI / 2, s = a, c = Math.PI / 180 * 85, l = e.MathUtils.clamp(n, -c, c), u = a * Math.tan(l), d = 15 * Math.cos(o) + u * Math.sin(o), f = -15 * Math.sin(o) + u * Math.cos(o);
		return new e.Vector3(d, s, f);
	}
	clear() {
		this.pendingDetachedLaunches.length = 0;
		for (let e = 0; e < this.activeComets.length; e++) {
			let t = this.activeComets[e];
			t && (t.mesh?.parent ? t.mesh.parent.remove(t.mesh) : t.mesh && this.scene && typeof this.scene.remove == "function" && this.scene.remove(t.mesh), t.dispose?.());
		}
		this.activeComets.length = 0, this.instancedCometRenderer && this.instancedCometRenderer.update([]);
	}
	spawnCrossetteCross(t, n, r) {
		let i = r.lengthSq() > .001 ? r.clone().normalize() : new e.Vector3(0, 1, 0), a = Math.abs(i.y) > .85 ? new e.Vector3(1, 0, 0) : new e.Vector3(0, 1, 0), o = new e.Vector3().crossVectors(i, a).normalize(), s = new e.Vector3().crossVectors(i, o).normalize(), c = [
			o,
			o.clone().negate(),
			s,
			s.clone().negate()
		];
		for (let e = 0; e < 4; e++) {
			let r = c[e].clone().multiplyScalar(15 + Math.random() * 3.5);
			r.y += 1.5;
			let i = new we({
				position: t.clone(),
				velocity: r,
				color: n.clone().offsetHSL(0, .05, .15),
				preset: {
					thickTrail: !1,
					thinTrail: !0,
					maxDecayTime: .55,
					noBurst: !0,
					launchTrail: !0
				}
			});
			i.mesh.traverse((e) => {
				e.layers.enable(1);
			}), i.coreMesh?.isPoints && this.scene.add(i.mesh), this.activeComets.push(i);
		}
		this.trailSystem.spawnMicroCrackle(t.clone(), n);
	}
	spawnTadpoleArrowSparks(t, r, i, a = !1, o = !1, s = {}) {
		let c = i && i.lengthSq() > .01 ? i.clone().normalize() : new e.Vector3(0, 1, 0), l = Math.abs(c.y) > .88 ? new e.Vector3(1, 0, 0) : new e.Vector3(0, 1, 0), u = new e.Vector3().crossVectors(c, l).normalize(), d = new e.Vector3().crossVectors(u, c).normalize(), f = n.COMET_TADPOLE || {}, p = s?.tadpoleSizeScale ?? s?.sizeScale ?? 1, m = s?.tadpoleDensityScale ?? s?.densityScale ?? 1, h = s?.tadpoleDeflectionScale ?? s?.deflectionScale ?? 1, g = f.standoffDistance ?? .25, _ = t.clone().addScaledVector(c, -g), v = f.arrowSparksMin ?? 5, y = f.arrowSparksMax ?? 8, b = v + Math.floor(Math.random() * (y - v + 1)), x = Math.max(2, Math.round(b * m)), S = (f.sparkBrightnessMultiplier ?? 4.2) * (.82 + .28 * Math.random()), C = (f.arrowSpeedMin ?? 14) * p, w = (f.arrowSpeedMax ?? 24) * p, T = f.needleDragScale ?? .65, E = (f.collarRadiusMin ?? .55) * p, D = (f.collarRadiusMax ?? 2.6) * p, O = (f.collarBackMin ?? .45) * p, k = (f.collarBackMax ?? 2.2) * p, A = f.arrowConeMinRad ?? .14, j = f.arrowConeMaxRad ?? .38, M = s?.tadpoleColor ? new e.Color(s.tadpoleColor) : r;
		if (this.trailSystem && typeof this.trailSystem.spawnTrailParticle == "function") {
			let t = (f.centerCoreBrightness ?? 7.5) * Math.min(1.4, Math.max(.7, p)), n = M.clone().lerp(new e.Color(16777215), .35).multiplyScalar(t * .72), r = c.clone().multiplyScalar(2.2);
			this.trailSystem.spawnTrailParticle(_, n, .9, !1, .14 + Math.random() * .08, .85, a, r, .2, 1, !1, null, !0);
		}
		let N = Math.random() * Math.PI * 2;
		for (let n = 0; n < x; n++) {
			let r = N + (n + Math.random() * .75) / x * Math.PI * 2, o = Math.random(), s = E + o * (D - E), l = O + o * (k - O), m = t.clone().addScaledVector(c, -l).addScaledVector(u, Math.cos(r) * s).addScaledVector(d, Math.sin(r) * s), h = (A + o * (j - A)) * Math.min(1.15, Math.max(.85, p)), g = Math.cos(r) * Math.sin(h), _ = Math.sin(r) * Math.sin(h), v = -Math.cos(h), y = new e.Vector3().addScaledVector(u, g).addScaledVector(d, _).addScaledVector(c, v).normalize(), b = C + Math.random() * (w - C), P = y.multiplyScalar(b);
			i && P.addScaledVector(i, .15);
			let F = M.clone().offsetHSL((Math.random() - .5) * .04, .1, .26 + Math.random() * .14).multiplyScalar(S), I = (f.arrowStarLife ?? .28) * Math.sqrt(p) * (.8 + Math.random() * .4);
			this.trailSystem && typeof this.trailSystem.spawnTrailParticle == "function" && this.trailSystem.spawnTrailParticle(m, F, .95, !1, I, .85, a, P, .2, T, !1, null, !0);
		}
		if ((o || Math.random() < .3) && this.trailSystem && typeof this.trailSystem.spawnMicroCrackle == "function") {
			let t = _.clone().add(new e.Vector3((Math.random() - .5) * 2.5, -Math.random() * 3, (Math.random() - .5) * 2.5));
			this.trailSystem.spawnMicroCrackle(t, r);
		}
		if (i && h > .05) {
			let t = f.variance?.kickImpulseBase ?? 2.8, n = Math.random() * Math.PI * 2, r = t * h * (.7 + Math.random() * .6), a = new e.Vector3().addScaledVector(u, Math.cos(n) * r).addScaledVector(d, Math.sin(n) * r);
			i.add(a);
		}
	}
	spawnTadpoleFlurry(t, r, i, a = !1, o = !1, s = {}) {
		let c = i && i.lengthSq() > .01 ? i.clone().normalize() : new e.Vector3(0, 1, 0), l = Math.abs(c.y) > .88 ? new e.Vector3(1, 0, 0) : new e.Vector3(0, 1, 0), u = new e.Vector3().crossVectors(c, l).normalize(), d = new e.Vector3().crossVectors(u, c).normalize(), f = n.COMET_TADPOLE || {}, p = s?.tadpoleSizeScale ?? s?.sizeScale ?? 1, m = s?.tadpoleDensityScale ?? s?.densityScale ?? 1, h = s?.tadpoleDeflectionScale ?? s?.deflectionScale ?? 1, g = f.standoffDistance ?? .25, _ = t.clone().addScaledVector(c, -g), v = f.flurryCount || 36, y = Math.max(12, Math.round(v * m)), b = (f.arrowSpeedMin ? f.arrowSpeedMin * 1.15 : 32) * p, x = (f.arrowSpeedMax ? f.arrowSpeedMax * 1.15 : 54) * p, S = (f.flurryStarLife || .58) * Math.sqrt(p), C = (f.sparkBrightnessMultiplier ?? 4.2) * 1.15, w = f.needleDragScale ?? .38, T = s?.tadpoleFlurryColor ? new e.Color(s.tadpoleFlurryColor) : s?.tadpoleColor ? new e.Color(s.tadpoleColor) : r;
		if (this.trailSystem && typeof this.trailSystem.spawnTrailParticle == "function") {
			let t = (f.centerCoreBrightness ?? 7.5) * 1.25 * p, n = T.clone().lerp(new e.Color(16777215), .3).multiplyScalar(t * .85);
			for (let e = 0; e < 2; e++) this.trailSystem.spawnTrailParticle(_, n, 1, !0, .2 + Math.random() * .12, 1, !1, null, 0, 1, !1, null, !0);
		}
		for (let t = 0; t < y; t++) {
			let n = t / y * Math.PI * 2 + (Math.random() - .5) * .35, r = (.95 + Math.random() * .55) * Math.min(1.15, Math.max(.85, p)), o = Math.cos(n) * Math.sin(r), s = Math.sin(n) * Math.sin(r), l = -Math.cos(r) * .4, f = new e.Vector3().addScaledVector(u, o).addScaledVector(d, s).addScaledVector(c, l).normalize(), m = b + Math.random() * (x - b), h = f.multiplyScalar(m);
			i && h.addScaledVector(i, .25);
			let g = T.clone().offsetHSL((Math.random() - .5) * .06, .1, .32 + Math.random() * .16).multiplyScalar(C), v = S * (.85 + Math.random() * .35);
			this.trailSystem && typeof this.trailSystem.spawnTrailParticle == "function" && this.trailSystem.spawnTrailParticle(_, g, 1, !1, v, 1, a, h, .2, w, !1, null, !0);
		}
		if (this.trailSystem && typeof this.trailSystem.spawnEffectSpark == "function") {
			let t = Math.round(14 * m);
			for (let n = 0; n < t; n++) {
				let t = _.clone().add(new e.Vector3((Math.random() - .5) * 2.5 * p, -Math.random() * 3 * p, (Math.random() - .5) * 2.5 * p));
				this.trailSystem.spawnEffectSpark(t, r, !0, null, Math.random() * 1e3, (.4 + Math.random() * .25) * Math.sqrt(p), !1);
			}
		}
		if (this.trailSystem && typeof this.trailSystem.spawnMicroCrackle == "function") for (let n = 0; n < 6; n++) {
			let n = t.clone().add(new e.Vector3((Math.random() - .5) * 3.5, -Math.random() * 3.5, (Math.random() - .5) * 3.5));
			this.trailSystem.spawnMicroCrackle(n, r);
		}
		if (i && h > .05) {
			let t = (f.variance?.kickImpulseBase ?? 2.8) * 1.35, n = Math.random() * Math.PI * 2, r = t * h * (.6 + Math.random() * .8), a = new e.Vector3().addScaledVector(u, Math.cos(n) * r).addScaledVector(d, Math.sin(n) * r);
			i.add(a);
		}
	}
	spawnOrganicCometTrail(e, t, r, i, a, o, s, c = !1, l = null) {
		let u = e?.preset?.trailLifeSpread, d = u !== void 0 && Number.isFinite(Number(u)) ? Math.max(0, Math.min(2, Number(u))) : 1, f = n.COMET_TRAIL_ORGANIC_FADE, p = e?.preset?.cometTrail, m = p === "thin" ? f?.thinSpreadScale ?? .25 : p === "thick" ? f?.thickSpreadScale ?? 1.45 : 1, h = Zt(o, d), g = Qt(s, d);
		f && f.enabled !== !1 && d > 0 && o > 0 && h >= o * (f.lingerMin ?? 1.55) && (g = Math.max(.02, g * (f.lingerOpacityScale ?? .68))), Ut.copy(t);
		let _ = f && f.enabled !== !1 && d > 0 ? (f.spawnSpreadRadius ?? .85) * m * Math.min(1.5, d) : 0;
		if (_ > .005) {
			let e = _ * Math.random() ** 1.4, t = Math.random() * Math.PI * 2, n = Math.acos(2 * Math.random() - 1), r = Math.sin(n);
			Ut.x += e * r * Math.cos(t), Ut.y += e * Math.cos(n) * .7, Ut.z += e * r * Math.sin(t);
		}
		let v = f && f.enabled !== !1 && d > 0 ? (f.microDriftSpeed ?? 1.35) * m * Math.min(1.5, d) : 0, y = null;
		v > .01 && (Ht.set((Math.random() - .5) * 2 * v, (Math.random() - .5) * v, (Math.random() - .5) * 2 * v), y = Ht), this.trailSystem.spawnTrailParticle(Ut, r, i, a, h, g, c, y, 1, 1, !1, l);
	}
	resolveCometTrailMode(e) {
		let t = e?.preset, n = t?.cometTrail;
		if (typeof n == "string" && n.length > 0) {
			if (n === "none") return "none";
			if (n === "smoke" || n === "smoke_trail") return "smoke";
			if (n === "detached" || n === "detached-trail") return "detached";
			if (n === "thick") return "thick";
			if (n === "thin") return "thin";
			if (n === "normal") return "normal";
			if (n === "wiggle") return "wiggle";
			if (n === "ascent-bursts") return "ascent-bursts";
		}
		return t?.flightSmoke && t?.launchTrail === !1 || t?.launchSmoke && t?.launchTrail === !1 ? "smoke" : t?.launchTrail === !1 ? "none" : t?.wiggleTrail ? "wiggle" : t?.detachedTrail || t?.shellType === "comet_cluster_detached" ? "detached" : t?.ascentBursts ? "ascent-bursts" : t?.thickTrail ? "thick" : t?.thinTrail ? "thin" : "default";
	}
	update(e) {
		let t = this.simulationTime + e;
		for (; this.pendingDetachedLaunches.length && this.pendingDetachedLaunches[0].time <= t + 1e-10;) {
			let e = this.pendingDetachedLaunches.shift(), n = this.spawnComet(e.launch);
			n._launchFrameDeltaTime = Math.max(0, t - e.time);
		}
		this.simulationTime = t;
		let r = 0;
		for (let t = 0; t < this.activeComets.length; t++) {
			let i = this.activeComets[t], a = i._launchFrameDeltaTime !== void 0, o = i._launchFrameDeltaTime ?? e;
			if (delete i._launchFrameDeltaTime, a && o === 0) {
				this.activeComets[r++] = i;
				continue;
			}
			this.smokeSystem && !i.smokeSystem && i.setSmokeSystem(this.smokeSystem);
			let s = i.update(o), c = i.initialVy ? i.initialVy * i.initialVy / 60 : 0, l = i.mesh.position.y - (i.launchY ?? 0), u = c > 0 ? l / c : 0, d = i.hasStrobe && i.isStrobeStar && i.state === we.STATE.LAUNCHING && u >= (i.strobe?.activationThreshold ?? .5), f = i.hasStrobe && !i.isStrobeStar && i.state === we.STATE.LAUNCHING && i.age >= (i.dimStartTime ?? 999), m = this.resolveCometTrailMode(i), h = !!i.isGhostDarkPhase, g = !!i.isGhostInvisible, _ = m === "smoke", v = !1;
			if (i.noTrailTiming) {
				let e = i.noTrailTiming.start ?? 0, t = i.noTrailTiming.end ?? i.totalLifetime ?? 9999;
				v = i.age >= e && i.age <= t;
			}
			let y = (i.noTrailTiming ? v : !!i.hasNoTrail) || m === "none" || _;
			if ((m === "ascent-bursts" || i.preset?.ascentBursts) && i.state === we.STATE.LAUNCHING && !i.preset?.isClusterMember && this.fireworkSystem && typeof this.fireworkSystem.triggerAscentSubBurst == "function") {
				if (!i._ascentBurstMilestones) {
					let e = Math.max(2, Math.min(6, i.preset?.ascentBurstCount || 4));
					i._ascentBurstMilestones = [];
					let t = .63 / Math.max(1, e - 1);
					for (let n = 0; n < e; n++) i._ascentBurstMilestones.push(.22 + n * t);
					i._nextAscentBurstIndex = 0;
				}
				if (i._nextAscentBurstIndex < i._ascentBurstMilestones.length) {
					let e = Math.max(.1, i.timeToApex || i.initialVy / 30 || 1.5);
					Math.min(1, Math.max(0, i.age / e)) >= i._ascentBurstMilestones[i._nextAscentBurstIndex] && (this.fireworkSystem.triggerAscentSubBurst(i, i._nextAscentBurstIndex), i._nextAscentBurstIndex += 1);
				}
			}
			i.hasCrossette && !i.hasSplitCrossette && (i.state === we.STATE.DECAYING || i.velocity.y <= 0) && (i.hasSplitCrossette = !0, this.spawnCrossetteCross(i.mesh.position, i.color, i.velocity));
			let b = n.COMET_TADPOLE?.arrowFlurryStartProgress ?? .28;
			if (i.isTadpole && i.state === we.STATE.LAUNCHING && i.tadpoleProgress !== void 0 && i.tadpoleProgress >= b) {
				i.tadpoleArrowTimer = (i.tadpoleArrowTimer || 0) + o;
				let e = n.COMET_TADPOLE?.arrowInterval ?? .065;
				i.tadpoleArrowTimer >= e && (i.tadpoleArrowTimer = 0, this.spawnTadpoleArrowSparks(i.mesh.position, i.color, i.velocity, !!i.hasStrobe, !!i.hasCrackle, i));
			}
			let x = i.state === we.STATE.DECAYING || i.tadpoleProgress !== void 0 && i.tadpoleProgress >= .88 || i.initialVy > 15 && i.velocity.y <= 6;
			if (i.isTadpole && !i.hasFlurried && x && (i.hasFlurried = !0, this.spawnTadpoleFlurry(i.mesh.position, i.color, i.velocity, !!i.hasStrobe, !!i.hasCrackle, i)), i.isSecondBurst && !i.secondBurstDone && i.secondBurstConfig && i.age >= (i.secondBurstTime ?? i.totalLifetime * .55) && this.fireworkSystem && typeof this.fireworkSystem.spawnSecondBurst == "function" && (i.secondBurstDone = !0, this.fireworkSystem.spawnSecondBurst({
				position: i.mesh.position.clone(),
				velocity: i.velocity.clone(),
				color: i.color.clone(),
				baseColor: i.color.clone(),
				maxLife: i.totalLifetime,
				shellId: i.preset?._clusterShellId ?? Math.floor(Math.random() * 1e8),
				secondBurstConfig: i.secondBurstConfig,
				preset: i.preset
			}, this.fireworkSystem.burstParticles)), i.hasCrackle && !i.hasCrackled && (i.state === we.STATE.DECAYING || i.velocity.y <= 0) && (i.hasCrackled = !0, this.trailSystem && typeof this.trailSystem.spawnMicroCrackle == "function")) for (let e = 0; e < 6; e++) Rt.set((Math.random() - .5) * 4.5, (Math.random() - .5) * 4.5, (Math.random() - .5) * 4.5), Bt.copy(i.mesh.position).add(Rt), this.trailSystem.spawnMicroCrackle(Bt, i.color);
			let S = !!(i.preset?.clusterCount && i.preset.clusterCount > 1 || i.preset?.shellType?.startsWith("comet_cluster") || i.preset?.type === "comet_cluster");
			if (i.state === we.STATE.LAUNCHING) {
				if (_ && !h && !g) {
					let e = i.prevPosition || i.mesh.position, t = i.mesh.position;
					Pt.subVectors(t, e);
					let r = Pt.length();
					r > .001 ? Ft.copy(Pt).normalize() : i.velocity && i.velocity.lengthSq() > .01 ? Ft.copy(i.velocity).normalize() : Ft.set(0, 1, 0);
					let a = n.SMOKE, o = a?.flightSmokeStepDist || 1.2, s = Math.max(1, Math.min(S ? 3 : 8, Math.ceil(r / o)));
					Kt.copy(qt), i.preset?.customSmokeColor && i.preset?.smokeColor && Kt.set(i.preset.smokeColor);
					for (let n = 1; n <= s; n++) {
						let r = n / s;
						It.lerpVectors(e, t, r);
						let i = (.2 + .35 * (1 - r)) * ((a?.flightSmokeScale || 4.8) * .12);
						It.x += (Math.random() - .5) * i, It.y += (Math.random() - .5) * i, It.z += (Math.random() - .5) * i, Rt.set((Math.random() - .5) * .8, .3 + Math.random() * .8, (Math.random() - .5) * .8), Lt.copy(Ft).multiplyScalar((-1.6 - Math.random() * 1.2) * (.8 + .4 * (1 - r))).add(Rt);
						let o = {
							life: (a?.flightSmokeLifeMin || 3.5) + Math.random() * ((a?.flightSmokeLifeMax || 6.5) - (a?.flightSmokeLifeMin || 3.5)),
							scale: (a?.flightSmokeScale || 4.8) * (.72 + .38 * (1 - r)) + Math.random() * 1.2,
							growth: a?.flightSmokeGrowth || 3.2,
							drag: a?.flightSmokeDrag || 1.8,
							buoyancy: a?.flightSmokeBuoyancy || .38,
							opacity: (a?.flightSmokeOpacity || .28) * (1.15 - .25 * (1 - r)),
							color: Kt
						};
						this.smokeSystem ? this.smokeSystem.addSmokePoint(It, Lt, o) : p.emit("smoke:spawn", {
							position: It.clone(),
							velocity: Lt.clone(),
							options: o
						});
					}
				} else if (!y && !h && !g) {
					let e = !i.coreMesh || i.coreMesh.visible || i.preset?.sparkleAtEnd, t = i.coreMesh?.material?.opacity ?? 1, r = i.starLifeMultiplier ?? 1, a = i.shellSize ?? 1, o = Math.max(.05, i.particleCountMultiplier ?? 1), s = i.velocity.y > 0 ? i.velocity.y / 30 * .85 : .12, c = Math.min(1.25, Math.max(.28, s)) * r;
					if (d) i.shouldSpawnTrail(.49) && this.spawnOrganicCometTrail(i, i.mesh.position, i.color, .8, !0, c * .6, .85, !0, Math.random() * 1e3), Math.random() < .25 && !i.preset?.sparkleAtEnd && this.trailSystem.spawnEffectSpark(i.mesh.position, i.isGlitterStrobe ? Ot : i.color, !0, null, Math.random() * 1e3, c * .5, !1);
					else if (f) t > .08 && i.shouldSpawnTrail(1.2) && Math.random() < .35 * t && this.trailSystem.spawnTrailParticle(i.mesh.position, i.color, .5, !0, c * .4, .15 * t, !1);
					else if (e) {
						let e = !!(i.isLaunchTrailComet || i.preset?.launchTrailComet || i.preset?.shellType === "comet_launch_trail"), s = !!(i.isSpiralComet || i.preset?.spiralComet || i.preset?.shellType === "comet_spiral"), l = m === "detached", u = m === "thick", d = m === "thin", f = m === "normal", h = m === "wiggle";
						if (s && !l) {
							let e = n.COMET_SPIRAL || {}, o = i.prevPosition || i.mesh.position, s = i.mesh.position, c = o.distanceTo(s), l = e.maxStepSpacing ?? .25, u = e.maxAngleStep ?? .25, d = Math.max(0, (i.age ?? 0) - (i.prevAge ?? i.age ?? 0)), f = Math.ceil(d * (i.spiralCometAngularSpeed ?? 95) / Math.max(.08, u)), p = Math.ceil(c / Math.max(.15, l)), m = e.maxSubSteps ?? 40, h = Math.max(2, Math.min(m, Math.max(p, f))), g = i.spiralCometExpandSpeed ?? e.tailExpandSpeed ?? 12, _ = e.tailJitterSpeed ?? .2, v = (i.spiralCometTailLife ?? e.tailLife ?? 1) * r, y = i.isFading ? Math.max(0, Math.min(1, t / Math.max(.01, i.initialCoreOpacity || 1))) : 1, b = (e.tailOpacity ?? .9) * Math.max(.15, y), x = (e.tailLifeScale ?? .8) * a, S = e.tailGravityScale ?? .12, C = e.tailDragScale ?? .28, w = typeof i.computeSpiralCometOffset == "function" && i.prevBallisticPosition && i.prevAge !== void 0;
							for (let t = 1; t <= h; t += 1) {
								let n = t / h;
								if (w) {
									let e = i.prevAge + d * n;
									Q.lerpVectors(i.prevBallisticPosition, i.ballisticPosition, n), i.computeSpiralCometOffset(e, Gt), Q.addScaledVector(Gt, i.spiralCometRadius);
								} else Q.lerpVectors(o, s, n), Gt.subVectors(Q, i.ballisticPosition), Gt.lengthSq() > 1e-4 ? Gt.normalize() : i.spiralCometOutwardDir ? Gt.copy(i.spiralCometOutwardDir) : Gt.set(1, 0, 0);
								let r = g * (.65 + Math.random() * .7);
								Wt.copy(Gt).multiplyScalar(r), Wt.x += (Math.random() - .5) * _, Wt.y += (Math.random() - .5) * _ * .5, Wt.z += (Math.random() - .5) * _;
								let a = Zt(v, 1), c = Qt(b, 1);
								this.trailSystem.spawnTrailParticle(Q, i.color, x, !1, a, c, !1, Wt, S, C, !1, null), Math.random() < (e.sparkChance ?? .16) && (Jt.copy(i.color).offsetHSL(0, 0, .2), this.trailSystem.spawnEffectSpark(Q, Jt, !1, Wt, 0, .45 + Math.random() * .35));
							}
						} else if (h) {
							let e = n.WIGGLE_TRAIL || {}, r = i.prevPosition || i.mesh.position, o = i.mesh.position, s = r.distanceTo(o), l = e.maxStepSpacing ?? .65, u = Math.max(1, Math.min(10, Math.ceil(s / Math.max(.2, l)))), d = (e.trailLifeScale ?? .32) * a, f = Math.min(c, e.trailCustomLife ?? .26), p = Math.min(1, (e.trailOpacity ?? .65) * Math.max(.2, t));
							for (let e = 1; e <= u; e += 1) {
								let t = e / u;
								Q.lerpVectors(r, o, t), this.spawnOrganicCometTrail(i, Q, i.color, d, !1, f, p, !1);
							}
						} else if (e && !l) {
							let e = n.ASCENT || {}, r = n.COMET_LAUNCH_TRAIL || {}, s = Math.max(.1, i.timeToApex || i.initialVy / 30 || 1.5), l = Math.min(1, Math.max(0, i.age / s)), f = Math.sin(Math.PI * l), p = Math.max(.15, Math.min(1, t)), m = u ? 1.4 : d ? .62 : 1, h = u ? 1.45 : d ? .45 : 1, g = u ? 1.4 : d ? .55 : 1, _ = u ? 1 : d ? .55 : 1, v = (e.trailLifeMultiplier ?? .55) * (.6 + .4 * p) * a * m, y = Math.min(1, (e.trailOpacity ?? 1) * p * _), b = (e.trailDispersion ?? .22) * (.5 + (e.midDispersionBoost ?? 2.2) * f ** .9) * h, x = i.prevPosition || i.mesh.position, S = i.mesh.position, C = x.distanceTo(S), w = r.maxStepSpacing ?? .55, T = Math.ceil(C / Math.max(.15, w)), E = e.subSteps ?? 2, D = e.midSubStepsBonus ?? 2, O = E + Math.round(D * f ** .85), k = Math.max(1, Math.min(16, Math.round(Math.max(T, O) * Math.min(2, Math.max(.5, o)) * g))), A = (e.midExtraParticleChance ?? .75) * f ** .85 * g, j = Math.max(.35, c * .75 * m);
							for (let e = 1; e <= k; e += 1) {
								let t = e / k;
								if (Q.lerpVectors(x, S, t), b > .02 && (Q.x += (Math.random() - .5) * b, Q.z += (Math.random() - .5) * b), this.spawnOrganicCometTrail(i, Q, i.color, v, !1, j, y, !1), A > .2 && Math.random() < A) {
									let e = Math.random() * Math.PI * 2, t = (.25 + .75 * Math.random()) * b;
									It.copy(Q), It.x += Math.cos(e) * t, It.z += Math.sin(e) * t, this.spawnOrganicCometTrail(i, It, i.color, v * .9, !1, j, y * .95, !1);
								}
								p >= .85 && Math.random() < (r.sparkChance ?? .22) * (.65 + .35 * f) && (Jt.copy(i.color).offsetHSL(0, 0, .2), this.trailSystem.spawnEffectSpark(Q, Jt, !1, null, 0, .6 + Math.random() * .5));
							}
						} else {
							let e = l, t = !!i.preset?.isCascade || i.preset?.shellType === "comet_cluster_cascade", n = u || d || f || l, s = this.activeComets.length > 50 ? Math.min(2.5, 1 + (this.activeComets.length - 50) * .01) : 1, m = .64;
							u ? m = .34 : d ? m = 1.15 : e ? m = 1 : f ? m = .64 : i.isTadpole ? m = 1.44 : t && (m = .9);
							let h = m / o * s;
							if (i.shouldSpawnTrail(h)) {
								let o = i.mesh.position;
								if (e) {
									let e = i.velocity, t = e ? e.length() : 0;
									t > .1 ? zt.copy(e).normalize() : zt.set(0, 1, 0);
									let n = Math.max(16, Math.min(28, t * .22));
									Q.copy(i.mesh.position).addScaledVector(zt, -n), o = Q;
								}
								if (e) Jt.copy(i.color).offsetHSL(0, -.15, -.12), this.spawnOrganicCometTrail(i, o, Jt, .5 * a, !1, c * .5, .38, !1);
								else if (u) this.spawnOrganicCometTrail(i, i.mesh.position, i.color, 1.55 * a, !1, c * 1.1, .92, !1);
								else if (d) this.spawnOrganicCometTrail(i, i.mesh.position, i.color, .65 * a, !1, c * .65, .22, !1);
								else if (i.isTadpole && !n) {
									let e = Math.max(.75, c * .9);
									this.spawnOrganicCometTrail(i, i.mesh.position, i.color, 1.4 * a, !1, e, .8, !1);
								} else t && !n ? this.spawnOrganicCometTrail(i, i.mesh.position, i.color, 1.4 * a, !1, Math.min(1.5 * r, c * .7), .85, !1) : this.spawnOrganicCometTrail(i, i.mesh.position, i.color, 1 * a, !0, c, .48, !1);
							}
							let g = (t ? .015 : .08) / s;
							Math.random() < g && !i.preset?.sparkleAtEnd && !e && this.trailSystem.spawnEffectSpark(i.mesh.position, i.color, !1);
							let _ = (S ? .1 : .25) / s;
							if (i.preset?.launchSmoke && Math.random() < _ && !e) {
								Nt.copy(i.velocity).multiplyScalar(-.12), Kt.copy(qt), i.preset?.customSmokeColor && i.preset?.smokeColor && Kt.set(i.preset.smokeColor);
								let e = {
									life: 1.5 + Math.random() * .7,
									scale: 4.8 + Math.random() * 2.2,
									growth: 3.2,
									opacity: .22,
									color: Kt
								};
								this.smokeSystem ? this.smokeSystem.addSmokePoint(i.mesh.position, Nt, e) : p.emit("smoke:spawn", {
									position: i.mesh.position.clone(),
									velocity: Nt.clone(),
									options: e
								});
							}
						}
					}
				}
				i.hasCrackle && Math.random() < .1 && this.trailSystem.spawnMicroCrackle(i.mesh.position, i.color), this.smokeSystem && i.preset?.launchSmoke && !y && Math.random() < (S ? .08 : .2) && (Vt.set((Math.random() - .5) * .5, Math.random() * .5 + .2, (Math.random() - .5) * .5), this.smokeSystem.spawnPuff(i.mesh.position, Vt, {
					life: 1 + Math.random() * .5,
					scale: 2.5 + Math.random() * 2,
					growth: 2.5,
					opacity: .12 + Math.random() * .08,
					color: At
				}));
			}
			if (i.state === we.STATE.DECAYING || i.isFading || i.isGhostFlaring) {
				if (i.isGhostFlaring && !i.hasEmittedGhostFlare) {
					i.hasEmittedGhostFlare = !0;
					for (let e = 0; e < 4; e++) this.trailSystem.spawnEffectSpark(i.mesh.position, kt, !0, null, Math.random() * 1e3, .35 + Math.random() * .2, !1);
					i.hasCrackle && this.trailSystem.spawnMicroCrackle(i.mesh.position, i.color);
				}
				if (!i.hasNoBurst) {
					if (i.preset?.sparkleAtEnd) {
						let e = i.decayTime / i.maxDecayTime;
						if (e > .4) {
							let t = .25 + (e - .4) ** 2 * .75;
							if (Math.random() < t) {
								let e = Math.random() < .55 ? Yt : Xt;
								this.trailSystem.spawnEffectSpark(i.mesh.position, e, !!i.hasStrobe);
							}
						}
					}
					i.hasCrackle && Math.random() < .1 && this.trailSystem.spawnMicroCrackle(i.mesh.position, i.color);
				}
			}
			i.mesh.position.y <= 0 && i.age > .1 && (this.smokeSystem && (Lt.set((Math.random() - .5) * .8, 1 + Math.random() * .8, (Math.random() - .5) * .8), It.set(i.mesh.position.x, .05, i.mesh.position.z), this.smokeSystem.spawnPuff(It, Lt, {
				life: .9 + Math.random() * .5,
				scale: 2.8 + Math.random() * 1.5,
				growth: 2.5,
				opacity: .16,
				color: jt
			})), s = !0), s ? (i.mesh?.parent ? i.mesh.parent.remove(i.mesh) : i.mesh && this.scene && typeof this.scene.remove == "function" && this.scene.remove(i.mesh), i.dispose()) : (t !== r && (this.activeComets[r] = i), r++);
		}
		this.activeComets.length = r, this.instancedCometRenderer && this.instancedCometRenderer.update(this.activeComets);
	}
}, en = d.smoke?.qualityCapacities ?? n.SMOKE?.qualityCapacities ?? {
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
		launch: 5e3,
		aerial: 1e4
	},
	unlimited: {
		launch: 1e4,
		aerial: 15e3
	}
}, tn = (en.unlimited?.launch ?? 1e4) + (en.unlimited?.aerial ?? 15e3), nn = d.smoke?.maxLights ?? n.SMOKE?.maxLights ?? 4, rn = .25, an = 256, on = 255, sn = new e.Color(15922681), cn = new e.Vector3(), ln = new e.Vector3(), un = new e.Vector3(), dn = new e.Vector3(), fn = new e.Vector3(), pn = new e.Vector3(), mn = new e.Vector3(), hn = new e.Vector3(), gn = class {
	constructor(t, r = {}) {
		this.atmosphereManager = h, this.scene = t.instance, this.quality = d.smoke?.quality ?? "medium", this.density = d.smoke?.density ?? 1, this.windSpeed = d.wind?.speed ?? d.smoke?.windSpeed ?? 1, this.windDirection = d.wind?.direction ?? d.smoke?.windDirection ?? 25, this.unlimited = !!d.smoke?.unlimited, this.lifespanMultiplier = d.smoke?.lifespanMultiplier ?? 1, this.activePuffCount = 0, this.activeLaunchCount = 0, this.activeAerialCount = 0, this.updateCapacities();
		let i = typeof process < "u" && (process.env?.VITEST || process.env.NODE_ENV === "test") || typeof window > "u";
		this.useGpuSimulation = r.useGpuSimulation === void 0 ? !i && !!(d.smoke?.gpuSimulation ?? !0) : !!r.useGpuSimulation;
		let a = d.smoke?.maxGpuParticles ?? n.SMOKE?.maxGpuParticles ?? 35e3;
		this.maxGpuSmokeParticles = a, this.allocatedCapacity = Math.max(tn, a), this.gpuCursor = 0, this.gpuParticleCount = 0, this.gpuDirtyMin = -1, this.gpuDirtyMax = -1, this.gpuDirtyWrapped = !1, this.maxAliveExpiryTime = -Infinity, this.currentTime = 0, this.expiryBuckets = new Int32Array(an), this.launchExpiryBuckets = new Int32Array(an), this.aerialExpiryBuckets = new Int32Array(an), this.liveGpuCount = 0, this.liveLaunchGpuCount = 0, this.liveAerialGpuCount = 0, this.lastSweptBucket = 0, this.slotExpiryBucket = new Int32Array(this.allocatedCapacity), this.slotExpiryBucket.fill(-1), this.slotCategory = new Uint8Array(this.allocatedCapacity), this.slotOriginType = new Uint8Array(this.allocatedCapacity), this.slotMergeCount = new Uint8Array(this.allocatedCapacity), this.slotDissolving = new Uint8Array(this.allocatedCapacity), this.slotContributed = this.slotDissolving, this.slotBaseLife = new Float32Array(this.allocatedCapacity), this.spatialHash = /* @__PURE__ */ new Map(), this.midAirHash = /* @__PURE__ */ new Map(), this.midAirConsolidationTimer = 0, this.midAirMergeCount = 0;
		let o = n.SMOKE?.macroCanopy, s = r.macroCanopyMode ?? (r.macroCanopy === !1 ? "off" : r.macroCanopy === !0 ? "always" : d.smoke?.macroMode ?? (o?.enabled === !1 ? "off" : o?.pressureGate?.defaultMode ?? "always"));
		this.macroCanopyMode = this.normalizeMacroCanopyMode(s), this.macroCanopyEnabled = this.macroCanopyMode !== "off", this.maxGeneralMacroClouds = o?.maxClouds ?? 30, this.maxBurstTrailMacroClouds = o?.maxBurstTrailClouds ?? 45, this.maxLaunchMacroClouds = o?.maxLaunchClouds ?? 18, this.maxMacroClouds = this.maxGeneralMacroClouds + this.maxBurstTrailMacroClouds + this.maxLaunchMacroClouds, this.macroClouds = [], this.macroPromotionCount = 0, this.overflowMacroAbsorbCount = 0, this.macroSpawnInterceptCount = 0, this._macroSpawnAccumulator = 0, this._macroSpawnRateEma = 0, this._macroAutoGateActive = !1, this._macroAutoExitTimer = 0, this.spatialCoalescenceEnabled = r.spatialCoalescence === void 0 ? !!(n.SMOKE?.spatialCoalescence?.enabled ?? !0) : !!r.spatialCoalescence, this.smokeTexture = this.createSmokeTexture(), this.puffs = [], this.eventSubscriptions = [], this.baseWind = new e.Vector3(), this.currentWind = new e.Vector3(), this.updateWindVectors(), this.positionsArray = new Float32Array(this.allocatedCapacity * 3), this.velocitiesArray = new Float32Array(this.allocatedCapacity * 3), this.colorsArray = new Float32Array(this.allocatedCapacity * 3), this.sizesArray = new Float32Array(this.allocatedCapacity), this.opacitiesArray = new Float32Array(this.allocatedCapacity), this.seedsArray = new Float32Array(this.allocatedCapacity), this.lifeDataArray = new Float32Array(this.allocatedCapacity * 4), this.smokeParamsArray = new Float32Array(this.allocatedCapacity * 4), this.isLaunchArray = new Float32Array(this.allocatedCapacity), this.priorityArray = new Uint8Array(this.allocatedCapacity), this.lifeDataArray.fill(-999999), this.smokeGeometry = new e.BufferGeometry(), this.positionsAttr = new e.BufferAttribute(this.positionsArray, 3), this.positionsAttr.setUsage(e.DynamicDrawUsage), this.smokeGeometry.setAttribute("position", this.positionsAttr), this.velocitiesAttr = new e.BufferAttribute(this.velocitiesArray, 3), this.velocitiesAttr.setUsage(e.DynamicDrawUsage), this.smokeGeometry.setAttribute("aVelocity", this.velocitiesAttr), this.colorsAttr = new e.BufferAttribute(this.colorsArray, 3), this.colorsAttr.setUsage(e.DynamicDrawUsage), this.smokeGeometry.setAttribute("color", this.colorsAttr), this.sizesAttr = new e.BufferAttribute(this.sizesArray, 1), this.sizesAttr.setUsage(e.DynamicDrawUsage), this.smokeGeometry.setAttribute("aSize", this.sizesAttr), this.opacitiesAttr = new e.BufferAttribute(this.opacitiesArray, 1), this.opacitiesAttr.setUsage(e.DynamicDrawUsage), this.smokeGeometry.setAttribute("aOpacity", this.opacitiesAttr), this.seedsAttr = new e.BufferAttribute(this.seedsArray, 1), this.seedsAttr.setUsage(e.DynamicDrawUsage), this.smokeGeometry.setAttribute("aSeed", this.seedsAttr), this.lifeDataAttr = new e.BufferAttribute(this.lifeDataArray, 4), this.lifeDataAttr.setUsage(e.DynamicDrawUsage), this.smokeGeometry.setAttribute("aLifeData", this.lifeDataAttr), this.smokeParamsAttr = new e.BufferAttribute(this.smokeParamsArray, 4), this.smokeParamsAttr.setUsage(e.DynamicDrawUsage), this.smokeGeometry.setAttribute("aSmokeParams", this.smokeParamsAttr), this.isLaunchAttr = new e.BufferAttribute(this.isLaunchArray, 1), this.isLaunchAttr.setUsage(e.DynamicDrawUsage), this.smokeGeometry.setAttribute("aIsLaunch", this.isLaunchAttr), this.smokeUniforms = {
			uTime: { value: 0 },
			uGpuSim: { value: +!!this.useGpuSimulation },
			uWind: { value: this.currentWind },
			uActiveLightCount: { value: 0 },
			uVolumetricScattering: { value: this.quality === "low" ? 0 : 1 },
			uLightPositions: { value: [
				new e.Vector3(0, 100, 0),
				new e.Vector3(0, 100, 0),
				new e.Vector3(0, 100, 0),
				new e.Vector3(0, 100, 0)
			] },
			uLightColors: { value: [
				new e.Color(0),
				new e.Color(0),
				new e.Color(0),
				new e.Color(0)
			] },
			uLightIntensities: { value: new Float32Array(nn) },
			uLightRadii: { value: new Float32Array([
				650,
				650,
				650,
				650
			]) },
			uFlashPos: { value: new e.Vector3(0, 100, 0) },
			uFlashColor: { value: new e.Color(0) },
			uFlashIntensity: { value: 0 },
			uFlashRadius: { value: 650 },
			uSmokeTintStrength: { value: n.SMOKE?.lighting?.tintStrength ?? .28 },
			uSmokeProximityExponent: { value: n.SMOKE?.lighting?.proximityExponent ?? 2.8 }
		}, this._matchedMultiSlotFlags = new Uint8Array(nn), this._matchedMultiInFlags = new Uint8Array(nn), this._matchedParticleSlotFlags = /* @__PURE__ */ new Uint8Array(8), this._matchedParticleInFlags = /* @__PURE__ */ new Uint8Array(8), this.smokeMaterial = new e.PointsMaterial({
			map: this.smokeTexture,
			transparent: !0,
			depthWrite: !1,
			depthTest: !0,
			blending: e.NormalBlending,
			vertexColors: !0
		}), this.smokeMaterial.onBeforeCompile = (e) => {
			e.uniforms.uTime = this.smokeUniforms.uTime, e.uniforms.uGpuSim = this.smokeUniforms.uGpuSim, e.uniforms.uWind = this.smokeUniforms.uWind, e.uniforms.uActiveLightCount = this.smokeUniforms.uActiveLightCount, e.uniforms.uVolumetricScattering = this.smokeUniforms.uVolumetricScattering, e.uniforms.uLightPositions = this.smokeUniforms.uLightPositions, e.uniforms.uLightColors = this.smokeUniforms.uLightColors, e.uniforms.uLightIntensities = this.smokeUniforms.uLightIntensities, e.uniforms.uLightRadii = this.smokeUniforms.uLightRadii, e.uniforms.uFlashPos = this.smokeUniforms.uFlashPos, e.uniforms.uFlashColor = this.smokeUniforms.uFlashColor, e.uniforms.uFlashIntensity = this.smokeUniforms.uFlashIntensity, e.uniforms.uFlashRadius = this.smokeUniforms.uFlashRadius, e.uniforms.uSmokeTintStrength = this.smokeUniforms.uSmokeTintStrength, e.uniforms.uSmokeProximityExponent = this.smokeUniforms.uSmokeProximityExponent, e.vertexShader = "\n        uniform float uTime;\n        uniform float uGpuSim;\n        uniform vec3 uWind;\n        attribute vec3 aVelocity;\n        attribute vec4 aLifeData;\n        attribute vec4 aSmokeParams;\n        attribute float aIsLaunch;\n        attribute float aSize;\n        attribute float aOpacity;\n        attribute float aSeed;\n        varying float vOpacity;\n        varying float vSeed;\n        varying vec3 vWorldPos;\n        varying float vGpuIsDead;\n        varying float vLifeProgress;\n      " + e.vertexShader.replace("#include <begin_vertex>", "\n        #include <begin_vertex>\n        vGpuIsDead = 0.0;\n        vLifeProgress = 0.0;\n        if (uGpuSim > 0.5) {\n          float birthTime = aLifeData.x;\n          float life = aLifeData.y;\n          float age = uTime - birthTime;\n\n          if (age < 0.0 || age >= life) {\n            transformed = vec3(0.0, -99999.0, 0.0);\n            vGpuIsDead = 1.0;\n            vOpacity = 0.0;\n            vLifeProgress = 1.0;\n          } else {\n            float driftDelay = aLifeData.z;\n            float seed = aLifeData.w;\n            float growth = aSmokeParams.y;\n            float dragScale = max(0.001, aSmokeParams.z);\n            float buoyancy = aSmokeParams.w;\n\n            float k = max(0.001, dragScale);\n            float dragFactor = (1.0 - exp(-k * age)) / k;\n\n            vec3 calculatedPos = position + aVelocity * dragFactor;\n            calculatedPos.y += (buoyancy / k) * (age - dragFactor);\n\n            float windActive = step(driftDelay, age);\n            float windAge = max(0.0, age - driftDelay);\n            float windShear = 0.78 + 0.44 * seed;\n            calculatedPos.x += uWind.x * windShear * windAge * 0.72;\n            calculatedPos.z += uWind.z * windShear * windAge * 0.72;\n            calculatedPos.y += uWind.y * windAge * 0.50;\n\n            float horizontalWindSpeed = length(uWind.xz);\n            calculatedPos.y += horizontalWindSpeed * 0.25 * windAge * 0.50 * aIsLaunch;\n\n            float turbPhase = seed * 6.2831853;\n            float turbFreq = 1.0 + fract(seed * 13.37) * 0.8;\n            float turbWave = sin(age * turbFreq + turbPhase);\n            float turbWaveZ = cos(age * turbFreq * 1.1 + turbPhase);\n            calculatedPos.x += turbWave * 0.45 * min(age, 2.5);\n            calculatedPos.z += turbWaveZ * 0.45 * min(age, 2.5);\n            calculatedPos.y += turbWave * 0.18 * min(age, 2.5);\n\n            float tRatio = clamp(age / life, 0.0, 1.0);\n            float disp = mix(0.05, 0.35 + 1.2 * tRatio, windActive);\n            float dispAngle = seed * 6.2831853;\n            vec2 dispDir = vec2(cos(dispAngle), sin(dispAngle));\n            calculatedPos.x += dispDir.x * disp * age * 0.18;\n            calculatedPos.z += dispDir.y * disp * age * 0.18;\n\n            transformed = calculatedPos;\n\n            float isDelayActive = step(age, driftDelay) * step(0.001, driftDelay);\n            float growthCurve = pow(tRatio, 0.55);\n            float growthScale = mix(\n              1.0 + growth * growthCurve * 0.45,\n              1.0 + growth * 0.15 * (age / max(0.001, driftDelay)),\n              isDelayActive\n            );\n\n            vWorldPos = transformed;\n            vSeed = seed;\n            vLifeProgress = tRatio;\n\n            float fade = max(0.0, 1.0 - tRatio);\n            float expansionThinned = 1.0 / sqrt(max(1.0, growthScale * 0.25));\n            vOpacity = fade * fade * aOpacity * expansionThinned;\n          }\n        } else {\n          vWorldPos = position;\n          vSeed = aSeed;\n          vOpacity = aOpacity;\n          vLifeProgress = clamp(1.0 - aOpacity * 3.0, 0.0, 1.0);\n        }\n        ").replace("gl_PointSize = size;", "\n        if (uGpuSim > 0.5) {\n          if (vGpuIsDead > 0.5) {\n            gl_PointSize = 0.0;\n          } else {\n            float seed = aLifeData.w;\n            float age = uTime - aLifeData.x;\n            float life = aLifeData.y;\n            float tRatio = clamp(age / life, 0.0, 1.0);\n            float driftDelay = aLifeData.z;\n            float isDelayActive = step(age, driftDelay) * step(0.001, driftDelay);\n            float growthCurve = pow(tRatio, 0.55);\n            float growthScale = mix(\n              1.0 + aSmokeParams.y * growthCurve * 0.45,\n              1.0 + aSmokeParams.y * 0.15 * (age / max(0.001, driftDelay)),\n              isDelayActive\n            );\n            float sizeNoise = (fract(seed * 7.13) - 0.5) * 0.12;\n            gl_PointSize = aSize * growthScale * (1.0 + sizeNoise);\n          }\n        } else {\n          float sizeNoise = (fract(aSeed * 7.13) - 0.5) * 0.12;\n          gl_PointSize = aSize * (1.0 + sizeNoise);\n        }\n        "), e.fragmentShader = "\n        #define MAX_LIGHTS 4\n        uniform float uTime;\n        uniform float uActiveLightCount;\n        uniform float uVolumetricScattering;\n        uniform vec3 uLightPositions[MAX_LIGHTS];\n        uniform vec3 uLightColors[MAX_LIGHTS];\n        uniform float uLightIntensities[MAX_LIGHTS];\n        uniform float uLightRadii[MAX_LIGHTS];\n        uniform vec3 uFlashPos;\n        uniform vec3 uFlashColor;\n        uniform float uFlashIntensity;\n        uniform float uFlashRadius;\n        uniform float uSmokeTintStrength;\n        uniform float uSmokeProximityExponent;\n        varying float vOpacity;\n        varying float vSeed;\n        varying vec3 vWorldPos;\n        varying float vGpuIsDead;\n        varying float vLifeProgress;\n      " + e.fragmentShader.replace("#include <map_particle_fragment>", "\n        if (vGpuIsDead > 0.5) discard;\n        #ifdef USE_MAP\n          float angle = vSeed * 6.2831853 + uTime * (0.04 + fract(vSeed * 9.17) * 0.05);\n          vec2 centered = gl_PointCoord - vec2(0.5);\n          float s = sin(angle);\n          float c = cos(angle);\n          vec2 rotated = vec2(\n            centered.x * c - centered.y * s,\n            centered.x * s + centered.y * c\n          );\n\n          // Organic harmonic contour warping that softens as the cloud expands and diffuses\n          float pAngle = atan(rotated.y, rotated.x);\n          float pDist = length(rotated);\n          float warpStrength = mix(1.0, 0.45, vLifeProgress);\n          float warp = (\n            sin(pAngle * 3.0 + vSeed * 11.3 + uTime * 0.22) * 0.11\n            + cos(pAngle * 5.0 - vSeed * 7.7 - uTime * 0.16) * 0.07\n          ) * warpStrength;\n          vec2 warpedCoord = rotated * (1.0 + warp) + vec2(0.5);\n          vec4 mapTexel = texture2D( map, warpedCoord );\n\n          // Progressive Radial Diffusion: crisp cauliflower at birth, ultra-soft Gaussian veil as it expands\n          float innerEdge = mix(0.36, 0.08, vLifeProgress);\n          float edgeCutoff = smoothstep(0.50, innerEdge, pDist * (1.0 + warp * 0.55));\n\n          // Soft Internal Billowing: gentle internal rolling density (0.80..1.0), never punches holes to 0\n          vec2 billowUv = rotated * 3.6\n            + vec2(vSeed * 17.3, -vSeed * 11.9)\n            + vec2(uTime * 0.20, -uTime * 0.14);\n          float b1 = sin(billowUv.x + sin(billowUv.y * 1.3 + vSeed * 6.2831)) * 0.5 + 0.5;\n          float b2 = cos(billowUv.y * 1.8 - cos(billowUv.x * 1.6 + uTime * 0.30)) * 0.5 + 0.5;\n          float billowNoise = b1 * 0.60 + b2 * 0.40;\n          float billowDensity = mix(0.80, 1.0, billowNoise);\n\n          mapTexel.a *= edgeCutoff * billowDensity;\n          diffuseColor *= mapTexel;\n        #endif\n\n        // Troi dem: khoi khong tu phat sang, co mau tram toi mac dinh\n        vec3 nightAmbient = diffuseColor.rgb * 0.16;\n        vec3 weightedTintSum = vec3(0.0);\n        float totalTintWeight = 0.0;\n        float totalIllumAccum = 0.0;\n\n        // Pseudo-spherical normal across billboard point sprite\n        vec2 centeredP = gl_PointCoord - vec2(0.5);\n        float r2 = clamp(dot(centeredP, centeredP) * 4.0, 0.0, 1.0);\n        float nz = sqrt(max(0.0, 1.0 - r2));\n        float edgeScattering = pow(1.0 - nz, 1.6) * 0.55;\n        vec3 viewToSmokeDir = normalize(vWorldPos - cameraPosition);\n\n        int activeLights = int(clamp(uActiveLightCount, 0.0, float(MAX_LIGHTS)));\n\n        if (activeLights > 0) {\n          for (int i = 0; i < MAX_LIGHTS; i++) {\n            if (i >= activeLights) {\n              break;\n            }\n            float lIntensity = uLightIntensities[i];\n            if (lIntensity <= 0.001) {\n              continue;\n            }\n\n            vec3 lPos = uLightPositions[i];\n            vec3 lColor = uLightColors[i];\n            float lRadius = max(10.0, uLightRadii[i]);\n\n            vec3 toLight = lPos - vWorldPos;\n            float distToLight = length(toLight);\n            if (distToLight >= lRadius) {\n              continue;\n            }\n\n            float lightAtten = clamp(1.0 - distToLight / lRadius, 0.0, 1.0);\n            lightAtten = lightAtten * lightAtten;\n\n            vec2 dirToLight2D = normalize(toLight.xz + vec2(0.0001));\n            float NdotL = clamp(\n              dot(centeredP * 2.0, dirToLight2D) * 0.45 + nz * 0.55 + 0.2,\n              0.2,\n              1.25\n            );\n\n            float scatteringTerm = edgeScattering;\n            float phaseFactor = 1.0;\n            if (uVolumetricScattering > 0.5) {\n              vec3 lightDir3D = toLight / max(distToLight, 0.001);\n              // cosTheta: +1 when explosion is behind smoke (silver-lining backlit), -1 when in front\n              float cosTheta = dot(viewToSmokeDir, lightDir3D);\n              float gFwd = 0.52;\n              float hgFwd = (1.0 - gFwd * gFwd) / pow(max(0.08, 1.0 + gFwd * gFwd - 2.0 * gFwd * cosTheta), 1.5);\n              float gBack = -0.25;\n              float hgBack = (1.0 - gBack * gBack) / pow(max(0.08, 1.0 + gBack * gBack - 2.0 * gBack * cosTheta), 1.5);\n              phaseFactor = clamp(0.60 * hgFwd + 0.40 * hgBack, 0.45, 1.65);\n\n              // Self-shadowing optical depth: dense center absorbs backlit energy while ruffled rims glow\n              float rimGlow = pow(1.0 - nz, 1.45) * clamp(hgFwd * 0.42, 0.12, 0.85);\n              float coreTransmittance = mix(1.0, 0.72 + 0.28 * (1.0 - nz), clamp(cosTheta * 0.5 + 0.5, 0.0, 1.0));\n              scatteringTerm = rimGlow;\n              NdotL *= coreTransmittance;\n            }\n\n            float lightIllum = (NdotL + scatteringTerm) * phaseFactor * lightAtten * lIntensity * 2.35;\n            float illumFactor = clamp(lightIllum, 0.0, 1.0);\n\n            // Proximity-dominant weighting: nearest light dominates smoke tint smoothly without hard switching\n            float proxWeight = pow(max(0.001, lightAtten), uSmokeProximityExponent) * max(0.05, illumFactor);\n            weightedTintSum += lColor * proxWeight;\n            totalTintWeight += proxWeight;\n            totalIllumAccum += lightIllum;\n          }\n\n          if (totalIllumAccum > 0.001) {\n            float blendWeight = clamp(totalIllumAccum, 0.0, 1.0);\n            vec3 dominantTint = totalTintWeight > 0.0001\n              ? (weightedTintSum / totalTintWeight)\n              : vec3(1.0);\n            // White-dominant smoke illuminated with a subtle tint from the nearest firework\n            vec3 illuminatedWhite = diffuseColor.rgb * 1.48;\n            vec3 softlyTinted = mix(\n              illuminatedWhite,\n              illuminatedWhite * (vec3(0.45) + dominantTint * 0.95),\n              uSmokeTintStrength\n            );\n            float energyBoost = 0.88 + min(totalIllumAccum, 1.8) * 0.24;\n            diffuseColor.rgb = mix(\n              nightAmbient,\n              softlyTinted * energyBoost,\n              blendWeight\n            );\n          } else {\n            diffuseColor.rgb = nightAmbient;\n          }\n        } else if (uFlashIntensity > 0.001) {\n          // Fallback legacy single-light path\n          vec3 toLight = uFlashPos - vWorldPos;\n          float distToFlash = length(toLight);\n          float flashAtten = clamp(1.0 - distToFlash / uFlashRadius, 0.0, 1.0);\n          flashAtten = flashAtten * flashAtten;\n\n          vec2 dirToLight2D = normalize(toLight.xz + vec2(0.0001));\n          float NdotL = clamp(\n            dot(centeredP * 2.0, dirToLight2D) * 0.45 + nz * 0.55 + 0.2,\n            0.2,\n            1.25\n          );\n\n          float totalIllum = (NdotL + edgeScattering) * flashAtten * uFlashIntensity * 2.5;\n          float maxChan = max(uFlashColor.r, max(uFlashColor.g, uFlashColor.b));\n          float minChan = min(uFlashColor.r, min(uFlashColor.g, uFlashColor.b));\n          float colorSat = (maxChan > 0.001) ? ((maxChan - minChan) / maxChan) : 0.0;\n\n          vec3 illuminatedWhite = diffuseColor.rgb * 1.45;\n          float dyeRatio = clamp(0.35 + colorSat * 0.60, 0.35, 0.95);\n          vec3 dyedColor = mix(\n            illuminatedWhite,\n            uFlashColor * 1.85,\n            dyeRatio\n          );\n\n          float illumFactor = clamp(totalIllum, 0.0, 1.0);\n          diffuseColor.rgb = mix(\n            nightAmbient,\n            dyedColor,\n            illumFactor\n          );\n          diffuseColor.rgb += dyedColor * (max(0.0, totalIllum - 1.0) * 0.35);\n        } else {\n          diffuseColor.rgb = nightAmbient;\n        }\n        ").replace("vec4 diffuseColor = vec4( diffuse, opacity );", "\n        vec4 diffuseColor = vec4( diffuse, opacity * vOpacity );\n        ");
		}, this.smokePoints = new e.Points(this.smokeGeometry, this.smokeMaterial), this.smokePoints.frustumCulled = !1, this.scene.add(this.smokePoints), this.initMacroCanopyMesh(), this.setupEventListeners();
	}
	initMacroCanopyMesh() {
		let t = this.maxMacroClouds, r = new e.PlaneGeometry(1, 1), i = new e.InstancedBufferGeometry();
		i.index = r.index, i.attributes.position = r.attributes.position, i.attributes.uv = r.attributes.uv, this.macroCenterArray = new Float32Array(t * 3), this.macroColorArray = new Float32Array(t * 3), this.macroDataArray = new Float32Array(t * 4), this.macroCenterAttr = new e.InstancedBufferAttribute(this.macroCenterArray, 3), this.macroColorAttr = new e.InstancedBufferAttribute(this.macroColorArray, 3), this.macroDataAttr = new e.InstancedBufferAttribute(this.macroDataArray, 4), i.setAttribute("aMacroCenter", this.macroCenterAttr), i.setAttribute("aMacroColor", this.macroColorAttr), i.setAttribute("aMacroData", this.macroDataAttr), i.instanceCount = 0;
		let a = n.SMOKE?.macroCanopy, o = a?.shape || {}, s = a?.disturbance || {}, c = a?.particleLighting || {};
		this.macroDisturbances = [], this.macroDisturbancePosUniform = Array.from({ length: 8 }, () => new e.Vector4(0, 0, 0, 0)), this.macroDisturbanceMetaUniform = Array.from({ length: 8 }, () => new e.Vector4(0, 0, 0, 0)), this.macroParticleLightCountUniform = { value: 0 }, this.macroParticleLightPosUniform = Array.from({ length: 8 }, () => new e.Vector4(0, 0, 0, 0)), this.macroParticleLightColorUniform = Array.from({ length: 8 }, () => new e.Vector4(0, 0, 0, 0));
		let l = new e.ShaderMaterial({
			transparent: !0,
			depthWrite: !1,
			depthTest: !0,
			blending: e.NormalBlending,
			side: e.DoubleSide,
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
				uShapeAspectX: { value: new e.Vector2(o.aspectXMin ?? 1.28, o.aspectXMax ?? 1.72) },
				uShapeAspectY: { value: new e.Vector2(o.aspectYMin ?? .76, o.aspectYMax ?? 1.04) },
				uShapeWindShear: { value: o.windShearStrength ?? .24 },
				uShapeParams: { value: new e.Vector2(o.lobeSpread ?? .17, o.detailWarpStrength ?? .14) },
				uEdgeCarve: { value: new e.Vector2(o.edgeCarveMin ?? .14, o.edgeCarveMax ?? .72) },
				uDisturbanceUvPush: { value: s.uvPushStrength ?? .24 },
				uDisturbancePos: { value: this.macroDisturbancePosUniform },
				uDisturbanceMeta: { value: this.macroDisturbanceMetaUniform },
				uParticleLightCount: this.macroParticleLightCountUniform,
				uParticleLightDye: { value: c.dyeStrength ?? 1.95 },
				uParticleLightPos: { value: this.macroParticleLightPosUniform },
				uParticleLightColor: { value: this.macroParticleLightColorUniform },
				uSmokeTintStrength: this.smokeUniforms.uSmokeTintStrength,
				uSmokeProximityExponent: this.smokeUniforms.uSmokeProximityExponent
			},
			vertexShader: "\n        attribute vec3 aMacroCenter;\n        attribute vec3 aMacroColor;\n        attribute vec4 aMacroData;\n\n        uniform vec3 uWind;\n        uniform vec2 uShapeAspectX;\n        uniform vec2 uShapeAspectY;\n        uniform float uShapeWindShear;\n\n        varying vec2 vUv;\n        varying vec3 vColor;\n        varying float vOpacity;\n        varying float vSeed;\n        varying vec3 vWorldPos;\n        varying vec3 vCamRight;\n        varying vec3 vCamUp;\n\n        void main() {\n          vUv = uv;\n          vColor = aMacroColor;\n          vOpacity = aMacroData.y;\n          vSeed = aMacroData.w;\n\n          // Anisotropic wind-sheared camera-facing billboard (breaks circular symmetry)\n          vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);\n          vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);\n          vCamRight = camRight;\n          vCamUp = camUp;\n\n          float h1 = fract(sin(vSeed * 127.1 + 1.3) * 43758.5453);\n          float h2 = fract(sin(vSeed * 269.5 + 4.7) * 43758.5453);\n          float aspectX = mix(uShapeAspectX.x, uShapeAspectX.y, h1);\n          float aspectY = mix(uShapeAspectY.x, uShapeAspectY.y, h2);\n\n          vec2 shapedPos = vec2(position.x * aspectX, position.y * aspectY);\n          float windAlongRight = clamp(dot(uWind, camRight) * 0.03, -0.45, 0.45);\n          shapedPos.x += shapedPos.y * windAlongRight * uShapeWindShear;\n\n          float rot = aMacroData.z;\n          float c = cos(rot);\n          float s = sin(rot);\n          vec2 rotPos = vec2(\n            shapedPos.x * c - shapedPos.y * s,\n            shapedPos.x * s + shapedPos.y * c\n          );\n          vec3 worldPos = aMacroCenter + (camRight * rotPos.x + camUp * rotPos.y) * aMacroData.x;\n          vWorldPos = worldPos;\n          gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);\n        }\n      ",
			fragmentShader: "\n        #define MAX_LIGHTS 4\n        #define MAX_DISTURBANCES 8\n        #define MAX_PARTICLE_LIGHTS 8\n        uniform sampler2D uMap;\n        uniform float uTime;\n        uniform float uActiveLightCount;\n        uniform float uVolumetricScattering;\n        uniform vec3 uLightPositions[MAX_LIGHTS];\n        uniform vec3 uLightColors[MAX_LIGHTS];\n        uniform float uLightIntensities[MAX_LIGHTS];\n        uniform float uLightRadii[MAX_LIGHTS];\n        uniform vec3 uFlashPos;\n        uniform vec3 uFlashColor;\n        uniform float uFlashIntensity;\n        uniform float uFlashRadius;\n        uniform float uSmokeTintStrength;\n        uniform float uSmokeProximityExponent;\n        uniform vec2 uShapeParams;\n        uniform vec2 uEdgeCarve;\n        uniform float uDisturbanceUvPush;\n        uniform vec4 uDisturbancePos[MAX_DISTURBANCES];\n        uniform vec4 uDisturbanceMeta[MAX_DISTURBANCES];\n        uniform float uParticleLightCount;\n        uniform float uParticleLightDye;\n        uniform vec4 uParticleLightPos[MAX_PARTICLE_LIGHTS];\n        uniform vec4 uParticleLightColor[MAX_PARTICLE_LIGHTS];\n        uniform float uSmokeTintStrength;\n        uniform float uSmokeProximityExponent;\n\n        varying vec2 vUv;\n        varying vec3 vColor;\n        varying float vOpacity;\n        varying float vSeed;\n        varying vec3 vWorldPos;\n        varying vec3 vCamRight;\n        varying vec3 vCamUp;\n\n        float hash11(float p) {\n          return fract(sin(p * 127.1) * 43758.5453123);\n        }\n\n        float evalLobe(vec2 p, vec2 center, vec2 radii) {\n          vec2 q = (p - center) / radii;\n          float d2 = dot(q, q);\n          return exp(-d2 * 1.85);\n        }\n\n        void main() {\n          if (vOpacity <= 0.001) discard;\n\n          vec2 centered = vUv - vec2(0.5);\n          // Quad-edge safety envelope: guarantees 0% square clipping even under strong warp or tearing\n          vec2 edgeAbs = abs(centered);\n          float quadEdgeMask = smoothstep(0.495, 0.32, max(edgeAbs.x, edgeAbs.y));\n          if (quadEdgeMask <= 0.002) discard;\n\n          // Shockwave blast & rocket pierce tearing in true 3D world space\n          vec2 tearUvOffset = vec2(0.0);\n          float tearCarve = 0.0;\n          for (int dIdx = 0; dIdx < MAX_DISTURBANCES; dIdx++) {\n            vec4 dPos = uDisturbancePos[dIdx];\n            vec4 dMeta = uDisturbanceMeta[dIdx];\n            float dStrength = dMeta.y;\n            if (dStrength <= 0.001 || dPos.w <= 0.5) continue;\n\n            vec3 toPixel = vWorldPos - dPos.xyz;\n            float dist3D = length(toPixel);\n            float prog = clamp(dMeta.x, 0.0, 1.0);\n            float isLaunch = dMeta.z;\n            float effRadius = dPos.w * (isLaunch > 0.5\n              ? (0.65 + 0.55 * prog)\n              : (0.42 + 0.78 * smoothstep(0.0, 0.65, prog))\n            );\n            if (dist3D < effRadius) {\n              float falloff = clamp(1.0 - dist3D / effRadius, 0.0, 1.0);\n              float smoothFalloff = pow(falloff, 1.35);\n              vec2 push2D = vec2(dot(toPixel, vCamRight), dot(toPixel, vCamUp));\n              float pushLen = length(push2D);\n              vec2 pushDir = pushLen > 0.001 ? (push2D / pushLen) : vec2(0.0, 1.0);\n              tearUvOffset -= pushDir * smoothFalloff * dStrength * uDisturbanceUvPush;\n              tearCarve += smoothFalloff * dStrength * (isLaunch > 0.5 ? 0.88 : 1.08);\n            }\n          }\n\n          vec2 samplePos = centered + tearUvOffset;\n\n          // Asymmetric 4-lobe organic cloud silhouette derived deterministically from vSeed\n          float spread = uShapeParams.x;\n          float a0 = vSeed * 6.283185;\n          vec2 o1 = vec2(cos(a0), sin(a0) * 0.55) * (spread * (0.55 + 0.45 * hash11(vSeed + 1.1)));\n          vec2 o2 = vec2(cos(a0 + 2.15), sin(a0 + 2.15) * 0.55) * (spread * (0.65 + 0.35 * hash11(vSeed + 2.3)));\n          vec2 o3 = vec2(cos(a0 + 4.25), sin(a0 + 4.25) * 0.55) * (spread * (0.50 + 0.50 * hash11(vSeed + 3.7)));\n          vec2 o4 = vec2((hash11(vSeed + 5.1) - 0.5) * spread * 1.4, -spread * 0.25);\n\n          float lobeMask = 0.0;\n          lobeMask = max(lobeMask, evalLobe(samplePos, o1, vec2(0.27, 0.22)));\n          lobeMask = max(lobeMask, evalLobe(samplePos, o2, vec2(0.24, 0.19)) * 0.92);\n          lobeMask = max(lobeMask, evalLobe(samplePos, o3, vec2(0.22, 0.18)) * 0.85);\n          lobeMask = max(lobeMask, evalLobe(samplePos, o4, vec2(0.29, 0.20)) * 0.90);\n\n          // Dual-tap uMap domain warp for ragged wispy edges (fill-rate friendly)\n          vec2 detailUv = fract(\n            samplePos * 1.45\n            + vec2(vSeed * 3.7 + uTime * 0.022, -vSeed * 2.9 - uTime * 0.015)\n          );\n          vec4 detailTex = texture2D(uMap, detailUv);\n          vec2 warpVec = (detailTex.rg - vec2(0.5)) * uShapeParams.y;\n          vec2 mainUv = clamp(samplePos + warpVec + vec2(0.5), 0.0, 1.0);\n          vec4 tex = texture2D(uMap, mainUv);\n\n          // Subtle low-cost internal wisp modulation\n          vec2 billowUv = samplePos * 3.2 + vec2(vSeed * 17.3 + uTime * 0.09, -vSeed * 11.9 - uTime * 0.06);\n          float b1 = sin(billowUv.x + sin(billowUv.y * 1.4 + vSeed * 6.2831)) * 0.5 + 0.5;\n          float b2 = cos(billowUv.y * 1.6 - cos(billowUv.x * 1.3 + uTime * 0.14)) * 0.5 + 0.5;\n          float wispMod = mix(0.68, 1.12, b1 * 0.55 + b2 * 0.45);\n\n          float rawDensity = lobeMask\n            * mix(0.52, 1.24, tex.a)\n            * mix(0.65, 1.18, detailTex.a)\n            * wispMod\n            - tearCarve * mix(0.72, 1.35, detailTex.a);\n\n          float shapedAlpha = smoothstep(uEdgeCarve.x, uEdgeCarve.y, rawDensity);\n          float alpha = shapedAlpha * quadEdgeMask * vOpacity;\n          if (alpha <= 0.002) discard;\n\n          vec3 baseRgb = vColor * tex.rgb;\n          vec3 nightAmbient = baseRgb * 0.14;\n          vec3 weightedTintSum = vec3(0.0);\n          float totalTintWeight = 0.0;\n          float totalIllumAccum = 0.0;\n\n          float r2 = clamp(dot(centered, centered) * 4.0, 0.0, 1.0);\n          float nz = sqrt(max(0.0, 1.0 - r2));\n          float edgeScattering = pow(1.0 - nz, 1.5) * 0.52;\n          vec3 viewToSmokeDir = normalize(vWorldPos - cameraPosition);\n\n          int activeLights = int(clamp(uActiveLightCount, 0.0, float(MAX_LIGHTS)));\n          for (int i = 0; i < MAX_LIGHTS; i++) {\n            if (i >= activeLights) break;\n            float lIntensity = uLightIntensities[i];\n            if (lIntensity <= 0.001) continue;\n\n            vec3 lPos = uLightPositions[i];\n            vec3 lColor = uLightColors[i];\n            float lRadius = max(10.0, uLightRadii[i] * 1.15);\n\n            vec3 toLight = lPos - vWorldPos;\n            float distToLight = length(toLight);\n            if (distToLight >= lRadius) continue;\n\n            float lightAtten = clamp(1.0 - distToLight / lRadius, 0.0, 1.0);\n            lightAtten = lightAtten * lightAtten;\n\n            vec2 dirToLight2D = normalize(toLight.xz + vec2(0.0001));\n            float NdotL = clamp(\n              dot(centered * 2.0, dirToLight2D) * 0.45 + nz * 0.55 + 0.2,\n              0.2,\n              1.25\n            );\n\n            float scatteringTerm = edgeScattering;\n            float phaseFactor = 1.0;\n            if (uVolumetricScattering > 0.5) {\n              vec3 lightDir3D = toLight / max(distToLight, 0.001);\n              float cosTheta = dot(viewToSmokeDir, lightDir3D);\n              float gFwd = 0.52;\n              float hgFwd = (1.0 - gFwd * gFwd) / pow(max(0.08, 1.0 + gFwd * gFwd - 2.0 * gFwd * cosTheta), 1.5);\n              float gBack = -0.25;\n              float hgBack = (1.0 - gBack * gBack) / pow(max(0.08, 1.0 + gBack * gBack - 2.0 * gBack * cosTheta), 1.5);\n              phaseFactor = clamp(0.60 * hgFwd + 0.40 * hgBack, 0.45, 1.65);\n\n              float rimGlow = pow(1.0 - nz, 1.45) * clamp(hgFwd * 0.42, 0.12, 0.85);\n              float coreTransmittance = mix(1.0, 0.72 + 0.28 * (1.0 - nz), clamp(cosTheta * 0.5 + 0.5, 0.0, 1.0));\n              scatteringTerm = rimGlow;\n              NdotL *= coreTransmittance;\n            }\n\n            float lightIllum = (NdotL + scatteringTerm) * phaseFactor * lightAtten * lIntensity * 2.25;\n            float illumFactor = clamp(lightIllum, 0.0, 1.0);\n            float proxWeight = pow(max(0.001, lightAtten), uSmokeProximityExponent) * max(0.05, illumFactor);\n            weightedTintSum += lColor * proxWeight;\n            totalTintWeight += proxWeight;\n            totalIllumAccum += lightIllum;\n          }\n\n          // Local firework particle illumination (rising launch shells + stable burst star centroids)\n          int activeParticleLights = int(clamp(uParticleLightCount, 0.0, float(MAX_PARTICLE_LIGHTS)));\n          for (int pIdx = 0; pIdx < MAX_PARTICLE_LIGHTS; pIdx++) {\n            if (pIdx >= activeParticleLights) break;\n            vec4 plPos = uParticleLightPos[pIdx];\n            vec4 plCol = uParticleLightColor[pIdx];\n            float plIntensity = plCol.w;\n            if (plIntensity <= 0.001 || plPos.w <= 1.0) continue;\n\n            vec3 toPl = plPos.xyz - vWorldPos;\n            float distPl = length(toPl);\n            if (distPl >= plPos.w) continue;\n\n            float plAtten = clamp(1.0 - distPl / plPos.w, 0.0, 1.0);\n            plAtten = plAtten * plAtten;\n            float plNdotL = clamp(nz * 0.65 + 0.35 + edgeScattering * 0.85, 0.25, 1.4);\n            float plIllum = plNdotL * plAtten * plIntensity * uParticleLightDye;\n            float plFactor = clamp(plIllum, 0.0, 1.0);\n\n            float proxWeight = pow(max(0.001, plAtten), uSmokeProximityExponent) * max(0.05, plFactor) * 1.15;\n            weightedTintSum += plCol.rgb * proxWeight;\n            totalTintWeight += proxWeight;\n            totalIllumAccum += plIllum;\n          }\n\n          vec3 finalRgb = nightAmbient;\n          if (totalIllumAccum > 0.001) {\n            float blendWeight = clamp(totalIllumAccum, 0.0, 1.0);\n            vec3 dominantTint = totalTintWeight > 0.0001\n              ? (weightedTintSum / totalTintWeight)\n              : vec3(1.0);\n            vec3 illuminatedWhite = baseRgb * 1.48;\n            vec3 softlyTinted = mix(\n              illuminatedWhite,\n              illuminatedWhite * (vec3(0.45) + dominantTint * 0.95),\n              uSmokeTintStrength\n            );\n            float energyBoost = 0.88 + min(totalIllumAccum, 1.8) * 0.24;\n            finalRgb = mix(nightAmbient, softlyTinted * energyBoost, blendWeight);\n          }\n\n          if (uFlashIntensity > 0.001) {\n            vec3 toFlash = uFlashPos - vWorldPos;\n            float fDist = length(toFlash);\n            float fRad = max(10.0, uFlashRadius * 1.15);\n            if (fDist < fRad) {\n              float fAtten = clamp(1.0 - fDist / fRad, 0.0, 1.0);\n              fAtten = fAtten * fAtten * uFlashIntensity * 1.0;\n              vec3 flashWhite = mix(baseRgb * 1.35, uFlashColor * 1.35, uSmokeTintStrength);\n              finalRgb += flashWhite * fAtten * 0.45;\n            }\n          }\n\n          gl_FragColor = vec4(finalRgb, alpha);\n        }\n      "
		});
		this.macroCanopyGeometry = i, this.macroCanopyMaterial = l, this.macroCanopyMesh = new e.Mesh(i, l), this.macroCanopyMesh.frustumCulled = !1, this.macroCanopyMesh.renderOrder = -2, this.macroCanopyMesh.layers.enable(1), this.scene.add(this.macroCanopyMesh);
	}
	getMacroWindDispersion() {
		let e = n.SMOKE?.macroCanopy?.windDisperseFactor ?? .18, t = Math.hypot(this.currentWind.x, this.currentWind.z), r = Math.max(0, t / 10);
		return {
			opacityFactor: Math.max(.65, 1 - r * e * .85),
			lifeFactor: Math.max(.55, 1 - r * e * 1.15),
			decayRate: Math.min(1.55, 1 + r * e * 1.25)
		};
	}
	isMacroCloudSaturated(e, t = n.SMOKE?.macroCanopy) {
		if (!e || e.isSaturated) return !0;
		let r = e.pool === "launch", i = t?.launch, a = t?.maxAbsorbs ?? 30, o = t?.maxAbsorbLifeRatio ?? .65, s = r ? i?.maxScale ?? 95 : t?.maxScale ?? 225, c = this.getMacroWindDispersion(), l = (r ? i?.maxOpacity ?? .26 : t?.maxOpacity ?? .24) * Math.min(1.35, Math.max(.5, this.density)) * c.opacityFactor, u = (r ? i?.maxLife ?? 24 : t?.maxLife ?? 32) * this.lifespanMultiplier;
		return e.absorbedCount >= a || e.life > 0 && e.age / e.life >= o || e.life >= u * .99 || e.targetScale >= s * .96 && e.targetOpacity >= l * .94 ? (e.isSaturated = !0, !0) : !1;
	}
	normalizeMacroCanopyMode(e) {
		return e === "off" || e === !1 ? "off" : e === "auto" ? "auto" : "always";
	}
	setMacroCanopyMode(e) {
		let t = this.normalizeMacroCanopyMode(e);
		this.macroCanopyMode = t, this.macroCanopyEnabled = t !== "off", t === "off" ? (this.macroClouds && (this.macroClouds.length = 0), this.macroCanopyGeometry && (this.macroCanopyGeometry.instanceCount = 0), this.macroCanopyMesh && (this.macroCanopyMesh.visible = !1), this._macroAutoGateActive = !1, this._macroAutoExitTimer = 0) : t === "always" && (this._macroAutoExitTimer = 0);
	}
	setMacroCanopyEnabled(e) {
		e ? this.macroCanopyMode === "off" && this.setMacroCanopyMode("always") : this.setMacroCanopyMode("off");
	}
	isMacroCanopyActive() {
		return this.macroCanopyMode === "off" || !this.macroCanopyEnabled ? !1 : this.macroCanopyMode !== "auto" || this._macroAutoGateActive;
	}
	updateMacroPressureGate(e) {
		let t = Math.max(.001, e), r = n.SMOKE?.macroCanopy?.pressureGate, i = Math.max(.05, r?.rateTimeConstantSec ?? 1.35), a = this._macroSpawnAccumulator / t;
		this._macroSpawnAccumulator = 0;
		let o = 1 - Math.exp(-t / i);
		if (this._macroSpawnRateEma += (a - this._macroSpawnRateEma) * o, this.macroCanopyMode !== "auto") {
			this._macroAutoGateActive = !1, this._macroAutoExitTimer = 0;
			return;
		}
		let s = r?.enterSpawnRatePerSec ?? 120, c = r?.exitSpawnRatePerSec ?? 50, l = r?.enterOccupancy ?? .38, u = r?.exitOccupancy ?? .2, d = Math.max(0, r?.exitHoldSec ?? 2), f = Math.max(this.getOccupancyPressure("aerial"), this.getOccupancyPressure("launch"));
		this._macroSpawnRateEma >= s || f >= l ? (this._macroAutoGateActive = !0, this._macroAutoExitTimer = 0) : this._macroAutoGateActive && (this._macroSpawnRateEma <= c && f <= u ? (this._macroAutoExitTimer += t, this._macroAutoExitTimer >= d && (this._macroAutoGateActive = !1, this._macroAutoExitTimer = 0)) : this._macroAutoExitTimer = 0);
	}
	applyMacroCloudGrowth(e, t, n, r = 1) {
		let i = e.pool === "launch" ? n?.launch?.maxScale ?? 95 : n?.maxScale ?? 225, a = (n?.absorbScaleWeight ?? 1) * r, o = (n?.absorbLinearGrowthFactor ?? .035) * r, s = Math.min(1, t / Math.max(1, e.targetScale)), c = o * t * s;
		e.targetScale = Math.min(i, Math.cbrt(e.targetScale * e.targetScale * e.targetScale + t * t * t * a) + c);
	}
	tryInterceptSpawnIntoMacroCloud(e, t, r, i, a, o, s, c, l = !1) {
		let u = n.SMOKE?.macroCanopy;
		if (!u || u.enabled === !1 || this.macroClouds.length === 0 || l && u.launch?.enabled === !1) return !1;
		let d = u.pressureGate, f = u.launch, p = l ? f?.absorbRadiusFactor ?? .55 : d?.interceptRadiusFactor ?? .55, m = l ? f?.minAbsorbRadius ?? 22 : d?.interceptMinRadius ?? 38, h = null, g = Infinity;
		for (let n = 0; n < this.macroClouds.length; n++) {
			let i = this.macroClouds[n];
			if (i.pool === "launch" !== l || this.isMacroCloudSaturated(i, u)) continue;
			let a = Math.max(m, i.scale * p), o = e - i.x, s = t - i.y, c = r - i.z, d = o * o + s * s + c * c;
			d <= a * a && d < g && (g = d, h = i);
		}
		if (!h) return !1;
		let _ = this.getMacroWindDispersion(), v = (l ? f?.maxOpacity ?? .26 : u.maxOpacity ?? .24) * Math.min(1.35, Math.max(.5, this.density)) * _.opacityFactor, y = (l ? f?.maxLife ?? 24 : u.maxLife ?? 32) * this.lifespanMultiplier, b = u.interceptGrowthScale ?? .45, x = u.absorbOpacityStep ?? .14, S = (u.absorbLifeBonusSec ?? .85) * this.lifespanMultiplier * _.lifeFactor;
		return this.applyMacroCloudGrowth(h, i, u, b), h.targetOpacity = Math.min(v, 1 - (1 - h.targetOpacity) * (1 - Math.min(.32, a * x))), h.targetR += (o - h.targetR) * .12, h.targetG += (s - h.targetG) * .12, h.targetB += (c - h.targetB) * .12, h.life = Math.min(y, h.life + S), h.absorbedCount += 1, this.isMacroCloudSaturated(h, u), !0;
	}
	promoteToMacroCloud(e, t, r, i, a, o, s, c, l = 1, u = "general") {
		let d = n.SMOKE?.macroCanopy;
		if (!this.isMacroCanopyActive() || !d || d.enabled === !1 || this.quality === "off") return !1;
		let f = u === "launch" ? "launch" : u === "burstTrail" ? "burstTrail" : "general", p = f === "launch", m = d.launch;
		if (p && m?.enabled === !1) return !1;
		let h = this.getMacroWindDispersion(), g = (p ? m?.mergeRadius ?? 36 : d.mergeRadius ?? 75) * l, _ = g * g, v = (p ? m?.maxOpacity ?? .26 : d.maxOpacity ?? .24) * Math.min(1.35, Math.max(.5, this.density)) * h.opacityFactor, y = (p ? m?.maxLife ?? 24 : d.maxLife ?? 32) * this.lifespanMultiplier, b = null, x = _, S = 0;
		for (let n = 0; n < this.macroClouds.length; n++) {
			let i = this.macroClouds[n];
			if (i.pool === f && S++, i.pool === "launch" !== p || this.isMacroCloudSaturated(i, d)) continue;
			let a = e - i.x, o = t - i.y, s = r - i.z, c = a * a + o * o + s * s;
			c < x && (x = c, b = i);
		}
		if (b) {
			if (this.applyMacroCloudGrowth(b, i, d, 1), b.targetOpacity = Math.min(v, 1 - (1 - b.targetOpacity) * (1 - Math.min(.45, a * .22))), b.targetR += (o - b.targetR) * .22, b.targetG += (s - b.targetG) * .22, b.targetB += (c - b.targetB) * .22, b.targetX += (e - b.targetX) * .12, b.targetY += (t - b.targetY) * .12, b.targetZ += (r - b.targetZ) * .12, p) {
				let e = m?.groundFloorY ?? -46, t = b.targetScale * (m?.groundClearanceScaleFactor ?? .34);
				b.targetY < e + t && (b.targetY = e + t);
			}
			return b.life = Math.min(y, b.life + 2.2 * this.lifespanMultiplier * h.lifeFactor), b.absorbedCount += 1, this.isMacroCloudSaturated(b, d), this.macroPromotionCount++, !0;
		}
		let C = p ? this.maxLaunchMacroClouds : f === "burstTrail" ? this.maxBurstTrailMacroClouds : this.maxGeneralMacroClouds;
		if (S >= C || this.macroClouds.length >= this.maxMacroClouds) return !1;
		let w = p ? m?.baseScaleMin ?? 22 : d.baseScaleMin ?? 48, T = p ? m?.baseScaleMax ?? 32 : d.baseScaleMax ?? 62, E = Math.max(w, Math.min(T, i > 0 ? i * 1.12 : w)), D = Math.min(v, (p ? m?.baseOpacity ?? .13 : d.baseOpacity ?? .11) * Math.min(1.3, Math.max(.5, this.density)) * h.opacityFactor), O = p ? m?.lifeMin ?? 12 : d.lifeMin ?? 18, k = p ? m?.lifeMax ?? 18 : d.lifeMax ?? 26, A = (O + Math.random() * (k - O)) * this.lifespanMultiplier, j = t;
		if (p) {
			let e = m?.groundFloorY ?? -46, t = E * (m?.groundClearanceScaleFactor ?? .34);
			j = Math.max(j, e + t);
		}
		return this.macroClouds.push({
			pool: f,
			x: e,
			y: j,
			z: r,
			targetX: e,
			targetY: j,
			targetZ: r,
			scale: E * .92,
			targetScale: E,
			opacity: D,
			targetOpacity: D,
			r: o,
			g: s,
			b: c,
			targetR: o,
			targetG: s,
			targetB: c,
			age: 0,
			life: A,
			fadeInSec: p ? m?.fadeInSec ?? 1.5 : d.fadeInSec ?? 1.4,
			rotation: (Math.random() - .5) * 2 * (d.shape?.maxTiltRad ?? .36),
			rotSpeed: (Math.random() - .5) * .025,
			seed: Math.random(),
			absorbedCount: 0,
			isSaturated: !1
		}), this.macroPromotionCount++, !0;
	}
	tryAbsorbChildIntoMacroCloud(e, t, r, i, a, o, s, c, l, u, d, f, p, m, h, g = !1) {
		let _ = n.SMOKE?.macroCanopy;
		if (!this.isMacroCanopyActive() || !_ || _.enabled === !1 || this.macroClouds.length === 0) return !1;
		let v = _.launch, y = g ? v?.absorbRadiusFactor ?? .55 : _.absorbRadiusFactor ?? .52, b = g ? v?.minAbsorbRadius ?? 22 : _.minAbsorbRadius ?? 42, x = null, S = Infinity;
		for (let e = 0; e < this.macroClouds.length; e++) {
			let n = this.macroClouds[e];
			if (n.pool === "launch" !== g || this.isMacroCloudSaturated(n, _)) continue;
			let a = Math.max(b, n.scale * y), o = t - n.x, s = r - n.y, c = i - n.z, l = o * o + s * s + c * c;
			l <= a * a && l < S && (S = l, x = n);
		}
		if (!x) return !1;
		let C = this.getMacroWindDispersion(), w = (g ? v?.maxOpacity ?? .26 : _.maxOpacity ?? .24) * Math.min(1.35, Math.max(.5, this.density)) * C.opacityFactor, T = (g ? v?.maxLife ?? 24 : _.maxLife ?? 32) * this.lifespanMultiplier, E = _.absorbOpacityStep ?? .14, D = (_.absorbLifeBonusSec ?? .85) * this.lifespanMultiplier * C.lifeFactor;
		return this.applyMacroCloudGrowth(x, a, _, 1), x.targetOpacity = Math.min(w, 1 - (1 - x.targetOpacity) * (1 - Math.min(.45, o * E))), x.targetR += (s - x.targetR) * .12, x.targetG += (c - x.targetG) * .12, x.targetB += (l - x.targetB) * .12, x.targetX += (t - x.targetX) * .05, x.targetY += (r - x.targetY) * .05, x.targetZ += (i - x.targetZ) * .05, x.life = Math.min(T, x.life + D), x.absorbedCount += 1, this.isMacroCloudSaturated(x, _), this.slotContributed[e] = 1, !0;
	}
	registerMacroDisturbance(e, t, r, i, a, o, s = 0) {
		let c = n.SMOKE?.macroCanopy?.disturbance;
		if (!c || c.enabled === !1 || !this.macroClouds || this.macroClouds.length === 0) return !1;
		let l = Math.min(8, c.maxCount ?? 8);
		this.macroDisturbances ||= [];
		let u = {
			x: e,
			y: t,
			z: r,
			radius: Math.max(1, i),
			strength: Math.max(0, a),
			age: 0,
			duration: Math.max(.1, o),
			mode: s
		};
		if (this.macroDisturbances.length < l) this.macroDisturbances.push(u);
		else {
			let e = 0, t = -1;
			for (let n = 0; n < this.macroDisturbances.length; n++) {
				let r = this.macroDisturbances[n], i = r.age / Math.max(.1, r.duration);
				i > t && (t = i, e = n);
			}
			this.macroDisturbances[e] = u;
		}
		return !0;
	}
	registerLaunchWake(e, t = null, r = null) {
		let i = n.SMOKE?.macroCanopy?.disturbance;
		if (!e || !i || i.enabled === !1 || !this.macroClouds || this.macroClouds.length === 0) return !1;
		let a = i.launchRadius ?? 24, o = i.launchMinStepDist ?? 10;
		if (r && r._lastMacroWakePos) {
			let t = e.x - r._lastMacroWakePos.x, n = e.y - r._lastMacroWakePos.y, i = e.z - r._lastMacroWakePos.z;
			if (t * t + n * n + i * i < o * o) return !1;
		}
		let s = !1;
		for (let t = 0; t < this.macroClouds.length; t++) {
			let n = this.macroClouds[t], r = n.scale * .85 + a, i = e.x - n.x, o = e.y - n.y, c = e.z - n.z;
			if (i * i + o * o + c * c <= r * r) {
				s = !0;
				break;
			}
		}
		return s ? (r && (r._lastMacroWakePos ? (r._lastMacroWakePos.x = e.x, r._lastMacroWakePos.y = e.y, r._lastMacroWakePos.z = e.z) : r._lastMacroWakePos = {
			x: e.x,
			y: e.y,
			z: e.z
		}), this.registerMacroDisturbance(e.x, e.y, e.z, a, i.launchStrength ?? .72, i.launchDurationSec ?? 2.4, 1)) : !1;
	}
	updateMacroDisturbances(e) {
		if (!this.macroDisturbancePosUniform || !this.macroDisturbanceMetaUniform) return;
		let t = this.macroDisturbancePosUniform.length;
		if (!this.macroDisturbances || this.macroDisturbances.length === 0) {
			for (let e = 0; e < t; e++) this.macroDisturbancePosUniform[e].set(0, 0, 0, 0), this.macroDisturbanceMetaUniform[e].set(0, 0, 0, 0);
			return;
		}
		let n = 0;
		for (let r = 0; r < this.macroDisturbances.length; r++) {
			let i = this.macroDisturbances[r];
			if (i.age += e, !(i.age >= i.duration)) {
				if (n !== r && (this.macroDisturbances[n] = i), n < t) {
					let e = i.age / i.duration, t = Math.max(0, 1 - e) ** 1.35;
					this.macroDisturbancePosUniform[n].set(i.x, i.y, i.z, i.radius), this.macroDisturbanceMetaUniform[n].set(e, i.strength * t, i.mode, 0);
				}
				n++;
			}
		}
		this.macroDisturbances.length = n;
		for (let e = n; e < t; e++) this.macroDisturbancePosUniform[e].set(0, 0, 0, 0), this.macroDisturbanceMetaUniform[e].set(0, 0, 0, 0);
	}
	updateMacroCanopy(t) {
		if (!this.macroCanopyGeometry) return;
		this.updateMacroDisturbances(t);
		let r = n.SMOKE?.macroCanopy, i = this.getMacroWindDispersion(), a = r?.windFactorMin ?? .32, o = r?.windFactorMax ?? .5, s = r?.baseScaleMin ?? 48, c = r?.maxScale ?? 225;
		Math.max(1, c - s);
		let l = r?.buoyancy ?? .1, u = Math.min(1, t * (r?.stateLerpRate ?? 1.1)), d = Math.min(1, t * (r?.scaleLerpRate ?? .3)), f = (r?.maxScaleGrowthPerSec ?? 7.5) * t, p = r?.naturalGrowthFactor ?? .45, m = r?.naturalGrowthExponent ?? 1.15, h = 0;
		for (let n = 0; n < this.macroClouds.length; n++) {
			let g = this.macroClouds[n];
			if (g.age += t * i.decayRate, g.age >= g.life) continue;
			this.isMacroCloudSaturated(g, r);
			let _ = g.pool === "launch", v = r?.launch, y = _ ? v?.baseScaleMin ?? 22 : s, b = _ ? v?.maxScale ?? 95 : c, x = Math.max(1, b - y), S = _ ? v?.buoyancy ?? .55 : l, C = Math.min(1, Math.max(0, (g.scale - y) / x)), w = o + (a - o) * C, T = .9 + .2 * g.seed, E = this.currentWind.x * T * w * t, D = (S + this.currentWind.y * .35) * t, O = this.currentWind.z * T * w * t;
			if (g.targetX += E, g.targetY += D, g.targetZ += O, _) {
				let e = v?.groundFloorY ?? -46, t = g.scale * (v?.groundClearanceScaleFactor ?? .34);
				g.targetY < e + t && (g.targetY = e + t);
			}
			g.x += (g.targetX - g.x) * u, g.y += (g.targetY - g.y) * u, g.z += (g.targetZ - g.z) * u;
			let k = (g.targetScale - g.scale) * d;
			g.scale += k > 0 ? Math.min(k, f) : k, g.opacity += (g.targetOpacity - g.opacity) * u, g.r += (g.targetR - g.r) * u, g.g += (g.targetG - g.g) * u, g.b += (g.targetB - g.b) * u, g.rotation += g.rotSpeed * t;
			let A = Math.min(1, Math.max(0, g.age / g.life)), j = e.MathUtils.smoothstep(g.age, 0, g.fadeInSec), M = 1 + p * A ** +m, N = 1 / Math.sqrt(M), P = Math.max(0, 1 - A) ** 1.85, F = g.opacity * j * P * N, I = Math.min(b * 1.15, g.scale * M), L = h * 3, R = h * 4;
			this.macroCenterArray[L] = g.x, this.macroCenterArray[L + 1] = g.y, this.macroCenterArray[L + 2] = g.z, this.macroColorArray[L] = g.r, this.macroColorArray[L + 1] = g.g, this.macroColorArray[L + 2] = g.b, this.macroDataArray[R] = I, this.macroDataArray[R + 1] = F, this.macroDataArray[R + 2] = g.rotation, this.macroDataArray[R + 3] = g.seed, h !== n && (this.macroClouds[h] = g), h++;
		}
		this.macroClouds.length = h, this.macroCanopyGeometry.instanceCount = h, h > 0 && (this.macroCenterAttr.needsUpdate = !0, this.macroColorAttr.needsUpdate = !0, this.macroDataAttr.needsUpdate = !0), this.macroCanopyMesh.visible = h > 0;
	}
	setParticleLights(e = [], t = 0) {
		if (!this.macroParticleLightCountUniform || !this.macroParticleLightPosUniform || !this.macroParticleLightColorUniform) return;
		let r = n.SMOKE?.macroCanopy?.particleLighting;
		if (r?.enabled === !1) {
			this.macroParticleLightCountUniform.value = 0;
			return;
		}
		let i = Math.min(this.macroParticleLightPosUniform.length, r?.maxLights ?? 8), a = Math.min(i, Array.isArray(e) ? e.length : 0);
		if (!(t > 0)) {
			this.macroParticleLightCountUniform.value = a;
			for (let t = 0; t < this.macroParticleLightPosUniform.length; t++) if (t < a && e[t]) {
				let n = e[t];
				this.macroParticleLightPosUniform[t].set(n.x ?? n.position?.x ?? 0, n.y ?? n.position?.y ?? 0, n.z ?? n.position?.z ?? 0, n.radius ?? 80), this.macroParticleLightColorUniform[t].set(n.r ?? n.color?.r ?? 1, n.g ?? n.color?.g ?? .9, n.b ?? n.color?.b ?? .7, n.intensity ?? 1);
			} else this.macroParticleLightPosUniform[t].set(0, 0, 0, 0), this.macroParticleLightColorUniform[t].set(0, 0, 0, 0);
			return;
		}
		let o = n.SMOKE?.lighting, s = 1 - Math.exp(-(o?.lightPosLerpRate ?? 8) * t), c = 1 - Math.exp(-(o?.lightColorLerpRate ?? 4.5) * t), l = 1 - Math.exp(-(o?.lightIntensityAttackRate ?? 10) * t), u = 1 - Math.exp(-(o?.lightIntensityDecayRate ?? 3) * t), d = o?.slotMatchRadius ?? 90, f = d * d, p = this._matchedParticleSlotFlags, m = this._matchedParticleInFlags;
		p.fill(0), m.fill(0);
		for (let t = 0; t < a; t++) {
			let n = e[t];
			if (!n) continue;
			let r = n.x ?? n.position?.x ?? 0, a = n.y ?? n.position?.y ?? 0, o = n.z ?? n.position?.z ?? 0, d = -1, h = f;
			for (let e = 0; e < i; e++) {
				if (p[e] || this.macroParticleLightColorUniform[e].w <= .002) continue;
				let t = this.macroParticleLightPosUniform[e], n = r - t.x, i = a - t.y, s = o - t.z, c = n * n + i * i + s * s;
				c < h && (h = c, d = e);
			}
			if (d !== -1) {
				p[d] = 1, m[t] = 1;
				let e = this.macroParticleLightPosUniform[d], i = this.macroParticleLightColorUniform[d], f = Math.max(0, n.intensity ?? 1), h = f >= i.w ? l : u;
				e.x += (r - e.x) * s, e.y += (a - e.y) * s, e.z += (o - e.z) * s, e.w += ((n.radius ?? 80) - e.w) * s, i.x += ((n.r ?? n.color?.r ?? 1) - i.x) * c, i.y += ((n.g ?? n.color?.g ?? .9) - i.y) * c, i.z += ((n.b ?? n.color?.b ?? .7) - i.z) * c, i.w += (f - i.w) * h;
			}
		}
		for (let t = 0; t < a; t++) {
			if (m[t] || !e[t]) continue;
			let n = e[t], r = -1, a = Infinity;
			for (let e = 0; e < i; e++) {
				if (p[e]) continue;
				let t = this.macroParticleLightColorUniform[e].w;
				if (t <= .002) {
					r = e;
					break;
				}
				t < a && (a = t, r = e);
			}
			if (r !== -1) {
				p[r] = 1;
				let e = this.macroParticleLightPosUniform[r], t = this.macroParticleLightColorUniform[r], i = n.x ?? n.position?.x ?? 0, a = n.y ?? n.position?.y ?? 0, o = n.z ?? n.position?.z ?? 0, d = n.r ?? n.color?.r ?? 1, f = n.g ?? n.color?.g ?? .9, m = n.b ?? n.color?.b ?? .7, h = Math.max(0, n.intensity ?? 1);
				t.w <= .002 ? (e.set(i, a, o, n.radius ?? 80), t.set(d, f, m, h * l)) : (e.x += (i - e.x) * s, e.y += (a - e.y) * s, e.z += (o - e.z) * s, e.w += ((n.radius ?? 80) - e.w) * s, t.x += (d - t.x) * c, t.y += (f - t.y) * c, t.z += (m - t.z) * c, t.w += (h - t.w) * (h >= t.w ? l : u));
			}
		}
		let h = 0;
		for (let e = 0; e < i; e++) {
			let t = this.macroParticleLightColorUniform[e];
			p[e] || (t.w *= 1 - u, t.w <= .002 && (t.w = 0, this.macroParticleLightPosUniform[e].w = 0)), t.w > .002 && (h = e + 1);
		}
		this.macroParticleLightCountUniform.value = h;
	}
	setMultiLights(e = [], t = 0) {
		let r = (n.SMOKE?.qualityMaxLights ?? {
			low: 1,
			medium: 2,
			high: nn,
			unlimited: nn
		})[this.quality] ?? nn, i = Math.min(r, nn), a = Math.min(i, Array.isArray(e) ? e.length : 0);
		if (!(t > 0)) {
			this.smokeUniforms.uActiveLightCount.value = a;
			for (let t = 0; t < nn; t++) if (t < a) {
				let n = e[t];
				n.position && this.smokeUniforms.uLightPositions.value[t].copy(n.position), n.color && this.smokeUniforms.uLightColors.value[t].copy(n.color), this.smokeUniforms.uLightIntensities.value[t] = Math.max(0, Number(n.intensity) || 0), this.smokeUniforms.uLightRadii.value[t] = Math.max(10, Number(n.radius) || 450);
			} else this.smokeUniforms.uLightIntensities.value[t] = 0;
			if (a > 0) {
				let t = e[0];
				t.position && this.smokeUniforms.uFlashPos.value.copy(t.position), t.color && this.smokeUniforms.uFlashColor.value.copy(t.color), this.smokeUniforms.uFlashIntensity.value = t.intensity || 0, this.smokeUniforms.uFlashRadius.value = t.radius || 650;
			} else this.smokeUniforms.uFlashIntensity.value = 0;
			return;
		}
		let o = n.SMOKE?.lighting, s = 1 - Math.exp(-(o?.lightPosLerpRate ?? 8) * t), c = 1 - Math.exp(-(o?.lightColorLerpRate ?? 4.5) * t), l = 1 - Math.exp(-(o?.lightIntensityAttackRate ?? 10) * t), u = 1 - Math.exp(-(o?.lightIntensityDecayRate ?? 3) * t), d = o?.slotMatchRadius ?? 90, f = d * d, p = this._matchedMultiSlotFlags, m = this._matchedMultiInFlags;
		p.fill(0), m.fill(0);
		let h = this.smokeUniforms.uLightPositions.value, g = this.smokeUniforms.uLightColors.value, _ = this.smokeUniforms.uLightIntensities.value, v = this.smokeUniforms.uLightRadii.value;
		for (let t = 0; t < a; t++) {
			let n = e[t];
			if (!n || !n.position) continue;
			let r = -1, a = f;
			for (let e = 0; e < i; e++) {
				if (p[e] || _[e] <= .002) continue;
				let t = h[e].distanceToSquared(n.position);
				t < a && (a = t, r = e);
			}
			if (r !== -1) {
				p[r] = 1, m[t] = 1;
				let e = Math.max(0, Number(n.intensity) || 0), i = e >= _[r] ? l : u;
				h[r].lerp(n.position, s), n.color && g[r].lerp(n.color, c), _[r] += (e - _[r]) * i, v[r] += (Math.max(10, Number(n.radius) || 450) - v[r]) * s;
			}
		}
		for (let t = 0; t < a; t++) {
			if (m[t] || !e[t]) continue;
			let n = e[t], r = -1, a = Infinity;
			for (let e = 0; e < i; e++) if (!p[e]) {
				if (_[e] <= .002) {
					r = e;
					break;
				}
				_[e] < a && (a = _[e], r = e);
			}
			if (r !== -1) {
				p[r] = 1;
				let e = Math.max(0, Number(n.intensity) || 0), t = Math.max(10, Number(n.radius) || 450);
				_[r] <= .002 ? (n.position && h[r].copy(n.position), n.color && g[r].copy(n.color), _[r] = e * l, v[r] = t) : (n.position && h[r].lerp(n.position, s), n.color && g[r].lerp(n.color, c), _[r] += (e - _[r]) * (e >= _[r] ? l : u), v[r] += (t - v[r]) * s);
			}
		}
		let y = 0, b = -1, x = 0;
		for (let e = 0; e < nn; e++) (e >= i || !p[e]) && (_[e] *= 1 - u, _[e] <= .002 && (_[e] = 0)), _[e] > .002 && (y = e + 1, _[e] > x && (x = _[e], b = e));
		this.smokeUniforms.uActiveLightCount.value = y, b === -1 ? this.smokeUniforms.uFlashIntensity.value = 0 : (this.smokeUniforms.uFlashPos.value.copy(h[b]), this.smokeUniforms.uFlashColor.value.copy(g[b]), this.smokeUniforms.uFlashIntensity.value = _[b], this.smokeUniforms.uFlashRadius.value = v[b]);
	}
	setBurstFlash(e, t, n, r = 650) {
		e && this.smokeUniforms.uFlashPos.value.copy(e), t && this.smokeUniforms.uFlashColor.value.copy(t), this.smokeUniforms.uFlashIntensity.value = n || 0, this.smokeUniforms.uFlashRadius.value = r || 650, n > .001 && e && t ? this.setMultiLights([{
			position: e,
			color: t,
			intensity: n,
			radius: r
		}]) : this.setMultiLights([]);
	}
	setupEventListeners() {
		this.eventSubscriptions.push(p.on("firework:launch", (e) => this.onLaunch(e)), p.on("firework:burst", (e) => this.onBurst(e)), p.on("firework:clear", () => this.clear()), p.on("smoke:spawn", (e) => {
			e && e.position && e.velocity && this.spawnPuff(e.position, e.velocity, e.options);
		}));
	}
	updateCapacities() {
		let e = this.unlimited ? en.unlimited : en[this.quality] ?? en.medium, t = typeof e == "number" ? Math.round(e * .25) : e?.launch ?? 450, n = typeof e == "number" ? Math.round(e * .75) : e?.aerial ?? 1350;
		if (this.maxPuffs = {
			launch: t,
			aerial: n,
			total: t + n
		}, this.useGpuSimulation) {
			let e = this.getActiveGpuCapacity();
			e <= 0 ? (this.gpuCursor = 0, this.gpuParticleCount = 0) : (this.gpuCursor %= e, this.gpuParticleCount > e && (this.gpuParticleCount = e));
		}
	}
	getActiveGpuCapacity() {
		let e = this.maxPuffs?.total ?? this.maxGpuSmokeParticles;
		return Math.max(0, Math.min(this.maxGpuSmokeParticles, this.allocatedCapacity, e));
	}
	getGpuPartition(e) {
		let t = this.getActiveGpuCapacity();
		if (t <= 0) return {
			start: 0,
			capacity: 0
		};
		let n = Math.max(0, this.maxPuffs?.launch ?? 0), r = Math.max(1, this.maxPuffs?.total ?? t), i = t >= r ? Math.min(t, n) : Math.max(1, Math.min(t - 1, Math.round(n / r * t)));
		return e === "launch" ? {
			start: 0,
			capacity: i
		} : {
			start: i,
			capacity: Math.max(0, t - i)
		};
	}
	computeSpatialCellKey(e, t, n, r, i) {
		let a = 1 / Math.max(1, r), o = Math.max(-2047, Math.min(2047, Math.floor(e * a))) + 2048, s = Math.max(-2047, Math.min(2047, Math.floor(t * a))) + 2048, c = Math.max(-2047, Math.min(2047, Math.floor(n * a))) + 2048;
		return (i & 3) * 68719476736 + o * 16777216 + s * 4096 + c;
	}
	trySpatialMergeGpu(e, t, r, i, a, o, s = {}, c = 1) {
		let l = n.SMOKE?.spatialCoalescence;
		if (!l || !this.spatialCoalescenceEnabled || s.disableCoalescence) return !1;
		let u = t === "launch", d = u ? 1 : s.isSmokeTrail ? 2 : 0, f = u ? l.launchCellSize ?? 9 : s.isSmokeTrail ? l.trailCellSize ?? 7 : l.aerialCellSize ?? 15, p = this.computeSpatialCellKey(e.x, e.y, e.z, f, d), m = this.spatialHash.get(p);
		if (m === void 0) return !1;
		let h = +!!u;
		if (this.slotCategory[m] !== h) return this.spatialHash.delete(p), !1;
		let g = m * 4, _ = this.lifeDataArray[g], v = this.lifeDataArray[g + 1], y = this.currentTime - _, b = l.mergeWindowSec ?? 5.5, x = l.mergeWindowRatio ?? .78, S = Math.max(b, v * x), C = l.maxMerges ?? 36;
		if (_ < 0 || v <= 0 || y < 0 || y >= v || y > S || this.slotDissolving[m] === 1 || this.slotMergeCount[m] >= C) return this.spatialHash.delete(p), !1;
		let w = m * 3, T = Math.max(.001, this.smokeParamsArray[g + 2] || 1), E = this.smokeParamsArray[g + 3] || 0, D = this.lifeDataArray[g + 2] || 0, O = this.lifeDataArray[g + 3] || .5, k = (1 - Math.exp(-T * y)) / T, A = Math.max(0, y - D), j = .78 + .44 * O, M = this.positionsArray[w] + this.velocitiesArray[w] * k + this.currentWind.x * j * A * .72, N = this.positionsArray[w + 1] + this.velocitiesArray[w + 1] * k + E / T * (y - k) + this.currentWind.y * A * .5, P = this.positionsArray[w + 2] + this.velocitiesArray[w + 2] * k + this.currentWind.z * j * A * .72, F = e.x - M, I = e.y - N, L = e.z - P, R = f * 1.15 * c;
		if (F * F + I * I + L * L > R * R) return !1;
		let ee = this.sizesArray[m], z = l.volumeWeight ?? .65, te = l.maxMergedScale ?? 42, B = Math.min(te, Math.cbrt(ee * ee * ee + r * r * r * z));
		this.sizesArray[m] = B, this.smokeParamsArray[g] = B;
		let ne = this.opacitiesArray[m], re = l.opacityWeight ?? .45, V = l.maxMergedOpacity ?? .34, H = Math.min(V, 1 - (1 - ne) * (1 - Math.min(.95, i * re)));
		this.opacitiesArray[m] = H;
		let ie = this.slotMergeCount[m], ae = 1 / (ie + 2);
		this.colorsArray[w] += (o.r - this.colorsArray[w]) * ae, this.colorsArray[w + 1] += (o.g - this.colorsArray[w + 1]) * ae, this.colorsArray[w + 2] += (o.b - this.colorsArray[w + 2]) * ae;
		let U = l.lifeExtendFactor ?? .12, oe = l.maxLifeMultiplier ?? 1.45, se = this.slotBaseLife[m] > 0 ? this.slotBaseLife[m] : v, ce = Math.min(se * oe, v + a * U);
		if (ce > v + .001) {
			this.lifeDataArray[g + 1] = ce;
			let e = n.SMOKE?.zeroPopping?.reclaimProgress ?? .88, t = Math.floor(this.currentTime / rn), r = _ + ce * e, i = Math.floor(r / rn), a = t + Math.max(1, Math.min(255, i - t)), o = this.slotExpiryBucket[m];
			if (o !== a && o > this.lastSweptBucket) {
				let e = o & on, t = a & on;
				this.expiryBuckets[e] > 0 && this.expiryBuckets[e]--, this.expiryBuckets[t]++, u ? (this.launchExpiryBuckets[e] > 0 && this.launchExpiryBuckets[e]--, this.launchExpiryBuckets[t]++) : (this.aerialExpiryBuckets[e] > 0 && this.aerialExpiryBuckets[e]--, this.aerialExpiryBuckets[t]++), this.slotExpiryBucket[m] = a;
			}
			let s = _ + ce;
			s > this.maxAliveExpiryTime && (this.maxAliveExpiryTime = s);
		}
		this.slotMergeCount[m] = ie + 1, this.markGpuIndexDirty(m);
		let W = n.SMOKE?.macroCanopy, le = W?.launch, ue = u && le?.enabled !== !1, G = u ? le?.promoteMinMerges ?? 4 : W?.promoteMinMerges ?? 5, K = u ? le?.promoteMinScale ?? 24 : W?.promoteMinScale ?? 44;
		if ((!u || ue) && this.isMacroCanopyActive() && W?.enabled !== !1 && (this.slotMergeCount[m] >= G || B >= K)) {
			let e = u ? "launch" : this.slotOriginType[m] === 1 || s.isSmokeTrail || s.isBurstSmoke || s.category === "burst" ? "burstTrail" : "general";
			this.promoteToMacroCloud(M, N, P, B, H, this.colorsArray[w], this.colorsArray[w + 1], this.colorsArray[w + 2], 1, e);
		}
		return !0;
	}
	consolidateMidAirGpu() {
		let e = n.SMOKE?.spatialCoalescence;
		if (!this.spatialCoalescenceEnabled || !e || e.midAirEnabled === !1 || !this.isMacroCanopyActive()) return 0;
		let t = Math.min(this.gpuParticleCount, this.getActiveGpuCapacity());
		if (t < 1 || t < 2 && this.macroClouds.length === 0) return 0;
		let r = e.midAirMinAgeSec ?? 1.4, i = e.midAirCellScale ?? 1.35, a = Math.max(.05, e.midAirDissolveSec ?? 1.15), o = n.SMOKE?.zeroPopping?.reclaimProgress ?? .88, s = Math.floor(this.currentTime / rn);
		this.midAirHash.clear();
		let c = 0;
		for (let l = 0; l < t; l++) {
			if (this.slotContributed[l] === 1) continue;
			let t = this.slotCategory[l] === 1, u = n.SMOKE?.macroCanopy?.launch?.enabled !== !1;
			if (t && !u) continue;
			let d = l * 4, f = this.lifeDataArray[d], p = this.lifeDataArray[d + 1];
			if (f < 0 || p <= 0) continue;
			let m = this.currentTime - f;
			if (m < (t ? r * .65 : r) || m >= p) continue;
			let h = m / p;
			if (h >= .82) continue;
			let g = (t ? e.launchCellSize ?? 10 : e.aerialCellSize ?? 18) * i, _ = l * 3, v = Math.max(.001, this.smokeParamsArray[d + 2] || 1), y = this.smokeParamsArray[d + 3] || 0, b = this.lifeDataArray[d + 2] || 0, x = this.lifeDataArray[d + 3] || .5, S = (1 - Math.exp(-v * m)) / v, C = Math.max(0, m - b), w = .78 + .44 * x, T = this.positionsArray[_] + this.velocitiesArray[_] * S + this.currentWind.x * w * C * .72, E = this.positionsArray[_ + 1] + this.velocitiesArray[_ + 1] * S + y / v * (m - S) + this.currentWind.y * C * .5, D = this.positionsArray[_ + 2] + this.velocitiesArray[_ + 2] * S + this.currentWind.z * w * C * .72;
			if (this.macroClouds.length > 0 && this.tryAbsorbChildIntoMacroCloud(l, T, E, D, this.sizesArray[l], this.opacitiesArray[l], this.colorsArray[_], this.colorsArray[_ + 1], this.colorsArray[_ + 2], m, h, b, a, o, s, t)) {
				c++, this.midAirMergeCount++;
				continue;
			}
			let O = this.computeSpatialCellKey(T, E, D, g, +!!t), k = this.midAirHash.get(O);
			if (k === void 0) {
				this.midAirHash.set(O, l);
				continue;
			}
			let A = k * 3, j = Math.cbrt(this.sizesArray[k] ** 3 + this.sizesArray[l] ** 3), M = Math.max(this.opacitiesArray[k], this.opacitiesArray[l]), N = (this.colorsArray[A] + this.colorsArray[_]) * .5, P = (this.colorsArray[A + 1] + this.colorsArray[_ + 1]) * .5, F = (this.colorsArray[A + 2] + this.colorsArray[_ + 2]) * .5, I = t ? "launch" : this.slotOriginType[k] === 1 || this.slotOriginType[l] === 1 ? "burstTrail" : "general";
			this.promoteToMacroCloud(T, E, D, j, M, N, P, F, 1, I) && (this.slotContributed[k] = 1, this.slotContributed[l] = 1, this.midAirHash.delete(O), c++, this.midAirMergeCount++);
		}
		return c;
	}
	sweepExpiryBuckets() {
		let e = Math.floor(this.currentTime / rn);
		if (e < this.lastSweptBucket) {
			this.expiryBuckets.fill(0), this.launchExpiryBuckets.fill(0), this.aerialExpiryBuckets.fill(0), this.liveGpuCount = 0, this.liveLaunchGpuCount = 0, this.liveAerialGpuCount = 0, this.lastSweptBucket = e;
			return;
		}
		let t = e - this.lastSweptBucket;
		if (!(t <= 0)) {
			if (t >= an) this.expiryBuckets.fill(0), this.launchExpiryBuckets.fill(0), this.aerialExpiryBuckets.fill(0), this.liveGpuCount = 0, this.liveLaunchGpuCount = 0, this.liveAerialGpuCount = 0, this.lastSweptBucket = e;
			else {
				for (let t = this.lastSweptBucket + 1; t <= e; t++) {
					let e = t & on, n = this.launchExpiryBuckets[e];
					n > 0 && (this.liveLaunchGpuCount = Math.max(0, this.liveLaunchGpuCount - n), this.launchExpiryBuckets[e] = 0);
					let r = this.aerialExpiryBuckets[e];
					r > 0 && (this.liveAerialGpuCount = Math.max(0, this.liveAerialGpuCount - r), this.aerialExpiryBuckets[e] = 0);
					let i = this.expiryBuckets[e];
					i > 0 && (this.liveGpuCount = Math.max(0, this.liveGpuCount - i), this.expiryBuckets[e] = 0);
				}
				this.liveGpuCount = this.liveLaunchGpuCount + this.liveAerialGpuCount, this.lastSweptBucket = e;
			}
		}
	}
	getOccupancyPressure(e = null) {
		if (this.useGpuSimulation) {
			if (this.sweepExpiryBuckets(), e === "launch") {
				let e = this.getGpuPartition("launch");
				return e.capacity <= 0 ? 1 : Math.min(1, Math.max(0, this.liveLaunchGpuCount / e.capacity));
			}
			if (e === "aerial") {
				let e = this.getGpuPartition("aerial");
				return e.capacity <= 0 ? 1 : Math.min(1, Math.max(0, this.liveAerialGpuCount / e.capacity));
			}
			let t = this.getActiveGpuCapacity();
			return t <= 0 ? 1 : Math.min(1, Math.max(0, this.liveGpuCount / t));
		}
		if (e === "launch") {
			let e = this.maxPuffs?.launch ?? 0;
			return e <= 0 ? 1 : Math.min(1, Math.max(0, this.activeLaunchCount / e));
		}
		if (e === "aerial") {
			let e = this.maxPuffs?.aerial ?? 0;
			return e <= 0 ? 1 : Math.min(1, Math.max(0, this.activeAerialCount / e));
		}
		let t = this.maxPuffs?.total ?? 0;
		return t <= 0 ? 1 : Math.min(1, Math.max(0, this.puffs.length / t));
	}
	computeSpawnLod(e) {
		let t = n.SMOKE?.zeroPopping;
		if (t && t.enabled === !1) return {
			lodScale: 1,
			allowStreaks: !0,
			allowTufts: !0,
			allowLobes: !0,
			allowCore: !0,
			scaleBoost: 1,
			opacityScale: 1
		};
		let r = t?.lodStartPressure ?? .45;
		if (e < r) return {
			lodScale: 1,
			allowStreaks: !0,
			allowTufts: !0,
			allowLobes: !0,
			allowCore: !0,
			scaleBoost: 1,
			opacityScale: 1
		};
		let i = Math.min(1, (e - r) / Math.max(.05, .95 - r)), a = Math.max(.15, 1 - i * .85), o = t?.streakDropPressure ?? .55, s = t?.tuftDropPressure ?? .68, c = t?.lobeDropPressure ?? .82, l = t?.volumeCompensationMax ?? .25, u = t?.alphaSoftenMax ?? .12;
		return {
			lodScale: a,
			allowStreaks: e < o,
			allowTufts: e < s,
			allowLobes: e < c,
			allowCore: e < .98,
			scaleBoost: 1 + (1 - a) * l,
			opacityScale: 1 - (1 - a) * u
		};
	}
	setQuality(e) {
		this.quality = e, this.smokeUniforms?.uVolumetricScattering && (this.smokeUniforms.uVolumetricScattering.value = +(e === "medium" || e === "high")), this.updateCapacities(), this.quality === "off" ? (this.clear(), this.smokePoints.visible = !1) : this.smokePoints.visible = !0;
	}
	setUnlimited(e) {
		this.unlimited = !!e, this.updateCapacities();
	}
	setLifespanMultiplier(e) {
		this.lifespanMultiplier = Math.max(.5, Math.min(10, Number(e) || 1));
	}
	setDensity(e) {
		this.density = Math.max(.1, e);
	}
	updateWindVectors() {
		this.atmosphereManager.windDirection = this.windDirection, this.atmosphereManager.windSpeed = this.windSpeed, this.atmosphereManager.updateWindVectors(), this.baseWind.copy(this.atmosphereManager.baseWind), this.currentWind.copy(this.atmosphereManager.currentWind);
	}
	setWindDirection(e) {
		this.windDirection = Number(e) || 0, this.updateWindVectors();
	}
	setWindSpeed(e) {
		this.windSpeed = Math.max(0, e), this.updateWindVectors();
	}
	setGpuSimulation(e) {
		this.useGpuSimulation = !!e, this.smokeUniforms?.uGpuSim && (this.smokeUniforms.uGpuSim.value = +!!this.useGpuSimulation), this.clear();
	}
	isGpuSimulationEnabled() {
		return !!this.useGpuSimulation;
	}
	markGpuIndexDirty(e) {
		this.gpuDirtyMin === -1 ? (this.gpuDirtyMin = e, this.gpuDirtyMax = e) : (e < this.gpuDirtyMin && (this.gpuDirtyMin = e), e > this.gpuDirtyMax && (this.gpuDirtyMax = e));
	}
	destroy() {
		for (let e of this.eventSubscriptions) e();
		this.clear(), this.smokeTexture && this.smokeTexture.dispose(), this.smokeGeometry && this.smokeGeometry.dispose(), this.smokeMaterial && this.smokeMaterial.dispose(), this.scene.remove(this.smokePoints);
	}
	createSmokeTexture() {
		if (typeof document > "u") return null;
		let t = document.createElement("canvas");
		t.width = 128, t.height = 128;
		let n = t.getContext("2d");
		[
			{
				x: 62,
				y: 65,
				r: 25,
				alpha: .72
			},
			{
				x: 67,
				y: 61,
				r: 21,
				alpha: .62
			},
			{
				x: 81,
				y: 53,
				r: 21,
				alpha: .54
			},
			{
				x: 46,
				y: 57,
				r: 22,
				alpha: .5
			},
			{
				x: 53,
				y: 82,
				r: 20,
				alpha: .48
			},
			{
				x: 83,
				y: 77,
				r: 18,
				alpha: .45
			},
			{
				x: 66,
				y: 43,
				r: 18,
				alpha: .46
			},
			{
				x: 43,
				y: 70,
				r: 17,
				alpha: .44
			},
			{
				x: 85,
				y: 62,
				r: 16,
				alpha: .4
			},
			{
				x: 70,
				y: 87,
				r: 16,
				alpha: .42
			}
		].forEach((e) => {
			let t = n.createRadialGradient(e.x, e.y, e.r * .1, e.x, e.y, e.r);
			t.addColorStop(0, `rgba(255, 255, 255, ${e.alpha})`), t.addColorStop(.45, `rgba(255, 255, 255, ${e.alpha * .65})`), t.addColorStop(.8, `rgba(255, 255, 255, ${e.alpha * .2})`), t.addColorStop(1, "rgba(255, 255, 255, 0.0)"), n.fillStyle = t, n.beginPath(), n.arc(e.x, e.y, e.r, 0, Math.PI * 2), n.fill();
		});
		let r = new e.CanvasTexture(t);
		return r.needsUpdate = !0, r;
	}
	addSmokePoint(e, t, r = {}) {
		this.quality !== "off" && (!n.SMOKE?.disableFlightSmoke || r.category === "burst" || r.force) && this.spawnPuff(e, t, {
			category: "aerial",
			...r
		});
	}
	spawnPuff(t, r, i = {}) {
		if (this.quality === "off") return;
		let a = i.category === "launch" ? "launch" : "aerial", o = n.SMOKE, s = o.trailLifeMin + Math.random() * (o.trailLifeMax - o.trailLifeMin), c = (i.life ?? s) * this.lifespanMultiplier;
		if (this.useGpuSimulation && !i.cpuOnly) {
			let e = this.getActiveGpuCapacity(), n = this.getGpuPartition(a);
			if (e <= 0 || n.capacity <= 0) return;
			this.sweepExpiryBuckets();
			let s = a === "launch";
			this._macroSpawnAccumulator += 1;
			let l = i.color || sn, u = (i.scale ?? o.trailBaseScale) * this.density, d = (i.opacity ?? o.trailOpacity) * this.density;
			if (!i.disableCoalescence && this.macroCanopyMode === "auto" && this._macroAutoGateActive && this.macroClouds.length > 0 && this.tryInterceptSpawnIntoMacroCloud(t.x, t.y, t.z, u, d, l.r, l.g, l.b, s)) {
				this.macroSpawnInterceptCount++;
				return;
			}
			let f = o?.overflowCascade, p = !f || f.enabled !== !1, m = f?.retentionFloor ?? .8, h = !s && e >= 64 ? this.getOccupancyPressure("aerial") : 0, g = p && !s && e >= 64 && h >= m, _ = g ? f?.stage1MergeRadiusScale ?? 1.5 : 1;
			if (this.spatialCoalescenceEnabled && !i.disableCoalescence && (!i.isSmokeTrail || g) && (!i.skipSpawnMerge || g) && e >= 64 && this.trySpatialMergeGpu(t, a, u, d, c, l, i, _)) return;
			let v = o?.spatialCoalescence, y = o?.coalescenceEnabled !== !1 && i.isNucleus === !1 && !i.disableCoalescence && e >= 64, b = (v?.satelliteMaxLife ?? 6.5) * this.lifespanMultiplier, x = y ? Math.min(b, c * (v?.satelliteLifeRatio ?? .24)) : c, S = o?.zeroPopping, C = !S || S.enabled !== !1, w = g ? f?.stage1ReclaimProgress ?? .8 : S?.reclaimProgress ?? .88, T = f?.macroAbsorptionRadiusScale ?? 1.5, E = !!(i.isSmokeTrail || i.isBurstSmoke || i.category === "burst"), D = E ? "burstTrail" : "general";
			if (C && !s && e >= 64 && this.liveAerialGpuCount >= n.capacity) {
				p && this.promoteToMacroCloud(t.x, t.y, t.z, u, d, l.r, l.g, l.b, T, D) && this.overflowMacroAbsorbCount++;
				return;
			}
			let O = s || i.category === "burst" || i.isNucleus ? 2 : 1, k = -1, A = -1, j = -1, M = Math.min(24, e), N = this.gpuCursor % e;
			for (let t = 0; t < M; t++) {
				let n = (N + t) % e, r = n * 4, i = this.lifeDataArray[r], a = this.lifeDataArray[r + 1], o = this.currentTime - i;
				if (i < 0 || a <= 0 || o >= a) {
					k = n;
					break;
				}
				if (o / a >= w && A === -1) A = n;
				else if (!C) {
					let e = this.priorityArray[n];
					(O > e && j === -1 || O === e && e < 2 && j === -1) && (j = n);
				}
			}
			if (k === -1 && A !== -1 ? k = A : k === -1 && !C && j !== -1 ? k = j : k === -1 && s && e >= 64 && this.gpuParticleCount < e && (k = this.gpuParticleCount), k === -1) {
				this.gpuCursor = (N + M) % e, p && !s && this.promoteToMacroCloud(t.x, t.y, t.z, u, d, l.r, l.g, l.b, T, D) && this.overflowMacroAbsorbCount++;
				return;
			}
			let P = k, F = this.slotExpiryBucket[P];
			if (F > this.lastSweptBucket) {
				let e = F & on;
				this.expiryBuckets[e] > 0 && this.expiryBuckets[e]--, this.slotCategory[P] === 1 ? (this.launchExpiryBuckets[e] > 0 && this.launchExpiryBuckets[e]--, this.liveLaunchGpuCount = Math.max(0, this.liveLaunchGpuCount - 1)) : (this.aerialExpiryBuckets[e] > 0 && this.aerialExpiryBuckets[e]--, this.liveAerialGpuCount = Math.max(0, this.liveAerialGpuCount - 1)), this.liveGpuCount = this.liveLaunchGpuCount + this.liveAerialGpuCount;
			}
			let I = P * 3, L = P * 4;
			this.positionsArray[I] = t.x, this.positionsArray[I + 1] = t.y, this.positionsArray[I + 2] = t.z, this.velocitiesArray[I] = r.x, this.velocitiesArray[I + 1] = r.y, this.velocitiesArray[I + 2] = r.z;
			let R = i.color || sn;
			this.colorsArray[I] = R.r, this.colorsArray[I + 1] = R.g, this.colorsArray[I + 2] = R.b;
			let ee = g ? f?.stage1ScaleBoost ?? 1.32 : 1, z = (i.scale ?? o.trailBaseScale) * this.density * ee, te = (i.opacity ?? o.trailOpacity) * this.density, B = i.seed ?? Math.random();
			this.sizesArray[P] = z, this.opacitiesArray[P] = te, this.seedsArray[P] = B, this.lifeDataArray[L] = this.currentTime, this.lifeDataArray[L + 1] = x, this.lifeDataArray[L + 2] = i.driftDelay ?? 0, this.lifeDataArray[L + 3] = B;
			let ne = !!i.isNucleus, re = i.growth ?? o.trailGrowth, V = ne ? Math.max(1, Number(i.nucleusBoost ?? o.coalescenceExpansionBoost ?? 1.5)) : 1, H = ne ? re * V : re, ie = i.drag ?? o.trailDrag, ae = i.buoyancy ?? o.trailBuoyancy;
			if (this.smokeParamsArray[L] = z, this.smokeParamsArray[L + 1] = H, this.smokeParamsArray[L + 2] = ie, this.smokeParamsArray[L + 3] = ae, this.isLaunchArray[P] = +!!s, this.priorityArray[P] = O, this.slotCategory[P] = +!!s, this.slotOriginType[P] = +!!E, this.slotMergeCount[P] = 0, this.slotDissolving[P] = 0, this.slotBaseLife[P] = x, ne && this.spatialCoalescenceEnabled && !i.disableCoalescence && e >= 64) {
				let e = s ? 1 : i.isSmokeTrail ? 2 : 0, n = s ? v?.launchCellSize ?? 9 : i.isSmokeTrail ? v?.trailCellSize ?? 7 : v?.aerialCellSize ?? 15, r = this.computeSpatialCellKey(t.x, t.y, t.z, n, e);
				this.spatialHash.set(r, P);
			}
			let U = Math.floor(this.currentTime / rn), oe = this.currentTime + x * w, se = Math.floor(oe / rn), ce = U + Math.max(1, Math.min(255, se - U)), W = ce & on;
			this.expiryBuckets[W]++, s ? (this.launchExpiryBuckets[W]++, this.liveLaunchGpuCount++) : (this.aerialExpiryBuckets[W]++, this.liveAerialGpuCount++), this.slotExpiryBucket[P] = ce, this.liveGpuCount = this.liveLaunchGpuCount + this.liveAerialGpuCount;
			let le = this.currentTime + x;
			le > this.maxAliveExpiryTime && (this.maxAliveExpiryTime = le), this.markGpuIndexDirty(P);
			let ue = (P + 1) % e;
			ue < N && (this.gpuDirtyWrapped = !0), this.gpuCursor = ue, this.gpuParticleCount < e && (this.gpuParticleCount = Math.min(e, Math.max(this.gpuParticleCount, P + 1))), this.activePuffCount = this.gpuParticleCount, s ? this.activeLaunchCount = Math.min(n.capacity, this.activeLaunchCount + 1) : this.activeAerialCount = Math.min(n.capacity, this.activeAerialCount + 1);
			return;
		}
		let l = this.maxPuffs[a] ?? 0, u = a === "launch" ? this.activeLaunchCount : this.activeAerialCount;
		if (l === 0 || u >= l || this.puffs.length >= tn) return;
		let d = i.growth ?? o.trailGrowth, f = !!i.isHaze, p = o.hazeChance ?? .22, m = !!(i.isNucleus === void 0 ? i.isHazePromoter === void 0 ? Math.random() < p : i.isHazePromoter : i.isNucleus), h = !f && m, g = i.nucleusBoost ?? o.coalescenceExpansionBoost ?? 3.5;
		this.puffs.push({
			category: a,
			position: t.clone(),
			velocity: r.clone(),
			age: 0,
			life: c,
			initialLife: c,
			growth: d,
			drag: i.drag ?? o.trailDrag,
			buoyancy: i.buoyancy ?? o.trailBuoyancy,
			seed: i.seed ?? Math.random(),
			color: i.color ? i.color.clone() : new e.Color(15922681),
			baseScale: (i.scale ?? o.trailBaseScale) * this.density,
			baseOpacity: (i.opacity ?? o.trailOpacity) * this.density,
			isHaze: f,
			isHazePromoter: h,
			isNucleus: m,
			nucleusBoost: g,
			driftDelay: i.driftDelay ?? 0
		}), a === "launch" ? this.activeLaunchCount++ : this.activeAerialCount++, this.activePuffCount = this.puffs.length;
	}
	onLaunch(t = {}) {
		if (this.quality === "off") return;
		let r = n.SMOKE, i = new e.Vector3(t.position?.x ?? 0, (t.position?.y ?? -50) + 2, t.position?.z ?? 0), a = this.unlimited ? 14 : this.quality === "high" ? 8 : this.quality === "low" ? 3 : 5, o = this.getOccupancyPressure("launch"), s = this.computeSpawnLod(o);
		if (!s.allowCore) return;
		let c = Math.max(1, Math.round(a * s.lodScale)), l = new e.Color(14212841), u = l;
		if (t.hasCustomSmokeColor !== void 0) {
			if (t.hasCustomSmokeColor) {
				let n = t.smokeColorHex ?? t.smokeColor ?? t.colorHex;
				n != null && (u = new e.Color(n));
			}
		} else t.hasCustomColor && t.colorHex !== void 0 && (u = l.clone().lerp(new e.Color(t.colorHex), .22));
		let d = new e.Vector3(t.direction?.x ?? 0, t.direction?.y ?? 1, t.direction?.z ?? 0);
		d.lengthSq() < 1e-4 ? d.set(0, 1, 0) : d.normalize();
		let f = r.launchBaseScale ?? 7.5, p = r.launchScaleVariance ?? 9.5, m = r.launchNucleusBoost ?? 1.8, h = r.launchBuoyancy ?? 2.2, g = r.launchDrag ?? .72, _ = r.launchLifeMin ?? 2.2, v = r.launchLifeMax ?? 4.8, y = r.launchGrowth ?? 2.8, b = r.launchOpacityMin ?? .22, x = r.launchOpacityMax ?? .34, S = r.launchWindLoftFactor ?? .25, C = r.launchTurbulenceAmplitude ?? .45;
		for (let t = 0; t < c; t++) {
			let n = t === 0, r = c > 1 ? t / (c - 1) : .5, a = .4 + r * (4 + Math.random() * 5), o = (.8 + r * 2.4) * Math.random(), l = Math.random() * Math.PI * 2, w = d.clone().multiplyScalar(a).add(new e.Vector3(Math.cos(l) * o, Math.random() * 1.2, Math.sin(l) * o)), T = 4.5 + r * 9.5 + Math.random() * 5, E = 2.6 + C * 2.2, D = d.clone().multiplyScalar(T).add(new e.Vector3((Math.random() - .5) * E + S * (Math.random() - .3) * 2, Math.random() * 2.5, (Math.random() - .5) * E)), O = u.clone().offsetHSL(0, 0, (Math.random() - .5) * .08), k = h * (.65 + Math.random() * .85);
			this.spawnPuff(i.clone().add(w), D, {
				category: "launch",
				isNucleus: n,
				nucleusBoost: m,
				life: _ + Math.random() * (v - _),
				scale: (f + Math.random() * p) * s.scaleBoost,
				growth: y * (.8 + Math.random() * .45),
				drag: g,
				buoyancy: k,
				opacity: (b + Math.random() * (x - b)) * s.opacityScale,
				color: O
			});
		}
	}
	onBurst(t = {}) {
		if (this.quality === "off") return;
		let r = n.SMOKE, i = cn.set(t.position?.x ?? 0, t.position?.y ?? 160, t.position?.z ?? 0), a = e.MathUtils.clamp(t.intensity ?? .5, .1, 1), o = t.burstRadius ? t.burstRadius : 38 + a * 22;
		if (this.puffs.length > 0) {
			let e = o * (r.blastImpulseRadiusMultiplier ?? 1.5), t = (r.blastImpulseScale ?? 22) * a;
			for (let n = 0; n < this.puffs.length; n++) {
				let r = this.puffs[n], a = r.position.distanceTo(i);
				if (a < e && a > .05) {
					let n = 1 - a / e, o = n * n * t;
					dn.copy(r.position).sub(i).normalize(), r.velocity.addScaledVector(dn, o), r.velocity.lengthSq() > 1225 && r.velocity.normalize().multiplyScalar(35);
				}
			}
		}
		let s = r?.macroCanopy?.disturbance;
		if (this.macroClouds && this.macroClouds.length > 0 && s?.enabled !== !1) {
			let e = o * (s?.burstRadiusMultiplier ?? 1.35), t = (s?.burstStrength ?? .92) * (.65 + .35 * a), n = s?.burstDurationSec ?? 3.2;
			this.registerMacroDisturbance(i.x, i.y, i.z, e, t, n, 0);
			let r = (s?.burstCpuPushScale ?? 16) * a;
			for (let t = 0; t < this.macroClouds.length; t++) {
				let n = this.macroClouds[t], a = n.x - i.x, o = n.y - i.y, s = n.z - i.z, c = Math.hypot(a, o, s), l = e + n.scale * .5;
				if (c > .5 && c < l) {
					let e = 1 - c / l, t = e * e * r, i = 1 / c;
					n.targetX += a * i * t, n.targetY += o * i * t * .65, n.targetZ += s * i * t;
				}
			}
		}
		let c = sn;
		if (t.hasCustomSmokeColor !== void 0) {
			if (t.hasCustomSmokeColor) {
				let n = t.smokeColorHex ?? t.smokeColor ?? t.colorHex;
				n != null && (c = new e.Color(n));
			}
		} else t.hasCustomColor && t.colorHex !== void 0 && (c = new e.Color(t.colorHex));
		if (!(t.hasBurstSmoke || t.burstSmoke || t["burst-smoke"] || Array.isArray(t.effects) && t.effects.some((e) => (typeof e == "object" && e ? e.type || e.key : e) === "burst-smoke"))) return;
		let l = .85 + Math.random() * .55, u = .58 + Math.random() * .42, d = .85 + Math.random() * .55, f = Math.random() * Math.PI * 2, p = (Math.random() - .5) * Math.PI * .65, m = ln.set(Math.cos(p) * Math.cos(f), Math.sin(p), Math.cos(p) * Math.sin(f)).normalize(), h = Math.random() * Math.PI * 2, g = o * (.08 + .04 * a), _ = this.getOccupancyPressure("aerial"), v = this.computeSpawnLod(_);
		if (!v.allowCore) return;
		let y = this.unlimited ? 6 : this.quality === "high" ? 5 : this.quality === "low" ? 2 : 3, b = v.allowLobes ? y : Math.max(1, Math.round(y * Math.max(.5, v.lodScale)));
		for (let e = 0; e < b; e++) {
			let t = e === 0;
			un.set((Math.random() - .5) * 3.2 * l, (Math.random() - .5) * 2.4 * u, (Math.random() - .5) * 3.2 * d), fn.copy(i).add(un), pn.copy(un).normalize().multiplyScalar(.4 + Math.random() * .8);
			let n = r.burstLifeMin + Math.random() * (r.burstLifeMax - r.burstLifeMin), a = r.burstDragMin + Math.random() * (r.burstDragMax - r.burstDragMin), o = r.burstBuoyancyMin + Math.random() * (r.burstBuoyancyMax - r.burstBuoyancyMin);
			this.spawnPuff(fn, pn, {
				category: "aerial",
				isBurstSmoke: !0,
				isNucleus: t,
				nucleusBoost: 1.4,
				life: n,
				scale: (r.burstBaseScale * 1.05 + Math.random() * 2.2) * v.scaleBoost,
				growth: r.burstGrowth * .52 + Math.random() * .5,
				drag: a,
				buoyancy: o,
				seed: e * .23 % 1,
				opacity: (r.burstOpacity * .95 + Math.random() * .04) * v.opacityScale,
				color: c
			});
		}
		let x = this.unlimited ? 8 : this.quality === "high" ? 6 : this.quality === "low" ? 3 : 4, S = this.unlimited || this.quality === "high" ? 2 : 1, C = v.allowLobes ? Math.max(2, Math.round(x * v.lodScale)) : 0, w = v.lodScale < .65 ? Math.max(1, S - 1) : S;
		for (let e = 0; e < C; e++) {
			let t = e / C * Math.PI * 2 + (Math.random() - .5) * .5, n = (Math.random() - .5) * Math.PI * .75;
			dn.set(Math.cos(n) * Math.cos(t), Math.sin(n), Math.cos(n) * Math.sin(t)).normalize();
			let a = Math.sin(t * 2 + h) * .25 + Math.cos(t * 3 - h * .5) * .16 + Math.sin(n * 2.5) * .14, o = Math.max(0, dn.dot(m)), s = o ** 1.6 * .4, f = Math.max(0, -dn.dot(m)) * .22, p = g * Math.max(.55, .82 + a + s - f);
			un.set(dn.x * p * l, dn.y * p * u, dn.z * p * d);
			let _ = o > .6 ? 1.15 + Math.random() * .25 : .88 + Math.random() * .26;
			mn.copy(i).add(un);
			let y = Math.random();
			for (let e = 0; e < w; e++) {
				let t = e === 0;
				hn.set((Math.random() - .5) * 3 * l, (Math.random() - .5) * 2.2 * u, (Math.random() - .5) * 3 * d), fn.copy(mn).add(hn), pn.copy(un).normalize().multiplyScalar(.5 + Math.random() * .8), pn.x += (Math.random() - .5) * .6, pn.y += .25 + Math.random() * .6, pn.z += (Math.random() - .5) * .6;
				let n = r.burstLifeMin + Math.random() * (r.burstLifeMax - r.burstLifeMin), i = r.burstDragMin + Math.random() * (r.burstDragMax - r.burstDragMin), a = r.burstBuoyancyMin + Math.random() * (r.burstBuoyancyMax - r.burstBuoyancyMin);
				this.spawnPuff(fn, pn, {
					category: "aerial",
					isBurstSmoke: !0,
					isNucleus: t,
					nucleusBoost: 1.5,
					life: n,
					scale: (r.burstBaseScale * _ + Math.random() * 2.2) * v.scaleBoost,
					growth: r.burstGrowth * .52 + Math.random() * .6,
					drag: i,
					buoyancy: a,
					seed: (y + e * .19) % 1,
					opacity: (r.burstOpacity * .88 + Math.random() * .06) * v.opacityScale,
					color: c
				});
			}
		}
		let T = this.unlimited ? 10 : this.quality === "high" ? 7 : this.quality === "low" ? 2 : 4, E = v.allowTufts ? Math.max(1, Math.round(T * v.lodScale)) : 0;
		for (let e = 0; e < E; e++) {
			let e = Math.random() * Math.PI * 2, t = (Math.random() - .5) * Math.PI * .8;
			dn.set(Math.cos(t) * Math.cos(e), Math.sin(t), Math.cos(t) * Math.sin(e)).normalize();
			let n = g * (.82 + Math.random() * .42);
			fn.set(i.x + dn.x * n * l, i.y + dn.y * n * u, i.z + dn.z * n * d), pn.copy(dn).multiplyScalar(3.5 + Math.random() * 4.5);
			let a = r.burstLifeMin * .8 + Math.random() * 4, o = r.burstDragMin + Math.random() * .8, s = r.burstBuoyancyMin + Math.random() * .3;
			this.spawnPuff(fn, pn, {
				isNucleus: !1,
				life: a,
				scale: r.burstBaseScale * .55 + Math.random() * 2.5,
				growth: r.burstGrowth * .45 + Math.random() * .5,
				drag: o,
				buoyancy: s,
				seed: Math.random(),
				opacity: r.burstOpacity * .72 + Math.random() * .05,
				color: c
			});
		}
		if (!r.onlyBurstSmoke && v.allowStreaks) {
			let e = this.unlimited ? 14 : this.quality === "high" ? 9 : this.quality === "low" ? 3 : 6, t = Math.max(1, Math.round(e * v.lodScale));
			for (let e = 0; e < t; e++) {
				let t = Math.random() * Math.PI * 2, n = (Math.random() - .5) * Math.PI * .85;
				dn.set(Math.cos(n) * Math.cos(t), Math.sin(n), Math.cos(n) * Math.sin(t)).normalize();
				let a = o * (.28 + Math.random() * .16), s = this.quality === "low" ? 2 : 3;
				for (let t = 1; t <= s; t++) {
					let n = t / s, o = a * (n * .75 + .25 * Math.random());
					fn.set(i.x + dn.x * o * l, i.y + dn.y * o * u, i.z + dn.z * o * d), pn.copy(dn).multiplyScalar((3.4 + Math.random() * 3.8) * (1.15 - n * .35)), pn.x += (Math.random() - .5) * 1.2, pn.y += .4 + Math.random() * 1, pn.z += (Math.random() - .5) * 1.2;
					let f = r.burstLifeMin * .85 + Math.random() * 3.5, p = r.burstDragMin + Math.random() * .6, m = r.burstBuoyancyMin + Math.random() * .25;
					this.spawnPuff(fn, pn, {
						isNucleus: !1,
						life: f,
						scale: r.burstBaseScale * (.45 + .25 * (1 - n * .5)) + Math.random() * 1.4,
						growth: r.burstGrowth * .45 + Math.random() * .5,
						drag: p,
						buoyancy: m,
						seed: (e * .17 + t * .29) % 1,
						opacity: r.burstOpacity * (.8 - n * .22) + Math.random() * .04,
						color: c
					});
				}
			}
		}
	}
	spawnAmbientBurstSmoke(t, n, r, i) {
		let a = i.ambientBurstPuffCount ?? {
			low: 1,
			medium: 2,
			high: 2,
			unlimited: 3
		}, o = this.unlimited ? a.unlimited ?? 3 : a[this.quality] ?? 2, s = i.ambientBurstScaleMultiplier ?? .95, c = i.ambientBurstOpacityMultiplier ?? .75;
		for (let n = 0; n < o; n++) {
			let a = new e.Vector3((Math.random() - .5) * 8, (Math.random() - .5) * 6, (Math.random() - .5) * 8), o = a.clone().normalize().multiplyScalar(.6 + Math.random() * 1.5), l = (i.burstLifeMin + Math.random() * (i.burstLifeMax - i.burstLifeMin)) * .85, u = i.burstDragMin + Math.random() * (i.burstDragMax - i.burstDragMin), d = (i.burstBuoyancyMin + Math.random() * (i.burstBuoyancyMax - i.burstBuoyancyMin)) * .75, f = i.burstBaseScale * (.9 + Math.random() * .25) * s, p = i.burstOpacity * (.85 + Math.random() * .15) * c;
			this.spawnPuff(t.clone().add(a), o, {
				category: "aerial",
				isNucleus: n === 0,
				nucleusBoost: 1.8,
				life: l,
				scale: f,
				growth: i.burstGrowth * .65,
				drag: u,
				buoyancy: d,
				seed: Math.random(),
				opacity: p,
				color: r
			});
		}
	}
	update(t) {
		if (this.quality === "off") {
			this.activePuffCount > 0 && this.clear();
			return;
		}
		if (this.currentTime += t, this.useGpuSimulation) {
			this.smokeUniforms.uTime.value = this.currentTime, this.sweepExpiryBuckets(), this.updateWindVectors(), this.smokeUniforms.uWind && this.smokeUniforms.uWind.value.copy(this.currentWind), this.updateMacroPressureGate(t);
			let e = n.SMOKE?.spatialCoalescence?.midAirIntervalSec ?? .5;
			this.midAirConsolidationTimer += t, this.midAirConsolidationTimer >= e && (this.midAirConsolidationTimer = 0, this.consolidateMidAirGpu()), this.updateMacroCanopy(t);
			let r = this.getActiveGpuCapacity();
			if (this.gpuParticleCount > 0 && this.currentTime > this.maxAliveExpiryTime) {
				this.gpuParticleCount = 0, this.gpuCursor = 0, this.gpuLaunchCursor = 0, this.gpuAerialCursor = 0, this.activePuffCount = 0, this.activeLaunchCount = 0, this.activeAerialCount = 0, this.liveGpuCount = 0, this.liveLaunchGpuCount = 0, this.liveAerialGpuCount = 0, this.expiryBuckets.fill(0), this.launchExpiryBuckets.fill(0), this.aerialExpiryBuckets.fill(0), this.slotExpiryBucket.fill(-1), this.slotMergeCount.fill(0), this.slotDissolving.fill(0), this.slotBaseLife.fill(0), this.spatialHash.clear(), this.midAirHash.clear(), this.midAirConsolidationTimer = 0, this.lastSweptBucket = Math.floor(this.currentTime / rn), this.maxAliveExpiryTime = -Infinity, this.gpuDirtyMin = -1, this.gpuDirtyMax = -1, this.gpuDirtyWrapped = !1, this.smokeGeometry.setDrawRange(0, 0);
				return;
			}
			if (this.gpuDirtyMin !== -1) {
				let e = this.gpuDirtyWrapped ? 0 : this.gpuDirtyMin, t = this.gpuDirtyWrapped ? r : this.gpuDirtyMax - this.gpuDirtyMin + 1;
				this.positionsAttr.needsUpdate = !0, this.velocitiesAttr.needsUpdate = !0, this.colorsAttr.needsUpdate = !0, this.sizesAttr.needsUpdate = !0, this.opacitiesAttr.needsUpdate = !0, this.seedsAttr.needsUpdate = !0, this.lifeDataAttr.needsUpdate = !0, this.smokeParamsAttr.needsUpdate = !0, this.isLaunchAttr.needsUpdate = !0, this.positionsAttr.updateRange && (this.positionsAttr.updateRange.offset = e * 3, this.positionsAttr.updateRange.count = t * 3), this.velocitiesAttr.updateRange && (this.velocitiesAttr.updateRange.offset = e * 3, this.velocitiesAttr.updateRange.count = t * 3), this.colorsAttr.updateRange && (this.colorsAttr.updateRange.offset = e * 3, this.colorsAttr.updateRange.count = t * 3), this.sizesAttr.updateRange && (this.sizesAttr.updateRange.offset = e, this.sizesAttr.updateRange.count = t), this.opacitiesAttr.updateRange && (this.opacitiesAttr.updateRange.offset = e, this.opacitiesAttr.updateRange.count = t), this.seedsAttr.updateRange && (this.seedsAttr.updateRange.offset = e, this.seedsAttr.updateRange.count = t), this.lifeDataAttr.updateRange && (this.lifeDataAttr.updateRange.offset = e * 4, this.lifeDataAttr.updateRange.count = t * 4), this.smokeParamsAttr.updateRange && (this.smokeParamsAttr.updateRange.offset = e * 4, this.smokeParamsAttr.updateRange.count = t * 4), this.isLaunchAttr.updateRange && (this.isLaunchAttr.updateRange.offset = e, this.isLaunchAttr.updateRange.count = t), this.gpuDirtyMin = -1, this.gpuDirtyMax = -1, this.gpuDirtyWrapped = !1;
			}
			this.smokeGeometry.setDrawRange(0, Math.min(this.gpuParticleCount, r));
			return;
		}
		let r = performance.now() / 1e3;
		this.smokeUniforms.uTime.value = r;
		let i = [], a = n.SMOKE, o = d.smoke?.hazeConsolidation ?? a.hazeConsolidation ?? !0, s = a.hazeHandoverRatio ?? .3, c = a.hazeLifeRatio ?? .7, l = a.nonPromoterCutoffRatio ?? s * 1.25;
		for (let n = 0; n < this.puffs.length; n++) {
			let u = this.puffs[n];
			if (u.age += t, u.isHaze) {
				if (u.age < u.life) {
					let n = u.age / u.life, o = Math.exp(-u.drag * t);
					u.velocity.multiplyScalar(o);
					let s = u.age >= (u.driftDelay || 0);
					if (s) {
						let n = .78 + .44 * u.seed, r = this.currentWind.x * n, i = this.currentWind.z * n, a = this.currentWind.y;
						u.velocity.x = e.MathUtils.lerp(u.velocity.x, r, t * .72), u.velocity.z = e.MathUtils.lerp(u.velocity.z, i, t * .72), u.velocity.y = e.MathUtils.lerp(u.velocity.y, a, t * .5);
					}
					let c = s ? .45 + 2.2 * n : .05, l = Math.sin(r * 1.6 + u.seed * 19.3) * c, d = Math.cos(r * 1.4 + u.seed * 23.7) * c;
					if (u.velocity.x += l * t, u.velocity.z += d * t, u.velocity.y += u.buoyancy * t, u.category === "launch") {
						let e = Math.sqrt(this.currentWind.x * this.currentWind.x + this.currentWind.z * this.currentWind.z) * (a.launchWindLoftFactor ?? .25), n = 1 + u.seed * .8, i = u.seed * 6.2831853, o = (a.launchTurbulenceAmplitude ?? .45) * .75, s = Math.sin(r * n + i), c = Math.cos(r * n * 1.1 + i);
						u.velocity.x += s * o * t, u.velocity.z += c * o * t, u.velocity.y += (e + s * .15) * t;
					}
					u.position.addScaledVector(u.velocity, t), i.push(u);
				}
			} else {
				let n = u.age / u.life;
				if (o && u.isHazePromoter && n >= s) {
					let t = n ** .55, r = 1 + u.growth * t * .45, o = u.isNucleus ? 1 + (u.nucleusBoost - 1) * e.MathUtils.smoothstep(n, .05, s) : 1, l = u.baseScale * r * o, d = Math.max(0, 1 - n), f = 1 / Math.sqrt(Math.max(1, r * o * .28)), p = d * d * u.baseOpacity * f;
					u.isHaze = !0, u.isHazePromoter = !1, u.age = 0, u.life = (u.initialLife || u.life) * c, u.baseScale = l, u.baseOpacity = p, u.drag = a.hazeDrag ?? .65, u.buoyancy = a.hazeBuoyancy ?? .16, u.growth = a.hazeGrowth ?? 1.45, u.velocity.multiplyScalar(.45), i.push(u);
				} else if (n < (u.isHazePromoter ? s : l)) {
					let o = Math.exp(-u.drag * t);
					u.velocity.multiplyScalar(o), !u.isNucleus && n > .06 && u.velocity.multiplyScalar(Math.exp(-.85 * t));
					let s = u.age >= (u.driftDelay || 0);
					if (s) {
						let n = .78 + .44 * u.seed, r = this.currentWind.x * n, i = this.currentWind.z * n, a = this.currentWind.y;
						u.velocity.x = e.MathUtils.lerp(u.velocity.x, r, t * .72), u.velocity.z = e.MathUtils.lerp(u.velocity.z, i, t * .72), u.velocity.y = e.MathUtils.lerp(u.velocity.y, a, t * .5);
					}
					let c = s ? .45 + 2.2 * n : .05, l = Math.sin(r * 1.6 + u.seed * 19.3) * c, d = Math.cos(r * 1.4 + u.seed * 23.7) * c;
					if (u.velocity.x += l * t, u.velocity.z += d * t, u.velocity.y += u.buoyancy * t, u.category === "launch") {
						let e = Math.sqrt(this.currentWind.x * this.currentWind.x + this.currentWind.z * this.currentWind.z) * (a.launchWindLoftFactor ?? .25), n = 1 + u.seed * .8, i = u.seed * 6.2831853, o = a.launchTurbulenceAmplitude ?? .45, s = Math.sin(r * n + i), c = Math.cos(r * n * 1.1 + i);
						u.velocity.x += s * o * t, u.velocity.z += c * o * t, u.velocity.y += (e + s * .18) * t;
					}
					u.position.addScaledVector(u.velocity, t), i.push(u);
				}
			}
		}
		let u = 0, f = 0;
		for (let e = 0; e < i.length; e++) i[e].category === "launch" ? u++ : f++;
		this.activeLaunchCount = u, this.activeAerialCount = f, this.puffs = i, this.activePuffCount = this.puffs.length;
		let p = this.puffs.length;
		for (let t = 0; t < p; t++) {
			let n = this.puffs[t];
			this.positionsArray[t * 3] = n.position.x, this.positionsArray[t * 3 + 1] = n.position.y, this.positionsArray[t * 3 + 2] = n.position.z, this.colorsArray[t * 3] = n.color.r, this.colorsArray[t * 3 + 1] = n.color.g, this.colorsArray[t * 3 + 2] = n.color.b;
			let r = n.age / n.life;
			if (n.isHaze) {
				let e = 1 + n.growth * .35 * r ** .6;
				this.sizesArray[t] = n.baseScale * e;
				let i = Math.max(0, 1 - r);
				this.opacitiesArray[t] = n.baseOpacity * i ** 1.35;
			} else {
				let i = (n.driftDelay || 0) > 0 && n.age < n.driftDelay, a = r ** .55, o = i ? 1 + n.growth * .15 * (n.age / n.driftDelay) : 1 + n.growth * a * .45;
				if (n.isNucleus) {
					let i = e.MathUtils.smoothstep(r, .05, s), a = 1 + (n.nucleusBoost - 1) * i;
					this.sizesArray[t] = n.baseScale * o * a;
					let c = Math.max(0, 1 - r), l = 1 / Math.sqrt(Math.max(1, o * a * .28));
					this.opacitiesArray[t] = c * c * n.baseOpacity * l;
				} else {
					this.sizesArray[t] = n.baseScale * o;
					let i = 1 - e.MathUtils.smoothstep(r, .06, l), a = 1 / Math.sqrt(Math.max(1, o * .25));
					this.opacitiesArray[t] = i * i * n.baseOpacity * a;
				}
			}
			this.seedsArray[t] = n.seed;
		}
		p > 0 ? (this.smokeGeometry.getAttribute("position").needsUpdate = !0, this.smokeGeometry.getAttribute("color").needsUpdate = !0, this.smokeGeometry.getAttribute("aSize").needsUpdate = !0, this.smokeGeometry.getAttribute("aOpacity").needsUpdate = !0, this.smokeGeometry.getAttribute("aSeed").needsUpdate = !0, this.smokeGeometry.setDrawRange(0, p)) : this.smokeGeometry.setDrawRange(0, 0);
	}
	clear() {
		if (this.puffs = [], this.activePuffCount = 0, this.activeLaunchCount = 0, this.activeAerialCount = 0, this.gpuCursor = 0, this.gpuLaunchCursor = 0, this.gpuAerialCursor = 0, this.gpuParticleCount = 0, this.gpuDirtyMin = -1, this.gpuDirtyMax = -1, this.gpuDirtyWrapped = !1, this.maxAliveExpiryTime = -Infinity, this.liveGpuCount = 0, this.liveLaunchGpuCount = 0, this.liveAerialGpuCount = 0, this.lastSweptBucket = Math.floor(this.currentTime / rn), this.expiryBuckets && this.expiryBuckets.fill(0), this.launchExpiryBuckets && this.launchExpiryBuckets.fill(0), this.aerialExpiryBuckets && this.aerialExpiryBuckets.fill(0), this.slotExpiryBucket && this.slotExpiryBucket.fill(-1), this.slotCategory && this.slotCategory.fill(0), this.slotOriginType && this.slotOriginType.fill(0), this.slotMergeCount && this.slotMergeCount.fill(0), this.slotDissolving && this.slotDissolving.fill(0), this.slotBaseLife && this.slotBaseLife.fill(0), this.spatialHash && this.spatialHash.clear(), this.midAirHash && this.midAirHash.clear(), this.midAirConsolidationTimer = 0, this.midAirMergeCount = 0, this.macroClouds && (this.macroClouds.length = 0), this.macroDisturbances && (this.macroDisturbances.length = 0), this.updateMacroDisturbances(0), this.setParticleLights([]), this.macroPromotionCount = 0, this.overflowMacroAbsorbCount = 0, this.macroSpawnInterceptCount = 0, this._macroSpawnAccumulator = 0, this._macroSpawnRateEma = 0, this._macroAutoGateActive = !1, this._macroAutoExitTimer = 0, this.macroCanopyGeometry && (this.macroCanopyGeometry.instanceCount = 0), this.macroCanopyMesh && (this.macroCanopyMesh.visible = !1), this.lifeDataArray && this.lifeDataArray.fill(-999999), this.isLaunchArray && this.isLaunchArray.fill(0), this.priorityArray && this.priorityArray.fill(0), this.smokeGeometry) {
			this.smokeGeometry.setDrawRange(0, 0);
			let e = this.smokeGeometry.getAttribute("position");
			e && (e.needsUpdate = !0);
		}
	}
}, _n = class {
	constructor(t, n = null, r = null) {
		this.sceneManager = t, this.smokeSystem = n, this.droneSystem = r, this.scene = t.instance, this.reactions = [], this.maxReactions = 8, this.eventSubscriptions = [], this.baseSkyColor = t.baseSkyColor.clone(), this.baseAmbientIntensity = t.baseAmbientIntensity, this.baseHemisphereIntensity = t.baseHemisphereIntensity, this.reusableBurstLight = new e.PointLight(16777215, 0, 900, 2), this.scene.add(this.reusableBurstLight), this.eventSubscriptions.push(p.on("firework:burst", (e) => this.onBurst(e)));
	}
	destroy() {
		for (let e of this.eventSubscriptions) e();
	}
	onBurst(t = {}) {
		if (t.intensity !== void 0 && t.intensity <= .001) return;
		let n = new e.Color(t.colorHex ?? 16777215), r = t.color2Hex !== void 0 && t.color2Hex !== null ? new e.Color(t.color2Hex) : null, i = e.MathUtils.clamp(t.intensity ?? .6, .1, 1) ** 1.35, a = e.MathUtils.clamp(t.duration ?? 1.2, .35, 1.6), o = e.MathUtils.clamp(t.particleLife ?? 2 + i * 1.5, 1.2, 6), s = new e.Vector3(t.position?.x ?? 0, t.position?.y ?? 120, t.position?.z ?? 0);
		this.reactions.push({
			color: n,
			color2: r,
			intensity: i,
			skyDuration: a,
			starDuration: o,
			age: 0,
			position: s,
			burstRadius: t.burstRadius ?? 45,
			isStrobe: !!t.isStrobe
		}), this.reactions.length > this.maxReactions && this.reactions.shift();
	}
	update(t) {
		if (this.reactions.length === 0) {
			this.resetToBase(t);
			return;
		}
		let r = [], i = new e.Color(0, 0, 0), a = 0, o = 0, s = null, c = null, l = [];
		for (let u of this.reactions) {
			if (u.age += t, u.age >= u.starDuration) continue;
			let d = u.age / u.skyDuration, f = 0;
			d < 1 && (f = Math.exp(-4.6 * d) * u.intensity + Math.exp(-1.55 * d) * u.intensity * .42, a += f, o += f, i.add(u.color.clone().multiplyScalar(f)));
			let p = u.age / u.starDuration, m = Math.exp(-7.5 * u.age) * u.intensity * 1.6, h = Math.max(0, 1 - p) ** 1.2, g = u.intensity * .9 * h, _ = g;
			if (u.isStrobe) {
				let e = Math.sin(u.age * 36) > 0 ? 1.4 : .2, t = n.SMOKE?.lighting?.strobeSmokeDamping ?? .12, r = 1 + (e - 1) * t;
				g *= e, _ *= r;
			}
			let v = m + g, y = m + _, b = e.MathUtils.lerp(180, 420, Math.min(1, u.age * .85)), x = u.color2 ? u.color.clone().lerp(u.color2, p) : u.color;
			y > .005 && l.push({
				position: u.position,
				color: x,
				intensity: e.MathUtils.clamp(y * 1.35, 0, 1.8),
				radius: b,
				weight: y
			});
			let S = Math.max(f, v);
			!s || S > s.weight ? (c = s, s = {
				weight: S,
				position: u.position,
				color: x
			}) : (!c || S > c.weight) && (c = {
				weight: S,
				position: u.position,
				color: x
			}), r.push(u);
		}
		this.reactions = r;
		let u = this.getDroneLight();
		u && l.push(u), l.sort((e, t) => t.intensity - e.intensity), this.smokeSystem && (typeof this.smokeSystem.setMultiLights == "function" ? this.smokeSystem.setMultiLights(l, t) : typeof this.smokeSystem.setBurstFlash == "function" && (l.length > 0 ? this.smokeSystem.setBurstFlash(l[0].position, l[0].color, l[0].intensity, l[0].radius) : this.smokeSystem.setBurstFlash(null, null, 0))), this.sceneManager.cloudSystem && typeof this.sceneManager.cloudSystem.setMultiLights == "function" && this.sceneManager.cloudSystem.setMultiLights(l);
		let d = a > 0 ? i.multiplyScalar(1 / a) : this.baseSkyColor.clone(), f = e.MathUtils.clamp(o * 8e-4, 0, .0015), p = e.MathUtils.clamp(o * 8e-4, 0, .0015), m = e.MathUtils.clamp(o * 5e-4, 0, .001), h = e.MathUtils.clamp(o * 5e-4, 0, .001), g = this.baseSkyColor.clone().lerp(d, f), _ = this.baseSkyColor.clone().lerp(d, p);
		if (this.scene.background.copy(g), this.scene.fog.color.copy(_), this.sceneManager.skyDome && this.sceneManager.skyDome.setSkyColors(g, _), this.sceneManager.ambientLight.intensity = this.baseAmbientIntensity + m, this.sceneManager.hemisphereLight.intensity = this.baseHemisphereIntensity + h, this.sceneManager.hemisphereLight.color.copy(g), s) {
			this.reusableBurstLight.color.copy(s.color), this.reusableBurstLight.position.copy(s.position), this.reusableBurstLight.intensity = e.MathUtils.clamp(s.weight * 3.5, 0, 2);
			let t = e.MathUtils.clamp(s.weight * 1.5, 0, 1);
			if (this.sceneManager.waterSurface && typeof this.sceneManager.waterSurface.setBurstFlash == "function" && this.sceneManager.waterSurface.setBurstFlash(s.position, s.color, t), this.sceneManager.distantMountains) {
				if (typeof this.sceneManager.distantMountains.updateFlashes == "function") {
					let e = l.slice(0, 2).map((e, t) => ({
						position: e.position,
						color: e.color,
						intensity: e.intensity * (t === 0 ? .45 : .35)
					}));
					this.sceneManager.distantMountains.updateFlashes(e);
				} else typeof this.sceneManager.distantMountains.setBurstFlash == "function" && this.sceneManager.distantMountains.setBurstFlash(s.color, t * .25, s.position);
			}
			this.sceneManager.skyDome && typeof this.sceneManager.skyDome.setBurstFlash == "function" && this.sceneManager.skyDome.setBurstFlash(s.position, s.color, t);
		} else this.reusableBurstLight.intensity = 0, this.sceneManager.waterSurface && typeof this.sceneManager.waterSurface.setBurstFlash == "function" && this.sceneManager.waterSurface.setBurstFlash(null, null, 0), this.sceneManager.distantMountains && (typeof this.sceneManager.distantMountains.updateFlashes == "function" ? this.sceneManager.distantMountains.updateFlashes([]) : typeof this.sceneManager.distantMountains.setBurstFlash == "function" && this.sceneManager.distantMountains.setBurstFlash(null, 0)), this.sceneManager.skyDome && typeof this.sceneManager.skyDome.setBurstFlash == "function" && this.sceneManager.skyDome.setBurstFlash(null, null, 0);
	}
	resetToBase(t) {
		let n = 1 - Math.exp(-4 * t);
		this.scene.background.lerp(this.baseSkyColor, n), this.scene.fog.color.lerp(this.baseSkyColor, n), this.sceneManager.skyDome && this.sceneManager.skyDome.setSkyColors(this.scene.background, this.scene.fog.color), this.sceneManager.ambientLight.intensity = e.MathUtils.lerp(this.sceneManager.ambientLight.intensity, this.baseAmbientIntensity, n), this.sceneManager.hemisphereLight.intensity = e.MathUtils.lerp(this.sceneManager.hemisphereLight.intensity, this.baseHemisphereIntensity, n), this.reusableBurstLight.intensity = e.MathUtils.lerp(this.reusableBurstLight.intensity, 0, n);
		let r = this.getDroneLight(), i = r ? [r] : [];
		this.smokeSystem && (typeof this.smokeSystem.setMultiLights == "function" ? this.smokeSystem.setMultiLights(i, t) : typeof this.smokeSystem.setBurstFlash == "function" && (i.length > 0 ? this.smokeSystem.setBurstFlash(i[0].position, i[0].color, i[0].intensity, i[0].radius) : this.smokeSystem.setBurstFlash(null, null, 0))), this.sceneManager.cloudSystem && typeof this.sceneManager.cloudSystem.setMultiLights == "function" && this.sceneManager.cloudSystem.setMultiLights(i), this.sceneManager.waterSurface && typeof this.sceneManager.waterSurface.setBurstFlash == "function" && this.sceneManager.waterSurface.setBurstFlash(null, null, 0), this.sceneManager.distantMountains && typeof this.sceneManager.distantMountains.setBurstFlash == "function" && this.sceneManager.distantMountains.setBurstFlash(null, 0), this.sceneManager.skyDome && typeof this.sceneManager.skyDome.setBurstFlash == "function" && this.sceneManager.skyDome.setBurstFlash(null, null, 0);
	}
	getDroneLight() {
		if (!this.droneSystem || typeof this.droneSystem.getLuminousCentroid != "function") return null;
		let e = this.droneSystem.getLuminousCentroid();
		return !e || e.intensity <= .01 ? null : {
			position: e.position,
			color: e.color,
			intensity: e.intensity,
			radius: e.radius,
			weight: e.intensity
		};
	}
}, vn = class {
	constructor() {
		this.handlers = /* @__PURE__ */ new Map(), this.initializeDefaultHandlers();
	}
	register(e, t) {
		this.handlers.set(e, t);
	}
	dispatch(e, t) {
		let n = this.handlers.get(e.type);
		n ? n(e, t) : console.warn(`[ShowEventDispatcher] Unknown event type: ${e.type}`);
	}
	initializeDefaultHandlers() {
		this.register("single", (e, t) => {
			let n = e.effectOverrides;
			(e.instantBurst !== void 0 || e.shellSize !== void 0 || e.starLifeMultiplier !== void 0 || e.shapeType !== void 0 || e.dynamicsType !== void 0 || e.pistil !== void 0 || e.effects !== void 0 || e.strobe !== void 0 || e["white-strobe"] !== void 0 || e["glitter-strobe"] !== void 0 || e.crackle !== void 0 || e.ghost !== void 0 || e["ghost-flare"] !== void 0 || e.ghostFlare !== void 0 || e.flow !== void 0 || e.crossette !== void 0 || e.noTrail !== void 0 || e["no-trail"] !== void 0 || e.noHead !== void 0 || e["no-head"] !== void 0 || e.noBurst !== void 0 || e["no-burst"] !== void 0 || e["sparkle-apex"] !== void 0 || e["burst-smoke"] !== void 0 || e.burstSmoke !== void 0 || e["apex-hang"] !== void 0 || e.apexHang !== void 0 || e["slow-burst"] !== void 0 || e.slowBurst !== void 0 || e.cascadeWave !== void 0 || e["cascade-wave"] !== void 0 || e.cascade_wave !== void 0 || e.cascadeDuration !== void 0 || e.cascadeMode !== void 0 || e.cascadeRings !== void 0 || e["cascade-rings"] !== void 0 || e.cascade_rings !== void 0 || e.cascadeAngle !== void 0 || e["cascade-angle"] !== void 0 || e.cascade_angle !== void 0 || e.ringCount !== void 0 || e.syncStrobe !== void 0 || e["sync-strobe"] !== void 0 || e.sync_strobe !== void 0 || e.darkPhase !== void 0 || e["dark-phase"] !== void 0 || e.dark_phase !== void 0 || e.terminalFlare !== void 0 || e["terminal-flare"] !== void 0 || e.terminal_flare !== void 0 || e.burnoutFlash !== void 0 || e["burnout-flash"] !== void 0 || e.burnout_flash !== void 0 || e.terminalFlareTriggerRatio !== void 0 || e.terminalFlareDuration !== void 0 || e.terminalFlareIntensity !== void 0 || e.terminalFlareSizeMultiplier !== void 0 || e.terminalFlareColor !== void 0 || e.cometTrail !== void 0 || e.stages !== void 0 || e.nestingMode !== void 0 || e.multiNested !== void 0 || e.secondBurst !== void 0 || e.secondBurstEnabled !== void 0 || e.textWord !== void 0 || e.textScale !== void 0 || e.letterSpacing !== void 0 || e.tiltAngle !== void 0) && (n = { ...n || {} }, e.instantBurst !== void 0 && (n.instantBurst = e.instantBurst), e.shellSize !== void 0 && (n.shellSize = e.shellSize), e.starLifeMultiplier !== void 0 && (n.starLifeMultiplier = e.starLifeMultiplier), e.shapeType !== void 0 && (n.shapeType = e.shapeType), e.textWord !== void 0 && (n.textWord = e.textWord), e.textScale !== void 0 && (n.textScale = e.textScale), e.letterSpacing !== void 0 && (n.letterSpacing = e.letterSpacing), e.tiltAngle !== void 0 && (n.tiltAngle = e.tiltAngle), e.dynamicsType !== void 0 && (n.dynamicsType = e.dynamicsType), e.pistil !== void 0 && (n.pistil = e.pistil), e.effects !== void 0 && (n.effects = e.effects), e.strobe !== void 0 && (n.strobe = e.strobe), e["white-strobe"] !== void 0 && (n["white-strobe"] = e["white-strobe"]), e["glitter-strobe"] !== void 0 && (n["glitter-strobe"] = e["glitter-strobe"]), e.crackle !== void 0 && (n.crackle = e.crackle), e.ghost !== void 0 && (n.ghost = e.ghost), e["ghost-flare"] !== void 0 && (n["ghost-flare"] = e["ghost-flare"]), e.ghostFlare !== void 0 && (n["ghost-flare"] = e.ghostFlare), e.flow !== void 0 && (n.flow = e.flow), e.noTrail !== void 0 && (n.noTrail = e.noTrail), e["no-trail"] !== void 0 && (n.noTrail = e["no-trail"]), e.noHead !== void 0 && (n.noHead = e.noHead), e["no-head"] !== void 0 && (n.noHead = e["no-head"]), e["no-burst"] !== void 0 && (n.noBurst = e["no-burst"]), e.noBurst !== void 0 && (n.noBurst = e.noBurst), e.crossette !== void 0 && (n.crossette = e.crossette), e["sparkle-apex"] !== void 0 && (n["sparkle-apex"] = e["sparkle-apex"]), e["burst-smoke"] !== void 0 && (n["burst-smoke"] = e["burst-smoke"]), e.burstSmoke !== void 0 && (n["burst-smoke"] = e.burstSmoke), e["apex-hang"] !== void 0 && (n["apex-hang"] = e["apex-hang"]), e.apexHang !== void 0 && (n["apex-hang"] = e.apexHang), e["slow-burst"] !== void 0 && (n["slow-burst"] = e["slow-burst"]), e.slowBurst !== void 0 && (n["slow-burst"] = e.slowBurst), e.slow_burst !== void 0 && (n["slow-burst"] = e.slow_burst), e.cascadeWave !== void 0 && (n.cascadeWave = e.cascadeWave), e["cascade-wave"] !== void 0 && (n.cascadeWave = e["cascade-wave"]), e.cascade_wave !== void 0 && (n.cascadeWave = e.cascade_wave), e.cascadeDuration !== void 0 && (n.cascadeDuration = e.cascadeDuration), e.cascadeMode !== void 0 && (n.cascadeMode = e.cascadeMode), e.cascadeRings !== void 0 && (n.cascadeRings = e.cascadeRings), e["cascade-rings"] !== void 0 && (n.cascadeRings = e["cascade-rings"]), e.cascade_rings !== void 0 && (n.cascadeRings = e.cascade_rings), e.cascadeAngle !== void 0 && (n.cascadeAngle = e.cascadeAngle), e["cascade-angle"] !== void 0 && (n.cascadeAngle = e["cascade-angle"]), e.cascade_angle !== void 0 && (n.cascadeAngle = e.cascade_angle), e.ringCount !== void 0 && (n.cascadeRings = e.ringCount), e.syncStrobe !== void 0 && (n.syncStrobe = e.syncStrobe), e["sync-strobe"] !== void 0 && (n.syncStrobe = e["sync-strobe"]), e.sync_strobe !== void 0 && (n.syncStrobe = e.sync_strobe), e.darkPhase !== void 0 && (n.darkPhase = e.darkPhase), e["dark-phase"] !== void 0 && (n.darkPhase = e["dark-phase"]), e.dark_phase !== void 0 && (n.darkPhase = e.dark_phase), e.terminalFlare !== void 0 && (n.terminalFlare = e.terminalFlare), e["terminal-flare"] !== void 0 && (n.terminalFlare = e["terminal-flare"]), e.terminal_flare !== void 0 && (n.terminalFlare = e.terminal_flare), e.burnoutFlash !== void 0 && (n.terminalFlare = e.burnoutFlash), e["burnout-flash"] !== void 0 && (n.terminalFlare = e["burnout-flash"]), e.burnout_flash !== void 0 && (n.terminalFlare = e.burnout_flash), e.terminalFlareTriggerRatio !== void 0 && (n.terminalFlareTriggerRatio = e.terminalFlareTriggerRatio), e.terminalFlareDuration !== void 0 && (n.terminalFlareDuration = e.terminalFlareDuration), e.terminalFlareIntensity !== void 0 && (n.terminalFlareIntensity = e.terminalFlareIntensity), e.terminalFlareSizeMultiplier !== void 0 && (n.terminalFlareSizeMultiplier = e.terminalFlareSizeMultiplier), e.terminalFlareColor !== void 0 && (n.terminalFlareColor = e.terminalFlareColor), e.stages !== void 0 && (n.stages = e.stages), e.nestingMode !== void 0 && (n.nestingMode = e.nestingMode), e.multiNested !== void 0 && (n.multiNested = e.multiNested), e.secondBurst !== void 0 && (n.secondBurst = e.secondBurst), e.secondBurstEnabled !== void 0 && (n.secondBurstEnabled = e.secondBurstEnabled), e.cometTrail !== void 0 && (e.cometTrail === "none" ? (n.launchTrail = !1, n.thickTrail = !1, n.thinTrail = !1, n.instantBurst = !0) : e.cometTrail === "thick" ? (n.launchTrail = !0, n.thickTrail = !0, n.thinTrail = !1) : e.cometTrail === "thin" ? (n.launchTrail = !0, n.thickTrail = !1, n.thinTrail = !0, n.detachedTrail = !1) : e.cometTrail === "detached" || e.cometTrail === "detached-trail" ? (n.launchTrail = !0, n.thickTrail = !1, n.thinTrail = !1, n.detachedTrail = !0, n.cometTrail = "detached") : e.cometTrail === "smoke" || e.cometTrail === "smoke_trail" ? (n.launchTrail = !1, n.thickTrail = !1, n.thinTrail = !1, n.detachedTrail = !1, n.flightSmoke = !0, n.instantBurst = !1, n.cometTrail = "smoke") : e.cometTrail === "normal" ? (n.launchTrail = !0, n.thickTrail = !1, n.thinTrail = !1, n.detachedTrail = !1) : e.cometTrail === "ascent-bursts" && (n.launchTrail = !0, n.thickTrail = !1, n.thinTrail = !1, n.ascentBursts = !0, n.ascentSubShellType = e.ascentSubShellType || "random", n.ascentBurstCount = e.ascentBurstCount ? parseInt(e.ascentBurstCount, 10) : 4)), e.ascentSubShellType !== void 0 && (n.ascentSubShellType = e.ascentSubShellType), e.ascentBurstCount !== void 0 && (n.ascentBurstCount = parseInt(e.ascentBurstCount, 10)), (e.sound || e.launchSound || e.burstSound || e.crackleSound || e.soundVolume !== void 0) && (n.sound = {
				launch: e.sound?.launch || e.launchSound || void 0,
				burst: e.sound?.burst || e.burstSound || void 0,
				crackle: e.sound?.crackle || e.crackleSound || void 0,
				volumeMultiplier: e.sound?.volumeMultiplier === void 0 ? e.soundVolume === void 0 ? void 0 : e.soundVolume : e.sound.volumeMultiplier,
				pitchMultiplier: e.sound?.pitchMultiplier
			})), (e.preset && (e.preset.type === "comet_cluster" || e.preset.type === "comet" || e.preset.type?.startsWith("comet")) || typeof e.preset == "string" && (e.preset === "comet" || e.preset.startsWith("comet_") || e.preset.startsWith("comet"))) && t.sequencer && t.sequencer.cometSystem ? t.sequencer.cometSystem.launchRandom(e.preset, {
				ratioX: e.ratioX,
				ratioY: e.ratioY,
				ratioZ: e.ratioZ,
				sectorId: e.sectorId,
				color: e.color,
				effectOverrides: n
			}) : t.fireworkSystem && t.fireworkSystem.launchRandom(e.preset, {
				ratioX: e.ratioX,
				ratioY: e.ratioY,
				ratioZ: e.ratioZ,
				sectorId: e.sectorId,
				color: e.color,
				effectOverrides: n
			});
		}), this.register("sequence", (e, t) => {
			t.sequencer && t.sequencer.playPattern(e.pattern, e);
		}), this.register("cometsequence", (e, t) => {
			t.sequencer && t.sequencer.playCometSequence(e.pattern, e);
		}), this.register("finale", (e, t) => {
			t.sequencer && t.sequencer.playFinale(e.totalShells, e.duration);
		}), this.register("audio", () => {}), this.register("droneshow", () => {});
	}
}, $ = {
	SHAPE: "shape",
	DYNAMICS: "dynamics",
	OPTICAL_EFFECT: "effect",
	PRESET: "preset",
	PATTERN: "pattern"
}, yn = {
	standard: {
		name: "Peony",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/standard.mp4",
		tags: ["Spherical Spread", "Clean Dissolve"],
		summary: "Standard spherical burst with smooth radial expansion and clean fade out."
	},
	"crysanthemum-trail": {
		name: "Chrysanthemum Trail",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/crysanthemum-trail.mp4",
		tags: ["Gold Trails", "Sparkling Tail"],
		summary: "Expanding stars leave dense glowing particle trails behind them."
	},
	"crysanthemum-smoke": {
		name: "Chrysanthemum Smoke",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/crysanthemum-smoke.mp4",
		tags: ["Smoke Trails", "Volumetric Glow"],
		summary: "Burst stars leave dense smoky trail ribbons across the sky."
	},
	"crysanthemum-spiral": {
		name: "Chrysanthemum Spiral",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/crysanthemum-spiral.mp4",
		tags: ["Vortex Rotation", "Spiral Burst"],
		summary: "Stars spiral outwards in a high-speed rotational swirl."
	},
	"crysanthemum-spiral-v2": {
		name: "Chrysanthemum Spiral V2",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/crysanthemum-spiral-v2.mp4",
		tags: ["Dual Vortex", "Dense Trails"],
		summary: "Enhanced helical vortex with high density spinning particle streamers."
	},
	crysanthemum_discrete_trail: {
		name: "Chrysanthemum Discrete Trail",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/crysanthemum_discrete_trail.mp4",
		tags: [
			"Curved Arc Trajectory",
			"Discrete Trails",
			"Decelerating Velocity"
		],
		summary: "Continuous gravity and decelerating radial velocity trace graceful curved trails with long sporadic droplet sparks."
	},
	"crysanthemum-discrete-trail": {
		name: "Chrysanthemum Discrete Trail",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/crysanthemum_discrete_trail.mp4",
		tags: [
			"Curved Arc Trajectory",
			"Discrete Trails",
			"Decelerating Velocity"
		],
		summary: "Continuous gravity and decelerating radial velocity trace graceful curved trails with long sporadic droplet sparks."
	},
	sphere_rings_wave: {
		name: "Sphere Rings Staggered Wave",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/sphere_rings_wave.mp4",
		tags: [
			"Equator to Poles",
			"Sequential Wave",
			"Stealth Delayed Flash"
		],
		summary: "Staggered outward ring ignition wave starting at the equator and cascading toward the polar latitude rings."
	},
	"sphere-rings-wave": {
		name: "Sphere Rings Staggered Wave",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/sphere_rings_wave.mp4",
		tags: [
			"Equator to Poles",
			"Sequential Wave",
			"Stealth Delayed Flash"
		],
		summary: "Staggered outward ring ignition wave starting at the equator and cascading toward the polar latitude rings."
	},
	willow: {
		name: "Willow",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/willow.mp4",
		tags: ["Heavy Gravity", "Long Gold Droop"],
		summary: "Long-lasting glowing trails that droop gracefully toward the ground."
	},
	horsetail: {
		name: "Horsetail Waterfall",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/horsetail.mp4",
		tags: [
			"Waterfall Drop",
			"Golden Streamers",
			"Vertical Cascade"
		],
		summary: "Soft break burst where heavy golden embers cascade vertically downward like a shining waterfall."
	},
	crossette: {
		name: "Crossette",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/crossette.mp4",
		tags: ["Star Split", "Cross Pattern"],
		summary: "Each burst comet breaks into four perpendicular splitting stars."
	},
	"ghost-kamuro": {
		name: "Ghost Kamuro",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/ghost-kamuro.mp4",
		tags: ["Color Morph", "Long Canopy"],
		summary: "Dense gold canopy that transforms smoothly into bright contrasting colors."
	},
	"falling-leaves": {
		name: "Falling Leaves",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/falling-leaves.mp4",
		tags: ["Gentle Sway", "Slow Drift"],
		summary: "Glowing embers sway gently side-to-side while floating downward."
	},
	"falling-comets": {
		name: "Falling Comets",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/falling-comets.mp4",
		tags: ["Meteor Stream", "Directional Drop"],
		summary: "Bright meteoric stars drop straight down leaving thick trail lines."
	},
	"falling-comets-glitter": {
		name: "Falling Comets Glitter",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/falling-comets-glitter.mp4",
		tags: ["Meteor Stream", "Gold Glitter"],
		summary: "Falling comet trails accompanied by sparkling gold glitter micro-sparks."
	},
	snow: {
		name: "Snow Flurry",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/snow.mp4",
		tags: ["Soft Drift", "Turbulent Scatter"],
		summary: "Delicate light particles drifting randomly like fluttering snow."
	},
	wave: {
		name: "Wave",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/wave.mp4",
		tags: ["Sinusoidal Motion", "Rippling Spread"],
		summary: "Particles oscillate in wave patterns during outward expansion."
	},
	"galaxy-spin": {
		name: "Galaxy Spin",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/galaxy-spin.mp4",
		tags: ["Orbital Velocity", "Spiral Arms"],
		summary: "Pinwheel burst with high rotational inertia forming spinning arms."
	},
	"bouquet-comet": {
		name: "Bouquet Comet",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/bouquet-comet.mp4",
		tags: ["Multi Comet", "Upward Thrusters"],
		summary: "Cluster of thick comet tails rising together in a fountain spray."
	},
	"comet-ring": {
		name: "Comet Ring",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/comet-ring.mp4",
		tags: ["Planar Ring", "Comet Streamers"],
		summary: "Expanding flat circular ring composed of thick trailing comets."
	},
	sparking: {
		name: "Sparking",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/sparking.mp4",
		tags: ["Electric Flashes", "Glitter Sparks"],
		summary: "Stars emit intermittent rapid electrical sparks along their path."
	},
	"sparking-v2": {
		name: "Sparking V2",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/sparking-v2.mp4",
		tags: ["Dense Sparks", "Golden Crackle"],
		summary: "High-frequency shimmering spark cloud surrounding the burst perimeter."
	},
	"swimming-star": {
		name: "Swimming Star",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/swimming-star.mp4",
		tags: ["Snake Motion", "Erratic Path"],
		summary: "Stars dart unpredictably in squiggly serpent paths across the sky."
	},
	"double-helix": {
		name: "Double Helix",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/double-helix.mp4",
		tags: ["Twin Spirals", "Intertwined Strands"],
		summary: "Two opposing spiral arms intertwine into a rotating 3D DNA helix."
	},
	flow: {
		name: "Flow",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/flow.mp4",
		tags: ["Smooth Stream", "Continuous Motion"],
		summary: "Continuous fluid stream of stars flowing along directional vectors."
	},
	"sparkle-trail": {
		name: "Sparkle Trail",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/sparkle-trail.mp4",
		tags: ["Thin Trail", "Crisp Streak"],
		summary: "Sub-comet stars travel with slender crisp trails and clean contrast."
	},
	"sparkling-branch-comet": {
		name: "Sparkling Branch Comet",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/sparkle-trail.mp4",
		tags: ["Branch Comet", "Apex Sparkle"],
		summary: "Branching sub-comets streaming outwards with synchronized apex sparkling."
	},
	"tadpole-spiral": {
		name: "Tadpole Swimming Spiral",
		category: $.DYNAMICS,
		videoUrl: "previews/dynamics/tadpole-spiral.mp4",
		tags: ["Corkscrew Spiral", "Accelerating Wiggle"],
		summary: "Comet star ascends with a widening corkscrew spiral and accelerates into erratic wriggles."
	},
	sphere: {
		name: "Sphere",
		category: $.SHAPE,
		videoUrl: "previews/shapes/sphere.mp4",
		tags: ["Isotropic 3D", "Classic Shell"],
		summary: "Uniform 360-degree spherical explosion expanding in all directions."
	},
	sphere_uniform: {
		name: "Sphere Uniform",
		category: $.SHAPE,
		videoUrl: "previews/shapes/sphere_uniform.mp4",
		tags: ["Fibonacci Lattice", "Equidistant Spherical Distribution"],
		summary: "Mathematically uniform spherical particle distribution based on Fibonacci spiral lattice."
	},
	"sphere-uniform": {
		name: "Sphere Uniform",
		category: $.SHAPE,
		videoUrl: "previews/shapes/sphere_uniform.mp4",
		tags: ["Fibonacci Lattice", "Equidistant Spherical Distribution"],
		summary: "Mathematically uniform spherical particle distribution based on Fibonacci spiral lattice."
	},
	"sparkling-branches": {
		name: "Sparkling Branches",
		category: $.SHAPE,
		videoUrl: "previews/shapes/sparkling-branches.mp4",
		tags: ["Multi Branch", "Directional Beams"],
		summary: "Burst partitions into four to five directional sub-comet star clusters."
	},
	ring: {
		name: "Ring",
		category: $.SHAPE,
		videoUrl: "previews/shapes/ring.mp4",
		tags: ["Planar Circle", "Saturn Ring"],
		summary: "Planar circular ring of stars bursting along a 2D plane in 3D space."
	},
	heart: {
		name: "Heart",
		category: $.SHAPE,
		videoUrl: "previews/shapes/heart.mp4",
		tags: ["Cardioid Shape", "Romantic Form"],
		summary: "Crisp heart contour shape expanding cleanly with symmetry."
	},
	star: {
		name: "Star",
		category: $.SHAPE,
		videoUrl: "previews/shapes/star.mp4",
		tags: ["Five Point Star", "Geometric Silhouette"],
		summary: "Five-pointed geometric star bursting with sharp angular vertices."
	},
	flower: {
		name: "Flower",
		category: $.SHAPE,
		videoUrl: "previews/shapes/flower.mp4",
		tags: ["Petal Cluster", "Flora Contour"],
		summary: "Multi-lobed floral pattern with distinct petal clusters."
	},
	galaxy: {
		name: "Galaxy",
		category: $.SHAPE,
		videoUrl: "previews/shapes/galaxy.mp4",
		tags: ["Spiral Arms", "Core Disk"],
		summary: "Cosmic spiral disk with prominent galactic arms and dense core."
	},
	smiley: {
		name: "Smiley Face",
		category: $.SHAPE,
		videoUrl: "previews/shapes/smiley.mp4",
		tags: ["Iconic Face", "Pattern Burst"],
		summary: "Curved smile and eye dots formed by spatial particle distribution."
	},
	fish: {
		name: "Fish",
		category: $.SHAPE,
		videoUrl: "previews/shapes/fish.mp4",
		tags: ["Marine Outline", "Tail Fin"],
		summary: "Aquatic silhouette featuring a curved body and distinct tail fin."
	},
	cat: {
		name: "Cat",
		category: $.SHAPE,
		videoUrl: "previews/shapes/cat.mp4",
		tags: ["Cat Silhouette", "Ear Outlines"],
		summary: "Charming feline outline with distinct pointed ear tips."
	},
	lightning: {
		name: "Lightning",
		category: $.SHAPE,
		videoUrl: "previews/shapes/lightning.mp4",
		tags: ["Zigzag Bolt", "Angular Flash"],
		summary: "Sharp zigzag lightning bolt discharge through the atmosphere."
	},
	oval: {
		name: "Oval",
		category: $.SHAPE,
		videoUrl: "previews/shapes/oval.mp4",
		tags: ["Elliptical Spread", "Egg Contour"],
		summary: "Stretched elliptical spatial distribution expanding outward."
	},
	egg: {
		name: "Egg Shell",
		category: $.SHAPE,
		videoUrl: "previews/shapes/egg.mp4",
		tags: [
			"Ovoid Contour",
			"Hollow Shell",
			"Surface Distribution"
		],
		summary: "Slightly elongated ovoid shape with particles concentrated strictly on the outer crust."
	},
	sphere_rings: {
		name: "Sphere Latitude Rings",
		category: $.SHAPE,
		videoUrl: "previews/shapes/sphere_rings.mp4",
		tags: [
			"Latitude Rings",
			"Spherical Bands",
			"Parallel Circles"
		],
		summary: "Parallel circular latitude rings distributed symmetrically across a spherical surface."
	},
	"sphere-rings": {
		name: "Sphere Latitude Rings",
		category: $.SHAPE,
		videoUrl: "previews/shapes/sphere_rings.mp4",
		tags: [
			"Latitude Rings",
			"Spherical Bands",
			"Parallel Circles"
		],
		summary: "Parallel circular latitude rings distributed symmetrically across a spherical surface."
	},
	"upward-spray": {
		name: "Upward Spray",
		category: $.SHAPE,
		videoUrl: "previews/shapes/upward-spray.mp4",
		tags: ["Fan Spray", "Mineshot Burst"],
		summary: "Upward angled fan dispersion resembling a ground mine cannon."
	},
	"half-flash": {
		name: "Half Flash",
		category: $.SHAPE,
		videoUrl: "previews/shapes/half-flash.mp4",
		tags: ["Hemisphere Split", "Dual Tone"],
		summary: "Two hemisphere zones with contrasting particle characteristics."
	},
	"split-flash": {
		name: "Split Flash",
		category: $.SHAPE,
		videoUrl: "previews/shapes/split-flash.mp4",
		tags: ["Quadrant Split", "Alternating Sectors"],
		summary: "Geometric quadrants bursting in alternating directional flashes."
	},
	text_word: {
		name: "Text Word",
		category: $.SHAPE,
		videoUrl: "previews/shapes/text_word.mp4",
		tags: [
			"Alphabet Glyphs",
			"Typography Pattern",
			"Custom Text"
		],
		summary: "Planar typography layout projecting glowing text and alphabet characters into the sky."
	},
	strobe: {
		name: "Strobe",
		category: $.OPTICAL_EFFECT,
		videoUrl: "previews/effects/strobe.mp4",
		tags: ["High Frequency Pulse", "Flicker"],
		summary: "Rapid rhythmic flashing of stars creating a pulsing strobing halo."
	},
	"white-strobe": {
		name: "White Strobe",
		category: $.OPTICAL_EFFECT,
		videoUrl: "previews/effects/white-strobe.mp4",
		tags: ["Brilliant White", "Intense Pulse"],
		summary: "High-intensity pure white flashes strobing against dark sky."
	},
	"glitter-strobe": {
		name: "Glitter Strobe",
		category: $.OPTICAL_EFFECT,
		videoUrl: "previews/effects/glitter-strobe.mp4",
		tags: ["Twinkle Stars", "Micro Shimmer"],
		summary: "Subtle twinkling shimmer of gold and diamond glitter stars."
	},
	crackle: {
		name: "Crackle (Dragon Eggs)",
		category: $.OPTICAL_EFFECT,
		videoUrl: "previews/effects/crackle.mp4",
		tags: ["Popping Sparks", "Delayed Crackle"],
		summary: "Delayed secondary micro-explosions producing loud pops and bright flashes."
	},
	ghost: {
		name: "Ghost Shell",
		category: $.OPTICAL_EFFECT,
		videoUrl: "previews/effects/ghost.mp4",
		tags: ["Color Transition", "Delayed Reveal"],
		summary: "Stars travel invisible before suddenly igniting into vibrant colors."
	},
	"ghost-flare": {
		name: "Ghost Flare",
		category: $.OPTICAL_EFFECT,
		videoUrl: "previews/effects/ghost-flare.mp4",
		tags: ["Sudden Ignition", "Bright Surge"],
		summary: "Terminal flare surge where stars intensify in brightness before fading."
	},
	pistil: {
		name: "Pistil Inner Core",
		category: $.OPTICAL_EFFECT,
		videoUrl: "previews/effects/pistil.mp4",
		tags: ["Dual Shell", "Inner Core Burst"],
		summary: "Compact inner core burst inside a larger outer shell canopy."
	},
	"sparkle-apex": {
		name: "Sparkle Apex Flash",
		category: $.OPTICAL_EFFECT,
		videoUrl: "previews/effects/sparkle-apex.mp4",
		tags: ["Apex Flash", "Sparkle Flash"],
		summary: "Bright synchronized sparkling flash at the apex and decay point of stars."
	},
	"erratic-dart": {
		name: "Erratic Darting",
		category: $.OPTICAL_EFFECT,
		videoUrl: "previews/effects/erratic-dart.mp4",
		tags: ["Sudden Deflection", "Bright Streak"],
		summary: "Stars suddenly accelerate and dart erratically near burnout drawing luminous streaks."
	},
	"breathing-pulse": {
		name: "Breathing Pulse",
		category: $.OPTICAL_EFFECT,
		videoUrl: "previews/effects/breathing-pulse.mp4",
		tags: [
			"Harmonic Pulse",
			"Smooth Heartbeat",
			"Radiant Core"
		],
		summary: "Low-frequency sinusoidal breathing modulation undulating smoothly between soft warm embers and incandescent glowing peaks."
	},
	"diamond-scintillation": {
		name: "Diamond Scintillation",
		category: $.OPTICAL_EFFECT,
		videoUrl: "previews/effects/diamond-scintillation.mp4",
		tags: [
			"Prism Dispersion",
			"Jewel Sparkle",
			"Specular Flash"
		],
		summary: "High-frequency multi-chromatic jewel dispersion with brilliant specular flashes simulating facet reflections."
	},
	"slow-burst": {
		name: "Slow Burst",
		category: $.OPTICAL_EFFECT,
		videoUrl: "previews/effects/slow-burst.mp4",
		tags: [
			"Gentle Expansion",
			"Snow Drift",
			"Soft Floating"
		],
		summary: "Soft, decelerated radial expansion where stars float and sway organically like falling snow."
	},
	slow_burst: {
		name: "Slow Burst",
		category: $.OPTICAL_EFFECT,
		videoUrl: "previews/effects/slow-burst.mp4",
		tags: [
			"Gentle Expansion",
			"Snow Drift",
			"Soft Floating"
		],
		summary: "Soft, decelerated radial expansion where stars float and sway organically like falling snow."
	},
	strobe_breathing_pulse: {
		name: "Breathing Pulse Shell",
		category: $.PRESET,
		videoUrl: "previews/presets/strobe-breathing-pulse.mp4",
		tags: [
			"Harmonic Pulse",
			"Breathing Cycle",
			"Pink Hot Core"
		],
		summary: "Spherical firework bursting into glowing stars that rhythmically breathe in and out in smooth harmonic waves."
	},
	glitter_diamond_scintillation: {
		name: "Diamond Scintillation Shell",
		category: $.PRESET,
		videoUrl: "previews/presets/glitter-diamond-scintillation.mp4",
		tags: [
			"Diamond Sparkle",
			"Multi-Chromatic",
			"Jewel Dispersion"
		],
		summary: "Pure diamond white core dispersing into sparkling jewel facets with brilliant multi-colored specular flares."
	},
	"sparkling-comet-branches": {
		name: "Sparkling Comet Multi Branch",
		category: $.PRESET,
		videoUrl: "previews/presets/sparkling-comet-branches.mp4",
		tags: ["Multi Branch", "Apex Sparkle"],
		summary: "Shell explodes into four to five sub-comet branches with sparkling flashes at the apex."
	},
	comet_launch_trail: {
		name: "Comet Launch Trail",
		category: $.PRESET,
		videoUrl: "previews/presets/comet-launch-trail.mp4",
		tags: ["Launch Trail", "Single Beam"],
		summary: "Single straight-rising comet beam with continuous firework launch wake and gentle bend near apex."
	},
	comet_tadpole_burst: {
		name: "Comet Tadpole Burst",
		category: $.PRESET,
		videoUrl: "previews/presets/comet-tadpole-burst.mp4",
		tags: ["Tadpole Swim", "Apex Flurry Burst"],
		summary: "Bulbous star with short thick trail swims upward in a widening corkscrew spiral and erupts into a flurry of sparks near apex."
	},
	sphere_erratic_dart: {
		name: "Sphere Erratic Dart",
		category: $.PRESET,
		videoUrl: "previews/presets/sphere-erratic-dart.mp4",
		tags: ["Sphere Burst", "Erratic Darting"],
		summary: "Symmetrical spherical burst whose stars suddenly deflect erratically in random directions drawing vivid streak lines near burnout."
	},
	crysanthemum_uniform_sphere: {
		name: "Chrysanthemum Uniform Sphere",
		category: $.PRESET,
		videoUrl: "previews/presets/crysanthemum_uniform_sphere.mp4",
		tags: [
			"Uniform Sphere",
			"Curved Streamers",
			"Discrete Trails"
		],
		summary: "Perfect spherical burst whose stars curve gracefully under continuous gravity and decaying velocity, leaving long sporadic droplet trails."
	},
	"crysanthemum-uniform-sphere": {
		name: "Chrysanthemum Uniform Sphere",
		category: $.PRESET,
		videoUrl: "previews/presets/crysanthemum_uniform_sphere.mp4",
		tags: [
			"Uniform Sphere",
			"Curved Streamers",
			"Discrete Trails"
		],
		summary: "Perfect spherical burst whose stars curve gracefully under continuous gravity and decaying velocity, leaving long sporadic droplet trails."
	},
	egg_crysanthemum: {
		name: "Egg Chrysanthemum",
		category: $.PRESET,
		videoUrl: "previews/presets/egg_crysanthemum.mp4",
		tags: [
			"Egg Shell",
			"Hollow Crust",
			"Trailing Stars"
		],
		summary: "Ovoid outer-crust shell burst leaving graceful glowing trails from the egg contour."
	},
	"egg-crysanthemum": {
		name: "Egg Chrysanthemum",
		category: $.PRESET,
		videoUrl: "previews/presets/egg_crysanthemum.mp4",
		tags: [
			"Egg Shell",
			"Hollow Crust",
			"Trailing Stars"
		],
		summary: "Ovoid outer-crust shell burst leaving graceful glowing trails from the egg contour."
	},
	crysanthemum_sphere_rings: {
		name: "Chrysanthemum Sphere Rings",
		category: $.PRESET,
		videoUrl: "previews/presets/crysanthemum_sphere_rings.mp4",
		tags: [
			"Sphere Rings",
			"Latitude Bands",
			"Trailing Stars"
		],
		summary: "Expanding spherical firework whose stars form distinct glowing circular latitude bands."
	},
	"crysanthemum-sphere-rings": {
		name: "Chrysanthemum Sphere Rings",
		category: $.PRESET,
		videoUrl: "previews/presets/crysanthemum_sphere_rings.mp4",
		tags: [
			"Sphere Rings",
			"Latitude Bands",
			"Trailing Stars"
		],
		summary: "Expanding spherical firework whose stars form distinct glowing circular latitude bands."
	},
	sphere_rings_cascade: {
		name: "Sphere Rings Cascade",
		category: $.PRESET,
		videoUrl: "previews/presets/sphere_rings_cascade.mp4",
		tags: [
			"Sphere Rings",
			"Cascading Wave",
			"Equator to Poles"
		],
		summary: "Equator latitude ring ignites first followed in cascading waves by temperate and polar rings."
	},
	"sphere-rings-cascade": {
		name: "Sphere Rings Cascade",
		category: $.PRESET,
		videoUrl: "previews/presets/sphere_rings_cascade.mp4",
		tags: [
			"Sphere Rings",
			"Cascading Wave",
			"Equator to Poles"
		],
		summary: "Equator latitude ring ignites first followed in cascading waves by temperate and polar rings."
	},
	sphere_rings_strobe: {
		name: "Sphere Rings Synchronous Strobe",
		category: $.PRESET,
		videoUrl: "previews/presets/sphere_rings_strobe.mp4",
		tags: [
			"Sphere Rings",
			"Harmonic Strobe",
			"Synchronized Rings"
		],
		summary: "Parallel latitude rings pulsing in synchronized phase-locked harmonic strobing flashes."
	},
	"sphere-rings-strobe": {
		name: "Sphere Rings Synchronous Strobe",
		category: $.PRESET,
		videoUrl: "previews/presets/sphere_rings_strobe.mp4",
		tags: [
			"Sphere Rings",
			"Harmonic Strobe",
			"Synchronized Rings"
		],
		summary: "Parallel latitude rings pulsing in synchronized phase-locked harmonic strobing flashes."
	},
	horsetail_waterfall: {
		name: "Horsetail Waterfall",
		category: $.PRESET,
		videoUrl: "previews/presets/horsetail_waterfall.mp4",
		tags: [
			"Horsetail",
			"Waterfall Cascade",
			"Gold Embers"
		],
		summary: "Soft break shell releasing an umbrella of golden embers that plunge vertically like a liquid waterfall."
	},
	"horsetail-waterfall": {
		name: "Horsetail Waterfall",
		category: $.PRESET,
		videoUrl: "previews/presets/horsetail_waterfall.mp4",
		tags: [
			"Horsetail",
			"Waterfall Cascade",
			"Gold Embers"
		],
		summary: "Soft break shell releasing an umbrella of golden embers that plunge vertically like a liquid waterfall."
	},
	random: {
		name: "Random Scattering",
		category: $.PATTERN,
		videoUrl: "previews/patterns/random.mp4",
		tags: ["Scattered Firing", "Random Positions"],
		summary: "Randomized firework shells launching across diverse launch positions and sector arcs."
	},
	sweep: {
		name: "Linear Sweep",
		category: $.PATTERN,
		videoUrl: "previews/patterns/sweep.mp4",
		tags: ["Left to Right", "Directional Wave"],
		summary: "Sequential linear sweep firing smoothly from one side of the barge to the opposite side."
	},
	"sweep-arc": {
		name: "Curved Arc Sweep",
		category: $.PATTERN,
		videoUrl: "previews/patterns/sweep-arc.mp4",
		tags: ["Curved Arc", "Barge Geometry"],
		summary: "Sweeping sequential firing following the curved circular arc geometry of the launch zone."
	},
	"sweep-arc-out": {
		name: "Outward Arc Sweep",
		category: $.PATTERN,
		videoUrl: "previews/patterns/sweep-arc-out.mp4",
		tags: ["Outward Burst", "Expanding Arc"],
		summary: "Outward expanding curved arc firing from inner center positions to perimeter extremes."
	},
	"cascade-slope": {
		name: "Cascade Slope",
		category: $.PATTERN,
		videoUrl: "previews/patterns/cascade-slope.mp4",
		tags: ["Stepped Altitude", "Diagonal Slope"],
		summary: "Stepped altitude sequence creating a continuous ascending or descending diagonal slope of bursts."
	},
	"chasing-scissors": {
		name: "Chasing Scissors",
		category: $.PATTERN,
		videoUrl: "previews/patterns/chasing-scissors.mp4",
		tags: ["Dual Sweep", "Intersecting Beams"],
		summary: "Dual opposing sweeps crossing each other at high velocity resembling opening and closing scissors."
	},
	"waterfall-curtain": {
		name: "Waterfall Curtain",
		category: $.PATTERN,
		videoUrl: "previews/patterns/waterfall-curtain.mp4",
		tags: ["Curtain Wall", "Dense Barrage"],
		summary: "Dense high-density wall of simultaneous and rapid-fire shells creating a glowing curtain."
	},
	"sinusoidal-wave": {
		name: "Sinusoidal Wave",
		category: $.PATTERN,
		videoUrl: "previews/patterns/sinusoidal-wave.mp4",
		tags: ["Harmonic Wave", "Undulating Height"],
		summary: "Harmonic wave firing pattern undulating smoothly between varying burst altitudes."
	},
	"petal-bloom": {
		name: "Petal Bloom",
		category: $.PATTERN,
		videoUrl: "previews/patterns/petal-bloom.mp4",
		tags: ["Radial Expansion", "Flower Bloom"],
		summary: "Rhythmic radial sequence opening outward from center like blooming flower petals."
	},
	"teeter-totter": {
		name: "Teeter Totter",
		category: $.PATTERN,
		videoUrl: "previews/patterns/teeter-totter.mp4",
		tags: ["Alternating Flanks", "Pendulum Rhythm"],
		summary: "Alternating left-right pendulum firing rocking back and forth between opposing flanks."
	},
	"vortex-tunnel": {
		name: "Vortex Tunnel",
		category: $.PATTERN,
		videoUrl: "previews/patterns/vortex-tunnel.mp4",
		tags: ["Rotating Vortex", "Cylindrical Depth"],
		summary: "Rotating vortex trajectory firing creating a three-dimensional spiral tunnel effect."
	},
	"stepping-stones": {
		name: "Stepping Stones",
		category: $.PATTERN,
		videoUrl: "previews/patterns/stepping-stones.mp4",
		tags: ["Rhythmic Beats", "Sector March"],
		summary: "Discrete rhythmic step bursts marching cleanly across launch sectors in synchronized intervals."
	},
	"intertwined-helix": {
		name: "Intertwined Helix",
		category: $.PATTERN,
		videoUrl: "previews/patterns/intertwined-helix.mp4",
		tags: ["DNA Helix", "Dual Spiral"],
		summary: "Dual interlocking spiral comet streams ascending in a synchronized helical twist."
	},
	fan: {
		name: "Symmetrical Fan",
		category: $.PATTERN,
		videoUrl: "previews/patterns/fan.mp4",
		tags: ["Angled Volley", "Wide Horizon"],
		summary: "Wide-angle symmetrical fan volley spanning the entire sky from angled launch tubes."
	},
	"fan-sweep": {
		name: "Fan Sweep",
		category: $.PATTERN,
		videoUrl: "previews/patterns/fan-sweep.mp4",
		tags: ["Angled Sweep", "Panoramic Spray"],
		summary: "Directional panoramic fan sweep spraying angled beams progressively across the horizon."
	},
	"fan-sweep-continuous": {
		name: "Continuous Fan Sweep",
		category: $.PATTERN,
		videoUrl: "previews/patterns/fan-sweep-continuous.mp4",
		tags: ["Rapid Fan", "Continuous Beam"],
		summary: "High-speed continuous barrage of angled fan beams sweeping repeatedly without pause."
	},
	"fan-burst": {
		name: "Fan Burst",
		category: $.PATTERN,
		videoUrl: "previews/patterns/fan-burst.mp4",
		tags: ["Simultaneous Volley", "Instant Fan"],
		summary: "Simultaneous instant fan volley detonating synchronized bursts across wide sector angles."
	},
	crossfire: {
		name: "Crossfire",
		category: $.PATTERN,
		videoUrl: "previews/patterns/crossfire.mp4",
		tags: ["Interlocking Angles", "X-Cross Pattern"],
		summary: "Angled opposing comets fired from opposite sides crossing paths mid-air in an X formation."
	},
	"crossfire-burst": {
		name: "Crossfire Burst",
		category: $.PATTERN,
		videoUrl: "previews/patterns/crossfire-burst.mp4",
		tags: ["Crossing Volleys", "Apex Detonation"],
		summary: "Opposing crossfire beams that simultaneously detonate aerial shell bursts at their intersection apex."
	},
	"v-shape": {
		name: "V-Shape Formation",
		category: $.PATTERN,
		videoUrl: "previews/patterns/v-shape.mp4",
		tags: ["Symmetrical V", "Outward Angles"],
		summary: "Symmetrical V-formation firing outward from center with mirrored launch angles."
	},
	"spiral-helix": {
		name: "Spiral Helix",
		category: $.PATTERN,
		videoUrl: "previews/patterns/spiral-helix.mp4",
		tags: ["Single Column", "Spiral Stream"],
		summary: "Spinning spiral column sequence ascending into the sky with continuous rotational trajectory."
	},
	ripple: {
		name: "Concentric Ripple",
		category: $.PATTERN,
		videoUrl: "previews/patterns/ripple.mp4",
		tags: ["Expanding Rings", "Water Ripple"],
		summary: "Concentric circular sequence expanding outwards from the center barge like water ripples."
	},
	converge: {
		name: "Converge",
		category: $.PATTERN,
		videoUrl: "previews/patterns/converge.mp4",
		tags: ["Inward Focus", "Center Focal Point"],
		summary: "Beams fired inward from perimeter boundaries meeting at a single central focal point."
	},
	diverge: {
		name: "Diverge",
		category: $.PATTERN,
		videoUrl: "previews/patterns/diverge.mp4",
		tags: ["Outward Spread", "Radial Fanout"],
		summary: "Beams fired outward from the center bursting toward outer perimeter boundaries."
	},
	comet_spiral: {
		name: "Spiral Comet",
		category: $.PRESET,
		videoUrl: "previews/presets/comet_spiral.mp4",
		tags: [
			"Spiral Ascent",
			"Expanding Tail",
			"Single Comet"
		],
		summary: "Single comet ascending along a fixed-radius spiral while its glowing tail expands outward."
	},
	zigzag: {
		name: "Zigzag",
		category: $.PATTERN,
		videoUrl: "previews/patterns/zigzag.mp4",
		tags: ["Alternating Angles", "Dynamic Zigzag"],
		summary: "Dynamic zigzag sequence alternating launch angles and firing directions in rapid succession."
	},
	continuous: {
		name: "Continuous Barrage",
		category: $.PATTERN,
		videoUrl: "previews/patterns/continuous.mp4",
		tags: ["Rapid Fire", "Non-Stop Barrage"],
		summary: "Continuous sustained barrage of shells firing in relentless rapid succession."
	}
};
function bn(e) {
	return e ? String(e).trim().replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/_/g, "-").toLowerCase() : "";
}
var xn = {
	breathing_pulse: "breathing-pulse",
	breathingPulse: "breathing-pulse",
	breathing: "breathing-pulse",
	diamond_scintillation: "diamond-scintillation",
	diamondScintillation: "diamond-scintillation",
	scintillation: "diamond-scintillation",
	strobeBreathingPulse: "strobe_breathing_pulse",
	"strobe-breathing-pulse": "strobe_breathing_pulse",
	glitterDiamondScintillation: "glitter_diamond_scintillation",
	"glitter-diamond-scintillation": "glitter_diamond_scintillation",
	spiral: "crysanthemum-spiral",
	smoke: "crysanthemum-smoke",
	trail: "crysanthemum-trail",
	chrysanthemum: "crysanthemum-trail",
	"chrysanthemum-spiral": "crysanthemum-spiral",
	"chrysanthemum-spiral-v2": "crysanthemum-spiral-v2",
	"chrysanthemum-smoke": "crysanthemum-smoke",
	"chrysanthemum-trail": "crysanthemum-trail",
	"chrysanthemum-v2": "crysanthemum-spiral-v2",
	crysanthemum: "crysanthemum-trail",
	"crysanthemum-v2": "crysanthemum-spiral-v2",
	"crysanthemum-cc": "crysanthemum-trail",
	"crysanthemum-nested": "crysanthemum-trail",
	"crysanthemum-spiral": "crysanthemum-spiral",
	"crysanthemum-smoke": "crysanthemum-smoke",
	"crysanthemum-trail": "crysanthemum-trail",
	crysanthemumspiral: "crysanthemum-spiral",
	crysanthemumsmoke: "crysanthemum-smoke",
	crysanthemumtrail: "crysanthemum-trail",
	crysanthemumspiralv2: "crysanthemum-spiral-v2",
	"willow-gold": "willow",
	"bouquet-cluster": "bouquet-comet",
	peony: "standard",
	"chrysanthemum-discrete-trail": "crysanthemum-discrete-trail",
	chrysanthemum_discrete_trail: "crysanthemum-discrete-trail",
	"chrysanthemum-uniform-sphere": "crysanthemum_uniform_sphere",
	chrysanthemum_uniform_sphere: "crysanthemum_uniform_sphere",
	"egg-chrysanthemum": "egg_crysanthemum",
	egg_chrysanthemum: "egg_crysanthemum",
	"crysanthemum-sphere-rings": "crysanthemum_sphere_rings",
	crysanthemum_sphere_rings: "crysanthemum_sphere_rings",
	"chrysanthemum-sphere-rings": "crysanthemum_sphere_rings",
	chrysanthemum_sphere_rings: "crysanthemum_sphere_rings",
	"sphere-rings-wave": "sphere_rings_wave",
	sphere_rings_wave: "sphere_rings_wave",
	"sphere-rings-cascade": "sphere_rings_cascade",
	sphere_rings_cascade: "sphere_rings_cascade",
	"sphere-rings-strobe": "sphere_rings_strobe",
	sphere_rings_strobe: "sphere_rings_strobe",
	"slow-burst": "slow-burst",
	slow_burst: "slow-burst",
	slowburst: "slow-burst",
	waterfall: "horsetail",
	horsetail_waterfall: "horsetail_waterfall",
	"horsetail-waterfall": "horsetail_waterfall",
	comet_spiral: "comet_spiral",
	"comet-spiral": "comet_spiral",
	cometspiral: "comet_spiral"
};
function Sn(e, t = $.DYNAMICS) {
	if (!e) return null;
	let n = String(e).trim(), r = bn(e), i = xn[r] || xn[n.toLowerCase()] || r, a = yn[i] || yn[r] || yn[n.toLowerCase()];
	if (a) {
		let e = [
			a.videoUrl,
			`previews/${a.category || t}s/${i}.mp4`,
			`previews/${a.category || t}s/${r}.mp4`
		];
		return i.includes("crysanthemum-") && (e.push(`previews/dynamics/${i.replace("crysanthemum-", "")}.mp4`), e.push(`previews/dynamics/${i.replace("crysanthemum-", "chrysanthemum-")}.mp4`)), {
			...a,
			candidateUrls: [...new Set(e)]
		};
	}
	let o = `previews/${t}s/${r}.mp4`;
	return {
		name: e.charAt(0).toUpperCase() + e.slice(1),
		category: t,
		videoUrl: o,
		candidateUrls: [o],
		tags: ["Firework Effect"],
		summary: `Effect preview for ${e}.`
	};
}
export { z as AVAILABLE_CHILD_PRESETS, M as AVAILABLE_DYNAMICS, I as AVAILABLE_EFFECT_TAGS, N as AVAILABLE_MODIFIERS, j as AVAILABLE_SHAPES, m as AtmosphereManager, t as BASE_BURST_PROFILE, T as BurstEffectProcessor, A as BurstParticleFactory, w as BurstShapeGenerator, U as COLOR_PALETTES, we as CometEntity, $t as CometSystem, te as DEFAULT_SECOND_BURST_CHILD_CONFIG, B as DEFAULT_SECOND_BURST_CONFIG, yn as EFFECT_PREVIEW_METADATA, f as EventBus, n as FIREWORK_CONFIG, pt as FireworkSystem, Ct as InstancedCometRenderer, Oe as InstancedShellRenderer, u as LAUNCH_ZONE_CONFIG, s as LAYER_DEFAULT, c as LAYER_REFLECTION, l as LAYER_WATER, r as PARAMETER_DESCRIPTORS, L as PRESET_TEMPLATES, $ as PREVIEW_CATEGORIES, se as ProceduralShellGenerator, le as ShellEntity, ae as ShellPresetFactory, vn as ShowEventDispatcher, _n as SkyLightReactionSystem, gn as SmokeSystem, g as TEXT_GLYPHS, oe as TIER_BUDGETS, P as TIMED_EFFECT_TAGS, F as TOGGLE_MODIFIER_TAGS, b as TextGlyphAtlas, vt as TrailSystem, h as atmosphereManager, ue as createStarHeadMaterial, Sn as getEffectPreview, i as getParameterDescriptor, R as getTemplateForPreset, p as globalEventBus, y as layoutWord, a as normalizeParameter, o as normalizePresetParameters, bn as normalizePreviewKey, ce as proceduralShellGenerator, d as renderingConfig, ee as resolveFireworkComposition, V as resolveSecondBurstConfig, _ as sanitizeText, v as splitCommentIntoWords };
