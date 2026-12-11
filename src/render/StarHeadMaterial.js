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

      // Size-Aware Two-Component Optical PSF calibrated to real-world star radial profiles:
      // - Blazing white-hot pinpoint core (decays ~1.6x faster than colored body, with HDR punch)
      // - Saturated chromatic Gaussian body + steep power-law halo (zero blurry bokeh rim)
      float sizeFactor = smoothstep(6.0, 32.0, vPointSize);
      float coreSigma = mix(0.22, 0.115, sizeFactor);
      float core = exp(-(dist * dist) / (2.0 * coreSigma * coreSigma));

      float whiteSigma = coreSigma * 0.62;
      float hotPinpoint = exp(-(dist * dist) / (2.0 * whiteSigma * whiteSigma));
      float whiteMix = clamp(hotPinpoint * 0.92, 0.0, 0.92);

      float radial = clamp(1.0 - dist / softness, 0.0, 1.0);
      float haloPower = mix(1.9, 3.0, sizeFactor);
      float haloWeight = mix(0.45, 0.30, sizeFactor);
      float halo = pow(radial, haloPower) * haloWeight;

      float alpha = clamp(core + halo, 0.0, 1.0);
      vec3 finalRgb = mix(diffuseColor.rgb, vec3(1.0), whiteMix) * (1.0 + 0.55 * hotPinpoint);

      diffuseColor = vec4(finalRgb, alpha * diffuseColor.a${opacityFactor});
      `
    );
  };

  return {
    material,
    uniforms
  };
}
