import { figure } from '../core/movement';
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { createRng, lerp } from '../core/random';
import { touch } from '../render/touch';
import type { Season } from './season';

const MAX_DRIFT = 160;

type Rng = () => number;

interface Drifter {
  pos: THREE.Vector3;
  rot: THREE.Euler;
  spin: THREE.Vector3;
  t: number;
  /** Seconds left lying on the ground before fading (Infinity: stays till pushed out). */
  rest: number;
  landed: boolean;
  size: number;
  phase: number;
  bornAt: number;
  /** Its resting place has been written (nothing to update while it lies still). */
  settled: boolean;
}

/** What drifts through the air in each season: how often, how big, what colours, how it falls. */
export const DRIFT: Record<Season, { rate: number; size: [number, number]; colors: string[]; fall: number; flutter: number; stay: number }> = {
  spring: { rate: 1.6, size: [0.03, 0.045], colors: ['#f6c6d4', '#fbe2ea', '#f2a6c0', '#ffffff'], fall: figure('falling', 'petal') * 0.8, flutter: 0.9, stay: 25 },
  summer: { rate: 0.35, size: [0.026, 0.036], colors: ['#fbfbf4', '#f4f0e0'], fall: 0.12, flutter: 0.5, stay: 6 },
  autumn: { rate: 3.2, size: [0.05, 0.075], colors: ['#c98236', '#b25a3a', '#d8a948', '#a8703f', '#cf9440', '#9c4a33', '#c9a04a', '#e0b050'], fall: figure('falling', 'leaf') * 0.85, flutter: 1.3, stay: Infinity },
};

export function leafGeometry(season: Season): THREE.BufferGeometry {
  if (season === 'summer') return seedGeometry();
  const pos: number[] = [];
  const col: number[] = [];
  if (season === 'autumn') return mapleGeometry();
  // Half its width at each step from stalk to tip: a cherry petal, widest near the top and notched there.
  const wide = [0.05, 0.17, 0.27, 0.34, 0.39, 0.41, 0.39, 0.31, 0.15];
  const n = wide.length - 1;
  const at = (i: number, s: number): [number, number, number] => {
    const t = i / n;
    const x = s * wide[i];
    return [x, t - 0.5 - (i === n && !s ? 0.11 : 0), (x * x + (t - 0.5) ** 2) * 0.55];
  };
  const tri = (pts: [number, number, number][], shade: number[]) => pts.forEach((p, i) => { pos.push(...p); col.push(shade[i], shade[i], shade[i]); });
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [at(i, 0), at(i, s), at(i + 1, s), at(i + 1, 0)];
      const [mid, edge] = [0.94, 1];
      const top = mid;
      if (s > 0) tri([a, b, c, a, c, d], [mid, edge, edge, mid, edge, top]);
      else tri([a, c, b, a, d, c], [mid, edge, edge, mid, top, edge]);
    }
  const soft = mergeVertices(drifter(pos, col).deleteAttribute('normal'), 1e-4);
  soft.computeVertexNormals();
  return soft;
}

