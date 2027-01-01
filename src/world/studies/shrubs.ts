import { petalUV } from '../../render/leafSkin';
import { photoRing } from './photographed';
import * as THREE from 'three';
import { lerp } from '../../core/random';
import { Frame, GOLD, UP, V, ballDir, bud, calyx, cane, clamp, colour, disc, floret, kite, oval, petal, ring, speck, stalk, stamens, studded, thread, tri, turned, whorls, type Kit, type Point } from '../parts';
import { blade, type Bloom, type Shape, type Study } from './habits';
import { head, tiny } from './heads';

/** Roses and shrubs: woody stems, real leaves all along them, and flowers at the branch ends. */
const T = Math.PI / 2;
const BARK = '#6a553c';

interface Bush {
  /** How many branches end in flowers. */
  n: number;
  /** More flowers set along the branches. */
  extra?: number;
  leaf?: { len: number; half: number; shape?: Shape; c?: string; per?: number; droop?: number; three?: number; feather?: number };
  /** The wood is bare, the flowers right along it. */
  bare?: boolean;
  hang?: boolean;
  wide?: number;
  stems?: number;
  wood?: string;
  /** Tips reach this far round the dome (a quarter turn is 1.57). */
  polar?: number;
  /** How far the flowers turn to the sky. */
  up?: number;
  /** Leaves in a ruff just under each flower. */
  ruff?: number;
  arch?: number;
  buds?: number;
  /** In autumn, how many of its blooms have turned to hips (a rose). */
  hips?: number;
  twig?: string;
}
const bush = (bloom: Bloom, o: Bush): Study => (k) => {
  const h = k.h;
  const R = (o.wide ?? 0.36) * h;
  const [cy, ry] = [h * 0.46, h * 0.52];
  const wood = colour(o.wood ?? BARK);
  const twig = colour(o.twig ?? o.wood ?? BARK);
  const sc = clamp(h / 0.9, 0.42, 1.1);
  const ph = k.rng() * 6;
  const dome = (d: THREE.Vector3, m = 1) => V(d.x * R * m, cy + d.y * ry * m, d.z * R * m);
  const nStems = k.far ? 3 : (o.stems ?? 5);
  const knees = Array.from({ length: nStems }, (_, j) => dome(ballDir(j, nStems, 1.2, ph), lerp(0.18, 0.32, k.rng())).setY(h * lerp(0.2, 0.42, k.rng())));
  for (const n of knees) cane(k, [V(n.x * 0.15, 0, n.z * 0.15), V(n.x * 0.68, n.y * 0.5, n.z * 0.68), n], 0.0078 * sc, 0.0052 * sc, wood);
  const nTips = k.far ? Math.max(5, Math.round(Math.min(11, o.n * 0.65) * Math.min(1, 0.45 + k.q))) : Math.max(5, Math.round(o.n * (k.q < 0.45 ? 0.75 : 1)));
  const tips: { a: THREE.Vector3; m: THREE.Vector3; b: THREE.Vector3; d: THREE.Vector3 }[] = [];
  for (let i = 0; i < nTips; i++) {
    const s = ballDir(i, nTips, o.polar ?? 1.75, ph + 1.3);
    const b = dome(s, lerp(0.86, 1.08, k.rng()));
    const a = knees.reduce((x, y) => (y.distanceToSquared(b) < x.distanceToSquared(b) ? y : x));
    const m = a.clone().lerp(b, 0.5).add(V(0, a.distanceTo(b) * (0.12 + (o.arch ?? 0)), 0));
    if (k.far) stalk(k, a, b, 0.0036 * sc, twig);
    else if (!o.bare) {
      stalk(k, a, m, 0.0038 * sc, twig);
      stalk(k, m, b, 0.003 * sc, twig);
    }
    else cane(k, [a, m, b], 0.0046 * sc, 0.0026 * sc, twig);
    tips.push({ a, m, b, d: b.clone().sub(m).normalize() });
  }
  const on = (t: (typeof tips)[0], f: number) => t.a.clone().multiplyScalar((1 - f) ** 2).addScaledVector(t.m, 2 * f * (1 - f)).addScaledVector(t.b, f * f);
  const out = (p: THREE.Vector3) => V(p.x / R, (p.y - cy) / ry, p.z / R).normalize();
  const leaf = o.leaf;
  if (leaf) {
    const green = leaf.c ? colour(leaf.c) : k.leaf;
    const fit = clamp(h / 0.85, 0.5, 1.15) * (k.far ? 1.7 : 1.12);
    let turn = k.rng() * 6;
    const one = (p: THREE.Vector3, d: THREE.Vector3, z = 1) => {
      const u = V().crossVectors(d, Math.abs(d.y) > 0.95 ? V(1, 0, 0) : UP).normalize();
      const v = V().crossVectors(d, u);
      turn += GOLD + (k.rng() - 0.5) * 0.5;
      const w = d.clone().multiplyScalar(0.55).addScaledVector(u, Math.cos(turn) * 0.85).addScaledVector(v, Math.sin(turn) * 0.85).add(V(0, 0.3, 0)).normalize();
      // (The inner and lower leaves sit in the shrub's own shade.)
      const c = `#${green.clone().multiplyScalar(lerp(0.78, 1.18, clamp(p.y / h)) * lerp(0.9, 1.12, k.rng())).getHexString()}`;
      const L = leaf.len * fit * z * lerp(0.8, 1.18, k.rng());
      const half = leaf.half * fit * z * lerp(0.88, 1.12, k.rng());
      const put = (q: THREE.Vector3, e: THREE.Vector3, y: number) =>
        k.far || (k.q < 0.8 && half > 0.006) ? oval(k, q, e, L * y, half * y, { c, droop: leaf.droop ?? 0.22 }) : blade(k, q, e, L * y, half * y, { shape: leaf.shape ?? 'ovate', droop: leaf.droop ?? 0.22, c });
      if (leaf.feather && !k.far) {
        // Leaflets in pairs along a stalk.
        const e = p.clone().addScaledVector(w, L * 1.5);
        stalk(k, p, e, 0.0016, green);
        const sd = V().crossVectors(w, UP).normalize();
        const lobe = (q: THREE.Vector3, d2: THREE.Vector3, y: number) => (leaf.feather === 2 ? oval(k, q, d2, L * y * 1.15, half * y * 1.4, { c, droop: 0.12 }) : kite(k, q, d2, L * y, half * 1.5, { up: UP, c, at: 0.5 }));
        const m = k.q < 0.5 ? Math.max(1, leaf.feather - 1) : leaf.feather;
        for (let i = 0; i < m; i++) for (const s of [-1, 1]) lobe(p.clone().lerp(e, (i + 0.7) / (m + 0.3)), w.clone().multiplyScalar(0.55).addScaledVector(sd, s).normalize(), 0.62);
        lobe(e, w, 0.7);
      } else put(p, w, 1);
    };
    const per = k.far ? 2 : Math.max(3, Math.round(((leaf.feather === 2 ? 36 : leaf.feather ? 44 : 108) / nTips) * ((leaf.per ?? 4) / 4) * (k.q < 0.4 ? 0.7 : 1)));
    for (const t of tips) for (let i = 0; i < per; i++) one(on(t, lerp(0.05, 0.96, (i + k.rng() * 0.6) / per)), t.d);
    if (!k.far) for (const n of knees) for (const f of [0.45, 0.62, 0.8, 0.95]) one(V(n.x * f, n.y * f, n.z * f), n.clone().normalize());
    if (o.ruff && !k.far) for (const t of tips) for (let i = 0; i < o.ruff; i++) one(t.b.clone().addScaledVector(t.d, -0.012), t.d, 0.85);
  }
  // Hips where blooms were: all over a wild rose in autumn, and some among the last blooms of the rest.
  const hips = (p: THREE.Vector3) => {
    for (let i = 0; i < 1 + Math.floor(k.rng() * 2.4); i++) {
      const F = new Frame(p.clone().add(V((k.rng() - 0.5) * 0.024, 0.004, (k.rng() - 0.5) * 0.024)), V((k.rng() - 0.5) * 1.2, 1, (k.rng() - 0.5) * 1.2));
      stalk(k, p, F.o, 0.0016, k.stem);
      turned(k, F, { profile: [[0.002, 0], [0.0092, 0.0095], [0.0036, 0.021]], sides: k.far ? 3 : 6, outside: true, solid: i % 2 ? '#d9582a' : '#c8361f' });
      if (!k.far) calyx(k, F.move(0.02), { n: 4, len: 0.009, wid: 0.003, a: 0.6, c: '#4a3424' });
    }
  };
  const flower = (p: THREE.Vector3, young: number, size = 1) => {
    if (o.hips && k.autumn && k.rng() < o.hips) return hips(p);
    const d = out(p);
    if (o.hang) {
      const q = p.clone().add(V(d.x * 0.02, -0.028, d.z * 0.02));
      stalk(k, p, q, 0.0028, k.stem);
      return bloom(k, new Frame(q, V(d.x * 0.3, -1, d.z * 0.3)), size * lerp(0.9, 1.08, k.rng()), young);
    }
    const face = d.multiplyScalar(1).add(V((k.rng() - 0.5) * 0.35, o.up ?? 0.45, (k.rng() - 0.5) * 0.35));
    bloom(k, new Frame(p, face), size * lerp(0.9, 1.08, k.rng()) * (k.far ? 1.2 : 1), young);
  };
  tips.forEach((t, i) => flower(t.b, o.buds && i % o.buds === o.buds - 1 ? 0.9 : 0));
  const extra = Math.round((o.extra ?? 0) * (k.far ? 0.3 * k.q : Math.max(0.55, k.q)));
  for (let i = 0; i < extra; i++) {
    const t = tips[(i + 2) % nTips];
    const p = on(t, lerp(o.bare ? 0.3 : 0.25, 0.94, Math.sqrt(k.rng())));
    const e = p.clone().addScaledVector(out(p), o.bare ? 0.006 : 0.03);
    if (!o.bare) stalk(k, p, e, 0.0021, twig);
    flower(e, k.rng() < 0.2 && o.bare ? 0.9 : 0, 0.92);
  }
  k.up = (t) => V(0, h * t, 0);
  return h;
};

