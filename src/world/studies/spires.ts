import { Frame, V, bud, calyx, colour, disc, floret, kite, petal, ring, speck, stalk, stamens, thread, turned } from '../parts';
import { cut, palms, shields, spire, stalked, swords, tuft, upStem, arching, type Bloom, type Study } from './habits';

const G = '#5f8f3e';
const WHITE = colour('#ffffff');

/** A lipped flower: a tube, two lobes above and three below. */
const lipped = (len: number, r: number, o: { hood?: number; lip?: number; wide?: number; palate?: string; calyx?: string; edge?: [number, number]; lipEdge?: number; upper?: number; lower?: number; fold?: number } = {}): Bloom => (k, F, s, young) => {
  if (o.calyx && !k.far) bud(k, F, r * 0.7 * s, len * 0.5 * s, o.calyx);
  if (young > 0.45) return bud(k, F, r * 0.75 * s, len * (0.85 - young * 0.3) * s);
  const e = o.edge ?? [0, 0];
  turned(k, F, { profile: [[r * 0.45 * s, 0], [r * 0.85 * s, len * 0.55 * s], [r * s, len * s]], sides: k.far ? 3 : 5, outside: true, shade: [0.72, 1], edge: e });
  const mouth = F.at(0, 0, len * s);
  const hood = (o.hood ?? 0.7) * len * s;
  const lip = (o.lip ?? 0.7) * len * s;
  const w = (o.wide ?? 1) * r * 1.5 * s;
  const up = o.upper ?? 2;
  const dn = o.lower ?? 3;
  const f = o.lipEdge ?? e[1];
  for (let i = 0; i < (k.far ? 1 : up); i++) {
    const t = up > 1 ? (i - (up - 1) / 2) * 0.8 : 0;
    kite(k, mouth.clone().addScaledVector(F.u, r * 0.7 * s).addScaledVector(F.x, t * r * s), F.y.clone().multiplyScalar(0.5).addScaledVector(F.u, 0.8).addScaledVector(F.x, t * 0.5).normalize(), hood, w * (k.far ? 1.6 : 1), { up: F.y.clone().negate(), fold: o.fold ?? -0.4, edge: [e[1], f], shade: [0.9, 1.06], hinge: F.o });
  }
  for (let i = 0; i < (k.far ? 1 : dn); i++) {
    const t = dn > 1 ? (i - (dn - 1) / 2) * (2 / (dn - 1)) : 0;
    kite(k, mouth.clone().addScaledVector(F.u, -r * 0.6 * s).addScaledVector(F.x, t * r * 0.7 * s), F.y.clone().multiplyScalar(0.55).addScaledVector(F.u, -0.75).addScaledVector(F.x, t * 0.65).normalize(), lip, w * (k.far ? 1.8 : 1.05), { up: F.y.clone(), fold: 0.3, edge: [e[1], f], shade: [0.95, 1.1], hinge: F.o });
  }
  if (o.palate && !k.far) speck(k, mouth.clone().addScaledVector(F.u, -r * 0.35 * s), F.y, r * 0.62 * s, o.palate);
};
/** One salvia floret. Both lips open from the same point as the wine-coloured bract. */
const salvia: Bloom = (k, F, s, young) => {
  const hood = F.y.clone().multiplyScalar(0.8).addScaledVector(F.u, 0.55).normalize();
  if (k.far) {
    // Retain the distant silhouette and colour grouping.
    kite(k, F.o, F.y, 0.022 * 0.8 * s, 0.022 * 0.75 * s, { up: F.u, c: '#5a3a72', fold: 1 });
    if (young > 0.6) return kite(k, F.o, F.y, 0.022 * s, 0.022 * 0.8 * s, { up: F.u, fold: 0.8 });
    return kite(k, F.at(0, 0, 0.022 * 0.35 * s), hood, 0.022 * s, 0.022 * 0.75 * s, { up: F.u, fold: -0.7 });
  }
  kite(k, F.o, F.y, 0.019 * s, 0.017 * s, { up: F.u, c: '#944366', at: 0.42, fold: 0.8, bend: 0.24 });
  if (young > 0.6) return kite(k, F.o, hood, 0.021 * s, 0.014 * s, { up: F.u, fold: 0.65, own: '#bf5983' });
  // Two triangles from tools/blender/salvia.py. The tip bends back over the opening.
  kite(k, F.o, hood, 0.027 * s, 0.0111 * s, { up: F.u, at: 0.7059, fold: 0.7143, bend: -0.1176 });
  const lip = F.y.clone().addScaledVector(F.u, -0.19).normalize();
  kite(k, F.o, lip, 0.029 * s, 0.022 * s, { up: F.u, at: 0.78, bend: -0.25, fold: 0.22, shade: [0.88, 1.15] });
};
/** A pea flower: a banner standing up behind, wings folded over the keel. */
export const pea = (r: number, o: { spot?: string; edge?: number } = {}): Bloom => (k, F, s, young) => {
  if (young > 0.5) return kite(k, F.o, F.y, r * 1.1 * s, r * 0.7 * s, { up: F.u, fold: 0.9, edge: [o.edge ?? 0, o.edge ?? 0] });
  const b = F.at(0, 0, r * 0.2 * s);
  kite(k, b, F.u.clone().addScaledVector(F.y, 0.45).normalize(), r * 1.15 * s, r * 1.3 * s, { up: F.y.clone().negate(), fold: 0.35, shade: [0.85, 1.12] });
  kite(k, b, F.y.clone().addScaledVector(F.u, -0.1).normalize(), r * 1.2 * s, r * 0.95 * s, { up: F.u, fold: -1, shade: [0.7, 0.92] });
  if (o.spot && !k.far) kite(k, b.clone().addScaledVector(F.y, r * 0.12 * s).addScaledVector(F.u, r * 0.15 * s), F.u.clone().addScaledVector(F.y, 0.45).normalize(), r * 0.6 * s, r * 0.5 * s, { up: F.y.clone().negate(), own: o.spot });
};
/** A small open flower with an eye. */
export const open = (n: number, r: number, o: { w?: number; a?: number; eye?: string; eyeR?: number; tip?: 'round' | 'point' | 'notch'; edge?: [number, number]; tube?: number; bud?: number; budC?: string } = {}): Bloom => (k, F, s, young) => {
  const t = (o.tube ?? 0) * s;
  if (young > (o.bud ?? 0.6)) return bud(k, F, r * 0.4 * s, r * 0.9 * s + t, o.budC);
  if (t && !k.far) stalk(k, F.o, F.at(0, 0, t), r * 0.09 * s, undefined);
  floret(k, t ? F.move(t) : F, { n, r: r * s * (1 - young * 0.3), ...o, a: (o.a ?? 1.4) - young * 0.6 });
};
/** A hanging or nodding bell: `lobes` points turned out at the rim. */
export const bell = (len: number, r: number, o: { lobes?: number; mouth?: number; curl?: number; neck?: number; edge?: [number, number]; rim?: string; cap?: string; sharp?: boolean; clapper?: string; sides?: number; shoulder?: number; shade?: [number, number] } = {}): Bloom => (k, F, s, young) => {
  if (o.cap && !k.far) bud(k, F.move(-len * 0.1 * s), r * 0.55 * s, len * 0.4 * s, o.cap);
  if (young > 0.7) return bud(k, F, r * 0.7 * s, len * 0.75 * s, undefined, { edge: o.edge?.[0] });
  const m = (o.mouth ?? 1.1) * r * s;
  const [L, R] = [len * s, r * s];
  turned(k, F, { profile: [[R * (o.neck ?? 0.35), 0], [R * (o.shoulder ?? 0.9), L * 0.28], [R, L * 0.68], [m, L, (o.curl ?? 0.3) * R]], lobes: o.lobes ?? 5, sharp: o.sharp ?? true, sides: o.sides, outside: true, edge: o.edge, rim: o.rim, shade: o.shade ?? [0.76, 1.04] });
  if (o.clapper && !k.far) thread(k, F.at(0, 0, L * 0.5), F.at(0, 0, L * 1.18), R * 0.12, o.clapper);
};
const starOf = (n: number, len: number, wid: number, a0: number, a1: number, o: { edge?: [number, number]; stamens?: string; bud?: number } = {}): Bloom => (k, F, s, young) => {
  if (young > (o.bud ?? 0.7)) return bud(k, F, len * 0.28 * s, len * s, undefined, { edge: o.edge?.[0] });
  const c = Math.max(3, k.far ? 3 : n);
  for (let i = 0; i < c; i++) {
    const az = Math.PI / 2 + (i / c) * Math.PI * 2;
    const a = a0 - young * 0.7;
    const m = F.at(Math.sin(a) * len * 0.5 * s, az, Math.cos(a) * len * 0.5 * s);
    const d0 = F.out(az).multiplyScalar(Math.sin(a)).addScaledVector(F.y, Math.cos(a));
    const b = a1 - young;
    const d1 = F.out(az).multiplyScalar(Math.sin(b)).addScaledVector(F.y, Math.cos(b));
    kite(k, F.o, d0, len * 0.62 * s, wid * s * (k.far ? 1.6 : 1), { up: F.y, at: 0.8, edge: o.edge, shade: [0.76, 0.98], hinge: F.o });
    if (!k.far && k.q > 0.45) kite(k, m, d1, len * 0.55 * s, wid * s * 0.95, { up: F.y, at: 0.2, edge: o.edge ? [o.edge[1], o.edge[1]] : undefined, shade: [0.98, 1.1], hinge: F.o });
  }
  if (o.stamens && !k.far) for (let i = 0; i < 3; i++) thread(k, F.o, F.at(len * 0.22 * s, i * 2.1, len * 0.6 * s), len * 0.04 * s, o.stamens);
};
/** Six petals flung wide in an open funnel (a lily's cousin). */
export const funnel = (len: number, wid: number, a0: number, a1: number, o: { n?: number; edge?: [number, number]; eye?: [string, number]; stamens?: string; tip?: 'round' | 'point'; wavy?: number; stripe?: string; tipC?: string } = {}): Bloom => (k, F, s, young) => {
  if (young > 0.55) return bud(k, F, len * 0.16 * s, len * 0.75 * s);
  const n = o.n ?? 6;
  const half = n / 2;
  for (const inner of [0, 1]) ring(k, F, { n: half, len: len * s * (inner ? 0.95 : 1), wid: wid * s * (inner ? 1.1 : 0.9), a0: a0 - inner * 0.08 - young * 0.4, a1: a1 - inner * 0.1 - young * 0.6, tip: o.tip ?? 'point', from: Math.PI / 2 + (inner * Math.PI) / half, uneven: 0.6, edge: o.edge, eye: o.eye, base: 0.35, wavy: o.wavy, stripe: o.stripe, plain: !o.stripe, tipC: o.tipC });
  if (o.stamens) stamens(k, F, { n: 5, len: len * 0.72 * s, spread: 0.32, c: o.stamens, tip: '#e8c878', size: 0.09, w: 0.03 });
};

