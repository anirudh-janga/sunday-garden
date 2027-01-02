import { type Skin, petalUV, skinOf, skinUV } from '../render/leafSkin';
import * as THREE from 'three';
import { lerp } from '../core/random';
import type { FlowerMesh } from './flowerMesh';

/**
 * The parts flowers are drawn from, shaped after photographs (`references/`): petals that curve
 * along their length and are cupped across it, with rounded, pointed, notched or toothed tips;
 * bells and funnels turned in one piece with lobes at the rim; domed discs; stamens; stems. All are
 * smoothly shaded. Each has a plainer form for far off.
 */

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const UP = V(0, 1, 0);
export const GOLD = 2.39996;
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const WHITE = new THREE.Color('#ffffff');
const colours = new Map<string, THREE.Color>();
export const colour = (c: string) => colours.get(c) ?? colours.set(c, new THREE.Color(c)).get(c)!;

/** What a plant is drawn with: the mesh, its own random numbers, its height, and whether this is its far-off shape. */
export interface Kit {
  m: FlowerMesh;
  rng: () => number;
  far: boolean;
  /** How finely it is drawn (1: fully; less: fewer, plainer pieces), so that every plant keeps within what a phone can draw. */
  q: number;
  h: number;
  /** The green of its stems and leaves. */
  stem: THREE.Color;
  leaf: THREE.Color;
}

/** Where a flower sits and which way it faces: `y` out of its face, `u` up the face, `x` to its right. */
export class Frame {
  readonly y: THREE.Vector3;
  readonly u: THREE.Vector3;
  readonly x: THREE.Vector3;
  constructor(readonly o: THREE.Vector3, face: THREE.Vector3, roll = 0) {
    this.y = face.clone().normalize();
    const up = Math.abs(this.y.y) > 0.985 ? V(0, 0, 1) : UP;
    this.u = up.clone().addScaledVector(this.y, -up.dot(this.y)).normalize();
    if (roll) this.u.applyAxisAngle(this.y, roll);
    this.x = V().crossVectors(this.u, this.y);
  }
  /** Outward across the face, `az` round from the right (a quarter turn is up). */
  out(az: number) {
    return this.x.clone().multiplyScalar(Math.cos(az)).addScaledVector(this.u, Math.sin(az));
  }
  /** The point `r` out at `az`, `y` forward of the face. */
  at(r: number, az: number, y = 0) {
    return this.o.clone().addScaledVector(this.x, r * Math.cos(az)).addScaledVector(this.u, r * Math.sin(az)).addScaledVector(this.y, y);
  }
  move(y: number) {
    return new Frame(this.o.clone().addScaledVector(this.y, y), this.y).like(this);
  }
  private like(f: Frame) {
    this.u.copy(f.u);
    this.x.copy(f.x);
    return this;
  }
}

/** How a surface is coloured: `[shade, edge, own]`. `edge` runs to the flower's second colour; `own` is a colour of its own, whatever the flower's. */
export type Paint = [number, number, THREE.Color?];
export interface Point { p: THREE.Vector3; n: THREE.Vector3; c: Paint; /** Where it is on the sheet of photographed petals. */ uv?: [number, number] }
export interface Hinge { hinge?: THREE.Vector3; axis?: THREE.Vector3; close?: number; petal?: boolean; color?: THREE.Color }

/** One smoothly shaded triangle. */
export function tri(k: Kit, a: Point, b: Point, c: Point, o: Hinge) {
  const petal = o.petal ?? true;
  // (Petals are thin: one that hangs face down still glows with the light from above.)
  if (petal) for (const v of [a, b, c]) if (v.n.y < 0) v.n = v.n.clone().setY(v.n.y * -0.6).normalize();
  k.m.tri(a.p, b.p, c.p, { color: o.color ?? WHITE, petal, n: a.n, ns: [a.n, b.n, c.n], shade: [a.c[0], b.c[0], c.c[0]], edge: [a.c[1], b.c[1], c.c[1]], own: petal ? [a.c[2], b.c[2], c.c[2]] : undefined, uvs: a.uv && b.uv && c.uv ? [a.uv, b.uv, c.uv] : undefined, hinge: o.hinge, axis: o.axis, close: o.close });
}

export type Tip = 'round' | 'point' | 'notch' | 'blunt' | 'teeth';
export interface PetalShape {
  len: number;
  wid: number;
  /** The angle from the flower's axis at its base … */
  a0: number;
  /** … and at its tip (more than a0: it curls back; less: it curls in). */
  a1?: number;
  tip?: Tip;
  /** How far its sides are raised (or, below zero, folded back). */
  cup?: number;
  /** Start this far out from the axis, and this far forward. */
  r?: number;
  y?: number;
  shade?: [number, number];
  /** How much of the second colour at the base and at the tip. */
  edge?: [number, number];
  /** A colour of its own at the base, reaching this far along (0…1). */
  eye?: [string, number];
  /** All of it in a colour of its own. */
  own?: string;
  /** The very tip in a colour of its own. */
  tipC?: string;
  /** A stripe down the middle, in its own colour. */
  stripe?: string;
  /** Narrowed to a claw at the base (0…1: how wide it still is there). */
  base?: number;
  /** Ruffled: how far its edges wander. */
  wavy?: number;
  /** A single sheet with no fold down the middle: for petals by the dozen. */
  plain?: boolean;
  /** How tightly it shuts in the bud: the angle it closes to. */
  bud?: number;
  /** A quarter-turn or less of twist toward the tip. */
  twist?: number;
}