// --- Flowers -------------------------------------------------------------------------------------
/** A rose: rows of petals, each rolled back at its edge, winding up to a heart. */
interface Rose { size: number; rows: [number, number, number, number, number, ('round' | 'notch' | 'point')?][]; tea?: boolean; heart?: number; st?: [string, number]; sepal?: number; edge?: [number, number]; roll?: number }
// Blender study sections: reach, height, half-width and side curl, in head-size units.
const TEA_GUARD = [
  [0, 0, .12, 0], [.30, .23, .34, .04], [.59, .32, .49, -.015],
  [.87, .10, .31, -.045],
] as const;

function teaGuardPetals(k: Kit, F: Frame, z: number) {
  for (let i = 0; i < 5; i++) {
    // The five ring draws and one ripple draw keep all later flower poses and hips seeded.
    const jitter = () => (k.rng() - .5) * .8;
    const lean = jitter() * .14;
    const az = .3 + i * Math.PI * 2 / 5 + jitter() * .18;
    const width = 1 + jitter() * .16;
    const length = 1 + jitter() * .16;
    const roll = jitter() * .16;
    const phase = k.rng() * 6;
    const radial = F.out(az);
    const lateral = F.out(az + T);
    const hinge = F.at(.03 * z, az);
    const pivot = { hinge, axis: V().crossVectors(radial, F.y).normalize(), close: 1.25 };
    const place = (row: number, across: number) => {
      const [r, y, half, curl] = TEA_GUARD[row];
      const t = row / (TEA_GUARD.length - 1);
      const rim = across * across;
      const wrinkle = Math.sin(phase + across * 1.6) * .05 * half * t;
      return hinge.clone()
        .addScaledVector(radial, (r * length - lerp(.12, .52, t * t) * half * rim) * z)
        .addScaledVector(lateral, (across * half * width + .055 * t * t) * z)
        .addScaledVector(F.y, (y + r * lean + r * r * roll + (curl + wrinkle) * rim) * z);
    };
    const point = (row: number, across: number): Point => {
      const previous = Math.max(0, row - 1);
      const next = Math.min(TEA_GUARD.length - 1, row + 1);
      const along = place(next, across).sub(place(previous, across));
      const cross = place(row, across + .01).sub(place(row, across - .01));
      const t = row / (TEA_GUARD.length - 1);
      return { p: place(row, across), n: along.cross(cross).normalize(),
        uv: petalUV(false, t, across), c: [lerp(.68, 1.04, t), .45 * t] };
    };
    const body = TEA_GUARD.slice(0, -1).map((_, row) => [-1, 0, 1].map(w => point(row, w)));
    for (let row = 1; row < body.length; row++) {
      for (let col = 0; col < 2; col++) {
        const [a, b] = [body[row - 1][col], body[row - 1][col + 1]];
        const [c, d] = [body[row][col], body[row][col + 1]];
        tri(k, a, c, d, pivot);
        tri(k, a, d, b, pivot);
      }
    }
    // Spend the same fourteen triangles on a curved lip instead of a single pointed tip.
    const [left, middle, right] = body[body.length - 1];
    const [a, b, c, d, e] = [-1, -.5, 0, .5, 1].map(w => point(TEA_GUARD.length - 1, w));
    tri(k, left, a, b, pivot);
    tri(k, left, b, middle, pivot);
    tri(k, middle, b, c, pivot);
    tri(k, middle, c, d, pivot);
    tri(k, middle, d, right, pivot);
    tri(k, right, d, e, pivot);
  }
}

