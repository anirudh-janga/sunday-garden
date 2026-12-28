import * as THREE from 'three';
import { regrow } from '../core/regrow';
import { createRng, lerp } from '../core/random';
import { addWind } from '../render/wind';
import type { FlowerSpecies } from './flowerSpecies';
import { FlowerMesh } from './flowerMesh';
import { type Helpers } from './exotic';
import { FILLERS } from './studies/foliage';
import type { Study } from './studies/habits';
import { STUDIES } from './studies';
import { Patches, sharedGeometry, swapDetail } from '../render/patches';
import type { Season } from './season';

const VARIANTS = 3; // geometry variants per species (plus per-plant scale, yaw, colour)
const CAPACITY = 256; // plants per variant in one patch of ground (a full patch gets another mesh)
const FOLIAGE_VARIANTS = 3;
/** Beyond this distance (metres) plants are drawn with their simpler, far-off geometry. */
const FAR_DETAIL = 45;
/** A 1 m cell of ground as a number (cheaper to look up than a string). */
const cellKey = (i: number, j: number) => (i + 2048) * 4096 + j + 2048;
const FOLIAGE_CAPACITY = 512;
const UP = new THREE.Vector3(0, 1, 0);

/** Growth timeline (seconds after a plant's birth): sprout → bud → bloom. */
export const SPROUT_END = 0.9;
export const BLOOM_START = 1.1;
export const BLOOM_END = 2.8;


/**
 * While set, plants are built with less detail (fewer petal rows, thinner stems) for when
 * they're seen from far off. The shapes come out the same: the same seed makes the same plant.
 */
let detail: 'far' | 'near' = 'near';
/** (Kept for the simplified far-off shapes.) */
const isFar = () => detail === 'far';
/**
 * The plant being built has crowded heads (roses, many-rayed daisies): seen from the garden its
 * petals are too small to show their shaping, so they take the light six-triangle shape (a bed
 * of patio roses was over a million triangles otherwise).
 */
let denseHeads = false;
/** A rose bloom made on its own (for fences and walls) keeps its petals even in its light form. */
let standalone = false;
const lightPetals = () => isFar() || denseHeads;

/** Builds a plant's geometry twice: in full, and simplified for when it's far away. */
function withFar(build: () => THREE.BufferGeometry): [THREE.BufferGeometry, THREE.BufferGeometry] {
  const near = build();
  detail = 'far';
  try {
    const far = build();
    far.userData = { ...near.userData };
    return [near, far];
  } finally {
    detail = 'near';
  }
}

/**
 * A recipe for one plant shape (a species' variant, or a foliage kind's): the same recipe makes
 * the same shape on any thread, so shapes can be built ahead of time in a worker.
 */
export type ShapeRecipe = { kind: 'flower'; species: string; variant: number } | { kind: 'leaf'; leaf: LeafKind; variant: number };

export const shapeKey = (r: ShapeRecipe) => (r.kind === 'flower' ? `f:${r.species}:${r.variant}` : `l:${r.leaf}:${r.variant}`);

/** Build a shape (in full, and simplified for far off) from its recipe. */
export function buildShape(r: ShapeRecipe, species: FlowerSpecies[]): [THREE.BufferGeometry, THREE.BufferGeometry] {
  if (r.kind === 'leaf') return withFar(() => leafGeometry(r.leaf, 2000 + LEAF_KINDS.indexOf(r.leaf) * 101 + r.variant * 17));
  const si = species.findIndex((s) => s.id === r.species);
  return withFar(() => flowerGeometry(species[si], 1000 + si * 97 + r.variant * 13));
}

const STEM = new THREE.Color('#4f8a3a');
const LEAF = new THREE.Color('#5f9a42');
const WHITE = new THREE.Color('#ffffff');

function stem(m: FlowerMesh, height: number, lean: THREE.Vector3, rng: () => number, withLeaves = true) {
  const segs = isFar() ? 2 : 4;
  const sides = isFar() ? 3 : 4;
  const r0 = 0.0055;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    pts.push(new THREE.Vector3(lean.x * t * t, height * t, lean.z * t * t));
  }
  for (let i = 0; i < segs; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const ra = r0 * (1 - (i / segs) * 0.4);
    const rb = r0 * (1 - ((i + 1) / segs) * 0.4);
    for (let k = 0; k < sides; k++) {
      const a0 = (k / sides) * Math.PI * 2;
      const a1 = ((k + 1) / sides) * Math.PI * 2;
      const o = (ang: number, r: number) => new THREE.Vector3(Math.cos(ang) * r, 0, Math.sin(ang) * r);
      const n = o((a0 + a1) / 2, 1);
      m.tri(a.clone().add(o(a0, ra)), b.clone().add(o(a1, rb)), b.clone().add(o(a0, rb)), { n, color: STEM });
      m.tri(a.clone().add(o(a0, ra)), a.clone().add(o(a1, ra)), b.clone().add(o(a1, rb)), { n, color: STEM });
    }
  }
  // A few leaves along the stem (a rosette near the ground for short plants).
  let leaves = !withLeaves ? 0 : height < 0.26 ? 5 : 2 + Math.floor(rng() * 2);
  // (From far off a few leaves stand for them all.)
  if (isFar()) leaves = Math.min(leaves, height < 0.26 ? 3 : 1);
  for (let i = 0; i < leaves; i++) {
    const az = rng() * Math.PI * 2;
    const y = height < 0.26 ? 0.015 + rng() * 0.03 : lerp(0.06, height * 0.5, rng());
    const len = height < 0.26 ? lerp(0.09, 0.12, rng()) : lerp(0.1, 0.16, rng());
    const tilt = height < 0.26 ? 0.25 : lerp(0.5, 0.9, rng());
    const d = new THREE.Vector3(Math.cos(az), 0, Math.sin(az));
    const dir = d.clone().multiplyScalar(Math.cos(tilt)).add(UP.clone().multiplyScalar(Math.sin(tilt)));
    const side = new THREE.Vector3(-d.z, 0, d.x).multiplyScalar(len * 0.22);
    const base = new THREE.Vector3(lean.x * 0.1, y, lean.z * 0.1);
    const mid = base.clone().addScaledVector(dir, len * 0.45);
    const tip = base.clone().addScaledVector(dir, len).add(new THREE.Vector3(0, -len * 0.12, 0));
    m.tri(base, mid.clone().add(side), tip, { color: LEAF, shade: [0.8, 1, 1.05] });
    m.tri(base, tip, mid.clone().sub(side), { color: LEAF, shade: [0.8, 1.05, 1] });
  }
  return pts[segs];
}

