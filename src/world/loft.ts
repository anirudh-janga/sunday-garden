import * as THREE from 'three';

/** One ring of a lofted body: how far along (z), how high its middle is, and its half width and half height. */
export type Ring = [z: number, y: number, rx: number, ry: number];
/** Where a facet is: its middle, how far along the body (0 at the first ring, 1 at the last), and round it (0 to the right, a quarter turn at the top). */
export interface Spot { x: number; y: number; z: number; t: number; a: number }

const shades = new Map<string, THREE.Color>();
const hue = (c: string | THREE.Color) => (typeof c === 'string' ? (shades.get(c) ?? shades.set(c, new THREE.Color(c)).get(c)!) : c);

/**
 * A smooth body drawn through rings from tail to nose. Each facet is coloured whole, so that
 * markings (a cheek, a wing bar, a stripe) have clean edges, like feathers or fur, and don't smear.
 */
export function loft(rings: Ring[], color: (s: Spot) => string | THREE.Color, o: { sides?: number; detail?: number; soft?: boolean } = {}): THREE.BufferGeometry {
  const sides = o.sides ?? 12;
  const detail = o.detail ?? 3;
  // Smoothly through the rings (a Catmull-Rom curve in each measure).
  const all: Ring[] = [];
  const at = (i: number) => rings[Math.max(0, Math.min(rings.length - 1, i))];
  for (let i = 0; i + 1 < rings.length; i++)
    for (let d = 0; d < detail; d++) {
      const u = d / detail;
      all.push(
        [0, 1, 2, 3].map((k) => {
          const [p0, p1, p2, p3] = [at(i - 1)[k], at(i)[k], at(i + 1)[k], at(i + 2)[k]];
          const v = 0.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u);
          return k > 1 ? Math.max(0.00002, v) : v;
        }) as Ring,
      );
    }
  all.push(rings[rings.length - 1]);
  // (Rings may run either way along the body; its skin always faces out.)
  const out = rings[rings.length - 1][0] >= rings[0][0];
  const pos: number[] = [];
  const idx: number[] = [];
  const cols: THREE.Color[] = [];
  for (const [z, y, rx, ry] of all) for (let s = 0; s < sides; s++) pos.push(Math.cos((s / sides) * Math.PI * 2) * rx, y + Math.sin((s / sides) * Math.PI * 2) * ry, z);
  for (let i = 0; i + 1 < all.length; i++)
    for (let s = 0; s < sides; s++) {
      const [a, b] = [i * sides + s, i * sides + ((s + 1) % sides)];
      const [c, d] = [a + sides, b + sides];
      if (out) idx.push(a, b, d, a, d, c);
      else idx.push(a, d, b, a, c, d);
      const mid = (k: number) => (pos[a * 3 + k] + pos[b * 3 + k] + pos[c * 3 + k] + pos[d * 3 + k]) / 4;
      const col = hue(color({ x: mid(0), y: mid(1), z: mid(2), t: (i + 0.5) / (all.length - 1), a: ((s + 0.5) / sides) * Math.PI * 2 }));
      cols.push(col, col);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (o.soft) {
    // Fur and feathers: colours melt into one another. Each corner takes the average of a few spots round it.
    const n = all.length;
    const col = new Float32Array(n * sides * 3);
    const [sum, near] = [new THREE.Color(), [[0, 0], [0.33, 0.33], [-0.33, 0.33], [0.33, -0.33], [-0.33, -0.33]]];
    for (let i = 0; i < n; i++)
      for (let s = 0; s < sides; s++) {
        sum.setRGB(0, 0, 0);
        for (const [di, ds] of near) {
          const f = Math.max(0, Math.min(n - 1, i + di));
          const [lo, hi, u] = [all[Math.floor(f)], all[Math.ceil(f)], f % 1];
          const m = (k: number) => lo[k] + (hi[k] - lo[k]) * u;
          const a = ((s + ds + sides) % sides / sides) * Math.PI * 2;
          sum.add(hue(color({ x: Math.cos(a) * m(2), y: m(1) + Math.sin(a) * m(3), z: m(0), t: f / (n - 1), a })));
        }
        sum.multiplyScalar(1 / near.length).toArray(col, (i * sides + s) * 3);
      }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g.toNonIndexed();
  }
  const flat = g.toNonIndexed();
  const col = new Float32Array(cols.length * 9);
  cols.forEach((c, i) => { for (let v = 0; v < 3; v++) col.set([c.r, c.g, c.b], i * 9 + v * 3); });
  flat.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return flat;
}

