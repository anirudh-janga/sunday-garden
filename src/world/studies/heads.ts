import { Frame, GOLD, V, ballDir, bud, colour, floret, kite, petal, ring, speck, stalk, studded, thread, turned } from '../parts';
import { cut, dir, shields, stalked, tuft, upStem, type Bloom, type Plant, type Study } from './habits';

interface Head {
  n: number;
  /** How wide and how high the head is. */
  r: number;
  high: number;
  /** How far round the ball its flowers reach (a quarter turn: a dome). */
  polar: number;
  /** Stalks from the middle to each flower. */
  ribs?: boolean;
  /** A few still in bud among them. */
  buds?: number;
  /** A core behind the flowers, in the plant's colour or its own. */
  core?: string | null;
  loose?: number;
  /** The flowers in the middle, in the second colour. */
  heart?: number;
}
/** A head of small flowers on a dome, a plate or a ball. */
export const head = (one: Bloom, o: Head): Bloom => (k, F, s) => {
  const n = Math.max(k.far ? 2 : 4, Math.round(k.far ? Math.min(12, o.n * 0.35) * k.q : o.n * Math.max(0.3, k.q)));
  const grow = Math.min(k.far ? 2.6 : 1.6, Math.sqrt(o.n / n));
  if (o.core !== undefined) studded(k, F, o.r * 0.86 * s, o.high * 0.86 * s, o.core, { to: Math.min(3, o.polar), rows: 3, sides: 8, deep: 0.1, shade: [0.58, 0.84], hinge: F.o });
  for (let i = 0; i < n; i++) {
    const d = ballDir(i, n, o.polar, 0.4);
    const l = 1 + (k.rng() - 0.5) * (o.loose ?? 0.1);
    const v = F.x.clone().multiplyScalar(d.x * o.r * l * s).addScaledVector(F.u, d.z * o.r * l * s).addScaledVector(F.y, d.y * o.high * l * s);
    const p = F.o.clone().add(v);
    const flat = o.high / o.r;
    const face = F.x.clone().multiplyScalar(d.x * Math.min(1, flat + 0.15)).addScaledVector(F.u, d.z * Math.min(1, flat + 0.15)).addScaledVector(F.y, d.y + 0.15);
    if (o.ribs && !k.far && k.q > 0.25) stalk(k, F.at(0, 0, 0.002), p, 0.0011, undefined);
    one(k, new Frame(p, face, k.rng() * 6), s * grow * (0.92 + k.rng() * 0.16), o.buds && k.rng() < o.buds ? 1 : o.heart && i / n < o.heart ? 0.3 : 0);
  }
};
export const tiny = (n: number, r: number, o: { w?: number; a?: number; eye?: string; eyeR?: number; tip?: 'round' | 'point' | 'notch'; edge?: [number, number]; shade?: [number, number]; from?: number; full?: boolean } = {}): Bloom => (k, F, s, y) => {
  if (y > 0.6) return bud(k, F, r * 0.3 * s, r * 0.7 * s);
  floret(k, F, { n, r: r * s, ...o });
};
/** A trumpet of six petals on its own stalk. */
export const trumpet = (len: number, wid: number, o: { throat?: string; a0?: number; a1?: number; n?: number } = {}): Bloom => (k, F, s, y) => {
  if (y > 0.6) return bud(k, F, len * 0.13 * s, len * 0.8 * s);
  ring(k, F, { n: o.n ?? 6, len: len * s, wid: wid * s, a0: o.a0 ?? 0.3, a1: o.a1 ?? 1.05, tip: 'round', plain: true, base: 0.4, uneven: 0.5, eye: o.throat ? [o.throat, 0.32] : undefined, edge: [0, 0.4] });
};
/** A cloud of tiny flowers on branching threads. */
const cloud = (one: Bloom, o: { n: number; wide: number; from: number; c?: string; leaves: ((k: Plant) => void)[] }): Study => (k) => {
  const green = o.c ? colour(o.c) : k.stem;
  const h = k.h;
  const arms = k.far ? 4 : 7;
  const n = Math.round((k.far ? Math.min(26, o.n * 0.3) : o.n) * Math.max(0.3, k.q));
  const grow = Math.min(1.8, Math.sqrt(o.n / n));
  k.up = (t) => V(0, h * t, 0);
  for (let j = 0; j < arms; j++) {
    const az = j * GOLD + k.rng();
    const out = o.wide * h * (0.35 + 0.65 * k.rng());
    const top = dir(az).multiplyScalar(out).setY(h * (0.7 + 0.22 * k.rng()));
    const fork = top.clone().multiplyScalar(0.45).setY(top.y * 0.62);
    stalk(k, V(), fork, 0.0028, green);
    stalk(k, fork, top, 0.0018, green);
    const m = Math.ceil(n / arms);
    for (let i = 0; i < m; i++) {
      const d = ballDir(i, m, 2.1, j);
      const p = top.clone().add(d.clone().multiplyScalar(h * 0.17 * (0.45 + 0.65 * k.rng())));
      if (!k.far && i % 2 === 0) stalk(k, fork.clone().lerp(top, 0.4 + 0.6 * k.rng()), p, 0.0008, green);
      one(k, new Frame(p, d.add(V(0, 0.5, 0))), grow * (0.8 + k.rng() * 0.4), k.rng() < 0.15 ? 1 : 0);
    }
  }
  o.leaves.forEach((l) => l(k));
  return h * 0.85;
};
const FLAT = 1.35;

