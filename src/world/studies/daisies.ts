import { Frame, GOLD, ballDir, studded, calyx, disc, floret, petal, ring, stamens, thread, turned, whorls, V, type PetalShape } from '../parts';
import { photoDisc, photoRing, type RaySection } from './photographed';
import { cut, shields, stalked, tuft, upStem, type Bloom, type Study } from './habits';

/** A daisy: rays in one or two rows, laid out round a domed disc of tiny buds. */
interface Daisy extends PetalShape {
  n: number;
  rows?: number;
  disc: { r: number; high: number; c: string; top?: string; dots?: number; dot?: string };
}
const daisy = (o: Daisy): Bloom => (k, F, s, young) => {
  const shut = young ? 1.1 : 0;
  const rows = k.far ? 1 : (o.rows ?? 1);
  for (let i = 0; i < rows; i++) {
    ring(k, F, { tip: 'blunt', plain: o.n > 16, uneven: 1, ...o, len: o.len * s * (1 - i * 0.12), wid: o.wid * s, a0: Math.max(0.1, o.a0 - i * 0.13 - shut), a1: Math.max(0.05, (o.a1 ?? o.a0) - i * 0.12 - shut), r: o.disc.r * s * 0.7, y: i * 0.004 });
  }
  const d = o.disc;
  if (young < 0.5) disc(k, F.move((0.12 * d.r + 0.004 * rows) * s), d.r * s, d.high * s, d.c, { top: d.top, dots: d.dots ?? 12, dot: d.dot });
  calyx(k, F, { n: 6, len: d.r * s * 1.25 + 0.012, wid: d.r * s * 0.7, a: 1.45, a1: 1.6 });
};

/** Florets, bristles or grains packed over a ball or a dome. */
const packed = (r: number, high: number, polar: number, n: number, draw: (k: Parameters<Bloom>[0], F: Frame, i: number, f: number, grow: number) => void, core?: { c: string; k?: number }): Bloom => (k, F, s) => {
  const c = F.move(high * s * 0.25);
  if (core) turned(k, c, { profile: [[r * s * 0.55, -high * s * 0.3], [r * s * (core.k ?? 0.8), high * s * 0.1], [r * s * 0.55, high * s * 0.62], [0, high * s * 0.82]], outside: true, solid: core.c, sides: k.far ? 4 : 7 });
  const m = Math.ceil(k.far ? Math.min(n * 0.3, 14) * k.q : n * k.q);
  const grow = Math.min(1.7, Math.sqrt(n / m));
  for (let i = 0; i < m; i++) {
    const d = ballDir(i, m, polar);
    const p = F.x.clone().multiplyScalar(d.x * r * s).addScaledVector(F.u, d.z * r * s).addScaledVector(F.y, d.y * high * s);
    draw(k, new Frame(c.o.clone().add(p), F.x.clone().multiplyScalar(d.x).addScaledVector(F.u, d.z).addScaledVector(F.y, d.y)), i, i / m, grow);
  }
};

const GOLDEN = '#efb11c';
// Blender ray.json sections 0, 4, 6, 7, 8. Divide X and Z by the 74 mm ray
// length, keeping the asymmetric trace. V follows the original photo strips.
const BELLIS_RAY: readonly RaySection[] = [
  [0, 0.018, 0, -0.018, 0],
  [0.52, 0.082, -0.004, -0.09, 0.5],
  [0.816, 0.102, 0.032, -0.038, 0.8],
  [0.932, 0.074, 0.03, -0.014, 0.93],
  [1, 0.018, 0.018, 0.018, 1],
];

