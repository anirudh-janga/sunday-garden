import { drawnTurn, figure, songbirdBeat, TAU } from '../core/movement';
import * as THREE from 'three';
import { photoSurface } from '../render/surface';
import { rehearse } from '../render/warm';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ball, foldWing, limb, loft, tinted, vane, type Spot } from './loft';
import { createRng, lerp } from '../core/random';

/** Somewhere a bird can sit: a fence post, a hedge top, the cottage ridge, a birdhouse roof, the lawn. */
export interface Perch {
  pos: THREE.Vector3;
  /** Which way the perch runs (birds sit across a ridge or rail, facing either side). */
  yaw: number;
  /** False once the thing it's on has gone (erased, rebuilt). */
  alive: () => boolean;
  /** On the ground: the bird hops about and pecks. */
  ground?: boolean;
}

interface Kind {
  name: string;
  size: number;
  beak: string;
  /** How long and how deep its beak is (a finch's is a stout cone, a tit's a tiny point). */
  bill: [len: number, deep: number];
  legs: string;
  tail: number;
  /** Its colours by place: on the head (measured from the head's middle), the body, the wing and the tail. */
  head: (s: Spot) => string;
  body: (s: Spot) => string;
  wing: (u: number, v: number) => string;
  tailOf: (v: number) => string;
  ring?: string;
}
/** How far up a body a spot faces: -1 straight down, 1 straight up. */
const up = (s: Spot) => Math.sin(s.a);

export const KINDS: Kind[] = [
  {
    name: 'robin', size: 1, beak: '#3a3028', bill: [0.02, 0.0052], legs: '#8a5a3a', tail: 0.066,
    // An orange face and breast, edged with blue-grey; olive-brown above, white below.
    head: ({ x, y, z }) => { const f = z + y * -0.55 - Math.abs(x) * 0.12; return f > 0.0035 && y < 0.017 ? '#e2702a' : f > -0.0035 && y < 0.02 ? '#9ba2a2' : '#85704e'; },
    body: (s) => (s.z > 0.018 && up(s) < 0.42 && s.z + up(s) * -0.004 > 0.02 ? '#e2702a' : s.z > 0.006 && up(s) < 0.5 && up(s) > -0.5 ? '#a4a69e' : up(s) < -0.5 ? '#f3efe6' : up(s) < 0.1 ? '#c9b898' : '#85704e'),
    wing: (u, v) => (u > 0.5 && v < 0.55 ? '#6a583e' : '#7b6748'), tailOf: () => '#6f5a3e',
  },
  {
    name: 'blue tit', size: 0.85, beak: '#2e2a26', bill: [0.013, 0.005], legs: '#5a6a7a', tail: 0.056,
    // A blue cap, white cheeks, a dark line through the eye and a dark bib; yellow below with a thin dark stripe.
    head: ({ y, z }) => (y > 0.0165 ? '#3f86d8' : y > 0.0105 ? '#f6f6f0' : y > 0.004 ? '#1f2c4c' : z < -0.017 ? '#2a4a86' : z > 0.013 && y < -0.007 ? '#1f2c4c' : y < -0.017 ? '#1f2c4c' : '#f6f6f0'),
    body: (s) => (up(s) < -0.93 && s.z > -0.02 && s.z < 0.032 ? '#3a4a5a' : up(s) < 0.32 ? '#f2d640' : s.z > 0.038 ? '#4a78b8' : '#8ea65a'),
    wing: (u, v) => (u > 0.26 && u < 0.36 ? '#f2f4f0' : u > 0.5 && v < 0.5 ? '#3a6cb4' : '#4c86cc'), tailOf: () => '#4a80c8',
  },
  {
    name: 'sparrow', size: 0.95, beak: '#2e2824', bill: [0.0175, 0.0085], legs: '#a87a5a', tail: 0.062,
    // A grey crown, chestnut from the eye round to the nape, pale cheeks, a black bib.
    head: ({ x, y, z }) => (z > 0.012 && y < -0.004 && Math.abs(x) < 0.016 ? '#231e1b' : y < -0.015 && z > -0.004 ? '#231e1b' : Math.abs(x) > 0.012 && y > 0.002 && y < 0.017 && z < 0.016 ? '#7e3f20' : z < -0.018 && y > -0.006 ? '#7e3f20' : y > 0.006 ? '#8d8b84' : '#dcd7cb'),
    body: (s) => (s.z > 0.03 && up(s) < 0.1 && Math.abs(s.x) < 0.022 ? '#231e1b' : up(s) < 0.25 ? '#cdc7ba' : Math.sin(s.a * 26) > 0.35 && s.z > -0.035 ? '#3a2a1e' : '#a0693a'),
    wing: (u, v) => (u > 0.24 && u < 0.32 ? '#f0ebe0' : (u * 11 + v * 5) % 1 > 0.62 ? '#4a3322' : '#a5683a'), tailOf: () => '#5f4a36',
  },
  {
    name: 'goldfinch', size: 0.85, beak: '#eadcc8', bill: [0.0225, 0.0075], legs: '#c89a86', tail: 0.06,
    // A crimson face, white behind it, then black over the crown and round the neck; a broad gold bar on black wings.
    head: ({ y, z }) => (z > 0.0095 && y < 0.02 ? '#d0202a' : y > 0.0165 || (z < -0.009 && y > -0.004) ? '#1f1a1a' : z < -0.017 ? '#d8c09c' : '#f8f4ea'),
    body: (s) => (s.z < -0.036 && up(s) > 0 ? '#f4efe4' : up(s) > 0.28 ? '#b88654' : Math.abs(up(s)) < 0.55 && s.z > -0.01 ? '#d2a676' : '#f6f1e6'),
    wing: (u, v) => (u > 0.93 && v < 0.7 ? '#f6f1e6' : u > 0.3 && u < 0.82 && v < 0.62 && v > 0.16 ? '#f4c81c' : '#1f1b1a'), tailOf: (v) => (Math.abs(v - 0.5) < 0.12 ? '#f0ebe0' : '#1f1b1a'),
  },
  {
    name: 'blackbird', size: 1.2, beak: '#f29a1c', bill: [0.0265, 0.0062], legs: '#4a3a2e', tail: 0.09,
    head: () => '#26232a', body: (s) => (up(s) < -0.3 ? '#2e2a2f' : '#242128'), wing: (u, v) => (u > 0.5 && v < 0.5 ? '#1c1a1e' : '#242126'), tailOf: () => '#1d1b1f', ring: '#f2a52a',
  },
];