/**
 * One petal: a soft, rounded blade from `hinge`, opened `open` radians from vertical. It has a
 * gentle centre crease (light catches each half differently), a curl of its own, a rounded tip,
 * and shading that deepens toward the heart of the flower.
 */
interface PetalStyle {
  notch?: boolean;
  pointed?: boolean;
  blotch?: number;
  /** A rose's petal: broad and rounded, almost as wide as it is long. */
  round?: boolean;
  /** How far the tip and edges roll back on themselves (a rose's outer petals): 0 … 1. */
  reflex?: number;
}

function petal(m: FlowerMesh, hinge: THREE.Vector3, az: number, open: number, len: number, width: number, cupIn: number, closeTo: number, rng: () => number, style: PetalStyle = {}) {
  const d = new THREE.Vector3(Math.cos(az), 0, Math.sin(az));
  const v = d.clone().multiplyScalar(Math.sin(open)).addScaledVector(UP, Math.cos(open));
  const s = new THREE.Vector3(-d.z, 0, d.x);
  const axis = new THREE.Vector3().crossVectors(d, UP).normalize();
  const crease = new THREE.Vector3().crossVectors(s, v).normalize(); // out of the petal's plane
  if (crease.y < 0) crease.negate();
  const curl = lerp(0.06, 0.2, rng()); // each petal curls a little differently
  const twist = (rng() - 0.5) * 0.25;
  // Smooth, rounded outline: narrow at the base, fullest past the middle, softly rounded tip.
  const rows: [number, number][] = style.round
    ? [
        [0, 0.3],
        [0.2, 0.74],
        [0.45, 0.98],
        [0.7, 1.02],
        [0.87, 0.9],
        [0.96, 0.62],
        [1, 0.32],
      ]
    : style.pointed
    ? [
        [0, 0.2],
        [0.2, 0.62],
        [0.42, 0.92],
        [0.62, 0.86],
        [0.8, 0.55],
        [0.93, 0.22],
        [1, 0.02],
      ]
    : style.notch
      ? [
          [0, 0.22],
          [0.2, 0.6],
          [0.42, 0.88],
          [0.65, 1.0],
          [0.85, 0.98],
          [0.97, 0.9],
          [1, 0.72],
        ]
      : [
          [0, 0.22],
          [0.18, 0.62],
          [0.4, 0.92],
          [0.62, 1.0],
          [0.8, 0.86],
          [0.93, 0.55],
          [1, 0.12],
        ];
  // Notched petals dip in the middle of the tip (a cosmos's little serrations).
  const centreT = (t: number) => (style.notch && t > 0.95 ? t - 0.1 : t);
  const reflex = style.reflex ?? 0;
  const at = (t: number, w: number) =>
    hinge
      .clone()
      // Rolled back: past halfway the petal turns over on itself, its edges most of all.
      .addScaledVector(crease, -reflex * Math.max(0, t - 0.5) ** 2 * len * 1.4 * (0.55 + 0.9 * Math.abs(w)))
      .addScaledVector(v, t * len)
      .addScaledVector(s, w * width * 0.5 + twist * t * t * len * 0.3)
      .addScaledVector(UP, t * t * len * curl) // the tip curls up
      .addScaledVector(d, -t * t * len * cupIn) // cupped petals curve inward
      .addScaledVector(crease, (1 - Math.abs(w)) * width * 0.08 * Math.sin(t * Math.PI)); // soft centre crease
  const edgeAt = (t: number) => Math.min(1, Math.max(0, (t - 0.3) / 0.7)) ** 1.5;
  const opts = (sh: [number, number, number], ts: [number, number, number]) => ({ color: WHITE, petal: true, hinge, axis, close: Math.max(0, open - closeTo), shade: sh, edge: ts.map(edgeAt) as [number, number, number] });
  // Deeper colour at the heart, glowing toward the tip.
  // A dark "face" toward the heart (pansies, poppies) when blotch > 0.
  const blotch = style.blotch ?? 0;
  const shadeAt = (t: number, edge: number) => {
    const face = blotch > 0 ? lerp(1 - blotch, 1, Math.min(1, Math.max(0, (t - 0.12) / 0.38))) : 1;
    // (A rose's petals are deep at the base, inside the cup, and light at their rolled rims.)
    return (style.round ? lerp(0.68, 1.02, Math.pow(t, 0.8)) : lerp(0.74, 0.98, Math.pow(t, 0.7))) * (1 - edge * 0.06) * face;
  };
  if (lightPetals()) {
    // Seen from afar (or a crowded head): the same outline in four rows and no crease (6
    // triangles, not 24), a touch wider so the bloom covers the same area.
    const few = [rows[0], rows[2], rows[4], rows[6]];
    for (let i = 0; i < few.length - 1; i++) {
      const t0 = few[i][0];
      const t1 = few[i + 1][0];
      const w0 = few[i][1] * 1.08;
      const w1 = few[i + 1][1] * 1.08;
      const l0 = at(t0, -w0);
      const r0 = at(t0, w0);
      const l1 = at(t1, -w1);
      const r1 = at(t1, w1);
      m.tri(l0, l1, r1, opts([shadeAt(t0, 0.5), shadeAt(t1, 0.5), shadeAt(t1, 0.5)], [t0, t1, t1]));
      m.tri(l0, r1, r0, opts([shadeAt(t0, 0.5), shadeAt(t1, 0.5), shadeAt(t0, 0.5)], [t0, t1, t0]));
    }
    return;
  }
  // In the garden, every other row of the outline (12 triangles, not 24): the shaping still reads
  // from there, and a big garden has hundreds of thousands of petals. (Close-ups have the full
  // curved surface.)
  const shown = [rows[0], rows[2], rows[4], rows[6]];
  for (let i = 0; i < shown.length - 1; i++) {
    const [t0, w0] = shown[i];
    const [t1, w1] = shown[i + 1];
    const l0 = at(t0, -w0);
    const c0 = at(centreT(t0), 0);
    const r0 = at(t0, w0);
    const l1 = at(t1, -w1);
    const c1 = at(centreT(t1), 0);
    const r1 = at(t1, w1);
    m.tri(l0, l1, c1, opts([shadeAt(t0, 1), shadeAt(t1, 1), shadeAt(t1, 0)], [t0, t1, t1]));
    m.tri(l0, c1, c0, opts([shadeAt(t0, 1), shadeAt(t1, 0), shadeAt(t0, 0)], [t0, t1, t0]));
    m.tri(c0, c1, r1, opts([shadeAt(t0, 0), shadeAt(t1, 0), shadeAt(t1, 1)], [t0, t1, t1]));
    m.tri(c0, r1, r0, opts([shadeAt(t0, 0), shadeAt(t1, 1), shadeAt(t0, 1)], [t0, t1, t0]));
  }
}


