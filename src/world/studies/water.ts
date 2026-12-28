import type * as THREE from 'three';
import { lerp } from '../../core/random';
import { Frame, GOLD, UP, V, bud, cane, colour, disc, kite, petal, ring, speck, stalk, stamens, tri, turned, type Kit, type Paint } from '../parts';
import { blade, dir, spire, swords, type Bloom, type Plant, type Study } from './habits';

/** Water and bank plants. */
const T = Math.PI / 2;
const GREENS = ['#4f8a3a', '#477f36', '#588f3f'];

interface Pad { c?: string; /** A slit from the rim to the middle. */ slit?: boolean; /** How far the middle dips (or, below nothing, stands up) for its size. */ dip?: number; /** A rim standing up all round. */ rim?: [number, string]; wavy?: number; n?: number; tilt?: THREE.Vector3; under?: string }
/** A round leaf: floating, or held up in the air. */
const pad = (k: Kit, at: THREE.Vector3, r: number, o: Pad = {}) => {
  const F = new Frame(at, o.tilt ?? UP, k.rng() * 6);
  const n = o.n ?? (k.far ? 7 : k.q < 0.55 ? 12 : 17);
  const gap = o.slit ? 0.42 : 0;
  const base = colour(o.c ?? GREENS[Math.floor(k.rng() * 3)]).clone().multiplyScalar(lerp(0.9, 1.1, k.rng()));
  const ph = k.rng() * 6;
  const rows = k.far || k.q < 0.45 ? 1 : 2;
  const az = (j: number) => gap / 2 + (j / n) * (Math.PI * 2 - gap);
  const P = (q: number, j: number) => {
    const a = az(j);
    const rr = r * q * (1 + Math.sin(a * 3 + ph) * 0.035);
    const y = r * ((o.dip ?? 0) * (q * q - 1) + (o.wavy ?? 0) * Math.sin(a * 5 + ph) * q * q);
    // (Veins run out from the middle: every other line a little lighter.)
    return { p: F.at(rr, a, y), n: F.y.clone().addScaledVector(F.out(a), -(o.dip ?? 0) * q * 1.6 + (j % 2 ? 0.12 : -0.12)).normalize(), c: [lerp(0.86, 1.02, q) * (j % 2 ? 1.07 : 0.97), 0] as Paint };
  };
  const h = { petal: false, color: base };
  const qs = rows === 1 ? [0, 1] : [0, 0.55, 1];
  for (let i = 0; i + 1 < qs.length; i++)
    for (let j = 0; j < n; j++) {
      tri(k, P(qs[i], j), P(qs[i + 1], j), P(qs[i + 1], j + 1), h);
      if (i) tri(k, P(qs[i], j), P(qs[i + 1], j + 1), P(qs[i], j + 1), h);
    }
  if (!o.rim) return;
  const wall = { petal: false, color: colour(o.rim[1]) };
  for (let j = 0; j < n; j++) {
    const E = (m: number, up: number) => {
      const b = P(1, m);
      return { p: b.p.clone().addScaledVector(F.y, up * o.rim![0]).addScaledVector(F.out(az(m)), up * o.rim![0] * 0.12), n: F.out(az(m)).addScaledVector(F.y, 0.4).normalize(), c: [0.86 + up * 0.2, 0] as Paint };
    };
    tri(k, E(j, 0), E(j, 1), E(j + 1, 1), wall);
    tri(k, E(j, 0), E(j + 1, 1), E(j + 1, 0), wall);
  }
};
const FLOAT = 0.014;
/** Pads lying on the water round the plant, none quite touching. */
const raft = (k: Kit, n: number, r: [number, number], out: [number, number], o: Pad = {}) => {
  const m = k.far ? Math.ceil(n * 0.7) : n;
  const a = k.rng() * 6;
  for (let i = 0; i < m; i++) pad(k, dir(a + (i * Math.PI * 2) / m + (k.rng() - 0.5) * 0.4).multiplyScalar(lerp(...out, k.rng())).setY(FLOAT + i * 0.0012), lerp(...r, k.rng()), { slit: true, wavy: 0.012, ...o });
};
/** A star of many narrow petals in rows, round a brush of stamens. */
export const star = (o: { rows: [number, number, number, number][]; tip?: 'point' | 'round'; st: [number, number, string, string]; eye?: string; blush?: boolean }): Bloom => (k, F, s) => {
  ring(k, F, { n: 4, len: o.rows[0][1] * 0.95 * s, wid: o.rows[0][2] * s, a0: 1.5, a1: 1.62, tip: 'point', plain: true, own: '#6f8f4a', from: 0.2 });
  o.rows.forEach(([n, len, wid, a], i) => ring(k, F.move(i * 0.0025 * s), { n, len: len * s, wid: wid * s, a0: a + 0.12, a1: a - 0.12, tip: o.tip ?? 'point', plain: i > 0 || k.q < 0.6, cup: 0.45, base: 0.5, from: i * 0.4, edge: o.blush ? [0.6 - i * 0.2, 0] : [0, 0.4], shade: [0.8, 1.03], uneven: 0.6 }));
  const [n, len, c, tip] = o.st;
  for (let i = 0; i < (k.far ? 5 : Math.round(n * Math.max(0.5, k.q))); i++) {
    const f = Math.sqrt((i + 0.5) / n);
    kite(k, F.at(0.004 * s * f, i * GOLD, 0.004 * s), F.out(i * GOLD).multiplyScalar(f * 0.75).addScaledVector(F.y, 1).normalize(), len * s, 0.0042 * s * (k.far ? 2.4 : 1), { up: F.out(i * GOLD), c: i % 3 ? c : tip, at: 0.6, fold: 0 });
  }
};
/** A lotus: scoops of petals round a flat-topped pod. */
const lotus = (c: { pod: string; len: number; wid: number; edge?: [number, number] }): Bloom => (k, F, s) => {
  if ((k as Plant).autumn) return seedPod(k, F, s);
  const rows: [number, number, number, number][] = [[6, 1, 1.15, 0.78], [6, 0.95, 0.85, 0.42], [5, 0.8, 0.5, 0.12]];
  rows.forEach(([n, l, a0, a1], i) => ring(k, F.move(i * 0.002), { n, len: c.len * l * s, wid: c.wid * l * s, a0, a1, tip: 'point', cup: 0.5, base: 0.42, from: i * 0.5, plain: k.q < 0.5, edge: c.edge ?? [0, 0.85], shade: [0.8, 1.03], uneven: 0.8 }));
  turned(k, F, { profile: [[0.0105 * s, 0.004 * s], [0.0205 * s, 0.026 * s], [0, 0.027 * s]], sides: k.far ? 5 : 9, outside: true, solid: c.pod });
  if (k.far) return;
  for (let i = 0; i < 7; i++) speck(k, F.at(i ? 0.0125 * s : 0, i * 1.047, 0.0282 * s), F.y, 0.0026 * s, '#8a9a3a');
  for (let i = 0; i < 18 * k.q; i++) kite(k, F.at(0.011 * s, i * GOLD, 0.005 * s), F.out(i * GOLD).multiplyScalar(0.75).add(F.y).normalize(), 0.024 * s, 0.0034 * s, { up: F.out(i * GOLD), c: '#f2cc4a', at: 0.8 });
};
/** Gone to seed: the pod alone, brown, its head nodding over. */
const seedPod = (k: Kit, F: Frame, s: number) => {
  const G = new Frame(F.o, F.y.clone().addScaledVector(F.x, 1.1));
  turned(k, G, { profile: [[0.009 * s, 0], [0.024 * s, 0.026 * s], [0.026 * s, 0.032 * s], [0, 0.031 * s]], sides: k.far ? 5 : 10, outside: true, solid: '#8a7a3a' });
  for (let i = 0; i < (k.far ? 0 : 7); i++) speck(k, G.at(i ? 0.0155 * s : 0, i * 1.047, 0.0335 * s), G.y, 0.0036 * s, '#3f3a22');
};
const lotusPlant = (bloom: Bloom, c: string): Study => (k) => {
  raft(k, 2, [0.11, 0.15], [0.14, 0.24], { slit: false, c, dip: 0.05 });
  // Great round leaves held up like parasols, dished to the middle, each at its own tilt.
  const n = k.far ? 2 : 3;
  for (let i = 0; i < n; i++) {
    const az = 2.6 + i * 2 + k.rng() * 0.5;
    const p = dir(az).multiplyScalar(lerp(0.11, 0.17, k.rng())).setY(k.h * lerp(0.42, 0.78, (i + k.rng() * 0.4) / n));
    cane(k, [V(p.x * 0.3, 0, p.z * 0.3), V(p.x * 0.7, p.y * 0.55, p.z * 0.7), p.clone().setY(p.y - 0.022)], 0.0048, 0.0036, colour('#6f9a4a'));
    pad(k, p, lerp(0.115, 0.155, k.rng()), { dip: 0.24, wavy: 0.05, c, tilt: V((k.rng() - 0.5) * 0.5 + Math.cos(az) * 0.22, 1, (k.rng() - 0.5) * 0.5 + Math.sin(az) * 0.22) });
  }
  const top = V(0.02, k.h, 0.015);
  cane(k, [V(), V(0.004, k.h * 0.5, 0.012), top], 0.0062, 0.005, colour('#6f9a4a'));
  bloom(k, new Frame(top, V(0.12, 1, 0.24)), 1.1, 0);
  return k.h;
};
/** A flag iris: three broad falls hanging, three small standards up. */
const flag = (o: { fall: [number, number, number, number]; stand: [number, number]; blaze: string; veins?: string }): Bloom => (k, F, s, young) => {
  if (young > 0.5) return bud(k, F, 0.0085 * s, 0.056 * s);
  for (let i = 0; i < 3; i++) {
    const az = T + 1.047 + i * 2.094;
    const [len, wid, a0, a1] = o.fall;
    petal(k, F, az, { len: len * s, wid: wid * s, a0, a1, tip: 'round', base: 0.26, wavy: 0.16, eye: [o.blaze, 0.24], edge: [0, 0.3], shade: [0.86, 1.02] });
    petal(k, F, az + 1.047, { len: o.stand[0] * s, wid: o.stand[1] * s, a0: 0.35, a1: 0.15, tip: 'round', base: 0.4, plain: true, edge: [0.2, 0.6] });
    // The style arm, arching over the fall.
    kite(k, F.at(0.002 * s, az, 0.006 * s), F.out(az).addScaledVector(F.y, 0.62).normalize(), 0.032 * s, 0.0145 * s, { up: F.y, at: 0.75, bend: -0.1, edge: [0.3, 0.8] });
    if (o.veins && !k.far && k.q > 0.4) for (const d of [-0.16, 0, 0.16]) kite(k, F.at(len * 0.26 * s, az + d, len * (0.26 * Math.cos(a0) + 0.02) * s + 0.002), F.out(az + d).addScaledVector(F.y, Math.cos((a0 + a1) / 2 - 0.25)).normalize(), len * 0.3 * s, 0.0028 * s, { up: F.y, c: o.veins, fold: 0 });
  }
};
const flagPlant = (bloom: Bloom, len: number): Study => (k) => {
  const heads = k.far ? 1 : 2;
  for (let i = 0; i < heads; i++) {
    const top = dir(1.4 + i * 2.6).multiplyScalar(i ? 0.075 : 0.012).setY(k.h * (i ? 0.84 : 1));
    cane(k, [V(), V(top.x * 0.4, top.y * 0.5, top.z * 0.4), top], 0.0062, 0.0046);
    bloom(k, new Frame(top, V(top.x * 1.5, 1, top.z * 1.5 + 0.1)), i ? 0.86 : 1, 0);
  }
  k.up = (t) => V(0, k.h * t, 0);
  swords(8, len, 0.0135, { c: '#5f9450' })(k);
  return k.h;
};

