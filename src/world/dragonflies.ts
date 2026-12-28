import { drawnTurn, figure, swing } from '../core/movement';
import * as THREE from 'three';
import { rehearse } from '../render/warm';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ball, blade, limb, loft, pane, type Ring } from './loft';
import { createRng, lerp } from '../core/random';

/** Storybook scale: ~25 cm long, so they read from the garden camera. */
const SCALE = 3.4;
/** How far behind the front wings the back pair beats, radians. */
const HIND = (figure('dragonfly', 'phase') * Math.PI) / 180;

interface Kind {
  name: string;
  eye: string;
  thorax: string;
  /** Marks along the sides of the thorax. */
  side: string;
  wing: string;
  /** Half the abdomen's width along its length (waist to tip), and how flat it is. */
  girth: number[];
  flat: number;
  tail: (s: { t: number; a: number }) => string;
  /** Dark patches where the wings join. */
  roots?: boolean;
  /** A damselfly: slighter, its eyes wide apart. */
  slight?: boolean;
}
const above = (a: number, half: number) => Math.abs(a - Math.PI / 2) < half;
export const KINDS: Kind[] = [
  // Sky blue ringed with black, the last joints blue again.
  { name: 'azure damsel', eye: '#2f6cae', thorax: '#1a1e26', side: '#58a8ea', wing: '#dfeefa', girth: [0.0013, 0.0011, 0.0011, 0.0011, 0.0013, 0.0009], flat: 1, tail: ({ t }) => (t > 0.94 ? '#1a1e26' : t > 0.82 ? '#58b0f0' : t > 0.7 ? '#1a1e26' : (t * 7.2) % 1 > 0.72 ? '#1a1e26' : '#58a8ea'), slight: true },
  // A broad, flat, powder-blue abdomen with yellow spots down its edges.
  { name: 'broad-bodied chaser', eye: '#4a2e20', thorax: '#5a4028', side: '#c8c0a0', wing: '#f2ead6', girth: [0.003, 0.0056, 0.0062, 0.0056, 0.0036, 0.001], flat: 0.5, tail: ({ t, a }) => (t > 0.93 ? '#3a3a44' : !above(a, 1.15) && a < Math.PI * 1.15 && t > 0.16 && t < 0.72 && (t * 9) % 1 > 0.4 ? '#e8c84a' : '#a9c0de'), roots: true },
  { name: 'common darter', eye: '#7a2a1c', thorax: '#8a4a2a', side: '#d8c070', wing: '#f6eee0', girth: [0.0022, 0.0016, 0.0015, 0.0019, 0.0021, 0.0009], flat: 0.95, tail: ({ t, a }) => (above(a, 0.5) && t > 0.78 ? '#4a1810' : (t * 8) % 1 > 0.88 ? '#a03a1c' : '#d8482a') },
  // An apple-green thorax, a sky-blue abdomen, and a black line all down its back.
  { name: 'emperor', eye: '#4f8f9a', thorax: '#6fb04a', side: '#8ac85a', wing: '#e6f2ee', girth: [0.0029, 0.0021, 0.002, 0.0021, 0.0022, 0.0012], flat: 0.95, tail: ({ t, a }) => (above(a, 0.42) || (t * 9) % 1 > 0.88 ? '#1c2a44' : '#3f8fdc') },
];

