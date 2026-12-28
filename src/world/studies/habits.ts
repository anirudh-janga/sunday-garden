import * as THREE from 'three';
import { lerp } from '../../core/random';
import { OUTLINE, basalLeaves, farOutline, leafBlade, type Helpers, type LeafShape, type Outline } from '../exotic';
import type { LeafHabit } from '../flowerSpecies';
import { Frame, GOLD, UP, V, calyx, cane, clamp, colour, stalk, type Kit } from '../parts';

/** A plant while it is being drawn: its stem's line, so that leaves and flowers can sit on it. */
export interface Plant extends Kit {
  H: Helpers;
  /** The point `t` of the way up the stem. */
  up: (t: number) => THREE.Vector3;
}
/** Draws one flower in a frame, `s` times its full size; `young` runs from 0 (open) to 1 (a bud). */
export type Bloom = (k: Plant, F: Frame, s: number, young: number) => void;
export type Leaves = (k: Plant) => void;
/** Draws a whole plant; gives back how high its flowers sit (where a bee lands). */
export type Study = (k: Plant) => number;

const DEG = Math.PI / 180;
export const dir = (az: number, rise = 0) => V(Math.cos(az) * Math.cos(rise), Math.sin(rise), Math.sin(az) * Math.cos(rise));
const more = (k: Kit, lo: number, hi: number) => lerp(lo, hi, k.rng());

// --- Leaves --------------------------------------------------------------------------------------

const SHAPES: Record<string, Outline> = {
  ...OUTLINE,
  /** Broad and rounded, narrowing to its stalk: a primrose, a daisy. */
  spoon: [[0, 0.22], [0.4, 0.5], [0.72, 1], [0.92, 0.72], [1, 0]],
  heart: [[0, 0.1], [0.06, 0.9], [0.28, 1], [0.66, 0.62], [1, 0]],
  /** A ribbon that keeps its width almost to the end. */
  ribbon: [[0, 0.75], [0.5, 1], [0.86, 0.8], [1, 0]],
  thin: [[0, 0.8], [0.6, 1], [1, 0]],
};
export type Shape = LeafShape | 'spoon' | 'heart' | 'ribbon' | 'thin';
export interface Blade { shape?: Shape; droop?: number; c?: string; twist?: number; dark?: number; keel?: number; rib?: boolean; side?: THREE.Vector3 }

export function blade(k: Kit, at: THREE.Vector3, d: THREE.Vector3, len: number, half: number, o: Blade = {}) {
  const shape = o.shape ?? 'lance';
  const side = o.side ?? V().crossVectors(d, UP);
  if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
  const st = SHAPES[shape];
  const slim = shape === 'strap' || shape === 'blade' || shape === 'ribbon' || shape === 'thin';
  leafBlade(k.m, at, d, side, len, half * (k.far ? 1.2 : 1), k.far ? farOutline(st) : st, o.c ? colour(o.c) : k.leaf, { droop: o.droop ?? 0.25, twist: o.twist ?? (k.rng() - 0.5) * 0.3, dark: o.dark, keel: o.keel ?? 0.2, flat: k.far || slim || k.q < 0.55, rib: k.q >= 0.6 && (o.rib ?? (!slim && half > 0.014)) });
}