const lav: Bloom = (k, F, s) => {
  kite(k, F.o, F.y, 0.012 * s, 0.008 * s, { up: F.u, c: '#8f8aa8', fold: 0.9 });
  kite(k, F.at(0, 0, 0.007 * s), F.y.clone().addScaledVector(F.u, 0.25).normalize(), 0.0115 * s, 0.0105 * s, { up: F.u, fold: 0.5, shade: [0.8, 1.12] });
};

export const SPIRES: Record<string, Study> = {
  salvia: spire(salvia, { n: 66, per: 6, from: 0.42, size: [1, 0.55], rise: [22, 60], stalk: [0.002, 0.001], buds: 0.75, stems: 2, r: 0.004, leaves: [upStem(10, 0.085, 0.018, { per: 2, shape: 'ovate', to: 0.36, rise: 25 })] }),
  lavender: spire(lav, { n: 36, per: 6, from: 0.8, size: [1.35, 1], rise: [30, 72], stalk: [0.001, 0.001], stems: 6, spread: 0.42, r: 0.0026, c: '#8fa080', leaves: [tuft(14, 0.13, 0.0048, { shape: 'thin', rise: [35, 80], droop: 0.12, c: '#8fa58c' })] }),
  foxglove: spire((k, F, s, y) => {
    if (y > 0.35) return bud(k, F, 0.013 * s, 0.032 * s * (1.4 - y), undefined, { shade: [0.95, 1.05] });
    if (!k.far) calyx(k, F, { n: 4, len: 0.017 * s, wid: 0.012 * s, a: 1.1 });
    turned(k, F, { profile: [[0.007 * s, 0], [0.0145 * s, 0.018 * s], [0.0185 * s, 0.046 * s], [0.024 * s, 0.058 * s, 0.003 * s]], sides: k.far ? 4 : 6, outside: true, shade: [0.8, 1.05], rim: undefined });
    // The lower lip runs forward, pale and freckled.
    kite(k, F.at(0.016 * s, -Math.PI / 2, 0.05 * s), F.y.clone().addScaledVector(F.u, -0.55).normalize(), 0.021 * s, 0.032 * s, { up: F.u, at: 0.45, own: '#f8e6f2', fold: 0.5 });
    if (!k.far) for (let i = 0; i < 3; i++) speck(k, F.at(0.0135 * s, -Math.PI / 2 + (i - 1) * 0.45, (0.05 + (i % 2) * 0.006) * s), F.u, 0.0026 * s, '#7a1f4a');
  }, { n: 20, from: 0.36, size: [1.3, 0.55], rise: [-38, 15], stalk: [0.008, 0.003], side: 2.3, buds: 0.62, r: 0.0085, leaves: [tuft(8, 0.2, 0.045, { shape: 'ovate', rise: [18, 48], c: '#6f9560' }), upStem(4, 0.11, 0.022, { from: 0.12, to: 0.32, c: '#6f9560' })] }),
  hyacinth: spire(starOf(6, 0.026, 0.0095, 1.15, 2.05, {}), { n: 34, from: 0.36, size: [1.1, 0.85], rise: [-8, 62], stalk: [0.011, 0.005], r: 0.0085, leaves: [tuft(6, 0.19, 0.0125, { shape: 'ribbon', rise: [55, 78], droop: 0.2 })] }),
  bluebell: arching(bell(0.03, 0.0072, { lobes: 6, curl: 0.95, mouth: 1.15, neck: 0.5, clapper: '#f4f0d8' }), { n: 8, stems: 2, from: 0.5, reach: 0.4, upright: 2.6, hang: 0.012, size: [1.05, 0.8], r: 0.0042, c: '#5f7a5a', leaves: [tuft(7, 0.2, 0.0075, { shape: 'strap', rise: [35, 70], droop: 0.6 })] }),
  snowdrop: arching((k, F, s) => {
    bud(k, F.move(-0.007 * s), 0.0052 * s, 0.012 * s, '#4f8a3a');
    ring(k, F, { n: 3, len: 0.034 * s, wid: 0.019 * s, a0: 0.62, a1: 0.28, tip: 'round', cup: 0.35, edge: [0, 0], uneven: 0.5, shade: [0.9, 1.04] });
    turned(k, F, { profile: [[0.003 * s, 0.001], [0.0068 * s, 0.01 * s], [0.0078 * s, 0.0165 * s, 0.0016 * s]], lobes: 3, outside: true, shade: [0.92, 1], rim: '#6fae4a' });
  }, { n: 1, stems: 4, from: 1, reach: 0.38, upright: 3, hang: 0.016, r: 0.0032, leaves: [tuft(9, 0.115, 0.0052, { shape: 'ribbon', rise: [50, 80], droop: 0.2, c: '#7f9f88' })] }),
  lilyofthevalley: arching(bell(0.0105, 0.0078, { lobes: 6, curl: 0.5, mouth: 0.85, neck: 0.6, shoulder: 1.05, shade: [0.92, 1.05] }), { n: 8, stems: 2, from: 0.42, reach: 0.42, upright: 1.9, hang: 0.009, size: [1.15, 0.8], r: 0.0028, leaves: [tuft(4, 0.2, 0.036, { shape: 'ovate', rise: [55, 74], droop: 0.35, spread: 0.02 })] }),
  muscari: spire((k, F, s, y) => {
    turned(k, F, { profile: [[0.0025 * s, 0], [0.0078 * s, 0.0052 * s], [0.0042 * s, 0.0112 * s]], sides: k.far ? 3 : 4, outside: true, shade: [0.78, 1.15], edge: [0, y < 0.5 ? 0.6 : 0] });
  }, { n: 30, from: 0.52, size: [1.25, 0.7], rise: [-48, 40], stalk: [0.007, 0.003], stems: 2, spread: 0.3, buds: 0.6, r: 0.0036, leaves: [tuft(9, 0.15, 0.0036, { shape: 'thin', rise: [30, 72], droop: 0.6 })] }),
  snapdragon: spire(lipped(0.02, 0.0105, { hood: 0.85, lip: 0.72, wide: 1.25, palate: '#f6cf3e' }), { n: 24, from: 0.42, size: [1.15, 0.6], rise: [12, 60], stalk: [0.005, 0.003], buds: 0.66, r: 0.006, leaves: [upStem(14, 0.08, 0.009, { to: 0.42, rise: 42 })] }),
  delphinium: spire((k, F, s, y) => {
    open(5, 0.033, { w: 0.95, a: 1.32, eye: '#f6f2e6', eyeR: 0.26, bud: 0.55 })(k, F, s, y);
    if (y < 0.5 && !k.far) kite(k, F.o, F.y.clone().multiplyScalar(-1).addScaledVector(F.u, 0.6).normalize(), 0.018 * s, 0.006 * s, { up: F.x, shade: [0.8, 0.7] });
  }, { n: 38, from: 0.36, size: [1.1, 0.5], rise: [8, 45], stalk: [0.022, 0.006], buds: 0.72, r: 0.0085, leaves: [palms(6, 5, 0.085, 0.017, { tall: [0.1, 0.32], reach: 0.11 })] }),
  hollyhock: spire((k, F, s, y) => {
    if (!k.far || y > 0.4) turned(k, F.move(-0.006 * s), { profile: [[0.004 * s, 0], [0.016 * s, 0.012 * s], [y > 0.4 ? 0.006 * s : 0.02 * s, 0.024 * s]], sides: 5, outside: true, solid: G });
    if (y > 0.4) return bud(k, F.move(0.01 * s), 0.009 * s, 0.022 * s);
    turned(k, F, { profile: [[0.004 * s, 0.004 * s], [0.026 * s, 0.022 * s], [0.05 * s, 0.031 * s, 0.0055 * s]], lobes: 5, sharp: false, shade: [0.72, 1.06], own: '#7a1030', eye: 0, edge: [0, 0.5] });
    if (!k.far) bud(k, F.move(0.004 * s), 0.0052 * s, 0.026 * s, '#f6eab0');
  }, { n: 13, from: 0.34, size: [1.2, 0.55], rise: [12, 45], stalk: [0.016, 0.006], buds: 0.62, r: 0.0095, leaves: [shields(5, 0.085, { lobes: 5, deep: 0.24, notch: true, tall: [0.08, 0.24], reach: [0.8, 1.3] }), upStem(5, 0.085, 0.036, { shape: 'heart', from: 0.3, to: 0.7, rise: 20 })] }),
  lupin: spire(pea(0.0255, { edge: 0.2 }), { n: 70, per: 7, from: 0.42, size: [1.12, 0.45], rise: [12, 68], stalk: [0.009, 0.002], buds: 0.7, r: 0.0072, stems: 1, leaves: [palms(6, 8, 0.085, 0.0095, { tall: [0.12, 0.42], reach: 0.12 })] }),
  gladiolus: spire(funnel(0.078, 0.052, 0.75, 1.35, { eye: ['#fbeed0', 0.2], stamens: '#f4ead8' }), { n: 10, from: 0.4, size: [1.05, 0.5], rise: [22, 62], stalk: [0.008, 0.004], side: 0.9, buds: 0.55, r: 0.0075, leaves: [swords(6, 0.5, 0.017)] }),
  goldenrod: (k) => {
    k.up = (t) => V(0.02 * t * t, k.h * t, 0);
    const n = k.far ? 5 : Math.max(7, Math.round(13 * Math.min(1, k.q + 0.2)));
    const tufts = k.far ? 6 : Math.max(8, Math.round(24 * Math.min(1, k.q + 0.2)));
    const heads = spire(() => {}, { n: 3, from: 0.9, r: 0.0055, leaves: [upStem(16, 0.1, 0.009, { to: 0.62, rise: 40 })] })(k);
    const up = k.up;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      const b = up(0.6 + 0.38 * f);
      const az = i * 2.4;
      const L = k.h * (0.3 - 0.2 * f) * (0.9 + k.rng() * 0.25);
      const at = (t: number) => b.clone().add(V(Math.cos(az) * L * t, L * (0.75 * t - 0.72 * t * t), Math.sin(az) * L * t));
      if (!k.far) stalk(k, b, at(0.55), 0.0018);
      for (let j = 0; j < tufts; j++) {
        const t = 0.14 + (0.86 * (j + k.rng())) / tufts;
        const side = (j % 2 ? 1 : -1) * 0.7;
        kite(k, at(t).add(V((k.rng() - 0.5) * 0.02, k.rng() * 0.012, (k.rng() - 0.5) * 0.02)), V(-Math.sin(az) * side + Math.cos(az) * 0.2, 0.75, Math.cos(az) * side + Math.sin(az) * 0.2).normalize(), 0.0165 * (1.25 - t * 0.5) * (k.far ? 1.6 : 1.1), 0.0165 * (1.25 - t * 0.5) * (k.far ? 1.8 : 1.1), { fold: 0.4, shade: [0.72, 1.1] });
      }
    }
    return heads;
  },
  heather: spire((k, F, s) => {
    kite(k, F.o, F.y, 0.0125 * s, 0.0095 * s, { up: F.u, at: 0.55, fold: 1, shade: [0.72, 1.12] });
  }, { n: 46, from: 0.36, size: [1, 0.7], rise: [-12, 40], stalk: [0.003, 0.001], stems: 7, spread: 0.45, r: 0.0026, c: '#7a6a44', leaves: [(k) => tuft(22, 0.055, 0.0022, { shape: 'thin', rise: [30, 85], droop: 0.05, c: '#5f7a44', spread: 0.05 })(k)] }),
  'candelabra-primrose': spire(open(5, 0.02, { tip: 'notch', w: 1.02, a: 1.35, eye: '#f2b02e', eyeR: 0.2, tube: 0.008, bud: 0.8 }), { n: 27, per: 7, from: 0.48, size: [1.1, 0.7], rise: [12, 55], stalk: [0.019, 0.012], buds: 0.75, r: 0.0065, leaves: [tuft(9, 0.17, 0.032, { shape: 'spoon', rise: [18, 50], droop: 0.4 })] }),
  'ginger-lily': spire((k, F, s, y) => {
    kite(k, F.o, F.y, 0.05 * s, 0.026 * s, { up: F.u, c: G, fold: 0.6 });
    if (y > 0.6) return bud(k, F, 0.008 * s, 0.05 * s);
    const c = F.move(0.045 * s);
    stalk(k, F.o, c.o, 0.0035 * s, undefined);
    for (const sd of [-1, 1]) petal(k, c, Math.PI / 2 - sd * 1.35, { len: 0.055 * s, wid: 0.03 * s, a0: 0.95, a1: 1.5, tip: 'round', base: 0.3, plain: true });
    petal(k, c, Math.PI / 2, { len: 0.055 * s, wid: 0.052 * s, a0: 0.9, a1: 1.35, tip: 'notch', base: 0.25, plain: true });
    for (let i = 0; i < 3; i++) kite(k, c.o, F.out(-Math.PI / 2 + (i - 1) * 0.8).addScaledVector(F.y, 0.4).normalize(), 0.04 * s, 0.007 * s, { up: F.y });
    thread(k, c.o, c.at(0.012 * s, Math.PI / 2, 0.062 * s), 0.0022 * s, '#f0b070');
  }, { n: 11, from: 0.8, size: [1.1, 0.8], rise: [15, 62], stalk: [0.006, 0.004], buds: 0.75, r: 0.0095, leaves: [upStem(11, 0.27, 0.027, { from: 0.1, to: 0.74, rise: 32, droop: 0.4, shrink: 0.75 })] }),
  balsam: spire((k, F, s, y) => {
    if (y > 0.6) return bud(k, F, 0.007 * s, 0.014 * s);
    for (const i of [0, 1]) ring(k, F, { n: 5 - i, len: (0.03 - i * 0.009) * s, wid: 0.028 * s, a0: 1.2 - i * 0.4, a1: 1.45 - i * 0.4, tip: 'round', plain: true, wavy: 0.25, base: 0.5, y: i * 0.004 * s });
  }, { n: 13, from: 0.32, size: [1.1, 0.7], rise: [10, 50], stalk: [0.012, 0.006], buds: 0.8, r: 0.0085, leaves: [upStem(20, 0.12, 0.016, { from: 0.18, to: 1, rise: 32, shrink: 0.7 })] }),
  tuberose: spire((k, F, s, y) => {
    if (y > 0.5) return bud(k, F, 0.0075 * s, 0.032 * s, '#f0c8cc');
    turned(k, F, { profile: [[0.004 * s, 0], [0.005 * s, 0.02 * s], [0.008 * s, 0.036 * s]], sides: 5, outside: true });
    ring(k, F.move(0.034 * s), { n: 6, len: 0.025 * s, wid: 0.0135 * s, a0: 1.05, a1: 1.65, tip: 'point', base: 0.6, plain: true, r: 0.005 * s, edge: [0, 0] });
  }, { n: 18, from: 0.6, size: [1.1, 0.7], rise: [18, 62], stalk: [0.004, 0.002], buds: 0.62, r: 0.006, leaves: [tuft(12, 0.26, 0.007, { shape: 'strap', rise: [30, 70], droop: 0.6 }), upStem(5, 0.08, 0.006, { from: 0.2, to: 0.55 })] }),
  canna: spire((k, F, s, y) => {
    if (y > 0.6) return bud(k, F, 0.011 * s, 0.062 * s);
    turned(k, F, { profile: [[0.006 * s, 0], [0.01 * s, 0.025 * s]], sides: 4, outside: true, solid: '#7a5a3e' });
    const A = [0.35, 0.55, 0.9, 1.25];
    for (let i = 0; i < 4; i++) petal(k, F.move(0.02 * s), Math.PI / 2 + i * 1.75, { len: (0.1 - i * 0.004) * s, wid: 0.05 * s, a0: A[i] * 0.7, a1: A[i] * 1.35, tip: 'round', base: 0.3, wavy: 0.25, cup: 0.3, edge: [0, 0.4] });
    petal(k, F.move(0.02 * s), -Math.PI / 2, { len: 0.075 * s, wid: 0.024 * s, a0: 0.7, a1: 2.4, tip: 'notch', plain: true });
  }, { n: 9, from: 0.76, size: [1.15, 0.65], rise: [38, 75], stalk: [0.014, 0.004], buds: 0.7, r: 0.011, leaves: [upStem(6, 0.36, 0.085, { shape: 'paddle', from: 0.05, to: 0.58, rise: 55, droop: 0.3, shrink: 0.7 })] }),
  'bush-sage': spire((k, F, s) => {
    kite(k, F.o, F.y, 0.016 * s, 0.012 * s, { up: F.u, fold: 0.9 });
    kite(k, F.at(0, 0, 0.011 * s), F.y.clone().addScaledVector(F.u, -0.5).normalize(), 0.012 * s, 0.013 * s, { up: F.u, edge: [1, 1], shade: [0.95, 1.05] });
  }, { n: 50, per: 5, from: 0.55, size: [1.7, 0.9], rise: [14, 55], stalk: [0.003, 0.001], stems: 3, spread: 0.4, bow: 0.08, r: 0.004, c: '#8f8fa0', leaves: [upStem(16, 0.11, 0.0085, { per: 2, from: 0.06, to: 0.46, rise: 38, c: '#8f9f8c' })] }),
  'scarlet-sage': spire(lipped(0.03, 0.0052, { hood: 0.35, lip: 0.35, wide: 1.1, calyx: '#c81f26', lower: 1, upper: 1 }), { n: 25, per: 5, from: 0.45, size: [1.35, 0.8], rise: [22, 65], stalk: [0.002, 0.001], buds: 0.72, stems: 2, r: 0.0045, leaves: [upStem(10, 0.09, 0.032, { per: 2, shape: 'heart', to: 0.4, rise: 18, c: '#3f7a36' })] }),
  bluebonnet: spire(pea(0.0135, { spot: '#fbf8f2' }), { n: 40, per: 6, from: 0.45, size: [1.15, 0.5], rise: [8, 72], stalk: [0.006, 0.002], buds: 0.8, stems: 2, r: 0.0046, c: '#7f9a78', leaves: [palms(9, 5, 0.042, 0.0085, { tall: [0.12, 0.45], reach: 0.075, c: '#6f9a5e' })] }),
  'cardinal-flower': spire((k, F, s, y) => {
    if (y > 0.55) return bud(k, F, 0.0045 * s, 0.024 * s);
    stalk(k, F.o, F.at(0.004 * s, Math.PI / 2, 0.03 * s), 0.0026 * s, undefined);
    const b = F.at(0, 0, 0.022 * s);
    for (let i = -1; i <= 1; i++) kite(k, b, F.y.clone().multiplyScalar(0.5).addScaledVector(F.u, -0.7).addScaledVector(F.x, i * 0.6).normalize(), 0.027 * s, 0.0105 * s, { up: F.y, shade: [0.85, 1.1] });
    for (const i of [-1, 1]) kite(k, b, F.y.clone().multiplyScalar(0.3).addScaledVector(F.u, 0.35).addScaledVector(F.x, i).normalize(), 0.022 * s, 0.0045 * s, { up: F.y });
    if (!k.far) thread(k, b, F.at(0.019 * s, Math.PI / 2, 0.034 * s), 0.0016 * s, '#a01a1c');
  }, { n: 34, from: 0.5, size: [1.6, 0.9], rise: [14, 62], stalk: [0.006, 0.003], buds: 0.68, r: 0.0065, leaves: [upStem(13, 0.12, 0.019, { to: 0.5, rise: 30 }), tuft(5, 0.13, 0.024)] }),
  penstemon: spire(lipped(0.032, 0.0092, { hood: 0.32, lip: 0.36, wide: 1.05, edge: [0, 0], lipEdge: 0.5 }), { n: 18, per: 3, from: 0.4, size: [1.1, 0.6], rise: [-8, 40], stalk: [0.013, 0.005], buds: 0.76, r: 0.0052, leaves: [upStem(8, 0.12, 0.013, { per: 2, to: 0.42, rise: 42 }), tuft(5, 0.11, 0.015)] }),
  yucca: (k) => {
    const top = spire(starOf(6, 0.034, 0.02, 0.75, 0.1), { n: 40, from: 0.46, size: [1.35, 0.95], rise: [-62, -25], stalk: [0.075, 0.018], buds: 0.86, r: 0.0125, leaves: [(q) => tuft(20, 0.42, 0.0145, { shape: 'blade', rise: [12, 78], droop: 0.12, c: '#6f8f6a', spread: 0.03 })(q)] })(k);
    return top;
  },
  acanthus: spire((k, F, s, y) => {
    if (y < 0.75) kite(k, F.at(0, 0, 0.006 * s), F.y.clone().addScaledVector(F.u, -0.35).normalize(), 0.036 * s, 0.032 * s, { up: F.u, at: 0.7, edge: [1, 1], fold: -0.35, shade: [0.9, 1.06] });
    if (y < 0.75 && !k.far) kite(k, F.at(0, 0, 0.004 * s), F.y.clone().addScaledVector(F.u, 0.12).normalize(), 0.022 * s, 0.02 * s, { up: F.u, edge: [1, 1], fold: -0.5, shade: [0.8, 0.95] });
    kite(k, F.at(0.007 * s, Math.PI / 2), F.y.clone().addScaledVector(F.u, 0.62).normalize(), 0.042 * s, 0.026 * s, { up: F.u, at: 0.45, fold: -1, shade: [0.72, 1.06] });
    if (!k.far) kite(k, F.at(0.008 * s, -Math.PI / 2), F.y.clone().addScaledVector(F.u, -0.7).normalize(), 0.02 * s, 0.013 * s, { up: F.u, c: '#7f8f5a' });
  }, { n: 44, per: 4, from: 0.4, size: [1.6, 1], rise: [8, 48], stalk: [0.005, 0.003], buds: 0.9, r: 0.0095, leaves: [cut(8, 0.36, { pairs: 6, reach: 0.34, wide: 0.085, slant: 0.45, droop: 0.5, c: '#3f7a36' })] }),
  'persian-lily': spire(bell(0.021, 0.0105, { lobes: 6, curl: 0.35, mouth: 1.15, neck: 0.5, clapper: '#e8c860', shade: [0.8, 1.15] }), { n: 30, from: 0.45, size: [1.55, 0.9], rise: [-42, 5], stalk: [0.018, 0.008], buds: 0.85, r: 0.0085, c: '#7f927a', leaves: [upStem(18, 0.13, 0.011, { from: 0.06, to: 0.44, rise: 40, c: '#8fa58f', twist: 0.8 })] }),
  squill: spire((k, F, s) => {
    ring(k, F, { n: 6, len: 0.0165 * s, wid: 0.0062 * s, a0: 1.05, a1: 1.5, tip: 'point', base: 0.5, plain: true, edge: [0, 0.4] });
    stamens(k, F, { n: 5, len: 0.008 * s, spread: 0.4, c: '#2a3a9a', tip: '#1c2a6a', w: 0.08 });
  }, { n: 3, from: 0.7, size: [1.1, 0.85], rise: [-40, -5], stalk: [0.012, 0.007], stems: 3, spread: 0.35, bow: 0.04, r: 0.002, c: '#6a6f7a', leaves: [tuft(5, 0.115, 0.0062, { shape: 'ribbon', rise: [32, 66], droop: 0.3 })] }),
  stock: spire((k, F, s, y) => {
    if (y > 0.6) return bud(k, F, 0.0052 * s, 0.013 * s);
    floret(k, F, { n: 4, r: 0.0235 * s, w: 1.15, a: 1.3 });
    if (!k.far) floret(k, F.move(0.004 * s), { n: 4, r: 0.0145 * s, w: 1.1, a: 0.9, shade: [0.8, 1.1] });
  }, { n: 24, from: 0.4, size: [1.1, 0.6], rise: [12, 60], stalk: [0.012, 0.004], buds: 0.75, r: 0.0062, c: '#8f9f86', leaves: [upStem(16, 0.1, 0.0105, { to: 0.42, rise: 36, c: '#94a68f' })] }),
  cowslip: stalked((k, F, s) => {
    const n = k.far ? 4 : 9;
    for (let i = 0; i < n; i++) {
      const az = (i / n) * 3 - 1.5 + k.rng() * 0.2;
      const d = V(Math.cos(az), -0.55 - k.rng() * 0.5, Math.sin(az)).normalize();
      const a = F.o.clone();
      const e = a.clone().add(V(Math.cos(az), 0.5, Math.sin(az)).multiplyScalar((0.016 + 0.014 * k.rng()) * s));
      if (!k.far) stalk(k, a, e, 0.0014 * s, undefined);
      const B = new Frame(e, d);
      turned(k, B, { profile: [[0.0022 * s, 0], [0.0072 * s, 0.008 * s], [0.0062 * s, 0.022 * s]], sides: k.far ? 3 : 5, outside: true, solid: '#c9d69a' });
      floret(k, B.move(0.022 * s), { n: 5, r: 0.0125 * s, tip: 'notch', w: 0.8, a: 0.75, eye: '#e8862a', eyeR: 0.2 });
    }
  }, { heads: 2, clump: true, spread: 0.25, nod: [0, 0.2], r: 0.0038, leaves: [tuft(8, 0.105, 0.024, { shape: 'spoon', rise: [14, 42], droop: 0.3 })] }),

  // --- Hanging bells, hearts and lanterns
  'bleeding-heart': arching((k, F, s, y) => {
    const f = s * (1 - y * 0.35);
    // The heart: two puffed halves, broad above and drawn in below, their tips turned up and out.
    for (const sd of [-1, 1]) {
      const O: [number, number][] = [[0, 0], [0.014, -0.004], [0.0185, 0.008], [0.013, 0.021], [0.004, 0.0295]];
      const pt = (i: number) => F.o.clone().addScaledVector(F.x, sd * O[i][0] * f).addScaledVector(F.y, O[i][1] * f);
      const mid = (z: number) => F.o.clone().addScaledVector(F.x, sd * 0.007 * f).addScaledVector(F.y, 0.01 * f).addScaledVector(F.u, z * f);
      for (const z of k.far ? [0.004] : [0.0085, -0.0085])
        for (let i = 0; i < 4; i++) k.m.tri(mid(z), pt(i), pt(i + 1), { color: WHITE, petal: true, n: F.u.clone().multiplyScalar(Math.sign(z)).addScaledVector(F.x, sd * 0.3).normalize(), shade: [1.12, 0.85, 0.85], hinge: F.o });
      if (!k.far && y < 0.6) kite(k, F.at(0, 0, 0.028 * f), F.x.clone().multiplyScalar(sd).addScaledVector(F.y, 0.1).normalize(), 0.0105 * f, 0.0065 * f, { up: F.y.clone().negate(), bend: 0.45, shade: [0.95, 1.1] });
    }
    if (y < 0.7) turned(k, F.move(0.026 * f), { profile: [[0.0028 * f, 0], [0.0046 * f, 0.007 * f], [0, 0.0185 * f]], sides: 4, outside: true, edge: [1, 1], shade: [0.95, 1.02] });
  }, { n: 9, stems: 3, from: 0.4, reach: 0.85, hang: 0.014, size: [1.45, 0.8], r: 0.0048, c: '#9a5a4a', leaves: [cut(7, 0.24, { pairs: 3, reach: 0.4, wide: 0.13, rise: [35, 70], round: true, c: '#6a9a58' })] }),
  'solomons-seal': arching(bell(0.027, 0.0058, { lobes: 6, curl: 0.45, mouth: 1.15, neck: 0.6, edge: [0, 1], shade: [0.95, 1] }), { n: 8, stems: 2, from: 0.36, reach: 0.8, hang: 0.017, each: 2, size: [1.45, 1], r: 0.0052, wing: [13, 0.16, 0.04] }),
  fuchsia: arching((k, F, s, y) => {
    turned(k, F, { profile: [[0.0045 * s, 0], [0.006 * s, 0.008 * s], [0.0066 * s, 0.02 * s]], sides: 5, outside: true, shade: [0.8, 1] });
    if (y > 0.6) return bud(k, F.move(0.018 * s), 0.0085 * s, 0.026 * s);
    const S = F.move(0.019 * s);
    ring(k, S, { n: 4, len: 0.036 * s, wid: 0.0145 * s, a0: 1.1, a1: 1.95, tip: 'point', base: 0.6, plain: true, edge: [0, 0], r: 0.004 * s });
    ring(k, S, { n: 4, len: 0.022 * s, wid: 0.024 * s, a0: 0.42, a1: 0.18, tip: 'round', base: 0.6, plain: true, edge: [1, 1], cup: 0.4, r: 0.003 * s });
    if (!k.far) for (let i = 0; i < 4; i++) thread(k, S.o, S.at(0.006 * s, i * 1.6, (i ? 0.042 : 0.06) * s), 0.0014 * s, '#e0407a');
  }, { n: 5, stems: 4, from: 0.5, reach: 0.55, hang: 0.032, size: [1.4, 1], r: 0.005, c: '#8a5a4a', wing: [15, 0.085, 0.024] }),
  'chinese-lantern': arching((k, F, s, y) => {
    if (y > 0.8) return bud(k, F, 0.008 * s, 0.02 * s, '#8fb05a');
    turned(k, F, { profile: [[0.006 * s, 0], [0.025 * s, 0.012 * s], [0.027 * s, 0.028 * s], [0.012 * s, 0.05 * s], [0, 0.062 * s]], sides: k.far ? 4 : 10, lobes: undefined, outside: true, shade: [0.82, 1.04] });
    // (Ribs from top to tip.)
    if (!k.far && k.q > 0.5) for (let i = 0; i < 5; i++) kite(k, F.at(0.007 * s, i * 1.257), F.out(i * 1.257).addScaledVector(F.y, 0.75).normalize(), 0.028 * s, 0.005 * s, { up: F.y, shade: [0.72, 0.8], fold: 0 });
  }, { n: 5, stems: 3, from: 0.42, reach: 0.5, hang: 0.017, size: [1.4, 0.9], r: 0.0056, wing: [13, 0.125, 0.044] }),
  copihue: arching((k, F, s, y) => {
    if (y > 0.8) return bud(k, F, 0.0085 * s, 0.05 * s);
    for (const i of [0, 1]) ring(k, F, { n: 3, len: (0.074 - i * 0.004) * s, wid: 0.034 * s, a0: 0.5, a1: -0.02, tip: 'point', cup: 0.45, base: 0.6, from: i * 1.05, uneven: 0.4, edge: [0, 0.3], shade: [0.8, 1.05], r: 0.003 * s });
    if (!k.far) thread(k, F.o, F.at(0, 0, 0.076 * s), 0.002 * s, '#f6e8b0');
  }, { n: 4, stems: 3, from: 0.5, reach: 0.5, hang: 0.017, size: [1.35, 1.1], r: 0.0045, c: '#6a6a44', wing: [15, 0.11, 0.033, { c: '#3f7038' }] }),
  'virginia-bluebells': arching((k, F, s, y) => {
    if (y > 0.35) return bud(k, F, 0.0052 * s, 0.02 * s, undefined, { edge: 1 });
    turned(k, F, { profile: [[0.0035 * s, 0], [0.0046 * s, 0.015 * s], [0.0075 * s, 0.023 * s], [0.0155 * s, 0.033 * s, 0.0012 * s]], lobes: 5, sides: k.far ? 4 : 5, outside: true, edge: [0.35, 0], shade: [0.85, 1.05] });
  }, { n: 5, stems: 3, from: 0.76, reach: 0.5, upright: 2.4, hang: 0.017, each: 3, size: [1.35, 1], r: 0.0052, leaves: [tuft(7, 0.15, 0.033, { shape: 'spoon', rise: [32, 62], c: '#7fa57a' })], wing: [5, 0.08, 0.023, { c: '#7fa57a' }] }),
  harebell: arching(bell(0.021, 0.0125, { lobes: 5, curl: 0.42, mouth: 1.2, neck: 0.25, shoulder: 0.72, cap: '#5f8a4a', clapper: '#f6f0d8' }), { n: 3, stems: 4, from: 0.74, reach: 0.42, upright: 2.4, hang: 0.021, size: [1.3, 1.05], r: 0.0021, leaves: [tuft(10, 0.12, 0.0025, { shape: 'thin', rise: [35, 75] }), shields(5, 0.016, { tall: [0.04, 0.12], reach: [1, 2.6] })] }),
  'snakes-head': arching((k, F, s) => {
    // Chequered: squares of dusky purple and pale pink.
    const P: [number, number][] = [[0.006, 0], [0.0215, 0.004], [0.0245, 0.017], [0.0235, 0.031], [0.0185, 0.043]];
    const sides = k.far ? 6 : 12;
    const rows = k.far ? 2 : 4;
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < sides; j++) {
        const at = (a: number, b: number) => {
          const [r, y] = P[k.far ? a * 2 : a];
          return F.at(r * s, (b / sides) * Math.PI * 2, (y + (a === rows && b % 2 ? 0.0055 : 0)) * s);
        };
        const n = F.out(((j + 0.5) / sides) * Math.PI * 2).addScaledVector(F.y, i ? 0 : -1).normalize();
        const e = k.far ? 0.35 : (i + j) % 2 ? 0.5 : 0.06;
        const o = { color: WHITE, petal: true, n, hinge: F.o, edge: [e, e, e] as [number, number, number], shade: [0.8 + i * 0.07, 0.87 + i * 0.07, 0.87 + i * 0.07] as [number, number, number] };
        k.m.tri(at(i, j), at(i + 1, j), at(i + 1, j + 1), o);
        k.m.tri(at(i, j), at(i + 1, j + 1), at(i, j + 1), o);
      }
    if (!k.far) thread(k, F.at(0, 0, 0.01 * s), F.at(0, 0, 0.047 * s), 0.002 * s, '#f0d878');
  }, { n: 1, stems: 2, from: 1, reach: 0.34, upright: 3, hang: 0.013, r: 0.0036, c: '#7a8a70', leaves: [upStem(5, 0.12, 0.0036, { shape: 'thin', from: 0.14, to: 0.74, rise: 52, c: '#8aa08a' })] }),
  'crown-imperial': (k) => {
    const h = stalked((q, F, s) => {
      const n = q.far ? 4 : 7;
      const flower = bell(0.075, 0.026, { lobes: 6, curl: 0.5, mouth: 1.22, neck: 0.4, shoulder: 0.95, edge: [0, 0.4], clapper: '#f6e6b0' });
      for (let i = 0; i < n; i++) {
        const az = (i / n) * Math.PI * 2 + q.rng() * 0.2;
        const e = F.at(0.034 * s, az, -0.004);
        stalk(q, F.at(0, 0, -0.012), e, 0.003, undefined);
        flower(q, new Frame(e, F.out(az).multiplyScalar(0.42).addScaledVector(F.y, -1)), s * (0.92 + q.rng() * 0.14), 0);
      }
      const m = q.far ? 7 : 18;
      for (let i = 0; i < m; i++) {
        const az = i * 2.4;
        const up = 0.35 + 0.9 * (i / m);
        kite(q, F.o, F.out(az).addScaledVector(F.y, up).normalize(), (0.1 - 0.02 * (i / m)) * s, 0.017 * s, { up: F.y, c: '#5a9a3e', at: 0.35, bend: -0.12 });
      }
    }, { nod: [0, 0.06], sway: 0.02, r: 0.0105, c: '#5a4a3e', leaves: [upStem(26, 0.17, 0.014, { from: 0.05, to: 0.5, rise: 32, droop: 0.4 })] })(k);
    return h;
  },
  cantua: arching((k, F, s, y) => {
    if (y > 0.7) return bud(k, F, 0.0052 * s, 0.05 * s);
    turned(k, F, { profile: [[0.0045 * s, 0], [0.005 * s, 0.03 * s], [0.0075 * s, 0.062 * s]], sides: 5, outside: true, edge: [1, 0.1], shade: [0.85, 1.02] });
    ring(k, F.move(0.06 * s), { n: 5, len: 0.02 * s, wid: 0.018 * s, a0: 1.0, a1: 1.7, tip: 'round', plain: true, base: 0.5, r: 0.005 * s, edge: [0, 0] });
    if (!k.far) for (let i = 0; i < 3; i++) thread(k, F.at(0, 0, 0.05 * s), F.at(0.004 * s, i * 2.1, 0.084 * s), 0.0012 * s, '#f0d8a0');
  }, { n: 6, stems: 4, from: 0.55, reach: 0.42, hang: 0.017, size: [1.55, 1.3], r: 0.0056, c: '#7a5f44', wing: [12, 0.055, 0.013] }),
  kowhai: arching((k, F, s, y) => {
    if (y > 0.75) return bud(k, F, 0.007 * s, 0.026 * s);
    turned(k, F, { profile: [[0.005 * s, 0], [0.0095 * s, 0.009 * s]], sides: 5, outside: true, solid: '#a5803a' });
    petal(k, F.move(0.006 * s), Math.PI / 2, { len: 0.034 * s, wid: 0.022 * s, a0: 0.3, a1: 0.85, tip: 'round', plain: true, base: 0.5, cup: 0.3 });
    for (const a of [-0.5, 0.5]) petal(k, F.move(0.006 * s), -Math.PI / 2 + a, { len: 0.046 * s, wid: 0.018 * s, a0: 0.18, a1: 0.02, tip: 'round', plain: true, base: 0.5, cup: 0.4 });
    if (!k.far) thread(k, F.o, F.at(0.002, 0, 0.062 * s), 0.0016 * s, '#e8d070');
  }, { n: 5, stems: 4, from: 0.42, reach: 0.5, hang: 0.017, each: 2, size: [1.7, 1.3], r: 0.0068, c: '#8a7050', leaves: [cut(9, 0.17, { up: [0.35, 1], pairs: 6, reach: 0.17, wide: 0.085, round: true, slant: 0.25, rise: [5, 40] })] }),
  'desert-pea': (k) => {
    const n = k.far ? 3 : 4;
    k.up = (t) => V(0, k.h * t, 0);
    for (let j = 0; j < n; j++) {
      const az = j * (6.28 / n) + k.rng() * 0.5;
      const o = V(Math.cos(az), 0, Math.sin(az));
      const top = o.clone().multiplyScalar(k.h * 0.35).setY(k.h * (0.75 + 0.25 * k.rng()));
      stalk(k, V(), top, 0.0042, undefined);
      const m = k.far ? 2 : 3;
      for (let i = 0; i < m; i++) {
        const a = az + (i - (m - 1) / 2) * 0.95;
        const F = new Frame(top.clone(), V(Math.cos(a), 0.05, Math.sin(a)));
        petal(k, F, Math.PI / 2, { len: 0.056, wid: 0.023, a0: 0.9, a1: 0.25, tip: 'point', base: 0.6, plain: true, r: 0.004, edge: [0, 0.2] });
        petal(k, F, -Math.PI / 2, { len: 0.072, wid: 0.023, a0: 1.05, a1: 0.7, tip: 'point', base: 0.6, plain: true, r: 0.004, edge: [0, 0.2] });
        disc(k, F.move(0.006), 0.0115, 0.0125, '#120c12', { top: '#3a3440', sides: 8 });
      }
    }
    cut(12, 0.15, { pairs: 6, reach: 0.2, wide: 0.055, round: true, slant: 0.3, rise: [5, 40], c: '#8fa58c' })(k);
    return k.h;
  },
};