/** Small green sepals cupping the underside of a bloom. */
function sepals(m: FlowerMesh, top: THREE.Vector3, size: number, rng: () => number) {
  const n = 5;
  const off = rng() * Math.PI * 2;
  for (let i = 0; i < n; i++) {
    const az = off + (i / n) * Math.PI * 2;
    const d = new THREE.Vector3(Math.cos(az), 0, Math.sin(az));
    const s = new THREE.Vector3(-d.z, 0, d.x).multiplyScalar(size * 0.28);
    const base = top.clone().add(new THREE.Vector3(0, -size * 0.15, 0));
    const tip = base.clone().addScaledVector(d, size).add(new THREE.Vector3(0, -size * 0.35, 0));
    const mid = base.clone().addScaledVector(d, size * 0.5).add(new THREE.Vector3(0, -size * 0.1, 0));
    m.tri(base, mid.clone().add(s), tip, { color: LEAF, shade: [0.75, 0.95, 1] });
    m.tri(base, tip, mid.clone().sub(s), { color: LEAF, shade: [0.75, 1, 0.95] });
  }
}

/**
 * A leafy clump of foliage that fills a bed between the flowers, so beds read lush and green
 * rather than bare soil. Leaves are tinted per clump (they use the "petal" tint channel).
 */
export function foliageGeometry(seed: number): THREE.BufferGeometry {
  const rng = createRng(seed);
  const m = new FlowerMesh();
  const n = 9 + Math.floor(rng() * 4);
  const base = new THREE.Vector3(0, 0, 0);
  for (let i = 0; i < n; i++) {
    const az = (i / n) * Math.PI * 2 + (rng() - 0.5) * 0.5;
    const len = lerp(0.12, 0.22, rng());
    const width = lerp(0.04, 0.06, rng());
    const tilt = lerp(0.35, 0.95, rng()); // radians above horizontal
    const d = new THREE.Vector3(Math.cos(az), 0, Math.sin(az));
    const s = new THREE.Vector3(-d.z, 0, d.x);
    const rows: [number, number][] = [
      [0, 0.15],
      [0.3, 0.85],
      [0.6, 0.95],
      [0.85, 0.6],
      [1, 0.05],
    ];
    const at = (t: number, w: number) =>
      base
        .clone()
        .addScaledVector(d, Math.cos(tilt) * t * len)
        .addScaledVector(UP, Math.sin(tilt) * t * len - t * t * len * 0.45) // arching, drooping tip
        .addScaledVector(s, w * width * 0.5);
    for (let r = 0; r < rows.length - 1; r++) {
      const [t0, w0] = rows[r];
      const [t1, w1] = rows[r + 1];
      const sh = (t: number) => lerp(0.62, 1.08, t);
      const o = (a: number, b: number, c: number) => ({ color: WHITE, petal: true, glow: 0.1, hinge: base, axis: UP, close: 0, shade: [a, b, c] as [number, number, number] });
      m.tri(at(t0, -w0), at(t1, -w1), at(t1, w1), o(sh(t0), sh(t1), sh(t1)));
      m.tri(at(t0, -w0), at(t1, w1), at(t0, w0), o(sh(t0), sh(t1), sh(t0)));
    }
  }
  return m.build();
}

/** Kinds of foliage plant woven between the flowers in a bed. */
export type LeafKind = 'clump' | 'grass' | 'fern' | 'hosta' | 'silver' | 'box';
export const LEAF_KINDS: LeafKind[] = ['clump', 'grass', 'fern', 'hosta', 'silver', 'box'];

/** The geometry for one variant of a foliage kind. */
/** (A bed is woven thick with these, so each keeps to far fewer triangles than a plant of its own.) */
function leafGeometry(kind: LeafKind, seed: number): THREE.BufferGeometry {
  const m = new FlowerMesh();
  const [study, height] = FILLERS[kind];
  drawStudy(study, m, `leaf:${kind}`, kind === 'clump' ? [130, 40] : [330, 90], height, createRng(seed), true);
  return m.build();
}

/**
 * The season plant shapes are made for (set once, by the world and by the shape worker): roses
 * carry hips among their last blooms in autumn, and water leaves turn bronze.
 */
let plantSeason: Season = 'summer';
export function setPlantSeason(season: Season) {
  plantSeason = season;
}

/** One rose bloom on its own (plain colours, no growth data), for climbing roses on fences and walls. */
export function climbingRoseGeometry(size: number, opened: number, seed: number): THREE.BufferGeometry {
  const m = new FlowerMesh();
  detail = 'far';
  standalone = true;
  try {
    roseBloom(m, new THREE.Vector3(), size, 14, opened, false, createRng(seed));
  } finally {
    detail = 'near';
    standalone = false;
  }
  const g = m.build();
  for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal' && name !== 'color') g.deleteAttribute(name);
  // Thin petals light by whichever way they happen to face (the bed roses' shader sorts that out;
  // the climbers' plain material can't): light the bloom as a soft dome instead.
  // Each triangle is also turned to face outward (a double-sided material lights a triangle's
  // back as its back).
  const pos = g.attributes.position;
  const nrm = g.attributes.normal;
  const col = g.attributes.color;
  const below = new THREE.Vector3(0, -size * 0.9, 0);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const face = new THREE.Vector3();
  const out = new THREE.Vector3();
  for (let t = 0; t < pos.count; t += 3) {
    a.fromBufferAttribute(pos, t);
    b.fromBufferAttribute(pos, t + 1);
    c.fromBufferAttribute(pos, t + 2);
    face.subVectors(b, a).cross(c.clone().sub(a));
    out.addVectors(a, b).add(c).divideScalar(3).sub(below);
    if (face.dot(out) < 0) {
      for (const attr of [pos, col]) {
        const x = [attr.getX(t + 1), attr.getY(t + 1), attr.getZ(t + 1)];
        attr.setXYZ(t + 1, attr.getX(t + 2), attr.getY(t + 2), attr.getZ(t + 2));
        attr.setXYZ(t + 2, x[0], x[1], x[2]);
      }
    }
    for (let k = 0; k < 3; k++) {
      a.fromBufferAttribute(pos, t + k).sub(below).normalize();
      nrm.setXYZ(t + k, a.x, a.y, a.z);
    }
  }
  return g;
}