/** A tuft of leaves from the ground: straps, blades, a rosette. `rise` in degrees above level. */
export const tuft = (n: number, len: number, half: number, o: Blade & { rise?: [number, number]; spread?: number } = {}): Leaves => (k) => {
  const c = k.far ? Math.ceil(n * 0.5 * k.q) : Math.ceil(n * (0.6 + 0.4 * k.q));
  const from = k.rng() * 6;
  for (let i = 0; i < c; i++) {
    const az = from + i * GOLD + (k.rng() - 0.5) * 0.3;
    blade(k, dir(az).multiplyScalar((o.spread ?? 0.008) * more(k, 0.5, 1)).add(V(0, 0.003, 0)), dir(az, more(k, ...(o.rise ?? [45, 75])) * DEG), len * more(k, 0.78, 1.12), half, { ...o, droop: (o.droop ?? 0.5) * more(k, 0.8, 1.2) });
  }
};
/** Leaves up the stem: one after another round it, in opposite pairs, or in rings. */
export const upStem = (n: number, len: number, half: number, o: Blade & { from?: number; to?: number; rise?: number; per?: number; shrink?: number } = {}): Leaves => (k) => {
  const per = o.per ?? 1;
  const rows = k.far ? Math.max(1, Math.ceil((n / per) * 0.5)) : Math.ceil(n / per);
  const from = k.rng() * 6;
  for (let i = 0; i < rows; i++) {
    const t = lerp(o.from ?? 0.08, o.to ?? 0.7, rows > 1 ? i / (rows - 1) : 0.4) + (k.rng() - 0.5) * 0.03;
    for (let j = 0; j < per; j++) {
      const az = per === 1 ? from + i * GOLD : from + (i % 2) * (Math.PI / per) + (j / per) * Math.PI * 2;
      const s = lerp(1, o.shrink ?? 0.65, i / Math.max(1, rows - 1)) * more(k, 0.88, 1.1);
      blade(k, k.up(t), dir(az, (o.rise ?? 40) * DEG * more(k, 0.8, 1.2)), len * s, half * s, o);
    }
  }
};
/** Leaves like open hands: fingers spread from the end of a stalk (lupin, geranium's cousins). */
export const palms = (n: number, fingers: number, len: number, half: number, o: Blade & { rise?: [number, number]; reach?: number; tall?: [number, number]; tilt?: number } = {}): Leaves => (k) => {
  const c = k.far ? Math.ceil(n * 0.5 * k.q) : Math.ceil(n * (0.6 + 0.4 * k.q));
  const f = k.far ? Math.min(k.q < 0.7 ? 3 : 4, fingers) : fingers;
  const from = k.rng() * 6;
  for (let i = 0; i < c; i++) {
    const az = from + i * GOLD;
    const [lo, hi] = o.tall ?? [0.15, 0.4];
    const root = V(0, k.h * lo * 0.3 * k.rng(), 0);
    const top = dir(az).multiplyScalar((o.reach ?? len) * more(k, 0.7, 1.1)).add(V(0, k.h * more(k, lo, hi), 0));
    stalk(k, root, top, 0.0028);
    const F = new Frame(top, dir(az, more(k, 50, 78) * DEG));
    for (let j = 0; j < f; j++) {
      const a = (j / fingers) * Math.PI * 2 * (k.far ? fingers / f : 1) + 0.3;
      blade(k, top, F.out(a).addScaledVector(F.y, o.tilt ?? 0.25).normalize(), len * more(k, 0.85, 1.05), half * (k.far ? 1.5 : 1), { droop: 0.18, side: F.out(a + Math.PI / 2), rib: false, ...o });
    }
  }
};
/** Leaves cut into slivers along a rib: ferny, thread-like (cosmos) or broad-toothed (poppy, acanthus). */
export const cut = (n: number, len: number, o: { pairs?: number; reach?: number; wide?: number; rise?: [number, number]; droop?: number; c?: string; up?: [number, number]; slant?: number; round?: boolean } = {}): Leaves => (k) => {
  const c = k.far ? Math.ceil(n * 0.5 * k.q) : Math.ceil(n * (0.6 + 0.4 * k.q));
  const pairs = k.far ? (k.q < 0.7 ? 2 : 3) : Math.ceil((o.pairs ?? 6) * (0.5 + 0.5 * k.q));
  const color = o.c ? colour(o.c) : k.leaf;
  const from = k.rng() * 6;
  for (let i = 0; i < c; i++) {
    const az = from + i * GOLD;
    const root = o.up ? k.up(lerp(o.up[0], o.up[1], c > 1 ? i / (c - 1) : 0.5)) : V(0, 0.004, 0);
    const d = dir(az, more(k, ...(o.rise ?? [28, 60])) * DEG);
    const s = dir(az + Math.PI / 2);
    const L = len * more(k, 0.8, 1.12);
    const pt = (t: number) => root.clone().addScaledVector(d, L * t).addScaledVector(UP, -(o.droop ?? 0.35) * L * t * t);
    const n0 = V().crossVectors(s, d);
    if (n0.y < 0) n0.negate();
    const w = (o.wide ?? 0.05) * L * (k.far ? 2 : 1);
    for (let p = 0; p < pairs; p++) {
      const t = 0.2 + (p / pairs) * 0.72;
      const reach = (o.reach ?? 0.32) * L * Math.sin(Math.min(1, 0.35 + (1 - t) * 0.95) * Math.PI * 0.5) * (p === 0 ? 0.75 : 1);
      for (const sg of [-1, 1]) {
        const a = pt(t + (sg > 0 ? 0.02 : 0));
        const tip = a.clone().addScaledVector(s, sg * reach).addScaledVector(d, reach * (o.slant ?? 0.6)).addScaledVector(UP, -reach * 0.12);
        const mid = a.clone().lerp(tip, o.round ? 0.7 : 0.45);
        const n1 = n0.clone().addScaledVector(s, -sg * 0.25).normalize();
        k.m.tri(a, mid.clone().addScaledVector(d, -w), tip, { color, n: n1, shade: [0.8, 0.95, 1.08] });
        k.m.tri(a, tip, mid.clone().addScaledVector(d, w), { color, n: n1, shade: [0.8, 1.08, 1] });
      }
    }
    k.m.tri(pt(0).addScaledVector(s, -w * 0.4), pt(1), pt(0).addScaledVector(s, w * 0.4), { color, n: n0, shade: [0.8, 1.05, 0.8] });
  }
};
/** Round leaves on stalks, like little shields; scalloped or lobed at the rim (nasturtium, geranium, lady's mantle). */
export const shields = (n: number, r: number, o: { lobes?: number; deep?: number; notch?: boolean; tall?: [number, number]; reach?: [number, number]; c?: string; ring?: string; dish?: number; flat?: number } = {}): Leaves => (k) => {
  const c = k.far ? Math.ceil(n * 0.5 * k.q) : Math.ceil(n * (0.6 + 0.4 * k.q));
  const color = o.c ? colour(o.c) : k.leaf;
  const from = k.rng() * 6;
  for (let i = 0; i < c; i++) {
    const az = from + i * GOLD;
    const R = r * more(k, 0.75, 1.1);
    const p = dir(az).multiplyScalar(R * more(k, ...(o.reach ?? [0.9, 1.7]))).add(V(0, k.h * more(k, ...(o.tall ?? [0.12, 0.42])), 0));
    stalk(k, V(), p, 0.0022);
    const F = new Frame(p, dir(az, (o.flat ?? 62) * DEG * more(k, 0.85, 1.1)), 0);
    const lobes = k.far ? 0 : (o.lobes ?? 0);
    const m = k.far ? 6 : lobes ? lobes * 2 : 10;
    // (The stalk joins at the notch, on the side toward the plant.)
    const gap = o.notch ? 0.35 : 0;
    const at = (j: number) => {
      const a = -Math.PI / 2 + Math.PI + gap + (j / m) * (Math.PI * 2 - gap * 2) + Math.PI;
      const rr = R * (lobes ? (j % 2 ? 1 : 1 - (o.deep ?? 0.1)) : 1);
      return F.at(rr, a, R * (o.dish ?? 0.12) * (1 + 0.5 * Math.sin(a * 3 + i)));
    };
    for (let j = 0; j < m; j++) {
      const [a, b] = [at(j), at(j + 1)];
      const fold = 0.92 + 0.12 * (j % 2);
      if (o.ring && !k.far) {
        const mid = colour(o.ring);
        const [a2, b2] = [F.o.clone().lerp(a, 0.55), F.o.clone().lerp(b, 0.55)];
        k.m.tri(F.o, a2, b2, { color, n: F.y, shade: [0.95, 0.9, 0.9] });
        const [a3, b3] = [F.o.clone().lerp(a, 0.72), F.o.clone().lerp(b, 0.72)];
        k.m.tri(a2, a3, b3, { color: mid, n: F.y });
        k.m.tri(a2, b3, b2, { color: mid, n: F.y });
        k.m.tri(a3, a, b, { color, n: F.y, shade: [1, 1.05, 1.05] });
        k.m.tri(a3, b, b3, { color, n: F.y, shade: [1, 1.05, 1] });
      } else k.m.tri(F.o, a, b, { color, n: F.y, shade: [1.12, 0.9 * fold + 0.08, fold] });
    }
  }
};
/** One of the leaf habits the shrubs and exotics share: paddles, hearts on stalks, a rosette of swords. */
export const habit = (h: LeafHabit, height?: number, c?: string): Leaves => (k) => basalLeaves(k.m, k.H, h, height ?? k.h, k.rng, c ? colour(c) : undefined);
/** An upright fan of sword leaves, all in one plane. */
export const swords = (n: number, len: number, half: number, o: Blade = {}): Leaves => (k) => {
  const c = k.far ? Math.ceil(n * 0.6) : n;
  const az = k.rng() * Math.PI;
  for (let i = 0; i < c; i++) {
    const f = c > 1 ? i / (c - 1) - 0.5 : 0;
    blade(k, dir(az).multiplyScalar(f * 0.06), dir(az + (f < 0 ? Math.PI : 0), (88 - Math.abs(f) * 44) * DEG), len * (1 - Math.abs(f) * 0.45) * more(k, 0.88, 1.08), half, { shape: 'strap', droop: 0.08 + Math.abs(f) * 0.25, side: dir(az + Math.PI / 2 + 0.5), twist: 0.15, ...o });
  }
};

