import { Frame, GOLD, tri, type Kit, type Point, V, bud, calyx, colour, disc, kite, oval, petal, ring, speck, stalk, stamens, thread, turned, whorls } from '../parts';
import { petalUV } from '../../render/leafSkin';
import { blade, cut, dir, palms, shields, spire, stalked, swords, tuft, upStem, arching, type Bloom, type Leaves, type Study } from './habits';
import { photoPetal, photoRing } from './photographed';
import { funnel } from './spires';

// Reduced rear outline from tools/blender/pansy.py, fitted to the existing wing tile.
// Sample the violet ends of the tile, leaving the pale throat markings on the cheeks.
const pansyBack = [
  [0.000, -0.032, 0, 0.032, 0.560],
  [0.376, -0.207, 0, 0.207, 0.670],
  [0.500, -0.245, 0, 0.245, 0.725],
  [0.624, -0.258, 0, 0.258, 0.780],
  [0.753, -0.245, 0, 0.245, 0.835],
  [0.876, -0.204, 0, 0.204, 0.890],
  [0.957, -0.129, 0, 0.129, 0.945],
  [1.000, -0.000, 0, 0.000, 1.000],
] as const;

/** A bowl of broad petals round a boss of stamens and a middle. */
interface Bowl {
  n: number;
  len: number;
  wid: number;
  a0: number;
  a1: number;
  rows?: number;
  tip?: 'round' | 'point' | 'notch' | 'blunt';
  wavy?: number;
  cup?: number;
  eye?: [string, number];
  edge?: [number, number];
  base?: number;
  shade?: [number, number];
  /** The button in the middle: how wide, how high, its colour. */
  mid?: [number, number, string, string?];
  st?: { n: number; len: number; spread: number; c: string; tip?: string; inner?: number; size?: number; curve?: number };
  sepals?: [number, number, number?];
  uneven?: number;
}
const bowl = (o: Bowl): Bloom => (k, F, s, young) => {
  const shut = young * 1.1;
  const rows = o.rows ?? 1;
  const per = Math.ceil(o.n / rows);
  const from = k.rng() * 6;
  for (let i = 0; i < rows; i++)
    ring(k, F, { n: per, len: o.len * s * (1 - i * 0.07), wid: o.wid * s, a0: Math.max(0.08, o.a0 - i * 0.12 - shut), a1: Math.max(0.02, o.a1 - i * 0.12 - shut), tip: o.tip ?? 'round', wavy: o.wavy, cup: o.cup ?? 0.25, eye: o.eye, edge: o.edge ?? [0, 0.5], base: o.base ?? 0.4, shade: o.shade, from: from + (i * Math.PI) / per, uneven: o.uneven ?? 0.8, r: 0.003 });
  if (young < 0.5) {
    if (o.mid) disc(k, F.move(0.003 * s), o.mid[0] * s, o.mid[1] * s, o.mid[2], { top: o.mid[3], sides: 8 });
    if (o.st) stamens(k, F.move(0.003 * s), { inner: 0.45, r: (o.mid?.[0] ?? 0.004) * s, ...o.st, len: o.st.len * s, spread: o.st.spread });
  }
  if (o.sepals) calyx(k, F, { n: 5, len: o.sepals[0] * s, wid: o.sepals[1] * s, a: o.sepals[2] ?? 1.5 });
};
/** A cup of three petals inside three. */
const goblet = (len: number, wid: number, a0: number, a1: number, o: { eye?: [string, number]; tip?: 'round' | 'point'; edge?: [number, number]; st?: [number, string, string?]; stigma?: string; cup?: number; tube?: [number, number, string]; shade?: [number, number]; base?: number } = {}): Bloom => (k, F, s, young) => {
  if (o.tube && !k.far) turned(k, F.move(-o.tube[1] * s), { profile: [[o.tube[0] * 0.8 * s, 0], [o.tube[0] * s, o.tube[1] * s]], sides: 5, outside: true, solid: o.tube[2] });
  for (const i of [0, 1]) ring(k, F, { n: 3, len: len * s * (1 - i * 0.05), wid: wid * s, a0: a0 - i * 0.1 - young * 0.3, a1: a1 - i * 0.06 - young * 0.3, tip: o.tip ?? 'round', from: (i * Math.PI) / 3 + 0.4, cup: o.cup ?? 0.45, eye: o.eye, edge: o.edge ?? [0, 0.5], base: o.base ?? 0.5, uneven: 0.6, r: 0.004 * s, shade: o.shade });
  if (o.st) stamens(k, F, { n: o.st[0], len: len * 0.42 * s, spread: 0.3, c: o.st[2] ?? '#e8d8a0', tip: o.st[1], size: 0.16, w: 0.05 });
  if (o.stigma) for (let i = 0; i < 3; i++) kite(k, F.at(0, 0, len * 0.35 * s), F.out(i * 2.1).multiplyScalar(0.5).addScaledVector(F.y, 1).normalize(), len * 0.35 * s, len * 0.13 * s, { up: F.out(i * 2.1), c: o.stigma, at: 0.8 });
};
/** A flower with a face: petals each their own way. `[azimuth, length, width, angle at base, angle at tip]`. */
type Look = [number, number, number, number, number][];
const face = (petals: Look, o: { eye?: [string, number]; tip?: 'round' | 'notch' | 'point'; wavy?: number; edge?: [number, number]; mid?: string; midR?: number; spur?: [number, number, string?]; whisk?: string; whiskOn?: number[]; base?: number; cup?: number } = {}): Bloom => (k, F, s, young) => {
  petals.forEach(([az, len, wid, a0, a1], i) => petal(k, F, az, { len: len * s, wid: wid * s, a0: a0 - young * 0.8, a1: a1 - young, tip: o.tip ?? 'round', eye: o.eye && (o.whiskOn ?? petals.map((_, j) => j)).includes(i) ? o.eye : undefined, wavy: o.wavy, edge: o.edge ?? [0, 0.5], base: o.base ?? 0.4, plain: petals.length > 5, y: i * 0.0006, cup: o.cup }));
  if (o.mid && !k.far) speck(k, F.at(0, 0, 0.002), F.y, (o.midR ?? 0.0045) * s, o.mid);
  if (o.whisk && !k.far) for (const i of o.whiskOn ?? [2, 3, 4]) for (const d of [-0.28, 0, 0.28]) if (petals[i]) kite(k, F.at(petals[i][1] * 0.12 * s, petals[i][0] + d, 0.0065 * s), F.out(petals[i][0] + d * 0.7), petals[i][1] * 0.36 * s, 0.0021 * s, { up: F.y, c: o.whisk, fold: 0 });
  if (o.spur) kite(k, F.o, F.y.clone().negate().addScaledVector(F.u, 0.25).normalize(), o.spur[0] * s, o.spur[1] * s, { up: F.u, fold: 1, c: o.spur[2], shade: [0.95, 0.8] });
};
const T = Math.PI / 2;

// Metre-scale cross-sections from tools/blender/iris.py: reach, height, half width, cup.
const irisStandard = [
  [0, 0, .005, 0], [.012, .022, .012, .002], [.025, .043, .023, .005],
  [.034, .064, .032, .008], [.030, .081, .034, .009],
  [.019, .093, .027, .007], [.005, .097, .016, .004], [-.006, .095, 0, 0],
] as const;
const irisFall = [
  [0, 0, .005, 0], [.013, .013, .008, .001], [.026, .023, .013, .002],
  [.043, .026, .020, .003], [.060, .020, .028, .005],
  [.071, .006, .030, .006], [.076, -.014, .026, .005],
  [.079, -.032, .014, .003], [.080, -.038, 0, 0],
] as const;

