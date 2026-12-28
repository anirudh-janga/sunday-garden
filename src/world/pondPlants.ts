import * as THREE from 'three';
import { Patches, sharedGeometry } from '../render/patches';
import { tintable } from '../render/touch';
import type { Season } from './season';
import { regrow } from '../core/regrow';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createRng, lerp } from '../core/random';
import { lilyPad, pondLily } from './studies/small';
import { addWind } from '../render/wind';

const CAPACITY = 128; // per patch of ground (a full patch gets another mesh)

function colorize(g: THREE.BufferGeometry, color: (x: number, y: number, z: number) => THREE.Color): THREE.BufferGeometry {
  const pos = g.attributes.position;
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const c = color(pos.getX(i), pos.getY(i), pos.getZ(i));
    col.set([c.r, c.g, c.b], i * 3);
  }
  if (g.attributes.uv) g.deleteAttribute('uv');
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

/** A clump of reeds, unit height: slender blades fanning up and out, tips paling. */
function reedGeometry(seed: number, cattails: number): THREE.BufferGeometry {
  const rng = createRng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const base = new THREE.Color('#4f7d34');
  const tip = new THREE.Color('#a7b864');
  const blades = cattails > 1 ? 10 : 14;
  for (let b = 0; b < blades; b++) {
    const h = lerp(0.6, 1.0, rng());
    const w = lerp(0.022, 0.036, rng());
    const a = rng() * Math.PI * 2;
    const lean = lerp(0.05, 0.3, rng());
    const ox = (rng() - 0.5) * 0.12;
    const oz = (rng() - 0.5) * 0.12;
    const g = new THREE.PlaneGeometry(w, h, 1, 4);
    g.translate(0, h / 2, 0);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = y / h;
      pos.setX(i, pos.getX(i) * (1 - t * 0.85)); // taper to a point
      pos.setZ(i, lean * t * t * h); // arch outwards
    }
    g.rotateY(a);
    g.translate(ox, 0, oz);
    parts.push(colorize(g, (_x, y) => base.clone().lerp(tip, Math.min(1, Math.max(0, y / h)) ** 1.5)));
  }
  for (let c = 0; c < cattails; c++) {
    // A bulrush: a tall stalk, a velvet-brown cylinder near its top, and a thin spike above that.
    const h = lerp(0.88, 1.12, rng());
    const x = (rng() - 0.5) * 0.12;
    const z = (rng() - 0.5) * 0.12;
    const [lx, lz] = [(rng() - 0.5) * 0.14, (rng() - 0.5) * 0.14];
    const L = lerp(0.13, 0.17, rng());
    const piece = (g: THREE.BufferGeometry, c: string) => {
      const pos = g.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) + x + lx * (pos.getY(i) / h) ** 2, pos.getY(i), pos.getZ(i) + z + lz * (pos.getY(i) / h) ** 2);
      const cc = new THREE.Color(c);
      parts.push(colorize(g, () => cc));
    };
    const top = h - 0.1;
    piece(new THREE.CylinderGeometry(0.0055, 0.009, top, 4, 3, true).translate(0, top / 2, 0), '#7a9a48');
    piece(new THREE.CylinderGeometry(0.0205, 0.0215, L, 8, 1, true).translate(0, top - L / 2, 0), '#6b4024');
    piece(new THREE.ConeGeometry(0.0205, 0.018, 8, 1, true).translate(0, top + 0.009, 0), '#7d5230');
    piece(new THREE.ConeGeometry(0.0215, 0.016, 8, 1, true).rotateX(Math.PI).translate(0, top - L - 0.008, 0), '#5a341c');
    piece(new THREE.ConeGeometry(0.0055, 0.085, 4, 1, true).translate(0, top + 0.05, 0), '#c2a468');
  }
  return mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)));
}

interface Item {
  mesh: THREE.InstancedMesh;
  index: number;
  pos: THREE.Vector3;
  yaw: number;
  size: number;
  delay: number;
  t: number;
  reed: boolean;
  gone?: boolean;
}

/** Lily pads (some in flower) drifting up on the water, and reeds and bulrushes round the edge. */
export class PondPlants {
  readonly group = new THREE.Group();
  /** A mesh per patch of ground for each shape (so only patches on screen are drawn). */
  private readonly pads: Patches[] = [];
  private readonly lilies: Patches;
  private readonly reeds: Patches[] = [];
  private readonly items: Item[] = [];
  private readonly growing: Item[] = [];
  private readonly wilting: { it: Item; t: number }[] = [];
  private rng = createRng(606);
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly s = new THREE.Vector3();