const rose = (o: Rose): Bloom => (k, F, s, young) => {
  const z = o.size * s;
  if (young > 0.5) {
    // A bud, its point showing between the long green sepals.
    turned(k, F, { profile: [[0.12 * z, 0], [0.24 * z, 0.25 * z], [0.13 * z, 0.6 * z], [0, 0.78 * z]], sides: 5, outside: true, shade: [0.7, 1] });
    return calyx(k, F, { n: 5, len: 0.48 * z, wid: 0.18 * z, a: 0.35 });
  }
  const tea = o.tea && !k.far;
  o.rows.forEach(([n, len, wid, a0, a1, tip], i) => {
    if (tea && i === 0) return teaGuardPetals(k, F, z);
    ring(k, F, { n: k.far ? Math.max(3, n - 2) : n, len: len * z, wid: wid * z * (k.far ? 1.25 : 1), a0, a1: tea ? a1 + .16 : a1, tip: tip ?? 'round', from: i * 0.9 + 0.3, r: 0.03 * z, y: i * 0.02 * z, cup: 0.42, base: 0.5, plain: i > 1 || k.q < 0.7, wavy: 0.1, uneven: 0.8, edge: [0, 0.45], shade: [0.6 + i * 0.02, 1.04], twist: tea ? .19 : undefined });
  });
  if (o.heart) {
    // The heart, wound tight.
    const n = k.far ? 3 : 7;
    for (let i = 0; i < n; i++) {
      if (tea) {
        const t = i / (n - 1);
        petal(k, F, .55 + i * GOLD, { len: z * lerp(.69, .92, t), wid: z * lerp(.56, .43, t),
          a0: lerp(.58, .24, t), a1: lerp(-.12, -.36, t), r: z * lerp(.17, .04, t), y: z * lerp(.015, .08, t),
          twist: .17, tip: 'round', plain: true, cup: .63, base: .52, shade: [.57, .98], edge: [0, .25] });
      } else {
        petal(k, F, i * GOLD, { len: o.heart * z * (0.78 + 0.05 * i), wid: 0.46 * z, a0: 0.42 - i * 0.05, a1: -0.3, tip: 'round', plain: true, cup: 0.7, base: 0.6, r: 0.02 * z * i, shade: [0.45, 0.92], edge: [0, 0.3] });
      }
    }
  }
  if (o.st) stamens(k, F, { n: o.st[1], len: 0.36 * z, spread: 0.95, inner: 0.15, c: '#e8c860', tip: o.st[0], size: 0.19, w: 0.05 });
  calyx(k, F, { n: 5, len: 0.5 * z, wid: 0.15 * z, a: 1.75 });
};
const ROSE_LEAF = { len: 0.062, half: 0.0165, feather: 2, per: 4, c: '#3f7038' } as const;

/** Five petals and what stands in the middle of them. */
interface Open { n: number; len: number; wid: number; a?: [number, number]; tip?: 'round' | 'notch' | 'point' | 'blunt'; eye?: [string, number]; edge?: [number, number]; mid?: [string, number]; st?: [number, number, number, string, string?, number?]; wavy?: number; twist?: number; tube?: [number, number, string?]; base?: number; cup?: number; stripe?: string; rows?: number }
const open = (o: Open): Bloom => (k, F, s, young) => {
  if (young > 0.5) return bud(k, F, o.wid * 0.3 * s, o.len * 0.75 * s);
  const G = o.tube ? F.move(o.tube[1] * s) : F;
  if (o.tube && !k.far) turned(k, F, { profile: [[o.tube[0] * 0.6 * s, 0], [o.tube[0] * s, o.tube[1] * s]], sides: 4, outside: true, solid: o.tube[2] });
  const [a0, a1] = o.a ?? [1.2, 1.45];
  for (let i = 0; i < (o.rows ?? 1); i++) ring(k, G, { n: o.n, len: o.len * s * (1 - i * 0.18), wid: o.wid * s, a0: a0 - i * 0.35, a1: a1 - i * 0.35, tip: o.tip ?? 'round', eye: o.eye, edge: o.edge ?? [0, 0.4], wavy: o.wavy, twist: o.twist, base: o.base ?? 0.35, cup: o.cup ?? 0.2, stripe: o.stripe, plain: !o.stripe && (o.n > 5 || k.q < 0.6), from: 0.3 + i * 0.6, y: i * 0.003 });
  if (o.mid) speck(k, G.at(0, 0, 0.002 * s), G.y, o.mid[1] * s, o.mid[0]);
  if (o.st) stamens(k, G, { n: o.st[0], len: o.st[1] * s, spread: o.st[2], c: o.st[3], tip: o.st[4], curve: o.st[5], inner: 0.4, size: 0.16, w: 0.035 });
};
const lift = (y: number, o: Open): Bloom => (k, F, s, yy) => open(o)(k, F.move(y * s), s, yy);
const bunch = (b: Bloom, n: number, r: number, o: { high?: number; polar?: number; buds?: number; ribs?: boolean; loose?: number; heart?: number } = {}): Bloom => head(b, { n, r, high: o.high ?? r * 0.8, polar: o.polar ?? 1.35, ribs: o.ribs ?? true, buds: o.buds, loose: o.loose ?? 0.2, heart: o.heart });
/** A long trumpet, hanging or held out. */
const horn = (prof: [number, number, number?][], lobes: number, o: { rim?: string; own?: string; shade?: [number, number]; sharp?: boolean; edge?: [number, number] } = {}): Bloom => (k, F, s) => {
  turned(k, F, { profile: prof.map(([a, b, c]) => [a * s, b * s, c === undefined ? undefined : c * s] as [number, number, number?]), lobes, sharp: o.sharp ?? false, shade: o.shade ?? [0.72, 1.04], rim: o.rim, own: o.own, edge: o.edge ?? [0, 0.3] });
};