/** A fallen maple leaf: five pointed lobes, creased along the vein of each, curling as it dries. */
function mapleGeometry(): THREE.BufferGeometry {
  // Half its outline, from where the stalk joins round to the tip. The last number is its tone:
  // pale at the points of the lobes, where the veins run, and dark in the notches between.
  const half: [number, number, number][] = [
    [0.02, -0.3, 1], [0.12, -0.37, 0.95], [0.27, -0.33, 1.15], [0.25, -0.23, 0.9], [0.18, -0.17, 0.78], [0.31, -0.13, 0.95], [0.38, -0.05, 0.95], [0.53, 0.04, 1.18],
    [0.42, 0.08, 0.92], [0.39, 0.19, 1.05], [0.28, 0.13, 0.88], [0.15, 0.09, 0.76], [0.18, 0.2, 0.95], [0.26, 0.31, 1.08], [0.14, 0.33, 0.92], [0.09, 0.42, 1], [0, 0.56, 1.2],
  ];
  const pos: number[] = [];
  const col: number[] = [];
  const hub: [number, number, number] = [0, -0.24, 1.12];
  for (const s of [-1, 1])
    for (let i = 0; i + 1 < half.length; i++) {
      const [a, b] = s > 0 ? [half[i], half[i + 1]] : [half[i + 1], half[i]];
      for (const [x, y, tone] of [hub, a, b]) {
        // (The tones of the points stand a little proud of the notches: that is its creases.)
        const out = Math.hypot(x, y + 0.24);
        pos.push(s * x, y, out * out * 0.42 + (tone - 1) * 0.12);
        col.push(tone, tone, tone);
      }
    }
  pos.push(-0.012, -0.28, 0, 0.012, -0.28, 0, 0.05, -0.66, 0.06);
  col.push(0.7, 0.7, 0.7, 0.7, 0.7, 0.7, 0.55, 0.55, 0.55);
  return drifter(pos, col);
}

/** A dandelion's seed: a little brown seed on a thread, under a parasol of fine hairs. */
function seedGeometry(): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const spike = (a: THREE.Vector3, b: THREE.Vector3, w: number, c: [number, number, number]) => {
    const side = new THREE.Vector3(-(b.z - a.z), 0.0001, b.x - a.x).normalize().multiplyScalar(w);
    for (const p of [a.clone().sub(side), a.clone().add(side), b]) {
      pos.push(p.x, p.y, p.z);
      col.push(...c);
    }
  };
  const hub = new THREE.Vector3(0, 0.12, 0);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + (i % 3) * 0.06;
    spike(hub, new THREE.Vector3(Math.cos(a) * 0.52, 0.3 + (i % 2) * 0.08, Math.sin(a) * 0.52), 0.017, [1, 1, 1]);
  }
  for (const [x, z] of [[0.014, 0], [0, 0.014]]) for (const s of [-1, 1]) spike(new THREE.Vector3(s * x, 0.12, s * z), new THREE.Vector3(0, -0.5, 0), 0.012, [0.8, 0.78, 0.7]);
  for (let i = 0; i < 3; i++) spike(new THREE.Vector3(0, -0.4, 0), new THREE.Vector3(Math.cos(i * 2.1) * 0.03, -0.62, Math.sin(i * 2.1) * 0.03), 0.045, [0.32, 0.22, 0.13]);
  return drifter(pos, col);
}

function drifter(pos: number[], col: number[]) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/**
 * The air of the season: cherry-blossom petals in spring, the odd floating seed in summer, and
 * amber and gold leaves tumbling down in autumn (gathering where they land).
 * Everything rides the garden's own gusts.
 */
export class SeasonFx {
  readonly group = new THREE.Group();
  private readonly drift: (typeof DRIFT)[Season];
  private readonly mesh: THREE.InstancedMesh;
  private readonly items: (Drifter | null)[] = [];
  private readonly rng: Rng = createRng(5050);
  private spawnDebt = 0;
  private time = 0;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly s = new THREE.Vector3();

