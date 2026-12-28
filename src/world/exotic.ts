import { type Skin, skinOf, skinUV } from '../render/leafSkin';
import * as THREE from 'three';
import { lerp } from '../core/random';
import type { FlowerMesh } from './flowerMesh';
import type { LeafHabit } from './flowerSpecies';

/**
 * The shapes of the plants the atlas added (docs/flower-atlas.md): shrubs, proteas, spathes, bird
 * of paradise, orchids, trumpets, brushes, umbels and spires, and the leaves that go with them.
 *
 * Everything is built from a few parts, so that each plant is put together the way the real one
 * is: **leaves** by habit (a strap-leaved clump, paddles on stalks, a rosette, a sword fan…), a
 * **bloom** drawn upright at a point and then turned to face where it should (a ring of petals, a
 * double, a trumpet, a bell, a brush of stamens, a dome of florets), and a **habit** that carries
 * the blooms (a leafy shrub, a bare scape, an arching spray, a spire). Far off, each part has a
 * plainer stand-in of the same outline and colour.
 */

const UP = new THREE.Vector3(0, 1, 0);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const GOLD = 2.39996;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** What the shape builders in `flowers.ts` lend this file (passed in, so the two files needn't import each other). */
export interface Helpers {
  petal: (m: FlowerMesh, hinge: THREE.Vector3, az: number, open: number, len: number, width: number, cupIn: number, closeTo: number, rng: () => number, style?: { notch?: boolean; pointed?: boolean; blotch?: number; round?: boolean; reflex?: number }) => void;
  strip: (m: FlowerMesh, a: THREE.Vector3, b: THREE.Vector3, w: number, color?: THREE.Color) => void;
  stem: (m: FlowerMesh, height: number, lean: THREE.Vector3, rng: () => number, withLeaves?: boolean) => THREE.Vector3;
  isFar: () => boolean;
  /** Run `fn` with petals in their light form (six triangles each): for blooms that come by the dozen. */
  light: (fn: () => void) => void;
  HEAD: number;
  LEAF: THREE.Color;
  STEM: THREE.Color;
  WHITE: THREE.Color;
}

// --- Small tools ---------------------------------------------------------------------------------

/** Two directions square to `a` (and to each other). */
function square(a: THREE.Vector3): [THREE.Vector3, THREE.Vector3] {
  const u = V().crossVectors(a, Math.abs(a.y) > 0.92 ? V(1, 0, 0) : UP).normalize();
  return [u, V().crossVectors(a, u).normalize()];
}

/** A twig or stalk seen from any side: two ribbons crossed. */
function twig(m: FlowerMesh, a: THREE.Vector3, b: THREE.Vector3, r: number, color: THREE.Color, taper = 0.7) {
  const d = V().subVectors(b, a);
  if (d.lengthSq() < 1e-10) return;
  const [u, v] = square(d.normalize());
  for (const s of [u, v]) {
    const a0 = a.clone().addScaledVector(s, -r);
    const a1 = a.clone().addScaledVector(s, r);
    const b0 = b.clone().addScaledVector(s, -r * taper);
    const b1 = b.clone().addScaledVector(s, r * taper);
    m.tri(a0, b0, b1, { color });
    m.tri(a0, b1, a1, { color });
  }
}

export type LeafShape = 'lance' | 'ovate' | 'strap' | 'paddle' | 'blade';
/** A leaf's outline: stations along its midrib, each [how far along, how wide there] (both 0…1). */
export type Outline = [number, number][];
export const OUTLINE: Record<LeafShape, Outline> = {
  // (A leaf widens quickly from its stalk, runs full, and draws out to a point.)
  lance: [[0, 0.16], [0.22, 0.82], [0.5, 1], [0.8, 0.6], [1, 0]],
  ovate: [[0, 0.2], [0.15, 0.78], [0.4, 1], [0.68, 0.86], [0.9, 0.4], [1, 0]],
  // (A stiff pointed blade: an aloe's leaf, a bird of paradise's beak.)
  blade: [[0, 0.12], [0.42, 1], [1, 0]],
  strap: [[0, 0.7], [0.3, 1], [0.72, 0.8], [1, 0]],
  paddle: [[0, 0.12], [0.22, 0.86], [0.6, 1], [0.88, 0.6], [1, 0]],
};
const VEIN = new THREE.Color('#c4dc96');
/** An outline cut down for far off: its stalk end, its widest point, a shoulder beyond that, and its tip (so it is still a leaf, not a kite). */
export function farOutline(o: Outline): Outline {
  if (o.length <= 4) return o;
  let w = 0;
  for (let i = 1; i < o.length - 1; i++) if (o[i][1] > o[w][1]) w = i;
  const out: Outline = [o[0], o[w]];
  if (w + 1 < o.length - 1) out.push(o[w + 1]);
  out.push(o[o.length - 1]);
  return out;
}

/**
 * A leaf blade, made the way a real one is: a midrib from stalk to tip with a half-blade either
 * side of it, the two halves folded up a little from the rib (so each catches the light
 * differently), the rib itself paler, the whole leaf arching over toward its tip and twisted a
 * touch. Shaded smoothly across each half, so no facets show. `flat` is the plain outline used
 * from far off.
 */
export function leafBlade(m: FlowerMesh, base: THREE.Vector3, dir: THREE.Vector3, sideIn: THREE.Vector3, len: number, half: number, stations: Outline, color: THREE.Color, o: { droop: number; keel?: number; twist?: number; dark?: number; flat?: boolean; rib?: boolean; skin?: Skin }) {
  const side = sideIn.clone().normalize();
  const up = V().crossVectors(side, dir);
  if (up.y < 0) up.negate();
  up.normalize();
  const keel = o.flat ? 0 : (o.keel ?? 0.2);
  const frame = (t: number): [THREE.Vector3, THREE.Vector3] => {
    const a = (o.twist ?? 0) * t;
    return [side.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a)), up.clone().multiplyScalar(Math.cos(a)).addScaledVector(side, -Math.sin(a))];
  };
  const pt = (t: number, w: number, lift = 0) => {
    const [sd, u] = frame(t);
    return base.clone().addScaledVector(dir, len * t).addScaledVector(UP, -o.droop * len * t * t).addScaledVector(sd, w * half).addScaledVector(u, Math.abs(w) * half * keel + lift);
  };
  const sh = (t: number) => lerp(o.dark ?? 0.74, 1.08, t);
  // (Edge to edge of the picture at every step, whatever the outline of this leaf.)
  const uv = (...at: [number, number][]) => (o.skin ? { uvs: at.map(([t, w]) => skinUV(o.skin!, t, w)) as [[number, number], [number, number], [number, number]] } : {});
  if (o.flat) {
    for (let i = 0; i + 1 < stations.length; i++) {
      const [t0, w0] = stations[i];
      const [t1, w1] = stations[i + 1];
      if (w0 > 0 && w1 > 0) {
        m.tri(pt(t0, -w0), pt(t1, -w1), pt(t1, w1), { color, shade: [sh(t0), sh(t1), sh(t1)], ...uv([t0, -1], [t1, -1], [t1, 1]) });
        m.tri(pt(t0, -w0), pt(t1, w1), pt(t0, w0), { color, shade: [sh(t0), sh(t1), sh(t0)], ...uv([t0, -1], [t1, 1], [t0, 1]) });
      } else if (w0 > 0) m.tri(pt(t0, -w0), pt(t1, 0), pt(t0, w0), { color, shade: [sh(t0), sh(t1), sh(t0)], ...uv([t0, -1], [t1, 0], [t0, 1]) });
      else m.tri(pt(t0, 0), pt(t1, -w1), pt(t1, w1), { color, shade: [sh(t0), sh(t1), sh(t1)], ...uv([t0, 0], [t1, -1], [t1, 1]) });
    }
    return;
  }
  const RIB = 1.1;
  const RIM = 0.95;
  for (const sg of [-1, 1]) {
    // (The half turned from the light is a shade darker: the crease down a leaf.)
    const tone = sg < 0 ? 1.03 : 0.92;
    for (let i = 0; i + 1 < stations.length; i++) {
      const [t0, w0] = stations[i];
      const [t1, w1] = stations[i + 1];
      const [s0, u0] = frame(t0);
      const [s1, u1] = frame(t1);
      const c0 = pt(t0, 0);
      const c1 = pt(t1, 0);
      const n0 = u0.clone().addScaledVector(s0, -sg * 0.3).normalize();
      const n1 = u1.clone().addScaledVector(s1, -sg * 0.3).normalize();
      const a0 = sh(t0) * tone;
      const a1 = sh(t1) * tone;
      if (w0 > 0 && w1 > 0) {
        const r0 = pt(t0, sg * w0);
        const r1 = pt(t1, sg * w1);
        m.tri(c0, r0, r1, { color, n: u0, ns: [u0, n0, n1], shade: [a0 * RIB, a0 * RIM, a1 * RIM], ...uv([t0, 0], [t0, sg], [t1, sg]) });
        m.tri(c0, r1, c1, { color, n: u0, ns: [u0, n1, u1], shade: [a0 * RIB, a1 * RIM, a1 * RIB], ...uv([t0, 0], [t1, sg], [t1, 0]) });
      } else if (w0 > 0) m.tri(c0, pt(t0, sg * w0), c1, { color, n: u0, ns: [u0, n0, u1], shade: [a0 * RIB, a0 * RIM, a1], ...uv([t0, 0], [t0, sg], [t1, 0]) });
      else m.tri(c0, pt(t1, sg * w1), c1, { color, n: u0, ns: [u0, n1, u1], shade: [a0, a1 * RIM, a1 * RIB], ...uv([t0, 0], [t1, sg], [t1, 0]) });
    }
  }
  // (A photographed leaf has a midrib already.)
  if (o.rib && !o.skin) {
    // The midrib: a pale sliver from stalk to tip, a hair above the fold.
    const lift = half * 0.03 + 0.0006;
    const t0 = stations[0][0];
    const w = 0.05;
    m.tri(pt(t0, -w, lift), pt(1, 0, lift), pt(t0, w, lift), { color: color.clone().lerp(VEIN, 0.4), n: up, shade: [0.95, 1.08, 0.95] });
  }
}