/**
 * A rose bloom at `top`: petals in a golden-angle spiral, wrapped tight and cupped at the heart,
 * opening and curling back toward the outside. `opened` (0 bud … 1 full) sets how far this bloom
 * has opened, so one bush carries buds, half-open and open roses together.
 */
function roseBloom(m: FlowerMesh, top: THREE.Vector3, size: number, petals: number, opened: number, wild: boolean, rng: () => number) {
  if (isFar() && !wild && !standalone) {
    // From far off a rose is a soft dome of colour (a bud a smaller one): 20 triangles, not 100+.
    const dome = new THREE.IcosahedronGeometry(size * (opened < 0.2 ? 0.45 : 0.68), 0).scale(1, 0.78, 1).translate(top.x, top.y + size * 0.12, top.z);
    m.addGeometry(dome, WHITE, true, top);
    return;
  }
  sepals(m, top, size * 0.7, rng);
  if (wild) {
    // A simple open five-petalled rose with a boss of golden stamens.
    const off = rng() * Math.PI * 2;
    for (let i = 0; i < 5; i++) {
      const az = off + (i / 5) * Math.PI * 2 + (rng() - 0.5) * 0.15;
      petal(m, top.clone(), az, lerp(0.5, 1.35, opened), size * lerp(0.92, 1.08, rng()), size * 1.05, 0.12, 0.1, rng, { notch: true });
    }
    m.addGeometry(new THREE.IcosahedronGeometry(size * 0.18, 1).scale(1, 0.5, 1).translate(top.x, top.y + size * 0.05, top.z), new THREE.Color('#d8c050'), false, top);
    for (let i = 0; i < (isFar() ? 0 : 14); i++) {
      const a = (i / 14) * Math.PI * 2;
      const dot = new THREE.IcosahedronGeometry(size * 0.05, 0).translate(top.x + Math.cos(a) * size * 0.26, top.y + size * 0.1, top.z + Math.sin(a) * size * 0.26);
      m.addGeometry(dot, new THREE.Color('#f2c230'), false, top);
    }
    return;
  }
  // Three whorls, as a real rose is built: a tight spiral cone of wrapped petals at the heart,
  // a ring of cupped petals round it, and broad outer petals opening out, their tips and edges
  // rolled back (that rolled point is what makes a rose read as a rose).
  const off = rng() * Math.PI * 2;
  const heart = Math.max(4, Math.round(petals * 0.24));
  const middle = Math.max(4, Math.round(petals * 0.38));
  const outer = Math.max(4, petals - heart - middle);
  const jitter = () => (rng() - 0.5) * 0.18;
  for (let i = 0; i < outer; i++) {
    const az = off + (i / outer) * Math.PI * 2 + jitter();
    const len = size * lerp(0.92, 1.08, rng());
    const hinge = top.clone().add(new THREE.Vector3(Math.cos(az) * size * 0.16, size * 0.02, Math.sin(az) * size * 0.16));
    petal(m, hinge, az, lerp(0.4, 1.1, opened) + jitter(), len, len * lerp(1.1, 1.3, rng()), 0.18, 0.06, rng, { round: true, reflex: lerp(0.2, 0.85, opened) * lerp(0.7, 1.2, rng()) });
  }
  for (let i = 0; i < middle; i++) {
    const az = off + ((i + 0.5) / middle) * Math.PI * 2 + jitter();
    const len = size * lerp(0.72, 0.84, rng());
    const hinge = top.clone().add(new THREE.Vector3(Math.cos(az) * size * 0.11, size * 0.08, Math.sin(az) * size * 0.11));
    petal(m, hinge, az, lerp(0.25, 0.6, opened) + jitter(), len, len * lerp(1.15, 1.35, rng()), 0.4, 0.06, rng, { round: true, reflex: 0.3 * opened });
  }
  for (let i = 0; i < heart; i++) {
    const k = i / heart;
    const az = off + i * 2.39996 + jitter();
    const len = size * lerp(0.42, 0.6, k);
    const hinge = top.clone().add(new THREE.Vector3(Math.cos(az) * size * 0.05 * k, size * 0.16, Math.sin(az) * size * 0.05 * k));
    petal(m, hinge, az, lerp(0.04, 0.3, k) * (0.6 + opened * 0.6), len, len * 1.35, 0.6, 0.04, rng, { round: true });
  }
}

/**
 * Water flowers, built around the water's surface at y = 0: floating pads and blooms (lotus,
 * lilies, water hyacinth), and marginals standing up out of the shallows (iris, marsh
 * marigold, pickerelweed, arrowhead). Returns where the main bloom sits.
 */
/** Autumn water leaves turn bronze. */
const WATER_BRONZE = new THREE.Color('#9a6a32');

/** Storybook proportions: blooms drawn about twice life size so they read from the garden camera. */
const HEAD = 2.8;

/** Build one geometry variant of a species. */
/** A thin strip (stem, stalk) from a to b, of half-width w. */
function strip(m: FlowerMesh, a: THREE.Vector3, b: THREE.Vector3, w: number, color = STEM) {
  const d = b.clone().sub(a);
  const side = new THREE.Vector3(-d.z, 0, d.x).normalize().multiplyScalar(w);
  if (side.lengthSq() === 0) side.set(w, 0, 0);
  m.tri(a.clone().sub(side), b.clone().sub(side), b.clone().add(side), { color });
  m.tri(a.clone().sub(side), b.clone().add(side), a.clone().add(side), { color });
}