/** One standard or fall, with a folded, softly ruffled surface and an attached beard. */
function irisPetal(k: Kit, F: Frame, az: number, scale: number, falls: boolean) {
  const profile = falls ? irisFall : irisStandard;
  const out = F.out(az);
  const side = F.out(az + T);
  const axis = V().crossVectors(out, F.y).normalize();
  // Match the original hinges and closing angles so the existing bloom and seed rules apply.
  const h = { hinge: F.o, axis, close: falls ? 1.41 : .044 };
  const phase = k.rng() * 6;
  const across = [-1, -.42, 0, .42, 1];
  const rows = profile.map(([reach, height, width, cup], row) => {
    const t = row / (profile.length - 1);
    const [r0, y0] = profile[Math.max(0, row - 1)];
    const [r1, y1] = profile[Math.min(profile.length - 1, row + 1)];
    const normal = F.y.clone().multiplyScalar(r1 - r0).addScaledVector(out, y0 - y1).normalize();
    return across.map((w): Point => {
      const ruffle = Math.sin(row * 2.3 + w * 5 + phase) * Math.min(.0022, width * .12) * t * Math.abs(w) ** 2;
      const fold = cup * w * w + ruffle;
      const p = F.o.clone().addScaledVector(out, (reach + .004 * Math.sin(phase) * t) * scale)
        .addScaledVector(F.y, (height + .003 * Math.cos(phase) * t) * scale)
        .addScaledVector(side, w * width * scale)
        .addScaledVector(normal, fold * scale);
      const n = normal.clone().addScaledVector(side, -w * .28).normalize();
      const shade = (falls ? .80 : 1.05) + .11 * Math.sin(t * 2.7 + .35) - .08 * Math.abs(w);
      const throat = falls && row >= 1 && row <= 3 && Math.abs(w) < .5;
      return { p, n, c: [shade, t * .45, throat ? colour(w === 0 ? '#c9aeb2' : '#94748a') : undefined],
        uv: petalUV(false, t, w) };
    });
  });
  for (let row = 0; row < rows.length - 1; row++) {
    const a = rows[row];
    const b = rows[row + 1];
    for (let col = 0; col < across.length - 1; col++) {
      tri(k, a[col], b[col], a[col + 1], h);
      if (row < rows.length - 2) tri(k, a[col + 1], b[col], b[col + 1], h);
    }
  }
  if (!falls) return;
  // Short tapered hairs rooted just inside the central faces. Every vertex shares the
  // fall's hinge and axis, including when the shader folds, varies, or drops the fall.
  for (let i = 0; i < 30; i++) {
    const station = 1.45 + i * .081;
    const row = Math.floor(station);
    const a = rows[row][2];
    const b = rows[row + 1][2];
    const n = a.n.clone().lerp(b.n, station - row).normalize();
    const sway = Math.sin(i * GOLD + phase);
    const root = a.p.clone().lerp(b.p, station - row)
      .addScaledVector(side, sway * .003 * scale).addScaledVector(n, -.00085 * scale);
    const tip = root.clone().addScaledVector(n, (.0035 + .0012 * Math.cos(i * GOLD)) * scale)
      .addScaledVector(out, .0025 * scale).addScaledVector(side, sway * .0016 * scale);
    const point = (p: Point['p'], tint: string): Point => ({ p, n, c: [1, 0, colour(tint)] });
    tri(k, point(root.clone().addScaledVector(side, -.0009 * scale), '#b49051'),
      point(tip, i % 4 === 0 ? '#e4bb68' : '#fff1c7'),
      point(root.clone().addScaledVector(side, .0009 * scale), '#d2ac65'), h);
  }
}
/** One ring of leaves beneath the flower. */
const ruff = (n: number, len: number, half: number, at: number, o: { rise?: number; c?: string; cutTo?: number } = {}): Leaves => (k) => {
  const p = k.up(at);
  const m = k.far ? Math.ceil(n * 0.6) : n;
  const a = k.rng() * 6;
  for (let i = 0; i < m; i++) {
    const az = a + (i / m) * Math.PI * 2;
    const d = dir(az, o.rise ?? 0.3);
    if (o.cutTo) for (let j = 0; j < (k.far ? 1 : o.cutTo); j++) blade(k, p, dir(az + (j - (o.cutTo - 1) / 2) * 0.5, o.rise ?? 0.3), len * (j % 2 ? 1 : 0.85), half, { c: o.c, droop: 0.2 });
    else blade(k, p, d, len, half, { shape: 'ovate', droop: 0.25, c: o.c });
  }
};

