import * as THREE from 'three';
import { cullers, InstanceCuller } from '../render/cull';
import { createRng, lerp } from '../core/random';
import { mushrooms, woodFern } from './studies/small';
import { addWind } from '../render/wind';
import { CLEARING_RADIUS, type Ground } from './ground';
import type { Season } from './season';

export const FERN_TONE: Record<Season, string> = { spring: '#6fa045', summer: '#4f8a3a', autumn: '#9a8a3e' };
export const MUSHROOM_CAPS = ['#b5493a', '#c9a27a', '#a8784e', '#e8dcc4'];

/**
 * The shady fringe where the meadow meets the trees: ferns arching out of the forest floor and,
 * here and there, a huddle of mushrooms. Grows thickest just inside the tree line.
 */
export function createForestFloor(ground: Ground, season: Season, seed: number, avoid: (x: number, z: number) => boolean): THREE.Group {
  const group = new THREE.Group();
  const rng = createRng(seed);
  const fernTone = new THREE.Color(FERN_TONE[season]);
  const fernMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  addWind(fernMat, 'clamp(position.y * 2.5, 0.0, 1.0)', undefined, 0.5);
  const VARIANTS = 3;
  const ferns = Array.from({ length: VARIANTS }, (_, k) => {
    const m = new THREE.InstancedMesh(woodFern(createRng(seed + 7 + k), fernTone), fernMat, 160);
    m.count = 0;
    m.receiveShadow = true;
    m.frustumCulled = false;
    group.add(m);
    return m;
  });
  const shroomMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const shrooms = MUSHROOM_CAPS.map((c, k) => {
    const mesh = new THREE.InstancedMesh(mushrooms(createRng(seed + 20 + k), new THREE.Color(c)), shroomMat, 24);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  });

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  // Ferns grow in small colonies: pick a spot along the edge, then a few around it.
  for (let colony = 0; colony < 90; colony++) {
    const a = rng() * Math.PI * 2;
    const r = CLEARING_RADIUS + lerp(-1, 4, rng());
    const cx = Math.cos(a) * r;
    const cz = Math.sin(a) * r;
    const n = 2 + Math.floor(rng() * 5);
    for (let i = 0; i < n; i++) {
      const x = cx + (rng() - 0.5) * 1.6;
      const z = cz + (rng() - 0.5) * 1.6;
      const f = ground.forestness(x, z);
      if (f < 0.3 || f > 0.85 || avoid(x, z)) continue;
      const mesh = ferns[Math.floor(rng() * VARIANTS)];
      if (mesh.count >= 160) continue;
      const k = lerp(0.75, 1.3, rng()) * lerp(0.85, 1.1, f);
      m.compose(p.set(x, ground.heightAt(x, z) - 0.02, z), q.setFromEuler(e.set((rng() - 0.5) * 0.15, rng() * 6.28, (rng() - 0.5) * 0.15)), s.set(k, k * lerp(0.85, 1.15, rng()), k));
      mesh.setMatrixAt(mesh.count++, m);
    }
  }
  // Mushrooms: fewer, in the damp just under the trees, sometimes by a fern.
  for (let tries = 0; tries < 400; tries++) {
    const a = rng() * Math.PI * 2;
    const r = CLEARING_RADIUS + lerp(0, 4, rng());
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const f = ground.forestness(x, z);
    if (f < 0.4 || f > 0.9 || avoid(x, z) || rng() > 0.4) continue;
    const k = lerp(0.8, 1.4, rng());
    m.compose(p.set(x, ground.heightAt(x, z) - 0.01, z), q.setFromEuler(e.set(0, rng() * 6.28, 0)), s.set(k, k, k));
    const mesh = shrooms[Math.floor(rng() * shrooms.length)];
    if (mesh.count < 24) mesh.setMatrixAt(mesh.count++, m);
  }
  // Only those in view are drawn.
  for (const mesh of [...ferns, ...shrooms]) if (mesh.count) cullers.push(new InstanceCuller([mesh], mesh.count, mesh.count));
  return group;
}