/** What the newer shape builders (exotic.ts) borrow from here. */
const helpers = (): Helpers => ({
  petal,
  strip,
  stem,
  isFar,
  light: (fn) => {
    const was = denseHeads;
    denseHeads = true;
    try {
      fn();
    } finally {
      denseHeads = was;
    }
  },
  HEAD,
  LEAF,
  STEM,
  WHITE,
});

/** How finely each kind of plant can be drawn, near and far, and stay within its share of triangles. */
const fineness = new Map<string, number>();

/** Draw a plant's study as finely as its limit allows (triangles near by, and far off). */
function drawStudy(study: Study, m: FlowerMesh, id: string, limits: [number, number], height: number, rng: () => number, leafy = false): number {
  const far = isFar();
  const draw = (mesh: FlowerMesh, random: () => number, q: number) => {
    mesh.leafy = leafy;
    return study({ m: mesh, rng: random, far, q, h: height, stem: leafy ? WHITE : STEM, leaf: leafy ? WHITE : LEAF, H: helpers(), autumn: plantSeason === 'autumn', up: (t) => new THREE.Vector3(0, height * t, 0) });
  };
  // The first time a kind is drawn, find how finely it can be.
  const key = `${id}${far}`;
  let q = fineness.get(key);
  if (q === undefined) {
    const limit = limits[far ? 1 : 0] * 0.92;
    const fits = (f: number) => {
      const trial = new FlowerMesh();
      draw(trial, createRng(11), f);
      return trial.triangles <= limit;
    };
    q = 1;
    if (!fits(1)) {
      let [lo, hi] = [0.1, 1];
      for (let i = 0; i < 5; i++) {
        const mid = (lo + hi) / 2;
        if (fits(mid)) lo = mid;
        else hi = mid;
      }
      q = lo;
    }
    fineness.set(key, q);
  }
  return draw(m, rng, q);
}

export function flowerGeometry(sp: FlowerSpecies, seed: number, plantSeed?: number): THREE.BufferGeometry {
  // Up close, a plant's own seed mixes in after its height is set, so each one is unique.
  const shared = createRng(seed);
  const own = plantSeed !== undefined ? createRng(plantSeed) : null;
  let draws = 0;
  const rng = () => (own && draws++ > 0 ? (shared() + own()) % 1 : shared());
  const m = new FlowerMesh();
  const height = lerp(sp.height[0], sp.height[1], rng());
  const study = STUDIES[sp.id];
  if (study) {
    const kind = sp.form.kind;
    const bushy = kind === 'rose' || kind === 'bush';
    const headY = drawStudy(study, m, sp.id, bushy ? [2000, 400] : [900, 250], height, rng, kind === 'foliage');
    if (kind === 'aquatic' && plantSeason === 'autumn') m.tintLeaves(WATER_BRONZE, 0.6);
    const geo = m.build();
    geo.userData.headY = kind === 'foliage' ? 0 : headY;
    return geo;
  }
  throw new Error(`No drawing for ${sp.id}`);
}

interface Pending {
  at: number;
  pos: THREE.Vector3;
}

/**
 * Every planted flower. One InstancedMesh per species variant; growth and petal unfurling run
 * in the vertex shader from each plant's birth time, so a bed of hundreds costs almost nothing.
 */
interface Placed {
  mesh: THREE.InstancedMesh;
  index: number;
  pos: THREE.Vector3;
  yaw: number;
  scale: number;
}

export class Flowers {
  readonly group = new THREE.Group();
  /** Each shape's plants, a mesh per patch of ground (so only patches on screen are drawn). */
  private readonly meshes = new Map<string, Patches[]>();
  private readonly foliage: Patches[] = [];
  private readonly leaves = new Map<LeafKind, Patches[]>();
  private readonly uniforms = { uFlowerTime: { value: 0 } };
  private readonly grid = new Map<number, { x: number; z: number; r: number }[]>();
  private readonly blooms: Pending[] = [];
  private readonly heads: { pos: THREE.Vector3; openAt: number; species: string; color: THREE.Color }[] = [];
  /** Every plant placed, by 1 m cell, so the eraser can find them. */
  private readonly placed = new Map<number, Placed[]>();
  private readonly wilting: { p: Placed; t: number }[] = [];
  private time = 0;
  private rng = createRng(4242);
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();

  private readonly material: THREE.MeshLambertMaterial;
  private readonly waterMaterial: THREE.MeshLambertMaterial;
  private readonly lodMeshes: THREE.InstancedMesh[] = [];

  /**
   * Plants far from the camera are drawn with their simpler geometry: at that distance a petal
   * is a few pixels long, and its fine shape can't be seen. Decided per mesh, by its nearest
   * plant (so a mesh with any plant up close stays detailed).
   */
  updateDetail(camera: THREE.Vector3) {
    swapDetail(this.lodMeshes, camera, FAR_DETAIL);
  }

  constructor(
    private readonly species: FlowerSpecies[],
    private readonly onBloom: (p: THREE.Vector3) => void,
  ) {
    this.material = this.makeMaterial(false);
    // Water flowers float: the same material, but they ride the ripples.
    this.waterMaterial = this.makeMaterial(true);
    for (let v = 0; v < FOLIAGE_VARIANTS; v++) {
      this.foliage.push(this.patches(withFar(() => leafGeometry('clump', 500 + v * 31)), this.material, FOLIAGE_CAPACITY));
    }
  }

