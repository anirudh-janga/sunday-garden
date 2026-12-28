import * as THREE from 'three';
import { photoSurface } from '../render/surface';
import { makeCanvas } from '../engine/env';
import { cullers, InstanceCuller } from '../render/cull';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createNoise2D } from '../core/noise';
import { createRng, lerp, smoothstep } from '../core/random';
import { addWind } from '../render/wind';
import type { Ground } from './ground';
import { CLEARING_RADIUS } from './ground';
import type { SeasonPalette } from './season';

/*
 * Procedural trees. Each species gets a handful of "archetypes": real branching wood
 * (trunk → limbs → twigs) with crowns built from many small leaf-cluster cards. Every tree in
 * the forest is an instance of an archetype with its own position, size, lean, yaw and colour,
 * so no two look alike, yet thousands of them render in a few draw calls.
 */

const UP = new THREE.Vector3(0, 1, 0);
const TREE_REF_HEIGHT = 10; // metres; wind height is measured against this
const NEAR_RADIUS = CLEARING_RADIUS + 12; // detailed trees (and shadows) inside this
const FOREST_RADIUS = 72;
const TREE_SWAY = 0.8; // how far crowns lean in a gust (scales the shared wind bend)

type Rng = () => number;
type Lod = 'near' | 'far';

interface Part {
  geometry: THREE.BufferGeometry;
  kind: 'wood' | 'leaf' | 'boughs';
}
interface Archetype {
  parts: Part[];
}

// --- Textures -------------------------------------------------------------------------------

/** A clump of little leaves, greyscale so each tree can tint it with its own colour. */
function leafClusterTexture(rng: Rng): THREE.CanvasTexture {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);
  const c = size / 2;
  for (let i = 0; i < 95; i++) {
    const a = rng() * Math.PI * 2;
    const r = Math.sqrt(rng()) * size * 0.36;
    const x = c + Math.cos(a) * r;
    const y = c + Math.sin(a) * r;
    const len = lerp(28, 44, rng());
    const wid = len * lerp(0.42, 0.55, rng());
    const rot = a + lerp(-0.6, 0.6, rng());
    const shade = Math.round(lerp(195, 255, rng()));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.beginPath();
    ctx.moveTo(-len / 2, 0);
    ctx.quadraticCurveTo(0, -wid, len / 2, 0);
    ctx.quadraticCurveTo(0, wid, -len / 2, 0);
    ctx.fill();
    ctx.strokeStyle = `rgba(0,0,0,0.1)`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-len / 2, 0);
    ctx.lineTo(len / 2, 0);
    ctx.stroke();
    ctx.restore();
  }
  return finishTexture(canvas);
}

function finishTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// --- Geometry builders ------------------------------------------------------------------------

/** A tapered wooden segment from a to b, with darker bark toward the base of the tree. */
function woodSegment(a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, radial = 6): THREE.BufferGeometry {
  const dir = b.clone().sub(a);
  const len = dir.length();
  const g = new THREE.CylinderGeometry(rb, ra, len, radial, 1, true);
  g.deleteAttribute('uv');
  g.translate(0, len / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()));
  g.translate(a.x, a.y, a.z);
  const pos = g.attributes.position;
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const v = lerp(0.62, 1.0, smoothstep(0, 4, pos.getY(i)));
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = v;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

/**
 * Leaf cards scattered around cluster centres. Normals point out from the crown's centre so
 * the whole crown shades like one soft, round volume; vertex colours darken the interior.
 */