/** Storybook scale, like the bees: real songbirds would be specks from the garden camera. */
const SCALE = 2.2;
const LEG = 0.026;

/** A plump little songbird (forward +z, feet at the origin), plus its head and wings as parts. */
export function buildBird(kind: Kind, rng: () => number) {
  const C = LEG + 0.04;
  const T = kind.tail;
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  photoSurface(mat, 'feather', 0.45);
  const body = loft(
    [[-0.07, C - 0.004, 0.006, 0.005], [-0.052, C - 0.003, 0.02, 0.017], [-0.022, C - 0.002, 0.038, 0.037], [0.014, C + 0.003, 0.044, 0.045], [0.04, C + 0.015, 0.036, 0.038], [0.056, C + 0.03, 0.014, 0.018]],
    kind.body, { sides: 28, detail: 7, soft: true },
  );
  // The tail: long feathers laid over one another, just notched at the end.
  const tail = vane({ len: T, lead: (u) => 0.0095 + u * 0.007, trail: (u) => -0.0095 - u * 0.007, color: (_u, v) => kind.tailOf(v), nx: 3, nz: 6, lift: (_u, v) => -Math.abs(v - 0.5) * 0.008 })
    .rotateY(Math.PI / 2).rotateX(0.22).translate(0, C + 0.004, -0.056);
  const legs = [-1, 1].flatMap((s) => [
    ...limb([[s * 0.014, LEG + 0.006, 0.002], [s * 0.015, 0.003, 0.006]], 0.0026, 0.002, kind.legs, 5),
    ...[-0.5, 0, 0.5, Math.PI].flatMap((a) => limb([[s * 0.015, 0.003, 0.006], [s * 0.015 + Math.sin(a) * 0.013, 0.0012, 0.006 + Math.cos(a) * 0.013]], 0.0018, 0.001, kind.legs, 3)),
  ]);
  const group = new THREE.Group();
  const bodyMesh = new THREE.Mesh(mergeGeometries([body, tail, ...legs]), mat);
  group.add(bodyMesh);

  const [bl, bd] = kind.bill;
  const headGeo = mergeGeometries([
    loft([[-0.033, -0.012, 0.012, 0.012], [-0.024, -0.004, 0.0255, 0.0255], [-0.003, 0.0015, 0.0315, 0.0305], [0.016, 0, 0.0255, 0.0255], [0.0275, -0.003, 0.013, 0.013], [0.0315, -0.004, 0.0004, 0.0004]], kind.head, { sides: 32, detail: 8, soft: true }),
    // The two halves of the beak, the upper a little longer.
    loft([[0.026, -0.002, bd * 1.05, bd * 0.8], [0.026 + bl * 0.55, -0.0035, bd * 0.6, bd * 0.5], [0.028 + bl, -0.006, 0.0003, 0.0003]], () => kind.beak, { sides: 8, detail: 2 }),
    loft([[0.026, -0.0062, bd * 0.9, bd * 0.5], [0.025 + bl * 0.88, -0.0064, 0.0003, 0.0003]], () => kind.beak, { sides: 6, detail: 2 }),
    ...[-1, 1].flatMap((s) => [
      ball(0.0046, s * 0.0232, 0.0065, 0.0135, '#120f0e', 8, 6),
      ball(0.0013, s * 0.0265, 0.0088, 0.0155, '#ffffff', 5, 4),
      ...(kind.ring ? [tinted(new THREE.TorusGeometry(0.0046, 0.0011, 5, 12).rotateY(s * 1.12).translate(s * 0.0249, 0.0066, 0.0143), kind.ring)] : []),
    ]),
  ]);
  const headPivot = new THREE.Group();
  headPivot.position.set(0, LEG + 0.085, 0.045);
  headPivot.add(new THREE.Mesh(headGeo, mat));
  group.add(headPivot);

  // Wings: a rounded front edge and stepped flight feathers behind; folded against the flank when perched, spread to fly.
  const wingGeo = vane({
    len: 0.108, nx: 14, nz: 6, color: kind.wing,
    lead: (u) => 0.021 + 0.012 * Math.sin(u * 2.4) - u * u * 0.044,
    trail: (u) => -0.03 - 0.008 * Math.sin(u * Math.PI) + (u > 0.86 ? (u - 0.86) * 0.1 : 0) - (Math.floor(u * 14) % 2) * 0.0025,
    // (Bowed, so that folded it wraps the round of the body.)
    lift: (u, v) => 0.012 * Math.sin(Math.PI * v) * (1 - u * 0.5) - u * u * 0.006,
  });
  const wings = [-1, 1].map((s) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.036, LEG + 0.057, 0.03);
    const w = new THREE.Mesh(wingGeo, mat);
    if (s < 0) w.scale.x = -1;
    pivot.add(w);
    foldWing(pivot, s, 1);
    group.add(pivot);
    return pivot;
  });
  group.scale.setScalar(SCALE * kind.size * lerp(0.92, 1.08, rng()));
  return { group, body: bodyMesh, head: headPivot, wings };
}

