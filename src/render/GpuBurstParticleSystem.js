import * as THREE from 'three';
import { FIREWORK_CONFIG } from '../config/fireworks.js';
import { renderingConfig } from '../config/rendering.js';
import { LAYER_REFLECTION } from '../config/layers.js';

const DEFAULT_GPU_BURST_CAPACITY = 120000;
const DEFAULT_GRAVITY = Math.abs(FIREWORK_CONFIG.PHYSICS?.gravity ?? 15.0);

/**
 * GPU-driven ring-buffer VBO burst particle system.
 * Evaluates exact closed-form damped ballistic kinematics (drag + gravity + phaseDelay),
 * thermal fade, and strobe modulation entirely in the vertex shader with zero per-frame CPU loops.
 * Preserves identical pyrotechnic star-head optical falloff as StarHeadMaterial.js.
 */
export class GpuBurstParticleSystem {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.capacity = Math.max(
      1000,
      Number(options.capacity) || DEFAULT_GPU_BURST_CAPACITY
    );
    this.currentTime = 0.0;
    this.cursor = 0;
    this.dirtyMin = -1;
    this.dirtyMax = -1;
    this.dirtyWrapped = false;
    this.totalSpawned = 0;

    this.positions = new Float32Array(this.capacity * 3);
    this.velocities = new Float32Array(this.capacity * 3);
    this.colors = new Float32Array(this.capacity * 3);
    // [birthTime, maxLife, dragCoefficient, gravityScale]
    this.lifeParams = new Float32Array(this.capacity * 4);
    // [baseSize, baseOpacity, fadeExponent, phaseDelay]
    this.visualParams = new Float32Array(this.capacity * 4);
    // [strobeMode (0=none, 1=standard, 2=white, 3=sync, 4=glitter), phaseOffset, strobeFreqMs, reserved]
    this.effectParams = new Float32Array(this.capacity * 4);

    // Initialize all slots as dead (maxLife = 0)
    for (let i = 0; i < this.capacity; i++) {
      this.lifeParams[i * 4] = -9999.0;
      this.lifeParams[i * 4 + 1] = 0.0;
    }

    this.geometry = new THREE.BufferGeometry();
    this.positionAttr = new THREE.BufferAttribute(this.positions, 3);
    this.velocityAttr = new THREE.BufferAttribute(this.velocities, 3);
    this.colorAttr = new THREE.BufferAttribute(this.colors, 3);
    this.lifeAttr = new THREE.BufferAttribute(this.lifeParams, 4);
    this.visualAttr = new THREE.BufferAttribute(this.visualParams, 4);
    this.effectAttr = new THREE.BufferAttribute(this.effectParams, 4);

    this.positionAttr.setUsage(THREE.DynamicDrawUsage);
    this.velocityAttr.setUsage(THREE.DynamicDrawUsage);
    this.colorAttr.setUsage(THREE.DynamicDrawUsage);
    this.lifeAttr.setUsage(THREE.DynamicDrawUsage);
    this.visualAttr.setUsage(THREE.DynamicDrawUsage);
    this.effectAttr.setUsage(THREE.DynamicDrawUsage);

    this.geometry.setAttribute('position', this.positionAttr);
    this.geometry.setAttribute('aVelocity', this.velocityAttr);
    this.geometry.setAttribute('color', this.colorAttr);
    this.geometry.setAttribute('aLifeParams', this.lifeAttr);
    this.geometry.setAttribute('aVisualParams', this.visualAttr);
    this.geometry.setAttribute('aEffectParams', this.effectAttr);
    this.geometry.setDrawRange(0, 0);

    this.uniforms = {
      uTime: { value: 0.0 },
      uGravity: { value: Number(options.gravity) || DEFAULT_GRAVITY },
      uEdgeSoftness: {
        value: options.edgeSoftness ?? renderingConfig.post?.particleEdgeSoftness ?? 0.75
      }
    };

    this.material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexColors: true,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute vec3 aVelocity;
        attribute vec4 aLifeParams;
        attribute vec4 aVisualParams;
        attribute vec4 aEffectParams;

        uniform float uTime;
        uniform float uGravity;

        varying vec3 vColor;
        varying float vOpacity;
        varying float vDead;

