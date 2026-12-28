import { Frame, GOLD, V, ballDir, bud, cane, colour, disc, floret, kite, petal, ring, speck, stalk, studded, thread, tri, turned, type Kit } from '../parts';
import { lerp } from '../../core/random';
import { arching, blade, cut, dir, spire, stalked, swords, tuft, upStem, type Bloom, type Leaves, type Study } from './habits';
import type * as THREE from 'three';

/** Torches, brushes, bracts, spathes and orchids: the big, bold, mostly hot-country flowers. */
const T = Math.PI / 2;

/** Slim tubes hanging or standing off a stem. `edge` runs from the first to the second colour up the spike. */
const tube = (len: number, r: number, o: { mouth?: number; tip?: string; hang?: string; e?: number } = {}): Bloom => (k, F, s, young) => {
  const e = o.e ?? young;
  const L = len * s * (1 - young * 0.25);
  turned(k, F, { profile: [[r * 0.55 * s, 0], [r * s, L * 0.45], [(o.mouth ?? 0.75) * r * s, L]], sides: 3, outside: true, shade: [0.72, 1.04], edge: [e, e] });
  if (o.tip && !k.far) speck(k, F.at(0, 0, L), F.y, r * 0.75 * s, o.tip);
  if (o.hang && !k.far && k.q > 0.75 && young < 0.6) thread(k, F.at(0, 0, L * 0.9), F.at(0, 0, L * 1.3), 0.0012 * s, o.hang);
};
/** A cylinder, cone or flame thick with fine threads: a banksia, a bottlebrush. */
interface Brush {
  n: number;
  len: number;
  /** How wide the bare core is, and how long the threads. */
  core: number;
  hair: number;
  coreC: string | null;
  tip?: string;
  w?: number;
  /** Degrees above level: at the foot and at the top. */
  rise?: [number, number];
  /** How the width runs up it. */
  shape?: (t: number) => number;
  edge?: [number, number];
  c?: string;
  rows?: number;
  dot?: number;
}
const brush = (o: Brush): Bloom => (k, F, s) => {
  const wide = o.shape ?? ((t: number) => Math.min(1, 0.75 + t) * (t > 0.85 ? 1 - (t - 0.85) * 3 : 1));
  const L = o.len * s;
  const core: [number, number][] = [0, 0.3, 0.75, 1].map((t) => [o.core * wide(t) * s * (t === 1 ? 0.55 : 1), t * L]);
  core.push([0, L * 1.02]);
  turned(k, F, { profile: core, sides: k.far ? 4 : 7, outside: true, solid: o.coreC ?? undefined, shade: [0.62, 0.8] });
  const n = Math.round((k.far ? Math.min(36, o.n * 0.3) : o.n) * Math.max(0.3, k.q));
  const grow = Math.min(k.far ? 3 : 2, Math.sqrt(o.n / n));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const row = o.rows ? Math.floor(t * o.rows) / o.rows + 0.5 / o.rows : t;
    const az = i * GOLD;
    const rise = ((o.rise?.[0] ?? 5) * (1 - t) + (o.rise?.[1] ?? 40) * t + (k.rng() - 0.5) * 14) * (Math.PI / 180);
    const p = F.at(o.core * wide(row) * 0.9 * s, az, row * L);
    const d = F.out(az).multiplyScalar(Math.cos(rise)).addScaledVector(F.y, Math.sin(rise));
    const l = o.hair * wide(t) * s * (0.88 + k.rng() * 0.24);
    const e = (o.edge?.[0] ?? 0) * (1 - t) + (o.edge?.[1] ?? 0) * t;
    kite(k, p, d, l, (o.w ?? 0.003) * grow * s, { up: F.y, at: 0.7, fold: 0, c: o.c, shade: [0.72, 1.12], edge: [e, Math.min(1, e + (o.edge ? (o.edge[1] || 0) * 0.6 : 0.4))], hinge: p });
    if (o.tip && !k.far && (k.q > 0.6 || i % 2)) speck(k, p.clone().addScaledVector(d, l), d, (o.dot ?? 0.0022) * grow * s, o.tip);
  }
};
/** Pointed bracts, row upon row: `[how many, length, width, angle at foot, angle at tip, height, how much of the second colour]`. */
type Row = [number, number, number, number, number, number, number?];
const bracts = (rows: Row[], o: { wavy?: number; stripe?: string; shade?: [number, number]; cup?: number; base?: number } = {}) => (k: Kit, F: Frame, s: number) =>
  rows.forEach(([n, len, wid, a0, a1, y, e], i) => ring(k, F.move(y * s), { n: k.far ? Math.max(4, Math.ceil(n * 0.7)) : k.q < 0.5 && n > 7 ? n - 2 : n, len: len * s, wid: wid * s, a0, a1, tip: 'point', from: i * 0.7, plain: !o.stripe && i > 1, base: o.base ?? 0.5, cup: o.cup ?? 0.35, stripe: o.stripe, wavy: o.wavy, edge: e === undefined ? [0, 0.3] : [e, e], uneven: 0.7, r: 0.004 * s, shade: o.shade }));