  private makeMaterial(aquatic: boolean): THREE.MeshLambertMaterial {
    const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    addWind(
      material,
      'clamp(position.y / 0.55, 0.0, 1.0)',
      (shader) => {
        Object.assign(shader.uniforms, this.uniforms);
        shader.vertexShader = shader.vertexShader
          .replace(
            '#include <common>',
            /* glsl */ `#include <common>
            uniform float uFlowerTime;
            attribute vec4 aInfo;
            attribute vec2 aLife;
            // (1: a petal in the plant's colour; 2: one that keeps its own.)
            #define aIsPetal step(0.5, aInfo.x)
            #define aTint (aInfo.x * (2.0 - aInfo.x))
            #define aClose aInfo.y
            #define aGlow aInfo.z
            #define aEdge aInfo.w
            #define aBirth aLife.x
            #define aBloomMax aLife.y
            attribute vec3 aHinge, aAxis, aPetalColor, aEdgeColor;
            varying float vGlow;
            float fHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`,
          )
          .replace(
            '#include <color_vertex>',
            /* glsl */ `#include <color_vertex>
            vColor.rgb = mix(vColor.rgb, vColor.rgb * mix(aPetalColor, aEdgeColor, aEdge), aTint);
            // Light catching the rims: a little paler towards each petal's edge (so even a pure
            // red rose runs from deep crimson in the cup to a lighter rim, not one flat red).
            vColor.rgb = mix(vColor.rgb, vColor.rgb * 1.12 + 0.02, aEdge * aEdge * aTint);
            {
              // No two alike: each petal a shade lighter or deeper, warmer or cooler; and now and
              // then a bloom past its best, its colour fading and its edges browning.
              float plant = fHash(instanceMatrix[3].xz * 7.31);
              float leaf = fHash(aHinge.xz * 53.7 + aAxis.xz * 17.3 + plant * 9.1);
              float petal = aIsPetal * step(0.1, length(aAxis.xz));
              vColor.rgb *= 1.0 + (leaf - 0.5) * mix(0.1, 0.18, petal);
              vColor.rgb = mix(vColor.rgb, vColor.rgb * vec3(1.04, 1.0, 0.94), petal * step(0.6, fract(leaf * 7.7)) * 0.6);
              float faded = step(plant, 0.07) * aIsPetal;
              vColor.rgb = mix(vColor.rgb, mix(vColor.rgb, vec3(dot(vColor.rgb, vec3(0.33))), 0.45) * vec3(0.95, 0.88, 0.76), faded * (0.35 + 0.65 * aEdge));
            }`,
          )
          .replace(
            '#include <begin_vertex>',
            /* glsl */ `#include <begin_vertex>
            {
              vGlow = aGlow;
              float age = uFlowerTime - aBirth;
              // Sprout: the whole plant rises from the soil with a little overshoot.
              float g = clamp(age / ${SPROUT_END.toFixed(2)}, 0.0, 1.0);
              float sprout = g * g * (3.0 - 2.0 * g) + sin(g * 3.14159) * 0.12;
              // Bud → bloom: petals pivot open about their hinges and swell to full size.
              float bloom = smoothstep(${BLOOM_START.toFixed(2)}, ${BLOOM_END.toFixed(2)}, age) * aBloomMax;
              float plantSeed = fHash(instanceMatrix[3].xz * 7.31);
              if (aIsPetal > 0.5) {
                vec3 rel = transformed - aHinge;
                // Each petal its own: a touch bigger or smaller, opened a little more or less; the
                // odd one drooping, and (rarely) one missing. (Only real petals, set round a
                // flower by their own axis; florets and stamens share one and are left alone.)
                float real = step(0.1, length(aAxis.xz));
                float pr = fHash(aHinge.xz * 53.7 + aAxis.xz * 17.3 + plantSeed * 9.1);
                float pr2 = fract(pr * 13.37);
                float pastBest = step(plantSeed, 0.07);
                float ang = (1.0 - bloom) * aClose;
                ang += real * bloom * ((pr2 - 0.5) * 0.22 + step(0.88, pr2) * 0.3 + pastBest * 0.35);
                rel *= mix(1.0, mix(0.88, 1.08, pr) * (1.0 - step(pr, 0.022)), real);
                float c = cos(ang), s = sin(ang);
                rel = rel * c + cross(aAxis, rel) * s + aAxis * dot(aAxis, rel) * (1.0 - c);
                rel *= mix(0.55, 1.0, bloom);
                transformed = aHinge + rel;
              }
              transformed *= max(sprout, 0.0001);
              // And each plant leans its own way a little (more the taller it stands).
              float lean = (fract(plantSeed * 31.7) - 0.5) * 0.14;
              float leanZ = (fract(plantSeed * 57.3) - 0.5) * 0.14;
              transformed.xz += vec2(lean, leanZ) * transformed.y;
            }
            #ifdef AQUATIC
            {
              // Floating on the ripples: rising and falling, rocking a touch, more in a gust.
              vec3 root = instanceMatrix[3].xyz;
              float w = windAt(root.xz, 0.0);
              float ph = root.x * 1.3 + root.z * 1.9;
              float scale = max(length(instanceMatrix[1].xyz), 0.001);
              float bob = (sin(uWindTime * 1.4 + ph) * 0.6 + sin(uWindTime * 2.3 + ph * 1.7) * 0.4) * (0.003 + 0.005 * w);
              transformed.y += bob / scale;
              transformed.y += (transformed.x * sin(uWindTime * 1.1 + ph) + transformed.z * cos(uWindTime * 0.9 + ph)) * 0.035 * (0.3 + w);
            }
            #endif`,
          );
        if (aquatic) shader.vertexShader = '#define AQUATIC\n' + shader.vertexShader;
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying float vGlow;')
          .replace(
            '#include <normal_fragment_begin>',
            // Petals and leaves are thin and double-sided: keep their normals facing the light.
            '#include <normal_fragment_begin>\nnormal = normalize(vNormal);',
          )
          .replace(
            '#include <emissivemap_fragment>',
            // A whisper of sunlight through thin petals (kept low: petals should look matte).
            '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.07 * vGlow;',
          );
      },
      0.17, // flowers sway very gently
    );
    const key = material.customProgramCacheKey.bind(material);
    material.customProgramCacheKey = () => `${key()}|${aquatic ? 'water' : 'land'}`;
    return material;
  }

  /**
   * A species' meshes, made the first time it's planted (with 50+ species, building them all up
   * front would hold tens of megabytes of empty instance buffers on the phone).
   */
  private variants(sp: FlowerSpecies): Patches[] {
    let list = this.meshes.get(sp.id);
    if (!list) {
      list = [];
      const material = sp.form.kind === 'aquatic' ? this.waterMaterial : this.material;
      for (let v = 0; v < VARIANTS; v++) {
        list.push(this.patches(this.shape({ kind: 'flower', species: sp.id, variant: v }), material, CAPACITY, { species: sp.id, variant: v }));
      }
      this.meshes.set(sp.id, list);
    }
    return list;
  }

