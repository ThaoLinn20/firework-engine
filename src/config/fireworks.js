import * as THREE from 'three';

// Cấu hình chuẩn nền tảng cho động lực học (Physics) và quang học (Photometrics) của hạt nổ
export const BASE_BURST_PROFILE = {
  // Động lực học (Physics & Kinematics)
  baseSpeed: 96,
  baseDrag: 0.46,
  dragJitter: 0.20,
  speedJitter: 0.10,
  lifeJitter: 0.15,
  hasApexBrake: false,
  delayedGravity: true,
  gravityRampStart: 0.32,
  gravityRampFull: 0.55,
  minGravity: 0.05,
  terminalVelocity: -15.0,

  // Quang học và suy giảm độ sáng đồng bộ theo pha (Harmonized Photometrics)
  flashEnd: 0.12,          // Kết thúc pha lóe sáng bừng nở ban đầu
  attenuationStart: 0.35,  // Ngưỡng bắt đầu suy giảm độ sáng khi hạt đạt đỉnh nở và bắt đầu rơi
  dissolveStart: 0.60,     // Ngưỡng tan biến mờ đục dần (dissolve) khi rơi rõ rệt
  coolingStart: 0.55,      // Ngưỡng bắt đầu chuyển dịch quang phổ nhiệt sang than hồng
  emberStart: 0.85,        // Ngưỡng chuyển hẳn sang tàn tro than hồng lụi tắt
  thermalCooling: true
};

