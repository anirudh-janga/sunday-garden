import * as THREE from 'three';
import { lerp } from '../../core/random';
import { FlowerMesh } from '../flowerMesh';
import { Frame, GOLD, UP, V, ballDir, colour, kite, oval, speck, stalk, thread, tri, turned, type Kit, type Paint } from '../parts';
import { dir, type Plant } from './habits';
import { FOLIAGE } from './foliage';
import { pad, star } from './water';

/**
 * The small wild things: meadow flowers, clover, mushrooms, and the pieces climbers are grown from.
 * Hundreds of each are drawn at once, so each is only a few dozen triangles. Petals are left white,
 * to take the colour of each one planted.
 */

type Rng = () => number;
const STEM = new THREE.Color('#5e8e3e');
const LEAF = new THREE.Color('#5f9440');
const at0 = V();

/** Draw something small with the flowers' own pieces, as a plain coloured shape. */
export function sketch(rng: Rng, draw: (k: Plant) => void, o: { q?: number; leaf?: THREE.Color; h?: number } = {}): THREE.BufferGeometry {
  const m = new FlowerMesh();
  draw({ m, rng, far: false, q: o.q ?? 0.5, h: o.h ?? 1, stem: STEM, leaf: o.leaf ?? LEAF, up: (t: number) => V(0, t, 0) } as Plant);
  // Turn every triangle to face the way it is lit, so that both its sides are lit rightly.
  const { pos, nrm, col } = m;
  const [a, b, c, n] = [V(), V(), V(), V()];
  for (let i = 0; i < pos.length; i += 9) {
    a.fromArray(pos, i);
    b.fromArray(pos, i + 3).sub(a);
    c.fromArray(pos, i + 6).sub(a);
    n.set(nrm[i] + nrm[i + 3] + nrm[i + 6], nrm[i + 1] + nrm[i + 4] + nrm[i + 7], nrm[i + 2] + nrm[i + 5] + nrm[i + 8]);
    if (b.cross(c).dot(n) >= 0) continue;
    for (const list of [pos, nrm, col]) for (let j = 0; j < 3; j++) [list[i + 3 + j], list[i + 6 + j]] = [list[i + 6 + j], list[i + 3 + j]];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

/** A ring of simple petals, two triangles each. */
const rays = (k: Kit, F: Frame, n: number, len: number, wid: number, lift: number, o: { r?: number; c?: string; at?: number; fold?: number; from?: number } = {}) => {
  for (let i = 0; i < n; i++) {
    const az = (o.from ?? 0) + (i / n) * Math.PI * 2 + (k.rng() - 0.5) * 0.18;
    const d = F.out(az).addScaledVector(F.y, lift + (k.rng() - 0.5) * 0.16).normalize();
    kite(k, F.at(o.r ?? len * 0.12, az), d, len * lerp(0.9, 1.08, k.rng()), wid, { up: F.y, at: o.at ?? 0.66, c: o.c, fold: o.fold ?? 0.15, shade: [0.82, 1.02] });
  }
};
/** A little dome for the middle of a flower. */
const eye = (k: Kit, F: Frame, r: number, high: number, c: string, n = 5) => {
  const top = { p: F.at(0, 0, high), n: F.y, c: [1.08, 0, colour(c)] as Paint };
  const rim = (i: number) => ({ p: F.at(r, (i / n) * Math.PI * 2, high * 0.2), n: F.out((i / n) * Math.PI * 2).add(F.y).normalize(), c: [0.8, 0, colour(c)] as Paint });
  for (let i = 0; i < n; i++) tri(k, top, rim(i), rim(i + 1), {});
};
/** A bowl of broad overlapping petals, each cupped. */
const bowl = (k: Kit, F: Frame, n: number, r: number, high: number, blotch?: string) => {
  for (let i = 0; i < n; i++) {
    const az = (i / n) * Math.PI * 2 + (k.rng() - 0.5) * 0.2;
    const w = (Math.PI / n) * 1.25;
    const y = high * lerp(0.85, 1.12, k.rng());
    const inward = (a: number) => F.out(a).multiplyScalar(-0.45).add(F.y).normalize();
    const P = (rr: number, a: number, h: number, s: number) => ({ p: F.at(rr, a, h), n: inward(a), c: [s, 0, s < 0.8 && blotch ? colour(blotch) : undefined] as Paint });
    const base = P(r * 0.1, az, 0, 0.72);
    const [l, m, t] = [P(r * 0.8, az - w, y * 0.72, 0.94), P(r * 1.02, az - w * 0.35, y, 1.04), P(r * 1.02, az + w * 0.35, y, 1.04)];
    const e = P(r * 0.8, az + w, y * 0.72, 0.98);
    tri(k, base, l, m, {});
    tri(k, base, m, t, {});
    tri(k, base, t, e, {});
  }
};

export type MeadowKind = 'disc' | 'cup' | 'bell' | 'spray';
/** A clump of wild flowers about 25 cm tall: daisies, buttercups and poppies, bluebells, or cow parsley. */
export const meadowFlowers = (rng: Rng, kind: MeadowKind) =>
  sketch(rng, (k) => {
    const n = kind === 'cup' ? 4 : kind === 'disc' ? 4 : 3;
    for (let i = 0; i < n; i++) {
      const h = lerp(0.15, 0.28, k.rng());
      const root = dir(i * GOLD + k.rng()).multiplyScalar(0.018 + 0.035 * k.rng());
      const lean = dir(i * GOLD + k.rng()).multiplyScalar(0.02 + 0.03 * k.rng());
      const top = root.clone().add(lean).setY(h);
      const mid = root.clone().lerp(top, 0.55).addScaledVector(lean, -0.25);
      stalk(k, root, mid, 0.0042);
      if (kind !== 'bell') stalk(k, mid, top, 0.0034);
      const F = new Frame(top, lean.clone().multiplyScalar(12).add(V((k.rng() - 0.5) * 0.4, 1, (k.rng() - 0.5) * 0.4)));
      if (kind === 'disc') {
        rays(k, F, 9, 0.034 * lerp(0.85, 1.1, k.rng()), 0.0185, 0.08);
        eye(k, F, 0.0105, 0.0072, '#f2bc28');
      } else if (kind === 'cup') {
        bowl(k, F, 5, 0.031 * lerp(0.85, 1.12, k.rng()), 0.0235, undefined);
        eye(k, F, 0.0075, 0.0095, '#a8923a', 4);
      } else if (kind === 'bell') {
        // A bluebell: the stem bows over at the tip, its bells all hanging to one side.
        const d = lean.clone().normalize();
        const s = V(-d.z, 0, d.x);
        const bow = (t: number) => mid.clone().lerp(top, t).addScaledVector(d, 0.05 * t * t).add(V(0, -0.045 * t * t * t, 0));
        for (let j = 0; j < 3; j++) stalk(k, bow(j / 3), bow((j + 1) / 3), 0.0036 - j * 0.0006);
        for (let b = 0; b < 5; b++) {
          const t = b / 5;
          const p = bow(0.3 + t * 0.85).addScaledVector(d, 0.006).addScaledVector(s, (b % 2 ? 1 : -1) * 0.007).add(V(0, -0.003, 0));
          const B = new Frame(p, V(d.x * 0.35, -1, d.z * 0.35));
          const L = 0.027 * (1 - t * 0.3);
          for (let j = 0; j < 4; j++) {
            const [a0, a1] = [(j / 4) * Math.PI * 2, ((j + 1) / 4) * Math.PI * 2];
            const P = (r: number, a: number, y: number, sh: number) => ({ p: B.at(r, a, y), n: B.out(a).addScaledVector(UP, 0.35).normalize(), c: [sh, 0] as Paint });
            tri(k, P(0.0045, a0, 0, 0.78), P(0.0078, a0, L * 0.7, 0.98), P(0.0078, a1, L * 0.7, 0.98), {});
            // Each tip curls back.
            tri(k, P(0.0078, a0, L * 0.7, 0.98), P(0.0145, (a0 + a1) / 2, L, 1.12), P(0.0078, a1, L * 0.7, 0.98), {});
          }
        }
      } else {
        // Cow parsley: rays spread like the ribs of an umbrella, each with a flat cluster at its end.
        for (let j = 0; j < 7; j++) {
          const f = j ? 1 : 0;
          const p = F.at(0.036 * f * lerp(0.8, 1.1, k.rng()), j * 0.9, 0.027 - 0.007 * f);
          thread(k, F.o, p, 0.002, STEM);
          rays(k, new Frame(p, F.y.clone().addScaledVector(F.out(j * 0.9), 0.4 * f), j), 3, 0.0125, 0.0155, 0.1, { r: 0, fold: 0 });
        }
      }
    }
    const leaves = kind === 'bell' ? 4 : 3;
    for (let i = 0; i < leaves; i++) {
      const az = i * GOLD + 1 + k.rng();
      const L = lerp(0.06, 0.1, k.rng()) * (kind === 'bell' ? 1.5 : 1);
      kite(k, dir(az).multiplyScalar(0.01), dir(az, kind === 'bell' ? 0.95 : 0.6), L, kind === 'bell' ? 0.012 : 0.02, { up: UP, c: LEAF, at: 0.45, fold: 0.4, bend: 0.2, shade: [0.7, 1.05] });
    }
  });

/** The tiniest wild flower: five petals and an eye, sitting just above the lawn (its radius is 1 before scaling). */
export const lawnFlower = () =>
  sketch(() => 0.5, (k) => {
    const F = new Frame(V(0, 1.35, 0), V(0.12, 1, 0.1));
    rays(k, F, 5, 1.05, 0.95, 0.3, { r: 0.05, at: 0.62, fold: 0.2 });
    eye(k, F.move(0.1), 0.3, 0.2, '#f2cc3a', 4);
  });

const trefoil = (k: Kit, c: THREE.Vector3, r: number, yaw: number) => {
  const pale = colour('#a9c98a');
  const green = colour(['#4f8a38', '#5a963e', '#477f34'][Math.floor(k.rng() * 3)]);
  for (let i = 0; i < 3; i++) {
    const az = yaw + (i / 3) * Math.PI * 2;
    const d = dir(az, 0.28 + 0.2 * k.rng());
    const s = V(-Math.sin(az), 0, Math.cos(az));
    const P = (u: number, w: number, sh: number) => ({ p: c.clone().addScaledVector(d, u * r).addScaledVector(s, w * r).add(V(0, Math.abs(w) * r * 0.22, 0)), n: V(0, 1, 0).addScaledVector(s, -w * 0.5).normalize(), c: [sh, 0] as Paint });
    // Round leaflets, just notched at the tip, with a pale chevron across the middle.
    const rim = [P(0.04, 0, 0.72), P(0.5, 0.48, 0.95), P(0.9, 0.36, 1.05), P(0.93, 0, 0.98), P(0.9, -0.36, 1.05), P(0.5, -0.48, 0.95)];
    const h = { petal: false, color: green };
    const [ml, mr, m] = [P(0.4, 0.4, 1), P(0.4, -0.4, 1), P(0.7, 0, 1)];
    tri(k, rim[0], ml, m, h);
    tri(k, rim[0], m, mr, h);
    tri(k, ml, rim[2], m, h);
    tri(k, m, rim[4], mr, h);
    tri(k, rim[2], rim[3], m, h);
    tri(k, rim[3], rim[4], m, h);
    const up = (q: ReturnType<typeof P>) => ({ ...q, p: q.p.clone().add(V(0, r * 0.03, 0)) });
    const mark = { petal: false, color: pale };
    tri(k, up(P(0.5, 0, 1)), up(P(0.42, 0.3, 1)), up(P(0.68, 0, 1)), mark);
    tri(k, up(P(0.5, 0, 1)), up(P(0.68, 0, 1)), up(P(0.42, -0.3, 1)), mark);
  }
};
/** Clover at the edge of a path: three-leaved, with here and there a white ball of a flower. */
export const clover = (rng: Rng) =>
  sketch(rng, (k) => {
    for (let i = 0; i < 4; i++) {
      const p = dir(i * GOLD + k.rng() * 0.6).multiplyScalar(0.02 + 0.085 * Math.sqrt(i / 5)).setY(lerp(0.03, 0.075, k.rng()));
      stalk(k, V(p.x * 0.6, 0, p.z * 0.6), p, 0.0035, colour('#7aa654'));
      trefoil(k, p, lerp(0.033, 0.045, k.rng()), k.rng() * 6);
    }
    const top = V(0.035, 0.115, 0.03);
    stalk(k, V(0.02, 0, 0.01), top, 0.0042, colour('#7aa654'));
    const n = 20;
    for (let i = 0; i < n; i++) {
      const v = ballDir(i, n, 2.3);
      kite(k, top.clone().add(V(0, 0.008, 0)).addScaledVector(v, 0.004), v.clone().add(V(0, 0.25, 0)).normalize(), 0.0205, 0.0125, { up: UP, own: i > n * 0.75 ? '#d8b8a0' : i % 3 ? '#fbf7ee' : '#e6ecd2', at: 0.6, shade: [0.7, 1.04] });
    }
  });

/** Lawn daisies at the edge of a path: a flat rosette of spoon leaves, and small many-rayed heads. */
export const lawnDaisies = (rng: Rng) =>
  sketch(rng, (k) => {
    for (let i = 0; i < 3; i++) {
      const root = dir(i * 2.1 + k.rng()).multiplyScalar(0.03 + 0.05 * k.rng());
      const top = root.clone().add(V((k.rng() - 0.5) * 0.03, lerp(0.065, 0.12, k.rng()), (k.rng() - 0.5) * 0.03));
      stalk(k, root, top, 0.0036, colour('#7aa654'));
      const F = new Frame(top, V((k.rng() - 0.5) * 0.7, 1, (k.rng() - 0.5) * 0.7 + 0.15));
      rays(k, F, 13, 0.0275, 0.0088, 0.12, { at: 0.72, fold: 0 });
      eye(k, F, 0.0105, 0.0075, '#f4c52c');
      for (let j = 0; j < 3; j++) oval(k, root.clone().addScaledVector(dir(j * 2.1 + i), 0.006), dir(j * 2.1 + i, 0.3), 0.044, 0.0105, { c: '#5a9440', wide: [0.62, 0.3] });
    }
  });

export const woodFern = (rng: Rng, tone: THREE.Color) => sketch(rng, (k) => void FOLIAGE.fern(k), { q: 0.36, leaf: tone, h: 0.4 });

/** A huddle of mushrooms: gills beneath, a skirt round the stem, a swollen foot; the red ones flecked with white. */
export const mushrooms = (rng: Rng, cap: THREE.Color) =>
  sketch(rng, (k) => {
    const agaric = cap.r > cap.g * 3;
    const n = 3 + Math.floor(k.rng() * 2);
    const [pale, gill, dark] = ['#efe6d2', '#e2d3b8', '#b8a684'];
    for (let i = 0; i < n; i++) {
      const young = i === n - 1;
      const h = young ? 0.04 : lerp(0.055, 0.095, k.rng());
      const r = young ? 0.022 : lerp(0.034, 0.05, k.rng());
      const o = i ? dir(i * 2.2 + k.rng() * 0.6).multiplyScalar(0.062 + 0.02 * k.rng()) : V();
      const F = new Frame(o, V((k.rng() - 0.5) * 0.4, 1, (k.rng() - 0.5) * 0.4), k.rng() * 6);
      const s = r * 0.26;
      turned(k, F, { profile: [[s * 1.75, -0.004], [s * 1.8, h * 0.12], [s * 1.05, h * 0.34], [s * 0.85, h * 1.02]], sides: 7, outside: true, solid: pale, shade: [0.72, 1] });
      // The skirt.
      turned(k, F, { profile: [[s * 0.9, h * 0.76], [s * 1.9, h * 0.62]], sides: 7, outside: true, solid: '#f7f0df', shade: [0.95, 0.85] });
      const sides = 11;
      const top = colour(young ? `#${cap.clone().multiplyScalar(0.92).getHexString()}` : `#${cap.getHexString()}`);
      // A young cap is still a ball; an old one has opened nearly flat.
      const high = r * (young ? 1.05 : lerp(0.5, 0.72, k.rng()));
      const prof: [number, number][] = [[0, h + high], [r * 0.5, h + high * 0.86], [r * 0.87, h + high * 0.46], [r, h], [r * 0.95, h - r * 0.07]];
      const wob = k.rng() * 6;
      const P = (j: number, a: number) => {
        const az = (a / sides) * Math.PI * 2;
        const rr = prof[j][0] * (1 + 0.035 * Math.sin(az * 2 + wob));
        const slope = [0, 0.35, 0.95, 1.6, 1.2][j];
        return { p: F.at(rr, az, prof[j][1]), n: F.out(az).multiplyScalar(slope).add(F.y).normalize(), c: [[1.08, 1.04, 0.98, 0.86, 0.7][j], 0] as Paint };
      };
      const c = { petal: false, color: top };
      for (let j = 0; j < 4; j++)
        for (let a = 0; a < sides; a++) {
          if (j) tri(k, P(j, a), P(j + 1, a), P(j, a + 1), c);
          tri(k, P(j, a + 1), P(j + 1, a), P(j + 1, a + 1), c);
        }
      // Gills, light and dark by turns.
      const G = (rr: number, a: number, y: number, sh: number) => ({ p: F.at(rr, (a / (sides * 2)) * Math.PI * 2, y), n: F.y.clone().negate(), c: [sh, 0] as Paint });
      for (let a = 0; a < sides * 2; a++) tri(k, G(0, a, h + r * 0.1, 0.8), G(r * 0.96, a, h - r * 0.06, 1), G(r * 0.96, a + 1, h - r * 0.06, 1), { petal: false, color: colour(a % 2 ? gill : dark) });
      if (!agaric) continue;
      for (let j = 0; j < (young ? 8 : 15); j++) {
        const f = Math.sqrt((j + 0.4) / 15) * 0.95;
        const az = j * GOLD;
        const y = f < 0.5 ? lerp(1, 0.86, f / 0.5) : f < 0.87 ? lerp(0.86, 0.46, (f - 0.5) / 0.37) : lerp(0.46, 0, (f - 0.87) / 0.13);
        for (const turn of [0, 1]) speck(k, F.at(r * f * 1.015 + turn * r * 0.045, az + turn * 0.05, h + high * y + 0.0012), F.out(az).multiplyScalar(f * 1.3).add(F.y).normalize(), r * lerp(0.055, 0.105, k.rng()), '#fbf3e2');
      }
    }
  }, { q: 1 });

// --- The pond's own plants ----------------------------------------------------------------------

/** A lily pad of unit radius: veined, slit to the middle, its rim curling up a touch. */
export const lilyPad = (rng: Rng, autumn: boolean) => sketch(rng, (k) => pad(k, V(0, 0.075, 0), 1, { slit: true, dip: 0.06, wavy: 0.02, n: 18, c: autumn ? '#7d7038' : '#5f9440' }), { q: 1 });
/** A water lily of unit radius. */
export const pondLily = (rng: Rng) => sketch(rng, (k) => star({ rows: [[9, 0.068, 0.027, 1.32], [8, 0.06, 0.025, 0.95], [6, 0.048, 0.021, 0.5]], st: [16, 0.021, '#f4c42c', '#e8a81c'] })(k, new Frame(V(), UP), 14.6, 0), { q: 0.5 });

// --- What climbers are grown from (built along +y, from where each is attached) -----------------

export const climberLeaf = () =>
  sketch(() => 0.5, (k) => {
    const c = { petal: false, color: colour('#ffffff') };
    const P = (x: number, y: number, z: number, s: number) => ({ p: V(x, y, z), n: V(-x * 14, 0, 1).normalize(), c: [s, 0] as Paint });
    // Folded a little along its midrib, and curling back at the tip.
    const rib = [P(0, 0, 0, 0.72), P(0, 0.024, -0.002, 0.86), P(0, 0.046, -0.003, 0.92), P(0, 0.066, -0.011, 0.95)];
    for (const s of [-1, 1]) {
      const a = P(s * 0.0155, 0.021, 0.0045, 1);
      const b = P(s * 0.0125, 0.043, 0.0025, 1.06);
      tri(k, rib[0], a, rib[1], c);
      tri(k, rib[1], a, b, c);
      tri(k, rib[1], b, rib[2], c);
      tri(k, rib[2], b, rib[3], c);
    }
  });
/** An ivy leaf: five points, the veins running out to them paler than the leaf between. */
export const ivyLeaf = () =>
  sketch(() => 0.5, (k) => {
    const c = { petal: false, color: colour('#ffffff') };
    const o = { p: V(0, 0.013, 0.003), n: V(0, 0, 1), c: [1.25, 0] as Paint };
    const rim: [number, number, number][] = [[0, 0.004, 0.75], [0.017, -0.001, 1.1], [0.0155, 0.013, 0.8], [0.031, 0.024, 1.1], [0.0125, 0.029, 0.8], [0, 0.062, 1.15], [-0.0125, 0.029, 0.8], [-0.031, 0.024, 1.1], [-0.0155, 0.013, 0.8], [-0.017, -0.001, 1.1]];
    const P = ([x, y, s]: [number, number, number]) => ({ p: V(x, y, s > 1 ? -0.004 : 0.001), n: V(x * 10, 0, 1).normalize(), c: [s, 0] as Paint });
    rim.forEach((r, i) => tri(k, o, P(r), P(rim[(i + 1) % rim.length]), c));
  });
/** A climbing rose: rows of broad petals, each row standing closer than the last round a furled heart. */
export const climbingRose = (rng: Rng) =>
  sketch(rng, (k) => {
    const F = new Frame(at0, UP);
    // [petals, how far out, how high, how deep in tone]
    const rows: [number, number, number, number][] = [[5, 0.036, 0.009, 1.05], [5, 0.028, 0.019, 0.92], [4, 0.02, 0.0255, 0.98], [3, 0.0125, 0.029, 0.84]];
    rows.forEach(([n, r, high, sh], j) => {
      for (let i = 0; i < n; i++) {
        const az = j * 0.65 + (i / n) * Math.PI * 2 + (k.rng() - 0.5) * 0.2;
        const w = (Math.PI / n) * 1.3;
        const y = high * lerp(0.9, 1.08, k.rng());
        // Lit as the outside of the bloom, so that each row stands out from the one behind it.
        const P = (rr: number, a: number, h: number, sd: number) => ({ p: F.at(rr, a, h), n: F.out(a).multiplyScalar(0.75).add(F.y).normalize(), c: [sd * sh, 0] as Paint });
        const foot = P(r * 0.25, az, 0, 0.5);
        const [a, b, c, d] = [P(r * 0.88, az - w, y * 0.75, 0.8), P(r, az - w * 0.4, y, 1.02), P(r, az + w * 0.4, y, 1.06), P(r * 0.88, az + w, y * 0.75, 0.84)];
        tri(k, foot, a, b, {});
        tri(k, foot, b, c, {});
        tri(k, foot, c, d, {});
      }
    });
    eye(k, F.move(0.018), 0.0075, 0.0125, '#d8c4c4', 5);
  });
/** A clematis: six broad pointed petals, each with a paler bar, round a brush of cream stamens. */
export const clematis = () => {
  let i = 0;
  return sketch(() => [0.3, 0.7, 0.5, 0.9, 0.1][i++ % 5], (k) => {
    const F = new Frame(at0, UP);
    for (let j = 0; j < 6; j++) {
      const az = (j / 6) * Math.PI * 2;
      const lift = 0.1 + (j % 2) * 0.16;
      const d = F.out(az).addScaledVector(UP, lift).normalize();
      kite(k, V(0, (j % 2) * 0.001, 0), d, 0.037, 0.0225, { up: UP, at: 0.5, fold: 0.18, shade: [0.72, 1] });
      kite(k, V(0, 0.0012 + (j % 2) * 0.001, 0), d, 0.031, 0.0048, { up: UP, at: 0.45, fold: 0, shade: [1.1, 1.16] });
    }
    for (let j = 0; j < 9; j++) kite(k, V(0, 0.002, 0), F.out(j * GOLD).multiplyScalar(j % 3 ? 0.9 : 0.25).add(UP).normalize(), 0.0125, 0.003, { up: F.out(j * GOLD), own: j % 2 ? '#f6eecb' : '#e2d29a', at: 0.8, fold: 0 });
  });
};
/** A head of honeysuckle: long curved trumpets in a ring, each split into a broad lip and a narrow one, stamens hanging out. */
export const honeysuckle = () => {
  let i = 0;
  return sketch(() => [0.3, 0.8, 0.5, 0.95, 0.15, 0.6, 0.4][i++ % 7], (k) => {
    const n = 8;
    for (let j = 0; j < n; j++) {
      const az = (j / n) * Math.PI * 2 + k.rng() * 0.3;
      const out = dir(az);
      const lift = j % 2 ? 0.95 : 0.35;
      const d = out.clone().addScaledVector(UP, lift).normalize();
      const L = 0.027 + 0.007 * k.rng();
      const F = new Frame(out.clone().multiplyScalar(0.002), d);
      const closed = j % 4 === 3;
      turned(k, F, { profile: [[0.002, 0], [closed ? 0.0052 : 0.0048, L]], sides: 3, outside: true, solid: closed ? '#ff9a94' : '#ffc4b4', shade: [0.85, 1.05] });
      const tip = F.at(0, 0, L * 0.96);
      if (closed) {
        kite(k, tip, d, 0.009, 0.0072, { up: UP, own: '#ffa49a', at: 0.3 });
        continue;
      }
      // The upper lip turns up and back, the lower one curls down.
      kite(k, tip, d.clone().addScaledVector(UP, 0.9).normalize(), 0.019, 0.017, { up: d.clone().negate(), at: 0.6, fold: 0.2 });
      kite(k, tip, d.clone().addScaledVector(UP, -1.1).normalize(), 0.0155, 0.0054, { up: d, at: 0.6, fold: 0 });
      for (const s of [-0.3, 0.3]) kite(k, tip, d.clone().addScaledVector(V(-out.z, 0, out.x), s).addScaledVector(UP, 0.15).normalize(), 0.0165, 0.0018, { up: UP, own: '#fff2b0', at: 0.9, fold: 0 });
    }
  });
};
/** Wisteria: a long hanging tassel of pea flowers, open at the top and still in bud at its tip. */
export const wisteria = () => {
  let i = 0;
  return sketch(() => [0.3, 0.7, 0.5, 0.9, 0.1, 0.6, 0.2][i++ % 7], (k) => {
    thread(k, V(), V(0, -0.215, 0), 0.0022, '#a8b080');
    const n = 38;
    for (let j = 0; j < n; j++) {
      const t = j / (n - 1);
      const az = j * GOLD;
      const out = dir(az);
      const r = 0.026 * (1 - t * 0.72) * (t < 0.08 ? 0.75 : 1);
      const p = out.clone().multiplyScalar(r).setY(-0.004 - t * 0.215 + (k.rng() - 0.5) * 0.006);
      if (t > 0.76) {
        kite(k, out.clone().multiplyScalar(r * 0.3).setY(p.y + 0.004), out.clone().add(V(0, -0.9, 0)).normalize(), 0.012, 0.0062, { up: out, own: '#c0a8d8', at: 0.55, shade: [0.8, 1] });
        continue;
      }
      const z = 1 - t * 0.35;
      // The banner stands up behind, paler and with a yellow mark; the keel juts out below it, darker.
      kite(k, p, UP.clone().addScaledVector(out, 0.35).normalize(), 0.0175 * z, 0.0195 * z, { up: out, at: 0.55, fold: -0.2, shade: [1.12, 1.02] });
      kite(k, p.clone().addScaledVector(out, 0.001), out.clone().add(V(0, -0.42, 0)).normalize(), 0.0145 * z, 0.0105 * z, { up: UP, own: '#b096c8', at: 0.5, fold: -0.5, shade: [0.95, 0.85] });
      if (j % 2) speck(k, p.clone().addScaledVector(out, 0.0022).add(V(0, 0.0045 * z, 0)), out, 0.0021 * z, '#fff0a0');
    }
  });
};