export const WATER: Record<string, Study> = {
  lotus: lotusPlant(lotus({ pod: '#d8c44a', len: 0.088, wid: 0.05, edge: [0.05, 0.95] }), '#5a9358'),
  'american-lotus': lotusPlant(lotus({ pod: '#e2bc3a', len: 0.094, wid: 0.05, edge: [0.1, 0] }), '#5f9650'),
  waterlily: (k) => {
    raft(k, 5, [0.085, 0.12], [0.13, 0.2]);
    star({ rows: [[9, 0.068, 0.027, 1.32], [9, 0.062, 0.025, 1.0], [8, 0.054, 0.022, 0.66], [6, 0.043, 0.0185, 0.36]], st: [22, 0.022, '#f4c42c', '#e8a81c'] })(k, new Frame(V(0.015, 0.024, 0.02), V(0.05, 1, 0.12)), 1.1, 0);
    return 0.05;
  },
  'blue-lily': (k) => {
    raft(k, 4, [0.075, 0.105], [0.11, 0.19], { c: '#5a8f44', wavy: 0.03 });
    const top = V(0.02, Math.max(0.1, k.h * 0.9), 0.02);
    cane(k, [V(0.01, 0, 0), V(0.022, top.y * 0.5, 0.012), top], 0.0045, 0.0042, colour('#7a8a4a'));
    star({ rows: [[8, 0.066, 0.0185, 1.22], [7, 0.061, 0.0165, 0.92]], st: [24, 0.024, '#f2c63a', '#7a6ad0'] })(k, new Frame(top, V(0.1, 1, 0.22)), 1.1, 0);
    return top.y;
  },
  victoria: (k) => {
    // Trays big enough to sit on, their rims turned up and red beneath.
    const tray = (x: number, z: number, r: number) => pad(k, V(x, 0.012, z), r, { rim: [0.028 * Math.min(1, r * 3), '#a59a58'], wavy: 0.006, n: k.far ? 10 : k.q < 0.6 ? 16 : 24, c: '#6a9a48' });
    tray(0, 0, 0.4);
    tray(0.6, 0.3, 0.21);
    if (!k.far) tray(-0.42, 0.42, 0.15);
    const at = V(0.5, 0.03, -0.12);
    star({ rows: [[12, 0.088, 0.032, 1.4], [11, 0.078, 0.03, 1.05], [9, 0.064, 0.026, 0.66], [7, 0.05, 0.021, 0.32]], st: [10, 0.02, '#e8a0b8', '#c85a80'], blush: true })(k, new Frame(at, V(0, 1, 0.1)), 1.15, 0);
    return 0.06;
  },
  waterhyacinth: (k) => {
    // Glossy round leaves on swollen, air-filled stalks.
    const n = k.far ? 5 : 9;
    for (let i = 0; i < n; i++) {
      const az = i * GOLD;
      const out = 0.03 + 0.055 * (i / n);
      const top = dir(az).multiplyScalar(out).setY(0.05 + 0.045 * k.rng());
      const F = new Frame(dir(az).multiplyScalar(out * 0.35).setY(0.004), top.clone().sub(dir(az).multiplyScalar(out * 0.35)));
      const L = top.y;
      if (k.far) stalk(k, F.o, top, 0.005);
      else turned(k, F, { profile: [[0.004, 0], [0.0098, L * 0.38], [0.0036, L]], sides: 5, outside: true, solid: '#86ad5c' });
      pad(k, top, lerp(0.029, 0.04, k.rng()), { c: '#4f9040', dip: 0.2, n: k.far ? 5 : 9, tilt: V(Math.cos(az) * 0.6, 1, Math.sin(az) * 0.6) });
    }
    const plant = spire((k2, F, s, y) => {
      if (y > 0.8) return bud(k2, F, 0.004 * s, 0.013 * s);
      ring(k2, F, { n: 6, len: 0.026 * s, wid: 0.0165 * s, a0: 1.0, a1: 1.42, tip: 'round', plain: true, base: 0.4, from: T, edge: [0, 0.3], uneven: 0.5 });
      // The top petal's flame: gold in a patch of blue.
      if (k2.far) return;
      const d = F.out(T).addScaledVector(F.y, 0.4).normalize();
      kite(k2, F.at(0.003 * s, T, 0.004 * s), d, 0.0165 * s, 0.009 * s, { up: F.y, c: '#8272d8', fold: 0 });
      kite(k2, F.at(0.007 * s, T, 0.0076 * s), d, 0.0085 * s, 0.0052 * s, { up: F.y, c: '#f6d23a', fold: 0 });
    }, { n: 14, from: 0.4, size: [1.15, 0.8], rise: [12, 55], stalk: [0.012, 0.004], buds: 0.7, crowd: 1, r: 0.0052 });
    k.h *= 1.1;
    return plant(k);
  },
  waterflag: flagPlant(flag({ fall: [0.08, 0.052, 0.95, 2.6], stand: [0.03, 0.0115], blaze: '#d89a1c', veins: '#8a5a24' }), 0.58),
  'japanese-iris': flagPlant(flag({ fall: [0.105, 0.085, 1.15, 2.05], stand: [0.05, 0.0235], blaze: '#f4cc34' }), 0.52),
  marshmarigold: (k) => {
    const n = k.far ? 4 : 9;
    for (let i = 0; i < n; i++) {
      const az = i * GOLD;
      const p = dir(az).multiplyScalar(lerp(0.05, 0.12, k.rng())).setY(k.h * lerp(0.2, 0.55, k.rng()));
      stalk(k, V(), p, 0.0032);
      pad(k, p, lerp(0.034, 0.048, k.rng()), { slit: true, c: '#4a8c38', dip: 0.12, wavy: 0.04, n: k.far ? 6 : 11, tilt: V(Math.cos(az) * 0.45, 1, Math.sin(az) * 0.45) });
    }
    const m = k.far ? 3 : 6;
    let y = 0;
    for (let i = 0; i < m; i++) {
      const az = 1.3 + i * GOLD;
      const top = dir(az).multiplyScalar(i ? 0.05 + 0.045 * k.rng() : 0.015).setY(k.h * lerp(0.78, 1.05, k.rng()));
      cane(k, [V(), top.clone().multiplyScalar(0.5), top], 0.0034, 0.0026, colour('#6a9a4a'));
      const F = new Frame(top, V(Math.cos(az) * 0.45, 1, Math.sin(az) * 0.45));
      ring(k, F, { n: 5, len: 0.0305, wid: 0.031, a0: 1.05, a1: 1.42, tip: 'round', cup: 0.45, base: 0.32, edge: [0, 0.4], shade: [0.8, 1.05], plain: k.q < 0.7 });
      disc(k, F, 0.0062, 0.0062, '#c8b82c', { sides: 6 });
      stamens(k, F, { n: 16, len: 0.0105, spread: 0.9, inner: 0.3, c: '#f0c020', tip: '#f6d038', size: 0.2, w: 0.06 });
      y = Math.max(y, top.y);
    }
    return y;
  },
  pickerelweed: (k) => {
    const y = spire((k2, F, s, young) => {
      if (young > 0.75) return bud(k2, F, 0.0036 * s, 0.01 * s);
      // Two lips: three petals up, three down.
      for (const [az, l] of [[T, 1.1], [T - 0.62, 0.9], [T + 0.62, 0.9], [-T, 0.95], [-T - 0.55, 0.85], [-T + 0.55, 0.85]]) kite(k2, F.o, F.out(az).addScaledVector(F.y, 0.5).normalize(), 0.0165 * l * s, 0.0074 * s, { up: F.y, at: 0.6, edge: [0, 0.4], shade: [0.75, 1.08] });
      if (!k2.far) speck(k2, F.at(0.007 * s, T, 0.0052 * s), F.y, 0.0021 * s, '#f2dc3a');
    }, { n: 40, from: 0.68, size: [1.15, 0.8], rise: [5, 60], stalk: [0.007, 0.003], buds: 0.72, crowd: 1, r: 0.0062 })(k);
    for (let i = 0; i < (k.far ? 3 : 6); i++) {
      const az = 0.7 + i * GOLD;
      const p = dir(az).multiplyScalar(0.05 + 0.055 * k.rng()).setY(k.h * lerp(0.36, 0.62, k.rng()));
      cane(k, [V(), V(p.x * 0.35, p.y * 0.55, p.z * 0.35), p], 0.0044, 0.0034);
      blade(k, p.clone().addScaledVector(dir(az), -0.022), dir(az, 0.75), 0.135, 0.042, { shape: 'heart', droop: 0.3, c: '#4f9040' });
    }
    return y;
  },
  arrowhead: (k) => {
    const y = spire((k2, F, s, young) => {
      if (young > 0.8) return bud(k2, F, 0.0056 * s, 0.0098 * s);
      ring(k2, F, { n: 3, len: 0.025 * s, wid: 0.029 * s, a0: 1.32, a1: 1.45, tip: 'round', base: 0.3, wavy: 0.12, edge: [0, 0.2], uneven: 0.7, plain: k2.q < 0.6 });
      disc(k2, F, 0.0062 * s, 0.0062 * s, '#eec02c', { sides: 6 });
    }, { n: 15, per: 3, from: 0.52, size: [1.15, 0.8], rise: [22, 55], stalk: [0.034, 0.014], buds: 0.72, crowd: 1, r: 0.0055 })(k);
    for (let i = 0; i < (k.far ? 3 : 6); i++) {
      const az = 0.6 + i * GOLD;
      const p = dir(az).multiplyScalar(0.055 + 0.055 * k.rng()).setY(k.h * lerp(0.34, 0.7, k.rng()));
      cane(k, [V(), V(p.x * 0.35, p.y * 0.55, p.z * 0.35), p], 0.0044, 0.0032);
      // An arrow: one long point forward, two barbs swept back.
      const d = dir(az, 0.85);
      const side = V(-Math.sin(az), 0, Math.cos(az));
      const n = V().crossVectors(side, d).normalize();
      blade(k, p, d, 0.12, 0.0275, { shape: 'ovate', droop: 0.12, c: '#4f9040', side });
      for (const s of [-1, 1]) blade(k, p, d.clone().multiplyScalar(-0.86).addScaledVector(side, s * 0.52).normalize(), 0.078, 0.0145, { shape: 'ovate', droop: 0.08, c: '#4a8a3c', side: V().crossVectors(d.clone().multiplyScalar(-0.86).addScaledVector(side, s * 0.52), n) });
    }
    return y;
  },
};
export { pad, raft, FLOAT };