/** An orchid's flower: three sepals, two petals, a lip. */
interface Orchid {
  sepal: [number, number, ('round' | 'point')?];
  wing: [number, number, ('round' | 'point')?];
  /** How far the side sepals and the petals stand from straight up. */
  low?: number;
  high?: number;
  a?: number;
  lip: [number, number, string];
  lipOut?: [number, number];
  throat?: string;
  freckles?: string;
  wavy?: number;
  hood?: number;
  sepalC?: string;
  net?: string;
}
const orchid = (o: Orchid): Bloom => (k, F, s, young) => {
  if (young > 0.6) return bud(k, F, 0.0075 * s, 0.02 * s);
  const a = o.a ?? 1.42;
  const part = (az: number, [len, wid, tip]: [number, number, ('round' | 'point')?], y: number, lean = 0, own?: string) => petal(k, F, az, { len: len * s, wid: wid * s, a0: a - 0.15 - lean, a1: a + 0.08 - lean, tip: tip ?? 'round', base: 0.35, y, wavy: o.wavy, own, edge: [0, 0.35], shade: [0.78, 1.03], plain: k.q < 0.6 });
  part(T, o.sepal, 0, o.hood ?? 0, o.sepalC);
  for (const d of [-1, 1]) part(T + d * (o.low ?? 2.25), o.sepal, 0, 0, o.sepalC);
  for (const d of [-1, 1]) part(T + d * (o.high ?? 1.12), o.wing, 0.002 * s, o.hood ?? 0);
  // The lip: two little wings held up round the column, and a tongue hanging out.
  const [ll, lw, lc] = o.lip;
  petal(k, F, -T, { len: ll * s, wid: lw * s, a0: o.lipOut?.[0] ?? 0.7, a1: o.lipOut?.[1] ?? 2, tip: 'notch', own: lc, base: 0.45, cup: 0.45, y: 0.003 * s, wavy: 0.2, plain: k.q < 0.6 });
  if (k.far) return;
  for (const d of [-1, 1]) kite(k, F.at(0.002 * s, -T + d, 0.003 * s), F.out(-T + d * 1.35).multiplyScalar(0.55).addScaledVector(F.y, 0.85).normalize(), ll * 0.5 * s, lw * 0.4 * s, { up: F.y, c: lc, at: 0.55 });
  kite(k, F.at(0, 0, 0.002 * s), F.out(T).multiplyScalar(0.35).addScaledVector(F.y, 1).normalize(), ll * 0.42 * s, 0.008 * s, { up: F.out(-T), c: '#f4eef2' });
  if (o.throat) speck(k, F.at(ll * 0.24 * s, -T, 0.013 * s), F.y.clone().add(F.out(T)), 0.005 * s, o.throat);
  if (o.freckles) for (let i = 0; i < 7; i++) speck(k, F.at(ll * (0.4 + 0.3 * k.rng()) * s, -T + (k.rng() - 0.5) * 0.7, 0.0175 * s), F.y.clone().addScaledVector(F.out(-T), 0.4), 0.0019 * s, o.freckles);
  if (o.net) for (let i = 0; i < 26 * k.q; i++) { const az = i * GOLD; speck(k, F.at((0.35 + 0.5 * k.rng()) * o.wing[0] * s, az, 0.0045 * s), F.y, 0.0021 * s, o.net); }
};
/** Facing out from an arching or upright stem, rather than along it. */
const outward = (b: Bloom, tilt = 0.25, off = 0.012): Bloom => (k, F, s, y) => {
  const side = k.rng() > 0.5 ? 1 : -1;
  const face = F.y.clone().multiplyScalar(-tilt).addScaledVector(F.u, 0.9).addScaledVector(F.x, side * 0.35);
  b(k, new Frame(F.o.clone().addScaledVector(F.y, -off), face), s, y);
};
/** A sheet rolled round into a funnel and drawn out to a point. */
const sheet = (k: Kit, F: Frame, o: { len: number; wide: number; open: number; tip: number; own?: string; lip?: number; shade?: [number, number]; edge?: [number, number] }) => {
  const n = k.far ? 6 : k.q < 0.6 ? 10 : 14;
  const rows = k.far ? 2 : 4;
  const P = (i: number, j: number) => {
    const t = i / rows;
    const az = -T + (j / n) * Math.PI * 2;
    const front = Math.cos((j / n) * Math.PI * 2);
    // Low in front where its edges cross, high at the back, where the point is.
    const h = o.len * (0.62 - 0.3 * front);
    const r = o.wide * (0.22 + 0.78 * Math.pow(t, 1.7)) * (1 + o.open * Math.pow(t, 4)) * (1 - 0.18 * front * t);
    const tip = Math.pow(Math.max(0, -front), 7) * o.tip * Math.pow(t, 3);
    const p = F.at(r + tip * 0.8, az, h * t - (o.lip ?? 0.25) * o.wide * Math.pow(t, 6) + tip * 0.35);
    const nrm = F.out(az).multiplyScalar(-0.8).addScaledVector(F.y, 0.35 + t * 0.5).normalize();
    const [s0, s1] = o.shade ?? [0.66, 1.04];
    return { p, n: nrm, s: s0 + (s1 - s0) * t, e: (o.edge?.[0] ?? 0) + ((o.edge?.[1] ?? 0) - (o.edge?.[0] ?? 0)) * t };
  };
  for (let i = 0; i < rows; i++) for (let j = 0; j < n; j++) quad(k, [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], F.o, o.own);
};
interface Corner { p: THREE.Vector3; n: THREE.Vector3; s: number; e: number }
const quad = (k: Kit, [a, b, c, d]: Corner[], hinge: THREE.Vector3, own?: string) => {
  const col = own ? colour(own) : undefined;
  const pt = (v: Corner) => ({ p: v.p, n: v.n, c: [v.s, v.e, col] as [number, number, THREE.Color | undefined] });
  tri(k, pt(a), pt(b), pt(c), { hinge });
  tri(k, pt(a), pt(c), pt(d), { hinge });
};
/** A finger of tiny flowers. */
const finger = (k: Kit, F: Frame, r: number, len: number, c: string, top?: string) => {
  turned(k, F, { profile: [[r * 0.85, 0], [r, len * 0.5], [r * 0.7, len * 0.92], [0, len]], sides: k.far ? 4 : 7, outside: true, solid: c });
  if (!k.far) for (let i = 0; i < 22 * k.q; i++) speck(k, F.at(r * 1.02, i * GOLD, (0.06 + (i / (22 * k.q)) * 0.84) * len), F.out(i * GOLD), r * 0.3, top ?? '#fbeeb0');
};
/** Broad leaves on tall stalks. */
const paddles = (n: number, len: number, half: number, o: { tall?: [number, number]; lean?: number; c?: string; shape?: 'paddle' | 'heart' | 'ovate' } = {}): Leaves => (k) => {
  const m = k.far ? Math.ceil(n * 0.6) : n;
  for (let i = 0; i < m; i++) {
    const az = 0.9 + i * GOLD;
    const y = k.h * ((o.tall?.[0] ?? 0.2) + ((o.tall?.[1] ?? 0.55) - (o.tall?.[0] ?? 0.2)) * k.rng());
    const p = dir(az).multiplyScalar(0.03 + (o.lean ?? 0.1) * (0.6 + 0.6 * k.rng())).setY(y);
    stalk(k, V(), p, 0.0042, k.stem);
    blade(k, p, dir(az, o.shape === 'heart' ? -0.15 : 0.75), len * (0.8 + 0.35 * k.rng()), half, { shape: o.shape ?? 'paddle', droop: 0.45, c: o.c });
  }
};
const strap = (n: number, len: number, half: number, o: { rise?: [number, number]; droop?: number; c?: string } = {}) => tuft(n, len, half, { shape: 'strap', rise: o.rise ?? [25, 70], droop: o.droop ?? 0.45, c: o.c });

const big = (m: number, b: Bloom): Bloom => (k, F, s, y) => b(k, F, s * m, y);