        void main() {
          float birthTime = aLifeParams.x;
          float maxLife = aLifeParams.y;
          float dragK = max(0.0, aLifeParams.z);
          float gravScale = aLifeParams.w;

          float baseSize = aVisualParams.x;
          float baseOpacity = aVisualParams.y;
          float fadeExp = max(0.1, aVisualParams.z);
          float phaseDelay = max(0.0, aVisualParams.w);

          float rawAge = uTime - birthTime;
          if (maxLife <= 0.0001 || rawAge < phaseDelay || rawAge >= maxLife) {
            vDead = 1.0;
            vOpacity = 0.0;
            vColor = vec3(0.0);
            gl_PointSize = 0.0;
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            return;
          }

          vDead = 0.0;
          float t = rawAge - phaseDelay;
          float effLife = max(0.001, maxLife - phaseDelay);
          float lifeRatio = clamp(t / effLife, 0.0, 1.0);

          // Exact closed-form damped ballistic kinematics:
          // dv/dt = -k * v - g  =>  x(t) = x0 + v0 * (1 - e^-kt)/k + (-g/k) * (t - (1 - e^-kt)/k)
          float g = uGravity * gravScale;
          float dragIntegral = (dragK > 0.001)
            ? ((1.0 - exp(-dragK * t)) / dragK)
            : t;

          vec3 worldPos = position + aVelocity * dragIntegral;
          if (dragK > 0.001) {
            float vTerm = -g / dragK;
            worldPos.y += vTerm * (t - dragIntegral);
          } else {
            worldPos.y -= 0.5 * g * t * t;
          }

          // Smooth optical fade & size lifecycle matching CPU burst particles
          float fade = pow(max(0.0, 1.0 - lifeRatio), fadeExp);
          float rampIn = smoothstep(0.0, 0.08, lifeRatio);
          float tailShrink = mix(1.0, 0.42, smoothstep(0.62, 1.0, lifeRatio));
          float finalSize = baseSize * mix(0.65, 1.0, rampIn) * tailShrink;

          vec3 starColor = color;
          float finalOpacity = baseOpacity * fade;

          // Optional GPU strobe modulation (standard / white / sync / glitter)
          float strobeMode = aEffectParams.x;
          if (strobeMode > 0.5) {
            float phaseOffset = aEffectParams.y;
            float strobeFreq = max(40.0, aEffectParams.z);
            float timeMs = (strobeMode > 2.5 && strobeMode < 3.5)
              ? (rawAge * 1000.0)
              : ((rawAge + phaseOffset) * 1000.0);

            if (strobeMode > 3.5) {
              // Glitter strobe
              float isOn = step(mod(floor(timeMs / strobeFreq), 4.0), 0.5);
              float blink = isOn * 1.5;
              starColor = vec3(blink);
              finalOpacity *= isOn;
            } else if (strobeMode > 1.5 && strobeMode < 2.5) {
              // White strobe
              float isOn = step(mod(floor(timeMs / strobeFreq), 3.0), 0.5);
              float blink = mix(0.05, 1.0, isOn);
              starColor = vec3(blink);
              finalOpacity *= blink;
            } else {
              // Standard or Sync strobe
              float isOn = step(mod(floor(timeMs / strobeFreq), 3.0), 0.5);
              starColor *= isOn;
              finalOpacity *= isOn;
            }
          }

          vColor = starColor;
          vOpacity = finalOpacity;

          vec4 mvPosition = modelViewMatrix * vec4(worldPos, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = (finalOpacity > 0.005) ? finalSize : 0.0;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uEdgeSoftness;

        varying vec3 vColor;
        varying float vOpacity;
        varying float vDead;

        void main() {
          if (vDead > 0.5 || vOpacity <= 0.004) discard;

          vec2 coord = gl_PointCoord - vec2(0.5);
          float dist = length(coord) * 2.0;
          if (dist > uEdgeSoftness) discard;

          // Identical Whiteness-Adaptive Optical Falloff as StarHeadMaterial.js
          float lum = dot(vColor, vec3(0.2126, 0.7152, 0.0722));
          float maxC = max(max(vColor.r, vColor.g), vColor.b);
          float minC = min(min(vColor.r, vColor.g), vColor.b);
          float sat = maxC > 0.001 ? (maxC - minC) / maxC : 0.0;
          float whiteness = smoothstep(0.70, 0.98, lum) * (1.0 - smoothstep(0.05, 0.35, sat));
          float edgeDamp = mix(1.0, 0.70, whiteness);

          vec4 stop0 = vec4(1.0, 1.0, 1.0, 1.0);
          vec4 stop1 = vec4(vColor, 0.34 * edgeDamp);
          vec4 stop2 = vec4(vColor, 0.16 * edgeDamp);
          vec4 stop3 = vec4(vColor, 0.0);

          float outerStart = min(0.32, uEdgeSoftness * 0.45);
          vec4 gradientColor;
          if (dist < 0.024) {
            gradientColor = stop0;
          } else if (dist < min(0.125, outerStart)) {
            float t = (dist - 0.024) / max(0.001, min(0.125, outerStart) - 0.024);
            gradientColor = mix(stop0, stop1, t);
          } else if (dist < outerStart) {
            float t = (dist - min(0.125, outerStart)) / max(0.001, outerStart - min(0.125, outerStart));
            gradientColor = mix(stop1, stop2, t);
          } else {
            float t = (dist - outerStart) / max(0.001, uEdgeSoftness - outerStart);
            gradientColor = mix(stop2, stop3, t);
          }

          gl_FragColor = vec4(gradientColor.rgb, gradientColor.a * vOpacity);
        }
      `
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.points.layers.enable(LAYER_REFLECTION);
    if (this.scene && typeof this.scene.add === 'function') {
      this.scene.add(this.points);
    }
  }

  markDirty(index) {
    if (this.dirtyMin === -1) {
      this.dirtyMin = index;
      this.dirtyMax = index;
    } else {
      if (index < this.dirtyMin) this.dirtyMin = index;
      if (index > this.dirtyMax) this.dirtyMax = index;
    }
  }

  spawnParticle(params) {
    const idx = this.cursor;
    const p3 = idx * 3;
    const p4 = idx * 4;

    this.positions[p3] = params.x;
    this.positions[p3 + 1] = params.y;
    this.positions[p3 + 2] = params.z;

    this.velocities[p3] = params.vx;
    this.velocities[p3 + 1] = params.vy;
    this.velocities[p3 + 2] = params.vz;

    this.colors[p3] = params.r;
    this.colors[p3 + 1] = params.g;
    this.colors[p3 + 2] = params.b;

    this.lifeParams[p4] = this.currentTime;
    this.lifeParams[p4 + 1] = params.maxLife;
    this.lifeParams[p4 + 2] = params.dragCoefficient ?? 1.45;
    this.lifeParams[p4 + 3] = params.gravityScale ?? 0.30;

    this.visualParams[p4] = params.size ?? 14.0;
    this.visualParams[p4 + 1] = params.opacity ?? 1.0;
    this.visualParams[p4 + 2] = params.fadeExponent ?? 1.2;
    this.visualParams[p4 + 3] = params.phaseDelay ?? 0.0;

    this.effectParams[p4] = params.strobeMode ?? 0.0;
    this.effectParams[p4 + 1] = params.phaseOffset ?? 0.0;
    this.effectParams[p4 + 2] = params.strobeFreqMs ?? 150.0;
    this.effectParams[p4 + 3] = 0.0;

    this.markDirty(idx);
    this.cursor = (idx + 1) % this.capacity;
    if (this.cursor === 0) {
      this.dirtyWrapped = true;
    }
    this.totalSpawned += 1;
    return idx;
  }

  update(deltaTime) {
    this.currentTime += deltaTime;
    this.uniforms.uTime.value = this.currentTime;

    if (this.dirtyMin !== -1) {
      const start = this.dirtyWrapped ? 0 : this.dirtyMin;
      const count = this.dirtyWrapped
        ? this.capacity
        : (this.dirtyMax - this.dirtyMin + 1);

      const uploadAttr = (attr, itemSize) => {
        if (typeof attr.clearUpdateRanges === 'function' && typeof attr.addUpdateRange === 'function') {
          attr.clearUpdateRanges();
          attr.addUpdateRange(start * itemSize, count * itemSize);
        }
        attr.needsUpdate = true;
      };

      uploadAttr(this.positionAttr, 3);
      uploadAttr(this.velocityAttr, 3);
      uploadAttr(this.colorAttr, 3);
      uploadAttr(this.lifeAttr, 4);
      uploadAttr(this.visualAttr, 4);
      uploadAttr(this.effectAttr, 4);

      const drawCount = Math.min(this.totalSpawned, this.capacity);
      this.geometry.setDrawRange(0, drawCount);

      this.dirtyMin = -1;
      this.dirtyMax = -1;
      this.dirtyWrapped = false;
    }
  }

  setEdgeSoftness(softness) {
    if (this.uniforms?.uEdgeSoftness) {
      this.uniforms.uEdgeSoftness.value = Number(softness);
    }
  }

  setVisible(visible) {
    if (this.points) {
      this.points.visible = Boolean(visible);
    }
  }

  clear() {
    for (let i = 0; i < this.capacity; i++) {
      this.lifeParams[i * 4] = -9999.0;
      this.lifeParams[i * 4 + 1] = 0.0;
    }
    this.cursor = 0;
    this.totalSpawned = 0;
    this.dirtyMin = -1;
    this.dirtyMax = -1;
    this.dirtyWrapped = false;
    this.lifeAttr.needsUpdate = true;
    this.geometry.setDrawRange(0, 0);
  }

  dispose() {
    if (this.scene && this.points && typeof this.scene.remove === 'function') {
      this.scene.remove(this.points);
    }
    this.geometry.dispose();
    this.material.dispose();
  }
}
