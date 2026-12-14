import * as THREE from 'three';
import { createStarHeadMaterial } from './StarHeadMaterial.js';
import { LAYER_REFLECTION } from '../config/layers.js';

const _warmIncandescentCore = new THREE.Color(0xfff6e0);
const _scratchCoreColor = new THREE.Color();
const BASE_LAUNCH_HEAD_SIZE = 22.0;

export class InstancedShellRenderer {
  constructor(scene, maxShells = 300) {
    this.scene = scene;
    this.maxShells = maxShells;

    // 1. Core InstancedMesh (3D physical core)
    const coreGeometry = new THREE.SphereGeometry(
      0.6,
      8,
      8
    );
    const coreMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false
    });
    this.coreMesh = new THREE.InstancedMesh(
      coreGeometry,
      coreMaterial,
      this.maxShells
    );
    this.coreMesh.frustumCulled = false;
    this.scene.add(this.coreMesh);

    // 2. Single-point optical star head per launching shell (centered on shell, zero satellite dots)
    this.headPositions = new Float32Array(this.maxShells * 3);
    this.headColors = new Float32Array(this.maxShells * 3);
    this.headSizes = new Float32Array(this.maxShells);
    this.headOpacities = new Float32Array(this.maxShells);

    this.headGeometry = new THREE.BufferGeometry();
    this.headGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(
        this.headPositions,
        3
      )
    );
    this.headGeometry.setAttribute(
      'color',
      new THREE.BufferAttribute(
        this.headColors,
        3
      )
    );
    this.headGeometry.setAttribute(
      'aSize',
      new THREE.BufferAttribute(
        this.headSizes,
        1
      )
    );
    this.headGeometry.setAttribute(
      'aOpacity',
      new THREE.BufferAttribute(
        this.headOpacities,
        1
      )
    );

    const headStar = createStarHeadMaterial({
      toneMapped: false,
      edgeSoftness: 0.9,
      usePerParticleAttributes: true
    });
    this.headUniforms = headStar.uniforms;
    this.headMaterial = headStar.material;
    this.headPoints = new THREE.Points(
      this.headGeometry,
      this.headMaterial
    );
    this.headPoints.frustumCulled = false;
    this.headPoints.layers.enable(LAYER_REFLECTION);
    this.scene.add(this.headPoints);

    this.haloPoints = null;

    // Helper object for matrix calculations
    this.dummy = new THREE.Object3D();

    // Hide all initially
    this.dummy.position.set(
      0,
      -1000,
      0
    );
    this.dummy.updateMatrix();
    const initColor = new THREE.Color(
      0,
      0,
      0
    );
    for (let i = 0; i < this.maxShells; i++) {
      this.coreMesh.setMatrixAt(
        i,
        this.dummy.matrix
      );
      this.coreMesh.setColorAt(
        i,
        initColor
      );
    }
    this.coreMesh.instanceMatrix.needsUpdate = true;
    if (this.coreMesh.instanceColor) {
      this.coreMesh.instanceColor.needsUpdate = true;
    }
    this.headGeometry.setDrawRange(
      0,
      0
    );
    this.headPoints.visible = false;
  }

  update(shells) {
    const count = Math.min(
      shells.length,
      this.maxShells
    );
    this.coreMesh.count = count;

    for (let i = 0; i < count; i++) {
      const shell = shells[i];

      // Update core matrix
      this.dummy.position.copy(shell.mesh.position);
      this.dummy.scale.copy(shell.mesh.scale);
      this.dummy.updateMatrix();
      this.coreMesh.setMatrixAt(
        i,
        this.dummy.matrix
      );

      // Hot incandescent HDR core that smoothly dims as shell approaches burst point
      const opacity = shell.coreMesh?.material
        ? shell.coreMesh.material.opacity
        : 1.0;
      _scratchCoreColor
        .copy(shell.color)
        .lerp(_warmIncandescentCore, 0.62);

      this.headPositions[i * 3] = shell.mesh.position.x;
      this.headPositions[i * 3 + 1] = shell.mesh.position.y;
      this.headPositions[i * 3 + 2] = shell.mesh.position.z;

      this.headColors[i * 3] = _scratchCoreColor.r;
      this.headColors[i * 3 + 1] = _scratchCoreColor.g;
      this.headColors[i * 3 + 2] = _scratchCoreColor.b;

      const scaleAvg = Math.max(0.3, shell.mesh.scale.x || 1.0);
      this.headSizes[i] = BASE_LAUNCH_HEAD_SIZE * scaleAvg;
      this.headOpacities[i] = opacity * 1.45;

      _scratchCoreColor.multiplyScalar(opacity * 2.1);
      this.coreMesh.setColorAt(
        i,
        _scratchCoreColor
      );
    }

    // Hide remaining instances
    for (let i = count; i < this.maxShells; i++) {
      this.dummy.position.set(
        0,
        -1000,
        0
      );
      this.dummy.updateMatrix();
      this.coreMesh.setMatrixAt(
        i,
        this.dummy.matrix
      );
    }

    // Mark buffers for update
    this.coreMesh.instanceMatrix.needsUpdate = true;
    if (this.coreMesh.instanceColor) {
      this.coreMesh.instanceColor.needsUpdate = true;
    }

    if (count > 0) {
      this.headGeometry.getAttribute('position').needsUpdate = true;
      this.headGeometry.getAttribute('color').needsUpdate = true;
      this.headGeometry.getAttribute('aSize').needsUpdate = true;
      this.headGeometry.getAttribute('aOpacity').needsUpdate = true;
      this.headGeometry.setDrawRange(
        0,
        count
      );
      this.headPoints.visible = true;
    } else {
      this.headGeometry.setDrawRange(
        0,
        0
      );
      this.headPoints.visible = false;
    }
  }

  destroy() {
    this.scene.remove(this.coreMesh);
    this.scene.remove(this.headPoints);
    if (this.coreMesh.geometry) {
      this.coreMesh.geometry.dispose();
    }
    if (this.coreMesh.material) {
      this.coreMesh.material.dispose();
    }
    if (this.headGeometry) {
      this.headGeometry.dispose();
    }
    if (this.headMaterial) {
      this.headMaterial.dispose();
    }
  }
}
