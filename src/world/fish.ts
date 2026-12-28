import { TAU, figure, tailBeat } from '../core/movement';
import * as THREE from 'three';
import { tintable } from '../render/touch';
import { regrow } from '../core/regrow';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ball, limb, loft, speckle, vane, type Spot } from './loft';
import { createRng, lerp } from '../core/random';
import type { Ponds, PondBody } from './pond';
import type { Splash } from './splash';

const CAPACITY = 40; // per variety
const MAX_FISH = 36;

interface Variety {
  base: string;
  patch?: string;
  spots?: string;
  fin: string;
}

/** Goldfish and a few koi: plain orange, red-on-white, gold, and red-and-black on white. */
export const VARIETIES: Variety[] = [
  { base: '#ff7410', fin: '#ff9a40' },
  { base: '#fbf6ec', patch: '#f04418', fin: '#fbf3ea' },
  { base: '#ffbf2a', fin: '#ffd770' },
  { base: '#fbf6ec', patch: '#ea3f1a', spots: '#1d1a18', fin: '#f5eee4' },
];

/** The same fin for the other side (its corners turned back round, so it is lit from above too). */
function mirrored(g: THREE.BufferGeometry, side: number) {
  if (side > 0) return g;
  g.scale(1, 1, -1);
  for (const a of Object.values(g.attributes) as THREE.BufferAttribute[])
    for (let i = 0; i < a.count; i += 3) {
      const [b, c] = [i + 1, i + 2].map((k) => [a.getX(k), a.getY(k), a.getZ(k)] as const);
      a.setXYZ(i + 1, ...c).setXYZ(i + 2, ...b);
    }
  return g;
}

/**
 * A koi, nose along +x, about 24 cm long. Fins are drawn flat (wider than life) so the
 * fish reads clearly from above, the way you see koi from the side of a pond.
 */
function fishGeometry(v: Variety, seed: number): THREE.BufferGeometry {
  const rng = createRng(seed);
  const ph = [rng() * 6.28, rng() * 6.28, rng() * 6.28];
  const shadeOf = (c: string, k: number) => `#${new THREE.Color(c).multiplyScalar(k).getHexString()}`;
  const scale = shadeOf(v.base, 0.88);
  const patchDark = v.patch ? shadeOf(v.patch, 0.88) : '';
  // Drawn nose along z, then turned.
  const skin = (s: Spot) => {
    const net = speckle(s.x, s.y, s.z, 0.35) && s.t < 0.76; // the net of its scales
    const top = Math.sin(s.a) > -0.35;
    if (v.spots && top && Math.sin(s.z * 95 + ph[2]) * Math.sin(s.x * 85 + ph[0]) > 0.62) return v.spots;
    // Patches lie across its back, and never reach the nose.
    if (v.patch && top && s.z < 0.1 && Math.sin(s.z * 36 + ph[0]) + Math.sin(s.x * 34 + s.z * 12 + ph[1]) > 0.25) return net ? patchDark : v.patch;
    return net ? scale : v.base;
  };
  const ray = shadeOf(v.fin, 0.86);
  const rays = (_u: number, w: number) => (Math.floor(w * 7) % 2 ? v.fin : ray);
  const fan = (len: number, wide: number) => vane({ len, lead: (u) => wide * Math.pow(u, 0.6) * Math.sqrt(1 - u ** 5 * 0.96), trail: (u) => -wide * 0.55 * Math.pow(u, 0.7) * Math.sqrt(1 - u ** 4 * 0.9), color: rays, nx: 7, nz: 5 });
  const parts = [
    loft([[-0.118, 0, 0.004, 0.012], [-0.085, 0, 0.0135, 0.019], [-0.035, 0, 0.034, 0.035], [0.02, 0, 0.0425, 0.04], [0.068, -0.001, 0.037, 0.033], [0.1, -0.003, 0.024, 0.021], [0.118, -0.005, 0.011, 0.01], [0.123, -0.006, 0.002, 0.002]], skin, { sides: 26, detail: 6, soft: true }).rotateY(Math.PI / 2),
    // The tail: two lobes, deeply forked, rays running out through both.
    ...[-1, 1].map((s) => vane({ len: 0.108, lead: (u) => s * (0.007 + 0.068 * Math.pow(u, 0.85)), trail: (u) => s * 0.03 * Math.max(0, u - 0.42) * (u > 0.42 ? 1.7 : 0), color: rays, nx: 6, nz: 5, lift: (u) => 0.004 * Math.sin(u * 3) }).rotateY(Math.PI).translate(-0.108, 0, 0)),
    // Breast fins held out to the sides, small ones further back.
    ...[-1, 1].flatMap((s) => {
      const f = fan(0.062, 0.027).rotateY(-0.5 + Math.PI / 2 + Math.PI);
      const g = fan(0.032, 0.014).rotateY(-0.7 + Math.PI / 2 + Math.PI);
      return [[f, 0.052, 0.03], [g, -0.022, 0.026]].map(([q, x, z]) => mirrored(q as THREE.BufferGeometry, s).translate(x as number, -0.012, s * (z as number)));
    }),
    // The long low fin along its back.
    vane({ len: 0.085, lead: () => 0, trail: (u) => -0.024 * Math.pow(Math.sin(Math.PI * Math.min(1, (1 - u) * 0.72 + 0.12)), 0.8), color: (_u, w) => (w > 0.6 ? v.fin : ray), nx: 7, nz: 2 }).rotateX(Math.PI / 2).translate(-0.045, 0.0345, 0),
    ...[-1, 1].flatMap((s) => [ball(0.0042, 0.099, 0.005, s * 0.0205, '#14100e', 7, 5), ...limb([[0.116, -0.009, s * 0.007], [0.123, -0.015, s * 0.014]], 0.0012, 0.0004, v.fin, 3)]),
  ];
  return mergeGeometries(parts);
}