export const HEADS: Record<string, Study> = {
  sedum: stalked(head(tiny(5, 0.0115, { tip: 'point', w: 0.55, a: 1.15, eye: '#f4c8cc', eyeR: 0.24 }), { n: 62, r: 0.088, high: 0.032, polar: FLAT, core: null, loose: 0.08 }), { heads: 3, clump: true, spread: 0.32, nod: [0, 0.2], r: 0.0068, c: '#8aa57a', leaves: [upStem(16, 0.078, 0.022, { shape: 'spoon', from: 0.08, to: 0.8, rise: 28, droop: 0.12, c: '#8fae86', shrink: 0.75 })] }),
  forgetmenot: stalked(head(tiny(5, 0.0135, { w: 0.92, eye: '#f6d23a', eyeR: 0.24 }), { n: 13, r: 0.033, high: 0.024, polar: 1.4, ribs: true, buds: 0.2, loose: 0.4 }), { heads: 6, spread: 0.5, split: 0.25, nod: [0.05, 0.6], r: 0.003, leaves: [upStem(10, 0.075, 0.012, { shape: 'spoon', rise: 38 }), tuft(6, 0.07, 0.013, { shape: 'spoon', rise: [15, 45] })] }),
  waterforgetmenot: stalked(head(tiny(5, 0.0135, { w: 0.98, eye: '#f6d23a', eyeR: 0.24 }), { n: 11, r: 0.03, high: 0.022, polar: 1.4, ribs: true, buds: 0.2, loose: 0.4 }), { heads: 5, spread: 0.55, split: 0.2, nod: [0.05, 0.6], r: 0.0032, leaves: [upStem(11, 0.075, 0.0125, { shape: 'spoon', rise: 34 })] }),
  geranium: stalked(head((k, F, s, y) => {
    if (y > 0.6) return bud(k, F, 0.005 * s, 0.013 * s);
    floret(k, F, { n: 5, r: 0.0255 * s, w: 1.02, a: 1.36, edge: [0, 0.4], shade: [0.55, 1.02] });
    if (!k.far) speck(k, F.at(0, 0, 0.002), F.y, 0.0028 * s, '#f6e0d8');
  }, { n: 22, r: 0.05, high: 0.042, polar: 1.75, ribs: true, buds: 0.12 }), { heads: 2, spread: 0.3, nod: [0, 0.3], r: 0.0058, leaves: [shields(7, 0.058, { lobes: 6, deep: 0.13, notch: true, tall: [0.18, 0.62], reach: [0.9, 1.9], ring: '#3f6a34' })] }),
  hydrangea: stalked(head((k, F, s) => floret(k, F, { n: 4, r: 0.022 * s, w: 1.05, a: 1.45, eye: '#f4f0e4', eyeR: 0.12, edge: [0, 0.4], shade: [0.76, 1.02] }), { n: 52, r: 0.092, high: 0.078, polar: 1.95, core: null, loose: 0.06 }), { heads: 3, spread: 0.32, split: 0.3, nod: [0, 0.35], r: 0.0075, c: '#7a8a52', leaves: [upStem(12, 0.15, 0.05, { per: 2, shape: 'ovate', from: 0.12, to: 0.82, rise: 24, droop: 0.4 })] }),
  allium: stalked(head(tiny(6, 0.02, { tip: 'point', w: 0.36, a: 1.3, eye: '#c9b0dc', eyeR: 0.2 }), { n: 76, r: 0.084, high: 0.084, polar: 3.05, ribs: true, loose: 0.08 }), { nod: [0, 0.08], r: 0.0062, sway: 0.03, leaves: [tuft(6, 0.27, 0.015, { shape: 'ribbon', rise: [22, 55], droop: 0.9 })] }),
  yarrow: stalked(head(tiny(5, 0.0108, { w: 0.92, a: 1.4, eye: '#efe2b0', eyeR: 0.36 }), { n: 58, r: 0.082, high: 0.017, polar: FLAT, core: null, loose: 0.1 }), { heads: 3, spread: 0.24, split: 0.55, nod: [0, 0.2], leaves: [cut(6, 0.17, { pairs: 7, reach: 0.17, wide: 0.03, rise: [25, 60] }), cut(5, 0.11, { up: [0.15, 0.62], pairs: 6, reach: 0.18, wide: 0.03 })] }),
  phlox: stalked(head(tiny(5, 0.0245, { w: 1.02, a: 1.42, eye: '#b0305a', eyeR: 0.13, edge: [0, 0.3] }), { n: 26, r: 0.064, high: 0.058, polar: 1.75, core: '#5f8a44', buds: 0.06 }), { heads: 3, clump: true, spread: 0.24, nod: [0, 0.2], leaves: [upStem(14, 0.11, 0.0175, { per: 2, rise: 25, to: 0.86, from: 0.14 })] }),
  verbena: stalked(head(tiny(5, 0.0112, { tip: 'notch', w: 0.85, a: 1.3 }), { n: 26, r: 0.03, high: 0.023, polar: 1.6, core: '#6a4a7a' }), { heads: 6, spread: 0.24, split: 0.55, nod: [0, 0.3], r: 0.0036, sway: 0.03, leaves: [upStem(6, 0.11, 0.009, { per: 2, to: 0.45, rise: 32 }), tuft(5, 0.12, 0.015, { rise: [15, 45] })] }),
  sweetwilliam: stalked(head((k, F, s) => {
    ring(k, F, { n: 5, len: 0.021 * s, wid: 0.0195 * s, a0: 1.35, a1: 1.5, tip: k.q > 0.5 ? 'teeth' : 'notch', plain: true, base: 0.3, uneven: 0.4, eye: ['#fbf0f2', 0.36], edge: [0, 0.4] });
  }, { n: 19, r: 0.057, high: 0.025, polar: 1.4, core: '#4f7a3a' }), { heads: 2, clump: true, spread: 0.22, nod: [0, 0.2], leaves: [upStem(12, 0.1, 0.0135, { per: 2, rise: 28, to: 0.9 })] }),
  agapanthus: stalked(head(trumpet(0.046, 0.0145, { a0: 0.35, a1: 1.15 }), { n: 26, r: 0.066, high: 0.06, polar: 2.05, ribs: true, buds: 0.15, loose: 0.25 }), { nod: [0, 0.08], r: 0.0082, sway: 0.03, leaves: [tuft(12, 0.38, 0.0165, { shape: 'ribbon', rise: [35, 72], droop: 0.75 })] }),
  clivia: stalked(head(trumpet(0.062, 0.027, { throat: '#f6cf4a', a0: 0.28, a1: 0.9 }), { n: 14, r: 0.045, high: 0.045, polar: 1.55, ribs: true, buds: 0.15, loose: 0.25 }), { nod: [0, 0.12], r: 0.0095, sway: 0.03, leaves: [tuft(11, 0.36, 0.0215, { shape: 'ribbon', rise: [28, 68], droop: 0.7, c: '#3a6f34' })] }),
  'african-violet': stalked((k, F, s) => {
    for (const [az, l] of [[0.9, 0.8], [2.24, 0.8], [3.5, 1], [4.71, 1.08], [5.92, 1]]) petal(k, F, az, { len: 0.025 * l * s, wid: 0.0245 * l * s, a0: 1.42, a1: 1.55, tip: 'round', base: 0.35, plain: true, edge: [0, 0.5], wavy: 0.15 });
    if (!k.far) for (const x of [-1, 1]) speck(k, F.at(0.0028 * s, x > 0 ? 0 : Math.PI, 0.003 * s), F.y, 0.0036 * s, '#f6d23a');
  }, { heads: 7, clump: true, spread: 0.42, nod: [0.2, 0.75], r: 0.0022, c: '#8a6a5a', leaves: [tuft(12, 0.085, 0.029, { shape: 'spoon', rise: [8, 32], droop: 0.25, c: '#4a7a44' })] }),
  'drumstick-primula': stalked(head(tiny(5, 0.0165, { tip: 'notch', w: 0.95, a: 1.2, eye: '#f6d23a', eyeR: 0.24 }), { n: 34, r: 0.034, high: 0.034, polar: 2.7, core: null }), { nod: [0, 0.1], r: 0.0062, leaves: [tuft(10, 0.13, 0.022, { shape: 'spoon', rise: [22, 58], droop: 0.3 })] }),
  alstroemeria: stalked(head((k, F, s, y) => {
    if (y > 0.6) return bud(k, F, 0.007 * s, 0.034 * s);
    for (const az of [Math.PI / 2, Math.PI / 2 + 2.09, Math.PI / 2 + 4.19]) petal(k, F, az, { len: 0.054 * s, wid: 0.036 * s, a0: 0.55, a1: 1.3, tip: 'round', base: 0.25, plain: true });
    for (const az of [0.75, 2.39]) petal(k, F, az, { len: 0.056 * s, wid: 0.018 * s, a0: 0.5, a1: 1.15, tip: 'point', base: 0.35, eye: ['#f6d23a', 0.55], plain: true });
    petal(k, F, -Math.PI / 2, { len: 0.05 * s, wid: 0.019 * s, a0: 0.55, a1: 1.05, tip: 'point', plain: true });
    if (k.far) return;
    for (const az of [0.75, 2.39]) for (const [t, d] of [[0.026, 0.05], [0.034, -0.04], [0.041, 0.03]]) kite(k, F.at(t * 0.78 * s, az + d * 2, t * 0.68 * s), F.out(az).addScaledVector(F.y, 0.4).normalize(), 0.0065 * s, 0.0017 * s, { up: F.y, c: '#5a1a1a' });
    for (let i = 0; i < 4; i++) thread(k, F.o, F.at(0.01 * s, -Math.PI / 2 + (i - 1.5) * 0.5, 0.044 * s), 0.0012 * s, '#c96a5a');
  }, { n: 6, r: 0.045, high: 0.04, polar: 1.35, ribs: true, buds: 0.12, loose: 0.3 }), { heads: 2, clump: true, spread: 0.24, nod: [0, 0.25], leaves: [upStem(15, 0.095, 0.0105, { rise: 32, to: 0.92, twist: 1 })] }),
  'butterfly-weed': stalked(head((k, F, s, y) => {
    if (y > 0.6) return bud(k, F, 0.0042 * s, 0.0105 * s);
    // Five petals turned right down, a crown of five little hoods above.
    for (let i = 0; i < (k.far ? 3 : 5); i++) {
      const o = F.out(i * (k.far ? 2.09 : 1.257));
      kite(k, F.o, o.clone().addScaledVector(F.y, -0.75).normalize(), 0.0135 * s, 0.0068 * s, { up: F.y, shade: [0.72, 0.9] });
      kite(k, F.o, o.clone().multiplyScalar(0.55).addScaledVector(F.y, 1).normalize(), 0.0105 * s, 0.0055 * s, { up: o.clone().negate(), shade: [0.95, 1.15], edge: [0.4, 0.8] });
    }
  }, { n: 26, r: 0.056, high: 0.026, polar: 1.35, ribs: true, buds: 0.2, loose: 0.2 }), { heads: 4, spread: 0.26, split: 0.5, nod: [0, 0.35], leaves: [upStem(20, 0.1, 0.0105, { rise: 32, to: 0.86 })] }),
  candytuft: stalked(head((k, F, s) => {
    // (The two petals on the outer side are much the larger.)
    for (const [az, l] of [[Math.PI / 2 - 0.55, 0.5], [Math.PI / 2 + 0.55, 0.5], [-Math.PI / 2 - 0.5, 1], [-Math.PI / 2 + 0.5, 1]]) kite(k, F.o, F.out(az).addScaledVector(F.y, 0.12).normalize(), 0.0205 * l * s, 0.0155 * l * s, { up: F.y, at: 0.7, shade: [0.86, 1.04] });
    if (!k.far) speck(k, F.o, F.y, 0.0021 * s, '#c8d08a');
  }, { n: 27, r: 0.038, high: 0.015, polar: 1.4, core: '#8fae6a' }), { heads: 5, spread: 0.5, split: 0.2, nod: [0, 0.35], r: 0.0036, leaves: [upStem(24, 0.05, 0.0062, { to: 0.88, rise: 30, c: '#3f7038' })] }),
  'slipper-flower': stalked(head((k, F, s) => {
    // A puffed pouch with a little hood above it.
    const P = new Frame(F.at(0.002 * s, -Math.PI / 2, 0.004 * s), F.y.clone().addScaledVector(F.u, -0.35));
    studded(k, P.move(0.0125 * s), 0.0175 * s, 0.014 * s, null, { to: 3, rows: 4, sides: 8, deep: 0.02, dark: 0.02, shade: [0.72, 1.12], hinge: F.o });
    kite(k, F.at(0.006 * s, Math.PI / 2, 0.004 * s), F.y.clone().addScaledVector(F.u, 0.8).normalize(), 0.0145 * s, 0.017 * s, { up: F.u, fold: -0.6 });
    if (!k.far) for (let i = -1; i <= 1; i++) speck(k, P.at(0.0055 * s, Math.PI / 2 + i * 0.7, 0.0245 * s), P.y, 0.0021 * s, '#a8301c');
  }, { n: 9, r: 0.046, high: 0.036, polar: 1.5, ribs: true, loose: 0.3 }), { heads: 2, spread: 0.35, nod: [0, 0.3], leaves: [tuft(8, 0.115, 0.037, { shape: 'ovate', rise: [10, 38], droop: 0.3 }), upStem(3, 0.06, 0.018, { from: 0.3, to: 0.6 })] }),
  statice: stalked((k, F, s) => {
    // Papery cups standing in a row along the top of a flattened branch.
    const n = k.far ? 5 : 13;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1) - 0.5;
      const p = F.o.clone().addScaledVector(F.x, t * 0.105 * s).addScaledVector(F.y, (0.018 - 0.075 * t * t + (i % 2) * 0.005) * s).addScaledVector(F.u, ((i % 2) - 0.5) * 0.017 * s);
      const C = new Frame(p, F.y.clone().addScaledVector(F.x, t * 0.9).addScaledVector(F.u, ((i % 2) - 0.5) * 0.8));
      turned(k, C, { profile: [[0.0026 * s, 0], [0.0125 * s, 0.0165 * s, 0.0018 * s]], lobes: 5, sides: k.far ? 4 : 5, shade: [0.7, 1.08] });
      if (!k.far && i % 2 === 0) floret(k, C.move(0.0165 * s), { n: 5, r: 0.0058 * s, eye: undefined, a: 1.2, shade: [1, 1], edge: [0, 0] });
    }
    if (!k.far) for (const x of [-1, 1]) stalk(k, F.at(0, 0, -0.03 * s), F.o.clone().addScaledVector(F.x, x * 0.04 * s), 0.0028 * s, undefined);
  }, { heads: 4, spread: 0.24, split: 0.45, nod: [0, 0.3], r: 0.0052, sway: 0.03, leaves: [cut(8, 0.15, { pairs: 4, reach: 0.24, wide: 0.1, round: true, rise: [8, 35] })] }),
  'babys-breath': cloud((k, F, s, y) => {
    if (y) return bud(k, F, 0.0026 * s, 0.0052 * s);
    floret(k, F, { n: 5, r: 0.0105 * s, w: 0.75, a: 1.25, shade: [0.9, 1.04] });
  }, { n: 130, wide: 0.42, from: 0.4, c: '#8aa57a', leaves: [upStem(8, 0.08, 0.007, { per: 2, to: 0.35, rise: 35, c: '#8fa88a' })] }),
  'ladys-mantle': cloud((k, F, s) => floret(k, F, { n: 4, r: 0.0088 * s, tip: 'point', w: 0.62, a: 1.25, shade: [0.8, 1.05] }), { n: 170, wide: 0.55, from: 0.4, c: '#8fb04a', leaves: [shields(7, 0.066, { lobes: 9, deep: 0.13, notch: true, tall: [0.12, 0.42], reach: [0.8, 2], c: '#7fa85a', dish: 0.28 })] }),
};
