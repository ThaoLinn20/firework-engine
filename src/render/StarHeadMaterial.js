import * as THREE from 'three';
import { renderingConfig } from '../config/rendering.js';
import { FIREWORK_CONFIG } from '../config/fireworks.js';

/**
 * Creates a unified pyrotechnic star-head PointsMaterial with:
 * - Sharp white pinhole core (dist < 0.024)
 * - Soft optical halo with Whiteness-Adaptive Optical Falloff (suppressing chalky edges on white stars)
 * - Optional per-particle attributes (aSize, aOpacity) for batched point clouds (FireworkSystem)
 *   or standard material size/opacity for single-star entities (CometEntity)
 *
 * @param {Object} [options]
 * @param {number} [options.size=1.0]
 * @param {number} [options.opacity=1.0]
 * @param {boolean} [options.toneMapped=true]
 * @param {number} [options.edgeSoftness=1.0]
 * @param {boolean} [options.usePerParticleAttributes=false]
 * @returns {{ material: THREE.PointsMaterial, uniforms: { uEdgeSoftness: { value: number } } }}
 */
export function createStarHeadMaterial(options = {}) {
  const {
    size = 1.0,
    opacity = 1.0,
    toneMapped = false,
    edgeSoftness = renderingConfig.post?.particleEdgeSoftness ?? 0.75,
    usePerParticleAttributes = false
  } = options;

  const sysCfg = FIREWORK_CONFIG.SYSTEM || {};
  const coreRadiusLit = (sysCfg.starHeadCoreRadius ?? 0.11).toFixed(4);
  const outerRatioLit = (sysCfg.starHeadOuterRatio ?? 0.34).toFixed(4);
  const stop1AlphaLit = (sysCfg.starHeadHaloStop1Alpha ?? 0.36).toFixed(4);
  const stop2AlphaLit = (sysCfg.starHeadHaloStop2Alpha ?? 0.14).toFixed(4);
  const colorBoostLit = (sysCfg.starHeadColorBoost ?? 1.85).toFixed(4);
  const coreColorMixLit = (sysCfg.starHeadCoreColorMix ?? 0.38).toFixed(4);

  const uniforms = {
    uEdgeSoftness: {
      value: edgeSoftness
    }
  };

  const material = new THREE.PointsMaterial({
    size,
    opacity,
    sizeAttenuation: false,
    vertexColors: true,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uEdgeSoftness = uniforms.uEdgeSoftness;

    if (usePerParticleAttributes) {
      shader.vertexShader = `
        attribute float aSize;
        attribute float aOpacity;
        varying float vOpacity;
      ` + shader.vertexShader.replace(
        '#include <common>',
        `
        #include <common>
        `
      ).replace(
        'gl_PointSize = size;',
        `
        gl_PointSize = aSize;
        vOpacity = aOpacity;
        `
      );
    }

    const opacityVaryingDecl = usePerParticleAttributes ? 'varying float vOpacity;\n' : '';
    const opacityFactor = usePerParticleAttributes ? ' * vOpacity' : '';

    shader.fragmentShader = `
      uniform float uEdgeSoftness;
      ${opacityVaryingDecl}
    ` + shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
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
      float rawIntensity = diffuseColor.a${opacityFactor};
      float coreHdr = 1.55 + max(0.0, rawIntensity - 1.0) * 1.45;
      float coreAlpha = min(rawIntensity, 1.65);
      float haloAlpha = min(rawIntensity, 1.35);

      vec4 stop0 = vec4(mix(vec3(coreHdr), diffuseColor.rgb * coreHdr, ${coreColorMixLit}), 1.0);
      vec4 stop1 = vec4(diffuseColor.rgb * ${colorBoostLit}, ${stop1AlphaLit} * edgeDamp);
      vec4 stop2 = vec4(diffuseColor.rgb * ${colorBoostLit}, ${stop2AlphaLit} * edgeDamp);
      vec4 stop3 = vec4(diffuseColor.rgb, 0.0);

      float coreRadius = ${coreRadiusLit};
      float outerStart = min(0.24, uEdgeSoftness * ${outerRatioLit});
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
      `
    );
  };

  return {
    material,
    uniforms
  };
}