  /** One shape's meshes: made as its patches are planted, all sharing the shape's vertices. */
  private patches(shape: [THREE.BufferGeometry, THREE.BufferGeometry], material: THREE.Material, capacity: number, tag?: { species: string; variant: number }): Patches {
    return new Patches(() => {
      const mesh = this.makeMesh([sharedGeometry(shape[0]), sharedGeometry(shape[1])], material, capacity);
      if (tag) Object.assign(mesh.userData, tag);
      return mesh;
    });
  }

  /** Shapes built ahead of time (in a worker), waiting to be used. */
  private readonly ready = new Map<string, [THREE.BufferGeometry, THREE.BufferGeometry]>();

  /** A shape built elsewhere from its recipe: used the first time that plant goes in. */
  adopt(key: string, near: THREE.BufferGeometry, far: THREE.BufferGeometry) {
    if (!this.used.has(key)) this.ready.set(key, [near, far]);
  }

  private readonly used = new Set<string>();

  private shape(r: ShapeRecipe): [THREE.BufferGeometry, THREE.BufferGeometry] {
    const key = shapeKey(r);
    this.used.add(key);
    const have = this.ready.get(key);
    this.ready.delete(key);
    return have ?? buildShape(r, this.species);
  }

  /**
   * The shapes worth building ahead of time (in a worker): the foliage that every bed weaves in.
   * A flower's own shapes are made when it is picked, or chosen for a bed (see `prepare`), so a
   * big collection costs only what is planted.
   */
  static wanted(_season: Season): ShapeRecipe[] {
    const out: ShapeRecipe[] = [];
    for (const leaf of LEAF_KINDS) if (leaf !== 'clump') for (let v = 0; v < 3; v++) out.push({ kind: 'leaf', leaf, variant: v });
    return out;
  }

  /** Make a species' shapes now (a couple of milliseconds each), so its first plant doesn't have to. */
  prepare(sp: FlowerSpecies) {
    if (sp.form.kind !== 'foliage') this.variants(sp);
  }