/** How wide a petal is along its length, for each kind of tip: [how far along, how wide]. The last is followed by the tip itself. */
const OUTLINE: Record<Tip, [number, number][]> = {
  round: [[0, 1], [0.42, 0.86], [0.8, 0.92]],
  point: [[0, 1], [0.4, 0.96], [0.76, 0.58]],
  notch: [[0, 1], [0.45, 0.84], [0.8, 1]],
  blunt: [[0, 1], [0.45, 0.88], [0.86, 0.95]],
  teeth: [[0, 1], [0.42, 0.8], [0.78, 1]],
};

/** One petal, in the plant's colour. */
export function petal(k: Kit, F: Frame, az: number, o: PetalShape) {
  const { len, a0 } = o;
  const a1 = o.a1 ?? a0;
  const half = o.wid / 2;
  const tip = o.tip ?? 'round';
  const out = F.out(az);
  const side = F.out(az + Math.PI / 2);
  const hinge = F.at(o.r ?? 0, az, o.y ?? 0);
  const [s0, s1] = o.shade ?? [0.74, 1];
  const [e0, e1] = o.edge ?? [0, 1];
  const cup = o.cup ?? 0.12;
  const eye = o.eye ? colour(o.eye[0]) : undefined;
  const all = o.own ? colour(o.own) : undefined;
  const tipC = o.tipC ? colour(o.tipC) : undefined;
  const stripe = o.stripe ? colour(o.stripe) : undefined;
  const ph = o.wavy ? k.rng() * 6 : 0;
  // Along the middle: the angle turns steadily from base to tip.
  const da = a1 - a0;
  const line = (t: number) => {
    if (Math.abs(da) < 0.02) return [Math.sin(a0) * t, Math.cos(a0) * t];
    return [(Math.cos(a0) - Math.cos(a0 + da * t)) / da, (Math.sin(a0 + da * t) - Math.sin(a0)) / da];
  };
  const slim = o.len > o.wid * 2.6;
  // How wide it is there, so that the veins of the photograph spread with it.
  const widthAt = (t: number) => {
    const at = OUTLINE[tip];
    const i = Math.max(1, at.findIndex(([x]) => x >= t));
    if (t >= at[at.length - 1][0]) return 1;
    const [[x0, y0], [x1, y1]] = [i === 1 ? [0, o.base ?? 0.3] : at[i - 1], at[i]];
    return lerp(y0, y1, (t - x0) / (x1 - x0));
  };
  const at = (t: number, w: number): Point => {
    const a = a0 + da * t;
    const [r, y] = line(t);
    const nrm = out.clone().multiplyScalar(-Math.cos(a)).addScaledVector(F.y, Math.sin(a));
    const s = o.twist ? side.clone().applyAxisAngle(out.clone().multiplyScalar(Math.sin(a)).addScaledVector(F.y, Math.cos(a)), o.twist * t) : side;
    const lift = cup * w * w * half * (o.wavy ? 1 : Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5)) + (o.wavy ? Math.sin(t * 9 + w * 4 + ph) * o.wavy * half * Math.abs(w) * t : 0);
    const p = hinge.clone().addScaledVector(out, r * len).addScaledVector(F.y, y * len).addScaledVector(s, w * half).addScaledVector(nrm, lift);
    const n = nrm.clone().addScaledVector(side, -w * (0.35 + cup)).normalize();
    const own = all ?? (tipC && t > 0.85 ? tipC : eye && t < o.eye![1] ? eye : stripe && Math.abs(w) < 0.01 && t < 0.9 ? stripe : undefined);
    return { p, n, c: [lerp(s0, s1, Math.pow(t, 0.7)) * (1 - 0.05 * Math.abs(w)), clamp(lerp(e0, e1, Math.pow(t, 1.5))), own], uv: petalUV(slim, t, w / Math.max(0.05, widthAt(t))) };
  };
  const axis = V().crossVectors(out, F.y).normalize();
  const h: Hinge = { hinge, axis, close: Math.max(0, (a0 * 0.6 + a1 * 0.4) - (o.bud ?? 0.1)) };
  let rows = OUTLINE[tip];
  const wide = (i: number) => (i === 0 ? (o.base ?? 0.3) : rows[i][1]);
  if (k.far) rows = [rows[0], [0.7, 1]];
  else if (o.eye) rows = [rows[0], [o.eye[1], lerp(o.base ?? 0.3, rows[1][1], Math.min(1, o.eye[1] / rows[1][0]))], ...rows.slice(o.eye[1] > 0.3 ? 2 : 1)];
  const plain = k.far || o.plain || (k.q < 0.8 && !stripe);
  for (let i = 0; i + 1 < rows.length; i++) {
    const [t0, t1] = [rows[i][0], rows[i + 1][0]];
    const [w0, w1] = [wide(i), wide(i + 1)];
    const [l0, r0, l1, r1] = [at(t0, -w0), at(t0, w0), at(t1, -w1), at(t1, w1)];
    if (plain) {
      tri(k, l0, l1, r1, h);
      tri(k, l0, r1, r0, h);
    } else {
      const [c0, c1] = [at(t0, 0), at(t1, 0)];
      tri(k, l0, l1, c1, h);
      tri(k, l0, c1, c0, h);
      tri(k, c0, c1, r1, h);
      tri(k, c0, r1, r0, h);
    }
  }
  // The tip.
  const tl = rows[rows.length - 1][0];
  const wl = wide(rows.length - 1);
  const [l, r] = [at(tl, -wl), at(tl, wl)];
  if (k.far) return void tri(k, l, at(1, 0), r, h);
  const c = at(tl, 0);
  const fan = (pts: Point[], split: number) => {
    for (let i = 0; i + 1 < pts.length; i++) tri(k, i < split ? l : r, pts[i], pts[i + 1], h);
    if (split > 0 && split < pts.length - 1) tri(k, l, pts[split], r, h);
  };
  if (tip === 'point') {
    if (plain) tri(k, l, at(1, 0), r, h);
    else {
      tri(k, l, at(1, 0), c, h);
      tri(k, c, at(1, 0), r, h);
    }
  } else if (tip === 'round') {
    if (plain) fan([at(1, -0.42), at(1, 0.42)], 1);
    if (plain) tri(k, l, at(1, 0.42), r, h);
    else fan([at(0.96, -0.5), at(1, 0), at(0.96, 0.5)], 1);
    if (!plain) tri(k, l, r, c, h);
  } else if (tip === 'notch') {
    const mid = at(0.88, 0);
    tri(k, l, at(1, -0.55), mid, h);
    tri(k, mid, at(1, 0.55), r, h);
    tri(k, l, mid, r, h);
  } else if (tip === 'blunt') {
    const [a, b] = [at(1, -0.7), at(1, 0.7)];
    tri(k, l, a, b, h);
    tri(k, l, b, r, h);
  } else {
    // Three teeth.
    const [d0, d1] = [at(0.86, -0.36), at(0.86, 0.36)];
    tri(k, l, at(0.98, -0.72), d0, h);
    tri(k, l, d0, c, h);
    tri(k, d0, at(1, 0), d1, h);
    tri(k, d0, d1, c, h);
    tri(k, c, d1, r, h);
    tri(k, d1, at(0.98, 0.72), r, h);
  }
}