function leafCards(rng: Rng, clusters: { center: THREE.Vector3; radius: number; count: number; size: number }[], crownCenter: THREE.Vector3, crownRadius: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const nrm: number[] = [];
  const uv: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const corner = new THREE.Vector3();
  const n = new THREE.Vector3();
  const corners = [[-0.5, -0.5, 0, 0], [0.5, -0.5, 1, 0], [0.5, 0.5, 1, 1], [-0.5, 0.5, 0, 1]];

  for (const cl of clusters) {
    for (let i = 0; i < cl.count; i++) {
      const center = randomInSphere(rng).multiplyScalar(cl.radius).add(cl.center);
      const size = cl.size * lerp(0.75, 1.25, rng());
      e.set(rng() * Math.PI * 2, rng() * Math.PI * 2, rng() * Math.PI * 2);
      q.setFromEuler(e);
      const tint = [lerp(0.92, 1.06, rng()), lerp(0.94, 1.06, rng()), lerp(0.9, 1.04, rng())];
      const base = pos.length / 3;
      for (const [cx, cy, u, v] of corners) {
        corner.set(cx * size, cy * size, 0).applyQuaternion(q).add(center);
        pos.push(corner.x, corner.y, corner.z);
        uv.push(u, v);
        n.copy(corner).sub(crownCenter);
        const d = Math.min(1, n.length() / crownRadius);
        n.y += crownRadius * 0.35;
        n.normalize();
        nrm.push(n.x, n.y, n.z);
        // Inner leaves sit in the crown's own shade; the top catches more light.
        const ao = lerp(0.62, 1.0, smoothstep(0.15, 0.95, d)) * lerp(0.85, 1.08, smoothstep(-crownRadius, crownRadius, corner.y - crownCenter.y));
        col.push(ao * tint[0], ao * tint[1], ao * tint[2]);
      }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

function randomInSphere(rng: Rng): THREE.Vector3 {
  const v = new THREE.Vector3();
  do v.set(rng() * 2 - 1, rng() * 2 - 1, rng() * 2 - 1);
  while (v.lengthSq() > 1);
  return v;
}

/** Rotate `dir` away from itself by `tilt` radians, around azimuth `az`. */
function tiltDir(dir: THREE.Vector3, tilt: number, az: number): THREE.Vector3 {
  const ref = Math.abs(dir.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : UP;
  const p1 = new THREE.Vector3().crossVectors(dir, ref).normalize();
  const p2 = new THREE.Vector3().crossVectors(dir, p1).normalize();
  const perp = p1.multiplyScalar(Math.cos(az)).add(p2.multiplyScalar(Math.sin(az)));
  return dir.clone().multiplyScalar(Math.cos(tilt)).add(perp.multiplyScalar(Math.sin(tilt))).normalize();
}

/** The dark dashes and scars on a birch's white bark, lying round the two lengths of its trunk. */
function birchMarks(low: THREE.BufferGeometry, high: THREE.BufferGeometry, seed: number): THREE.BufferGeometry {
  const own = createRng(Math.floor(seed * 1e6));
  const pos: number[] = [];
  const nrm: number[] = [];
  for (const [g, n] of [[low, 24], [high, 17]] as const) {
    // (Each length is an open tube: a ring of points at its top, then the same ring at its foot.)
    const P = g.attributes.position;
    const ring = P.count / 2;
    const v = (i: number) => new THREE.Vector3().fromBufferAttribute(P, i);
    const axis = (off: number) => { const c = new THREE.Vector3(); for (let i = 0; i < ring - 1; i++) c.add(v(off + i)); return c.divideScalar(ring - 1); };
    const [top, foot] = [axis(0), axis(ring)];
    for (let k = 0; k < n; k++) {
      const i = Math.floor(own() * (ring - 1));
      const t = own();
      const at = (u: number, w: number) => v(i).lerp(v(ring + i), w).lerp(v(i + 1).lerp(v(ring + i + 1), w), u);
      const [u0, u1] = [own() * 0.45, 0.6 + own() * 0.4];
      const mid = top.clone().lerp(foot, t);
      const lift = (p: THREE.Vector3) => p.addScaledVector(p.clone().sub(mid).normalize(), 0.006);
      const h = lerp(0.01, 0.045, own() * own());
      const [a, b, c, d] = [lift(at(u0, t)), lift(at((u0 + u1) / 2, t - h)), lift(at(u1, t)), lift(at((u0 + u1) / 2, t + h * 0.7))];
      const out = b.clone().sub(mid).setY(0).normalize();
      for (const q of [a, d, c, a, c, b]) {
        pos.push(q.x, q.y, q.z);
        nrm.push(out.x, out.y, out.z);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(pos.length).fill(0.13), 3));
  g.setIndex(Array.from({ length: pos.length / 3 }, (_, i) => i));
  return g;
}

interface BroadleafOpts {
  birch: boolean;
  lod: Lod;
}

function buildBroadleaf(rng: Rng, o: BroadleafOpts): Archetype {
  const wood: THREE.BufferGeometry[] = [];
  const tips: THREE.Vector3[] = [];
  const maxDepth = 2;
  const radial = o.lod === 'near' ? 6 : 4;

  const grow = (start: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number) => {
    // Two gently bent pieces per limb so branches never look like straight pipes.
    const bend = tiltDir(dir, lerp(0.05, 0.25, rng()), rng() * Math.PI * 2);
    bend.y += 0.12;
    bend.normalize();
    const mid = start.clone().addScaledVector(dir, len * 0.5);
    const end = mid.clone().addScaledVector(bend, len * 0.5);
    wood.push(woodSegment(start, mid, rad, rad * 0.82, radial), woodSegment(mid, end, rad * 0.82, rad * 0.66, radial));
    if (depth >= maxDepth) {
      tips.push(end);
      // Twigs: a couple of short sprigs carry leaves outward.
      if (o.lod === 'near' && !o.birch) {
        for (let k = 0; k < 2; k++) {
          const tw = tiltDir(bend, lerp(0.5, 0.9, rng()), rng() * Math.PI * 2);
          const twEnd = end.clone().addScaledVector(tw, len * 0.45);
          wood.push(woodSegment(end, twEnd, rad * 0.6, rad * 0.3, 4));
        }
      }
      return;
    }
    const children = depth === 0 ? (o.birch ? 3 : 3 + Math.floor(rng() * 2)) : 2 + Math.floor(rng() * 2);
    const az0 = rng() * Math.PI * 2;
    for (let i = 0; i < children; i++) {
      const az = az0 + (i / children) * Math.PI * 2 + lerp(-0.4, 0.4, rng());
      const tilt = o.birch ? lerp(0.3, 0.55, rng()) : depth === 0 ? lerp(0.55, 0.95, rng()) : lerp(0.45, 0.85, rng());
      const childDir = tiltDir(bend, tilt, az);
      childDir.y += 0.15;
      childDir.normalize();
      const from = end.clone().addScaledVector(bend, -len * 0.5 * lerp(0, 0.5, rng()));
      grow(from, childDir, len * lerp(0.6, 0.75, rng()), rad * 0.6, depth + 1);
    }
    // A leader carries on upward for a taller, natural silhouette.
    if (depth === 0) grow(end, tiltDir(bend, 0.15, rng() * 6), len * 0.7, rad * 0.65, depth + 1);
  };

  const trunkLen = o.birch ? lerp(4.2, 5.2, rng()) : lerp(2.6, 3.4, rng());
  const trunkRad = o.birch ? 0.17 : lerp(0.28, 0.36, rng());
  const lean = tiltDir(UP, lerp(0, 0.12, rng()), rng() * Math.PI * 2);
  grow(new THREE.Vector3(0, -0.2, 0), lean, trunkLen, trunkRad, 0);

  if (o.birch && o.lod === 'near') wood.push(birchMarks(wood[0], wood[1], trunkLen));

  const crownCenter = tips.reduce((acc, t) => acc.add(t), new THREE.Vector3()).divideScalar(tips.length);
  const crownRadius = Math.max(...tips.map((t) => t.distanceTo(crownCenter))) + 0.9;

  const near = o.lod === 'near';
  const perTip = near ? 7 : 3;
  const size = (o.birch ? 1.1 : 1.55) * (near ? 1 : 1.7);
  const clusters = tips
    .map((center) => {
      rng(); // (a draw that once thinned winter's leaves: kept, so the forest stays just as it was)
      return { center, radius: o.birch ? 0.9 : 1.25, count: perTip, size };
    });
  // Fill the heart of the crown so it never looks hollow from above.
  clusters.push({ center: crownCenter.clone().add(new THREE.Vector3(0, 0.3, 0)), radius: crownRadius * 0.55, count: near ? 18 : 7, size: size * 1.1 });

  const parts: Part[] = [{ geometry: mergeGeometries(wood), kind: 'wood' }];
  if (clusters.length) parts.push({ geometry: leafCards(rng, clusters, crownCenter, crownRadius), kind: 'leaf' });
  return { parts };
}

/**
 * A spruce: whorls of boughs up a straight trunk, each bough dipping and then lifting at its tip,
 * with sprays combed forward along both sides. A dark core keeps the light from shining through.
 */
function buildPine(rng: Rng, lod: Lod): Archetype {
  const near = lod === 'near';
  const height = lerp(8, 11, rng());
  const own = createRng(Math.floor(height * 1e6));
  // (As many draws as the older drawing took, so that every tree of the forest still stands where it stood.)
  for (let i = 0; i < (near ? 6 * 38 : 5 * 26); i++) rng();
  if (near) leafCards(rng, Array.from({ length: 36 }, () => ({ center: new THREE.Vector3(), radius: 0, count: 1, size: 0 })), new THREE.Vector3(), 1);

  const wood = [woodSegment(new THREE.Vector3(0, -0.2, 0), new THREE.Vector3(0, height * 0.95, 0), 0.26, 0.03, near ? 6 : 4)];
  const pos: number[] = [];
  const nrm: number[] = [];
  const col: number[] = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const tri = (p: THREE.Vector3[], n: THREE.Vector3, s: number[]) => {
    const flip = a.subVectors(p[1], p[0]).cross(b.subVectors(p[2], p[0])).dot(n) < 0;
    for (const i of flip ? [0, 2, 1] : [0, 1, 2]) {
      pos.push(p[i].x, p[i].y, p[i].z);
      nrm.push(n.x, n.y, n.z);
      // (New growth at the tips is a yellower green.)
      col.push(s[i] * (s[i] > 0.95 ? 1.06 : 1), s[i], s[i] * 0.92);
    }
  };
  const low = height * 0.09;
  const widest = height * lerp(0.25, 0.3, own());
  const reach = (y: number) => widest * Math.pow(Math.max(0, 1 - (y - low) / (height - low)), 0.88) * Math.min(1, 0.82 + ((y - low) / height) * 1.6) + 0.2;
  // The core.
  const sides = near ? 8 : 6;
  const core = (y: number, f: number, i: number) => {
    const az = (i / sides) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(az) * reach(y) * f, y, Math.sin(az) * reach(y) * f);
  };
  for (let i = 0; i < sides; i++) {
    const az = ((i + 0.5) / sides) * Math.PI * 2;
    const n = new THREE.Vector3(Math.cos(az), 0.4, Math.sin(az)).normalize();
    const [p, q] = [core(low + 0.35, 0.5, i), core(low + 0.35, 0.5, i + 1)];
    tri([p, q, new THREE.Vector3(0, height * 0.94, 0)], n, [0.34, 0.34, 0.42]);
  }
  const whorls = near ? 17 : 10;
  let turn = own() * 6;
  for (let w = 0; w < whorls; w++) {
    // Whorls crowd together toward the top.
    const f = Math.pow((w + 0.2) / whorls, 0.92);
    const y0 = lerp(low, height * 0.955, f);
    const n = near ? Math.round(lerp(9, 5, f)) : Math.round(lerp(7, 4, f));
    turn += 0.7 + own();
    for (let i = 0; i < n; i++) {
      const az = turn + ((i + (own() - 0.5) * 0.5) / n) * Math.PI * 2;
      const L = reach(y0) * lerp(0.82, 1.14, own());
      const out = new THREE.Vector3(Math.cos(az), 0, Math.sin(az));
      const side = new THREE.Vector3(-out.z, 0, out.x);
      const y = y0 + (own() - 0.5) * 0.25;
      const dip = lerp(0.5, 0.05, f) * lerp(0.8, 1.2, own());
      const spine = (t: number) => out.clone().multiplyScalar(L * t).setY(y + L * (-dip * t + 0.42 * dip * t * t * t) + (1 - t) * 0.1);
      const up = new THREE.Vector3(out.x * 0.55, 1, out.z * 0.55).normalize();
      const shade = (t: number) => lerp(0.4, 1.04, Math.pow(t, 1.1)) * lerp(0.92, 1.06, f);
      const rows = near ? 4 : 1;
      for (let j = 0; j < rows; j++) {
        const t = near ? 0.22 + j * 0.18 : 0.42;
        const wid = (near ? 0.36 : 0.44) * L * (1.12 - t * 0.7);
        for (const s of [-1, 1]) {
          const tip = spine(Math.min(0.98, t + (near ? 0.24 : 0.3))).addScaledVector(side, s * wid * lerp(0.85, 1.15, own()));
          tip.y -= wid * 0.28;
          tri([spine(t - 0.13), tip, spine(t + 0.13)], up.clone().addScaledVector(side, s * 0.45).normalize(), [shade(t - 0.13), shade(Math.min(1, t + 0.3)), shade(t + 0.1)]);
        }
      }
      const e = spine(near ? 0.62 : 0.4);
      const wd = L * (near ? 0.1 : 0.16);
      tri([e.clone().addScaledVector(side, -wd), spine(1.04), e.clone().addScaledVector(side, wd)], up, [shade(0.6), 1.12, shade(0.6)]);
    }
  }
  // The leading shoot.
  for (let i = 0; i < 3; i++) {
    const az = i * 2.1;
    const s = new THREE.Vector3(Math.cos(az), 0, Math.sin(az));
    tri([s.clone().multiplyScalar(0.09).setY(height * 0.93), s.clone().multiplyScalar(-0.05).setY(height * 0.93), new THREE.Vector3(0, height * 1.005, 0)], new THREE.Vector3(-s.z, 0.3, s.x).normalize(), [0.8, 0.8, 1.1]);
  }
  const boughs = new THREE.BufferGeometry();
  boughs.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  boughs.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  boughs.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return { parts: [{ geometry: mergeGeometries(wood), kind: 'wood' }, { geometry: boughs, kind: 'boughs' }] };
}

function buildBush(rng: Rng): Archetype {
  // (Its old shape is still drawn, and thrown away, so the forest stands where it always has.)
  const spent = [];
  for (let i = 0; i < 4; i++) spent.push({ center: new THREE.Vector3(rng() * Math.PI * 2, rng(), 0), radius: 0.45, count: 4, size: 0.85 });
  leafCards(rng, spent, new THREE.Vector3(0, 0.3, 0), 1.2);
  const own = createRng(Math.floor(spent[0].center.y * 1e6));
  // A low dome of leaves, thick to the ground, a little lopsided.
  const clusters = [{ center: new THREE.Vector3(0, 0.55, 0), radius: 0.35, count: 6, size: 0.9 }];
  const turn = own() * Math.PI * 2;
  for (let i = 0; i < 6; i++) {
    const a = turn + ((i + own() * 0.6) / 6) * Math.PI * 2;
    clusters.push({ center: new THREE.Vector3(Math.cos(a) * 0.5, lerp(0.25, 0.55, own()), Math.sin(a) * 0.5), radius: 0.32, count: 5, size: 0.75 });
  }
  return { parts: [{ geometry: leafCards(own, clusters, new THREE.Vector3(0, 0.3, 0), 1.2), kind: 'leaf' }] };
}

// --- Materials --------------------------------------------------------------------------------

function foliageMaterial(map: THREE.Texture): THREE.MeshLambertMaterial {
  const mat = new THREE.MeshLambertMaterial({
    map,
    vertexColors: true,
    alphaTest: 0.45,
    alphaToCoverage: true,
    side: THREE.DoubleSide,
  });
  addWind(
    mat,
    `clamp(position.y / ${TREE_REF_HEIGHT.toFixed(1)}, 0.0, 1.0)`,
    (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        /* glsl */ `#include <begin_vertex>
        // Leaves shimmer on their own, more as the wind picks up.
        float leafPhase = position.x * 2.3 + position.z * 1.9 + position.y * 1.3;
        transformed += objectNormal * sin(uWindTime * 3.0 + leafPhase) * 0.035 * (0.35 + uWindEnvelope);`,
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        // Keep the crown's soft spherical normals on both faces of every card.
        '#include <normal_fragment_begin>\nnormal = normalize(vNormal);',
      ).replace(
        '#include <color_fragment>',
        // Light glows through thin leaves a little, so crowns stay luminous, never muddy.
        '#include <color_fragment>\ndiffuseColor.rgb *= 1.18;',
      );
    },
    TREE_SWAY,
    TREE_REF_HEIGHT,
  );
  return mat;
}

function woodMaterial(): THREE.MeshLambertMaterial {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  addWind(mat, `clamp(position.y / ${TREE_REF_HEIGHT.toFixed(1)}, 0.0, 1.0)`, undefined, TREE_SWAY, TREE_REF_HEIGHT);
  photoSurface(mat, 'bark');
  return mat;
}

function boughMaterial(): THREE.MeshLambertMaterial {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  addWind(mat, `clamp(position.y / ${TREE_REF_HEIGHT.toFixed(1)}, 0.0, 1.0)`, undefined, TREE_SWAY, TREE_REF_HEIGHT);
  return mat;
}

export type TreeKind = 'broadleaf' | 'birch' | 'pine' | 'bush';
export const BARK: Record<TreeKind, string> = { broadleaf: '#6e4c34', birch: '#ece5da', pine: '#5a3e2c', bush: '#000' };

/** One tree on its own, built just as the forest builds its own (for the catalogue). */
export function oneTree(kind: TreeKind, seed: number, foliage: string, lod: Lod = 'near'): THREE.Group {
  const rng = createRng(seed);
  const arch = kind === 'pine' ? buildPine(rng, lod) : kind === 'bush' ? buildBush(rng) : buildBroadleaf(rng, { birch: kind === 'birch', lod });
  const mats = { wood: woodMaterial, leaf: () => foliageMaterial(leafClusterTexture(rng)), boughs: boughMaterial };
  const group = new THREE.Group();
  for (const part of arch.parts) {
    // (Instanced, as in the forest: the wind bends each instance about its own foot.)
    const mesh = new THREE.InstancedMesh(part.geometry, mats[part.kind](), 1);
    mesh.setMatrixAt(0, new THREE.Matrix4());
    mesh.setColorAt(0, new THREE.Color(part.kind === 'wood' ? BARK[kind] : foliage));
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}

// --- Forest -----------------------------------------------------------------------------------

interface Species {
  archetypes: Archetype[];
  /** Colours for the leafy parts of each instance. */
  foliage: THREE.Color[];
  bark: THREE.Color;
}

class InstanceSet {
  readonly matrices: THREE.Matrix4[] = [];
  readonly foliage: THREE.Color[] = [];
}

/**
 * A dense, layered forest wrapping the clearing: broadleaf trees and birches in seasonal
 * colours, dark firs for contrast, and a soft fringe of bushes where meadow meets forest.
 */
export function createForest(ground: Ground, palette: SeasonPalette, seed: number, avoid: (x: number, z: number) => boolean): THREE.Group {
  const rng = createRng(seed);
  const canopy = palette.canopy.map((c) => new THREE.Color(c));
  const pine = palette.pine.map((c) => new THREE.Color(c));

  const build = (lod: Lod) => ({
    broadleaf: { archetypes: Array.from({ length: lod === 'near' ? 6 : 4 }, () => buildBroadleaf(rng, { birch: false, lod })), foliage: canopy, bark: new THREE.Color(BARK.broadleaf) },
    birch: { archetypes: Array.from({ length: 3 }, () => buildBroadleaf(rng, { birch: true, lod })), foliage: canopy, bark: new THREE.Color(BARK.birch) },
    pine: { archetypes: Array.from({ length: 4 }, () => buildPine(rng, lod)), foliage: pine, bark: new THREE.Color(BARK.pine) },
  });
  const speciesByLod: Record<Lod, Record<string, Species>> = { near: build('near'), far: build('far') };
  const bushes: Species = { archetypes: Array.from({ length: 4 }, () => buildBush(rng)), foliage: canopy, bark: new THREE.Color('#000') };

  // instances[lod][species][archetype]
  const sets = new Map<Species, InstanceSet[]>();
  const setFor = (sp: Species, a: number) => {
    if (!sets.has(sp)) sets.set(sp, sp.archetypes.map(() => new InstanceSet()));
    return sets.get(sp)![a];
  };

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const s = new THREE.Vector3();
  const p = new THREE.Vector3();
  // Neighbouring trees share hues, so the forest reads as calm patches of colour, not confetti.
  const hueField = createNoise2D(seed + 5);
  const pickColor = (list: THREE.Color[], x: number, z: number) => {
    const n = hueField(x * 0.035, z * 0.035) * 0.5 + 0.5;
    const i = rng() < 0.8 ? Math.min(list.length - 1, Math.floor(n * list.length)) : Math.floor(rng() * list.length);
    return list[i];
  };
  const addInstance = (sp: Species, x: number, z: number, scale: number, colorJitter = 1) => {
    const a = Math.floor(rng() * sp.archetypes.length);
    p.set(x, ground.heightAt(x, z), z);
    e.set(lerp(-0.05, 0.05, rng()), rng() * Math.PI * 2, lerp(-0.05, 0.05, rng()));
    q.setFromEuler(e);
    s.setScalar(scale);
    m.compose(p, q, s);
    const set = setFor(sp, a);
    set.matrices.push(m.clone());
    const c = pickColor(sp.foliage, x, z).clone();
    set.foliage.push(c.offsetHSL((rng() - 0.5) * 0.02, 0, (rng() - 0.5) * 0.05 * colorJitter));
  };

  const spacing = 4.1;
  for (let gx = -FOREST_RADIUS; gx <= FOREST_RADIUS; gx += spacing) {
    for (let gz = -FOREST_RADIUS; gz <= FOREST_RADIUS; gz += spacing) {
      const x = gx + (rng() - 0.5) * spacing * 0.95;
      const z = gz + (rng() - 0.5) * spacing * 0.95;
      const r = Math.hypot(x, z);
      if (r > FOREST_RADIUS) continue;
      const f = ground.forestness(x, z);
      if (f < 0.8 || avoid(x, z)) continue;
      const lod: Lod = r < NEAR_RADIUS ? 'near' : 'far';
      const sp = speciesByLod[lod];
      // The forest steps down toward the meadow: smaller trees at the edge.
      const edge = lerp(0.72, 1.0, Math.min(1, (f - 0.8) * 5));
      const roll = rng();
      const species = roll < 0.28 ? sp.pine : roll < 0.4 ? sp.birch : sp.broadleaf;
      addInstance(species, x, z, edge * lerp(0.85, 1.2, rng()));
    }
  }

  // A soft fringe of bushes where meadow meets forest.
  for (let i = 0; i < 300; i++) {
    const a = rng() * Math.PI * 2;
    const r = ground.clearingRadius(a) + lerp(0.0, 3.5, rng());
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (avoid(x, z)) continue;
    addInstance(bushes, x, z, lerp(0.8, 1.5, rng()));
  }

  // Build one InstancedMesh per archetype part.
  const group = new THREE.Group();
  const leafTex = leafClusterTexture(rng);
  const mats = {
    wood: woodMaterial(),
    leaf: foliageMaterial(leafTex),
    boughs: boughMaterial(),
  };
  for (const [sp, perArchetype] of sets) {
    const isNear = sp === bushes || Object.values(speciesByLod.near).includes(sp);
    sp.archetypes.forEach((arch, a) => {
      const inst = perArchetype[a];
      if (!inst.matrices.length) return;
      const meshes: THREE.InstancedMesh[] = [];
      const leafy: THREE.InstancedMesh[] = [];
      for (const part of arch.parts) {
        const mesh = new THREE.InstancedMesh(part.geometry, mats[part.kind], inst.matrices.length);
        inst.matrices.forEach((mat, i) => {
          mesh.setMatrixAt(i, mat);
          mesh.setColorAt(i, part.kind === 'wood' ? sp.bark : inst.foliage[i]);
        });
        // The leafy parts all take the same colours, so they share one colour buffer.
        if (part.kind !== 'wood') {
          if (leafy.length) mesh.instanceColor = leafy[0].instanceColor;
          leafy.push(mesh);
        }
        mesh.castShadow = isNear;
        mesh.receiveShadow = true;
        meshes.push(mesh);
        group.add(mesh);
      }
      // Only the trees in view are drawn.
      cullers.push(new InstanceCuller(meshes, inst.matrices.length, inst.matrices.length, leafy.slice(0, 1)));
    });
  }
  return group;
}