  private makeMesh([geo, far]: [THREE.BufferGeometry, THREE.BufferGeometry], material: THREE.Material, capacity: number): THREE.InstancedMesh {
    // Birth time and how far it blooms, together (x, y).
    const life = new Float32Array(capacity * 2);
    for (let i = 0; i < capacity; i++) life[i * 2] = 1e6;
    geo.setAttribute('aLife', new THREE.InstancedBufferAttribute(life, 2));
    geo.setAttribute('aPetalColor', new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3));
    geo.setAttribute('aEdgeColor', new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3));
    // The far version shares the plants themselves (when they were planted, their colours).
    for (const name of ['aLife', 'aPetalColor', 'aEdgeColor']) far.setAttribute(name, geo.getAttribute(name));
    const mesh = new THREE.InstancedMesh(geo, material, capacity);
    mesh.userData.lod = { near: geo, far };
    this.lodMeshes.push(mesh);
    mesh.count = 0;
    mesh.visible = false;
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    this.group.add(mesh);
    return mesh;
  }

  /**
   * A foliage plant of a particular kind (grass, fern, hosta, lamb's ear, box ball), made the
   * first time it's planted. It grows in alongside the flowers.
   */
  plantLeaf(kind: LeafKind, x: number, y: number, z: number, yaw: number, scale: number, delay: number, color: THREE.Color) {
    if (kind === 'clump') return this.plantFoliage(x, y, z, yaw, scale, delay, color);
    let list = this.leaves.get(kind);
    if (!list) {
      list = [0, 1, 2].map((variant) => this.patches(this.shape({ kind: 'leaf', leaf: kind, variant }), this.material, CAPACITY, { species: `leaf:${kind}`, variant }));
      this.leaves.set(kind, list);
    }
    const mesh = list[Math.floor(this.rng() * list.length)].at(x, z);
    this.write(mesh, x, y, z, yaw, scale, delay + regrow.offset, 1, color);
    const key = cellKey(Math.floor(x), Math.floor(z));
    if (!this.grid.has(key)) this.grid.set(key, []);
    this.grid.get(key)!.push({ x, z, r: kind === 'grass' || kind === 'hosta' ? 0.32 : kind === 'box' ? 0.26 : 0.22 });
  }

  /** A leafy clump that fills the bed around the flowers. It swells in alongside them. */
  plantFoliage(x: number, y: number, z: number, yaw: number, scale: number, delay: number, color: THREE.Color) {
    const mesh = this.foliage[Math.floor(this.rng() * this.foliage.length)].at(x, z);
    this.write(mesh, x, y, z, yaw, scale, delay + regrow.offset, 1, color);
  }

  private write(mesh: THREE.InstancedMesh, x: number, y: number, z: number, yaw: number, scale: number, delay: number, bloomMax: number, color: THREE.Color, edge: THREE.Color = color): boolean {
    if (mesh.count >= (mesh.geometry.attributes.aLife as THREE.InstancedBufferAttribute).count) return false;
    const i = mesh.count++;
    mesh.visible = true;
    this.q.setFromAxisAngle(UP, yaw);
    this.m.compose(new THREE.Vector3(x, y, z), this.q, new THREE.Vector3(scale, scale, scale));
    mesh.setMatrixAt(i, this.m);
    mesh.instanceMatrix.addUpdateRange(i * 16, 16);
    mesh.instanceMatrix.needsUpdate = true;
    const key = cellKey(Math.floor(x), Math.floor(z));
    if (!this.placed.has(key)) this.placed.set(key, []);
    this.placed.get(key)!.push({ mesh, index: i, pos: new THREE.Vector3(x, y, z), yaw, scale });
    const g = mesh.geometry;
    const set = (name: string, values: number[]) => {
      const a = g.attributes[name] as THREE.InstancedBufferAttribute;
      a.array.set(values, i * a.itemSize);
      a.addUpdateRange(i * a.itemSize, a.itemSize);
      a.needsUpdate = true;
    };
    set('aLife', [this.time + delay, bloomMax]);
    set('aPetalColor', [color.r, color.g, color.b]);
    set('aEdgeColor', [edge.r, edge.g, edge.b]);
    return true;
  }

  /** Is there a plant within `r` of (x, z)? */
  isCrowded(x: number, z: number, r: number): boolean {
    const cx = Math.floor(x);
    const cz = Math.floor(z);
    for (let i = cx - 1; i <= cx + 1; i++) {
      for (let j = cz - 1; j <= cz + 1; j++) {
        for (const p of this.grid.get(cellKey(i, j)) ?? []) {
          const min = Math.min(r, p.r);
          if ((p.x - x) ** 2 + (p.z - z) ** 2 < min * min) return true;
        }
      }
    }
    return false;
  }

  plant(sp: FlowerSpecies, variant: number, x: number, y: number, z: number, yaw: number, scale: number, delay: number, bloomMax: number, color: THREE.Color, edge?: THREE.Color) {
    delay += regrow.offset;
    const mesh = this.variants(sp)[variant % VARIANTS].at(x, z);
    if (!this.write(mesh, x, y, z, yaw, scale, delay, bloomMax, color, edge)) return;
    const birth = this.time + delay;

    const key = cellKey(Math.floor(x), Math.floor(z));
    if (!this.grid.has(key)) this.grid.set(key, []);
    this.grid.get(key)!.push({ x, z, r: sp.spacing });
    // (Foliage has no flowers for bees and butterflies to visit.)
    if (bloomMax > 0.5 && sp.form.kind !== 'foliage') {
      this.blooms.push({ at: birth + BLOOM_START + 0.6, pos: new THREE.Vector3(x, y, z) });
      const headY = (mesh.geometry.userData.headY as number) ?? 0.4;
      this.heads.push({ pos: new THREE.Vector3(x, y + headY * scale + 0.03, z), openAt: birth + BLOOM_END, species: sp.id, color: (edge ?? color).clone() });
    }
  }

  /** Back to an untouched garden (before an undo replays what remains). */
  reset() {
    for (const p of [...[...this.meshes.values()].flat(), ...this.foliage, ...[...this.leaves.values()].flat()]) p.reset();
    this.grid.clear();
    this.blooms.length = 0;
    this.heads.length = 0;
    this.placed.clear();
    this.wilting.length = 0;
    this.rng = createRng(4242);
  }

  /** Where the plants within `r` of (x, z) stand (every kind, foliage too). */
  plantsNear(x: number, z: number, r: number): THREE.Vector3[] {
    const out: THREE.Vector3[] = [];
    for (let i = Math.floor(x - r); i <= Math.floor(x + r); i++) {
      for (let j = Math.floor(z - r); j <= Math.floor(z + r); j++) {
        for (const p of this.placed.get(cellKey(i, j)) ?? []) if ((p.pos.x - x) ** 2 + (p.pos.z - z) ** 2 < r * r) out.push(p.pos);
      }
    }
    return out;
  }

  /**
   * The plant a touch landed on: the one nearest the ray (within `tolerance` metres of it, taking
   * a plant to be about knee high), or null.
   */
  pick(ray: THREE.Ray, tolerance: number): THREE.Vector3 | null {
    const t = (0.3 - ray.origin.y) / ray.direction.y;
    if (!(t > 0)) return null;
    const hx = ray.origin.x + ray.direction.x * t;
    const hz = ray.origin.z + ray.direction.z * t;
    let best: THREE.Vector3 | null = null;
    let bestD = tolerance;
    const v = new THREE.Vector3();
    const reach = 2 + tolerance;
    for (const p of this.plantsNear(hx, hz, reach)) {
      v.set(p.x, p.y + 0.3, p.z);
      const d = ray.distanceToPoint(v);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  }

  /** Plants within `r` of (x, z) wilt and sink back into the soil. Returns how many. */
  erase(x: number, z: number, r: number): number {
    let n = 0;
    const r2 = r * r;
    const near = (p: { x: number; z: number }) => (p.x - x) ** 2 + (p.z - z) ** 2 < r2;
    for (let i = Math.floor(x - r); i <= Math.floor(x + r); i++) {
      for (let j = Math.floor(z - r); j <= Math.floor(z + r); j++) {
        const key = cellKey(i, j);
        const list = this.placed.get(key);
        if (list) {
          const keep = list.filter((p) => !near(p.pos));
          for (const p of list) if (near(p.pos)) this.wilting.push({ p, t: 0 });
          n += list.length - keep.length;
          this.placed.set(key, keep);
        }
        const spacing = this.grid.get(key);
        if (spacing) this.grid.set(key, spacing.filter((p) => !near(p)));
      }
    }
    for (let i = this.heads.length - 1; i >= 0; i--) if (near(this.heads[i].pos)) this.heads.splice(i, 1);
    for (let i = this.blooms.length - 1; i >= 0; i--) if (near(this.blooms[i].pos)) this.blooms.splice(i, 1);
    return n;
  }

  /** Open blooms with their species (for visitors with favourite flowers). */
  openHeads(): { pos: THREE.Vector3; species: string; color: THREE.Color }[] {
    return this.heads.filter((h) => this.time >= h.openAt);
  }

  /** Open blooms bees can visit (in-season flowers that have finished unfurling). */
  openBlooms(): THREE.Vector3[] {
    const out: THREE.Vector3[] = [];
    for (const h of this.heads) if (this.time >= h.openAt) out.push(h.pos);
    return out;
  }

  update(dt: number) {
    this.time += dt;
    this.uniforms.uFlowerTime.value = this.time;
    for (let i = this.wilting.length - 1; i >= 0; i--) {
      const w = this.wilting[i];
      w.t = Math.min(1, w.t + dt / 0.5);
      const k = Math.max(0, 1 - w.t * w.t) * w.p.scale;
      this.q.setFromAxisAngle(UP, w.p.yaw + w.t * 0.6);
      this.m.compose(new THREE.Vector3(w.p.pos.x, w.p.pos.y - w.t * 0.12, w.p.pos.z), this.q, new THREE.Vector3(k, k, k));
      w.p.mesh.setMatrixAt(w.p.index, this.m);
      w.p.mesh.instanceMatrix.addUpdateRange(w.p.index * 16, 16);
      w.p.mesh.instanceMatrix.needsUpdate = true;
      if (w.t >= 1) this.wilting.splice(i, 1);
    }
    for (let i = this.blooms.length - 1; i >= 0; i--) {
      if (this.time >= this.blooms[i].at) {
        this.onBloom(this.blooms[i].pos);
        this.blooms.splice(i, 1);
      }
    }
  }
}