export interface RingShape extends PetalShape {
  n: number;
  /** Which way the first petal points. */
  from?: number;
  /** How uneven they are (0…1). */
  uneven?: number;
}
/** Petals in a ring. */
export function ring(k: Kit, F: Frame, o: RingShape) {
  const few = k.q < 0.55 && o.n > 7 ? 0.8 : 1;
  const n = k.far ? Math.max(Math.min(o.n, 4), Math.round(o.n * few * (o.n > 9 ? 0.45 : 0.75))) : Math.round(o.n * few);
  const wid = o.wid * (n < o.n ? Math.min(2, (o.n / n) * 1.05) : 1);
  const from = o.from ?? k.rng() * Math.PI * 2;
  const u = o.uneven ?? 1;
  for (let i = 0; i < n; i++) {
    const j = () => (k.rng() - 0.5) * u;
    const da = j() * 0.14;
    petal(k, F, from + (i / n) * Math.PI * 2 + (j() * 0.9) / Math.max(5, n), { ...o, wid: wid * (1 + j() * 0.16), len: o.len * (1 + j() * 0.16), a0: o.a0 + da, a1: (o.a1 ?? o.a0) + da + j() * 0.16 });
  }
}

/** Petals spiralling in to a full heart, outermost first: `a` runs from the outer petals' angle to the inner ones'. */
export function whorls(k: Kit, F: Frame, o: Omit<PetalShape, 'a0' | 'a1'> & { n: number; a: [number, number]; curl?: number; small?: number; /** Below 1: more of its petals stand up in the middle. */ fill?: number; r0?: number; rise?: number }) {
  const n = Math.ceil(k.far ? Math.min(12, o.n * 0.3) * k.q : o.n * k.q);
  const big = Math.min(1.9, Math.pow(o.n / n, 0.55));
  const from = k.rng() * 6;
  for (let i = 0; i < n; i++) {
    const f = i / Math.max(1, n - 1);
    // (Spread evenly over the ball that the petals make.)
    const a = Math.acos(lerp(Math.cos(o.a[0]), Math.cos(o.a[1]), Math.pow(f, o.fill ?? 1))) + (k.rng() - 0.5) * 0.12;
    const size = lerp(1, o.small ?? 0.5, f) * (1 + (k.rng() - 0.5) * 0.14);
    petal(k, F, from + i * GOLD, { ...o, len: o.len * size, wid: o.wid * size * big, a0: a, a1: a + (o.curl ?? -0.3), r: (o.r0 ?? 0.08) * o.len * (1 - f), y: (o.y ?? 0) + f * (o.rise ?? 0.15) * o.len });
  }
}