export const BOLD: Record<string, Study> = {
  // --- Torches
  'red-hot-poker': spire(tube(0.044, 0.0066, { mouth: 1.05, tip: '#f0c850', hang: '#f2d890' }), { n: 92, from: 0.77, size: [1.05, 0.72], rise: [-52, 25], stalk: [0.012, 0.006], buds: 0.1, crowd: 1, r: 0.0085, leaves: [tuft(17, 0.5, 0.0082, { shape: 'strap', rise: [32, 74], droop: 0.8, c: '#6f9466' })] }),
  aloe: spire(tube(0.045, 0.0068, { mouth: 0.8, tip: '#c8d08a' }), { n: 48, from: 0.6, size: [1.05, 0.55], rise: [-55, 45], stalk: [0.0145, 0.005], buds: 0.45, stems: 2, spread: 0.3, crowd: 1.2, r: 0.0082, c: '#8a6a4a', leaves: [(k) => {
    const n = k.far ? 9 : 13;
    for (let i = 0; i < n; i++) {
      const d = dir(i * GOLD, 0.25 + 0.9 * (i / n));
      const L = 0.26 * (0.85 + 0.25 * k.rng());
      blade(k, d.clone().multiplyScalar(0.012), d, L, 0.0195, { shape: 'thin', droop: -0.12, keel: 0.75, c: '#7f9f80' });
      if (!k.far && k.q > 0.75) for (let j = 1; j < 5; j++) for (const sd of [-1, 1]) speck(k, d.clone().multiplyScalar(0.012 + L * j * 0.18).add(V(-d.z, 0, d.x).normalize().multiplyScalar(sd * 0.0185 * (1 - j * 0.14))).add(V(0, 0.006, 0)), V(0, 1, 0), 0.0036, '#c8a878');
    }
  }] }),
  'foxtail-lily': spire((k, F, s, y) => {
    if (y > 0.35) return bud(k, F, 0.0036 * s, 0.0085 * s);
    floret(k, F, { n: 6, r: 0.0165 * s, w: 0.5, a: 1.2, tip: 'point', edge: [0, 0.3] });
    if (!k.far) for (let i = 0; i < 2; i++) kite(k, F.o, F.out(i * 3.1).multiplyScalar(0.45).addScaledVector(F.y, 1).normalize(), 0.0225 * s, 0.0021 * s, { c: '#f4c84a', at: 0.85 });
  }, { n: 80, from: 0.42, size: [1.45, 0.75], rise: [0, 60], stalk: [0.024, 0.005], buds: 0.45, crowd: 1.1, r: 0.0078, leaves: [tuft(13, 0.33, 0.0105, { shape: 'strap', rise: [25, 62], droop: 0.6 })] }),
  'blazing-star': spire((k, F, s, y) => {
    // (Its topmost tufts open first.)
    const open = y > 0.02 ? 1 : 0.55;
    const n = k.far ? 4 : 7;
    for (let i = 0; i < n; i++) kite(k, F.o, F.out(i * GOLD).multiplyScalar(0.85 * open).addScaledVector(F.y, 0.7).normalize(), 0.018 * s * (0.6 + open * 0.4), 0.0034 * s, { up: F.y, at: 0.45, edge: [0, 0.5], shade: [0.7, 1.12] });
  }, { n: 62, from: 0.5, size: [1.35, 1.25], rise: [15, 50], stalk: [0.005, 0.003], buds: 0.25, crowd: 1, r: 0.0062, leaves: [upStem(46, 0.13, 0.0034, { shape: 'thin', rise: 38, to: 0.56, shrink: 0.3, droop: 0.3 })] }),
  paintbrush: spire((k, F, s) => {
    for (const a of [-0.34, 0, 0.34]) kite(k, F.o, F.y.clone().addScaledVector(F.x, a).normalize(), (a ? 0.034 : 0.043) * s, 0.0086 * s, { up: F.u, at: 0.72, fold: 0.5, edge: [0, 0.5], shade: [0.55, 1.1] });
    if (!k.far) kite(k, F.o, F.y.clone().addScaledVector(F.u, 0.35).normalize(), 0.036 * s, 0.0036 * s, { up: F.u, c: '#a8b44a', fold: 0.6 });
  }, { n: 21, from: 0.62, size: [1.1, 0.72], rise: [32, 82], stalk: [0.004, 0.002], stems: 4, spread: 0.34, crowd: 1, r: 0.0046, c: '#7a5a44', leaves: [upStem(11, 0.055, 0.0046, { shape: 'thin', rise: 45, to: 0.66, c: '#6f8f56' })] }),
  astilbe: spire((k, F, s) => {
    // One little side branch of the plume, set with fluff.
    const n = k.far ? 3 : 7;
    const L = 0.07 * s;
    for (let i = 0; i < n; i++) {
      const t = 0.12 + (i / n) * 0.88;
      const p = F.at(0, 0, t * L);
      kite(k, p, F.out(i * GOLD).addScaledVector(F.y, 0.85).normalize(), 0.026 * s * (1.15 - t * 0.5), 0.0125 * s, { up: F.y, at: 0.55, edge: [0, 0.6], shade: [0.78, 1.12], hinge: F.o });
    }
  }, { n: 46, from: 0.5, size: [1.15, 0.28], rise: [30, 72], stalk: [0.002, 0.001], stems: 2, spread: 0.3, crowd: 1.15, r: 0.0045, c: '#8a5a44', leaves: [cut(9, 0.2, { pairs: 4, reach: 0.34, wide: 0.13, round: false, rise: [22, 58], c: '#3f7038' })] }),
  // --- Brushes
  banksia: stalked(big(1.25, brush({ n: 210, len: 0.155, core: 0.0245, hair: 0.021, coreC: null, tip: '#f6e2a0', w: 0.0042, rise: [8, 30], rows: 17, edge: [0.1, 0.6], dot: 0.0026 })), { nod: [0, 0.08], r: 0.0105, c: '#7a6248', leaves: [upStem(46, 0.092, 0.0034, { shape: 'thin', rise: 38, to: 0.95, shrink: 0.9, c: '#4f7a44' }), (k) => { const F = new Frame(k.up(0.93), V(0, 1, 0)); ring(k, F, { n: 10, len: 0.085, wid: 0.008, a0: 1.2, a1: 0.8, tip: 'point', plain: true, own: '#5f8a4e' }); }] }),
  bottlebrush: stalked(big(1.2, (k, F, s) => {
    brush({ n: 250, len: 0.125, core: 0.0052, hair: 0.037, coreC: '#9a3a30', tip: '#f0c84a', w: 0.0031, rise: [-8, 22], edge: [0, 0], dot: 0.0025, shape: () => 1 })(k, F.move(-0.03 * s), s, 0);
    for (let i = 0; i < (k.far ? 3 : 7); i++) blade(k, F.at(0, 0, 0.09 * s), F.out(i * GOLD).multiplyScalar(0.6).add(F.y).normalize(), 0.046, 0.0036, { shape: 'thin', c: '#8aa85a' });
  }), { heads: 2, spread: 0.24, split: 0.4, nod: [0.15, 0.5], r: 0.0075, c: '#7a6048', leaves: [upStem(34, 0.072, 0.0044, { shape: 'thin', rise: 42, from: 0.15, to: 0.86, shrink: 0.9, c: '#5a8450' })] }),
  grevillea: stalked(big(1.35, (k, F, s) => {
    // A comb: loops all standing up from one side of a level stem.
    const n = k.far ? 9 : Math.round(16 + 16 * k.q);
    const A = F.x;
    cane(k, [F.o, F.o.clone().addScaledVector(A, 0.05 * s), F.o.clone().addScaledVector(A, 0.105 * s).addScaledVector(F.y, -0.008 * s)], 0.0036, 0.0022, colour('#a86a44'));
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const p = F.o.clone().addScaledVector(A, (0.004 + t * 0.098) * s);
      const sd = (i % 2 ? 1 : -1) * (0.2 + 0.95 * k.rng());
      const L = (0.042 - 0.016 * t) * s;
      const m = p.clone().addScaledVector(F.y, L * 0.62).addScaledVector(F.u, sd * L * 0.55).addScaledVector(A, -L * 0.12);
      kite(k, p, m.clone().sub(p).normalize(), L * 0.66, 0.0085 * s, { up: A, at: 0.55, edge: [0, 0.2], shade: [0.72, 1] });
      const e = m.clone().addScaledVector(A, L * 0.42).addScaledVector(F.y, L * 0.3).addScaledVector(F.u, -sd * L * 0.2);
      thread(k, m, e, 0.0032 * s, null, { hinge: p });
      if (!k.far) speck(k, e, F.y, 0.0031 * s, '#f2d06a');
    }
  }), { heads: 4, spread: 0.32, split: 0.35, nod: [0.1, 0.5], r: 0.0068, c: '#8a6a50', leaves: [cut(12, 0.15, { up: [0.12, 0.85], pairs: 6, reach: 0.34, wide: 0.02, rise: [15, 55], c: '#6f9272' })] }),
  'bee-balm': stalked(big(1.2, (k, F, s) => {
    ring(k, F, { n: 7, len: 0.038 * s, wid: 0.015 * s, a0: 1.5, a1: 1.85, tip: 'point', plain: true, own: '#9a5a5a' });
    disc(k, F, 0.0165 * s, 0.0165 * s, '#5a2a2c', { top: '#7a4a34', sides: 9 });
    const n = k.far ? 11 : Math.round(16 + 14 * k.q);
    for (let i = 0; i < n; i++) {
      // Each a slim tube that splits into a hooked upper lip and a drooping lower one.
      const az = i * GOLD;
      const f = i / n;
      const up = 0.95 - f * 0.9;
      const d = F.out(az).multiplyScalar(Math.cos(up)).addScaledVector(F.y, Math.sin(up));
      const p = F.at(0.0125 * s, az, (0.0155 - f * 0.012) * s);
      const L = (0.034 + 0.012 * f) * s;
      kite(k, p, d, L, 0.0074 * s, { up: F.y, at: 0.72, fold: 0.7, shade: [0.62, 1.05], edge: [0, 0.3], bend: 0.12 });
      if (!k.far) kite(k, p.clone().addScaledVector(d, L * 0.68), d.clone().addScaledVector(F.y, -1.1).normalize(), 0.0165 * s, 0.0058 * s, { up: F.y, at: 0.6 });
    }
  }), { heads: 3, spread: 0.26, split: 0.5, nod: [0.05, 0.35], r: 0.0058, leaves: [upStem(14, 0.085, 0.0175, { per: 2, shape: 'ovate', rise: 25 })] }),
  cockscomb: stalked((k, F, s) => {
    // A flame: stiff pointed bracts, packed tight and all leaning up.
    brush({ n: 170, len: 0.15, core: 0.0165, hair: 0.024, coreC: null, w: 0.0072, rise: [32, 74], shape: (t) => (t < 0.16 ? 0.7 + t * 1.9 : 1.05 * (1 - Math.pow(t, 1.7) * 0.86)), edge: [0, 0.45] })(k, F, s, 0);
  }, { heads: 3, spread: 0.24, split: 0.32, nod: [0, 0.25], r: 0.0072, c: '#8aa05a', leaves: [upStem(12, 0.115, 0.0215, { shape: 'ovate', rise: 32, to: 0.72, c: '#5f8a3e' })] }),
  'pagoda-flower': spire((k, F, s, y) => {
    if (y > 0.75) return bud(k, F, 0.0032 * s, 0.012 * s);
    stalk(k, F.at(0, 0, -0.024 * s), F.o, 0.0014 * s, colour('#e0502c'));
    floret(k, F, { n: 5, r: 0.0135 * s, w: 0.62, a: 1.45, edge: [0, 0.2] });
    if (!k.far) for (const a of [-0.2, 0.2]) thread(k, F.o, F.at(0.007 * s, T + a, 0.033 * s), 0.0009 * s, '#f0703a');
  }, { n: 88, per: 11, from: 0.62, size: [1.25, 0.75], rise: [8, 55], stalk: [0.105, 0.018], buds: 0.72, crowd: 1, r: 0.0088, c: '#c0583a', leaves: [upStem(9, 0.21, 0.085, { shape: 'heart', rise: 12, from: 0.08, to: 0.56, shrink: 0.55, c: '#3f7a38' })] }),
  'kangaroo-paw': stalked((k, F, s) => {
    // Furry tubes in two ranks along the upper side of a leaning stalk. Each sets out in the plant's own
    // colour, sweeps up and back like a finger, green to its tip, and splits there into small claws.
    const n = k.far ? 5 : k.q < 0.6 ? 7 : 9;
    const A = F.y.clone().multiplyScalar(0.8).addScaledVector(F.x, 0.6).normalize();
    const side = V().crossVectors(A, F.u).normalize();
    const at = (t: number) => F.o.clone().addScaledVector(A, t * 0.105 * s).addScaledVector(side, Math.sin(t * Math.PI) * 0.006 * s);
    turned(k, new Frame(at(-0.1), A), { profile: [[0.0052 * s, 0], [0.0062 * s, 0.06 * s], [0.0034 * s, 0.112 * s]], sides: k.far ? 3 : 4, outside: true, shade: [0.72, 0.95] });
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const rank = i % 2 ? 1 : -1;
      const L = (0.088 - 0.036 * t) * s * lerp(0.92, 1.08, k.rng());
      const d0 = side.clone().multiplyScalar(rank * 0.95).addScaledVector(F.u, 0.42).addScaledVector(A, 0.25 + 0.35 * t).normalize();
      const p0 = at(0.04 + t * 0.92);
      // (Lower ones lie nearly level, upper ones stand up: all of them bend toward the light.)
      const p1 = p0.clone().addScaledVector(d0, L * 0.3);
      const p2 = p1.clone().addScaledVector(d0.clone().addScaledVector(F.y, 0.45).normalize(), L * 0.36);
      const p3 = p2.clone().addScaledVector(d0.clone().multiplyScalar(0.45).addScaledVector(F.y, 1).normalize(), L * 0.36);
      const w = V().crossVectors(d0, F.y).normalize();
      const sheet = (a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, own: string | undefined, e0: number, e1: number) => {
        const d = b.clone().sub(a).normalize();
        const v = V().crossVectors(w, d).normalize();
        const m = k.far ? 2 : 3;
        const P = (c: THREE.Vector3, r: number, j: number, e: number) => { const o = w.clone().multiplyScalar(Math.cos((j / m) * 6.283)).addScaledVector(v, Math.sin((j / m) * 6.283)); return { p: c.clone().addScaledVector(o, r * s), n: o, s: 0.8 + 0.25 * e, e }; };
        for (let j = 0; j < m; j++) quad(k, [P(a, ra, j, e0), P(b, rb, j, e1), P(b, rb, j + 1, e1), P(a, ra, j + 1, e0)], F.o, own);
      };
      const green = i % 3 ? '#4f8a4a' : '#5f9450';
      sheet(p0, p1, 0.0034, 0.0052, undefined, 0, 0.3);
      if (k.far) { sheet(p1, p3, 0.0056, 0.004, green, 0.4, 1); continue; }
      sheet(p1, p2, 0.0052, 0.0056, green, 0.3, 0.6);
      sheet(p2, p3, 0.0056, 0.0044, green, 0.6, 1);
      const e = p3.clone().sub(p2).normalize();
      for (const a of [-0.8, 0, 0.8]) kite(k, p3, e.clone().multiplyScalar(0.5).addScaledVector(w, a).addScaledVector(d0, 0.6).normalize(), 0.013 * s, 0.0052 * s, { c: '#a8c890', up: F.y });
      if (k.q > 0.6) speck(k, p3.clone().addScaledVector(e, 0.008 * s), e, 0.0026 * s, '#e8c83a');
    }
  }, { heads: 3, split: 0.5, spread: 0.24, nod: [0.1, 0.35], r: 0.0056, c: '#9a3428', leaves: [swords(7, 0.36, 0.0115, { c: '#5f8a4c' })] }),
  // --- Bracts
  'king-protea': stalked(big(1.35, (k, F, s) => {
    bracts([[13, 0.115, 0.03, 0.95, 0.55, 0], [12, 0.105, 0.028, 0.72, 0.38, 0.006], [9, 0.06, 0.026, 1.35, 1.0, -0.014]], { stripe: undefined, cup: 0.4 })(k, F, s);
    const n = k.far ? 0 : Math.round(56 * k.q);
    studded(k, F.move(0.004 * s), 0.046 * s, 0.05 * s, '#e8d2ce', { top: '#fbf2ee', to: 1.6, sides: 14, rows: 6, deep: 0.16, dark: 0.12 });
    for (let i = 0; i < n; i++) {
      const b = ballDir(i, n, 1.25);
      const d = F.x.clone().multiplyScalar(b.x).addScaledVector(F.u, b.z).addScaledVector(F.y, b.y);
      const p = F.o.clone().addScaledVector(F.x, b.x * 0.045 * s).addScaledVector(F.u, b.z * 0.045 * s).addScaledVector(F.y, (0.004 + b.y * 0.05) * s);
      kite(k, p, d.addScaledVector(F.y, 0.6).normalize(), 0.0175 * s, 0.0036 * s, { c: i % 3 ? '#f6e6e4' : '#e09aa8', at: 0.75, fold: 0 });
    }
  }), { nod: [0.35, 0.6], r: 0.0135, c: '#a0584a', leaves: [upStem(17, 0.13, 0.034, { shape: 'spoon', rise: 32, to: 0.94, shrink: 0.9, c: '#5f8650' })] }),
  'pincushion-protea': stalked(big(1.2, (k, F, s) => {
    ring(k, F, { n: 8, len: 0.034 * s, wid: 0.014 * s, a0: 1.5, a1: 1.7, tip: 'point', plain: true, own: '#7f9a5a' });
    studded(k, F, 0.024 * s, 0.028 * s, null, { to: 1.7, sides: 8, rows: 3, shade: [0.5, 0.75], edge: 0.4 });
    const n = k.far ? 16 : Math.round(30 + 54 * k.q);
    for (let i = 0; i < n; i++) {
      const b = ballDir(i, n, 1.6);
      const P = (r: number, y: number) => F.o.clone().addScaledVector(F.x, b.x * r * s).addScaledVector(F.u, b.z * r * s).addScaledVector(F.y, y * s);
      // Out, and then curving in over the middle.
      const m = P(0.056, 0.008 + b.y * 0.046);
      const e = P(0.052, 0.021 + b.y * 0.062);
      const c = P(0.018, b.y * 0.021);
      kite(k, c, m.clone().sub(c).normalize(), m.distanceTo(c), 0.0028 * s, { up: F.y, at: 0.7, fold: 0, edge: [0, 0.2], shade: [0.75, 1.02] });
      if (!k.far) {
        thread(k, m, e, 0.0018 * s, null, { hinge: c });
        speck(k, e, F.y, 0.0033 * s, i % 3 ? '#f8d858' : '#e04a2a');
      }
    }
  }), { heads: 2, spread: 0.3, split: 0.35, nod: [0.1, 0.45], r: 0.0092, c: '#9a7058', leaves: [upStem(22, 0.082, 0.0135, { shape: 'spoon', rise: 42, to: 0.96, shrink: 0.9, c: '#6a8c62' })] }),
  waratah: stalked(big(1.4, (k, F, s) => {
    bracts([[11, 0.082, 0.029, 1.55, 1.9, -0.004], [9, 0.07, 0.026, 1.2, 1.35, 0.002]])(k, F, s);
    studded(k, F, 0.036 * s, 0.05 * s, null, { to: 1.7, sides: 9, rows: 3, shade: [0.45, 0.7] });
    const n = k.far ? 16 : Math.round(26 + 56 * k.q);
    for (let i = 0; i < n; i++) {
      // Small flowers, each hooked over like a crochet needle.
      const b = ballDir(i, n, 1.6);
      const d = F.x.clone().multiplyScalar(b.x).addScaledVector(F.u, b.z).addScaledVector(F.y, b.y);
      const p = F.o.clone().addScaledVector(F.x, b.x * 0.034 * s).addScaledVector(F.u, b.z * 0.034 * s).addScaledVector(F.y, b.y * 0.049 * s);
      const m = p.clone().addScaledVector(d, 0.0165 * s).addScaledVector(F.y, 0.0075 * s);
      kite(k, p, m.clone().sub(p).normalize(), 0.0185 * s, 0.0074 * s, { up: F.y, at: 0.75, fold: 0.5, shade: [0.72, 1.06] });
      if (!k.far) kite(k, m, d.clone().multiplyScalar(0.2).addScaledVector(F.y, 0.4).addScaledVector(F.x, -b.x).addScaledVector(F.u, -b.z).normalize(), 0.0105 * s, 0.0052 * s, { up: F.y, edge: [0.4, 1], shade: [1, 1.15] });
    }
  }), { nod: [0.05, 0.25], r: 0.0115, c: '#8a6a4e', leaves: [upStem(17, 0.17, 0.0225, { shape: 'spoon', rise: 38, to: 0.95, shrink: 0.85, c: '#4a7442' })] }),
  'torch-ginger': stalked(big(1.25, (k, F, s) => {
    bracts([[8, 0.092, 0.047, 1.35, 1.95, -0.004], [8, 0.078, 0.043, 1.05, 1.35, 0.004]], { base: 0.6 })(k, F, s);
    const rows = k.far ? 3 : 6;
    for (let j = 0; j < rows; j++) {
      const t = j / (rows - 1);
      ring(k, F.move((0.008 + 0.058 * t) * s), { n: k.far ? 5 : Math.round(12 - 6 * t), len: (0.031 - 0.012 * t) * s, wid: (0.019 - 0.006 * t) * s, a0: 0.85 - 0.5 * t, a1: 0.45 - 0.5 * t, tip: 'round', plain: true, from: j * 0.37, r: (0.0285 - 0.022 * t) * s, base: 0.6, edge: [0.1, 0.9], shade: [0.7, 1.08] });
    }
    studded(k, F, 0.027 * s, 0.07 * s, null, { to: 1.6, sides: 8, rows: 3, shade: [0.5, 0.7] });
  }), { nod: [0, 0.15], r: 0.0115, sway: 0.03, c: '#8a9a5a', leaves: [(k) => { for (let i = 0; i < 2; i++) { const a = 1.2 + i * 2.6; const up = (t: number) => dir(a).multiplyScalar(0.05 + 0.16 * t * t).setY(k.h * 0.95 * t); cane(k, [up(0), up(0.4), up(0.75), up(1)], 0.0085, 0.004); const n = k.far ? 4 : 8; for (let j = 0; j < n; j++) { const t = 0.25 + (j / n) * 0.75; blade(k, up(t), dir(a + (j % 2 ? 1.3 : -1.3), 0.55), 0.24, 0.031, { shape: 'ovate', droop: 0.4 }); } } }] }),
  'siam-tulip': stalked(big(1.3, (k, F, s) => {
    bracts([[5, 0.064, 0.031, 0.92, 1.25, 0.03], [5, 0.068, 0.031, 0.62, 0.8, 0.038], [4, 0.064, 0.028, 0.3, 0.35, 0.046]], { base: 0.55 })(k, F, s);
    const rows = k.far ? 2 : 4;
    for (let j = 0; j < rows; j++) ring(k, F.move((-0.034 + (j / rows) * 0.062) * s), { n: k.far ? 4 : 5, len: 0.031 * s, wid: 0.028 * s, a0: 0.9, a1: 0.75, tip: 'round', plain: true, from: j * 0.63, own: j % 2 ? '#8fae6a' : '#a5b98a', base: 0.75, r: 0.0085 * s, cup: 0.6 });
    if (!k.far) for (let i = 0; i < 4; i++) speck(k, F.at(0.026 * s, i * 1.6, (-0.01 + 0.009 * i) * s), F.out(i * 1.6).add(F.y), 0.0062 * s, '#b48ae0');
  }), { heads: 2, clump: true, spread: 0.3, nod: [0, 0.16], r: 0.0078, leaves: [paddles(6, 0.29, 0.034, { tall: [0.08, 0.22], lean: 0.05 })] }),
  poinsettia: stalked((k, F, s) => {
    bracts([[6, 0.125, 0.047, 1.5, 1.72, 0], [6, 0.1, 0.039, 1.35, 1.55, 0.003], [5, 0.066, 0.026, 1.12, 1.35, 0.006]], { base: 0.28, cup: 0.15 })(k, F, s);
    if (!k.far) for (let i = 0; i < 9; i++) {
      const p = F.at((i ? 0.0105 : 0) * s, i * 0.785, 0.007 * s);
      turned(k, new Frame(p, F.y), { profile: [[0.0026 * s, 0], [0.0044 * s, 0.0065 * s], [0.0032 * s, 0.0098 * s]], sides: 4, outside: true, solid: '#9ab04a' });
      speck(k, p.clone().addScaledVector(F.y, 0.0102 * s), F.y, 0.0036 * s, i % 2 ? '#f0c02c' : '#d9402a');
    }
    else speck(k, F.at(0, 0, 0.012 * s), F.y, 0.013 * s, '#c8b03a');
  }, { heads: 3, spread: 0.32, split: 0.3, nod: [0.15, 0.6], r: 0.0082, c: '#7f8a5a', leaves: [upStem(12, 0.125, 0.036, { shape: 'ovate', rise: 15, to: 0.85, shrink: 0.9, c: '#3f7038' })] }),
  bromeliad: stalked(big(1.2, (k, F, s) => {
    bracts([[8, 0.108, 0.026, 1.15, 1.55, -0.03], [8, 0.092, 0.024, 0.85, 1.25, -0.016], [7, 0.07, 0.021, 0.55, 0.85, 0], [5, 0.045, 0.016, 0.25, 0.4, 0.012]], { base: 0.65, cup: 0.4 })(k, F, s);
    if (!k.far) for (let i = 0; i < 11; i++) kite(k, F.at(0.008 * s, i * 1.05, 0.016 * s), F.out(i * 1.05).multiplyScalar(0.25 + 0.05 * i).add(F.y).normalize(), 0.036 * s, 0.013 * s, { up: F.out(i * 1.05), c: i % 3 ? '#f6d23a' : '#fbf0c0', fold: 0.8 });
  }), { nod: [0, 0.12], r: 0.0095, leaves: [strap(17, 0.3, 0.0185, { rise: [18, 68], droop: 0.7, c: '#4f8a3e' })] }),
  // --- Birds of paradise and lobster claws
  'bird-of-paradise': stalked((k, F, s) => {
    // The beak lies level; the sepals and the blue arrow stand up from the back of it.
    const A = F.x.clone();
    const green = '#6f8f5a';
    const L = 0.175 * s;
    for (const sd of [-1, 1]) kite(k, F.o.clone().addScaledVector(A, -0.018 * s), A.clone().addScaledVector(F.y, 0.1).normalize(), L, 0.034 * s, { up: F.y.clone().addScaledVector(F.u, sd * 1.4).normalize(), c: green, at: 0.22, fold: 0.7, bend: 0.03, shade: [0.95, 0.85] });
    kite(k, F.o.clone().addScaledVector(A, 0.012 * s).addScaledVector(F.y, 0.0062 * s), A.clone().addScaledVector(F.y, 0.1).normalize(), L * 0.8, 0.0062 * s, { up: F.u, c: '#c05a4a', at: 0.3 });
    const flowers = k.far ? 1 : 2;
    for (let j = 0; j < flowers; j++) {
      const p = F.o.clone().addScaledVector(A, (0.006 + j * 0.034) * s).addScaledVector(F.y, 0.006 * s);
      const lean = j * 0.5 - 0.42;
      for (const [a, b, l] of [[-0.12, 0.35, 1], [0.32, -0.28, 0.93], [-0.55, -0.08, 0.86]] as const) kite(k, p, F.y.clone().addScaledVector(A, a + lean).addScaledVector(F.u, b).normalize(), 0.108 * l * s, 0.0275 * s, { up: F.u, at: 0.45, fold: 0.9, edge: [0, 0.3], shade: [0.82, 1.06] });
      // The arrow.
      const d = A.clone().multiplyScalar(0.95 + lean).addScaledVector(F.y, 0.85).normalize();
      kite(k, p, d, 0.082 * s, 0.0085 * s, { up: F.u, c: '#3a4ac0', at: 0.8, fold: 0.6 });
      if (!k.far) for (const sd of [-1, 1]) kite(k, p.clone().addScaledVector(d, 0.078 * s), d.clone().multiplyScalar(-0.75).addScaledVector(F.u, sd * 0.5).normalize(), 0.03 * s, 0.0085 * s, { up: F.y, c: '#4a5ad0' });
    }
  }, { heads: 2, clump: true, spread: 0.42, nod: [0, 0.08], r: 0.0088, leaves: [paddles(8, 0.27, 0.052, { tall: [0.35, 0.62], lean: 0.13, c: '#5f8a62' })] }),
  heliconia: stalked(big(1.3, (k, F, s) => {
    // Boat after boat, left and right up a zigzag stem.
    const n = k.far ? 5 : 8;
    const pts: THREE.Vector3[] = [];
    const A = F.x.clone();
    for (let i = 0; i <= n; i++) pts.push(F.o.clone().addScaledVector(F.y, (-0.05 + (i / n) * 0.235) * s).addScaledVector(A, (i % 2 ? 1 : -1) * 0.0078 * s));
    cane(k, pts, 0.0072 * s, 0.0045 * s, colour('#d8402a'));
    for (let i = 0; i < n; i++) {
      const sd = i % 2 ? 1 : -1;
      const t = i / n;
      const L = (0.125 - 0.06 * t) * s;
      const d = A.clone().multiplyScalar(sd).addScaledVector(F.y, 0.42 + t * 0.55).normalize();
      for (const w of [-1, 1]) {
        const up = V().crossVectors(d, F.u).multiplyScalar(-sd).addScaledVector(F.u, w * 1.25).normalize();
        kite(k, pts[i], d, L, 0.043 * s * (1 - t * 0.4), { up, at: 0.28, fold: 0.9, bend: 0.05, edge: [0, w > 0 ? 0.65 : 0.45], shade: [0.8, 1.05], hinge: pts[i] });
      }
      if (!k.far) kite(k, pts[i].clone().addScaledVector(d, L * 0.2), d.clone().addScaledVector(F.y, 0.6).normalize(), L * 0.36, 0.0062 * s, { up: F.u, c: '#8fb04a', at: 0.7 });
    }
  }), { nod: [0, 0.12], r: 0.0105, c: '#8a9a4a', leaves: [paddles(5, 0.4, 0.075, { tall: [0.25, 0.55], lean: 0.1, c: '#4a8a40' })] }),
  // --- Spathes
  calla: stalked((k, F, s) => {
    turned(k, F.move(-0.012 * s), { profile: [[0.0066 * s, 0], [0.0145 * s, 0.018 * s]], sides: 6, outside: true, solid: '#a8c07a' });
    sheet(k, F, { len: 0.115 * s, wide: 0.04 * s, open: 0.42, tip: 0.036 * s, lip: 0.35 });
    finger(k, F.move(0.012 * s), 0.0052 * s, 0.058 * s, '#f2bc2c');
  }, { heads: 3, clump: true, spread: 0.24, nod: [0.15, 0.4], r: 0.0078, leaves: [paddles(6, 0.2, 0.054, { tall: [0.25, 0.55], lean: 0.09, shape: 'heart', c: '#4f8a40' })] }),
  'cobra-lily': stalked(big(1.35, (k, F, s) => {
    // A pale-striped tube, folded forward over its own mouth, with a tongue to its tip.
    const n = k.far ? 5 : 10;
    const wide = [0.0125, 0.0185, 0.021, 0.026];
    const ys = [0, 0.03, 0.058, 0.08];
    for (let j = 0; j < n; j++) {
      const own = j % 2 ? '#b8c29a' : undefined;
      const P = (i: number, m: number) => ({ p: F.at(wide[i] * s, (m / n) * 6.283, ys[i] * s), n: F.out((m / n) * 6.283), s: 0.7 + 0.1 * i, e: 0 });
      for (let i = 0; i < 3; i++) quad(k, [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], F.o, own);
    }
    // The hood: one striped sheet, rising from the back of the rim, arching over the mouth and drawn out to a
    // drooping tip. [how far forward, how high, half its width, how far its sides hang]
    const way = k.far ? [[-0.024, 0.07, 0.022, 0], [-0.004, 0.115, 0.034, 0.012], [0.052, 0.085, 0, 0]] : [[-0.024, 0.07, 0.022, -0.004], [-0.025, 0.094, 0.029, 0.002], [-0.008, 0.113, 0.035, 0.013], [0.019, 0.112, 0.034, 0.018], [0.043, 0.093, 0.02, 0.01], [0.056, 0.064, 0, 0]];
    const m = k.far ? 2 : 8;
    const H = (i: number, j: number) => {
      const [f, y, w, d] = way[i];
      const x = (j / m) * 2 - 1;
      const [q0, q1] = [way[Math.max(0, i - 1)], way[Math.min(way.length - 1, i + 1)]];
      const nn = V().addScaledVector(F.u, -(q1[1] - q0[1])).addScaledVector(F.y, q1[0] - q0[0]).normalize();
      // (Low down it wraps the rim.)
      const wrap = i === 0 ? 0.02 : i === 1 ? 0.013 : 0;
      return { p: F.o.clone().addScaledVector(F.u, (f + wrap * x * x) * s).addScaledVector(F.y, (y - d * x * x) * s).addScaledVector(F.x, w * x * s), n: nn.addScaledVector(F.x, x * 0.5).normalize(), s: 0.78 + 0.05 * i, e: 0.1 * i };
    };
    for (let i = 0; i + 1 < way.length; i++) for (let j = 0; j < m; j++) quad(k, [H(i, j), H(i + 1, j), H(i + 1, j + 1), H(i, j + 1)], F.o, !k.far && j % 2 ? '#c8d0a8' : undefined);
    finger(k, F.move(0.028 * s), 0.005 * s, 0.062 * s, '#4a3038', '#5a3a44');
  }), { nod: [0, 0.1], r: 0.0088, c: '#8f9a78', leaves: [(k) => { for (const [a, t] of [[0.6, 1.12], [3.5, 0.92]]) { const p = dir(a).multiplyScalar(0.085).setY(k.h * t * 0.82); stalk(k, V(), p, 0.0052, colour('#8f9a78')); for (const d of [-1.25, 0, 1.25]) blade(k, p, dir(a + d, 0.18), 0.145, 0.052, { shape: 'ovate', droop: 0.3, c: '#4a8240' }); } }] }),
  anthurium: stalked((k, F, s) => {
    // A glossy heart, a little puckered along its veins.
    const n = k.far ? 8 : 18;
    const R = 0.068 * s;
    const pt = (j: number, q: number) => {
      const a = (j / n) * Math.PI * 2;
      const heart = (0.74 + 0.16 * Math.sin(a / 2)) * (1 + 0.5 * Math.pow(Math.abs(Math.sin(a / 2)), 26)) * (j % n ? 1 : 0.45);
      const r = R * heart * q;
      return { p: F.at(r, T + a, (0.0035 * q * q + (j % 2 ? 0.0024 : 0) * q) * s + Math.pow(q, 3) * 0.0045 * s), n: F.y.clone().addScaledVector(F.out(T + a), j % 2 ? 0.18 : -0.18).normalize(), s: 0.86 + 0.18 * q, e: 0.25 * q };
    };
    for (let j = 0; j < n; j++) {
      quad(k, [pt(j, 0.02), pt(j, 0.6), pt(j + 1, 0.6), pt(j + 1, 0.02)], F.o);
      quad(k, [pt(j, 0.6), pt(j, 1), pt(j + 1, 1), pt(j + 1, 0.6)], F.o);
    }
    finger(k, new Frame(F.at(0.004 * s, T, 0.003 * s), F.y.clone().addScaledVector(F.out(T), 0.55)), 0.0048 * s, 0.056 * s, '#f0cc4a');
  }, { heads: 3, clump: true, spread: 0.36, nod: [0.65, 1.05], r: 0.0048, leaves: [paddles(7, 0.16, 0.057, { tall: [0.3, 0.62], lean: 0.1, shape: 'heart', c: '#3f7a3a' })] }),
  // --- Orchids
  'cooktown-orchid': arching(outward(orchid({ sepal: [0.037, 0.0185, 'point'], wing: [0.039, 0.035], lip: [0.021, 0.017, '#7a2a72'], throat: '#f4e8f2' })), { n: 8, stems: 2, from: 0.48, reach: 0.5, upright: 2, hang: 0.01, size: [1.05, 0.75], r: 0.0042, leaves: [(k) => { for (const a of [0.4, 2.6, 4.6]) { const t = dir(a).multiplyScalar(0.05).setY(k.h * 0.45); cane(k, [V(), dir(a).multiplyScalar(0.022).setY(k.h * 0.25), t], 0.0055, 0.0068, colour('#8f9a5a')); for (let i = 0; i < 3; i++) blade(k, t.clone().multiplyScalar(0.75 + i * 0.12), dir(a + i * 2.1, 0.7), 0.095, 0.0165, { shape: 'ovate' }); } }] }),
  cymbidium: arching(outward(big(1.25, orchid({ sepal: [0.045, 0.021, 'round'], wing: [0.043, 0.0175, 'round'], hood: 0.22, high: 0.82, low: 2.1, lip: [0.032, 0.026, '#f6ece4'], freckles: '#a83048', throat: '#e8b83a' }))), { n: 10, stems: 1, from: 0.42, reach: 0.42, upright: 2, hang: 0.012, size: [1.05, 0.85], r: 0.0056, leaves: [strap(13, 0.42, 0.0092, { rise: [38, 78], droop: 0.6 })] }),
  'moth-orchid': arching(outward(big(1.25, orchid({ sepal: [0.04, 0.028], wing: [0.047, 0.058], high: 1.38, low: 2.4, lip: [0.024, 0.0145, '#c8407a'], throat: '#f2c03a', a: 1.45 }))), { n: 8, stems: 1, from: 0.46, reach: 0.72, upright: 1.7, hang: 0.012, size: [1.1, 0.8], r: 0.0045, c: '#6a6a3a', leaves: [tuft(5, 0.185, 0.037, { shape: 'spoon', rise: [8, 32], droop: 0.3, c: '#3f7a3e' })] }),
  vanda: arching(outward(big(1.3, orchid({ sepal: [0.037, 0.031], wing: [0.036, 0.031], low: 2.42, high: 1.22, lip: [0.0175, 0.012, '#4a2a8a'], net: '#5a4ab8', throat: '#f4ecf6' }))), { n: 9, stems: 1, from: 0.5, reach: 0.3, upright: 2, hang: 0.012, size: [1.05, 0.85], r: 0.0056, leaves: [(k) => { const n = k.far ? 6 : 12; for (let i = 0; i < n; i++) blade(k, V(0, 0.01 + i * 0.013, 0), dir(i % 2 ? 0.2 : 3.34, 0.75), 0.22, 0.0115, { shape: 'strap', droop: 0.65, keel: 0.5, side: V(0, 0, 1) }); }] }),
  'guaria-morada': arching(outward(orchid({ sepal: [0.05, 0.0165, 'point'], wing: [0.05, 0.034], wavy: 0.12, lip: [0.037, 0.034, '#a02a8a'], lipOut: [0.35, 1.5], throat: '#fbf4f6' })), { n: 4, stems: 2, from: 0.66, reach: 0.4, upright: 2.4, hang: 0.012, size: [1.15, 0.95], r: 0.005, leaves: [(k) => { for (const a of [0.2, 2.2, 4.1]) { const t = dir(a).multiplyScalar(0.05).setY(0.1); turned(k, new Frame(dir(a).multiplyScalar(0.03), dir(a, 1.3)), { profile: [[0.006, 0], [0.0115, 0.045], [0.006, 0.1]], sides: 5, outside: true, solid: '#8fa85a' }); for (const d of [-0.5, 0.5]) blade(k, t, dir(a + d, 0.95), 0.135, 0.0205, { shape: 'spoon', droop: 0.15, keel: 0.4 }); } }] }),
  'ladys-slipper': stalked((k, F, s) => {
    petal(k, F, T, { len: 0.043 * s, wid: 0.034 * s, a0: 1.2, a1: 0.95, tip: 'round', base: 0.45, cup: 0.4 });
    for (const d of [-1, 1]) petal(k, F, T + d * 1.42, { len: 0.045 * s, wid: 0.0185 * s, a0: 1.35, a1: 1.6, tip: 'round', base: 0.45 });
    petal(k, F, -T, { len: 0.037 * s, wid: 0.03 * s, a0: 1.65, a1: 1.7, tip: 'round', base: 0.45, y: -0.002 });
    // The pouch: an egg, open at the top.
    const G = new Frame(F.at(0.036 * s, -T, 0.0165 * s), F.out(T).multiplyScalar(0.9).addScaledVector(F.y, 0.35));
    const pink = (v: number, a: number) => ({ p: G.at(Math.sin(v) * 0.0225 * s, a, -Math.cos(v) * 0.0265 * s + 0.004 * s), n: G.out(a).multiplyScalar(Math.sin(v)).addScaledVector(G.y, -Math.cos(v)), s: 0.72 + 0.18 * v, e: 0 });
    const sides = k.far ? 5 : 9;
    const vs = k.far ? [0.05, 1.1, 2.3] : [0.05, 0.6, 1.2, 1.8, 2.45];
    for (let i = 0; i + 1 < vs.length; i++) for (let j = 0; j < sides; j++) quad(k, [pink(vs[i], (j / sides) * 6.283), pink(vs[i + 1], (j / sides) * 6.283), pink(vs[i + 1], ((j + 1) / sides) * 6.283), pink(vs[i], ((j + 1) / sides) * 6.283)], F.o, i < 1 ? '#d8447e' : i < 3 ? '#e8689a' : '#f4b4cc');
    kite(k, F.at(0, 0, 0.003 * s), F.out(-T).addScaledVector(F.y, 1.1).normalize(), 0.0185 * s, 0.0145 * s, { up: F.y, c: '#f6e6a0' });
  }, { heads: 2, clump: true, spread: 0.22, nod: [1.15, 1.35], r: 0.0056, leaves: [upStem(6, 0.17, 0.045, { shape: 'ovate', rise: 38, from: 0.04, to: 0.72, shrink: 0.8, droop: 0.4, c: '#5f963f' })] }),
};
