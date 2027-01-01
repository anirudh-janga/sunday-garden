import * as THREE from 'three';
import type { Stage } from './stage';
import { uniforms } from '../render/wind';

/** Capture-only landmarks taken from the drawn flower, in world meters. */
export function flowerLandmarks(stage: Stage, id: 'daisy' | 'sunflower', detach: boolean) {
  let source: THREE.InstancedMesh | undefined;
  stage.made?.object.traverse(object => {
    if (object instanceof THREE.InstancedMesh && object.count === 1) source = object;
  });
  if (!source || !(source.material instanceof THREE.MeshLambertMaterial)) throw Error(`Expected one planted ${id}`);
  const { geometry, material, matrixWorld } = source;
  const { position, aInfo, uv } = geometry.attributes;
  if (geometry.index) throw Error('Expected unindexed daisy geometry');
  const indices = Array.from({ length: position.count }, (_, i) => i);

  // The daisy study draws the stem tube, photographed rays and disc, then the calyx and leaves.
  const rays = indices.findIndex(i => aInfo.getX(i) > 0 && uv.getX(i) >= 0);
  const disc = indices.findIndex(i => i > rays && aInfo.getX(i) === 0 && uv.getX(i) >= 0);
  const calyx = indices.findIndex(i => i > disc && uv.getX(i) < 0);
  const equalPosition = (a: number, b: number) =>
    Math.hypot(position.getX(a) - position.getX(b), position.getY(a) - position.getY(b),
      position.getZ(a) - position.getZ(b)) < 1e-7;
  const sides = (indices.findIndex(i => i % 6 === 5 && equalPosition(0, i)) + 1) / 6;
  if (![3, 4].includes(sides) || rays < 12 * sides || rays % (6 * sides) || disc <= rays || (id === 'daisy' && calyx <= disc)) {
    throw Error(`Could not identify ${id} stem and disc (sides ${sides}, rays ${rays}, disc ${disc}, calyx ${calyx})`);
  }
  const root = Array.from({ length: sides }, (_, side) => side * 6);
  const tip = root.map(i => rays - 6 * sides + i + 1);
  const upper = id === 'sunflower' ? root.map(i => rays - 6 * sides + i) : [];
  // The far sunflower drops the calyx. Its photographed disc is still attached
  // to the terminal stem ring, so measure their relative separation directly.
  const join = id === 'sunflower' ? disc : calyx;
  if (detach) {
    // Translate the actual head (rays, disc and sepals) in the screenshot and landmark pass.
    let end = calyx;
    while (end + 5 < position.count && equalPosition(calyx, end)) end += 6;
    for (const attr of [position, geometry.attributes.aHinge]) {
      for (let i = rays; i < end; i++) attr.setY(i, attr.getY(i) + 0.08);
      attr.needsUpdate = true;
    }
  }

  const landmarks = [...root, ...tip, join, disc, ...upper];
  const probeGeometry = new THREE.BufferGeometry();
  for (const [name, attr] of Object.entries(geometry.attributes)) {
    if (attr instanceof THREE.InstancedBufferAttribute) {
      probeGeometry.setAttribute(name, attr);
      continue;
    }
    const values = new Float32Array(landmarks.length * 3 * attr.itemSize);
    landmarks.forEach((vertex, pixel) => {
      for (let corner = 0; corner < 3; corner++) {
        for (let component = 0; component < attr.itemSize; component++) {
          values[(pixel * 3 + corner) * attr.itemSize + component] = attr.getComponent(vertex, component);
        }
      }
    });
    probeGeometry.setAttribute(name, new THREE.BufferAttribute(values, attr.itemSize));
  }
  const probeMaterial = material.clone();
  probeMaterial.blending = THREE.NoBlending;
  probeMaterial.onBeforeCompile = (shader, renderer) => {
    material.onBeforeCompile(shader, renderer);
    // Keep the real deformation and instance attributes. Route each landmark triangle to
    // one pixel and write its position instead of its lit color. The probe camera is identity.
    const project = 'gl_Position = projectionMatrix * mvPosition;';
    if (!shader.vertexShader.includes(project)) throw Error('Daisy deformation projection changed');
    shader.vertexShader = 'varying vec3 vLandmark;\n' + shader.vertexShader.replace(project, `
      vLandmark = mvPosition.xyz;
      int corner = gl_VertexID % 3;
      float x = float(gl_VertexID / 3) + (corner == 0 ? 0.1 : corner == 1 ? 0.9 : 0.5);
      gl_Position = vec4(x * ${2 / landmarks.length} - 1.0, corner == 2 ? 0.8 : -0.8, 0.0, 1.0);
    `);
    shader.fragmentShader = 'varying vec3 vLandmark; void main() { gl_FragColor = vec4(vLandmark, 0.5); }';
  };
  probeMaterial.customProgramCacheKey = () => `daisy-landmark:${material.customProgramCacheKey()}:${landmarks.length}`;
  const probe = new THREE.InstancedMesh(probeGeometry, probeMaterial, 1);
  source.getMatrixAt(0, probe.matrix);
  probe.setMatrixAt(0, probe.matrix);
  probe.matrix.copy(matrixWorld);
  probe.matrixAutoUpdate = false;
  probe.frustumCulled = false;
  const scene = new THREE.Scene().add(probe);
  const camera = new THREE.Camera();
  const target = new THREE.WebGLRenderTarget(landmarks.length, 1, { type: THREE.FloatType });
  const buffer = new Float32Array(landmarks.length * 4);
  const average = (points: THREE.Vector3[]) =>
    points.reduce((sum, point) => sum.add(point), new THREE.Vector3()).divideScalar(points.length);

  return {
    sample() {
      const { renderer } = stage;
      const previous = renderer.getRenderTarget();
      try {
        renderer.setRenderTarget(target);
        renderer.clear();
        renderer.render(scene, camera);
        renderer.readRenderTargetPixels(target, 0, 0, landmarks.length, 1, buffer);
      } finally {
        renderer.setRenderTarget(previous);
      }
      const points = landmarks.map((_, i) => {
        const xyz = Array.from(buffer.slice(i * 4, i * 4 + 3));
        if (buffer[i * 4 + 3] !== 0.5 || !xyz.every(Number.isFinite)) throw Error('Daisy landmark readback failed');
        return new THREE.Vector3(...xyz);
      });
      const roots = points.slice(0, sides);
      const stemTip = average(points.slice(sides, 2 * sides));
      const calyxBase = points[2 * sides];
      return {
        ...(upper.length ? {
          upperStem: average(points.slice(2 * sides + 2)).toArray(),
          delayedEnvelope: Reflect.get(uniforms, 'uWindDelayedEnvelope')?.value ?? null,
        } : {}),
        root: average(roots).toArray(),
        rootRing: roots.map(point => point.toArray()),
        stemTip: stemTip.toArray(),
        calyxBase: calyxBase.toArray(),
        head: points[2 * sides + 1].toArray(),
        attachmentGap: stemTip.distanceTo(calyxBase),
      };
    },
    dispose() {
      target.dispose();
      probe.dispose();
      probeGeometry.dispose();
      probeMaterial.dispose();
    },
  };
}
