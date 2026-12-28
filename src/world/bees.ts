import { drawnTurn, figure, swing } from '../core/movement';
import * as THREE from 'three';
import { rehearse } from '../render/warm';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { blade, limb, loft, pane, tinted } from './loft';
import { createRng, lerp } from '../core/random';

/** Storybook scale: real bees would be invisible specks from the garden camera. */
const BEE_SCALE = 5.5;
const MAX_BEES = 3;

interface BeeKind {
  name: string;
  length: number; // body length, metres (before BEE_SCALE)
  girth: number; // body width relative to length
  /** The furry thorax, the face, and the abdomen from its waist to its tip. */
  fur: string;
  collar?: string;
  face: string;
  bands: [until: number, color: string][];
  wing: string;
  speed: number; // m/s
  hover: [number, number]; // seconds spent on each flower
}

export const KINDS: BeeKind[] = [
  { name: 'honeybee', length: 0.016, girth: 0.36, fur: '#a87a3c', face: '#4a3420', bands: [[0.16, '#d0923c'], [0.28, '#3a2616'], [0.42, '#d0923c'], [0.52, '#3a2616'], [0.66, '#c08434'], [0.76, '#33210f'], [0.86, '#9a6a2c'], [1, '#2a1b0e']], wing: '#ecdcc0', speed: 1.5, hover: [1.2, 2.6] },
  { name: 'bumblebee', length: 0.022, girth: 0.56, fur: '#1c1815', collar: '#e8b41e', face: '#1c1815', bands: [[0.16, '#1c1815'], [0.36, '#e8b41e'], [0.72, '#1c1815'], [1, '#f4efe4']], wing: '#cfc4b4', speed: 1.0, hover: [2.2, 4.5] },
  { name: 'mason bee', length: 0.013, girth: 0.44, fur: '#a8814e', face: '#d8c49c', bands: [[0.14, '#5a3018'], [0.62, '#c06a2c'], [0.84, '#8a4420'], [1, '#2a1a14']], wing: '#d8c8ac', speed: 1.7, hover: [1.0, 2.2] },
];