  constructor(
    season: Season,
    private readonly heightAt: (x: number, z: number) => number,
    private readonly wind: () => THREE.Vector2,
    private readonly around: () => THREE.Vector3,
  ) {
    this.drift = DRIFT[season];
    const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: true });
    this.mesh = new THREE.InstancedMesh(leafGeometry(season), mat, MAX_DRIFT);
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    for (let i = 0; i < MAX_DRIFT; i++) {
      this.mesh.setMatrixAt(i, this.m.makeScale(0, 0, 0));
      this.mesh.setColorAt(i, new THREE.Color(1, 1, 1));
      this.items.push(null);
    }
    this.group.add(this.mesh);
  }

  private spawn() {
    const d = this.drift;
    let slot = this.items.indexOf(null);
    if (slot < 0) {
      // Full: the oldest one lying on the ground gives way (fading away first would be nicer,
      // but at this size nobody can tell which one went).
      let oldest = -1;
      let at = Infinity;
      this.items.forEach((it, i) => {
        if (it && it.landed && it.bornAt < at) {
          at = it.bornAt;
          oldest = i;
        }
      });
      if (oldest < 0) return;
      slot = oldest;
    }
    const c = this.around();
    const a = this.rng() * Math.PI * 2;
    const r = Math.sqrt(this.rng()) * 12;
    const x = c.x + Math.cos(a) * r;
    const z = c.z + Math.sin(a) * r;
    this.items[slot] = {
      pos: new THREE.Vector3(x, this.heightAt(x, z) + lerp(3, 6, this.rng()), z),
      rot: new THREE.Euler(this.rng() * 6, this.rng() * 6, this.rng() * 6),
      spin: new THREE.Vector3(lerp(-3, 3, this.rng()), lerp(-2, 2, this.rng()), lerp(-3, 3, this.rng())),
      t: 0,
      rest: d.stay * lerp(0.7, 1.3, this.rng()),
      landed: false,
      size: lerp(d.size[0], d.size[1], this.rng()) * 2.2,
      phase: this.rng() * 10,
      bornAt: this.time,
      settled: false,
    };
    this.mesh.setColorAt(slot, new THREE.Color(d.colors[Math.floor(this.rng() * d.colors.length)]).multiplyScalar(lerp(0.88, 1.08, this.rng())));
    if (this.mesh.instanceColor) touch(this.mesh.instanceColor, slot);
  }

  update(dt: number) {
    this.time += dt;
    const w = this.wind();
    const d = this.drift;
    // More in a gust (leaves let go when the wind picks up).
    this.spawnDebt += dt * d.rate * (0.5 + w.length() * 1.5);
    while (this.spawnDebt >= 1) {
      this.spawnDebt -= 1;
      this.spawn();
    }
    for (let i = 0; i < MAX_DRIFT; i++) {
      const it = this.items[i];
      if (!it) continue;
      it.t += dt;
      let k = it.size;
      if (!it.landed) {
        // Falling: drifting downwind, swaying, tumbling over and over.
        const sway = Math.sin(it.t * 2.6 + it.phase) * d.flutter * 0.3;
        it.pos.x += (w.x * 0.9 + sway) * dt;
        it.pos.z += (w.y * 0.9 + Math.cos(it.t * 2.1 + it.phase) * d.flutter * 0.25) * dt;
        it.pos.y -= (d.fall + Math.sin(it.t * 4 + it.phase) * d.fall * 0.4) * dt;
        it.rot.x += it.spin.x * dt;
        it.rot.y += it.spin.y * dt;
        it.rot.z += it.spin.z * dt;
        const ground = this.heightAt(it.pos.x, it.pos.z) + 0.012;
        if (it.pos.y <= ground) {
          it.pos.y = ground;
          it.landed = true;
          it.rot.set(-Math.PI / 2 + (this.rng() - 0.5) * 0.5, this.rng() * 6, (this.rng() - 0.5) * 0.3);
        }
      } else {
        it.rest -= dt;
        if (it.rest < 2) k *= Math.max(0, it.rest / 2);
        if (it.rest <= 0) {
          this.items[i] = null;
          this.mesh.setMatrixAt(i, this.m.makeScale(0, 0, 0));
          touch(this.mesh.instanceMatrix, i);
          continue;
        }
        // Lying still: written once, then left alone until it starts to fade.
        if (it.rest >= 2) {
          if (it.settled) continue;
          it.settled = true;
        }
      }
      this.q.setFromEuler(it.rot);
      this.mesh.setMatrixAt(i, this.m.compose(it.pos, this.q, this.s.setScalar(k)));
      touch(this.mesh.instanceMatrix, i);
    }
  }
}