/** A long jointed abdomen, a deep thorax, great round eyes, six legs, and two pairs of glassy wings. */
export function build(kind: Kind) {
  const n = kind.girth.length;
  const T = kind.slight ? 0.0032 : 0.0044;
  const dark = '#1e1a18';
  const parts = [
    loft(kind.girth.map((g, i): Ring => [-0.004 - (i / (n - 1)) * 0.05, 0.0004 - (i / (n - 1)) * 0.001, g, g * kind.flat]), kind.tail, { sides: 12, detail: 7 }),
    loft([[-0.0065, 0, T * 0.35, T * 0.35], [-0.0035, 0.0008, T * 0.85, T * 0.95], [0.0015, 0.0006, T * 0.95, T * 1.08], [0.0055, 0, T * 0.35, T * 0.4]], (s) => (above(s.a, 0.5) || Math.sin(s.t * 14) < 0.1 ? kind.thorax : kind.side), { sides: 12, detail: 4 }),
    ball(T * 0.48, 0, -0.0004, 0.0074, kind.side),
    ...[-1, 1].flatMap((s) => [
      ball(kind.slight ? 0.0018 : 0.0031, s * (kind.slight ? 0.0029 : 0.0022), 0.0008, 0.0072, kind.eye, 9, 7),
      ...[0.004, 0.002, 0].flatMap((z, i) => limb([[s * T * 0.4, -T * 0.7, z], [s * T * 1.1, -T * 1.25, z + 0.003 - i * 0.002], [s * T * 0.9, -T * 2, z + 0.0045 - i * 0.0034]], 0.00036, 0.00022, dark, 3)),
    ]),
  ];
  const group = new THREE.Group();
  group.add(new THREE.Mesh(mergeGeometries(parts), new THREE.MeshLambertMaterial({ vertexColors: true })));
  const len = kind.slight ? 0.03 : 0.035;
  // Each wing: a clear blade, a dark leading edge, a dark cell near the tip, a few veins.
  const wing = (wid: number) =>
    pane([
      { points: blade(len, wid, { at: 0.66, n: 9 }), color: kind.wing, alpha: 0.42 },
      { points: [[0, 0.0002], [len * 0.45, wid * 0.36], [len * 0.9, wid * 0.36], [len * 0.45, wid * 0.44]], color: '#4a4034', alpha: 0.85, y: 0.0001 },
      { points: [[len * 0.78, wid * 0.3], [len * 0.87, wid * 0.28], [len * 0.87, wid * 0.4], [len * 0.78, wid * 0.42]], color: '#3a2a1c', alpha: 0.95, y: 0.0002 },
      ...[-0.28, 0, 0.2].map((v) => ({ points: [[len * 0.03, 0], [len * 0.88, wid * v], [len * 0.88, wid * v + 0.00016]] as [number, number][], color: '#5a5044', alpha: 0.6, y: 0.0001 })),
      ...(kind.roots ? [{ points: [[0, 0.0004], [len * 0.2, wid * 0.32], [len * 0.17, -wid * 0.3], [0, -0.0004]] as [number, number][], color: '#3a2618', alpha: 0.85, y: 0.0003 }] : []),
    ]);
  const [fore, hind] = [wing(0.0072), wing(kind.slight ? 0.0066 : 0.0094)];
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const wings: THREE.Mesh[] = [];
  for (const z of [0.002, -0.0032]) {
    for (const s of [-1, 1]) {
      const w = new THREE.Mesh(z > 0 ? fore : hind, mat);
      w.position.set(s * T * 0.4, T * 0.95, z);
      if (s < 0) w.scale.x = -1;
      w.rotation.y = s * (z > 0 ? -0.12 : 0.18); // forewings swept a touch forward, hind back
      group.add(w);
      wings.push(w);
    }
  }
  group.scale.setScalar(SCALE);
  return { group, wings };
}

interface Dragonfly {
  kind: Kind;
  group: THREE.Group;
  wings: THREE.Mesh[];
  body: number;
  pos: THREE.Vector3;
  from: THREE.Vector3;
  to: THREE.Vector3;
  t: number;
  dur: number;
  hover: number;
  yaw: number;
  /** Dipping to touch the water at the end of this dart. */
  dip: boolean;
  /** Landing on a flower at the end of this dart (and resting there, wings still). */
  perched: boolean;
  leaving: boolean;
  phase: number;
}

/** What the dragonflies need to know about the ponds. */
export interface PondAir {
  /** Ids of ponds that are full of water. */
  bodies(): number[];
  /** A random point on the water of `body` (y = the water level), or null if it's gone. */
  pointOn(body: number, rng: () => number): THREE.Vector3 | null;
  ripple(x: number, z: number, strength: number): void;
  /** Somewhere to land: the top of an open iris, lotus or other water flower (null: none). */
  perch?(rng: () => number): THREE.Vector3 | null;
}

/**
 * Dragonflies patrolling the ponds: they hang in the air, then dart off in a blink to a new
 * spot, now and then dipping down to touch the water and leave a ring. One or two per pond.
 */
export class Dragonflies {
  readonly group = new THREE.Group();
  private readonly flies: Dragonfly[] = [];
  private readonly rng = createRng(31337);
  private spawnIn = 3;
  /** How active they are right now (0 at night or in heavy rain … 1), set from the time and weather. */
  activity = 1;

  private time = 0;

  constructor(
    private readonly ponds: PondAir,
  ) {
    this.group.add(rehearse(build(KINDS[0]).group));
  }

  private aim(f: Dragonfly) {
    const p = this.activity > 0.4 ? this.ponds.pointOn(f.body, this.rng) : null;
    if (!p) {
      f.leaving = true;
      f.to.copy(f.pos).add(new THREE.Vector3((this.rng() - 0.5) * 16, 5, (this.rng() - 0.5) * 16));
    } else {
      f.dip = this.rng() < 0.25;
      f.to.copy(p).setY(p.y + (f.dip ? 0.02 : lerp(0.3, 0.75, this.rng())));
      // Now and then, a rest on a flower instead.
      const rest = !f.dip && this.rng() < 0.3 ? this.ponds.perch?.(this.rng) : null;
      f.perched = !!rest;
      if (rest) f.to.copy(rest).setY(rest.y + 0.025);
    }
    f.from.copy(f.pos);
    const d = f.from.distanceTo(f.to);
    f.dur = f.leaving ? 1.5 : Math.max(0.18, d / lerp(4, 7, this.rng()));
    f.t = 0;
    const dx = f.to.x - f.from.x;
    const dz = f.to.z - f.from.z;
    if (dx * dx + dz * dz > 1e-4) f.yaw = Math.atan2(dx, dz);
  }