export const DAISIES: Record<string, Study> = {
  aster: stalked(daisy({ n: 26, len: 0.075, wid: 0.011, a0: 1.5, a1: 1.64, tip: 'round', edge: [0, 0.3], disc: { r: 0.021, high: 0.011, c: '#e8a020', top: '#f2c540', dots: 14, dot: '#c9742a' } }), { heads: 4, spread: 0.3, leaves: [upStem(9, 0.11, 0.013, { rise: 35 })] }),
  daisy: stalked((k, F, s, y) => {
    let outerPhase = 0;
    for (const i of [0, 1]) {
      const phase = k.rng() * Math.PI * 2;
      if (i === 0) outerPhase = phase;
      photoRing(k, F, ['daisy-1', 'daisy-2'], {
        n: 17,
        from: k.far || i === 0 ? phase : outerPhase + (Math.PI / 17) * (0.75 + 0.5 * phase / (2 * Math.PI)),
        len: (0.074 - i * 0.008) * s,
        a0: Math.max(0.15, 1.5 - i * 0.14 - y * 1.1),
        a1: Math.max(0.05, 1.64 - i * 0.12 - y * 1.1),
        r: (k.far ? 0.02 : 0.017) * s,
        y: k.far ? i * 0.004 : i * 0.004 * s,
        wide: k.far ? 0.88 : 1.22,
        rows: [0, 3, 6, 8],
        contour: k.far ? undefined : BELLIS_RAY,
        cup: k.far ? undefined : 0.27,
        wavy: k.far ? undefined : 0.13,
        uneven: k.far ? undefined : 1.45,
      });
    }
    if (y < 0.5) photoDisc(k, F.move(0.004 * s), 'daisy-disc', 0.03 * s, 0.02 * s);
    if (!k.far) {
      calyx(k, F.move(-0.003 * s), { n: 6, len: 0.036 * s, wid: 0.015 * s, a: 1.3, a1: 1.51 });
      // The green receptacle joins the stalk to the ray bases and the disc margin.
      turned(k, F, {
        profile: [[0.004 * s, -0.012 * s], [0.018 * s, -0.004 * s], [0.03 * s, 0.0054 * s]],
        outside: true, solid: k.leaf, sides: 7, shade: [0.72, 0.94],
      });
    }
  }, { nod: [0.2, 0.5], r: 0.005, leaves: [tuft(10, 0.1, 0.02, { shape: 'spoon', rise: [12, 35], droop: 0.2 })] }),
  shasta: stalked(daisy({ n: 24, len: 0.115, wid: 0.026, a0: 1.54, a1: 1.68, tip: 'round', rows: 2, disc: { r: 0.042, high: 0.022, c: '#eeb01c', top: '#e0c03a', dots: 20 } }), { heads: 2, spread: 0.24, leaves: [tuft(7, 0.15, 0.016, { rise: [25, 55] }), upStem(4, 0.1, 0.012)] }),
  rudbeckia: stalked(daisy({ n: 14, len: 0.1, wid: 0.028, a0: 1.5, a1: 1.86, tip: 'round', disc: { r: 0.032, high: 0.036, c: '#3a2018', top: '#4c2c1e', dots: 22, dot: '#6a3a22' } }), { heads: 3, spread: 0.26, leaves: [tuft(5, 0.14, 0.028, { shape: 'ovate' }), upStem(5, 0.11, 0.02, { shape: 'ovate' })] }),
  echinacea: stalked((k, F, s, y) => {
    ring(k, F, { n: 15, len: 0.12 * s, wid: 0.027 * s, a0: y ? 0.7 : 1.8, a1: y ? 0.6 : 2.65, tip: 'notch', plain: true, r: 0.03 * s, cup: -0.2, edge: [0, 0.4] });
    studded(k, F, 0.043 * s, 0.05 * s, '#8a3a1c', { top: '#c98a2e', rows: 6, sides: 14, deep: 0.16, dark: 0.22 });
    // (A hedgehog of stiff orange bristles.)
    packed(0.043, 0.052, 1.45, 44, (q, G, _, f) => thread(q, G.o, G.at(0, 0, 0.016 * s), 0.0044 * s, f < 0.3 ? '#c9a03a' : '#e8742a'))(k, F.move(-0.012 * s), s, 0);
    calyx(k, F, { n: 7, len: 0.05 * s, wid: 0.016 * s, a: 1.7 });
  }, { heads: 2, spread: 0.24, r: 0.0065, leaves: [tuft(5, 0.18, 0.024, { rise: [35, 65] }), upStem(5, 0.12, 0.018)] }),
  helenium: stalked((k, F, s, y) => {
    ring(k, F, { n: 13, len: 0.072 * s, wid: 0.032 * s, a0: y ? 0.6 : 1.65, a1: y ? 0.4 : 2.0, tip: 'teeth', base: 0.25, r: 0.02 * s, edge: [0, 0.8] });
    disc(k, F.move(0.004), 0.03 * s, 0.036 * s, '#7a4a1c', { top: '#c98a26', dots: 20, dot: '#e0a834' });
    calyx(k, F, { n: 6, len: 0.034 * s, wid: 0.012 * s, a: 1.8 });
  }, { heads: 5, spread: 0.24, split: 0.5, bud: true, leaves: [upStem(10, 0.12, 0.014, { rise: 42, to: 0.75 })] }),
  'mexican-hat': stalked((k, F, s, y) => {
    ring(k, F, { n: 6, len: 0.066 * s, wid: 0.044 * s, a0: y ? 0.6 : 1.9, a1: y ? 0.4 : 2.75, tip: 'notch', r: 0.014 * s, edge: [0, 1], base: 0.4 });
    studded(k, F, 0.0185 * s, 0.112 * s, '#7a6a4c', { top: '#9aa07a', rows: 8, sides: 10, to: 1.6, deep: 0.07, dark: 0.16 });
  }, { heads: 4, spread: 0.24, leaves: [cut(6, 0.16, { pairs: 4, reach: 0.4, wide: 0.03 })] }),
  sunflower: stalked((k, F, s, y) => {
    const rays = 17;
    let outerPhase = 0;
    for (const [i, a] of [[0, 1.5], [1, 1.32]] as const) {
      // Draw the same phase seeds at both distances and keep the lower row behind
      // the shorter rays. A small jitter keeps the overlap from repeating exactly.
      const phase = k.rng() * Math.PI * 2;
      if (!i) outerPhase = phase;
      const inner = !k.far && i === 1;
      photoRing(k, F, ['sunflower-1', 'sunflower-2', 'sunflower-3'], {
        n: rays,
        from: inner ? outerPhase + (Math.PI / rays) * (0.8 + 0.4 * phase / (2 * Math.PI)) : phase,
        len: (inner ? 0.096 : 0.112) * s,
        a0: y ? 0.3 : inner ? 1.39 : a,
        a1: y ? 0.1 : inner ? 1.61 : a + 0.26,
        r: 0.06 * s,
        y: k.far ? i * 0.004 : i * 0.006 * s,
        // Overlap the staggered shoulders where the green cup shows through.
        wide: k.far ? 1.05 : inner ? 1.42 : 1.28,
        cup: k.far ? undefined : inner ? 0.18 : 0.21,
        wavy: 0.12,
        rows: [0, 2, 4, 6, 8],
      });
    }
    // Tuck the wider golden florets under the shallow seed face at the rim.
    photoDisc(k, F, 'sunflower-disc', (k.far ? 0.079 : 0.09) * s, (k.far ? 0.02 : 0.0098) * s);
    ring(k, F.move(k.far ? 0.002 : 0.0005 * s), {
      n: k.far ? 6 : 18, len: (k.far ? 0.02 : 0.012) * s,
      wid: (k.far ? 0.012 : 0.014) * s, a0: k.far ? 1 : 1.49,
      r: (k.far ? 0.06 : 0.078) * s, y: (k.far ? 0.008 : 0) * s,
      plain: true, tip: 'point', own: '#c98a1c',
    });
    calyx(k, F, { n: 11, len: 0.13 * s, wid: 0.05 * s, a: 1.62, a1: 1.4 });
  }, { headWind: true, nod: [0.75, 1.0], r: 0.011, sway: 0.03, leaves: [upStem(7, 0.24, 0.09, { shape: 'heart', rise: 18, droop: 0.45, from: 0.14, to: 0.82, shrink: 0.6 })] }),
  zinnia: stalked((k, F, s) => {
    for (let i = 0; i < (k.far ? 2 : k.q < 0.7 ? 3 : 4); i++) ring(k, F, { n: 12 - i * 2, len: (0.082 - i * 0.013) * s, wid: 0.032 * s, a0: 1.52 - i * 0.2, a1: 1.62 - i * 0.12, tip: 'round', plain: true, r: 0.018 * s, y: i * 0.007 * s, edge: [0, 0.5] });
    disc(k, F.move(0.018 * s), 0.02 * s, 0.022 * s, '#8a3a26', {});
    for (let i = 0; i < (k.far ? 0 : 8); i++) floret(k, new Frame(F.at(0.02 * s, i * 0.7, 0.032 * s), F.out(i * 0.7).addScaledVector(F.y, 1.5)), { n: 5, r: 0.009 * s, tip: 'point', shade: [1, 1], a: 1.2, eye: '#f6c92e', eyeR: 0.6 });
    calyx(k, F, { n: 7, len: 0.034 * s, wid: 0.022 * s, a: 1.4 });
  }, { heads: 3, spread: 0.24, leaves: [upStem(8, 0.12, 0.028, { per: 2, shape: 'ovate', rise: 28 })] }),
  dahlia: stalked((k, F, s, y) => {
    whorls(k, F.move(0.01), { n: y ? 16 : 62, len: 0.092 * s, wid: 0.042 * s, a: y ? [0.7, 0.05] : [2.15, 0.1], curl: -0.25, small: 0.4, tip: 'point', cup: 0.75, plain: true, r0: 0.2, rise: 0.36, edge: [0, 0.35], base: 0.45, shade: [0.6, 1] });
    calyx(k, F, { n: 6, len: 0.045 * s, wid: 0.026 * s, a: 1.9 });
  }, { heads: 2, spread: 0.24, r: 0.0065, leaves: [upStem(9, 0.14, 0.036, { per: 2, shape: 'ovate', rise: 26 })] }),
  chrysanthemum: stalked((k, F, s, y) => {
    whorls(k, F.move(0.008), { n: y ? 16 : 66, len: 0.075 * s, wid: 0.021 * s, a: y ? [0.7, 0.05] : [2.0, 0.1], curl: -0.6, small: 0.5, tip: 'round', cup: 0.5, plain: true, r0: 0.16, rise: 0.26, edge: [0, 0.4], shade: [0.62, 1.02] });
    calyx(k, F, { n: 6, len: 0.03 * s, wid: 0.018 * s, a: 1.7 });
  }, { heads: 2, spread: 0.26, leaves: [cut(9, 0.12, { up: [0.08, 0.72], pairs: 3, reach: 0.34, wide: 0.13, rise: [15, 45], round: true })] }),
  marigold: stalked((k, F, s, y) => {
    whorls(k, F.move(0.006), { n: y ? 14 : 58, len: 0.052 * s, wid: 0.036 * s, a: y ? [0.7, 0.05] : [1.9, 0.15], curl: 0.1, small: 0.8, tip: 'notch', plain: true, wavy: 0.35, r0: 0.16, rise: 0.55, edge: [0, 0.4], shade: [0.62, 1.02], base: 0.4 });
    turned(k, F.move(-0.034 * s), { profile: [[0.006 * s, 0], [0.017 * s, 0.012 * s], [0.02 * s, 0.036 * s]], outside: true, solid: k.leaf, sides: 6 });
  }, { heads: 3, spread: 0.32, leaves: [cut(10, 0.12, { up: [0.06, 0.7], pairs: 5, reach: 0.3, wide: 0.05, rise: [15, 45] })] }),
  calendula: stalked(daisy({ n: 24, len: 0.066, wid: 0.015, a0: 1.5, a1: 1.6, rows: 2, tip: 'blunt', disc: { r: 0.022, high: 0.01, c: '#8a3f1a', top: '#a85a22', dots: 12, dot: '#e09a2a' } }), { heads: 3, spread: 0.3, bud: true, leaves: [upStem(9, 0.12, 0.018, { shape: 'spoon', rise: 32 })] }),
  gaillardia: stalked(daisy({ n: 13, len: 0.078, wid: 0.036, a0: 1.5, a1: 1.62, tip: 'teeth', tipC: '#f4c02c', eye: ['#a8241c', 0.42], base: 0.3, disc: { r: 0.03, high: 0.022, c: '#7a2a1c', top: '#a8482a', dots: 22, dot: '#e0a034' } }), { heads: 3, spread: 0.28, leaves: [tuft(6, 0.13, 0.016, { rise: [22, 50] }), upStem(4, 0.09, 0.012)] }),
  cosmos: stalked(daisy({ n: 8, len: 0.105, wid: 0.068, a0: 1.48, a1: 1.56, tip: 'teeth', eye: ['#c23a86', 0.14], base: 0.3, disc: { r: 0.02, high: 0.011, c: GOLDEN, dots: 14, dot: '#f6d45a' } }), { heads: 3, spread: 0.26, bud: true, r: 0.0042, leaves: [cut(9, 0.15, { up: [0.05, 0.75], pairs: 5, reach: 0.42, wide: 0.014, rise: [20, 55] })] }),
  'chocolate-cosmos': stalked(daisy({ n: 8, len: 0.074, wid: 0.05, a0: 1.42, a1: 1.52, tip: 'round', base: 0.3, edge: [0, 0.5], disc: { r: 0.018, high: 0.012, c: '#2a1210', dots: 14, dot: '#8a5a3a' } }), { heads: 3, spread: 0.26, bud: true, r: 0.004, leaves: [tuft(5, 0.12, 0.012, { rise: [20, 50] }), cut(5, 0.13, { up: [0.05, 0.4], pairs: 3, reach: 0.34, wide: 0.05 })] }),
  coreopsis: stalked(daisy({ n: 8, len: 0.076, wid: 0.05, a0: 1.48, a1: 1.56, tip: 'teeth', base: 0.24, disc: { r: 0.019, high: 0.013, c: '#dc9416', top: '#eab42c', dots: 14, dot: '#f2c840' } }), { heads: 4, spread: 0.26, r: 0.004, leaves: [tuft(9, 0.14, 0.009, { rise: [30, 62] })] }),
  tithonia: stalked(daisy({ n: 12, len: 0.092, wid: 0.044, a0: 1.5, a1: 1.66, tip: 'round', base: 0.35, disc: { r: 0.034, high: 0.02, c: '#c9761a', top: '#eaa52a', dots: 20, dot: '#f6cc48' } }), { heads: 3, spread: 0.24, r: 0.0085, leaves: [upStem(8, 0.2, 0.062, { shape: 'heart', rise: 24, droop: 0.4, shrink: 0.55 })] }),
  'swan-river-daisy': stalked(daisy({ n: 14, len: 0.044, wid: 0.0165, a0: 1.5, a1: 1.6, tip: 'blunt', disc: { r: 0.012, high: 0.008, c: GOLDEN, dots: 8 } }), { heads: 6, spread: 0.5, split: 0.2, r: 0.003, leaves: [cut(9, 0.09, { up: [0.03, 0.6], pairs: 3, reach: 0.4, wide: 0.02 })] }),
  gerbera: stalked((k, F, s, y) => {
    daisy({ n: 26, len: 0.098, wid: 0.022, a0: 1.54, a1: 1.62, rows: 2, tip: 'round', disc: { r: 0.026, high: 0.01, c: '#7f8a3a', top: '#8a4a34', dots: 0 } })(k, F, s, y);
    ring(k, F.move(0.006), { n: k.far ? 5 : 16, len: 0.034 * s, wid: 0.01 * s, a0: 0.9, a1: 1.15, tip: 'point', plain: true, r: 0.018 * s, edge: [0.2, 0.7] });
  }, { nod: [0.25, 0.55], r: 0.0065, leaves: [tuft(8, 0.19, 0.036, { shape: 'spoon', rise: [18, 45], droop: 0.35 })] }),
  gazania: stalked(daisy({ n: 16, len: 0.07, wid: 0.03, a0: 1.5, a1: 1.6, tip: 'point', eye: ['#3a1f16', 0.24], base: 0.6, disc: { r: 0.02, high: 0.008, c: '#e0981c', dots: 14, dot: '#f2c23a' } }), { heads: 2, clump: true, spread: 0.6, leaves: [tuft(12, 0.13, 0.011, { rise: [18, 55], c: '#6f8f5c' })] }),
  'african-daisy': stalked(daisy({ n: 16, len: 0.08, wid: 0.025, a0: 1.52, a1: 1.62, tip: 'round', edge: [0.3, 0], disc: { r: 0.018, high: 0.01, c: '#2c2a52', top: '#4a4a7c', dots: 12, dot: '#d8a83c' } }), { heads: 3, spread: 0.42, split: 0.25, leaves: [upStem(10, 0.075, 0.015, { shape: 'spoon', rise: 34, to: 0.5 })] }),
  'spider-mum': stalked((k, F, s, y) => {
    whorls(k, F.move(0.01), { n: y ? 14 : 58, len: 0.115 * s, wid: 0.013 * s, a: y ? [0.5, 0.05] : [2.0, 0.15], curl: -0.8, small: 0.6, tip: 'round', cup: 0.9, plain: true, base: 0.8, r0: 0.08, rise: 0.16, edge: [0, 0.2], shade: [0.7, 1.02] });
    calyx(k, F, { n: 6, len: 0.03 * s, wid: 0.02 * s, a: 1.7 });
  }, { leaves: [cut(8, 0.14, { up: [0.08, 0.76], pairs: 3, reach: 0.34, wide: 0.13, rise: [15, 45], round: true })] }),
  everlasting: stalked((k, F, s, y) => {
    for (let i = 0; i < (k.far ? 2 : 4); i++) ring(k, F, { n: 14 - i, len: (0.058 - i * 0.006) * s, wid: 0.021 * s, a0: (y ? 0.4 : 1.5) - i * 0.2, a1: (y ? 0.1 : 1.42) - i * 0.24, tip: 'point', plain: true, base: 0.7, r: 0.026 * s, y: i * 0.005 * s, edge: [0.2, 0.2], shade: [0.8, 1.04] });
    disc(k, F.move(0.004), 0.03 * s, 0.014 * s, '#d98a1a', { top: '#efb52e', dots: 14, dot: '#f6cc48' });
  }, { heads: 3, spread: 0.26, bud: true, leaves: [upStem(11, 0.1, 0.011, { rise: 40 })] }),
  cornflower: stalked((k, F, s, y) => {
    // Each outer floret is a flaring trumpet cut into deep points.
    const n = k.far ? 4 : k.q < 0.7 ? 6 : 9;
    for (let i = 0; i < n; i++) {
      const az = (i / n) * 6.283 + (k.rng() - 0.5) * 0.2;
      const d = F.out(az).multiplyScalar(y ? 0.4 : 1.25).addScaledVector(F.y, 0.62).normalize();
      const G = new Frame(F.at(0.006 * s, az, 0.004), d);
      turned(k, G, { profile: [[0.002 * s, 0], [0.005 * s, 0.024 * s], [0.019 * s, 0.05 * s, 0.02 * s]], lobes: k.far ? 3 : 6, sharp: true, shade: [0.72, 1.05], hinge: F.o });
    }
    stamens(k, F, { n: 14, len: 0.036 * s, spread: 0.75, inner: 0.1, c: '#6a3a9a', tip: '#3a2464', size: 0.09, w: 0.07 });
    turned(k, F.move(-0.036 * s), { profile: [[0.005 * s, 0], [0.0155 * s, 0.012 * s], [0.0145 * s, 0.026 * s], [0.008 * s, 0.038 * s]], outside: true, solid: '#5f7a4a', sides: 7, shade: [1, 0.72] });
  }, { heads: 4, spread: 0.24, bud: false, r: 0.0036, leaves: [upStem(10, 0.12, 0.006, { shape: 'thin', rise: 55, c: '#7f9a7a' })] }),
  edelweiss: stalked((k, F, s) => {
    ring(k, F, { n: 7, len: 0.066 * s, wid: 0.022 * s, a0: 1.42, a1: 1.62, tip: 'point', uneven: 2.4, r: 0.01 * s, shade: [0.88, 1.02], edge: [0, 0] });
    ring(k, F, { n: 5, len: 0.042 * s, wid: 0.018 * s, a0: 1.24, a1: 1.42, tip: 'point', uneven: 2.4, r: 0.01 * s, y: 0.003, shade: [0.92, 1.04], edge: [0, 0] });
    for (let i = 0; i < (k.far ? 1 : 6); i++) disc(k, F.move(0).at(i ? 0.0145 * s : 0, i * 1.257) && new Frame(F.at(i ? 0.0145 * s : 0, i * 1.257, 0.004), F.y), 0.0085 * s, 0.007 * s, '#c9bf86', { sides: 5, dots: 3, dot: '#e0cf6a' });
  }, { heads: 2, clump: true, spread: 0.35, c: '#9aa88a', r: 0.004, leaves: [tuft(9, 0.07, 0.009, { rise: [20, 55], c: '#9fae90' }), upStem(5, 0.04, 0.006, { c: '#a9b59c' })] }),
  'flannel-flower': stalked((k, F, s, y) => {
    ring(k, F, { n: 10, len: 0.076 * s, wid: 0.036 * s, a0: y ? 0.4 : 1.5, a1: y ? 0.2 : 1.58, tip: 'point', r: 0.02 * s, shade: [0.9, 1.02], edge: [0, 0], tipC: '#b9c49a' });
    studded(k, F.move(0.004), 0.034 * s, 0.025 * s, '#cfcba6', { top: '#a9b382', rows: 6, sides: 13, dark: 0.14 });
  }, { heads: 3, spread: 0.3, bud: true, c: '#8a9a78', leaves: [cut(9, 0.13, { up: [0.05, 0.6], pairs: 3, reach: 0.4, wide: 0.05, c: '#8fa58a' })] }),

  // --- Heads of tiny flowers in a button or a ball
  'billy-buttons': stalked((k, F, s) => studded(k, F.move(0.034 * s), 0.038 * s, 0.037 * s, '#eeb71c', { to: 3, rows: 8, sides: 14, deep: 0.1, dark: 0.12, shade: [0.72, 1.08] }), { heads: 3, clump: true, spread: 0.22, nod: [0, 0.15], r: 0.0038, leaves: [tuft(12, 0.2, 0.008, { rise: [40, 72], c: '#8fa28a' })] }),
  'globe-amaranth': stalked((k, F, s) => {
    calyx(k, F, { n: 2, len: 0.045 * s, wid: 0.026 * s, a: 1.4 });
    const n = Math.ceil((k.far ? 12 : 46) * k.q);
    turned(k, F, { profile: [[0.016 * s, 0], [0.026 * s, 0.016 * s], [0.022 * s, 0.038 * s], [0, 0.05 * s]], outside: true, sides: 6, shade: [0.62, 0.8] });
    for (let i = 0; i < n; i++) {
      const f = i / n;
      petal(k, new Frame(F.at(0, 0, f * 0.034 * s), F.y), i * GOLD, { len: 0.021 * s, wid: 0.018 * s, a0: 0.95 - f * 0.65, a1: 0.35, tip: 'point', plain: true, cup: 0.5, r: 0.024 * s * Math.sin(1 + f * 1.7), shade: [0.75, 1.08], edge: [0, 0.4] });
    }
  }, { heads: 4, spread: 0.28, split: 0.35, nod: [0, 0.3], leaves: [upStem(8, 0.085, 0.019, { per: 2, shape: 'ovate' })] }),
  thrift: stalked((k, F, s) => {
    packed(0.03, 0.026, 1.7, 26, (q, G, _i, _f, g) => floret(q, G, { n: 5, r: 0.0125 * s * g, w: 0.85, a: 1.15, edge: [0, 0.2], shade: [0.75, 1.02] }), { c: '#a86a80', k: 0.8 })(k, F, s, 0);
    calyx(k, F, { n: 5, len: 0.026 * s, wid: 0.016 * s, a: 1.4, c: '#a08a6a' });
  }, { heads: 5, clump: true, spread: 0.32, nod: [0, 0.2], r: 0.0026, leaves: [tuft(26, 0.085, 0.0032, { shape: 'thin', rise: [18, 75], droop: 0.25 })] }),
  ageratum: stalked((k, F, s) => {
    for (let j = 0; j < (k.far ? 3 : 5); j++) {
      const G = new Frame(F.at(j ? 0.024 * s : 0, j * 1.57, j ? 0.002 : 0.01 * s), F.y.clone().addScaledVector(F.out(j * 1.57), j ? 0.5 : 0));
      const n = Math.ceil((k.far ? 6 : 30) * Math.max(0.7, k.q));
      turned(k, G, { profile: [[0.01 * s, 0], [0.009 * s, 0.007 * s], [0, 0.011 * s]], outside: true, sides: 5, shade: [0.6, 0.85] });
      for (let i = 0; i < n; i++) {
        const d = ballDir(i, n, 1.5, j);
        const q = G.x.clone().multiplyScalar(d.x).addScaledVector(G.u, d.z).addScaledVector(G.y, d.y);
        thread(k, G.o.clone().addScaledVector(q, 0.004 * s), G.o.clone().addScaledVector(q, 0.024 * s), 0.0062 * s * (k.far ? 2.2 : 1), null, { hinge: F.o, shade: [0.66, 1.08], edge: [0, 0.7] });
      }
    }
  }, { heads: 3, spread: 0.42, split: 0.25, nod: [0, 0.35], leaves: [upStem(9, 0.075, 0.028, { shape: 'heart', rise: 24 })] }),
  'globe-thistle': stalked((k, F, s) => {
    const c = F.move(0.05 * s);
    turned(k, F, { profile: [[0.012 * s, 0.006 * s], [0.036 * s, 0.03 * s], [0.036 * s, 0.066 * s], [0, 0.092 * s]], outside: true, sides: 7, shade: [0.5, 0.62] });
    const n = Math.ceil((k.far ? 18 : 92) * k.q);
    for (let i = 0; i < n; i++) {
      const d = ballDir(i, n, 2.85);
      const q = c.x.clone().multiplyScalar(d.x).addScaledVector(c.u, d.z).addScaledVector(c.y, d.y);
      floret(k, new Frame(c.o.clone().addScaledVector(q, 0.037 * s), q), { n: 3, r: 0.025 * s * Math.min(1.35, Math.sqrt((k.far ? 18 : 92) / n)), w: 0.42, a: 0.42, tip: 'point', edge: [0, 0.4], shade: [0.62, 1.06] });
    }
  }, { heads: 3, spread: 0.2, split: 0.5, nod: [0, 0.2], r: 0.007, c: '#8a9a86', leaves: [cut(8, 0.24, { up: [0.03, 0.6], pairs: 5, reach: 0.34, wide: 0.07, c: '#6f8a62', slant: 0.5 })] }),
  'sea-holly': stalked((k, F, s) => {
    ring(k, F, { n: 13, len: 0.1 * s, wid: 0.016 * s, a0: 1.2, a1: 1.4, tip: 'point', plain: true, r: 0.012 * s, uneven: 1.4, shade: [0.72, 1.06], edge: [0, 0.3] });
    // (Each bract is cut into fine spines.)
    for (let i = 0; i < (k.far ? 0 : 26); i++) {
      const az = (i / 26) * 6.283;
      const a = F.at(0.052 * s, az, 0.017 * s);
      thread(k, a, F.at(0.098 * s, az + (i % 2 ? 0.16 : -0.16), 0.03 * s), 0.0026 * s, null, { hinge: F.o, shade: [0.85, 1.08] });
    }
    studded(k, F, 0.021 * s, 0.054 * s, '#5f7f9f', { top: '#93aab0', rows: 7, sides: 10, deep: 0.22, dark: 0.25 });
  }, { heads: 3, spread: 0.22, split: 0.55, nod: [0, 0.35], c: '#6f8a9a', leaves: [tuft(6, 0.17, 0.04, { shape: 'heart', rise: [20, 50] }), upStem(5, 0.08, 0.018, { c: '#7f98a0', from: 0.35, to: 0.8 })] }),
  scabious: stalked((k, F, s, y) => {
    ring(k, F, { n: 9, len: 0.062 * s, wid: 0.054 * s, a0: y ? 0.4 : 1.35, a1: y ? 0.2 : 1.55, tip: 'teeth', wavy: 0.3, r: 0.02 * s, base: 0.45, edge: [0, 0.4] });
    packed(0.034, 0.026, 1.45, 30, (q, G, i) => (i % 2 ? floret(q, G, { n: 4, r: 0.0115 * s, a: 0.9, w: 0.95, shade: [0.72, 0.98], edge: [0.2, 0.6] }) : thread(q, G.o, G.at(0, 0, 0.018 * s), 0.002 * s, '#f0ecf2')), { c: '#8a8fa0', k: 0.95 })(k, F.move(0.004), s, 0);
    calyx(k, F, { n: 8, len: 0.032 * s, wid: 0.01 * s, a: 1.5 });
  }, { heads: 3, spread: 0.26, nod: [0.15, 0.5], r: 0.0036, leaves: [cut(6, 0.15, { pairs: 4, reach: 0.3, wide: 0.05 }), upStem(3, 0.08, 0.008, { from: 0.35 })] }),
  astrantia: stalked((k, F, s, y) => {
    ring(k, F, { n: 14, len: 0.07 * s, wid: 0.021 * s, a0: y ? 0.4 : 1.32, a1: y ? 0.3 : 1.5, tip: 'point', r: 0.004, plain: true, shade: [0.8, 1.04], edge: [0.3, 0] });
    studded(k, F, 0.034 * s, 0.036 * s, null, { rows: 4, sides: 10, to: 1.5, dark: 0.16, deep: 0.16, shade: [0.72, 1] });
    const n = Math.ceil((k.far ? 5 : 20) * k.q);
    for (let i = 0; i < n; i++) {
      const d = ballDir(i, n, 1.2, 0.5);
      const p = F.o.clone().addScaledVector(F.x, d.x * 0.037 * s).addScaledVector(F.u, d.z * 0.037 * s).addScaledVector(F.y, d.y * 0.04 * s);
      floret(k, new Frame(p, V().subVectors(p, F.o)), { n: 5, r: 0.012 * s, tip: 'point', a: 1, shade: [0.95, 1.12] });
    }
  }, { heads: 4, spread: 0.24, split: 0.55, nod: [0.05, 0.4], leaves: [(k) => shields(6, 0.08, { lobes: 5, deep: 0.5, tall: [0.12, 0.35] })(k), upStem(2, 0.07, 0.016, { from: 0.5, to: 0.6 })] }),
};