type State = 'arriving' | 'perched' | 'leaving';

interface Bird {
  kind: Kind;
  group: THREE.Group;
  body: THREE.Mesh;
  head: THREE.Group;
  wings: THREE.Group[];
  state: State;
  perch: Perch | null;
  /** Flight: from, to, the arc's height, progress and duration. */
  from: THREE.Vector3;
  to: THREE.Vector3;
  arc: number;
  t: number;
  dur: number;
  yaw: number;
  stay: number;
  next: number;
  hop: number;
  peck: number;
  headTurn: number;
  headWant: number;
  flap: number;
}

/**
 * Songbirds that drop in to sit on what you've built: fence posts and rails, hedge tops, the
 * cottage ridge, birdhouses and lanterns, or the lawn, where they hop about and peck. They
 * look round, flick their tails, chirp now and then, and fly off after a while (or at once,
 * if their perch is taken away). More places to sit bring more birds.
 */
export class PerchingBirds {
  readonly group = new THREE.Group();
  private readonly birds: Bird[] = [];
  private readonly rng = createRng(4242);
  private spawnIn = 4;
  /** How lively the birds are (a dawn chorus brings more; dusk fewer; none at night or in heavy rain). */
  activity = 1;
  private time = 0;
  private readonly v = new THREE.Vector3();