  constructor(season: Season = 'summer') {
    const padMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    for (let k = 0; k < 3; k++) this.pads.push(this.mesh(lilyPad(createRng(11 + k * 5), season === 'autumn'), padMat, false));
    this.lilies = this.mesh(pondLily(createRng(5)), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), false);
    const reedMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    addWind(reedMat, 'clamp(position.y, 0.0, 1.0)', undefined, 0.45);
    for (let k = 0; k < 3; k++) this.reeds.push(this.mesh(reedGeometry(21 + k * 9, [1, 0, 3][k]), reedMat, true));
  }

  private mesh(shape: THREE.BufferGeometry, mat: THREE.Material, shadow: boolean) {
    return new Patches(() => {
      const mesh = tintable(new THREE.InstancedMesh(sharedGeometry(shape), mat, CAPACITY));
      mesh.frustumCulled = false;
      mesh.receiveShadow = true;
      mesh.castShadow = shadow;
      this.group.add(mesh);
      return mesh;
    });
  }

  private add(patches: Patches, x: number, y: number, z: number, size: number, tint: THREE.Color, delay: number, reed: boolean) {
    const mesh = patches.at(x, z);
    const index = mesh.count++;
    mesh.setColorAt(index, tint);
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    const item: Item = { mesh, index, pos: new THREE.Vector3(x, y, z), yaw: this.rng() * Math.PI * 2, size, delay: delay + regrow.offset, t: 0, reed };
    this.items.push(item);
    this.growing.push(item);
    this.write(item, 0.0001);
  }

  /** A pad of radius `r` floating at height y. */
  pad(x: number, y: number, z: number, r: number, delay: number, which?: number) {
    const any = Math.floor(this.rng() * this.pads.length);
    const mesh = this.pads[which ?? any];
    this.add(mesh, x, y, z, r, new THREE.Color(1, 1, 1).multiplyScalar(lerp(0.85, 1.1, this.rng())), delay, false);
  }

  /** A water lily in flower, sitting on its pad. */
  lily(x: number, y: number, z: number, r: number, color: string, delay: number) {
    this.add(this.lilies, x, y, z, r, new THREE.Color(color), delay, false);
  }

  reed(x: number, y: number, z: number, h: number, delay: number, which?: number) {
    const any = Math.floor(this.rng() * this.reeds.length);
    const mesh = this.reeds[which ?? any];
    this.add(mesh, x, y, z, h, new THREE.Color(1, 1, 1).multiplyScalar(lerp(0.85, 1.1, this.rng())), delay, true);
  }

  /** Is there a lily pad within `r` of (x, z)? */
  padNear(x: number, z: number, r: number): boolean {
    return this.items.some((it) => !it.reed && !it.gone && (it.pos.x - x) ** 2 + (it.pos.z - z) ** 2 < (r + it.size) ** 2);
  }

  /** Is there a reed clump within `r` of (x, z)? */
  reedNear(x: number, z: number, r: number): boolean {
    return this.items.some((it) => it.reed && !it.gone && (it.pos.x - x) ** 2 + (it.pos.z - z) ** 2 < r * r);
  }

  /** Lift away plants for which `drop(x, z, isReed)` is true (e.g. now under deep water). */
  removeIf(drop: (x: number, z: number, reed: boolean) => boolean) {
    for (const it of this.items) {
      if (it.gone || !drop(it.pos.x, it.pos.z, it.reed)) continue;
      it.gone = true;
      this.write(it, 0);
    }
  }

  /** Back to an untouched garden (before an undo replays what remains). */
  reset() {
    for (const p of [...this.pads, this.lilies, ...this.reeds]) p.reset();
    this.items.length = this.growing.length = this.wilting.length = 0;
    this.rng = createRng(606);
  }

  /** Plants within `r` of (x, z) shrink away. Returns how many. */
  erase(x: number, z: number, r: number): number {
    let n = 0;
    for (const it of this.items) {
      if (it.gone || (it.pos.x - x) ** 2 + (it.pos.z - z) ** 2 > r * r) continue;
      it.gone = true;
      this.wilting.push({ it, t: 0 });
      n++;
    }
    return n;
  }

  private write(it: Item, scale: number) {
    this.e.set(0, it.yaw, 0);
    this.q.setFromEuler(this.e);
    const k = it.size * scale;
    this.m.compose(it.pos, this.q, this.s.set(k, it.reed ? k : it.size * Math.max(scale, 0.0001), k));
    it.mesh.setMatrixAt(it.index, this.m);
    it.mesh.instanceMatrix.needsUpdate = true;
  }

  /** Are reeds (which cast shadows) still growing or wilting? */
  get busy(): boolean {
    return this.growing.some((g) => g.reed) || this.wilting.some((w) => w.it.reed);
  }

  update(dt: number) {
    for (let i = this.wilting.length - 1; i >= 0; i--) {
      const w = this.wilting[i];
      w.t = Math.min(1, w.t + dt / 0.45);
      this.write(w.it, w.t >= 1 ? 0 : Math.max(0.0001, 1 - w.t * w.t));
      if (w.t >= 1) this.wilting.splice(i, 1);
    }
    for (let i = this.growing.length - 1; i >= 0; i--) {
      const g = this.growing[i];
      if (g.gone) {
        this.growing.splice(i, 1);
        continue;
      }
      if (g.delay > 0) {
        g.delay -= dt;
        continue;
      }
      g.t += dt / (g.reed ? 1.6 : 1.2);
      // Ease out with a soft overshoot: it unfurls, then settles.
      const t = Math.min(1, g.t);
      const k = 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
      this.write(g, Math.max(0.0001, k));
      if (t >= 1) this.growing.splice(i, 1);
    }
  }
}