const GLOSSY = { len: 0.13, half: 0.031, shape: 'ovate', c: '#3a6f34', per: 4 } as const;
const big = (m: number, b: Bloom): Bloom => (k, F, s, y) => b(k, F, s * m, y);
export const SHRUBS: Record<string, Study> = {
  // --- Roses
  'rose-tea': bush(rose({ size: 0.075, rows: [[5, 0.86, 0.86, 1.0, 2.1], [5, 0.86, 0.8, 0.7, 1.35], [4, 0.88, 0.72, 0.42, 0.55]], tea: true, heart: 0.92 }), { n: 6, buds: 4, hips: 0.14, leaf: ROSE_LEAF, wide: 0.34, stems: 4, up: 0.9, twig: '#5f7a3a' }),
  'rose-floribunda': bush(bunch(rose({ size: 0.052, rows: [[5, 0.86, 0.9, 1.15, 1.95], [5, 0.8, 0.8, 0.85, 1.2], [4, 0.72, 0.66, 0.5, 0.4]], heart: 0.62 }), 4, 0.052, { high: 0.03, buds: 0.2 }), { n: 6, hips: 0.14, leaf: ROSE_LEAF, stems: 4, up: 0.8, twig: '#5f7a3a' }),
  'rose-cabbage': bush((k, F, s, y) => {
    if (y > 0.5) return rose({ size: 0.07, rows: [] })(k, F, s, y);
    rose({ size: 0.078, rows: [[6, 0.82, 0.9, 1.15, 1.6], [6, 0.8, 0.8, 0.85, 0.5]] })(k, F, s, 0);
    // Packed to the rim with short folded petals, in quarters.
    whorls(k, F.move(0.008 * s), { n: 26, len: 0.042 * s, wid: 0.038 * s, a: [0.85, 0.12], curl: -0.35, small: 0.6, tip: 'notch', plain: true, cup: 0.5, wavy: 0.3, base: 0.6, edge: [0.1, 0.6], shade: [0.55, 1.02], r0: 0.2, rise: 0.1 });
  }, { n: 6, buds: 5, hips: 0.14, leaf: ROSE_LEAF, stems: 4, up: 0.75, twig: '#5f7a3a' }),
  'rose-climber': bush(big(1.15, (k, F, s, y) => {
    if (y > 0.5) return rose({ size: 0.052, rows: [] })(k, F, s, y);
    rose({ size: 0.057, rows: [[5, 0.86, 0.9, 1.1, 1.75], [5, 0.78, 0.78, 0.8, 0.6]] })(k, F, s, 0);
    whorls(k, F.move(0.005 * s), { n: 13, len: 0.031 * s, wid: 0.031 * s, a: [0.75, 0.1], curl: -0.4, small: 0.6, tip: 'round', plain: true, cup: 0.5, base: 0.6, edge: [0, 0.5], shade: [0.55, 1], r0: 0.15, rise: 0.12 });
  }), { n: 11, buds: 5, hips: 0.14, leaf: { ...ROSE_LEAF, per: 4 }, stems: 4, wide: 0.27, up: 0.25, arch: 0.15, twig: '#5f7a3a' }),
  'rose-wild': bush(big(1.2, (k, F, s, y) => {
    if (y > 0.5) return rose({ size: 0.045, rows: [] })(k, F, s, y);
    open({ n: 5, len: 0.046, wid: 0.049, a: [1.3, 1.48], tip: 'notch', base: 0.22, eye: ['#fbf4ea', 0.3], st: [k.q < 0.5 ? 9 : 15, 0.0165, 0.95, '#e8c860', '#eeb42a'] })(k, F, s, 0);
    speck(k, F.at(0, 0, 0.005 * s), F.y, 0.0056 * s, '#c8c86a');
  }), { n: 10, buds: 5, hips: 1, leaf: { ...ROSE_LEAF, len: 0.05 }, stems: 4, wide: 0.42, arch: 0.12, twig: '#6a6a3a' }),
  'rose-mini': bush(big(1.1, rose({ size: 0.036, rows: [[6, 0.88, 0.7, 1.15, 1.5, 'point'], [5, 0.76, 0.62, 0.85, 1.0, 'point']], st: ['#eeb42a', 9] })), { n: 8, buds: 4, hips: 0.14, leaf: { ...ROSE_LEAF, len: 0.058, half: 0.016 }, stems: 4, wide: 0.45, twig: '#5f7a3a' }),
  'damask-rose': bush((k, F, s, y) => {
    if (y > 0.5) return rose({ size: 0.06, rows: [] })(k, F, s, y);
    ring(k, F, { n: 7, len: 0.056 * s, wid: 0.056 * s, a0: 1.2, a1: 1.6, tip: 'notch', wavy: 0.35, plain: k.q < 0.6, base: 0.45, edge: [0, 0.5], shade: [0.66, 1.04] });
    whorls(k, F.move(0.004 * s), { n: 17, len: 0.046 * s, wid: 0.044 * s, a: [1.05, 0.35], curl: 0.12, small: 0.62, tip: 'notch', plain: true, wavy: 0.4, cup: 0.35, base: 0.5, edge: [0, 0.55], shade: [0.62, 1.04], r0: 0.12, rise: 0.12 });
    stamens(k, F, { n: 7, len: 0.021 * s, spread: 0.7, inner: 0.2, c: '#e8c860', tip: '#eeb42a', size: 0.18, w: 0.04 });
    calyx(k, F, { n: 5, len: 0.034 * s, wid: 0.01 * s, a: 1.8 });
  }, { n: 8, buds: 4, hips: 0.14, leaf: ROSE_LEAF, stems: 4, wide: 0.4, up: 0.6, twig: '#5f7a3a' }),
  // --- Small, soft shrubs
  plumbago: bush(head(tiny(5, 0.021, { full: true, w: 0.85, a: 1.45, eye: '#4a72b8', eyeR: 0.13, shade: [0.72, 1.04] }), { n: 9, r: 0.034, high: 0.024, polar: 1.3, buds: 0.12, core: undefined }), { n: 11, leaf: { len: 0.072, half: 0.0165, per: 4, shape: 'spoon', c: '#5f9440' }, wide: 0.45, arch: 0.1, twig: '#6f8a4a' }),
  impatiens: bush((k, F, s, y) => {
    if (y > 0.5) return bud(k, F, 0.0045 * s, 0.013 * s);
    for (const [az, l, w] of [[T, 0.025, 0.031], [0.35, 0.0265, 0.028], [Math.PI - 0.35, 0.0265, 0.028], [-T + 0.5, 0.0275, 0.028], [-T - 0.5, 0.0275, 0.028]]) petal(k, F, az, { len: l * s, wid: w * s, a0: 1.42, a1: 1.52, tip: 'notch', base: 0.25, plain: true, edge: [0.2, 0.3], y: az * 0.0004 });
    speck(k, F.at(0, 0, 0.002), F.y, 0.0034 * s, '#f2ece0');
  }, { n: 19, extra: 5, polar: 1.5, leaf: { len: 0.092, half: 0.021, per: 3, c: '#4a8a3a' }, wide: 0.72, up: 0.7, stems: 4, wood: '#8a9a5a' }),
  periwinkle: bush((k, F, s, y) => {
    if (y > 0.5) return bud(k, F, 0.004 * s, 0.018 * s);
    // (Each petal a little lopsided, so the flower seems to turn.)
    ring(k, F, { n: 5, len: 0.027 * s, wid: 0.026 * s, a0: 1.42, a1: 1.5, tip: 'blunt', twist: 0.28, base: 0.25, eye: ['#a81c4a', 0.2], plain: true, edge: [0, 0.1], from: 0.4 });
    speck(k, F.at(0, 0, 0.0025), F.y, 0.0026 * s, '#f6e27a');
  }, { n: 14, extra: 3, polar: 1.4, leaf: { len: 0.085, half: 0.0195, per: 4, shape: 'spoon', c: '#3a7438' }, wide: 0.6, up: 0.75, stems: 4, wood: '#7a8a4a' }),
  'geraldton-wax': bush((k, F, s, y) => {
    // Waxy round petals set wide about a dark cup with a pale rim; rounder pink buds among them.
    if (y > 0.5) return bud(k, F, 0.0062 * s, 0.0105 * s);
    floret(k, F, { n: 5, r: 0.035 * s, w: 0.84, a: 1.36, full: true, edge: [0.35, 0.05], shade: [0.8, 1.05] });
    if (!k.far) disc(k, F, 0.0115 * s, 0.004 * s, '#7a2438', { top: '#a8485a', sides: 5 });
  }, { n: 16, extra: 56, buds: 6, leaf: { len: 0.055, half: 0.0024, shape: 'thin', per: 4, c: '#5a8450' }, wide: 0.42, arch: 0.12 }),
  azalea: bush(big(1.2, bunch((k, F, s) => {
    open({ n: 5, len: 0.036, wid: 0.03, a: [0.72, 1.42], wavy: 0.22, base: 0.36, st: [5, 0.036, 0.3, '#f0b8c8', '#6a2a3a', 0.25] })(k, F, s, 0);
    if (!k.far && k.q > 0.45) for (let i = 0; i < 6; i++) speck(k, F.at((0.011 + 0.003 * (i % 3)) * s, 0.3 + (i % 2 ? 0.16 : -0.16) * (1 + (i % 3) * 0.2), 0.0135 * s), F.y, 0.0014 * s, '#8a1a44');
  }, 4, 0.024, { high: 0.02, ribs: false })), { n: 10, leaf: { len: 0.07, half: 0.0165, per: 4, c: '#4a7a3a' }, wide: 0.48, ruff: 2 }),
  lantana: bush(big(1.15, head(tiny(4, 0.0098, { full: true, w: 0.95, a: 1.42, from: 0.4, eye: '#f2a02c', eyeR: 0.16 }), { n: 17, r: 0.021, high: 0.0165, polar: 1.5, core: '#8a4a3a', loose: 0.06 })), { n: 15, leaf: { len: 0.066, half: 0.0185, per: 4, c: '#5a8f3e' }, wide: 0.55, up: 0.7 }),
  'four-oclock': bush(big(1.5, (k, F, s, y) => {
    if (y > 0.5) return bud(k, F, 0.0045 * s, 0.034 * s);
    horn([[0.0021, 0], [0.0032, 0.026], [0.0195, 0.036, 0.0028]], 5)(k, F, s, 0);
    for (let i = 0; i < (k.far ? 0 : 4); i++) thread(k, F.at(0, 0, 0.026 * s), F.at(0.006 * s, i * 1.6, 0.052 * s), 0.0009 * s, '#e8508a');
  }), { n: 15, buds: 4, leaf: { len: 0.082, half: 0.0215, per: 4, shape: 'heart', c: '#4a8238' }, wide: 0.5, up: 0.5, wood: '#7a8a4a' }),
  'peacock-flower': bush(bunch((k, F, s) => {
    ring(k, F, { n: 5, len: 0.029 * s, wid: 0.0225 * s, a0: 1.05, a1: 1.42, tip: 'round', wavy: 0.4, base: 0.2, edge: [0, 0.95], cup: 0.2 });
    for (let i = 0; i < (k.far ? 0 : 6); i++) thread(k, F.o, F.at((0.024 + 0.004 * (i % 2)) * s, 0.4 + i * 0.3, 0.052 * s), 0.001 * s, '#d9302a');
  }, 7, 0.046, { high: 0.055, buds: 0.2 }), { n: 6, leaf: { len: 0.055, half: 0.0082, feather: 4, per: 3, c: '#5f9440' }, wide: 0.36, up: 1.1 }),
  bougainvillea: bush((k, F, s) => {
    // Papery bracts in threes, each pinched along its rib, round a tiny cream trumpet.
    for (let i = 0; i < 3; i++) {
      const d = F.out(i * 2.094 + 0.4).multiplyScalar(0.82).addScaledVector(F.y, 0.62 + 0.2 * k.rng()).normalize();
      kite(k, F.o, d, 0.047 * s, 0.045 * s, { up: F.y, at: 0.42, fold: 0.42, bend: 0.12, shade: [0.66, 1.08], edge: [0, 0.35] });
    }
    if (!k.far) speck(k, F.at(0, 0, 0.018 * s), F.y, 0.0052 * s, '#f8efcc');
  }, { n: 21, extra: 72, leaf: { len: 0.056, half: 0.0175, per: 3, c: '#4f7f3a' }, wide: 0.46, arch: 0.12, up: 0.3, polar: 1.95 }),
  'rock-rose': bush(big(1.25, (k, F, s, y) => {
    if (y > 0.5) return bud(k, F, 0.0062 * s, 0.017 * s);
    open({ n: 5, len: 0.037, wid: 0.039, a: [1.2, 1.42], wavy: 0.42, tip: 'notch', base: 0.3, eye: ['#f6dc6a', 0.18], st: [15, 0.0135, 0.85, '#eec84a', '#eeb028'] })(k, F, s, 0);
  }), { n: 14, buds: 4, leaf: { len: 0.062, half: 0.0135, per: 5, c: '#7f957a', droop: 0.1 }, wide: 0.55, up: 0.6 }),
  // --- Glossy shrubs
  hebe: bush(big(1.35, (k, F, s) => {
    // A fat spike, tapering, bristling with stamens.
    const n = k.far ? 9 : Math.round(18 + 22 * k.q);
    turned(k, F, { profile: [[0.0085 * s, 0], [0.0095 * s, 0.03 * s], [0, 0.078 * s]], sides: 5, outside: true, shade: [0.6, 0.8] });
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const p = F.at((0.0085 - 0.006 * t) * s, i * GOLD, (0.002 + 0.072 * t) * s);
      const d = F.out(i * GOLD).addScaledVector(F.y, 0.25 + t);
      kite(k, p, d.normalize(), 0.0145 * (1 - t * 0.5) * s, 0.0092 * (1 - t * 0.45) * s * (k.far ? 1.5 : 1), { up: F.y, at: 0.6, shade: [0.72, 1.1], edge: [0, 0.4] });
      if (!k.far && i % 2 === 0) thread(k, p, p.clone().addScaledVector(d, 0.022 * (1 - t * 0.6) * s), 0.0009 * s, '#e8d0f2');
    }
  }), { n: 14, leaf: { len: 0.055, half: 0.0125, per: 7, shape: 'spoon', c: '#5a8250', droop: 0.05 }, wide: 0.48, up: 1.1 }),
  pohutukawa: bush(big(1.7, (k, F, s) => {
    disc(k, F, 0.012 * s, 0.0085 * s, '#a8a88a', { sides: 6 });
    const n = k.far ? 14 : Math.round(22 + 32 * k.q);
    for (let i = 0; i < n; i++) {
      const b = ballDir(i, n, 1.5);
      const d = F.x.clone().multiplyScalar(b.x).addScaledVector(F.u, b.z).addScaledVector(F.y, b.y);
      const L = (0.041 + 0.006 * k.rng()) * s;
      kite(k, F.o, d, L, 0.0032 * s * (k.far ? 2.4 : 1), { up: F.y, at: 0.6, fold: 0, shade: [0.62, 1.1] });
      if (!k.far && i % 2 === 0) speck(k, F.o.clone().addScaledVector(d, L), d, 0.0021 * s, '#f2c84a');
    }
  }), { n: 11, leaf: { len: 0.074, half: 0.0205, per: 5, shape: 'spoon', c: '#61805a', droop: 0.08 }, wide: 0.42, up: 0.8, ruff: 2 }),
  tiare: bush(big(1.4, open({ n: 7, len: 0.042, wid: 0.0185, a: [1.45, 1.54], twist: 0.3, base: 0.45, mid: ['#f0e2a0', 0.0045], tube: [0.0026, 0.024, '#c8d8a0'] })), { n: 9, leaf: { ...GLOSSY, len: 0.145, half: 0.04, c: '#357034' }, wide: 0.4, up: 0.7 }),
  camellia: bush(big(1.5, (k, F, s, y) => {
    if (y > 0.5) return bud(k, F, 0.0125 * s, 0.026 * s);
    ring(k, F, { n: 6, len: 0.046 * s, wid: 0.046 * s, a0: 1.32, a1: 1.5, tip: 'round', base: 0.45, plain: k.q < 0.6, edge: [0, 0.35], shade: [0.68, 1.03] });
    // Circle on circle of rounded petals, each set over the gaps of the last.
    for (const [n, l, a, h] of [[6, 0.037, 1.18, 0.003], [6, 0.028, 1.0, 0.006], [5, 0.019, 0.72, 0.0085], [3, 0.0125, 0.35, 0.0105]]) if (n > 3 || !k.far) ring(k, F.move(h * s), { n, len: l * s, wid: l * 1.02 * s, a0: a, a1: a + 0.12, tip: 'round', base: 0.5, plain: true, from: h * 175, cup: 0.35, edge: [0, 0.4], shade: [0.66, 1.03], uneven: 0.4 });
  }), { n: 9, buds: 5, leaf: { ...GLOSSY, len: 0.105, half: 0.027, per: 5 }, wide: 0.42 }),
  gardenia: bush(big(1.35, (k, F, s) => {
    for (const [n, l, a, h] of [[6, 0.043, 1.48, 0], [6, 0.036, 1.15, 0.004], [5, 0.027, 0.75, 0.007], [3, 0.021, 0.3, 0.009]]) if (n > 3 || !k.far) ring(k, F.move(h * s), { n, len: l * s, wid: l * 0.82 * s, a0: a, a1: a + 0.12, tip: 'round', twist: 0.32, base: 0.5, plain: true, from: h * 150, cup: 0.35, edge: [0, 0.35], shade: [0.76, 1.02], uneven: 0.4 });
  }), { n: 9, leaf: { ...GLOSSY, len: 0.11, half: 0.028, per: 5 }, wide: 0.46, up: 0.6 }),
  hibiscus: bush(big(1.15, (k, F, s, y) => {
    if (y > 0.5) return bud(k, F, 0.0095 * s, 0.042 * s);
    photoRing(k, F, ['hibiscus-1', 'hibiscus-2', 'hibiscus-3'], { n: 5, len: 0.078 * s, a0: 0.92, a1: 1.56, wide: 0.92, wavy: 0.16, cup: 0.16, rows: [0, 2, 4, 6, 7, 8], twist: 0.16 });
    turned(k, F.move(0.002 * s), { profile: [[0.013 * s, 0.01 * s], [0.002 * s, 0.002 * s]], own: '#7a0c1e', sides: 5 });
    // One long column out of the throat, dotted gold, with five red knobs.
    const d = F.y.clone().addScaledVector(F.u, -0.25).normalize();
    const L = 0.066 * s;
    stalk(k, F.o, F.o.clone().addScaledVector(d, L), 0.0024 * s, colour('#e8708a'));
    if (k.far) return;
    for (let i = 0; i < 12; i++) speck(k, F.o.clone().addScaledVector(d, L * (0.5 + 0.04 * i)).addScaledVector(F.out(i * GOLD), 0.0055 * s), F.out(i * GOLD), 0.0026 * s, '#f4c63a');
    for (let i = 0; i < 4; i++) speck(k, F.o.clone().addScaledVector(d, L * 1.08).addScaledVector(F.out(i * 1.57), 0.0045 * s), F.y, 0.0026 * s, '#c81a34');
  }), { n: 8, buds: 4, leaf: { len: 0.115, half: 0.036, per: 5, c: '#3f7a34' }, wide: 0.42, up: 0.25 }),
  jasmine: bush(head(tiny(6, 0.0255, { full: true, w: 0.56, a: 1.5, eye: '#d8d49a', eyeR: 0.1, shade: [0.8, 1.02] }), { n: 5, r: 0.034, high: 0.021, polar: 1.3, buds: 0.2, ribs: true }), { n: 14, leaf: { len: 0.064, half: 0.0185, per: 5, c: '#3f7a38' }, wide: 0.5, arch: 0.18 }),
  ixora: bush(big(1.15, (k, F, s, y) => head((k2, G, z, yy) => {
    if (yy > 0.6) return bud(k2, G, 0.0021 * z, 0.007 * z);
    floret(k2, G, { n: 4, r: 0.0135 * z, w: 0.78, a: 1.5, edge: [0, 0.25] });
  }, { n: 24, r: 0.039, high: 0.031, polar: 1.4, ribs: true, buds: 0.1, loose: 0.14 })(k, F, s, y)), { n: 8, leaf: { ...GLOSSY, len: 0.105, half: 0.028, per: 5, c: '#417a38' }, wide: 0.44, up: 0.8, ruff: 2 }),
  'angels-trumpet': bush(big(1.15, (k, F, s) => {
    calyx(k, F, { n: 4, len: 0.042 * s, wid: 0.017 * s, a: 0.12 });
    turned(k, F, { profile: [[0.0062 * s, 0.01 * s], [0.0105 * s, 0.062 * s], [0.0235 * s, 0.118 * s], [0.055 * s, 0.146 * s, 0.017 * s]], lobes: 5, sharp: true, outside: true, shade: [0.8, 1.03], edge: [0, 0.4], eye: undefined });
    for (let i = 0; i < (k.far ? 0 : 3); i++) thread(k, F.at(0, 0, 0.09 * s), F.at(0.005 * s, i * 2.1, 0.138 * s), 0.0014 * s, '#f0e2a0');
  }), { n: 8, hang: true, polar: 1.7, leaf: { len: 0.17, half: 0.042, per: 4, c: '#4f8244' }, wide: 0.42, stems: 3 }),
  'mountain-laurel': bush(big(1.35, bunch((k, F, s, y) => {
    if (y > 0.6) return turned(k, F, { profile: [[0.002 * s, 0], [0.0062 * s, 0.004 * s], [0, 0.0105 * s]], sides: 5, outside: true, edge: [1, 1], shade: [0.7, 0.9] });
    turned(k, F, { profile: [[0.0036 * s, 0], [0.0115 * s, 0.0055 * s], [0.0175 * s, 0.0145 * s, 0.0018 * s]], sides: 5, shade: [0.74, 1.05], eye: undefined, from: 0.3 });
    if (!k.far && k.q > 0.35) for (let i = 0; i < 5; i++) speck(k, F.at(0.0105 * s, 0.3 + i * 1.257, 0.0062 * s), F.y, 0.002 * s, '#a81c3c');
    speck(k, F.at(0, 0, 0.003 * s), F.y, 0.0026 * s, '#c84a6a');
  }, 11, 0.036, { high: 0.028, polar: 1.35, buds: 0.3, ribs: false })), { n: 10, leaf: { ...GLOSSY, len: 0.105, half: 0.022, shape: 'lance', per: 4 }, wide: 0.44, up: 0.7, ruff: 3 }),
  lilac: bush(big(1.45, (k, F, s) => {
    // A cone of little crosses.
    const n = k.far ? Math.round(3 + 8 * k.q) : Math.round(20 + 34 * k.q);
    const L = 0.115 * s;
    turned(k, F, { profile: [[0.012 * s, 0], [0.0225 * s, 0.022 * s], [0.012 * s, 0.07 * s], [0, 0.106 * s]], sides: 6, outside: true, shade: [0.58, 0.74] });
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const r = 0.0315 * (t < 0.14 ? 0.7 + t * 2.1 : 1.08 - t) * s;
      const az = i * GOLD;
      floret(k, new Frame(F.at(r, az, t * L), F.out(az).addScaledVector(F.y, 0.35 + t), k.rng() * 6), { n: 4, r: 0.0108 * s * (k.far ? 1.8 : Math.min(1.25, 0.8 / Math.sqrt(Math.max(0.42, k.q)))), w: 0.85, a: 1.42, edge: [0, 0.5], shade: [0.75, 1.08] });
    }
  }), { n: 9, leaf: { len: 0.092, half: 0.034, per: 4, shape: 'heart', c: '#4a7d40' }, wide: 0.4, up: 1.1 }),
  // --- Long-leaved shrubs and little trees
  wattle: bush(big(1.5, (k, F, s) => {
    // A spray of round, fluffy balls along a thread.
    const n = k.far ? 3 : 6;
    const e = F.o.clone().addScaledVector(F.y, 0.082 * s).add(V(0, -0.012, 0));
    stalk(k, F.o, e, 0.0016, colour('#8a8a4a'));
    for (let i = 0; i < n; i++) {
      const p = F.o.clone().lerp(e, (i + 0.5) / n).addScaledVector(F.out(i * GOLD), 0.0135 * s);
      studded(k, new Frame(p, V(0, 1, 0)), 0.0098 * s * (k.far ? 1.35 : 1), 0.0098 * s * (k.far ? 1.35 : 1), null, { to: 3, sides: 9, rows: 3, deep: 0.22, dark: 0.14, shade: [0.82, 1.1] });
    }
  }), { n: 11, leaf: { len: 0.125, half: 0.0085, per: 4, shape: 'lance', c: '#6a8c5a', droop: 0.35 }, wide: 0.42, arch: 0.2, up: 0.1 }),
  rhododendron: bush(bunch((k, F, s) => {
    open({ n: 5, len: 0.034, wid: 0.031, a: [0.55, 1.35], base: 0.42, wavy: 0.16, st: [4, 0.027, 0.3, '#f4d8dc', '#5a3a34'] })(k, F, s, 0);
  }, 10, 0.044, { high: 0.044, polar: 1.5, ribs: false }), { n: 7, leaf: { len: 0.15, half: 0.0235, per: 4, shape: 'spoon', c: '#3f6f3c', droop: 0.42 }, wide: 0.44, up: 0.75, ruff: 3 }),
  frangipani: bush(big(1.35, bunch(lift(0.03, { n: 5, len: 0.042, wid: 0.0265, a: [1.05, 1.42], twist: 0.42, base: 0.34, eye: ['#f4b82e', 0.5], edge: [0, 0.3] }), 4, 0.038, { high: 0.02, polar: 1.1 })), { n: 6, stems: 3, leaf: { len: 0.19, half: 0.033, per: 3, shape: 'spoon', c: '#4f8a44', droop: 0.2 }, wide: 0.42, up: 0.9, ruff: 4, wood: '#8a8474' }),
  oleander: bush(big(1.3, bunch(open({ n: 5, len: 0.028, wid: 0.0205, a: [0.95, 1.42], twist: 0.3, base: 0.32, tip: 'blunt', eye: ['#d8427a', 0.2], tube: [0.0022, 0.012] }), 6, 0.032, { high: 0.027, buds: 0.2 })), { n: 9, leaf: { len: 0.145, half: 0.0125, per: 6, shape: 'lance', c: '#5a8050', droop: 0.15 }, wide: 0.36, up: 0.9, ruff: 3 }),
  // --- Blossom on bare wood
  quince: bush(big(1.55, (k, F, s, y) => {
    if (y > 0.5) return bud(k, F, 0.0062 * s, 0.013 * s);
    open({ n: 5, len: 0.0255, wid: 0.027, a: [0.95, 1.12], base: 0.3, cup: 0.45, st: [8, 0.0125, 0.5, '#f0e0a8', '#eebc34'] })(k, F, s, 0);
  }), { n: 11, extra: 34, bare: true, polar: 1.45, leaf: { len: 0.036, half: 0.0095, per: 1, c: '#7aa84a' }, wide: 0.42, stems: 4, wood: '#5f4a3a' }),
  'fuji-cherry': bush(big(1.9, (k, F, s, y) => {
    // Broad pale petals, nicked at the tip, about a crimson heart. (Every third is drawn in full.)
    if (y > 0.5) return bud(k, F, 0.0045 * s, 0.0115 * s);
    if (!k.far && k.rng() < 0.3) return open({ n: 5, len: 0.0205, wid: 0.019, a: [1.2, 1.4], tip: 'notch', base: 0.25, eye: ['#c84a6a', 0.17], st: [6, 0.0105, 0.65, '#d8607a', '#f0d8a0'] })(k, F, s, 0);
    floret(k, F, { n: 5, r: 0.0205 * s, w: 0.95, a: 1.3, tip: 'notch', full: true, eye: '#b83a5a', eyeR: 0.22, shade: [0.86, 1.04] });
  }), { n: 17, extra: 78, bare: true, polar: 1.6, wide: 0.46, stems: 3, wood: '#66524a', arch: 0.1 }),
};