// Cấu hình tập trung cho toàn bộ hệ thống pháo hoa và hạt (particles)
export const FIREWORK_CONFIG = {
  // Trọng lực tác động lên quỹ đạo bay của quả pháo và hạt tia lửa
  GRAVITY: -30,

  // Các hằng số hệ thống liên quan đến hiển thị và hiệu năng
  SYSTEM: {
    // Giới hạn số lượng hạt nổ tối đa hiển thị đồng thời để tránh quá tải GPU
    maxBurstParticles: 100000,
    // Giới hạn số lượng hạt đuôi (trail) tối đa hiển thị đồng thời
    maxTrailParticles: 300000,
    // Phân bổ quỹ hạt đuôi (trail) theo mức cấu hình đồ họa (tận dụng toàn bộ 501k slot GPU đã cấp phát sẵn ở mức high)
    qualityMaxTrailParticles: {
      low: 180000,
      medium: 300000,
      high: 500000
    },
    // Tự động nới bước nội suy vệt đuôi khi số lượng đầu hạt nổ đồng thời lớn để tránh tràn vòng đệm GPU
    trailAdaptiveThrottling: {
      enabled: true,
      startBurstCount: 3500,
      fullBurstCount: 12000,
      maxStrideMultiplier: 3.2,
      minSpawnChanceMultiplier: 0.42
    },
    // Vận tốc mở rộng của đám mây hiệu ứng nổ crackle
    crackleCloudSpeed: 24,
    // Kích thước hiển thị cơ bản và trần tối đa của điểm hạt nổ pháo hoa (screen-space px)
    baseBurstPointSize: 18,
    maxBurstPointSize: 20,
    starHeadCoreRadius: 0.068,
    starHeadOuterRatio: 0.40,
    starHeadHaloStop1Alpha: 0.36,
    starHeadHaloStop2Alpha: 0.14,
    starHeadColorBoost: 1.85,
    starHeadCoreColorMix: 0.38,
    // Hệ số suy giảm độ sáng hạt nổ theo thời gian
    burstFadeExponent: 2.15,
    // Màu sắc mặc định cho hạt đuôi (vàng gold)
    defaultTrailColor: new THREE.Color(0xffd700),
    // Màu sắc hạt lửa nổ crackle
    crackleSparkColor: new THREE.Color(0xffd77a),
    // Danh sách màu sắc ngẫu nhiên mặc định của pháo hoa
    colors: [
      0xffd700, // Vàng (Gold)
      0xff4500, // Cam đỏ (Orange Red)
      0x00bfff, // Xanh da trời (Deep Sky Blue)
      0xff69b4, // Hồng (Hot Pink)
      0x7fffd4, // Xanh ngọc (Aquamarine)
      0x8a2be2  // Tím (Blue Violet)
    ]
  },

  // Thông số mặc định cho pha phát nổ tiêu chuẩn
  BURST: {
    // Vận tốc bung hạt cơ bản khi pháo nổ (mở rộng trang nhã, không quá nhanh)
    baseSpeed: BASE_BURST_PROFILE.baseSpeed,
    // Thời gian sống cơ bản của hạt nổ pháo hoa (giây)
    baseLife: 2.3,
    // Ngưỡng tỉ lệ vòng đời bắt đầu thực hiện hiệu ứng mờ dần (dissolve)
    dissolveStart: BASE_BURST_PROFILE.dissolveStart,
    // Ngưỡng tỉ lệ vòng đời bắt đầu suy giảm độ sáng đồng bộ với gia tốc rơi
    attenuationStart: BASE_BURST_PROFILE.attenuationStart,
    // Hệ số lực cản không khí cơ bản giúp hạt hãm phanh êm dịu tự nhiên
    baseDrag: BASE_BURST_PROFILE.baseDrag,
    // Độ phân tán lực cản ngẫu nhiên giữa các hạt
    dragJitter: BASE_BURST_PROFILE.dragJitter,
    // Độ lệch vận tốc nổ ban đầu để phá vỡ khối cầu đồng nhất
    speedJitter: BASE_BURST_PROFILE.speedJitter,
    // Độ phân tán thời gian sống của hạt
    lifeJitter: BASE_BURST_PROFILE.lifeJitter,
    // Số hạt nổ mặc định cho một quả pháo tiêu chuẩn
    baseParticles: 85,
    // Số hạt nổ tối thiểu cho phép
    minParticles: 45,
    // Số hạt nổ tối đa cho phép để bảo vệ FPS
    maxParticles: 220,
    // Hệ số kéo dài thời gian sống cho hiệu ứng long-burn
    longBurnMultiplier: 2.2,
    // Ngưỡng tan biến muộn cho hiệu ứng long-burn để giữ hạt sáng lâu
    longBurnDissolveStart: 0.72,
    // Trọng lực giảm nhẹ giúp hạt long-burn trôi lơ lửng trên không
    longBurnGravityScale: 0.85,
    // Ngưỡng bắt đầu hãm phanh cho hiệu ứng apex-hang
    apexHangStart: 0.28,
    // Ngưỡng kết thúc pha dừng cho hiệu ứng apex-hang
    apexHangEnd: 0.48,
    // Hệ số hãm phanh mượt mà đưa vận tốc về trạng thái đứng yên
    apexHangBrakeRate: 9.5,
    // Hệ số lực cản khí động học triệt tiêu vận tốc bung nở theo phương bắn (êm đềm, nở to)
    apexExpansionDrag: 1.35,
    // Ngưỡng tỉ lệ vận tốc bung nở bắt đầu chuyển giao sang trọng lực Trái Đất
    apexGravityThreshold: 0.14,
    // Hệ số nhân vận tốc bung nở ban đầu cho hiệu ứng apex-hang (nhịp nhàng)
    apexSpeedMultiplier: 1.35,
    // Hệ số trần trọng lực chuyển tiếp cho hiệu ứng apex-hang (rơi rủ êm dịu)
    apexHangGravityScale: 0.38,
    // Vận tốc rơi tự do cực đại riêng cho hiệu ứng apex-hang (m/s)
    apexHangTerminalVelocity: -7.0,
    // Vận tốc rơi tự do cực đại chuẩn cho hạt pháo hoa (m/s)
    terminalVelocity: BASE_BURST_PROFILE.terminalVelocity,
    // Mốc tỉ lệ vòng đời kết thúc pha bung nở (Phase 1)
    phaseExpansionEnd: 0.35,
    // Mốc tỉ lệ vòng đời kết thúc pha lơ lửng đỉnh nở (Phase 2)
    phaseApexEnd: 0.65,
    // Hệ số quy đổi từ currentDrag sang lực cản bậc hai k_q (dv/dt = -k_q * |v| * v)
    quadraticDragScale: 0.11,
    // Hệ số tương tác gió môi trường lên các hạt pháo hoa (đã giảm 75% so với trước đây)
    windCouplingScale: 0.25,
    windInfluenceLongBurn: 0.16,
    windInfluenceDyingEmber: 0.21,
    windInfluenceFloating: 0.11,
    windInfluenceLatePhase: 0.14,
    // Dao dong ngau nhien vi mo ve kich thuoc hat (+/- 6%)
    starSizeVariance: 0.06,
    // Dao dong ngau nhien vi mo ve do sang hat (+/- 10%)
    starBrightnessVariance: 0.10,
    // Khoang cach buoc noi suy ly tuong giua 2 hat duoi tren quy dao bay (met)
    trailStride: 0.45,
    // So hat noi suy toi da tren moi khung hinh de bao ve FPS
    maxTrailSubSteps: 3,
    // Ti le sinh hat duoi co ban trong pha bung no nhanh
    defaultTrailSpawnChance: 0.95,
    // Mau sac mac dinh cua hat trail sinh ra sau khi no (vang am titanium-gold)
    defaultTrailColor: 0xffcf5c,
    // Cau hinh ty le thoi gian song duoi trail theo vong doi hat no (tuyen tinh den kneeRatio, nen hyperbol tiem can khi x3-x5+)
    trailLifeScaling: {
      baseScale: 0.5,
      minRatio: 0.05,
      kneeRatio: 1.5,
      maxEffectiveRatio: 2.8,
      jitterMin: 0.88,
      jitterRange: 0.24,
      thickScale: 1.25,
      thinScale: 0.65
    },
    // Cau hinh dieu tiet tai dong cho hat no (Dynamic Soft Throttling)
    throttling: {
      enabled: true,
      threshold: 0.70,
      minFloor: 0.50,
      outlineMinFloor: 0.70
    }
  },

  // Các hồ sơ động lực học chuyên biệt (Dynamics Archetypes)
  // Kế thừa từ BASE_BURST_PROFILE và chỉ ghi đè các tham số đặc thù
  DYNAMICS_PROFILES: {
    // Pháo nổ tiêu chuẩn (Chrysanthemum, Peony, Brocade, Sphere, Pistil)
    standard: {
      ...BASE_BURST_PROFILE
    },
    // Hình dạng hình học đường viền (Ring, Heart, Star, Smiley, Cat, Fish)
    geometric: {
      ...BASE_BURST_PROFILE,
      baseSpeed: 54,
      baseDrag: 0.40,
      dragJitter: 0.05,
      speedJitter: 0.04,
      lifeJitter: 0.10,
      gravityRampStart: 0.35,
      gravityRampFull: 0.60,
      minGravity: 0.08,
      terminalVelocity: -14.0
    },
    // Liễu rủ vàng kim và tàn rơi dài (Willow, Kamuro, Weeping Willow, Falling Comets)
    willow: {
      ...BASE_BURST_PROFILE,
      baseSpeed: 58,
      baseDrag: 0.20,
      dragJitter: 0.12,
      lifeJitter: 0.25,
      gravityRampStart: 0.20,
      gravityRampFull: 0.45,
      minGravity: 0.10,
      terminalVelocity: -9.5,
      attenuationStart: 0.45,
      dissolveStart: 0.72,
      thermalCooling: false
    },
    // Hạt trôi nổi, bồng bềnh hữu cơ (Flow, Snow, Wave, Falling Leaves, Swimming Star)
    floating: {
      ...BASE_BURST_PROFILE,
      baseSpeed: 36,
      baseDrag: 0.70,
      dragJitter: 0.16,
      speedJitter: 0.12,
      lifeJitter: 0.20,
      delayedGravity: false,
      terminalVelocity: -5.0,
      attenuationStart: 0.30,
      dissolveStart: 0.65,
      thermalCooling: false
    },
    // Pháo nổ tách chữ thập (Crossette)
    crossette: {
      ...BASE_BURST_PROFILE,
      baseSpeed: 62,
      baseDrag: 0.38,
      dragJitter: 0.10,
      speedJitter: 0.08,
      lifeJitter: 0.10,
      minGravity: 0.06,
      terminalVelocity: -14.0
    },
    // Pháo thác nước tuôn rủ (Horsetail Waterfall)
    horsetail: {
      ...BASE_BURST_PROFILE,
      baseSpeed: 38,
      baseLife: 3.8,
      baseDrag: 0.18,
      dragJitter: 0.08,
      speedJitter: 0.06,
      lifeJitter: 0.15,
      gravityRampStart: 0.10,
      gravityRampFull: 0.32,
      minGravity: 0.20,
      terminalVelocity: -17.0,
      attenuationStart: 0.52,
      dissolveStart: 0.82,
      thermalCooling: false
    },
    // Chùm tia sao băng (Bouquet Comet, Comet Ring, Half-Flash, Split-Flash)
    comet: {
      ...BASE_BURST_PROFILE,
      baseSpeed: 70,
      baseDrag: 0.30,
      dragJitter: 0.14,
      gravityRampStart: 0.28,
      gravityRampFull: 0.52,
      minGravity: 0.06,
      terminalVelocity: -16.0
    }
  },

  // Hệ số nhân số lượng hạt dựa trên hình dạng vụ nổ (Shape)
  SHAPE_MULTIPLIERS: {
    sphere: 1,
    ring: 1.40,
    heart: 1.81,
    flower: 1.58,
    cat: 1.55,
    fish: 1.48,
    smiley: 1.55,
    oval: 1.45,
    willow: 1.35,
    lightning: 1.40,
    star: 1.48,
    'double-helix': 1.15,
    'sparkling-branches': 1.25,
    'sphere_uniform': 1.15,
    'sphere-uniform': 1.15,
    egg: 1.50,
    sphere_rings: 1.55,
    'sphere-rings': 1.55,
    horsetail: 0.58,
    text_word: 1.0,
    'text-word': 1.0
  },

  // Hệ số nhân số lượng hạt dựa trên hiệu ứng hình ảnh (Effect)
  EFFECT_MULTIPLIERS: {
    standard: 1,
    crackle: 1.15,
    floral: 1.18,
    'falling-leaves': 0.78,
    heart: 1.22,
    strobe: 1.08,
    wave: 1.1,
    flow: 1.08,
    snow: 1.08,
    oval: 1.08,
    flower: 1.12,
    'crysanthemum-spiral': 1.25,
    'crysanthemum-spiral-v2': 1.35,
    'crysanthemum-cc': 1.25,
    'ghost-kamuro': 0.8,
    ghost: 1.15,
    'double-helix': 0.90,
    crossette: 0.6,
    'sparkle-trail': 1.0,
    'sparkling-branch-comet': 1.0,
    'sparkle-apex': 1.0,
    'crysanthemum_discrete_trail': 1.25,
    'crysanthemum-discrete-trail': 1.25,
    horsetail: 1.0
  },

  // Cau hinh hop nhat cho cac bien the Strobe (standard, white, glitter)
  STROBE_PROFILES: {
    standard: {
      burst: {
        useBaseColor: true,
        freqMs: 150,
        dutyModulo: 3,
        offFloor: 0.0,
        peakMultiplier: 1.0
      },
      comet: {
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
      }
    },
    white: {
      burst: {
        useBaseColor: false,
        freqMs: 150,
        rampStartFreqMs: 450,
        rampSlope: 600,
        dutyModulo: 3,
        offFloor: 0.05,
        peakMultiplier: 1.0
      },
      comet: {
        flashRateMin: 4.5,
        flashRateRange: 3.0,
        flashColor: 0xffffff,
        flashDurationMin: 0.045,
        flashDurationRange: 0.025,
        peakScaleMin: 2.0,
        peakScaleRange: 0.8,
        peakEmissionMin: 4.2,
        peakEmissionRange: 0.0,
        doubleFlashChance: 0.15,
        forceAllStars: false
      }
    },
    glitter: {
      burst: {
        useBaseColor: false,
        freqMs: 90,
        dutyModulo: 4,
        offFloor: 0.0,
        peakMultiplier: 1.5
      },
      comet: {
        flashRateMin: 6.5,
        flashRateRange: 2.5,
        flashColor: 0xffe599,
        flashDurationMin: 0.035,
        flashDurationRange: 0.02,
        peakScaleMin: 2.6,
        peakScaleRange: 0.0,
        peakEmissionMin: 3.6,
        peakEmissionRange: 0.0,
        doubleFlashChance: 0.35,
        forceAllStars: true
      }
    }
  },

  // Cấu hình cụ thể cho các loại pháo chùm/pháo phức hợp (Bouquet Shells)
  BOUQUET: {
    // Cấu hình bouquet và bouquetComet mặc định
    default: {
      // Số pháo con tối thiểu sinh ra
      clusterCountMin: 10,
      // Số pháo con tối đa sinh ra
      clusterCountMax: 20,
      // Thời gian bay của pháo con (mili-giây)
      starLife: 3500,
      // Xác suất tạo hạt trail trên mỗi frame bay của pháo con
      trailChance: 1.0
    },
    // Cấu hình pháo chùm dạng cầu (được tối ưu giảm tải tránh lag khi nổ 5 quả cùng lúc)
    cometSphere: {
      // Số pháo con tối thiểu (được tối ưu để vẫn thành hình cầu đẹp mắt)
      clusterCountMin: 35,
      // Số pháo con tối đa
      clusterCountMax: 45,
      // Thời gian bay của pháo con
      starLife: 3500,
      // Xác suất tạo hạt trail (giảm xuống để tránh quá tải draw calls trên GPU)
      trailChance: 0.9
    },
    // Cấu hình bouquet phiên bản 2
    v2: {
      // Số pháo con tối thiểu
      clusterCountMin: 12,
      // Số pháo con tối đa
      clusterCountMax: 22,
      // Hệ số nhân lượng hạt lấp lánh (glitter) của pháo con
      particleCountMultiplier: 0.65,
      // Xác suất tạo hạt trail
      trailChance: 1.0
    }
  },

  // Cấu hình pháo Comet dạng Nòng Nọc / Mũi Tên (Comet Tadpole Burst)
  COMET_TADPOLE: {
    // Độ phóng to của đầu hạt nổ chính
    headScale: 1.6,
    // Độ chói sáng của nhân trắng bên trong đầu nòng nọc
    headBrightness: 11.0,
    // Hệ số thời gian sống của đuôi (tăng lên để kéo dãn không bị vón cục)
    trailLifeMultiplier: 0.90,
    // Hệ số độ to bề ngang của vệt đuôi
    trailWidthMultiplier: 1.4,
    // Khoảng cách bình phương tối thiểu giữa các lần sinh hạt để dãn vệt
    trailMinDistSq: 1.44,
    // Biên độ lắc lư nhẹ nhàng cơ bản (mét, không xoáy tròn mạnh)
    swayAmpBase: 0.30,
    // Biên độ lắc lư cực đại
    swayAmpMax: 0.70,
    // Tần số lắc lư nhẹ nhàng êm ái (Hz)
    swayFreq: 1.85,
    // Ngưỡng bắt đầu xù hạt chúc xuống dưới hình mũi tên (hạ xuống tầm thấp 28% độ cao)
    arrowFlurryStartProgress: 0.28,
    // Khoảng cách lùi về phía sau của các hạt xù (bám sát chân đầu pháo, tránh cảm giác nhả khói tách rời)
    standoffDistance: 0.25,
    // Chu kỳ bắn đợt hạt xù hình mũi tên (giây, ngắn hơn để chùm lông ôm đều phần đầu)
    arrowInterval: 0.045,
    // Số hạt xù bắn ra trong mỗi đợt
    arrowSparksMin: 5,
    arrowSparksMax: 8,
    // Bán kính vòng cổ sinh hạt quanh đầu pháo (mét, tạo dáng mũi tên loe nhẹ ở phần đầu)
    collarRadiusMin: 0.55,
    collarRadiusMax: 2.6,
    // Độ lùi phân tầng dọc trục -dir sau đầu pháo (giữ khe thoáng rõ đầu hạt)
    collarBackMin: 0.45,
    collarBackMax: 2.2,
    // Góc mở hẹp của vệt tia quét ngược dọc thân (radian, ~8-22 độ)
    arrowConeMinRad: 0.14,
    arrowConeMaxRad: 0.38,
    // Vận tốc hạt tia quét ngược dọc thân (m/s)
    arrowSpeedMin: 14.0,
    arrowSpeedMax: 24.0,
    // Hệ số lực cản không khí của hạt tia (vừa đủ để tạo nét vạch ngắn sắc nét)
    needleDragScale: 0.65,
    // Thời gian sống của hạt tia xù hình mũi tên (giây, ôm 1/3 phía trên)
    arrowStarLife: 0.28,
    // Số hạt bung chùm chúc xuống tại đỉnh (tăng mật độ để nổi bật rõ nét)
    flurryCount: 36,
    // Thời gian sống của hạt bung chùm tại đỉnh (giây)
    flurryStarLife: 0.58,
    // Hệ số tăng sáng và bloom cho các hạt tia xù gai góc
    sparkBrightnessMultiplier: 4.2,
    // Độ sáng của tâm nổ phát quang (hot center flash) tại gốc chùm gai xù
    centerCoreBrightness: 7.5,
    // Cấu hình độ ngẫu nhiên hóa khi xù: to/nhỏ, ít/nhiều, lệch quỹ đạo ít/lệch hẳn
    variance: {
      // Độ biến thiên kích thước chùm xù (xù nhỏ: 0.55, xù to: 1.65)
      sizeMin: 0.55,
      sizeMax: 1.65,
      // Độ biến thiên số lượng gai nhọn (xù ít: 0.50, xù nhiều: 1.80)
      densityMin: 0.50,
      densityMax: 1.80,
      // Hệ số độ lệch quỹ đạo (lệch ít: 0.25, lệch hẳn quỹ đạo: 3.2)
      deflectionMin: 0.25,
      deflectionMax: 3.2,
      // Tỷ lệ hạt chịu phản lực giật mạnh lệch hẳn quỹ đạo
      wildDeflectionChance: 0.30,
      // Xung lực phản lực giật lệch hướng cơ sở khi bắn gai xù (m/s)
      kickImpulseBase: 2.8
    },
    // Cấu hình pháo hoa mẹ khi nổ bung tỏa ra chùm nòng nọc xù (chrysanthemum_tadpole_burst)
    burstShell: {
      clusterCountMin: 18,
      clusterCountMax: 26,
      burstSpeedMin: 45.0,
      burstSpeedMax: 68.0,
      childStarLife: 2.2,
      gravityScale: 0.45
    },
    // Tỷ lệ hạt kích hoạt hiệu ứng tia xù nòng nọc trên pháo thông thường (30% - 40%)
    burstActivationRatio: 0.35
  },

  // Cấu hình vệt khói kéo dài dọc đường bay của hạt pháo Comet (Comet Trajectory Ribbon Smoke)
  COMET_TRAJECTORY_SMOKE: {
    maxPuffs: 14, // Ngân sách CPU: 10 - 15 thực thể dọc quỹ đạo
    gpuMaxPuffs: 48, // Ngân sách GPU: dày đặc, liền mạch, mượt mà
    lifeMin: 5.5,
    lifeMax: 8.5,
    baseScale: 3.6, // Tăng kích thước cơ sở để thấy rõ ngay trên đường bay
    growth: 2.2,
    drag: 0.95,
    buoyancy: 0.15,
    opacity: 0.38, // Độ mờ đậm nét tức thì khi hạt vừa bay
    nucleusBoost: 2.4, // Nở tự nhiên hòa vào đám khói
    driftDelay: 0.20, // Bắt đầu trôi và nở ngay (không delay 1.2s khiến khói tàng hình)
    wakeVelocityRatio: 0.04
  },

  // Cấu hình vệt khói kéo dài dọc đường bay của hạt nổ pháo hoa (Burst Particle Smoke Trail)
  BURST_SMOKE_TRAIL: {
    maxLeaders: 20, // Tối đa 20 hạt dẫn đầu trong toàn chùm nổ (CPU)
    gpuMaxLeaders: 36, // Tối đa 36 hạt dẫn đầu trên GPU
    maxPuffsPerLeader: 20, // Mỗi hạt nhả tối đa 20 puffs dọc đường bay (CPU)
    gpuMaxPuffsPerLeader: 44, // Nhả tối đa 44 puffs trên GPU để tạo dải liền mạch
    minStepDist: 0.70, // Bước nhả khói dày hơn trên CPU
    gpuStepDist: 0.42, // Bước nội suy mượt liền mạch quanh tâm trên GPU
    maxSubStepsPerFrame: 5, // Giới hạn nội suy tối đa mỗi frame chống spike
    lateralJitter: 0.18, // Độ lệch vi mô tự nhiên dọc dải khói
    lifeMin: 4.5,
    lifeMax: 7.5,
    baseScale: 6.2, // Kích cỡ dải khói dày dặn kết nối ở tâm, mảnh dần ra rìa
    growth: 1.65,
    drag: 1.15,
    opacity: 0.24, // Độ mờ mềm để các puff gối đầu hòa thành dải mịn
    driftDelay: 0.22, // Hiện rõ và nở tự nhiên ngay trong pha bay
    nucleusBoost: 1.8,
    wakeVelocityRatio: 0.05
  },

  // Cấu hình hiệu ứng hạt nổ tăng tốc đổi hướng bất ngờ vẽ vệt sáng (Erratic Darting / Swimming Stars)
  ERRATIC_DART: {
    // Tỷ lệ hạt kích hoạt hiệu ứng (~40% số hạt)
    activationRatio: 0.40,
    // Ngưỡng phần trăm vòng đời bắt đầu kích hoạt pha vút
    triggerRatioMin: 0.70,
    triggerRatioMax: 0.76,
    // Tốc độ xung lực vút tốc mới cực đại (m/s)
    dartSpeedMin: 36.0,
    dartSpeedMax: 54.0,
    // Số nhịp bẻ góc gấp khúc tối đa (chỉ từ 1 đến 2 nhịp)
    maxKinks: 2,
    // Góc bẻ gập khúc nhọn tối thiểu và tối đa (độ)
    kinkAngleMin: 42.0,
    kinkAngleMax: 68.0,
    // Hệ số sáng lóe lên tại mỗi đỉnh góc gấp khúc
    kinkFlashMultiplier: 2.0,
    // Tốc độ bẻ lái góc tối đa (rad/s, giữ tương thích ngược)
    turnRateMax: 6.8,
    // Tần số uốn lượn hình chữ S và xoắn ốc (rad/s, giữ tương thích ngược)
    turnFreq: 7.2,
    // Biên độ lắc uốn lượn tự nhiên của hạt khi vút (m/s^2, giữ tương thích ngược)
    wobbleAmp: 26.0,
    // Tần số lắc lượn ngoằn ngoèo (rad/s, giữ tương thích ngược)
    wobbleFreq: 22.0,
    // Hệ số ma sát không khí sau khi vút (thấp hơn để hạt lướt nhanh và xa)
    dragAfterDart: 0.12,
    // Thời gian sống kéo dài thêm cho pha vút vẽ vệt (giây, giảm vừa phải để kết thúc gọn gàng)
    boostLifeDuration: 0.95,
    // Độ sáng bừng lên tức thì khi bắt đầu vút (multiplier)
    flashBrightnessMultiplier: 2.2,
    // Hệ số tăng cường độ sáng của vệt đuôi mờ dịu (tạo độ mờ thanh thoát thay vì chói)
    streakBrightnessMultiplier: 1.35,
    // Độ mờ đục của từng điểm sáng vệt đuôi (tạo cảm giác mờ ảo)
    trailOpacity: 0.48,
    // Chu kỳ nhả hạt vệt sáng dãn cách (giây, giãn ra để giảm tỷ lệ sinh hạt, tạo vệt mờ thưa)
    trailInterval: 0.075,
    // Thời gian sống kéo dài của từng điểm sáng rời rạc để lưu giữ đường bay (giây)
    trailParticleLife: 0.90,
    // Tỷ lệ lệch góc
    deflectionJitter: 0.85
  },

  // Cấu hình quỹ đạo bay lên dạng xoắn ốc (spiral) tần suất cao và vệt sáng đậm
  ASCENT: {
    // Bật hiệu ứng xoắn ốc tự nhiên khi pháo bay lên
    wobbleEnabled: true,
    // Bán kính xoắn cơ sở cực đại (mốc max, mỗi quả shell random từ 35% đến 100% mốc này)
    maxWobbleAmp: 1.15,
    // Hệ số phình to cực đại ở giai đoạn giữa (mốc max dáng bầu dục, random từ 1.0 đến mốc này)
    midWobbleBoost: 1.5,
    // Tần số xoay xoắn ốc cực đại (mốc max rad/s, random từ 45% đến 100% mốc này)
    baseWobbleFreq: 15.0,
    // Độ ngẫu nhiên hóa tần số xoay giữa các quả pháo
    freqJitterRatio: 0.22,
    // Độ biến thiên vận tốc xoay trong quá trình bay (lúc nhanh lúc chậm)
    speedModulationAmp: 0.22,
    // Khoảng lệch tâm elip của vòng xoắn (không tròn hoàn hảo)
    eccentricityMin: 0.12,
    eccentricityMax: 0.32,
    // Tỉ lệ biên độ sóng hài bậc 2 tạo nấc lắc tự nhiên
    harmonicRatioMin: 0.18,
    harmonicRatioMax: 0.32,
    // Biên độ chao đảo trôi trục trung tâm (drift)
    axisDriftAmp: 0.22,
    // Hệ số lũy thừa theo độ cao
    heightExponent: 1.4,
    // Độ phân tán vi mô cơ bản của luồng hạt
    trailDispersion: 0.22,
    // Hệ số bung rộng phân tán ở giai đoạn giữa để vệt phình to hình bầu dục
    midDispersionBoost: 2.2,
    // Số bước hạt sinh cơ bản trên mỗi frame
    subSteps: 2,
    // Số bước hạt bổ sung ở giai đoạn giữa để vệt dày đặc hình bầu dục
    midSubStepsBonus: 2,
    // Xác suất sinh thêm hạt tỏa rộng hai bên ở giai đoạn giữa
    midExtraParticleChance: 0.75,
    // Hệ số thời gian sống của hạt đuôi khi bay lên để tạo dải sáng kéo dài
    trailLifeMultiplier: 0.65,
    // Độ đậm quang học của hạt đuôi
    trailOpacity: 1.0
  },

  // Cấu hình 3 giai đoạn vệt comet của shell: vừa bắn lên (nhạt) -> ở giữa (sáng nhất) -> gần burst (tắt hẳn hoặc giảm sáng)
  SHELL_COMET_PHASES: {
    // Ngưỡng kết thúc giai đoạn 1 (tỉ lệ độ cao từ 0 đến launchEndRatio là giai đoạn nhạt)
    launchEndRatio: 0.35,
    // Độ sáng ban đầu khi vừa rời bệ phóng
    launchStartIntensity: 0.25,
    // Ngưỡng bắt đầu giai đoạn 3 (gần burst của shell)
    fadeStartMin: 0.72,
    fadeStartMax: 0.82,
    // Tỉ lệ xác suất ưu tiên tắt hẳn về 0 (0.75 = 75% tắt hoàn toàn trước khi burst, 25% giảm độ sáng)
    turnOffChance: 0.75,
    // Mức độ sáng khi giảm cho các trường hợp không tắt hẳn
    dimTargetMin: 0.15,
    dimTargetMax: 0.25,
    // Bật hiện tượng cháy đứt quãng ngẫu nhiên (sputter / micro-gaps)
    sputterEnabled: true,
    // Tỉ lệ quả shell xuất hiện hiện tượng đứt quãng
    sputterShellChance: 0.4,
    // Khoảng cách thời gian giữa các đợt đứt quãng (giây)
    sputterIntervalMin: 0.22,
    sputterIntervalMax: 0.48,
    // Thời lượng mỗi nhịp đứt quãng (giây, tương đương 2-4 frame tạo khoảng hở 1.5 - 3 mét)
    sputterDurationMin: 0.035,
    sputterDurationMax: 0.075,
    // Biên độ cú giật lệch hướng sau mỗi nhịp đứt quãng (tạo vết gãy lệch đường chân thực)
    sputterKickAmp: 0.85,
    // Bập bùng nhấp nháy trước khi tắt hẳn ở giai đoạn cuối
    endFlicker: true,
    // Kích thước và độ sáng chớp strobe khi shell bay lên
    strobeFlashScaleMin: 0.95,
    strobeFlashScaleMax: 1.22,
    strobeDimScale: 0.38,
    strobeFlashOpacity: 0.85,
    strobeDimOpacity: 0.20
  },

  // Cấu hình tập trung cho hệ thống khói (Smoke Simulation)
  SMOKE: {
    // Sức chứa hạt khói tối đa trên GPU khi dùng GPU ring-buffer
    maxGpuParticles: 35000,
    gpuSimulation: true,
    // Sức chứa hạt khói tối đa theo các mức chất lượng đồ họa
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
        launch: 5000,
        aerial: 10000
      },
      unlimited: {
        launch: 10000,
        aerial: 15000
      }
    },
    // Thời gian sống cơ bản của khói vệt phóng rocket (giây: 4.0 - 5.0s)
    trailLifeMin: 6.0,
    trailLifeMax: 15.0,
    // Thời gian sống của đám khói nổ quả cầu pháo hoa (giây: 10.0 - 12.0s)
    burstLifeMin: 25.0,
    burstLifeMax: 45.0,
    // Hệ số cản không khí khí động học (exponential drag)
    trailDrag: 1.6,
    burstDragMin: 2.8,
    burstDragMax: 3.6,
    // Lực đẩy nổi (buoyancy)
    trailBuoyancy: 0.35,
    launchBuoyancy: 2.2,
    launchDrag: 0.72,
    launchLifeMin: 2.2,
    launchLifeMax: 4.8,
    burstBuoyancyMin: 0.55,
    burstBuoyancyMax: 0.9,
    // Kích thước cơ bản và hệ số phồng to (growth)
    trailBaseScale: 14.0,
    launchBaseScale: 7.5,
    launchScaleVariance: 9.5,
    launchNucleusBoost: 1.8,
    launchGrowth: 2.8,
    launchOpacityMin: 0.22,
    launchOpacityMax: 0.34,
    launchWindLoftFactor: 0.25,
    launchTurbulenceAmplitude: 0.45,
    trailGrowth: 3.5,
    burstBaseScale: 12.5,
    burstGrowth: 2.4,
    // Độ mờ quang học cơ bản (base opacity)
    trailOpacity: 0.24,
    burstOpacity: 0.16,
    // Cấu hình các cụm gói khói nhỏ bị đầu hạt pháo kéo bung ra ngoài khi bật burst-smoke
    burstStarSmoke: {
      lifeRatioLimit: 0.14,
      wakeVelocityRatio: 0.12,
      scaleMin: 6.2,
      scaleMax: 10.2,
      growth: 2.2,
      drag: 2.2,
      opacity: 0.15,
      moduloHigh: 2,
      moduloDefault: 3
    },
    // Vô hiệu hóa khói vi mô li ti rải rác dọc đường bay của hạt pháo
    disableFlightSmoke: true,
    // Cấu hình vệt khói phóng rocket dạng tia phân đoạn liên tục (flight smoke streak trail)
    flightSmokeLifeMin: 3.5,
    flightSmokeLifeMax: 6.5,
    flightSmokeStepDist: 2.5,
    flightSmokeScale: 8.2,
    flightSmokeGrowth: 3.8,
    flightSmokeDrag: 1.8,
    flightSmokeBuoyancy: 0.38,
    flightSmokeOpacity: 0.21,
    // Cấu hình sương mù nền chuyển sinh liên tục (Ambient Haze Consolidation: 30% sinh, 70% sương nền)
    hazeConsolidation: true,
    hazeChance: 0.40,
    handoverRatio: 0.30,
    hazeLifeRatio: 0.70,
    hazeLifeMin: 10.0,
    hazeLifeMax: 18.0,
    hazeDrag: 0.65,
    hazeBuoyancy: 0.16,
    hazeGrowth: 1.45,
    // Cấu hình hòa trộn sáp nhập hạt khói (Progressive Particle Coalescence)
    coalescenceEnabled: true,
    coalescenceNucleusRatio: 0.25,
    coalescenceExpansionBoost: 3.5,
    // Cấu hình cộng dồn không gian O(1) trên GPU (Spawn-Time + Periodic Mid-Air Spatial Hash Coalescence)
    spatialCoalescence: {
      enabled: true,
      launchCellSize: 10.0,
      aerialCellSize: 18.0,
      trailCellSize: 8.5,
      mergeWindowSec: 7.5,
      mergeWindowRatio: 0.78,
      maxMerges: 36,
      volumeWeight: 1.35,
      opacityWeight: 0.48,
      maxMergedScale: 72.0,
      maxMergedOpacity: 0.36,
      lifeExtendFactor: 0.28,
      maxLifeMultiplier: 2.2,
      satelliteLifeRatio: 0.24,
      satelliteMaxLife: 6.5,
      midAirEnabled: true,
      midAirIntervalSec: 0.50,
      midAirMinAgeSec: 1.4,
      midAirCellScale: 1.35,
      midAirDissolveSec: 1.15
    },
    // Tầng 3: Hạt khói siêu to quản lý trên CPU (Instanced Billboard Quads, chiếu sáng per-pixel, hấp thụ có bão hòa & đồng bộ gió)
    macroCanopy: {
      enabled: true,
      maxClouds: 30,
      maxBurstTrailClouds: 45,
      maxLaunchClouds: 18,
      // Cau hinh rieng cho Hat khoi sieu to phat sinh tu khoi launch sat be phong (nho gon hon, nang nhe de tranh lun dat)
      launch: {
        enabled: true,
        promoteMinMerges: 4,
        promoteMinScale: 24.0,
        mergeRadius: 36.0,
        baseScaleMin: 22.0,
        baseScaleMax: 32.0,
        maxScale: 95.0,
        baseOpacity: 0.13,
        maxOpacity: 0.26,
        lifeMin: 12.0,
        lifeMax: 18.0,
        maxLife: 24.0,
        fadeInSec: 1.5,
        buoyancy: 0.55,
        groundFloorY: -46.0,
        groundClearanceScaleFactor: 0.34,
        absorbRadiusFactor: 0.55,
        minAbsorbRadius: 22.0
      },
      promoteMinMerges: 5,
      promoteMinScale: 44.0,
      mergeRadius: 75.0,
      baseScaleMin: 48.0,
      baseScaleMax: 62.0,
      maxScale: 225.0,
      baseOpacity: 0.11,
      maxOpacity: 0.24,
      lifeMin: 18.0,
      lifeMax: 26.0,
      maxLife: 32.0,
      fadeInSec: 2.0,
      windFactorMin: 0.32,
      windFactorMax: 0.50,
      buoyancy: 0.10,
      absorbRadiusFactor: 0.52,
      minAbsorbRadius: 42.0,
      maxAbsorbs: 30,
      maxAbsorbLifeRatio: 0.65,
      absorbLifeBonusSec: 0.85,
      absorbOpacityStep: 0.14,
      absorbScaleWeight: 1.0,
      absorbLinearGrowthFactor: 0.035,
      interceptGrowthScale: 0.45,
      stateLerpRate: 1.1,
      scaleLerpRate: 0.30,
      maxScaleGrowthPerSec: 7.5,
      naturalGrowthFactor: 0.45,
      naturalGrowthExponent: 1.15,
      windDisperseFactor: 0.12,
      // Cam bien kich hoat theo tai cho che do Tu dong (auto): chi bat Hat khoi sieu to khi khoi sinh day dac
      pressureGate: {
        defaultMode: 'always',
        rateTimeConstantSec: 1.35,
        enterSpawnRatePerSec: 120,
        exitSpawnRatePerSec: 50,
        enterOccupancy: 0.38,
        exitOccupancy: 0.20,
        exitHoldSec: 2.0,
        interceptRadiusFactor: 0.55,
        interceptMinRadius: 38.0
      },
      // Hinh dang huu co bat doi xung & keo ngang theo gio (pha dang dia tron)
      shape: {
        aspectXMin: 1.28,
        aspectXMax: 1.72,
        aspectYMin: 0.76,
        aspectYMax: 1.04,
        maxTiltRad: 0.36,
        windShearStrength: 0.24,
        lobeSpread: 0.17,
        detailWarpStrength: 0.14,
        edgeCarveMin: 0.14,
        edgeCarveMax: 0.72
      },
      // Hieu ung xe/re khoi khi co vu no burst gan hoac qua phao launch bay xuyen qua
      disturbance: {
        enabled: true,
        maxCount: 8,
        burstRadiusMultiplier: 1.35,
        burstDurationSec: 3.2,
        burstStrength: 0.92,
        burstCpuPushScale: 16.0,
        launchRadius: 24.0,
        launchDurationSec: 2.4,
        launchStrength: 0.72,
        launchMinStepDist: 10.0,
        uvPushStrength: 0.24
      },
      // Anh sang cuc bo tu cac hat phao dang chay (dau phao launch + cum sao burst/comet) chieu len Hat khoi sieu to
      particleLighting: {
        enabled: true,
        maxLights: 8,
        launchLightRadius: 72.0,
        launchLightIntensity: 1.55,
        burstClusterRadius: 95.0,
        burstClusterIntensity: 1.35,
        dyeStrength: 1.95
      }
    },
    // Cơ chế bảo toàn >= 80% khói hiện có + 100% Macro Cloud và thác xử lý khói sinh sau (Overflow Cascade)
    overflowCascade: {
      enabled: true,
      retentionFloor: 0.80,
      stage1MergeRadiusScale: 1.5,
      stage1ScaleBoost: 1.32,
      stage1ReclaimProgress: 0.90,
      macroAbsorptionRadiusScale: 1.5
    },
    // Số lượng nguồn sáng động chiếu rọi lên khói tối đa và theo phân cấp đồ họa
    maxLights: 4,
    qualityMaxLights: {
      low: 1,
      medium: 2,
      high: 4,
      unlimited: 4
    },
    // Cau hinh hat sang khoi thong nhat (uu tien nguon gan nhat, chuyen mau muot khong nhap nhay, nen trang khoi pha nhe mau hat)
    lighting: {
      tintStrength: 0.28,
      proximityExponent: 2.8,
      lightPosLerpRate: 8.0,
      lightColorLerpRate: 4.5,
      lightIntensityAttackRate: 10.0,
      lightIntensityDecayRate: 3.0,
      strobeSmokeDamping: 0.12,
      slotMatchRadius: 90.0
    },
    // Hệ số sóng xung kích vụ nổ đẩy dạt khói hiện hữu
    blastImpulseScale: 22.0,
    blastImpulseRadiusMultiplier: 1.5,
    // Tỷ lệ sinh khói nhẹ tự nhiên sau mỗi vụ nổ pháo hoa thông thường (100% các vụ nổ)
    ambientBurstSmokeChance: 1.0,
    // Số lượng khối mây khói lớn sinh ra khi nổ tự nhiên theo phân cấp đồ họa
    ambientBurstPuffCount: {
      low: 1,
      medium: 2,
      high: 2,
      unlimited: 3
    },
    // Hệ số kích thước và độ mờ cho khối khói lớn tự nhiên
    ambientBurstScaleMultiplier: 0.95,
    ambientBurstOpacityMultiplier: 0.75,
    // Thuật toán chống mất khói đột ngột (Zero-Popping) và co giãn mật độ khói mới (Adaptive Spawn LOD)
    zeroPopping: {
      enabled: true,
      reclaimProgress: 0.88,
      lodStartPressure: 0.45,
      streakDropPressure: 0.55,
      tuftDropPressure: 0.68,
      lobeDropPressure: 0.82,
      volumeCompensationMax: 0.25,
      alphaSoftenMax: 0.12
    }
  },

  // Cấu hình pháo nổ phụ thứ cấp (Second Burst)
  SECOND_BURST: {
    minParticlesPerChild: 10,
    maxParticlesPerChild: 48,
    defaultScale: 0.35,
    minScale: 0.15,
    maxScale: 0.8,
    defaultLife: 0.9,
    lifeJitter: 0.2,
    baseSpeed: 38,
    maxConcurrentChildParticles: 35000,
    audioThrottleMs: 45,
    maxAudioTriggersPerWindow: 3
  },

  // Cấu hình pháo tách chữ thập (Crossette)
  CROSSETTE: {
    minSplitParticles: 6,
    maxSplitParticles: 8,
    branchSpeedMin: 8.5,
    branchSpeedMax: 11.0,
    trailSpawnChance: 0.40,
    trailLife: 0.30,
    trailIntensity: 0.60
  },

  // Cấu hình pháo thác nước (Horsetail Waterfall)
  HORSETAIL: {
    trailLife: 0.92,
    trailIntensity: 0.90,
    horizontalDragFactor: 0.995,
    gravityScale: 0.38
  },

  // Cấu hình làn sóng kích hoạt tuần tự (Cascade Wave)
  CASCADE_WAVE: {
    defaultDuration: 0.80,
    minDuration: 0.10,
    maxDuration: 6.00,
    defaultMode: 'parallel-rings',
    defaultRings: 8,
    minRings: 3,
    maxRings: 24,
    defaultAngle: 45,
    minAngle: 0,
    maxAngle: 360,
    lifeJitter: 0.0,
    dissolveStart: 0.92,
    attenuationStart: 0.75
  },

  // Cấu hình bùng sáng cuối vòng đời (Terminal Flare / Burnout Flash)
  TERMINAL_FLARE: {
    defaultTriggerRatio: 0.85,
    minTriggerRatio: 0.60,
    maxTriggerRatio: 0.98,
    defaultDuration: 0.15,
    minDuration: 0.05,
    maxDuration: 0.40,
    defaultIntensity: 1.6,
    minIntensity: 1.0,
    maxIntensity: 6.0,
    defaultSizeMultiplier: 1.15,
    minSizeMultiplier: 1.0,
    maxSizeMultiplier: 2.5,
    defaultColor: 'random',
    palette: [
      '#ffffff',
      '#ffd700',
      '#00f5ff',
      '#ff007f',
      '#39ff14',
      '#ff5f00',
      '#bf55ec',
      '#0099ff'
    ]
  },

  // Cấu hình chùm sao không đuôi tỏa hình nón 3D (Comet Cluster No-Trail)
  COMET_CLUSTER_NOTRAIL: {
    clusterCountMin: 26,
    clusterCountMax: 32,
    coneHalfAngleDeg: 15,
    axialHeightMinRatio: 0.76,
    axialHeightMaxRatio: 1.06,
    headScale: 0.55,
    hdrMultiplier: 2.3
  },

  // Cấu hình sao chổi vệt phóng liên tục giống launch của pháo hoa (Comet Launch Trail)
  COMET_LAUNCH_TRAIL: {
    defaultColor: 0xffd78a,
    headScale: 0.34,
    headBrightness: 3.2,
    innerBrightness: 4.5,
    apexDriftStart: 0.62,
    apexDriftAmpMin: 1.6,
    apexDriftAmpMax: 3.0,
    maxStepSpacing: 0.55,
    sparkChance: 0.22
  },

  // Cấu hình vệt phóng lắc giun mỏng ngắn có nhịp xoắn ốc (Wiggle Worm Trail)
  WIGGLE_TRAIL: {
    wiggleAmpMin: 1.4,
    wiggleAmpMax: 2.8,
    wiggleFreqMin: 11.0,
    wiggleFreqMax: 16.5,
    twistChance: 0.48,
    twistRadiusMin: 1.8,
    twistRadiusMax: 3.4,
    twistSpinFreqMin: 18.0,
    twistSpinFreqMax: 26.0,
    twistCycleFreqMin: 2.2,
    twistCycleFreqMax: 3.6,
    trailLifeScale: 0.62,
    trailCustomLife: 0.85,
    trailOpacity: 0.85,
    maxStepSpacing: 0.50
  },

  // Cấu hình sao chổi đơn lẻ (Single Comet Beam) với đầu hạt gọn sắc, giữ rõ màu lõi
  COMET_SINGLE: {
    headScale: 0.22,
    headBrightness: 6.5,
    innerBrightness: 8.0,
    innerSizeRatio: 0.52,
    coreScaleX: 0.85,
    coreScaleY: 1.7
  },

  // Cấu hình tương tác gió khí động học tập trung cho từng tầng hạt
  WIND: {
    trailWindScale: 1.0,
    cometLaunchWindDrag: 0.08,
    cometDecayWindCoupling: 0.45,
    shellWindFactor: 0.0
  },

  // Cấu hình sao chổi tách tia dạng chữ (Comet Cluster Detached Beam + text_word)
  COMET_DETACHED_TEXT: {
    defaultWord: 'HELLO',
    defaultScale: 0.38,
    defaultLetterSpacing: 1.5,
    defaultTiltAngleDeg: 18,
    worldSpreadScale: 10.0,
    maxPoints: 240,
    headScale: 0.26
  },

  // Cấu hình sao chổi bay xoắn ốc cố định ở đầu nhưng đuôi mở rộng (Spiral Comet)
  COMET_SPIRAL: {
    radius: 1.2,
    radiusMin: 0.95,
    radiusMax: 1.55,
    startRatioMin: 0.0,
    startRatioMax: 0.1,
    rampInRatio: 0.30,
    angularSpeed: 95.0,
    angularSpeedMin: 78.0,
    angularSpeedMax: 115.0,
    headScale: 0.22,
    headBrightness: 0.55,
    headOpacity: 0.28,
    innerBrightness: 0.65,
    innerOpacity: 0.22,
    centerCoreEnabled: true,
    centerCoreRadius: 1.92,
    centerCoreScaleX: 0.85,
    centerCoreScaleY: 1.7,
    centerCoreBrightness: 9.0,
    centerCoreOpacity: 1.0,
    centerCoreInnerScale: 0.70,
    centerCoreInnerBrightness: 12.0,
    centerCoreInnerOpacity: 1.0,
    tailExpandSpeed: 12.0,
    tailExpandSpeedMin: 9.5,
    tailExpandSpeedMax: 15.5,
    tailJitterSpeed: 0.35,
    eccentricityMax: 0.20,
    harmonicAmpMax: 0.16,
    axisDriftAmpMax: 0.65,
    tailLife: 1.0,
    tailLifeMin: 0.85,
    tailLifeMax: 1.20,
    tailLifeScale: 0.80,
    tailOpacity: 0.90,
    tailGravityScale: 0.12,
    tailDragScale: 0.28,
    maxStepSpacing: 0.25,
    maxAngleStep: 0.25,
    maxSubSteps: 40,
    sparkChance: 0.08
  },

  // Cấu hình hiệu ứng nhịp thở tắt dần (Breathing Pulse) - tăng sáng nhẹ ở đỉnh, tắt hẳn giữa các nhịp strobe và yếu dần qua từng lần
  BREATHING_PULSE: {
    frequency: 3.0,
    dutyRatio: 0.52,
    inhaleRatio: 0.14,
    minIntensity: 0.0,
    maxIntensity: 1.45,
    hotCoreMax: 0.20,
    colorMaxClamp: 1.85,
    decayRate: 1.55,
    phaseSpread: 0.17,
    scintillationMinScale: 0.0,
    scintillationMaxScale: 1.35
  },

  // Phân phối tan hạt ngẫu nhiên 3 tầng cho vệt đuôi comet (Early Fade + Core Body + Lingering Embers)
  COMET_TRAIL_ORGANIC_FADE: {
    enabled: true,
    minLife: 0.04,
    earlyFadeChance: 0.20,
    earlyFadeMin: 0.25,
    earlyFadeMax: 0.58,
    jitterMin: 0.55,
    jitterMax: 1.45,
    lingerChance: 0.26,
    lingerMin: 1.55,
    lingerMax: 2.85,
    lingerOpacityScale: 0.68,
    opacityVariance: 0.28,
    microDriftSpeed: 1.35,
    spawnSpreadRadius: 0.85,
    thinSpreadScale: 0.25,
    thickSpreadScale: 1.45
  }
};