export const BLOOMS: Record<string, Study> = {
  // --- Bowls and saucers
  anemone: stalked(bowl({ n: 8, rows: 2, len: 0.064, wid: 0.052, a0: 1.3, a1: 1.42, mid: [0.0125, 0.011, '#8fa83a', '#a9bf4a'], st: { n: 26, len: 0.021, spread: 1.05, c: '#f0d27a', tip: '#eeb01c', size: 0.17 } }), { heads: 3, spread: 0.26, bud: true, r: 0.0045, leaves: [cut(5, 0.18, { pairs: 3, reach: 0.42, wide: 0.14, round: true, rise: [30, 60] }), ruff(3, 0.075, 0.02, 0.5)] }),
  poppy: stalked(bowl({ n: 4, rows: 2, len: 0.076, wid: 0.096, a0: 0.75, a1: 1.42, wavy: 0.3, base: 0.35, eye: ['#1c1016', 0.24], mid: [0.0105, 0.017, '#8a9a4a', '#5f6f34'], st: { n: 24, len: 0.018, spread: 1, c: '#3a2434', tip: '#1c1220', size: 0.18 } }), { heads: 2, clump: true, spread: 0.24, r: 0.0038, bud: true, nod: [0.1, 0.45], leaves: [cut(9, 0.17, { pairs: 5, reach: 0.27, wide: 0.075, rise: [15, 55] })] }),
  'oriental-poppy': stalked(bowl({ n: 6, rows: 2, len: 0.108, wid: 0.122, a0: 0.7, a1: 1.38, wavy: 0.34, base: 0.35, eye: ['#160c12', 0.28], mid: [0.0175, 0.022, '#4a4436', '#2a1f2a'], st: { n: 40, len: 0.028, spread: 1.05, c: '#2a1a2e', tip: '#1a1020', size: 0.17 } }), { r: 0.0075, nod: [0.1, 0.4], leaves: [cut(10, 0.28, { pairs: 7, reach: 0.22, wide: 0.05, rise: [18, 58], c: '#5f8a54' }), cut(2, 0.14, { up: [0.15, 0.3], pairs: 5, reach: 0.22, wide: 0.05, c: '#5f8a54' })] }),
  'california-poppy': stalked(bowl({ n: 4, rows: 2, len: 0.054, wid: 0.07, a0: 0.72, a1: 1.2, base: 0.25, edge: [0, 0.7], st: { n: 12, len: 0.015, spread: 0.55, c: '#e8902a', tip: '#f0b83a', size: 0.2 } }), { heads: 4, clump: true, spread: 0.42, bud: true, r: 0.0032, leaves: [cut(12, 0.11, { pairs: 5, reach: 0.36, wide: 0.03, c: '#7fa08a', rise: [15, 62] })] }),
  'blue-poppy': stalked(bowl({ n: 5, len: 0.074, wid: 0.076, a0: 1.05, a1: 1.42, wavy: 0.2, mid: [0.0065, 0.018, '#8fa84a'], st: { n: 34, len: 0.022, spread: 1.05, c: '#e8dcb0', tip: '#eeb42a', size: 0.17 } }), { heads: 3, spread: 0.24, split: 0.5, nod: [0.8, 1.25], r: 0.006, bud: true, leaves: [tuft(7, 0.21, 0.026, { rise: [35, 65], c: '#6a9a5a' }), upStem(4, 0.12, 0.017, { c: '#6a9a5a' })] }),
  windflower: stalked(bowl({ n: 7, len: 0.052, wid: 0.044, a0: 1.1, a1: 1.36, eye: ['#f6eef4', 0.2], mid: [0.0125, 0.0115, '#1c1c3a', '#2c2c54'], st: { n: 24, len: 0.018, spread: 1.15, c: '#2a2450', tip: '#1c1a3c', size: 0.18 } }), { heads: 2, clump: true, spread: 0.32, r: 0.0046, leaves: [ruff(3, 0.05, 0.007, 0.72, { cutTo: 3 }), cut(7, 0.13, { pairs: 4, reach: 0.34, wide: 0.05 })] }),
  hellebore: stalked(bowl({ n: 5, len: 0.056, wid: 0.057, a0: 1.05, a1: 1.3, tip: 'point', base: 0.55, edge: [0.35, 0], mid: [0.0055, 0.0085, '#a8b86a'], st: { n: 30, len: 0.016, spread: 0.95, c: '#dfe3b0', tip: '#f0e6a8', size: 0.2 } }), { heads: 4, spread: 0.32, split: 0.35, nod: [0.95, 1.45], r: 0.0056, c: '#7f8a5a', bud: true, leaves: [palms(6, 7, 0.095, 0.0135, { tall: [0.3, 0.6], reach: 0.11, c: '#3f6a3c' })] }),
  'wood-anemone': stalked(bowl({ n: 7, len: 0.037, wid: 0.0225, a0: 1.32, a1: 1.42, mid: [0.0052, 0.0062, '#9ab04a'], st: { n: 20, len: 0.0115, spread: 0.95, c: '#f4eec8', tip: '#f0c83a', size: 0.2 } }), { heads: 3, clump: true, spread: 0.55, r: 0.0024, c: '#8a7a5a', leaves: [ruff(3, 0.044, 0.0092, 0.6, { cutTo: 3 }), palms(4, 5, 0.034, 0.0085, { tall: [0.3, 0.6], reach: 0.05 })] }),
  'mount-cook-lily': stalked(bowl({ n: 15, rows: 2, len: 0.062, wid: 0.031, a0: 1.32, a1: 1.44, mid: [0.0135, 0.0125, '#a8b43a', '#8fa83a'], st: { n: 28, len: 0.015, spread: 1.15, c: '#f0dc7a', tip: '#efc02c', size: 0.2 } }), { heads: 4, spread: 0.26, split: 0.45, r: 0.0065, bud: true, leaves: [shields(6, 0.105, { tall: [0.18, 0.42], reach: [0.7, 1.3], dish: 0.3, c: '#3f7a3e' })] }),
  peony: stalked((k, F, s) => {
    ring(k, F, { n: 8, len: 0.09 * s, wid: 0.075 * s, a0: 1.05, a1: 1.3, tip: 'round', cup: 0.4, base: 0.5, edge: [0, 0.4], uneven: 1.2 });
    whorls(k, F.move(0.006 * s), { n: 38, len: 0.074 * s, wid: 0.05 * s, a: [1.05, 0.1], curl: -0.35, small: 0.7, tip: 'notch', plain: true, wavy: 0.4, cup: 0.4, base: 0.45, edge: [0.15, 0.7], shade: [0.62, 1.05], r0: 0.16, rise: 0.12 });
    calyx(k, F, { n: 5, len: 0.05 * s, wid: 0.028 * s, a: 1.6 });
  }, { heads: 2, spread: 0.32, r: 0.0085, nod: [0.2, 0.6], leaves: [palms(9, 6, 0.115, 0.0175, { tall: [0.3, 0.72], reach: 0.11, c: '#3f7038' })] }),
  ranunculus: stalked((k, F, s, y) => {
    whorls(k, F, { n: y ? 12 : 48, len: 0.05 * s, wid: 0.049 * s, a: y ? [0.5, 0.1] : [1.35, 0.12], curl: -0.75, small: 0.42, tip: 'round', plain: true, cup: 0.5, base: 0.55, edge: [0, 0.4], shade: [0.62, 1.05], r0: 0.12, rise: 0.12 });
    if (!y) disc(k, F.move(0.021 * s), 0.0075 * s, 0.0085 * s, '#5f7a34', { sides: 7 });
    calyx(k, F, { n: 5, len: 0.028 * s, wid: 0.017 * s, a: 1.7 });
  }, { heads: 3, clump: true, spread: 0.3, bud: true, r: 0.0052, leaves: [cut(9, 0.15, { pairs: 3, reach: 0.4, wide: 0.1, round: true })] }),
  begonia: stalked((k, F, s, y) => {
    ring(k, F, { n: 6, len: 0.056 * s, wid: 0.055 * s, a0: 1.3, a1: 1.55, tip: 'round', base: 0.5, plain: true, edge: [0, 0.4] });
    whorls(k, F.move(0.004), { n: y ? 10 : 34, len: 0.046 * s, wid: 0.044 * s, a: [1.25, 0.12], curl: -0.45, small: 0.4, tip: 'round', plain: true, cup: 0.4, wavy: 0.15, base: 0.55, edge: [0, 0.45], shade: [0.66, 1.05], r0: 0.12, rise: 0.24 });
  }, { heads: 3, spread: 0.46, split: 0.25, nod: [0.25, 0.7], r: 0.007, c: '#a8644a', leaves: [upStem(8, 0.12, 0.046, { shape: 'heart', from: 0.08, to: 0.7, rise: 20, c: '#3f7038' })] }),
  'moss-rose': stalked((k, F, s) => {
    ring(k, F, { n: 7, len: 0.031 * s, wid: 0.028 * s, a0: 1.3, a1: 1.5, tip: 'notch', plain: true, wavy: 0.2 });
    ring(k, F, { n: 6, len: 0.0235 * s, wid: 0.022 * s, a0: 0.9, a1: 1.1, tip: 'notch', plain: true, wavy: 0.25, y: 0.002 });
    stamens(k, F, { n: 14, len: 0.0105 * s, spread: 0.75, inner: 0.2, c: '#f0c040', tip: '#f6d048', size: 0.2, w: 0.1 });
  }, { heads: 5, clump: true, spread: 1.05, nod: [0.05, 0.5], r: 0.0036, c: '#b0705a', leaves: [tuft(26, 0.052, 0.0036, { shape: 'thin', rise: [5, 60], droop: 0.1, spread: 0.075, c: '#7aa055' })] }),
  // --- Cups and goblets
  tulip: stalked(goblet(0.088, 0.065, 0.85, -0.22, { tip: 'point', eye: ['#2a1a1c', 0.1], st: [6, '#2a1c24'], cup: 0.55, base: 0.42 }), { nod: [0, 0.16], r: 0.0068, sway: 0.03, c: '#7fa56a', leaves: [tuft(3, 0.27, 0.034, { shape: 'ovate', rise: [58, 78], droop: 0.3, c: '#7a9f7a', spread: 0.004 })] }),
  crocus: stalked(goblet(0.062, 0.039, 0.78, 0.6, { stigma: '#f0701c', st: [3, '#f2c63a'], tube: [0.0055, 0.045, '#ece4f4'], edge: [0.2, 0] }), { heads: 3, clump: true, spread: 0.3, nod: [0, 0.2], r: 0.0045, c: '#ece4f0', leaves: [tuft(13, 0.105, 0.0026, { shape: 'thin', rise: [35, 78], droop: 0.35 })] }),
  'autumn-crocus': stalked(goblet(0.066, 0.0265, 0.62, 0.62, { stigma: '#f0a03a', st: [6, '#f0b83a'], tube: [0.0052, 0.05, '#f2ecf6'], tip: 'point', edge: [0.1, 0.3] }), { heads: 4, clump: true, spread: 0.32, nod: [0, 0.25], r: 0.0045, c: '#f0eaf2' }),
  aconite: stalked((k, F, s) => {
    ring(k, F, { n: 11, len: 0.046 * s, wid: 0.012 * s, a0: 1.42, a1: 1.6, tip: 'point', plain: true, own: '#4f8a34', uneven: 1.4 });
    goblet(0.036, 0.0295, 1.02, 0.62, { cup: 0.5, base: 0.6 })(k, F.move(0.003), s, 0);
    stamens(k, F, { n: 16, len: 0.0165 * s, spread: 0.6, inner: 0.2, c: '#f0cf4a', tip: '#f0b82c', size: 0.18 });
  }, { heads: 3, clump: true, spread: 0.55, nod: [0, 0.25], r: 0.0036, c: '#8a8a5a', leaves: [palms(3, 6, 0.036, 0.0078, { tall: [0.3, 0.5], reach: 0.055 })] }),
  'pasque-flower': stalked((k, F, s, y) => {
    ring(k, F.move(-0.012 * s), { n: 12, len: 0.034 * s, wid: 0.0042 * s, a0: 0.9, a1: 0.6, tip: 'point', plain: true, own: '#a8b098' });
    goblet(0.057, 0.032, 0.95, 0.75, { tip: 'point', edge: [0, 0.3] })(k, F, s, y);
    stamens(k, F, { n: 30, len: 0.0165 * s, spread: 0.85, inner: 0.1, c: '#f0c040', tip: '#f2c02a', size: 0.2 });
    kite(k, F.o, F.y, 0.024 * s, 0.0055 * s, { up: F.u, c: '#6a2a7a', fold: 1 });
  }, { heads: 3, clump: true, spread: 0.36, nod: [0.15, 0.7], r: 0.0045, c: '#a5ad90', leaves: [cut(10, 0.12, { pairs: 5, reach: 0.32, wide: 0.03, c: '#8fa57e' })] }),
  trillium: stalked((k, F, s) => {
    ring(k, F, { n: 3, len: 0.048 * s, wid: 0.013 * s, a0: 1.62, a1: 1.8, tip: 'point', plain: true, own: '#5f8f44', from: 0.3 });
    ring(k, F, { n: 3, len: 0.078 * s, wid: 0.058 * s, a0: 1.25, a1: 1.62, tip: 'point', from: 0.3 + Math.PI / 3, wavy: 0.12, base: 0.45, uneven: 0.4 });
    stamens(k, F, { n: 6, len: 0.021 * s, spread: 0.35, c: '#f0d04a', tip: '#f2c22c', size: 0.16, w: 0.1 });
  }, { nod: [0.35, 0.7], r: 0.0056, c: '#8a7a54', leaves: [ruff(3, 0.155, 0.062, 0.74, { rise: 0.18, c: '#4a7f3a' })] }),
  'balloon-flower': stalked((k, F, s, y) => {
    if (y > 0.4) return turned(k, F, { profile: [[0.006 * s, 0], [0.024 * s, 0.014 * s], [0.02 * s, 0.034 * s], [0, 0.043 * s]], sides: 5, outside: true, shade: [0.8, 1.05] });
    turned(k, F, { profile: [[0.006 * s, 0.002 * s], [0.027 * s, 0.014 * s], [0.04 * s, 0.016 * s, 0.02 * s]], lobes: 5, sharp: true, shade: [0.7, 1.04], edge: [0.3, 0] });
    for (let i = 0; i < 5; i++) kite(k, F.at(0, 0, 0.005 * s), F.out(i * 1.257).multiplyScalar(0.6).addScaledVector(F.y, 0.8).normalize(), 0.0165 * s, 0.0055 * s, { up: F.y, c: '#f4f0fa' });
    calyx(k, F, { n: 5, len: 0.017 * s, wid: 0.008 * s });
  }, { heads: 4, spread: 0.3, bud: true, leaves: [upStem(12, 0.08, 0.021, { shape: 'ovate', rise: 28 })] }),
  // --- Bulbs: trumpets, stars and falls
  daffodil: stalked((k, F, s) => {
    for (const i of [0, 1]) ring(k, F, { n: 3, len: 0.066 * s, wid: 0.044 * s, a0: 1.42, a1: 1.6, tip: 'point', from: T + i * 1.047, uneven: 0.6, base: 0.5, edge: [0, 0.4], y: i * 0.001, cup: 0.2 });
    turned(k, F, { profile: [[0.0135 * s, 0.001], [0.0185 * s, 0.022 * s], [0.022 * s, 0.045 * s], [0.0295 * s, 0.054 * s, 0.0032 * s]], lobes: 8, sides: k.far ? 5 : k.q < 0.6 ? 8 : 16, own: '#f2a81c', shade: [0.62, 1.06], sharp: true });
    if (!k.far) kite(k, F.o, F.y, 0.036 * s, 0.006 * s, { up: F.u, c: '#f6d860', fold: 1 });
    stalk(k, F.at(0, 0, -0.026 * s), F.o, 0.0046 * s, colour('#8fae5a'));
  }, { heads: 2, clump: true, spread: 0.2, nod: [1.35, 1.6], r: 0.0056, leaves: [tuft(7, 0.3, 0.0092, { shape: 'ribbon', rise: [58, 82], droop: 0.2, c: '#6f9a6a' })] }),
  iris: stalked((k, F, s, y) => {
    if (y > 0.4) return bud(k, F, 0.011 * s, 0.068 * s);
    for (let i = 0; i < 3; i++) {
      const az = T + 1.047 + i * 2.094;
      if (k.far) {
        petal(k, F, az, { len: 0.096 * s, wid: 0.062 * s, a0: 0.65, a1: 2.8, tip: 'round', base: 0.32, wavy: 0.22, edge: [0, 0.35], shade: [0.85, 1] });
        petal(k, F, az + 1.047, { len: 0.09 * s, wid: 0.064 * s, a0: 0.72, a1: -0.72, tip: 'round', base: 0.3, wavy: 0.22, cup: 0.5, edge: [0.3, 0.8], shade: [0.8, 1.1] });
        continue;
      }
      irisPetal(k, F, az, s, true);
      irisPetal(k, F, az + 1.047, s, false);
      // Preserve the four random draws the old beard grains used before the next pair and leaves.
      for (let j = 0; j < 4; j++) k.rng();
    }
  }, { nod: [0, 0.08], r: 0.0075, sway: 0.03, leaves: [swords(7, 0.42, 0.018, { c: '#6f9a72' })] }),
  lily: stalked((k, F, s, y) => {
    if (y > 0.5) return bud(k, F, 0.0125 * s, 0.075 * s);
    for (const i of [0, 1]) photoRing(k, F, i ? ['lily-1'] : ['lily-3', 'lily-2'], { n: 3, len: 0.114 * s, a0: 0.62, a1: 2.0, from: 0.4 + i * 1.047, uneven: 0.5, wide: i ? 0.95 : 0.88, cup: 0.3, wavy: 0.12, y: i * 0.002 });
    stamens(k, F, { n: 6, len: 0.076 * s, spread: 0.36, curve: 0.3, c: '#d8e0a8', tip: '#9a4a1c', size: 0.13, w: 0.022 });
    thread(k, F.o, F.at(0.008 * s, 0, 0.088 * s), 0.0022 * s, '#cfd890');
  }, { heads: 3, spread: 0.2, split: 0.68, nod: [0.7, 1.25], bud: true, r: 0.0068, leaves: [upStem(22, 0.12, 0.0115, { rise: 28, to: 0.74, droop: 0.35 })] }),
  'tiger-lily': stalked((k, F, s, y) => {
    if (y > 0.5) return bud(k, F, 0.0125 * s, 0.066 * s);
    for (const i of [0, 1]) ring(k, F, { n: 3, len: 0.1 * s, wid: (i ? 0.036 : 0.028) * s, a0: 0.85, a1: 3.7, tip: 'point', from: 0.4 + i * 1.047, base: 0.5, uneven: 0.4, plain: true, edge: [0, 0.2] });
    if (!k.far) for (let i = 0; i < 18; i++) {
      const az = 0.4 + (i % 6) * 1.047 + (k.rng() - 0.5) * 0.35;
      const t = 0.012 + Math.floor(i / 6) * 0.009;
      speck(k, F.at(t * s, az, (0.0105 + Math.floor(i / 6) * 0.0032) * s), F.y, 0.0021 * s, '#3a1410');
    }
    stamens(k, F, { n: 6, len: 0.072 * s, spread: 0.3, curve: 0.35, c: '#f09a5a', tip: '#6a2a18', size: 0.12, w: 0.022 });
  }, { heads: 5, spread: 0.2, split: 0.55, nod: [2.2, 2.7], r: 0.0072, c: '#5a4a3a', leaves: [upStem(30, 0.12, 0.0085, { rise: 28, to: 0.72, droop: 0.35 })] }),
  daylily: stalked((k, F, s, y) => {
    if (y > 0.5) return bud(k, F, 0.011 * s, 0.062 * s);
    for (const i of [0, 1]) ring(k, F, { n: 3, len: 0.094 * s, wid: (i ? 0.045 : 0.029) * s, a0: 0.42, a1: 1.62, tip: 'round', from: 0.4 + i * 1.047, base: 0.35, uneven: 0.5, eye: ['#f6cf3a', 0.26], wavy: i ? 0.2 : 0, edge: [0, 0.4] });
    stamens(k, F, { n: 6, len: 0.066 * s, spread: 0.2, curve: 0.45, c: '#f6d878', tip: '#5a3418', size: 0.09, w: 0.024 });
  }, { heads: 3, spread: 0.16, split: 0.74, nod: [0.55, 1.05], bud: true, r: 0.0058, leaves: [tuft(15, 0.42, 0.0098, { shape: 'strap', rise: [42, 78], droop: 0.75 })] }),
  'madonna-lily': stalked((k, F, s, y) => {
    if (y > 0.4) return bud(k, F, 0.0125 * s, 0.076 * s);
    for (const i of [0, 1]) ring(k, F, { n: 3, len: 0.102 * s, wid: (i ? 0.047 : 0.036) * s, a0: 0.25, a1: 1.55, tip: 'point', from: 0.4 + i * 1.047, base: 0.4, uneven: 0.4, edge: [0, 0] });
    stamens(k, F, { n: 6, len: 0.074 * s, spread: 0.26, c: '#e6ecc8', tip: '#f0b81c', size: 0.13, w: 0.022 });
  }, { heads: 5, spread: 0.15, split: 0.7, nod: [0.85, 1.35], bud: true, r: 0.0078, leaves: [upStem(26, 0.12, 0.011, { rise: 42, to: 0.74, shrink: 0.45 })] }),
  amaryllis: stalked((k, F, s) => {
    const n = k.far ? 2 : 3;
    for (let j = 0; j < n; j++) {
      const az = j * (6.283 / n) + 0.3;
      const G = new Frame(F.at(0.024 * s, az, 0.006 * s), F.out(az).addScaledVector(F.y, 0.12));
      stalk(k, F.o, G.o, 0.0048 * s, undefined);
      for (const i of [0, 1]) ring(k, G, { n: 3, len: 0.112 * s, wid: (i ? 0.055 : 0.045) * s, a0: 0.35, a1: 1.28, tip: 'point', from: T + i * 1.047, base: 0.35, uneven: 0.4, plain: true, eye: ['#8fae4a', 0.12], edge: [0, 0.4] });
      stamens(k, G, { n: 5, len: 0.082 * s, spread: 0.18, curve: 0.2, c: '#f0c8b8', tip: '#f0cf5a', size: 0.08, w: 0.02 });
    }
  }, { nod: [0, 0.06], r: 0.0125, sway: 0.02, leaves: [tuft(5, 0.36, 0.0185, { shape: 'ribbon', rise: [42, 72], droop: 0.6 })] }),
  'tiger-flower': stalked((k, F, s) => {
    ring(k, F, { n: 3, len: 0.084 * s, wid: 0.076 * s, a0: 0.9, a1: 1.62, tip: 'round', from: T, base: 0.5, uneven: 0.4, eye: ['#f2c83a', 0.26], edge: [0, 0] });
    ring(k, F, { n: 3, len: 0.034 * s, wid: 0.024 * s, a0: 0.95, a1: 1.55, tip: 'point', from: T + 1.047, own: '#f2c83a', plain: true });
    if (!k.far) for (let i = 0; i < 21; i++) speck(k, F.at((0.011 + (i % 3) * 0.0062) * s, i * 0.9, (0.0085 + (i % 3) * 0.0028) * s), F.y, 0.0036 * s, '#a81c1a');
    thread(k, F.o, F.at(0, 0, 0.037 * s), 0.0036 * s, '#e0502a');
    for (let i = 0; i < 3; i++) kite(k, F.at(0, 0, 0.033 * s), F.out(i * 2.09).addScaledVector(F.y, 0.8).normalize(), 0.0135 * s, 0.0036 * s, { up: F.y, c: '#e8b43a' });
  }, { heads: 2, clump: true, spread: 0.24, nod: [0.35, 0.9], leaves: [swords(5, 0.34, 0.0145)] }),
  gentian: stalked((k, F, s) => {
    turned(k, F, { profile: [[0.006 * s, 0], [0.0125 * s, 0.022 * s], [0.02 * s, 0.05 * s], [0.031 * s, 0.055 * s, 0.007 * s]], lobes: 5, sharp: true, shade: [0.55, 1.08], edge: [0.1, 0] });
    if (!k.far) for (let i = 0; i < 10; i++) speck(k, F.at(0.0165 * s, i * 0.63, 0.046 * s), F.y, 0.0021 * s, '#6f9a6a');
    calyx(k, F, { n: 5, len: 0.024 * s, wid: 0.0075 * s, a: 0.4 });
  }, { heads: 3, clump: true, spread: 0.7, nod: [0.1, 0.55], r: 0.0036, leaves: [tuft(16, 0.05, 0.0095, { shape: 'ovate', rise: [8, 42], droop: 0.15, spread: 0.035, c: '#4f8240' })] }),
  // --- Flowers with a face
  pansy: stalked((k, F, s, y) => {
    // Two broad petals behind, one at either side over them, and the lip in front.
    const one = (cut: string, az: number, len: number, wide: number, a0: number, a1: number, z: number, flip = false) => photoPetal(k, F, cut, az, { len: len * s, wide, a0: a0 - y * 0.8, a1: a1 - y, y: z * s, cup: 0.14, wavy: 0.1, flip, rows: [0, 2, 3, 4, 5, 6, 7, 8] });
    if (k.far) {
      one('pansy-wing', T + 0.42, 0.047, 1.05, 1.44, 1.52, -0.0016);
      one('pansy-wing', T - 0.42, 0.047, 1.05, 1.44, 1.52, -0.0012, true);
    } else {
      // Keep the original hinges and axes so the shader preserves seeded petal variation.
      for (const flip of [false, true]) {
        photoPetal(k, F, 'pansy-wing', T + (flip ? -0.42 : 0.42), {
          len: (flip ? 0.044 : 0.052) * s, wide: 2.16, contour: pansyBack, shade: 0.29,
          a0: 1.52 - y * 0.8, a1: 1.62 - y, y: (flip ? -0.0012 : -0.0016) * s,
          cup: 0.17, wavy: 0.14, flip,
        });
      }
    }
    one('pansy-wing', Math.PI - 0.24, 0.042, 1, 1.36, 1.46, 0.0004);
    one('pansy-wing', 0.24, 0.042, 1, 1.36, 1.46, 0.0008, true);
    one('pansy-lip', -T, 0.042, 1, 1.32, 1.5, 0.0016);
    if (!k.far) {
      // A low golden eye covers the five joins without consuming another seed.
      const eye: Point = { p: F.at(0.006 * s, -T, 0.004 * s), n: F.y, c: [1.08, 0] };
      const rim = (a: number): Point => ({
        p: F.at(0.0049 * s, a, 0.002 * s).addScaledVector(F.out(-T), 0.006 * s),
        n: F.y.clone().addScaledVector(F.out(a), 0.85).normalize(),
        c: [0.66 + 0.12 * Math.sin(a), 0],
      });
      const color = colour('#efae24');
      for (let i = 0; i < 6; i++) tri(k, rim(i * Math.PI / 3), rim((i + 1) * Math.PI / 3), eye, { petal: false, color });
      // Keep the underside joined to the stem even when the lip folds away.
      tri(k, rim(5 * Math.PI / 3), rim(4 * Math.PI / 3), { p: F.at(0, 0, -0.003), n: F.u.clone().negate(), c: [0.72, 0] }, { petal: false, color });
    }
  }, { heads: 4, clump: true, spread: 0.46, nod: [1.05, 1.35], r: 0.0036, leaves: [tuft(14, 0.08, 0.015, { shape: 'spoon', rise: [20, 65] })] }),
  'sweet-violet': stalked(face([[T - 0.42, 0.0245, 0.0175, 1.35, 1.75], [T + 0.42, 0.0245, 0.0175, 1.35, 1.75], [-0.12, 0.0235, 0.0165, 1.2, 1.35], [Math.PI + 0.12, 0.0235, 0.0165, 1.2, 1.35], [-T, 0.0275, 0.0245, 1.1, 1.3]], { eye: ['#ece6f6', 0.24], whiskOn: [2, 3, 4], whisk: '#2a1450', mid: '#f0a03a', midR: 0.0024, spur: [0.0145, 0.0062] }), { heads: 4, clump: true, spread: 0.62, nod: [1.35, 1.7], r: 0.0021, leaves: [tuft(3, 0.02, 0.004), (k) => { const n = k.far ? 4 : 9; for (let i = 0; i < n; i++) { const d = dir(i * GOLD); const p = d.clone().multiplyScalar(0.03 + 0.024 * k.rng()).setY(k.h * (0.25 + 0.35 * k.rng())); stalk(k, V(), p, 0.0015); blade(k, p, d.clone().setY(-0.12).normalize(), 0.048, 0.022, { shape: 'heart', droop: 0.2, c: '#3f7a36' }); } }] }),
  primrose: stalked((k, F, s) => {
    ring(k, F, { n: 5, len: 0.034 * s, wid: 0.0335 * s, a0: 1.38, a1: 1.5, tip: 'notch', base: 0.3, uneven: 0.6, eye: ['#eeb026', 0.24], edge: [0.2, 0.3] });
    if (!k.far) speck(k, F.at(0, 0, 0.001), F.y, 0.0036 * s, '#b8c04a');
  }, { heads: 7, clump: true, spread: 0.5, nod: [0.15, 0.7], r: 0.0026, c: '#b0a878', leaves: [tuft(12, 0.115, 0.024, { shape: 'spoon', rise: [8, 38], droop: 0.3, c: '#5f9440' })] }),
  petunia: stalked((k, F, s, y) => {
    if (y > 0.4) return bud(k, F, 0.006 * s, 0.046 * s);
    turned(k, F, { profile: [[0.0055 * s, -0.026 * s], [0.0105 * s, -0.004 * s], [0.021 * s, 0.009 * s], [0.047 * s, 0.0125 * s, 0.0035 * s]], lobes: 5, sharp: false, shade: [0.48, 1.06], edge: [0, 0.35] });
    if (!k.far) for (let i = 0; i < 5; i++) kite(k, F.at(0.0135 * s, i * 1.257, 0.0085 * s), F.out(i * 1.257).addScaledVector(F.y, 0.12).normalize(), 0.03 * s, 0.0034 * s, { up: F.y, shade: [0.62, 0.72], fold: 0 });
    calyx(k, F.move(-0.026 * s), { n: 5, len: 0.017 * s, wid: 0.006 * s, a: 0.7 });
  }, { heads: 5, spread: 0.62, split: 0.12, nod: [0.35, 1.0], bud: true, r: 0.0046, leaves: [upStem(15, 0.065, 0.0195, { shape: 'ovate', rise: 28, from: 0.05, to: 0.75 })] }),
  nasturtium: stalked((k, F, s) => {
    const P: Look = [[T - 0.45, 0.041, 0.038, 1.1, 1.42], [T + 0.45, 0.041, 0.038, 1.1, 1.42], [-0.32, 0.043, 0.036, 1.05, 1.42], [Math.PI + 0.32, 0.043, 0.036, 1.05, 1.42], [-T, 0.043, 0.036, 1.05, 1.42]];
    face(P, { base: 0.24, wavy: 0.22, whisk: '#7a1410', whiskOn: [0, 1], mid: '#f2b82c', midR: 0.005, spur: [0.034, 0.0085, '#e8902a'] })(k, F, s, 0);
  }, { heads: 4, clump: true, spread: 0.58, nod: [0.75, 1.3], r: 0.0032, leaves: [shields(11, 0.044, { tall: [0.18, 0.75], reach: [0.8, 3.2], dish: 0.12, flat: 72, c: '#6fa04a' })] }),
  sweetpea: stalked((k, F, s) => {
    const n = k.far ? 2 : 3;
    for (let j = 0; j < n; j++) {
      const e = F.o.clone().add(V(0, j * 0.034 * s, 0)).addScaledVector(F.x, (j % 2 ? 1 : -1) * 0.0135 * s);
      stalk(k, F.o, e, 0.0021, undefined);
      const G = new Frame(e, V(F.y.x + (j % 2 ? 0.6 : -0.6) * F.x.x, 0.15, F.y.z + (j % 2 ? 0.6 : -0.6) * F.x.z));
      // The banner, broad and notched, behind; two wings folded over the keel.
      petal(k, G, T, { len: 0.043 * s, wid: 0.062 * s, a0: 0.65, a1: 1.75, tip: 'notch', base: 0.35, wavy: 0.16, edge: [0, 0.5] });
      for (const sd of [-1, 1]) petal(k, G, T + sd * 0.95, { len: 0.029 * s, wid: 0.026 * s, a0: 0.45, a1: 0.75, tip: 'round', base: 0.4, plain: true, edge: [0.4, 1], y: 0.003, shade: [0.82, 1.1] });
      kite(k, G.o, G.y, 0.019 * s, 0.013 * s, { up: G.u, fold: 1.2, edge: [0.6, 1] });
    }
  }, { heads: 4, spread: 0.28, split: 0.35, nod: [1.1, 1.5], r: 0.0042, sway: 0.09, leaves: [upStem(14, 0.062, 0.0165, { per: 2, shape: 'ovate', to: 0.86, rise: 35, c: '#6f9f5f' }), (k) => { if (!k.far) for (let i = 0; i < 6; i++) { const b = k.up(0.25 + i * 0.12); thread(k, b, b.clone().add(dir(i * 2.4, 0.8).multiplyScalar(0.075)), 0.0011, '#7fae5a'); } }] }),
  'passion-flower': stalked((k, F, s) => {
    for (const i of [0, 1]) ring(k, F, { n: 5, len: 0.074 * s, wid: 0.03 * s, a0: 1.42, a1: 1.56, tip: 'round', from: i * 0.628, base: 0.6, uneven: 0.4, plain: true, edge: [0, 0], y: i * 0.0012 });
    // A flat ring of threads: purple at the heart, white, then blue.
    const n = k.far ? 14 : 46;
    for (let i = 0; i < n; i++) {
      const az = (i / n) * 6.283;
      const L = (0.046 + (i % 2) * 0.004) * s;
      for (const [a, b, c] of k.far ? ([[0.004, 1, '#6a6ab8']] as const) : ([[0.004, 0.36, '#4a1c5a'], [0.36, 0.62, '#f2eef6'], [0.6, 1, '#4a5ac0']] as const)) thread(k, F.at(L * a, az, 0.0052 * s), F.at(L * b, az, 0.0072 * s), (k.far ? 0.0036 : 0.0021) * s, c, { face: F.y });
    }
    turned(k, F, { profile: [[0.0036 * s, 0.004 * s], [0.0042 * s, 0.022 * s]], sides: 5, outside: true, solid: '#a8b86a' });
    for (let i = 0; i < 5; i++) {
      const az = i * 1.257;
      thread(k, F.at(0, 0, 0.018 * s), F.at(0.0165 * s, az, 0.0195 * s), 0.0018 * s, '#a8b86a', { face: F.y });
      kite(k, F.at(0.0165 * s, az - 0.42, 0.0195 * s), F.out(az + T), 0.0145 * s, 0.0062 * s, { up: F.y, c: '#eebc34' });
    }
    for (let i = 0; i < 3; i++) kite(k, F.at(0, 0, 0.024 * s), F.out(i * 2.09 + 0.3).addScaledVector(F.y, 0.35).normalize(), 0.0185 * s, 0.0062 * s, { up: F.y, c: '#4a1c3a', at: 0.85 });
  }, { heads: 2, spread: 0.42, nod: [0.55, 1.05], r: 0.0048, sway: 0.12, leaves: [palms(8, 5, 0.075, 0.0125, { tall: [0.15, 0.85], reach: 0.075, tilt: 0 })] }),
  columbine: stalked((k, F, s) => {
    ring(k, F, { n: 5, len: 0.047 * s, wid: 0.022 * s, a0: 1.32, a1: 1.62, tip: 'point', from: 0, uneven: 0.4, base: 0.45, plain: true, edge: [0, 0] });
    for (let i = 0; i < 5; i++) {
      const az = i * 1.257 + 0.628;
      petal(k, F, az, { len: 0.03 * s, wid: 0.024 * s, a0: 0.42, a1: 0.3, tip: 'round', base: 0.6, plain: true, edge: [1, 1], cup: 0.4, r: 0.004 * s });
      kite(k, F.at(0.0075 * s, az), F.out(az).multiplyScalar(0.42).addScaledVector(F.y, -1).normalize(), 0.048 * s, 0.0056 * s, { up: F.out(az), at: 0.1, fold: 0.6, bend: 0.12, shade: [1, 0.85] });
    }
    stamens(k, F, { n: 11, len: 0.03 * s, spread: 0.2, inner: 0.1, c: '#f0e08a', tip: '#f0c02c', size: 0.1, w: 0.035 });
  }, { heads: 4, spread: 0.26, split: 0.4, nod: [0.8, 1.5], r: 0.0032, bud: true, leaves: [shields(8, 0.04, { lobes: 3, deep: 0.36, tall: [0.12, 0.42], reach: [1, 2.6], c: '#7fa582' })] }),
  nigella: stalked((k, F, s, y) => {
    const n = k.far ? 8 : 20;
    for (let i = 0; i < n; i++) {
      const az = i * GOLD;
      const a = F.o;
      const m = F.at(0.036 * s, az, (0.005 + 0.014 * (i % 3)) * s);
      thread(k, a, m, 0.0015 * s, '#6f9a4a');
      if (!k.far) for (const d of [-0.32, 0.32]) thread(k, a.clone().lerp(m, 0.6), F.at(0.056 * s, az + d, (0.012 + 0.018 * (i % 3)) * s), 0.0011 * s, '#7fa85a');
    }
    for (const i of [0, 1]) ring(k, F, { n: 6, len: (0.044 - i * 0.007) * s, wid: 0.026 * s, a0: (y ? 0.5 : 1.38) - i * 0.2, a1: (y ? 0.2 : 1.46) - i * 0.2, tip: 'point', base: 0.3, plain: true, edge: [0.2, 0.2], y: i * 0.002 });
    turned(k, F, { profile: [[0.005 * s, 0], [0.0088 * s, 0.0105 * s], [0.005 * s, 0.019 * s]], sides: 5, outside: true, solid: '#7f9a4a' });
    for (let i = 0; i < 5; i++) thread(k, F.at(0.004 * s, i * 1.257, 0.017 * s), F.at(0.0155 * s, i * 1.257 + 0.5, 0.032 * s), 0.0015 * s, '#8fa85a');
  }, { heads: 3, spread: 0.26, bud: true, r: 0.0035, leaves: [cut(10, 0.12, { up: [0.06, 0.74], pairs: 5, reach: 0.4, wide: 0.012, rise: [25, 60] })] }),
  cyclamen: stalked((k, F, s) => {
    turned(k, F, { profile: [[0.0055 * s, 0], [0.0105 * s, 0.007 * s], [0.0088 * s, 0.0125 * s]], sides: 6, outside: true, edge: [0, 0], shade: [0.7, 0.62] });
    ring(k, F.move(0.0105 * s), { n: 5, len: 0.045 * s, wid: 0.025 * s, a0: 1.9, a1: 2.95, tip: 'round', base: 0.5, twist: 0.45, uneven: 0.7, r: 0.0085 * s, edge: [0, 0.6], eye: ['#8a1442', 0.14], bud: 2.2 });
  }, { heads: 5, clump: true, spread: 0.42, nod: [2.6, 2.95], r: 0.0034, c: '#9a5a4a', leaves: [(k) => { const n = k.far ? 5 : 10; for (let i = 0; i < n; i++) { const d = dir(i * GOLD); const p = d.clone().multiplyScalar(0.03 + 0.035 * k.rng()).setY(k.h * (0.2 + 0.3 * k.rng())); stalk(k, V(), p, 0.002, colour('#9a5a4a')); blade(k, p.clone().addScaledVector(d, -0.014), d.clone().setY(-0.08).normalize(), 0.064, 0.031, { shape: 'heart', droop: 0.15, c: '#4f7f52' }); if (!k.far) oval(k, p.clone().add(V(0, 0.0012, 0)), d.clone().setY(-0.09).normalize(), 0.035, 0.015, { c: '#a5bfa0', droop: 0.15 }); } }] }),
  pinks: stalked((k, F, s) => {
    const n = k.far ? 4 : 5;
    for (let i = 0; i < n; i++) petal(k, F, (i / n) * 6.283 + 0.2, { len: 0.032 * s, wid: 0.034 * s, a0: 1.4, a1: 1.52, tip: 'teeth', base: 0.24, eye: ['#8a1a4a', 0.3], edge: [0.2, 0.9], plain: false });
    if (!k.far) for (const d of [-0.4, 0.4]) thread(k, F.o, F.at(0.006 * s, d, 0.0105 * s), 0.001 * s, '#fbf4f6');
    turned(k, F.move(-0.021 * s), { profile: [[0.0034 * s, 0], [0.0048 * s, 0.021 * s]], sides: 5, outside: true, solid: '#7f9a86' });
  }, { heads: 5, clump: true, spread: 0.36, nod: [0.05, 0.5], r: 0.0028, c: '#8aa392', leaves: [tuft(24, 0.105, 0.0031, { shape: 'thin', rise: [18, 72], droop: 0.25, c: '#8aa596' })] }),
  freesia: arching((k, F, s, y) => funnel(0.046, 0.024, 0.3, 0.75, { tip: 'round', eye: ['#f2d870', 0.2], stamens: '#f4ecd8' })(k, new Frame(F.o.clone().addScaledVector(F.y, -0.012), F.y.clone().negate().addScaledVector(F.u, 0.25)), s, y), { n: 7, stems: 3, from: 0.66, reach: 0.55, upright: 2, hang: 0, size: [1.05, 0.55], r: 0.0036, leaves: [swords(7, 0.2, 0.0072)] }),
  crocosmia: arching((k, F, s, y) => funnel(0.036, 0.0145, 0.5, 1.15, { tip: 'point', eye: ['#f2c03a', 0.24], stamens: '#f0b84a' })(k, new Frame(F.o.clone().addScaledVector(F.y, -0.008), F.y.clone().multiplyScalar(-0.8).addScaledVector(F.u, 0.35).addScaledVector(F.x, k.rng() > 0.5 ? 0.6 : -0.6)), s, y), { n: 12, stems: 3, from: 0.6, reach: 0.6, upright: 1.9, hang: 0, size: [1.5, 0.75], r: 0.0042, c: '#7a5a34', leaves: [swords(9, 0.52, 0.0135)] }),
  nerine: stalked((k, F, s) => {
    const n = k.far ? 4 : 7;
    for (let j = 0; j < n; j++) {
      const az = (j / n) * 6.283 + k.rng() * 0.3;
      const e = F.at(0.046 * s, az, (0.024 + 0.018 * k.rng()) * s);
      stalk(k, F.o, e, 0.0018, undefined);
      const G = new Frame(e, F.out(az).addScaledVector(F.y, 0.45));
      ring(k, G, { n: 6, len: 0.056 * s, wid: 0.0092 * s, a0: 0.62, a1: 2.35, tip: 'point', plain: true, base: 0.7, wavy: 0.5, uneven: 0.8, edge: [0, 0.3] });
      stamens(k, G, { n: 4, len: 0.046 * s, spread: 0.3, curve: -0.35, c: '#e8a0b8', tip: '#6a2a4a', size: 0.06, w: 0.02 });
    }
  }, { nod: [0, 0.08], r: 0.0056, sway: 0.03, leaves: [tuft(6, 0.27, 0.0098, { shape: 'ribbon', rise: [30, 68], droop: 0.65 })] }),
  'spider-lily': stalked((k, F, s) => {
    const n = k.far ? 4 : 6;
    for (let j = 0; j < n; j++) {
      const az = (j / n) * 6.283 + k.rng() * 0.2;
      const e = F.at(0.017 * s, az, 0.007 * s);
      stalk(k, F.o, e, 0.0026, undefined);
      const G = new Frame(e, F.out(az).addScaledVector(F.y, 0.3));
      ring(k, G, { n: 6, len: 0.066 * s, wid: 0.0086 * s, a0: 0.6, a1: 3.0, tip: 'point', plain: true, base: 0.7, wavy: 0.4, uneven: 0.6 });
      stamens(k, G, { n: 6, len: 0.105 * s, spread: 0.75, curve: -0.85, c: null, tip: '#7a1a1a', size: 0.035, w: 0.011 });
    }
  }, { nod: [0, 0.06], r: 0.0056, sway: 0.03, leaves: [tuft(4, 0.17, 0.0062, { shape: 'ribbon', rise: [22, 55], droop: 0.6 })] }),
  'flame-lily': stalked((k, F, s) => {
    ring(k, F, { n: 6, len: 0.106 * s, wid: 0.023 * s, a0: 1.95, a1: 3.35, tip: 'point', wavy: 0.55, base: 0.55, uneven: 0.6, eye: ['#f2c22c', 0.2], edge: [0.12, 0.3], bud: 0.2 });
    stamens(k, F, { n: 6, len: 0.066 * s, spread: 1.35, c: '#e8c84a', tip: '#8a3a18', size: 0.13, w: 0.02 });
    kite(k, F.o, F.y, 0.0165 * s, 0.0105 * s, { up: F.u, c: '#8fb04a', fold: 1 });
    thread(k, F.at(0, 0, 0.012 * s), F.at(0.046 * s, 0.4, 0.018 * s), 0.0016 * s, '#a8c04a');
  }, { heads: 3, spread: 0.24, split: 0.5, nod: [2.1, 2.6], r: 0.0048, sway: 0.1, leaves: [upStem(15, 0.14, 0.0195, { rise: 25, to: 0.86, droop: 0.4 })] }),
  'toad-lily': arching((k, F, s, y) => {
    const G = new Frame(F.o.clone().addScaledVector(F.y, -0.014), F.y.clone().negate().addScaledVector(F.u, 0.3));
    if (y > 0.7) return bud(k, G, 0.0056 * s, 0.026 * s);
    ring(k, G, { n: 6, len: 0.037 * s, wid: 0.0165 * s, a0: 0.95, a1: 1.5, tip: 'point', plain: true, base: 0.55, edge: [0, 0.45], uneven: 0.5 });
    if (!k.far) for (let i = 0; i < 18; i++) speck(k, G.at((0.011 + (i % 3) * 0.0075) * s, i * 1.047 + (i % 2) * 0.22, (0.0085 + (i % 3) * 0.0036) * s), G.y, 0.0023 * s, '#6a2a72');
    thread(k, G.o, G.at(0, 0, 0.019 * s), 0.0026 * s, '#e8dcec');
    for (let i = 0; i < (k.far ? 0 : 5); i++) thread(k, G.at(0, 0, 0.0165 * s), G.at(0.0145 * s, i * 1.257, 0.0165 * s), 0.0014 * s, '#8a4a92');
  }, { n: 5, stems: 3, from: 0.5, reach: 0.5, upright: 1.8, hang: 0, size: [1.3, 1.05], r: 0.0045, wing: [11, 0.11, 0.026] }),
  cleome: spire((k, F, s, y) => {
    if (y > 0.65) return bud(k, F, 0.0036 * s, 0.013 * s);
    for (let i = 0; i < 4; i++) petal(k, F, T + (i - 1.5) * 0.52, { len: 0.036 * s, wid: 0.0165 * s, a0: 0.95, a1: 1.45, tip: 'round', base: 0.12, plain: true, edge: [0, 0.4] });
    for (let i = 0; i < (k.far ? 2 : 5); i++) thread(k, F.o, F.at((0.024 + i * 0.002) * s, -T + (i - 2) * 0.32, 0.056 * s), 0.00085 * s, '#c86a9a');
  }, { n: 30, from: 0.78, size: [1.15, 0.85], rise: [2, 62], stalk: [0.055, 0.02], buds: 0.72, r: 0.0075, leaves: [palms(9, 5, 0.075, 0.0115, { tall: [0.12, 0.62], reach: 0.085 }), (k) => { if (!k.far) for (let i = 0; i < 6; i++) { const b = k.up(0.5 + i * 0.03); const e = b.clone().add(dir(i * GOLD, 0.1).multiplyScalar(0.06)); stalk(k, b, e, 0.0012); thread(k, e, e.clone().add(dir(i * GOLD, -0.3).multiplyScalar(0.045)), 0.0021, '#7fa05a'); } }] }),
};