/**
 * One leaf of the given outline: from `base` along `dir`, `len` long and `half` wide at its widest
 * (each side), its tip drooping by `droop` of its length. In the plant's own green unless given a colour.
 */
function leaf(m: FlowerMesh, H: Helpers, base: THREE.Vector3, dir: THREE.Vector3, len: number, half: number, o: { shape?: LeafShape; droop?: number; color?: THREE.Color; side?: THREE.Vector3; dark?: number } = {}) {
  const side = o.side ?? V().crossVectors(dir, UP);
  if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
  const shape = o.shape ?? 'lance';
  let stations = OUTLINE[shape];
  const far = H.isFar();
  if (far) stations = farOutline(stations);
  // (Strap leaves and blades are keeled, not folded; only the broader leaves show a midrib.)
  const narrow = shape === 'strap' || shape === 'blade';
  leafBlade(m, base, dir, side, len, half, stations, o.color ?? H.LEAF, { droop: o.droop ?? 0.25, dark: o.dark, flat: far, keel: narrow ? 0.22 : 0.2, rib: !narrow && half > 0.012, skin: skinOf(shape, m.parallel) });
}

// --- Leaves by habit -----------------------------------------------------------------------------

/**
 * The leaves at the foot of a plant, the way that plant carries them. Sizes follow the plant's
 * height but stay within what such leaves really measure.
 */