export interface TurnedShape {
  /** From base to rim, each [radius, forward, lobe]: `lobe` is how far the rim runs out at each lobe and in between them. */
  profile: [number, number, number?][];
  lobes?: number;
  sides?: number;
  /** Colour along it: base to rim. */
  shade?: [number, number];
  edge?: [number, number];
  /** A colour of its own (not the flower's); or, with `eye`, only up to that step of the profile. */
  own?: string;
  eye?: number;
  /** The rim in a colour of its own. */
  rim?: string;
  /** Seen from outside (a bell, a bud, a pod), not into its mouth. */
  outside?: boolean;
  /** Which way the first lobe points. */
  from?: number;
  /** A shape with a fixed colour that is no petal: doesn't swell with the bloom. */
  solid?: string | THREE.Color;
  hinge?: THREE.Vector3;
  /** Pointed lobes are sharp; otherwise they are broad. */
  sharp?: boolean;
}
/** Something turned about the flower's axis: a bell, a funnel, a dome, a bud, a pod. */
export function turned(k: Kit, F: Frame, o: TurnedShape) {
  const lobes = o.lobes && k.q < 0.7 && o.lobes > 5 ? 4 : (o.lobes ?? 0);
  const sides = o.sides ?? (lobes ? lobes * (k.far || k.q < 0.4 ? 1 : 2) : k.far ? 4 : k.q < 0.7 ? 6 : 7);
  let prof = o.profile;
  if ((k.far || k.q < 0.45) && prof.length > 3) prof = [prof[0], prof[Math.floor(prof.length / 2)], prof[prof.length - 1]];
  if (k.far && k.q < 0.5 && prof.length > 2) prof = prof[prof.length - 1][0] > 1e-5 ? [prof[0], prof[prof.length - 1]] : prof.slice(1);
  const from = o.from ?? 0;
  const [s0, s1] = o.shade ?? [0.78, 1];
  const [e0, e1] = o.edge ?? [0, 0];
  const own = o.own ? colour(o.own) : undefined;
  const rim = o.rim ? colour(o.rim) : undefined;
  const L = prof.length - 1;
  const slope = prof.map((_, i) => {
    const a = prof[Math.max(0, i - 1)];
    const b = prof[Math.min(L, i + 1)];
    const v = new THREE.Vector2(b[0] - a[0], b[1] - a[1]);
    return v.lengthSq() ? v.normalize() : new THREE.Vector2(0, 1);
  });
  const point = (i: number, j: number): Point => {
    const az = from + (j / sides) * Math.PI * 2;
    const [r, y, lobe = 0] = prof[i];
    const reach = lobes && !k.far ? (j % 2 ? -lobe * (o.sharp ? 1 : 0.6) : lobe) : 0;
    const t = slope[i];
    const n = F.out(az).multiplyScalar(t.y).addScaledVector(F.y, -t.x);
    if (!o.outside) n.negate();
    return { p: F.at(Math.max(0, r + t.x * reach), az, y + t.y * reach), n, c: [lerp(s0, s1, i / L) * (reach < 0 ? 0.93 : 1), lerp(e0, e1, i / L), i === L && rim ? rim : o.eye === undefined || i <= o.eye ? own : undefined] };
  };
  const h: Hinge = o.solid ? { petal: false, color: typeof o.solid === 'string' ? colour(o.solid) : o.solid } : { hinge: o.hinge ?? F.o };
  for (let i = 0; i < L; i++) {
    for (let j = 0; j < sides; j++) {
      const [a, b, c, d] = [point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)];
      if (prof[i + 1][0] > 1e-5) tri(k, a, b, c, h);
      else tri(k, a, b, d, h);
      if (prof[i][0] > 1e-5 && prof[i + 1][0] > 1e-5) tri(k, a, c, d, h);
    }
  }
}