  update(dt: number) {
    this.time += dt;
    const bodies = this.ponds.bodies();
    // One per pond, two at most.
    const want = this.activity > 0.4 ? Math.min(2, bodies.length) : 0;
    this.spawnIn -= dt;
    if (this.flies.filter((f) => !f.leaving).length < want && this.spawnIn <= 0) {
      this.spawnIn = lerp(4, 10, this.rng());
      const body = bodies[Math.floor(this.rng() * bodies.length)];
      const at = this.ponds.pointOn(body, this.rng);
      if (at) {
        const kind = KINDS[Math.floor(this.rng() * KINDS.length)];
        const { group, wings } = build(kind);
        const a = this.rng() * Math.PI * 2;
        const pos = at.clone().add(new THREE.Vector3(Math.cos(a) * 6, 3, Math.sin(a) * 6));
        group.position.copy(pos);
        this.group.add(group);
        const f: Dragonfly = { kind, group, wings, body, pos, from: new THREE.Vector3(), to: new THREE.Vector3(), t: 0, dur: 1, hover: 0, yaw: 0, dip: false, perched: false, leaving: false, phase: this.rng() * 50 };
        this.aim(f);
        f.dur = Math.max(f.dur, 1.2); // a calmer arrival
        this.flies.push(f);
      }
    }

    for (let i = this.flies.length - 1; i >= 0; i--) {
      const f = this.flies[i];
      const t = this.time + f.phase;
      if (f.hover > 0) {
        f.hover -= dt;
        // Hanging in the air, with the tiniest drift (or sitting quite still on a flower).
        if (f.perched) f.group.position.copy(f.to);
        else f.group.position.set(f.to.x + Math.sin(t * 1.7) * 0.02, f.to.y + Math.sin(t * 2.3) * 0.015, f.to.z + Math.cos(t * 1.3) * 0.02);
        f.pos.copy(f.group.position);
        if (f.hover <= 0) {
          f.perched = false;
          if (!f.leaving && (!bodies.includes(f.body) || this.rng() < 0.04 || this.flies.length > want + 1)) f.leaving = true;
          if (f.leaving) f.to.copy(f.pos).add(new THREE.Vector3((this.rng() - 0.5) * 16, 5, (this.rng() - 0.5) * 16));
          if (f.leaving) {
            f.from.copy(f.pos);
            f.dur = 1.5;
            f.t = 0;
            f.yaw = Math.atan2(f.to.x - f.from.x, f.to.z - f.from.z);
          } else this.aim(f);
        }
      } else {
        f.t = Math.min(1, f.t + dt / f.dur);
        // A dart: very quick off the mark, braking hard to stop dead.
        const e = 1 - (1 - f.t) ** 3;
        f.pos.lerpVectors(f.from, f.to, e);
        f.group.position.copy(f.pos);
        if (f.t >= 1) {
          if (f.leaving) {
            this.group.remove(f.group);
            this.flies.splice(i, 1);
            continue;
          }
          if (f.dip) {
            this.ponds.ripple(f.to.x, f.to.z, 0.35);
            f.dip = false;
            f.to.y += lerp(0.3, 0.6, this.rng()); // bounce back up off the water
            f.from.copy(f.pos);
            f.dur = 0.25;
            f.t = 0;
          } else f.hover = f.perched ? lerp(3, 8, this.rng()) : lerp(0.6, 3, this.rng());
        }
      }
      // Turn quickly to face the way it's going; nose down a touch when darting.
      let dy = f.yaw - f.group.rotation.y;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      f.group.rotation.y += dy * Math.min(1, dt * 18);
      f.group.rotation.x = f.hover > 0 ? 0.05 : 0.18;
      // Wings blur: fast, small beats, the two pairs out of step.
      for (let w = 0; w < 4; w++) {
        const side = w % 2 ? 1 : -1;
        // (Resting on a flower: wings held still, flat out.)
        const beat = f.perched && f.hover > 0 ? 0.04 : Math.sin(this.time * drawnTurn(figure('dragonfly', `beat:${f.kind.name}`)) - (w < 2 ? 0 : HIND)) * swing(figure('dragonfly', `stroke:${f.kind.name}`));
        f.wings[w].rotation.z = side * beat;
      }
    }
  }
}