  constructor(
    private readonly perches: () => Perch[],
    private readonly edgePoint: (angle: number) => THREE.Vector3,
    private readonly onChirp: (at: THREE.Vector3) => void,
  ) {
    // (With a generator of its own, so the birds themselves come and go just as before.)
    this.group.add(rehearse(buildBird(KINDS[0], createRng(1)).group));
  }

  /** A free perch (no other bird within a hand's width). */
  private pickPerch(list: Perch[]): Perch | null {
    for (let i = 0; i < 10 && list.length; i++) {
      const p = list[Math.floor(this.rng() * list.length)];
      if (this.birds.some((b) => b.perch && b.perch !== p && b.to.distanceToSquared(p.pos) < 0.35 * 0.35)) continue;
      if (this.birds.some((b) => b.perch === p)) continue;
      return p;
    }
    return null;
  }

  private fly(b: Bird, to: THREE.Vector3, speed: number) {
    b.from.copy(b.group.position);
    b.to.copy(to);
    const d = b.from.distanceTo(b.to);
    b.dur = Math.max(0.5, d / speed);
    b.arc = Math.min(2.5, 0.3 + d * 0.18);
    b.t = 0;
  }

  update(dt: number) {
    this.time += dt;
    const list = this.perches();
    const built = list.filter((p) => !p.ground).length;
    // A bird or two on an empty lawn; more as there's more to sit on.
    const want = Math.floor(Math.min(8, (1 + Math.floor(built / 5)) * this.activity) + 0.3);
    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      this.spawnIn = lerp(4, 12, this.rng());
      const perch = this.birds.length < want ? this.pickPerch(list) : null;
      if (perch) {
        const kind = KINDS[Math.floor(this.rng() * KINDS.length)];
        const parts = buildBird(kind, this.rng);
        const start = this.edgePoint(this.rng() * Math.PI * 2).add(this.v.set(0, 3 + this.rng() * 3, 0));
        parts.group.position.copy(start);
        const b: Bird = { kind, ...parts, state: 'arriving', perch, from: new THREE.Vector3(), to: new THREE.Vector3(), arc: 0, t: 0, dur: 1, yaw: 0, stay: 0, next: 0, hop: 0, peck: 0, headTurn: 0, headWant: 0, flap: this.rng() * 10 };
        this.fly(b, perch.pos, lerp(3.5, 4.5, this.rng()));
        this.group.add(parts.group);
        this.birds.push(b);
      }
    }