/** A little bee: a banded abdomen, a furry thorax, a head with feelers, six legs, and two pairs of glassy wings. */
export function buildBee(kind: BeeKind): { group: THREE.Group; wings: THREE.Mesh[] } {
  const group = new THREE.Group();
  const L = kind.length;
  const w = kind.girth * L * 0.5;
  const band = (t: number) => kind.bands.find(([until]) => t < until)?.[1] ?? kind.bands[kind.bands.length - 1][1];
  const black = '#1a1512';
  const parts = [
    // From the waist back to a blunt tip, drooping a little.
    loft([[-0.02 * L, 0, w * 0.4, w * 0.4], [-0.14 * L, 0, w * 0.92, w * 0.88], [-0.3 * L, -0.01 * L, w, w * 0.94], [-0.46 * L, -0.035 * L, w * 0.7, w * 0.64], [-0.57 * L, -0.06 * L, w * 0.08, w * 0.08]], (s) => band(s.t), { sides: 12, detail: 5 }),
    loft([[-0.06 * L, 0.01 * L, w * 0.3, w * 0.3], [0.03 * L, 0.03 * L, w * 0.88, w * 0.9], [0.14 * L, 0.03 * L, w * 0.92, w * 0.94], [0.25 * L, 0.005 * L, w * 0.42, w * 0.42]], (s) => (kind.collar && s.t > 0.7 && s.t < 0.92 ? kind.collar : kind.fur), { sides: 12, detail: 3 }),
    loft([[0.2 * L, 0, w * 0.5, w * 0.5], [0.29 * L, -0.005 * L, w * 0.6, w * 0.56], [0.36 * L, -0.03 * L, w * 0.46, w * 0.5], [0.4 * L, -0.06 * L, w * 0.02, w * 0.02]], (s) => (s.t > 0.55 ? kind.face : black), { sides: 10, detail: 2 }),
    ...[-1, 1].flatMap((s) => [
      tinted(new THREE.SphereGeometry(w * 0.26, 7, 5).scale(0.7, 1.35, 1).translate(s * w * 0.5, 0, 0.32 * L), '#0d0a08'),
      ...limb([[s * w * 0.18, w * 0.3, 0.37 * L], [s * w * 0.4, w * 0.62, 0.45 * L], [s * w * 0.62, w * 0.3, 0.56 * L]], 0.012 * L, 0.01 * L, black, 3),
      ...[0.2, 0.08, -0.03].flatMap((z, i) => limb([[s * w * 0.5, -w * 0.6, z * L], [s * w * 1.25, -w * 0.72, (z + (i - 0.8) * -0.07) * L], [s * w * 1.15, -w * 1.6, (z + (i - 0.8) * -0.16) * L]], 0.024 * L, 0.012 * L, kind.name === 'honeybee' && i === 2 ? '#8a5a28' : black, 3)),
    ]),
  ];
  group.add(new THREE.Mesh(mergeGeometries(parts), new THREE.MeshLambertMaterial({ vertexColors: true })));

  // A long forewing and a short hindwing, swept back.
  const wing = pane([
    { points: blade(L * 0.68, L * 0.22, { at: 0.68, sweep: -L * 0.14 }), color: kind.wing, alpha: 0.5 },
    { points: blade(L * 0.44, L * 0.17, { at: 0.6, sweep: -L * 0.26 }), color: kind.wing, alpha: 0.42, y: -L * 0.008 },
    { points: [[0, 0], [L * 0.3, L * 0.07], [L * 0.6, L * 0.018], [L * 0.3, L * 0.05]], color: '#5a4630', alpha: 0.8, y: L * 0.004 },
  ]);
  const wingMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const wings: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Mesh(side < 0 ? wing.clone().scale(1, 1, -1) : wing, wingMat);
    pivot.position.set(side * w * 0.3, w * 0.95 + L * 0.02, L * 0.12);
    if (side < 0) pivot.rotation.y = Math.PI; // mirror to the other side
    group.add(pivot);
    wings.push(pivot);
  }
  group.scale.setScalar(BEE_SCALE);
  return { group, wings };
}

interface Bee {
  kind: BeeKind;
  group: THREE.Group;
  wings: THREE.Mesh[];
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  target: THREE.Vector3;
  state: 'flying' | 'hovering' | 'leaving';
  hoverLeft: number;
  phase: number;
}

/**
 * Bees busy among the blooms: honeybees, fat fuzzy bumblebees and little mason bees. Each
 * bobs from flower to open flower, hovers a while, moves on; now and then one wanders off into
 * the woods and another arrives. More flowers attract more bees.
 */
export class Bees {
  readonly group = new THREE.Group();
  private readonly bees: Bee[] = [];
  private readonly rng = createRng(909);
  private time = 0;
  private spawnIn = 2;
  /** How active they are right now (0 at night or in heavy rain … 1), set from the time and weather. */
  activity = 1;


  constructor(
    private readonly openBlooms: () => THREE.Vector3[],
    private readonly edgePoint: (angle: number) => THREE.Vector3,
  ) {
    this.group.add(rehearse(buildBee(KINDS[0]).group));
  }

  /** How loud the buzz should be for a listener at `ear` (0 when no bee is close), and its pitch: the beat of that bee's wings. */
  buzzNear(ear: THREE.Vector3): { level: number; pitch: number } {
    let level = 0;
    let pitch = 190;
    for (const b of this.bees) {
      const l = Math.max(0, 1 - b.pos.distanceTo(ear) / 7);
      if (l > level) {
        level = l;
        pitch = figure('bee', `beat:${b.kind.name}`);
      }
    }
    return { level: level * level, pitch };
  }

  private pickBloom(near: THREE.Vector3 | null, blooms: THREE.Vector3[]): THREE.Vector3 | null {
    if (!blooms.length) return null;
    if (!near) return blooms[Math.floor(this.rng() * blooms.length)];
    // Prefer a flower close by, like a real forager working a patch.
    let best: THREE.Vector3 | null = null;
    let bestScore = Infinity;
    for (let i = 0; i < 12; i++) {
      const c = blooms[Math.floor(this.rng() * blooms.length)];
      const d = c.distanceTo(near);
      if (d < 0.15) continue;
      const score = d + this.rng() * 0.8;
      if (score < bestScore) {
        bestScore = score;
        best = c;
      }
    }
    return best;
  }