interface Swimmer {
  mesh: THREE.InstancedMesh;
  index: number;
  x: number;
  z: number;
  y: number;
  heading: number;
  speed: number;
  cruise: number;
  tx: number;
  tz: number;
  pause: number;
  phase: number;
  scale: number;
  grow: number;
  delay: number;
  kiss: number;
  gone?: boolean;
  jump: { t: number; dur: number; x0: number; z0: number; dist: number; h: number; level: number; out: boolean } | null;
}

/**
 * Fish glide about each pond, pausing now and then, nosing up to kiss the surface, and every
 * so often leaping clean out of the water with a splash and spreading rings.
 */
export class Fish {
  readonly group = new THREE.Group();
  private readonly meshes: THREE.InstancedMesh[] = [];
  private readonly swim: THREE.InstancedBufferAttribute[] = [];
  private readonly fish: Swimmer[] = [];
  private rng = createRng(808);
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler(0, 0, 0, 'YXZ');
  private readonly p = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly v2 = new THREE.Vector2();
  private nextJump = 5;

  constructor(
    private readonly ponds: Ponds,
    private readonly splash: Splash,
    private readonly onSplash: (size: number) => void,
    /** Floating leaves and water flowers to glide in under (their spots on the water). */
    private readonly shelter: () => THREE.Vector2[] = () => [],
  ) {
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    mat.customProgramCacheKey = () => 'fish';
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec2 aSwim;')
        .replace(
          '#include <begin_vertex>',
          /* glsl */ `#include <begin_vertex>
          // The body swings side to side, more towards the tail.
          float sway = smoothstep(0.08, -0.21, transformed.x);
          transformed.z += sin(aSwim.x - transformed.x * 24.0) * aSwim.y * sway * ${(figure('fish', 'sweep') * 0.33 * 0.5).toFixed(4)};`,
        );
    };
    VARIETIES.forEach((v, k) => {
      const mesh = tintable(new THREE.InstancedMesh(fishGeometry(v, 40 + k * 7), mat, CAPACITY));
      const swim = new THREE.InstancedBufferAttribute(new Float32Array(CAPACITY * 2), 2);
      swim.setUsage(THREE.DynamicDrawUsage);
      mesh.geometry.setAttribute('aSwim', swim);
      mesh.count = 0;
      mesh.frustumCulled = false;
      this.meshes.push(mesh);
      this.swim.push(swim);
      this.group.add(mesh);
    });
  }

  /** Holds one fish of a variety in the middle, swimming on the spot (for the catalogue). */
  pose(variety: number, at: THREE.Vector3, time: number, sway: number) {
    const mesh = this.meshes[variety];
    mesh.setMatrixAt(0, this.m.compose(at, this.q.identity(), this.s.setScalar(1)));
    mesh.instanceMatrix.needsUpdate = true;
    this.swim[variety].setXY(0, time * TAU * tailBeat(0.25, 0.33), sway);
    this.swim[variety].needsUpdate = true;
    mesh.count = 1;
  }

  /** Back to an untouched garden (before an undo replays what remains). */
  reset() {
    for (const m of this.meshes) m.count = 0;
    this.fish.length = 0;
    this.rng = createRng(808);
    this.nextJump = 5;
  }

  /** Make sure a pond has a few fish (more for bigger ponds), arriving after `delay` seconds. */
  stock(body: PondBody, delay: number) {
    delay += regrow.offset;
    let deep = 0;
    for (const v of body.cells) {
      this.ponds.cellPosition(v, this.v2);
      if (this.ponds.waterDepth(this.v2.x, this.v2.y) > 0.3) deep++;
    }
    const area = deep * 0.038;
    const want = Math.min(6, Math.round(area / 2.5));
    let have = 0;
    for (const f of this.fish) if (!f.gone && this.ponds.bodyAt(f.x, f.z)?.id === body.id) have++;
    for (let n = have; n < want && this.fish.filter((f) => !f.gone).length < MAX_FISH; n++) {
      const spot = this.deepSpot(body);
      if (!spot) return;
      // Mostly goldfish and kohaku; the odd gold or three-colour koi.
      const r = this.rng();
      const kind = r < 0.4 ? 0 : r < 0.7 ? 1 : r < 0.85 ? 2 : 3;
      const mesh = this.meshes[kind];
      // Reuse the slot of a fish that slipped away, if there is one.
      const old = this.fish.findIndex((f) => f.gone && f.grow <= 0 && f.mesh === mesh);
      let index: number;
      if (old >= 0) index = this.fish.splice(old, 1)[0].index;
      else if (mesh.count < CAPACITY) index = mesh.count++;
      else continue;
      mesh.setColorAt(index, new THREE.Color(1, 1, 1).multiplyScalar(lerp(0.92, 1.05, this.rng())));
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      this.fish.push({
        mesh,
        index,
        x: spot.x,
        z: spot.y,
        y: body.target - 0.3,
        heading: this.rng() * Math.PI * 2,
        speed: 0,
        cruise: lerp(0.18, 0.32, this.rng()),
        tx: spot.x,
        tz: spot.y,
        pause: 0,
        phase: this.rng() * 6,
        scale: lerp(1.6, 2.2, this.rng()),
        grow: 0,
        delay: delay + n * 0.6,
        kiss: lerp(6, 16, this.rng()),
        jump: null,
      });
    }
    // The first jump comes soon after a pond is stocked.
    this.nextJump = Math.min(this.nextJump, delay + lerp(4, 7, this.rng()));
  }

  private shade(body: PondBody): THREE.Vector2 | null {
    const spots = this.shelter().filter((p) => this.ponds.bodyAt(p.x, p.y) === body && this.ponds.waterDepth(p.x, p.y) > 0.22);
    if (!spots.length) return null;
    const p = spots[Math.floor(this.rng() * spots.length)];
    return new THREE.Vector2(p.x + (this.rng() - 0.5) * 0.3, p.y + (this.rng() - 0.5) * 0.3);
  }

  private deepSpot(body: PondBody, minDepth = 0.3): THREE.Vector2 | null {
    for (let tries = 0; tries < 20; tries++) {
      const v = body.cells[Math.floor(this.rng() * body.cells.length)];
      const p = this.ponds.cellPosition(v, new THREE.Vector2());
      if (this.ponds.waterDepth(p.x, p.y) > minDepth) return p;
    }
    return null;
  }

  update(dt: number) {
    this.nextJump -= dt;
    if (this.nextJump <= 0) this.tryJump();
    for (const f of this.fish) {
      if (f.delay > 0) {
        f.delay -= dt;
        continue;
      }
      f.grow = Math.min(1, f.grow + dt / 1.5);
      const body = this.ponds.bodyAt(f.x, f.z);
      if (f.gone || (!f.jump && f.grow >= 1 && this.ponds.waterDepth(f.x, f.z) < 0.06)) {
        // Its water was filled in: the fish slips away.
        f.gone = true;
        f.grow = Math.max(0, f.grow - dt * 2.5);
        this.m.makeScale(0, 0, 0);
        if (f.grow > 0) {
          const k = f.scale * f.grow;
          this.m.compose(this.p.set(f.x, f.y, f.z), this.q.setFromEuler(this.e.set(0, -f.heading, 0)), this.s.set(k, k, k));
        }
        f.mesh.setMatrixAt(f.index, this.m);
        f.mesh.instanceMatrix.needsUpdate = true;
        continue;
      }
      if (!body?.filled) continue;
      const level = body.level;
      let pitch = 0;
      if (f.jump) {
        pitch = this.leap(f, dt);
      } else {
        const depth = this.ponds.waterDepth(f.x, f.z);
        const ax = f.x + Math.cos(f.heading) * 0.35;
        const az = f.z + Math.sin(f.heading) * 0.35;
        const ahead = this.ponds.waterDepth(ax, az);
        if (Math.hypot(f.tx - f.x, f.tz - f.z) < 0.25 || ahead < 0.18) {
          // Often, somewhere in the shade under a pad or a lotus; otherwise anywhere deep.
          const t = (this.rng() < 0.4 ? this.shade(body) : null) ?? this.deepSpot(body, 0.26);
          if (t) {
            f.tx = t.x;
            f.tz = t.y;
          }
          if (this.rng() < 0.3) f.pause = lerp(1, 3.5, this.rng());
        }
        f.pause -= dt;
        const want = Math.atan2(f.tz - f.z, f.tx - f.x);
        let turn = want - f.heading;
        turn = Math.atan2(Math.sin(turn), Math.cos(turn));
        const rate = ahead < 0.18 ? 2.6 : 1.3;
        f.heading += Math.max(-rate * dt, Math.min(rate * dt, turn));
        const goal = f.pause > 0 ? 0.03 : f.cruise * (1 - Math.min(0.6, Math.abs(turn) * 0.3));
        f.speed += (goal - f.speed) * Math.min(1, dt * 1.5);
        f.x += Math.cos(f.heading) * f.speed * dt;
        f.z += Math.sin(f.heading) * f.speed * dt;
        // Cruise a little below the surface; now and then nose up to kiss it.
        f.kiss -= dt;
        let below = Math.min(0.13, Math.max(0.06, depth * 0.25));
        if (f.kiss < 0) {
          below = 0.04;
          if (f.kiss < -0.6) {
            this.ponds.addRipple(f.x + Math.cos(f.heading) * 0.12, f.z + Math.sin(f.heading) * 0.12, 0.35);
            f.kiss = lerp(8, 20, this.rng());
          }
        }
        f.y += (level - below - f.y) * Math.min(1, dt * 1.2);
        f.phase += dt * TAU * tailBeat(f.speed, 0.33 * f.scale);
      }
      const sw = this.swim[this.meshes.indexOf(f.mesh)];
      sw.setXY(f.index, f.phase, f.jump ? 1.5 : Math.min(1, 0.4 + f.speed * 3));
      sw.needsUpdate = true;
      this.e.set(0, -f.heading, pitch);
      this.q.setFromEuler(this.e);
      const k = f.scale * Math.max(0.0001, f.grow);
      this.m.compose(this.p.set(f.x, f.y, f.z), this.q, this.s.set(k, k, k));
      f.mesh.setMatrixAt(f.index, this.m);
      f.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  private tryJump() {
    const ready = this.fish.filter((f) => f.grow >= 1 && !f.jump && !f.gone && f.delay <= 0);
    this.nextJump = lerp(7, 15, this.rng());
    for (let tries = 0; tries < 6 && ready.length; tries++) {
      const f = ready[Math.floor(this.rng() * ready.length)];
      const body = this.ponds.bodyAt(f.x, f.z);
      if (!body?.filled || body.fillT < 1) continue;
      const dist = lerp(0.6, 1.0, this.rng());
      const lx = f.x + Math.cos(f.heading) * dist;
      const lz = f.z + Math.sin(f.heading) * dist;
      if (this.ponds.waterDepth(lx, lz) < 0.25 || this.ponds.bodyAt(lx, lz)?.id !== body.id) continue;
      f.jump = { t: 0, dur: lerp(0.7, 0.85, this.rng()), x0: f.x, z0: f.z, dist, h: lerp(0.32, 0.5, this.rng()), level: body.level, out: false };
      return;
    }
    this.nextJump = 1; // nobody could jump right now; try again shortly
  }

  /** One leap: an arc out of the water and back, nose following the curve. Returns the pitch. */
  private leap(f: Swimmer, dt: number): number {
    const j = f.jump!;
    j.t += dt;
    const u = Math.min(1, j.t / j.dur);
    const rise = j.h + 0.15;
    f.x = j.x0 + Math.cos(f.heading) * j.dist * u;
    f.z = j.z0 + Math.sin(f.heading) * j.dist * u;
    f.y = j.level - 0.15 + rise * Math.sin(Math.PI * u);
    f.phase += dt * 16;
    const above = f.y > j.level;
    if (above !== j.out) {
      j.out = above;
      // Out with a flick of spray; back in with a fuller splash.
      this.splash.burst(f.x, j.level, f.z, above ? 10 : 18, above ? 0.8 : 1.0);
      this.ponds.addRipple(f.x, f.z, above ? 0.8 : 1.2);
      this.onSplash(above ? 0.6 : 1);
    }
    if (u >= 1) {
      f.jump = null;
      f.speed = f.cruise * 1.5;
    }
    return Math.atan((rise * Math.PI * Math.cos(Math.PI * u)) / j.dist) * 0.9;
  }
}