/** A dome or ball studded all over with tiny buds or florets: every other corner stands out and catches the light. `from` and `to` are how far round it runs (0: the middle of its face; π: the back). */
export function studded(k: Kit, F: Frame, r: number, high: number, c: string | null, o: { top?: string; to?: number; y?: number; rows?: number; sides?: number; deep?: number; shade?: [number, number]; dark?: number; hinge?: THREE.Vector3; edge?: number } = {}) {
  const fine = k.far ? 0.5 : Math.sqrt(Math.max(0.45, k.q));
  const sides = Math.max(4, Math.round(((o.sides ?? 12) * fine) / 2) * 2);
  const rows = Math.max(2, Math.round((o.rows ?? 4) * fine));
  const to = o.to ?? 1.75;
  const deep = k.far ? 0 : (o.deep ?? 0.12);
  const [s0, s1] = o.shade ?? [0.72, 1.1];
  const [rim, top] = [c ? colour(c) : null, o.top ? colour(o.top) : c ? colour(c) : null];
  const h: Hinge = c ? { petal: false } : { hinge: o.hinge ?? F.o };
  const at = (i: number, j: number): Point => {
    const f = i / rows;
    const a = f * to;
    const up = (i + j) % 2 && i ? 1 : -1;
    const az = (j / sides) * Math.PI * 2;
    const g = 1 + deep * up * 0.5;
    const n = F.y.clone().multiplyScalar(Math.cos(a) / high).addScaledVector(F.out(az), Math.sin(a) / r).normalize();
    return { p: F.at(Math.sin(a) * r * g, az, (o.y ?? 0) + Math.cos(a) * high * g), n, c: [lerp(s1, s0, f) * (1 + up * (o.dark ?? 0.16)), o.edge ?? 0] };
  };
  for (let i = 0; i < rows; i++) {
    const col = rim && top ? top.clone().lerp(rim, clamp(((i + 0.5) / rows) * 1.6 - 0.3)) : undefined;
    const hh = { ...h, color: col };
    for (let j = 0; j < sides; j++) {
      const [a, b, d, e] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      // (Joined through the low corners, so the raised ones read as separate buds.)
      if (i && (i + j) % 2) {
        tri(k, a, b, e, hh);
        tri(k, b, d, e, hh);
      } else {
        tri(k, a, b, d, hh);
        if (i) tri(k, a, d, e, hh);
      }
    }
  }
}
/** The disc of a daisy, the button of an anemone. */
export function disc(k: Kit, F: Frame, r: number, high: number, c: string, o: { top?: string; dots?: number; dot?: string; y?: number; sides?: number } = {}) {
  studded(k, F, r, high, c, { top: o.top, y: o.y, sides: o.sides ?? 11, rows: 4, to: 1.7, deep: 0.1, dark: 0.13 });
  const n = k.far ? 0 : Math.round((o.dots ?? 0) * k.q * 0.7);
  for (let i = 0; i < n; i++) {
    const f = Math.sqrt((i + 0.6) / n);
    const a = f * 1.25;
    speck(k, F.at(Math.sin(a) * r, i * GOLD, (o.y ?? 0) + Math.cos(a) * high), F.y.clone().addScaledVector(F.out(i * GOLD), f), r * 0.1, o.dot ?? c);
  }
}

/** A grain standing off a surface, in its own colour. */
export function speck(k: Kit, p: THREE.Vector3, up: THREE.Vector3, r: number, c: string) {
  const F = new Frame(p, up, k.rng() * 6);
  const tip: Point = { p: F.at(0, 0, r * 0.7), n: F.y, c: [1.15, 0] };
  const a = [0, 1, 2].map((i): Point => ({ p: F.at(r, i * 2.094), n: F.out(i * 2.094).multiplyScalar(0.8).add(F.y).normalize(), c: [0.86, 0] }));
  for (let i = 0; i < 3; i++) tri(k, a[i], a[(i + 1) % 3], tip, { petal: false, color: colour(c) });
}

/** A thread from `a` to `b`, thickest in the middle of its length when `belly`. */
export function thread(k: Kit, a: THREE.Vector3, b: THREE.Vector3, w: number, c: string | THREE.Color | null, o: { edge?: [number, number]; hinge?: THREE.Vector3; shade?: [number, number]; face?: THREE.Vector3 } = {}) {
  const d = V().subVectors(b, a);
  const s = V().crossVectors(d, o.face ?? (Math.abs(d.y) > d.length() * 0.8 ? V(0.7, 0, 0.7) : UP)).normalize();
  const n = V().crossVectors(s, d).normalize();
  if (n.y < 0) n.negate();
  const [s0, s1] = o.shade ?? [0.85, 1.05];
  const [e0, e1] = o.edge ?? [0, 0];
  const P = (p: THREE.Vector3, sh: number, e: number): Point => ({ p, n, c: [sh, e] });
  const col = typeof c === 'string' ? colour(c) : c;
  tri(k, P(a.clone().addScaledVector(s, -w), s0, e0), P(b, s1, e1), P(a.clone().addScaledVector(s, w), s0, e0), col ? { petal: false, color: col } : { hinge: o.hinge ?? a });
}