  private spawn(blooms: THREE.Vector3[]) {
    const kind = KINDS[Math.floor(this.rng() * KINDS.length)];
    const { group, wings } = buildBee(kind);
    const start = this.edgePoint(this.rng() * Math.PI * 2);
    const target = this.pickBloom(null, blooms)!.clone();
    const bee: Bee = { kind, group, wings, pos: start.clone(), vel: new THREE.Vector3(), target, state: 'flying', hoverLeft: 0, phase: this.rng() * 100 };
    group.position.copy(start);
    this.group.add(group);
    this.bees.push(bee);
  }

  update(dt: number) {
    this.time += dt;
    const blooms = this.openBlooms();
    // About one bee per 25 open blooms, up to eight.
    const want = blooms.length ? Math.floor(Math.min(MAX_BEES, 1 + Math.floor(blooms.length / 80)) * this.activity + 0.3) : 0;
    this.spawnIn -= dt;
    if (this.bees.length < want && this.spawnIn <= 0) {
      this.spawn(blooms);
      this.spawnIn = lerp(1.5, 5, this.rng());
    }

    for (let i = this.bees.length - 1; i >= 0; i--) {
      const b = this.bees[i];
      const t = this.time + b.phase;

      if (b.state === 'hovering') {
        b.hoverLeft -= dt;
        // Tiny, busy hovering over the bloom.
        const wob = new THREE.Vector3(Math.sin(t * 7.1) * 0.012, Math.sin(t * 9.3) * 0.01 + 0.015, Math.cos(t * 6.3) * 0.012);
        b.pos.lerp(b.target.clone().add(wob), 1 - Math.exp(-dt * 8));
        b.group.rotation.y += dt * Math.sin(t * 0.7) * 0.8;
        if (b.hoverLeft <= 0) {
          if (this.rng() < 0.12 || this.bees.length > want) {
            b.state = 'leaving';
            b.target = this.edgePoint(this.rng() * Math.PI * 2).add(new THREE.Vector3(0, 3, 0));
          } else {
            const next = this.pickBloom(b.pos, blooms);
            if (next) {
              b.target = next.clone();
              b.state = 'flying';
            } else b.hoverLeft = 1;
          }
        }
      } else {
        // Fly with a lazy, bobbing wander toward the target, slowing to arrive.
        const to = b.target.clone().sub(b.pos);
        const dist = to.length();
        const speed = b.kind.speed * Math.min(1, dist / 0.5 + 0.25);
        const desired = to.normalize().multiplyScalar(speed);
        desired.x += Math.sin(t * 2.3) * 0.35;
        desired.z += Math.cos(t * 1.9) * 0.35;
        desired.y += Math.sin(t * 3.1) * 0.25 + (dist > 1 ? 0.25 : 0); // lift a little between flowers
        b.vel.lerp(desired, 1 - Math.exp(-dt * 3));
        b.pos.addScaledVector(b.vel, dt);
        if (b.vel.lengthSq() > 0.001) b.group.rotation.y = Math.atan2(b.vel.x, b.vel.z);
        if (b.state === 'flying' && dist < 0.07) {
          b.state = 'hovering';
          b.hoverLeft = lerp(b.kind.hover[0], b.kind.hover[1], this.rng());
        } else if (b.state === 'leaving' && dist < 0.5) {
          this.group.remove(b.group);
          this.bees.splice(i, 1);
          continue;
        }
      }

      b.group.position.copy(b.pos);
      // Wings beat far faster than the frame rate: the flicker reads as a soft blur.
      const beat = Math.sin(this.time * drawnTurn(figure('bee', `beat:${b.kind.name}`)) + b.phase) * swing(figure('bee', `stroke:${b.kind.name}`));
      // (The second wing is the first turned half round, so the same angle mirrors it.)
      b.wings[0].rotation.z = beat;
      b.wings[1].rotation.z = beat;
    }
  }
}