// --- How the flowers are carried -----------------------------------------------------------------

export interface Stalked {
  /** How many flowers to a plant, each on a branch of its own. */
  heads?: number;
  /** How far from straight up they face (radians). */
  nod?: [number, number];
  /** Where the branches leave the main stem. */
  split?: number;
  /** How far the other flowers stand out to the side, for the height. */
  spread?: number;
  r?: number;
  /** Smaller side flowers, and one still in bud. */
  bud?: boolean;
  leaves?: Leaves[];
  /** How much the stem wanders. */
  sway?: number;
  c?: string;
  /** Every flower on its own stem from the ground. */
  clump?: boolean;
}
/** Flowers one to a stem or branch. */
export const stalked = (bloom: Bloom, o: Stalked = {}): Study => (k) => {
  const h = k.h;
  const green = o.c ? colour(o.c) : k.stem;
  const all = o.heads ?? 1;
  const heads = k.far ? Math.min(3, all) : k.q < 0.5 && all > 2 ? Math.ceil(all * 0.75) : all;
  const sway = (o.sway ?? 0.05) * h + 0.01;
  const a = k.rng() * 6;
  const top = dir(a).multiplyScalar(sway * more(k, 0.3, 1)).setY(h);
  const bow = dir(a + 2.2).multiplyScalar(sway * 0.6);
  k.up = (t) => V(top.x * t * t, h * t, top.z * t * t).addScaledVector(bow, Math.sin(t * Math.PI));
  const r = o.r ?? 0.0055;
  const nod = o.nod ?? [0.12, 0.4];
  const flower = (end: THREE.Vector3, from: (t: number) => THREE.Vector3, az: number, s: number, young: number, r0: number) => {
    const tilt = more(k, ...nod);
    const face = V(Math.cos(az) * Math.sin(tilt), Math.cos(tilt), Math.sin(az) * Math.sin(tilt));
    // (The last of the stem bends into the way the flower faces.)
    const reach = h * 0.06 + 0.012;
    const neck = end.clone().addScaledVector(face, reach * 0.6);
    if (tilt > 1.6) neck.copy(end).add(dir(az).multiplyScalar(reach * 0.9)).add(V(0, -reach * 0.2, 0));
    const pts = [from(0), from(0.35), from(0.7), end, neck];
    cane(k, k.q < 0.55 ? [pts[0], pts[2], pts[4]] : pts, r0, r0 * 0.62, green);
    bloom(k, new Frame(neck, face), s, young);
  };
  if (!o.clump) flower(k.up(1), k.up, k.rng() * 6, 1, 0, r);
  let headY = h;
  for (let i = o.clump ? 0 : 1; i < heads; i++) {
    const az = a + i * GOLD + 0.8;
    const t0 = o.clump ? 0 : lerp(o.split ?? 0.45, 0.78, heads > 2 ? (i - 1) / (heads - 2) : 0.3);
    const out = (o.spread ?? 0.26) * h * more(k, 0.75, 1.15) * (o.clump && i === 0 ? 0.25 : 1);
    const top1 = h * more(k, 0.72, 0.96);
    // (Branches climb as they leave: never straight out.)
    const p0 = o.clump ? dir(az).multiplyScalar(0.012) : k.up(Math.max(0.08, Math.min(t0, (top1 - out * 1.15) / h)));
    const end = p0.clone().add(dir(az).multiplyScalar(out)).setY(top1);
    const mid = p0.clone().lerp(end, 0.5).add(dir(az).multiplyScalar(out * 0.16));
    const line = (t: number) => p0.clone().multiplyScalar((1 - t) ** 2).addScaledVector(mid, 2 * t * (1 - t)).addScaledVector(end, t * t);
    const bud = !!o.bud && i === heads - 1;
    flower(end, line, az, bud ? 0.75 : more(k, 0.8, 0.98), bud ? 0.85 : 0, r * 0.75);
    headY = Math.max(headY, end.y);
  }
  if (o.clump) k.up = (t) => V(0, h * t, 0);
  o.leaves?.forEach((l) => l(k));
  return headY;
};

/** A cup of green sepals behind the flower: the usual one. */
export const cup = (k: Plant, F: Frame, len: number, wid = len * 0.45, a = 1.35) => calyx(k, F, { len, wid, a });
export { clamp };