export function basalLeaves(m: FlowerMesh, H: Helpers, habit: LeafHabit, height: number, rng: () => number, tint?: THREE.Color) {
  if (habit === 'none' || habit === 'leathery') return;
  const far = H.isFar();
  const base = V();
  const out = (az: number) => V(Math.cos(az), 0, Math.sin(az));
  const rising = (az: number, deg: number) => out(az).multiplyScalar(Math.cos((deg * Math.PI) / 180)).addScaledVector(UP, Math.sin((deg * Math.PI) / 180));
  switch (habit) {
    case 'strap': {
      // A fountain of long arching blades (agapanthus, clivia, nerine, amaryllis).
      const n = far ? 5 : 9;
      const L = clamp(height * 0.62, 0.2, 0.55);
      for (let i = 0; i < n; i++) leaf(m, H, base, rising(i * GOLD + rng() * 0.4, lerp(48, 78, rng())), L * lerp(0.75, 1.15, rng()), L * 0.045 + 0.007, { shape: 'strap', droop: lerp(0.55, 0.95, rng()), color: tint });
      break;
    }
    case 'sword': {
      // An upright fan of sword blades, all in one plane (iris, crocosmia, freesia).
      const n = far ? 3 : 6;
      const L = clamp(height * 0.78, 0.18, 0.78);
      const az0 = rng() * Math.PI;
      for (let i = 0; i < n; i++) {
        const k = n > 1 ? i / (n - 1) - 0.5 : 0;
        leaf(m, H, base.clone().addScaledVector(out(az0), k * 0.05), rising(az0 + (k < 0 ? Math.PI : 0), 90 - Math.abs(k) * 34 - rng() * 4), L * lerp(0.7, 1.05, rng()), L * 0.028 + 0.006, { shape: 'strap', droop: 0.1, side: out(az0 + Math.PI / 2), color: tint });
      }
      break;
    }
    case 'paddle': {
      // Big blades held up on stalks (bird of paradise, canna, the gingers).
      const n = far ? 2 : 4;
      const L = clamp(height * 0.48, 0.2, 0.5);
      for (let i = 0; i < n; i++) {
        const az = i * GOLD + rng() * 0.5;
        const top = out(az).multiplyScalar(lerp(0.06, 0.13, rng())).add(V(0, clamp(height * lerp(0.38, 0.55, rng()), 0.12, 0.6), 0));
        twig(m, base, top, 0.006, H.STEM);
        leaf(m, H, top, rising(az, lerp(38, 62, rng())), L * lerp(0.85, 1.1, rng()), L * 0.21, { shape: 'paddle', droop: lerp(0.3, 0.6, rng()), color: tint });
      }
      break;
    }
    case 'rosette': {
      // Broad leaves spread flat round the crown (gerbera, primula, African violet).
      const n = far ? 5 : 9;
      const L = clamp(height * 0.85, 0.07, 0.17);
      for (let i = 0; i < n; i++) leaf(m, H, base.clone().add(V(0, 0.004, 0)), rising(i * GOLD + rng() * 0.3, lerp(8, 26, rng())), L * lerp(0.8, 1.15, rng()), L * 0.24, { shape: 'ovate', droop: 0.2, color: tint });
      break;
    }
    case 'feathery': {
      // Finely cut leaves: a stalk with pairs of slivers (poppies, cosmos, love-in-a-mist).
      const n = far ? 3 : 6;
      const L = clamp(height * 0.55, 0.07, 0.28);
      const color = tint ?? H.LEAF;
      for (let i = 0; i < n; i++) {
        const az = i * GOLD + rng() * 0.4;
        const dir = rising(az, lerp(30, 60, rng()));
        const side = out(az + Math.PI / 2);
        const len = L * lerp(0.75, 1.1, rng());
        const pt = (t: number) => base.clone().addScaledVector(dir, len * t).addScaledVector(UP, -0.3 * len * t * t);
        const pairs = far ? 2 : 4;
        for (let p = 0; p < pairs; p++) {
          const t = (p + 1) / (pairs + 1);
          const a = pt(t);
          const b = pt(t + 0.1);
          const reach = len * 0.3 * (1 - t * 0.5);
          for (const sg of [-1, 1]) m.tri(a, a.clone().addScaledVector(side, sg * reach).addScaledVector(dir, len * 0.13), b, { color, shade: [0.8, 1.05, 0.9] });
        }
        m.tri(pt(0), pt(0.5).addScaledVector(side, len * 0.02), pt(1), { color, shade: [0.75, 0.9, 1.05] });
      }
      break;
    }
    case 'heart': {
      // Heart- or arrow-shaped blades on stalks (calla, anthurium, violets).
      const n = far ? 2 : 4;
      const L = clamp(height * 0.34, 0.05, 0.2);
      const color = tint ?? H.LEAF;
      for (let i = 0; i < n; i++) {
        const az = i * GOLD + rng() * 0.6;
        const d = out(az);
        const side = out(az + Math.PI / 2);
        const top = d.clone().multiplyScalar(lerp(0.03, 0.08, rng())).add(V(0, clamp(height * lerp(0.3, 0.5, rng()), 0.03, 0.35), 0));
        twig(m, base, top, 0.004, H.STEM);
        const fwd = d.clone().multiplyScalar(0.92).addScaledVector(UP, 0.38).normalize();
        const tip = top.clone().addScaledVector(fwd, L).addScaledVector(UP, -L * 0.18);
        const w = L * 0.44;
        for (const sg of [-1, 1]) {
          const shoulder = top.clone().addScaledVector(side, sg * w).addScaledVector(fwd, L * 0.22);
          const lobe = top.clone().addScaledVector(side, sg * w * 0.62).addScaledVector(fwd, -L * 0.2);
          m.tri(top, shoulder, tip, { color, shade: [0.8, 1, 1.06] });
          m.tri(top, lobe, shoulder, { color, shade: [0.8, 0.92, 1] });
        }
      }
      break;
    }
    case 'whorl': {
      // Three broad leaves in a ring round the stem, just under the flower (trillium).
      const L = clamp(height * 0.5, 0.06, 0.15);
      const a0 = rng() * 6;
      for (let i = 0; i < 3; i++) leaf(m, H, V(0, height * 0.74, 0), rising(a0 + i * 2.094 + (rng() - 0.5) * 0.2, lerp(8, 20, rng())), L * lerp(0.9, 1.1, rng()), L * 0.36, { shape: 'ovate', droop: 0.25, color: tint });
      break;
    }
    case 'succulent': {
      // A rosette of thick, pointed, grey-green leaves (aloe).
      const n = far ? 6 : 11;
      const L = clamp(height * 0.36, 0.12, 0.3);
      const color = (tint ?? H.LEAF).clone().lerp(new THREE.Color('#7f9f86'), 0.45);
      for (let i = 0; i < n; i++) leaf(m, H, base, rising(i * GOLD, i < n / 2 ? lerp(18, 32, rng()) : lerp(45, 65, rng())), L * lerp(0.8, 1.1, rng()), L * 0.14, { shape: 'blade', droop: -0.12, color, dark: 0.8 });
      break;
    }
  }
}

/** Does this species use one of the shapes in this file? */
