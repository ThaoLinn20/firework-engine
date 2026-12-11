import * as THREE from 'three';
import { renderingConfig } from '../config/rendering.js';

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
    toneMapped = true,
    edgeSoftness = renderingConfig.post?.particleEdgeSoftness ?? 0.75,
    usePerParticleAttributes = false
  } = options;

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
        varying float vPointSize;
      ` + shader.vertexShader.replace(
        '#include <common>',
        `
        #include <common>
        `
      ).replace(
        'gl_PointSize = size;',
        `
        gl_PointSize = aSize;
        vPointSize = aSize;
        vOpacity = aOpacity;
        `
      );
    } else {
      shader.vertexShader = `
        varying float vPointSize;
      ` + shader.vertexShader.replace(
        'gl_PointSize = size;',
        `
        gl_PointSize = size;
        vPointSize = gl_PointSize;
        `
      );
    }

    const opacityVaryingDecl = usePerParticleAttributes ? 'varying float vOpacity;\n' : '';
    const opacityFactor = usePerParticleAttributes ? ' * vOpacity' : '';

    shader.fragmentShader = `
      uniform float uEdgeSoftness;
      varying float vPointSize;
      ${opacityVaryingDecl}
    ` + shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
      #include <color_fragment>

      vec2 coord = gl_PointCoord - vec2(0.5);
      float dist = length(coord) * 2.0;
      if (dist > uEdgeSoftness) discard;
      float softness = max(0.05, uEdgeSoftness);

      // Whiteness-Adaptive Optical Falloff:
      // Preserves 100% of warm colored halo for chromatic stars,
      // while cleanly suppressing the chalky grey circular fringe on pure white stars.
      float lum = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
      float maxC = max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b);
      float minC = min(min(diffuseColor.r, diffuseColor.g), diffuseColor.b);
      float sat = maxC > 0.001 ? (maxC - minC) / maxC : 0.0;
      float whiteness = smoothstep(0.70, 0.98, lum) * (1.0 - smoothstep(0.05, 0.35, sat));
      float edgeDamp = mix(1.0, 0.70, whiteness);

      // Size-Aware Two-Component Optical PSF (Tight Gaussian Core + Steep Power-Law Halo):
      // Small particles (< 6px) keep a soft anti-aliased profile; large particles tighten
      // their incandescent core and steepen outer falloff to eliminate blurry bokeh discs.
      float sizeFactor = smoothstep(6.0, 32.0, vPointSize);
      float coreSigma = mix(0.20, 0.085, sizeFactor);
      float core = exp(-(dist * dist) / (2.0 * coreSigma * coreSigma));

      float radial = clamp(1.0 - dist / softness, 0.0, 1.0);
      float haloPower = mix(2.2, 4.0, sizeFactor);
      float haloWeight = mix(0.32, 0.16, sizeFactor) * edgeDamp;
      float halo = pow(radial, haloPower) * haloWeight;

      float alpha = clamp(core + halo, 0.0, 1.0);
      vec3 finalRgb = mix(diffuseColor.rgb, vec3(1.0), smoothstep(0.45, 0.90, core));

      diffuseColor = vec4(finalRgb, alpha * diffuseColor.a${opacityFactor});
      `
    );
  };

  return {
    material,
    uniforms
  };
}