/** Stamens: threads standing from the heart, each with an anther at its tip. `spread` is how far they lean out at the edge. */
export function stamens(k: Kit, F: Frame, o: { n: number; len: number; spread: number; c: string | null; tip?: string; r?: number; y?: number; size?: number; w?: number; inner?: number; curve?: number }) {
  const n = k.far ? Math.min(5, Math.ceil(o.n * 0.25 * k.q)) : Math.ceil(o.n * k.q);
  const w = (o.w ?? 0.05) * o.len * (k.far ? 2.4 : 1);
  for (let i = 0; i < n; i++) {
    const f = o.inner === undefined ? 1 : lerp(o.inner, 1, Math.sqrt((i + 0.5) / n));
    const az = o.inner === undefined ? (i / n) * Math.PI * 2 + (k.rng() - 0.5) * 0.3 : i * GOLD;
    const a = o.spread * f;
    const len = o.len * lerp(0.86, 1.1, k.rng());
    const from = F.at((o.r ?? 0) * f, az, o.y ?? 0);
    const mid = from.clone().addScaledVector(F.y, Math.cos(a) * len * 0.55).addScaledVector(F.out(az), Math.sin(a) * len * 0.55);
    const b = a + (o.curve ?? 0);
    const end = mid.clone().addScaledVector(F.y, Math.cos(b) * len * 0.45).addScaledVector(F.out(az), Math.sin(b) * len * 0.45);
    if (o.curve && !k.far) {
      thread(k, from, mid.clone().lerp(end, 0.1), w, o.c, { hinge: F.o });
      thread(k, mid, end, w * 0.8, o.c, { hinge: F.o });
    } else thread(k, from, end, w, o.c, { hinge: F.o });
    if (o.tip && !k.far) {
      const s = (o.size ?? 0.14) * o.len;
      const t = F.out(az + Math.PI / 2);
      const l = F.out(az).multiplyScalar(0.7).addScaledVector(F.y, 0.7);
      const nn = F.y.clone();
      const P = (p: THREE.Vector3, sh: number): Point => ({ p, n: nn, c: [sh, 0] });
      const [p0, p1, p2, p3] = [P(end.clone().addScaledVector(t, -s), 0.9), P(end.clone().addScaledVector(l, s * 0.45), 1.12), P(end.clone().addScaledVector(t, s), 0.9), P(end.clone().addScaledVector(l, -s * 0.45), 0.86)];
      tri(k, p0, p1, p2, { petal: false, color: colour(o.tip) });
      tri(k, p0, p2, p3, { petal: false, color: colour(o.tip) });
    }
  }
}

export interface FloretShape {
  /** Keeps its rounded petals however plainly the plant is drawn. */
  full?: boolean;
  n: number;
  r: number;
  /** How wide each petal is for its length. */
  w?: number;
  /** The angle from the axis its petals open to. */
  a?: number;
  eye?: string;
  /** How big the eye is for the flower. */
  eyeR?: number;
  tip?: 'round' | 'point' | 'notch';
  edge?: [number, number];
  from?: number;
  shade?: [number, number];
}
/** A tiny flower of a head: a flat star or saucer of a few petals with an eye. */
export function floret(k: Kit, F: Frame, o: FloretShape) {
  const n = k.far ? Math.min(3, o.n) : o.n;
  const r = o.r * (k.far ? 1.2 : 1);
  const a = o.a ?? 1.4;
  const half = (o.w ?? 0.8) * r * 0.5 * (k.far ? o.n / n : 1);
  const from = o.from ?? k.rng() * 6;
  const [e0, e1] = o.edge ?? [0, 0];
  const [s0, s1] = o.shade ?? [0.8, 1];
  const heart: Point = { p: F.o, n: F.y, c: [s0, e0] };
  const h: Hinge = { hinge: F.o };
  for (let i = 0; i < n; i++) {
    const az = from + (i / n) * Math.PI * 2;
    const [out, s] = [F.out(az), F.out(az + Math.PI / 2)];
    const nn = F.y.clone().addScaledVector(out, -0.35 * Math.cos(a)).normalize();
    const P = (l: number, w: number): Point => ({ p: F.o.clone().addScaledVector(out, Math.sin(a) * l * r).addScaledVector(F.y, Math.cos(a) * l * r).addScaledVector(s, w * half), n: nn.clone().addScaledVector(s, -w * 0.25).normalize(), c: [lerp(s0, s1, l), lerp(e0, e1, l)] });
    if (o.tip === 'point' && (o.w ?? 0.8) < 0.5) tri(k, P(0.3, -1), P(1, 0), P(0.3, 1), h);
    else if (!k.far && k.q < 0.62 && !o.full && o.tip !== 'point') {
      const [l, rr] = [P(0.95, -1), P(0.95, 1)];
      l.n = rr.n = nn;
      tri(k, heart, l, rr, h);
    }
    else if (o.tip === 'point' || (k.far && o.tip !== 'round')) {
      tri(k, heart, P(0.45, -1), P(1, 0), h);
      tri(k, heart, P(1, 0), P(0.45, 1), h);
    } else if (o.tip === 'notch') {
      tri(k, heart, P(1, -0.9), P(0.86, 0), h);
      tri(k, heart, P(0.86, 0), P(1, 0.9), h);
    } else {
      tri(k, heart, P(0.68, -1), P(1, -0.32), h);
      tri(k, heart, P(1, -0.32), P(0.68, 1), h);
    }
  }
  if (o.eye && !k.far) speck(k, F.o.clone().addScaledVector(F.y, r * 0.05), F.y, r * (o.eyeR ?? 0.17), o.eye);
}

