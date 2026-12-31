import * as THREE from 'three';
import CUTS from '../../../assets/petals/petals.json';
import { lerp } from '../../core/random';
import { V, clamp, tri, type Frame, type Hinge, type Kit, type Point } from '../parts';

/**
 * Petals cut from photographs. Each has the outline of the real petal, measured from its picture
 * (`assets/petals/petals.json`), and wears that picture; here it is bent into shape and set in the
 * flower. The picture says how light or dark each spot is, so a plant can still be any of its
 * colours; markings (a yellow stripe, a white blotch) keep their own.
 */
type Cut = { from: string; tile: number[]; rows?: number[][] };
const cuts = CUTS as Record<string, Cut>;

export type RaySection = readonly [along: number, left: number, middle: number, right: number, tileRow: number];

export interface PhotoPetal {
  len: number;
  /** Wider or narrower than in the picture. */
  wide?: number;
  /** Relative brightness of the photographed petal. */
  shade?: number;
  /** The angle from the flower's axis at its base, and at its tip. */
  a0: number;
  a1?: number;
  /** How far its sides are raised. */
  cup?: number;
  /** Ruffled: how far its edges wander. */
  wavy?: number;
  /** A little twist toward the tip. */
  twist?: number;
  /** How far out from the axis and how far forward it starts. */
  r?: number;
  y?: number;
  edge?: [number, number];
  /** Which of the nine measured rows to draw (base 0 … tip 8). */
  rows?: number[];
  /** A reduced contour in petal lengths, with each section matched to an existing texture row. */
  contour?: readonly RaySection[];
  /** The other way round. */
  flip?: boolean;
}

export function photoPetal(k: Kit, F: Frame, name: string, az: number, o: PhotoPetal) {
  const cut = cuts[name];
  const [tx, ty, tw, th] = cut.tile;
  const all = cut.rows!;
  const pick = k.far ? [0, 5, 8] : (o.rows ?? (k.q < 0.7 ? [0, 2, 4, 6, 8] : [0, 1, 2, 3, 4, 5, 6, 7, 8]));
  const { len, a0 } = o;
  const da = (o.a1 ?? a0) - a0;
  const wide = o.wide ?? 1;
  const half = Math.max(...(o.contour?.map((r) => Math.abs(r[1] - r[3])) ?? all.map((r) => Math.abs(r[1] - r[5])))) * 0.5 * wide;
  const cupped = o.cup ?? 0.12;
  const out = F.out(az);
  const side = F.out(az + Math.PI / 2);
  const hinge = F.at(o.r ?? 0, az, o.y ?? 0);
  const ph = k.rng() * 6;
  const [e0, e1] = o.edge ?? [0, 0.3];
  // `t` along the petal, `c` across it (both in petal lengths); `u`, `v` on its tile.
  const at = (t: number, c: number, u: number, v: number): Point => {
    if (o.flip) c = -c;
    c *= wide;
    const a = a0 + da * t;
    const [r, y] = Math.abs(da) < 0.02 ? [Math.sin(a0) * t, Math.cos(a0) * t] : [(Math.cos(a0) - Math.cos(a)) / da, (Math.sin(a) - Math.sin(a0)) / da];
    const nrm = out.clone().multiplyScalar(-Math.cos(a)).addScaledVector(F.y, Math.sin(a));
    const s = o.twist ? side.clone().applyAxisAngle(out.clone().multiplyScalar(Math.sin(a)).addScaledVector(F.y, Math.cos(a)), o.twist * t) : side;
    const w = clamp(c / half, -1.2, 1.2);
    const lift = (cupped * w * w * half * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5) + (o.wavy ?? 0) * half * Math.abs(w) * t * Math.sin(t * 9 + w * 4 + ph)) * len;
    return {
      p: hinge.clone().addScaledVector(out, r * len).addScaledVector(F.y, y * len).addScaledVector(s, c * len).addScaledVector(nrm, lift),
      n: nrm.clone().addScaledVector(side, -w * (0.2 + cupped)).normalize(),
      c: [(o.shade ?? 1) * lerp(0.8, 1, Math.pow(clamp(t), 0.6)), lerp(e0, e1, clamp(t) ** 1.5)],
      uv: [tx + tw * lerp(0.02, 0.98, u), ty + th * v],
    };
  };
  const h: Hinge = { hinge, axis: V().crossVectors(out, F.y).normalize(), close: Math.max(0, a0 * 0.6 + (a0 + da) * 0.4 - 0.1) };
  const line = o.contour ? o.contour.map(([t, l, m, r, v]) => [
    at(t, l, 0, v), at(t, m, 0.5, v), at(t, r, 1, v),
  ] as const) : pick.map((i) => {
    const [la, lc, ma, mc, ra, rc] = all[i];
    const v = i / 8;
    return [at(la, lc, 0, v), at(ma, mc, 0.5, v), at(ra, rc, 1, v)] as const;
  });
  for (let i = 0; i + 1 < line.length; i++) {
    const [l0, m0, r0] = line[i];
    const [l1, m1, r1] = line[i + 1];
    const last = i + 2 === line.length;
    if (k.far) {
      if (!last) tri(k, l0, l1, r1, h);
      else tri(k, l0, m1, r0, h);
      continue;
    }
    if (!last) tri(k, l0, l1, m1, h);
    tri(k, l0, m1, m0, h);
    tri(k, m0, m1, r0, h);
    if (!last) tri(k, r0, m1, r1, h);
  }
}

