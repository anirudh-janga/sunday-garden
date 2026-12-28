import * as THREE from 'three';
import { pencil } from '../render/drawnLight';
import { Patches, sharedGeometry } from '../render/patches';
import { touch, tintable } from '../render/touch';
import { regrow } from '../core/regrow';
import { createRng, lerp } from '../core/random';
import { clover, lawnDaisies } from './studies/small';
import { addWind } from '../render/wind';

const CAPACITY = 256; // per patch of ground (a full patch gets another mesh)

/** Clover and lawn daisies, a little patch of each. */
export const cloverGeometry = (seed: number) => clover(createRng(seed));
export const daisyGeometry = (seed: number) => lawnDaisies(createRng(seed));

interface Growing {
  mesh: THREE.InstancedMesh;
  index: number;
  pos: THREE.Vector3;
  yaw: number;
  size: number;
  delay: number;
  t: number;
}

/**
 * Clover and tiny flowers that creep in along the edges of paths, growing up out of the lawn
 * a moment after the stones settle.
 */
export class EdgePlants {
  readonly group = new THREE.Group();
  /** A mesh per patch of ground (so only patches on screen are drawn). */
  private readonly clover: Patches;
  private readonly daisies: Patches;
  private readonly growing: Growing[] = [];
  private readonly all: Growing[] = [];
  private readonly wilting: { g: Growing; t: number }[] = [];
  private rng = createRng(77);
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();

  constructor(private readonly flowerTints: string[]) {
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    addWind(mat, 'clamp(position.y * 4.0, 0.0, 1.0)', (s) => pencil(s, '0.0'), 0.9);
    const patches = (shape: THREE.BufferGeometry) =>
      new Patches(() => {
        const mesh = tintable(new THREE.InstancedMesh(sharedGeometry(shape), mat, CAPACITY));
        mesh.frustumCulled = false;
        mesh.receiveShadow = true;
        this.group.add(mesh);
        return mesh;
      });
    this.clover = patches(cloverGeometry(3));
    this.daisies = patches(daisyGeometry(9));
  }

  add(x: number, y: number, z: number, delay: number) {
    const isFlower = this.rng() < 0.4;
    const mesh = (isFlower ? this.daisies : this.clover).at(x, z);
    const index = mesh.count++;
    const tint = isFlower
      ? new THREE.Color(this.flowerTints[Math.floor(this.rng() * this.flowerTints.length)]).lerp(new THREE.Color('#ffffff'), 0.45)
      : new THREE.Color('#ffffff').multiplyScalar(lerp(0.88, 1.08, this.rng()));
    mesh.setColorAt(index, tint);
    if (mesh.instanceColor) touch(mesh.instanceColor, index);
    const g: Growing = { mesh, index, pos: new THREE.Vector3(x, y, z), yaw: this.rng() * Math.PI * 2, size: lerp(0.8, 1.3, this.rng()), delay: delay + regrow.offset, t: 0 };
    this.growing.push(g);
    this.all.push(g);
    this.write(g, 0.0001);
  }

  /** Back to an untouched garden (before an undo replays what remains). */
  reset() {
    this.clover.reset();
    this.daisies.reset();
    this.growing.length = this.all.length = this.wilting.length = 0;
    this.rng = createRng(77);
  }

  /** Plants within `r` of (x, z) shrink back into the lawn. Returns how many. */
  erase(x: number, z: number, r: number): number {
    let n = 0;
    for (let i = this.all.length - 1; i >= 0; i--) {
      const g = this.all[i];
      if ((g.pos.x - x) ** 2 + (g.pos.z - z) ** 2 > r * r) continue;
      this.all.splice(i, 1);
      const k = this.growing.indexOf(g);
      if (k >= 0) this.growing.splice(k, 1);
      this.wilting.push({ g, t: 0 });
      n++;
    }
    return n;
  }

  private write(g: Growing, scale: number) {
    this.e.set(0, g.yaw, 0);
    this.q.setFromEuler(this.e);
    const s = g.size * scale;
    this.m.compose(g.pos, this.q, new THREE.Vector3(s, s, s));
    g.mesh.setMatrixAt(g.index, this.m);
    touch(g.mesh.instanceMatrix, g.index);
  }

  get busy(): boolean {
    return this.wilting.length > 0 || this.growing.length > 0;
  }

  update(dt: number) {
    for (let i = this.wilting.length - 1; i >= 0; i--) {
      const w = this.wilting[i];
      w.t = Math.min(1, w.t + dt / 0.4);
      this.write(w.g, Math.max(0.0001, 1 - w.t));
      if (w.t >= 1) {
        this.write(w.g, 0);
        this.wilting.splice(i, 1);
      }
    }
    for (let i = this.growing.length - 1; i >= 0; i--) {
      const g = this.growing[i];
      if (g.delay > 0) {
        g.delay -= dt;
        continue;
      }
      g.t += dt / 0.9;
      // Ease-out with a little overshoot: it pops up, then settles.
      const t = Math.min(1, g.t);
      const k = 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
      this.write(g, Math.max(0.0001, k));
      if (t >= 1) this.growing.splice(i, 1);
    }
  }
}