/** A stem through points, tapering, four-sided and smoothly shaded. */
export function cane(k: Kit, pts: THREE.Vector3[], r0: number, r1: number, c: THREE.Color = k.stem, headWind = false) {
  if (k.far && pts.length > 4) pts = [pts[0], pts[Math.floor(pts.length / 2)], pts[pts.length - 1]];
  const sides = k.far || k.q < 0.8 ? 3 : 4;
  const L = pts.length - 1;
  const rings = pts.map((p, i) => {
    const d = V().subVectors(pts[Math.min(L, i + 1)], pts[Math.max(0, i - 1)]);
    const F = new Frame(p, d.lengthSq() ? d : UP);
    const r = lerp(r0, r1, i / L) * (k.far ? 1.25 : 1);
    return Array.from({ length: sides + 1 }, (_, j): Point => ({ p: F.at(r, (j / sides) * Math.PI * 2), n: F.out((j / sides) * Math.PI * 2), c: [lerp(0.86, 1.04, i / L), 0] }));
  });
  for (let i = 0; i < L; i++)
    for (let j = 0; j < sides; j++) {
      const first = k.m.glow.length;
      tri(k, rings[i][j], rings[i + 1][j], rings[i + 1][j + 1], { petal: false, color: c });
      tri(k, rings[i][j], rings[i + 1][j + 1], rings[i][j + 1], { petal: false, color: c });
      // Reuse the glow channel: -2 pins the root, +2 joins the tip to the bloom's wind response.
      if (headWind && i === 0) for (const corner of [0, 3, 5]) k.m.glow[first + corner] -= 2;
      if (headWind && i === L - 1) for (const corner of [1, 2, 4]) k.m.glow[first + corner] += 2;
    }
}
/** A thin stalk: one flat ribbon seen from most sides. */
export function stalk(k: Kit, a: THREE.Vector3, b: THREE.Vector3, w: number, c: THREE.Color = k.stem) {
  const d = V().subVectors(b, a);
  if (d.lengthSq() < 1e-12) return;
  if (w < 0.0013) return thread(k, a, b, w * 1.3, c);
  const F = new Frame(a, d);
  const P = (p: THREE.Vector3, az: number, r: number): Point => ({ p: p.clone().addScaledVector(F.out(az), r), n: F.out(az), c: [0.95, 0] });
  if (k.far && k.q < 0.7) return;
  if (k.far) return void tri(k, P(a, 0.8, w * 1.6), P(b, 0.8, w), P(a, 3.9, w * 1.6), { petal: false, color: c });
  for (let j = 0; j < 3; j++) {
    const [z0, z1] = [j * 2.094, (j + 1) * 2.094];
    tri(k, P(a, z0, w), P(b, z0, w * 0.8), P(b, z1, w * 0.8), { petal: false, color: c });
    if (w > 0.0022) tri(k, P(a, z0, w), P(b, z1, w * 0.8), P(a, z1, w), { petal: false, color: c });
  }
}

/** The green cup of pointed sepals behind a flower. */
export function calyx(k: Kit, F: Frame, o: { n?: number; len: number; wid: number; a?: number; a1?: number; r?: number; c?: string }) {
  if (k.far) return;
  if (k.q < 0.7) o = { ...o, n: Math.min(5, o.n ?? 5), wid: o.wid * 1.2 };
  const c = o.c ? colour(o.c) : k.leaf;
  const n = o.n ?? 5;
  const from = k.rng() * 6;
  const a = o.a ?? 1.5;
  for (let i = 0; i < n; i++) {
    const az = from + (i / n) * Math.PI * 2;
    const [out, s] = [F.out(az), F.out(az + Math.PI / 2)];
    const a1 = o.a1 ?? a;
    const nn = out.clone().multiplyScalar(-Math.cos(a)).addScaledVector(F.y, Math.sin(a));
    const b = F.at(o.r ?? 0, az, -o.len * 0.06);
    const mid = b.clone().addScaledVector(out, Math.sin(a) * o.len * 0.5).addScaledVector(F.y, Math.cos(a) * o.len * 0.5);
    const tip = mid.clone().addScaledVector(out, Math.sin(a1) * o.len * 0.5).addScaledVector(F.y, Math.cos(a1) * o.len * 0.5);
    const P = (p: THREE.Vector3, sh: number, w = 0): Point => ({ p: p.clone().addScaledVector(s, w * o.wid * 0.5), n: nn, c: [sh, 0] });
    tri(k, P(b, 0.8), P(mid, 0.95, -1), P(tip, 1.08), { petal: false, color: c });
    tri(k, P(b, 0.8), P(tip, 1.08), P(mid, 0.9, 1), { petal: false, color: c });
  }
}