    for (let i = this.birds.length - 1; i >= 0; i--) {
      const b = this.birds[i];
      if (b.state === 'perched') {
        this.perched(b, dt, list);
      } else {
        b.t = Math.min(1, b.t + dt / b.dur);
        const u = b.t;
        // Ease in and out, along an arc; the last stretch is a gentle glide down.
        const e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
        const p = this.v.lerpVectors(b.from, b.to, e);
        p.y += Math.sin(Math.PI * u) * b.arc;
        const dx = b.to.x - b.from.x;
        const dz = b.to.z - b.from.z;
        if (dx * dx + dz * dz > 1e-4) b.yaw = Math.atan2(dx, dz);
        b.group.position.copy(p);
        b.group.rotation.set(0, b.yaw, 0);
        // Flap hard to rise; then bound along as small birds do, a few beats and the wings shut
        // for a moment; and flare to land.
        b.flap += dt * drawnTurn(songbirdBeat(b.kind.name));
        const beats = b.flap / TAU / figure('songbird', 'beatsPerBound');
        const shut = u > 0.3 && u < 0.8 && beats * figure('songbird', 'flapping') % 1 > figure('songbird', 'flapping');
        const beat = u > 0.85 ? 0.9 + Math.sin(b.flap) * 0.4 : Math.sin(b.flap) * 1.05;
        for (const [i, side] of [[0, -1], [1, 1]] as const) {
          if (shut) foldWing(b.wings[i], side, 1);
          else b.wings[i].rotation.set(0, 0, side * beat);
        }
        b.head.rotation.set(0, 0, 0);
        if (b.t >= 1) {
          if (b.state === 'leaving') {
            this.group.remove(b.group);
            this.birds.splice(i, 1);
            continue;
          }
          if (!b.perch || !b.perch.alive()) {
            this.leave(b);
            continue;
          }
          b.state = 'perched';
          b.stay = b.perch.ground ? lerp(6, 16, this.rng()) : lerp(10, 28, this.rng());
          b.next = lerp(0.4, 1.2, this.rng());
          b.hop = 0.25; // a little settle on landing
          b.flap = 0;
          // Sit across the perch, facing one side or the other (or wherever, on the lawn).
          b.yaw = b.perch.ground ? b.yaw : b.perch.yaw + (this.rng() < 0.5 ? Math.PI / 2 : -Math.PI / 2) + (this.rng() - 0.5) * 0.6;
        }
      }
    }
  }

  private leave(b: Bird) {
    b.state = 'leaving';
    b.perch = null;
    this.fly(b, this.edgePoint(this.rng() * Math.PI * 2).add(this.v.set(0, 4 + this.rng() * 3, 0)), lerp(4, 5, this.rng()));
  }

  private perched(b: Bird, dt: number, list: Perch[]) {
    const perch = b.perch!;
    // Night falling or rain setting in: they don't linger.
    b.stay -= dt * (this.activity < 0.3 ? 6 : 1);
    if (!perch.alive()) {
      this.leave(b); // startled: its perch is gone
      return;
    }
    if (b.stay <= 0) {
      // Off to somewhere else in the garden, or away into the trees.
      const next = this.rng() < 0.4 ? this.pickPerch(list) : null;
      if (next) {
        b.state = 'arriving';
        b.perch = next;
        this.fly(b, next.pos, lerp(3, 4, this.rng()));
      } else this.leave(b);
      return;
    }
    b.next -= dt;
    if (b.next <= 0) {
      b.next = lerp(0.5, 2.0, this.rng());
      const r = this.rng();
      if (perch.ground && r < 0.35) {
        b.peck = 0.35; // peck at the grass
      } else if (perch.ground && r < 0.6) {
        // Hop a step or two across the lawn.
        b.yaw += (this.rng() - 0.5) * 2;
        b.hop = 0.22;
        perch.pos.x += Math.sin(b.yaw) * 0.12;
        perch.pos.z += Math.cos(b.yaw) * 0.12;
      } else if (r < 0.7) {
        b.headWant = (this.rng() - 0.5) * 2.2; // look round
      } else if (r < 0.82) {
        b.yaw += (this.rng() < 0.5 ? 1 : -1) * lerp(0.5, Math.PI, this.rng()); // hop round
        b.hop = 0.22;
      } else if (r < 0.9) {
        this.onChirp(b.group.position);
        b.headWant = (this.rng() - 0.5) * 0.6;
        b.peck = -0.3; // head up to sing
      } else {
        b.flap = 0.35; // a quick shuffle of the wings
      }
    }
    b.headTurn += (b.headWant - b.headTurn) * Math.min(1, dt * 14);
    b.hop = Math.max(0, b.hop - dt);
    const hopY = b.hop > 0 ? Math.sin((b.hop / 0.22) * Math.PI) * 0.05 : 0;
    b.group.position.set(perch.pos.x, perch.pos.y + hopY, perch.pos.z);
    // Pecking tips the whole bird forward; singing tips it back.
    let tilt = 0;
    if (b.peck > 0) {
      b.peck = Math.max(0, b.peck - dt);
      tilt = Math.sin((b.peck / 0.35) * Math.PI) * 0.7;
    } else if (b.peck < 0) {
      b.peck = Math.min(0, b.peck + dt);
      tilt = -Math.sin((b.peck / -0.3) * Math.PI) * 0.35;
    }
    b.group.rotation.set(tilt, b.yaw, 0, 'YXZ');
    b.head.rotation.set(0, b.headTurn, 0);
    // Wings folded along the flanks (a quick flutter now and then); a breath of a tail flick.
    // (Folded: turned to point back along the body, tips drooping a little.)
    let lift = 0;
    if (b.flap > 0 && b.flap < 0.36) {
      b.flap = Math.max(0, b.flap - dt);
      lift = Math.abs(Math.sin(b.flap * 40)) * 0.5;
    }
    foldWing(b.wings[0], -1, 1 - lift * 0.7, lift);
    foldWing(b.wings[1], 1, 1 - lift * 0.7, lift);
    b.body.rotation.x = Math.sin(this.time * 2.3 + b.flap) * 0.02;
  }
}