/** Photographed petals in a ring, taking turns between the pictures and flipped now and then, so no two match. */
export function photoRing(k: Kit, F: Frame, names: string[], o: PhotoPetal & { n: number; from?: number; uneven?: number }) {
  const n = k.far && o.n > 6 ? Math.max(6, Math.round(o.n * 0.5)) : o.n;
  const from = o.from ?? k.rng() * Math.PI * 2;
  const u = o.uneven ?? 1;
  const j = () => (k.rng() - 0.5) * u;
  for (let i = 0; i < n; i++) {
    const lean = j() * 0.14;
    photoPetal(k, F, names[(i + Math.floor(i / names.length)) % names.length], from + (i / n) * Math.PI * 2 + (j() * 0.9) / Math.max(5, n), {
      ...o,
      len: o.len * (1 + j() * 0.14),
      wide: (o.wide ?? 1) * (1 + j() * 0.14) * (o.n / n),
      a0: o.a0 + lean,
      a1: (o.a1 ?? o.a0) + lean + j() * 0.16,
      flip: k.rng() < 0.5,
    });
  }
}

/** The middle of a daisy: its photograph over a low dome. */
export function photoDisc(k: Kit, F: Frame, name: string, r: number, high: number) {
  const [tx, ty, tw, th] = cuts[name].tile;
  const sides = k.far ? 6 : 14;
  const rings = k.far ? 1 : 3;
  const from = k.rng() * 6;
  const at = (i: number, j: number): Point => {
    const f = i / rings;
    const az = (j / sides) * Math.PI * 2;
    const a = f * 1.5;
    const rr = Math.sin(a);
    return {
      p: F.at(rr * r, az, Math.cos(a) * high),
      n: F.y.clone().multiplyScalar(Math.cos(a) * r).addScaledVector(F.out(az), Math.sin(a) * high * 1.6).normalize(),
      c: [lerp(1.08, 0.86, f * f), 0],
      uv: [tx + tw * (0.5 + 0.47 * f * Math.cos(az + from)), ty + th * (0.5 + 0.47 * f * Math.sin(az + from))],
    };
  };
  const h: Hinge = { petal: false, color: new THREE.Color('#ffffff') };
  for (let i = 0; i < rings; i++)
    for (let j = 0; j < sides; j++) {
      const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      tri(k, a, b, c, h);
      if (i) tri(k, a, c, d, h);
    }
}