/** A direction on a ball: the i-th of n spread evenly from the pole down to `polar` radians. */
export function ballDir(i: number, n: number, polar: number, phase = 0): THREE.Vector3 {
  const y = 1 - ((i + 0.5) / n) * (1 - Math.cos(polar));
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  return V(Math.cos(i * GOLD + phase) * r, y, Math.sin(i * GOLD + phase) * r);
}

/** A small flap: two triangles folded along the middle, from a point outward. For small petals, lips, buds and tufts. */
export function kite(k: Kit, p: THREE.Vector3, d: THREE.Vector3, len: number, wid: number, o: { up?: THREE.Vector3; c?: string | THREE.Color; own?: string; shade?: [number, number]; edge?: [number, number]; hinge?: THREE.Vector3; at?: number; fold?: number; bend?: number; skin?: Skin } = {}) {
  const u = o.up ?? UP;
  const s = V().crossVectors(d, u);
  if (s.lengthSq() < 1e-6) s.set(1, 0, 0);
  s.normalize();
  const n = V().crossVectors(s, d).normalize();
  const a = o.at ?? 0.6;
  const [s0, s1] = o.shade ?? [0.78, 1.05];
  const [e0, e1] = o.edge ?? [0, 0];
  const own = o.own ? colour(o.own) : undefined;
  const P = (t: number, w: number, lift: number): Point => ({ p: p.clone().addScaledVector(d, len * t).addScaledVector(s, (w * wid) / 2).addScaledVector(n, lift), n: n.clone().addScaledVector(s, w * -0.4).normalize(), c: [lerp(s0, s1, t), lerp(e0, e1, t), own], uv: o.skin && skinUV(o.skin, t, w) });
  const h: Hinge = o.c ? { petal: false, color: typeof o.c === 'string' ? colour(o.c) : o.c } : { hinge: o.hinge ?? p };
  const lift = (o.fold ?? 0.25) * wid * 0.5;
  const [b, tip, l, r] = [P(0, 0, 0), P(1, 0, (o.bend ?? 0) * len), P(a, -1, lift), P(a, 1, lift)];
  tri(k, b, l, tip, h);
  tri(k, b, tip, r, h);
}
/** A plump bud. */
export function bud(k: Kit, F: Frame, r: number, len: number, c?: string | THREE.Color, o: { edge?: number; shade?: [number, number] } = {}) {
  turned(k, F, { profile: [[r * 0.35, 0], [r, len * 0.42], [0, len]], sides: k.far ? 3 : 5, outside: true, solid: c, shade: o.shade ?? [0.75, 1], edge: [o.edge ?? 0, o.edge ?? 0] });
}

/** A broad leaf in four triangles: rounded along its sides and curving over. */
export function oval(k: Kit, p: THREE.Vector3, d: THREE.Vector3, len: number, half: number, o: { side?: THREE.Vector3; c?: string | THREE.Color; droop?: number; dark?: number; wide?: [number, number]; skin?: Skin } = {}) {
  const s = (o.side ?? V().crossVectors(d, UP)).clone().normalize();
  if (!s.lengthSq()) s.set(1, 0, 0);
  const n = V().crossVectors(s, d).normalize();
  if (n.y < 0) n.negate();
  const c = typeof o.c === 'string' ? colour(o.c) : (o.c ?? k.leaf);
  const g = o.droop ?? 0.25;
  const [w0, w1] = o.wide ?? [0.9, 0.95];
  const dk = o.dark ?? 1;
  const P = (t: number, w: number, sh: number): Point => ({ p: p.clone().addScaledVector(d, len * t).addScaledVector(UP, -g * len * t * t).addScaledVector(s, w * half), n: n.clone().addScaledVector(d, g * t * 1.4).addScaledVector(s, w * 0.4).normalize(), c: [sh * dk, 0], uv: skinUV(o.skin ?? skinOf('lance', k.m.parallel), t, w) });
  const [b, l0, r0, l1, r1, tip] = [P(0, 0, 0.72), P(0.3, -w0, 0.86), P(0.3, w0, 0.94), P(0.66, -w1, 0.95), P(0.66, w1, 1.04), P(1, 0, 1.08)];
  const h: Hinge = { petal: false, color: c };
  tri(k, b, l0, r0, h);
  tri(k, l0, l1, r1, h);
  tri(k, l0, r1, r0, h);
  tri(k, l1, tip, r1, h);
}