/** Any ready-made shape in one colour (or one per facet), ready to be merged with the rest. */
export function tinted(g: THREE.BufferGeometry, color: string | THREE.Color | ((s: Spot) => string | THREE.Color)): THREE.BufferGeometry {
  const out = g.index ? g.toNonIndexed() : g;
  if (out.attributes.uv) out.deleteAttribute('uv');
  const p = out.attributes.position;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i += 3) {
    const mid = (k: 'getX' | 'getY' | 'getZ') => (p[k](i) + p[k](i + 1) + p[k](i + 2)) / 3;
    const c = hue(typeof color === 'function' ? color({ x: mid('getX'), y: mid('getY'), z: mid('getZ'), t: 0, a: 0 }) : color);
    for (let v = 0; v < 3; v++) col.set([c.r, c.g, c.b], (i + v) * 3);
  }
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return out;
}

/** A thin limb (a leg, a feeler) through a few points. */
export function limb(points: [number, number, number][], r0: number, r1: number, color: string, sides = 4): THREE.BufferGeometry[] {
  return points.slice(1).map((p, i) => {
    const [a, b] = [new THREE.Vector3(...points[i]), new THREE.Vector3(...p)];
    const f = (t: number) => r0 + ((r1 - r0) * t) / (points.length - 1);
    const len = a.distanceTo(b);
    const g = new THREE.CylinderGeometry(f(i + 1), f(i), len, sides, 1, true).translate(0, len / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())).translate(a.x, a.y, a.z);
    return tinted(g, color);
  });
}
export const ball = (r: number, x: number, y: number, z: number, color: string, w = 7, h = 5) => tinted(new THREE.SphereGeometry(r, w, h).translate(x, y, z), color);

/** A flat, see-through wing (lying in x and z, hinged at the origin), its outline given from the hinge round; panes and marks may differ in colour and in how clear they are. */
export function pane(outlines: { points: [number, number][]; color: string; alpha: number; y?: number }[]): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  for (const { points, color, alpha, y } of outlines) {
    const c = hue(color);
    const pts = points.map(([x, z]) => new THREE.Vector2(x, z));
    for (const tri of THREE.ShapeUtils.triangulateShape(pts, []))
      for (const i of tri) {
        pos.push(pts[i].x, y ?? 0, pts[i].y);
        col.push(c.r, c.g, c.b, alpha);
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  g.computeVertexNormals();
  return g;
}
/** The outline of a long rounded wing: `n` points round it, widest at `at` of its length. */
export const blade = (len: number, wid: number, o: { at?: number; sweep?: number; n?: number } = {}): [number, number][] => {
  const n = o.n ?? 7;
  const half = (t: number) => Math.pow(Math.sin(Math.PI * Math.pow(t, Math.log(0.5) / Math.log(o.at ?? 0.6))), 0.7) * wid * 0.5;
  const z = (t: number) => (o.sweep ?? 0) * t * t;
  const out: [number, number][] = [[0, 0]];
  for (let i = 1; i < n; i++) out.push([(i / n) * len, z(i / n) + half(i / n)]);
  out.push([len, z(1)]);
  for (let i = n - 1; i > 0; i--) out.push([(i / n) * len, z(i / n) - half(i / n)]);
  return out;
};

/**
 * A thin feathered or finned vane lying flat, `len` long out along x, its front and back edges given for each step
 * `u` along it. Painted in little cells, so bars and tips have clean edges. `lift` bends it up or down along its length.
 */
export function vane(o: { len: number; lead: (u: number) => number; trail: (u: number) => number; color: (u: number, v: number) => string; nx?: number; nz?: number; lift?: (u: number, v: number) => number }): THREE.BufferGeometry {
  const [nx, nz] = [o.nx ?? 12, o.nz ?? 4];
  const pos: number[] = [];
  const idx: number[] = [];
  const cols: THREE.Color[] = [];
  for (let i = 0; i <= nx; i++)
    for (let j = 0; j <= nz; j++) {
      const [u, v] = [i / nx, j / nz];
      pos.push(u * o.len, o.lift?.(u, v) ?? 0, o.trail(u) + (o.lead(u) - o.trail(u)) * v);
      if (i === nx || j === nz) continue;
      const a = i * (nz + 1) + j;
      idx.push(a, a + 1, a + nz + 2, a, a + nz + 2, a + nz + 1);
      const c = hue(o.color(u + 0.5 / nx, v + 0.5 / nz));
      cols.push(c, c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const flat = g.toNonIndexed();
  const col = new Float32Array(cols.length * 9);
  cols.forEach((c, i) => { for (let v = 0; v < 3; v++) col.set([c.r, c.g, c.b], i * 9 + v * 3); });
  flat.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return flat;
}

/** Fold a bird's wing back along its flank (`fold` 1), leading edge down, or open it out (0), raised by `up`. */
export function foldWing(pivot: THREE.Object3D, side: number, fold: number, up = 0) {
  pivot.rotation.set(1.12 * fold, side * 1.46 * fold, side * (up - 0.16 * fold), 'YZX');
}
/** A steady speckle: true for about `share` of the spots it's asked about. */
export const speckle = (x: number, y: number, z: number, share: number) => {
  const n = Math.sin(x * 1271.3 + y * 3117.7 + z * 2741.1) * 43758.5453;
  return n - Math.floor(n) < share;
};
