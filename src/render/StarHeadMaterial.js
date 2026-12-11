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

      // Size-Aware Solid-Bead + Pure-Color HDR Optical Profile (toneMapped: false pipeline):
      // Mirrors CometEntity's crisp 2-layer look on GPU-batched THREE.Points:
      // 1. Flat-top crisp solid colored bead (eliminates soft/milky Gaussian blur at the center)
      // 2. Pure saturated HDR color (~1.85x) so UnrealBloom radiates vivid color instead of white fog
      // 3. Tight incandescent pinpoint only at dead center (< 65% of bead radius)
      float sizeFactor = smoothstep(6.0, 32.0, vPointSize);
      float coreRadius = mix(0.28, 0.14, sizeFactor);

      float bead = 1.0 - smoothstep(coreRadius * 0.42, coreRadius, dist);
      float pinpoint = 1.0 - smoothstep(0.0, coreRadius * 0.65, dist);

      float radial = clamp(1.0 - dist / softness, 0.0, 1.0);
      float haloPower = mix(2.6, 4.2, sizeFactor);
      float haloWeight = mix(0.24, 0.14, sizeFactor);
      float halo = pow(radial, haloPower) * haloWeight;

      float alpha = clamp(bead + halo, 0.0, 1.0);
      float vPeak = max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b);
      float sdrHeadroom = 1.0 - smoothstep(1.1, 2.5, vPeak);
      float colorHdr = 1.0 + 0.85 * sdrHeadroom;
      float whiteHdr = max(1.0, vPeak) * (1.0 + 1.40 * sdrHeadroom);

      vec3 vividColor = diffuseColor.rgb * colorHdr;
      vec3 finalRgb = mix(vividColor, vec3(whiteHdr), pinpoint * 0.72);

      diffuseColor = vec4(finalRgb, alpha * diffuseColor.a${opacityFactor});
      `
    );
  };

  return {
    material,
    uniforms
  };
}
