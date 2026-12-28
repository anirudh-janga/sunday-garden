import { TAU, birdBeat, drawnTurn, figure, hullSpeed } from '../core/movement';
import * as THREE from 'three';
import { photoSurface } from '../render/surface';
import { rehearse } from '../render/warm';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ball, foldWing, limb, loft, speckle, vane, type Ring, type Spot } from './loft';
import { createRng, lerp } from '../core/random';

/** Storybook scale, like the birds and bunnies. */
const ADULT = 1.6;
const CHICK = 1.25;
const MIN_POND_CELLS = 150; // ~6 m² of open water

type Rng = () => number;
export type Look = 'drake' | 'hen' | 'white' | 'chick' | 'whiteChick';

interface Model {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  wings: THREE.Group[];
}

/**
 * A duck (forward +z, the waterline at y = 0): a boat-shaped body riding low, a tail that tips
 * up, a head on a short neck, and folded wings. Ducklings are round balls of fluff with big
 * heads and stubby bills.
 */
export function buildDuck(look: Look, rng: Rng): Model {
  const chick = look === 'chick' || look === 'whiteChick';
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  photoSurface(mat, 'feather');
  const tone = lerp(0.95, 1.05, rng());
  const up = (s: Spot) => Math.sin(s.a);
  // The hen's feathers: dark centres, buff edges.
  const mottle = (s: Spot, ground: string) => (speckle(s.x, s.y, s.z, 0.42) ? '#5c4227' : ground);
  // Body colour by where on the body.
  const bodyCol = (s: Spot): string => {
    switch (look) {
      case 'drake':
        return s.z > 0.075 ? '#5c2e1e' : s.z < -0.158 ? '#f3f1ea' : s.z < -0.108 ? '#1f2422' : up(s) > 0.72 ? '#7c736a' : up(s) > 0.45 ? '#a39c92' : speckle(s.x, s.y, s.z, 0.3) ? '#c4c1ba' : '#d3d0c9';
      case 'hen':
        return mottle(s, up(s) < -0.3 ? '#c8a878' : '#a9814f');
      case 'white':
        return up(s) > 0.5 && speckle(s.x, s.y, s.z, 0.25) ? '#eae6da' : '#faf8f1';
      case 'chick':
        // Brown above with a pale patch either side of the rump, yellow below.
        return up(s) > 0.3 && !(s.z < -0.02 && s.z > -0.045 && Math.abs(s.x) > 0.022) ? '#6b5030' : '#f0cf58';
      default:
        return '#f8ea9c';
    }
  };
  const body = new THREE.Group();
  const hull: Ring[] = chick
    ? [[-0.082, 0.046, 0.004, 0.004], [-0.062, 0.04, 0.026, 0.024], [-0.03, 0.03, 0.05, 0.044], [0.012, 0.028, 0.055, 0.05], [0.042, 0.034, 0.036, 0.036], [0.052, 0.035, 0.022, 0.022], [0.056, 0.035, 0.002, 0.002]]
    : [[-0.215, 0.094, 0.012, 0.004], [-0.172, 0.074, 0.034, 0.016], [-0.12, 0.052, 0.066, 0.04], [-0.04, 0.036, 0.094, 0.06], [0.05, 0.035, 0.093, 0.064], [0.112, 0.046, 0.066, 0.058], [0.146, 0.062, 0.026, 0.034], [0.158, 0.07, 0.004, 0.004]];
  const feet = look === 'drake' || look === 'hen' || look === 'white' ? '#ea7a26' : '#5a4a36';
  const f = chick ? 0.6 : 1;
  const curl = look === 'drake' ? [-1, 1].flatMap((s) => limb([[s * 0.008, 0.09, -0.15], [s * 0.008, 0.115, -0.165], [s * 0.006, 0.124, -0.15], [s * 0.004, 0.116, -0.14]], 0.006, 0.002, '#1f2422', 5)) : [];
  body.add(
    new THREE.Mesh(
      mergeGeometries([
        loft(hull, bodyCol, { sides: chick ? 18 : 30, detail: chick ? 5 : 7, soft: true }),
        ...curl,
        // Short legs and webbed feet, tucked under.
        ...[-1, 1].flatMap((s) => [
          ...limb([[s * 0.034 * f, -0.01, -0.012], [s * 0.036 * f, -0.03, -0.004]], 0.007 * f, 0.006 * f, feet, 5),
          vane({ len: 0.05 * f, lead: (u) => 0.004 * f + u * 0.021 * f, trail: (u) => -0.004 * f - u * 0.021 * f, color: () => feet, nx: 2, nz: 2 }).rotateY(-Math.PI / 2 + s * 0.25).translate(s * 0.036 * f, -0.031, -0.006),
        ]),
      ]),
      mat,
    ),
  );

  // Head and neck, on a pivot at the base of the neck.
  const head = new THREE.Group();
  const green = (s: Spot) => (speckle(s.x, s.y, s.z, 0.35) ? '#1a7a52' : '#12603f');
  const face = (s: Spot): string => {
    switch (look) {
      case 'drake':
        return green(s);
      case 'hen':
        // A dark crown and a dark line through the eye, pale between.
        return s.y > 0.026 ? '#4a3420' : Math.abs(s.y - 0.0095) < 0.0045 ? '#4a3420' : speckle(s.x, s.y, s.z, 0.25) ? '#a88a62' : '#cbb08a';
      case 'white':
        return '#faf8f1';
      case 'chick':
        return s.y > 0.022 || (s.z < -0.022 && s.y > 0) || (Math.abs(s.y - 0.008) < 0.004 && s.z > -0.03) ? '#6b5030' : '#f0cf58';
      default:
        return '#f8ea9c';
    }
  };
  const bill = { drake: '#d8c03a', hen: '#d27a30', white: '#f09a2c', chick: '#6a5a4c', whiteChick: '#e8a860' }[look];
  const hy = chick ? 0.035 : 0.115;
  const k = chick ? 0.86 : 1;
  const skull = loft([[-0.048 * k, -0.002, 0.004, 0.004], [-0.036 * k, 0, 0.03 * k, 0.032 * k], [-0.002, 0.004, 0.043 * k, 0.043 * k], [0.028 * k, -0.002, 0.031 * k, 0.033 * k], [0.046 * k, -0.011 * k, 0.014 * k, 0.017 * k], [0.05 * k, -0.013 * k, 0.003, 0.003]], face, { sides: 28, detail: 6, soft: true });
  // A flat bill, broad at its tip, with a small dark nail.
  const b = chick ? 0.55 : 1;
  const beak = loft([[0.036 * k, -0.011 * k, 0.015 * k, 0.012 * k], [0.05 * k, -0.017 * k, 0.0145 * k, 0.0075 * k], [0.05 * k + 0.03 * b, -0.022 * k, 0.0165 * k, 0.0046 * k], [0.05 * k + 0.044 * b, -0.024 * k, 0.012 * k, 0.003 * k], [0.05 * k + 0.05 * b, -0.025 * k, 0.001, 0.001]], (s) => (s.t > 0.9 && Math.abs(s.x) < 0.006 ? '#2a221c' : look === 'hen' && Math.sin(s.a) > 0.55 && s.t < 0.7 && s.t > 0.2 ? '#6a4a30' : bill), { sides: 12, detail: 3, soft: true });
  const eyes = [-1, 1].flatMap((s) => [ball(chick ? 0.0062 : 0.0066, s * 0.0345 * k, 0.0125, 0.017 * k, '#120f0d', 8, 6), ball(0.0018, s * 0.0395 * k, 0.0155, 0.0195 * k, '#ffffff', 5, 4)]);
  const neck = chick
    ? null
    : loft([[-0.02, -0.004, 0.05, 0.05], [0.012, 0, 0.038, 0.036], [0.05, 0, 0.029, 0.028], [0.1, 0.004, 0.032, 0.031]], (s) => (look === 'drake' ? (s.z > 0.024 ? '#12603f' : s.z > 0.012 ? '#f8f6f0' : '#5c2e1e') : look === 'hen' ? mottle(s, '#bd9a6a') : '#faf8f1'), { sides: 16, detail: 5, soft: true }).rotateX(-Math.PI / 2);
  head.add(new THREE.Mesh(mergeGeometries([...[skull, beak, ...eyes].map((g) => g.translate(0, hy, 0.008)), ...(neck ? [neck] : [])]), mat));
  head.position.set(0, chick ? 0.06 : 0.07, chick ? 0.045 : 0.115);
  body.add(head);

  // Wings: folded along the back, with the blue flash of a mallard edged in white; they open to fly.
  const wings: THREE.Group[] = [];
  if (!chick) {
    const [cover, flight] = look === 'white' ? ['#f6f3ea', '#e6e1d4'] : look === 'drake' ? ['#8f877c', '#645c54'] : ['#a9814f', '#5f4630'];
    const wgeo = vane({
      len: 0.25, nx: 18, nz: 7,
      lead: (u) => 0.045 + 0.012 * Math.sin(u * 2.2) - u * u * 0.09,
      trail: (u) => -0.062 - 0.022 * Math.sin(Math.PI * Math.min(1, u * 1.15)) + (u > 0.8 ? (u - 0.8) * 0.12 : 0) - (Math.floor(u * 18) % 2) * 0.0025,
      color: (u, v) => {
        if (look !== 'white' && u > 0.2 && u < 0.56 && v < 0.5) return v < 0.12 || v > 0.38 ? '#f4f2ec' : v > 0.32 ? '#1c1c22' : '#3558c0';
        if (look === 'hen' && speckle(u, v, 1, 0.4)) return '#5c4227';
        return v < 0.34 || u > 0.72 ? flight : cover;
      },
      // Bowed from front to back, curving down to the tip.
      lift: (u, v) => 0.02 * Math.sin(Math.PI * v) * (1 - u * 0.6) - u * u * 0.03,
    });
    for (const s of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(s * 0.066, 0.066, 0.07);
      const w = new THREE.Mesh(wgeo, mat);
      if (s < 0) w.scale.x = -1;
      pivot.add(w);
      foldWing(pivot, s, 1);
      body.add(pivot);
      wings.push(pivot);
    }
  }
  const root = new THREE.Group();
  root.add(body);
  root.scale.setScalar((chick ? CHICK : ADULT) * lerp(0.92, 1.08, rng()) * tone);
  return { root, body, head, wings };
}

/** A duck's wingbeat in flight, as it is drawn. */
const WINGBEAT = drawnTurn(birdBeat(figure('duck', 'mass'), figure('duck', 'span'), figure('duck', 'aspect')));

type Act = 'none' | 'dabble' | 'preen' | 'flap' | 'drift' | 'doze' | 'dive' | 'chase' | 'sit';

interface Duck extends Model {
  look: Look;
  chick: boolean;
  /** Who it follows in the line (ducklings), or null (the mother leads, a drake tags along). */
  ahead: Duck | null;
  pos: THREE.Vector2;
  vel: THREE.Vector2;
  yaw: number;
  y: number;
  /** In the water, waddling on land, or flying. */
  mode: 'swim' | 'walk' | 'fly' | 'gone';
  act: Act;
  actT: number;
  actDur: number;
  nextAct: number;
  dart: THREE.Vector2 | null;
  flight: { from: THREE.Vector3; to: THREE.Vector3; t: number; dur: number } | null;
  /** On foot: where to (a list of points, the last one where it plops into the water). */
  walkTo: THREE.Vector2[];
  phase: number;
  wake: number;
}

interface Family {
  body: number;
  ducks: Duck[];
  mother: Duck;
  target: THREE.Vector2;
  phase: 'arriving' | 'pond' | 'bank' | 'leaving';
  /** Seconds left in this phase (and for the visit). */
  t: number;
  stay: number;
  bankAt: THREE.Vector2 | null;
}

/** What the ducks need to know about the ponds and the garden around them. */
export interface DuckWorld {
  /** Ponds full of water, with roughly how many field cells of open water each has. */
  ponds(): { id: number; cells: number }[];
  /** A random spot of open water (clear of lily pads) on this pond, or null. */
  waterPoint(id: number, rng: Rng): THREE.Vector2 | null;
  /** Can a duck swim here (deep enough, no lily pad)? */
  swimmable(x: number, z: number): boolean;
  /** Which pond is at (x, z), if any. */
  pondAt(x: number, z: number): number | null;
  /** Water level at (x, z), or null on land. */
  level(x: number, z: number): number | null;
  heightAt(x: number, z: number): number;
  /** The nearest dry grass to (x, z), just up the bank (or null if there's nowhere to sit). */
  bank(x: number, z: number): THREE.Vector2 | null;
  /** A point just inside the trees toward (x, z). */
  woods(x: number, z: number): THREE.Vector2;
  /** Is there a reed clump within `r`? (Ducks doze by the reeds.) */
  reedsNear(x: number, z: number, r: number): boolean;
  wake(slot: number, x: number, z: number, yaw: number, strength: number): void;
  splash(x: number, y: number, z: number, count: number, power: number): void;
  quack(at: THREE.Vector3, chick: boolean): void;
  wind(): THREE.Vector2;
  camera(): THREE.Vector3;
}

/**
 * A duck family on a pond: a mother (sometimes with a drake) and a wobbly line of ducklings.
 * They paddle about, dabble tail-up, preen, flap and shake, drift on the breeze and doze by
 * the reeds; the ducklings dart after flies, bob under and pop up, and huddle by their mother.
 * Now and then they waddle up the bank to sit in the grass. The grown-ups fly in low over the
 * trees (and out again); the ducklings walk in from the woods. Each paddler draws a soft V of
 * wake on the water.
 */
export class Ducks {
  readonly group = new THREE.Group();
  private readonly families: Family[] = [];
  private readonly rng = createRng(8282);
  private time = 0;
  private check = 10;
  private ambient = 15;
  private wakeSlot = 0;

  constructor(private readonly world: DuckWorld) {
    this.group.add(rehearse(buildDuck('hen', createRng(1)).root));
  }

  private get all(): Duck[] {
    return this.families.flatMap((f) => f.ducks);
  }

  private make(look: Look, ahead: Duck | null): Duck {
    const m = buildDuck(look, this.rng);
    const d: Duck = {
      ...m, look, chick: look === 'chick' || look === 'whiteChick', ahead,
      pos: new THREE.Vector2(), vel: new THREE.Vector2(), yaw: 0, y: 0, mode: 'swim',
      act: 'none', actT: 0, actDur: 0, nextAct: lerp(3, 8, this.rng()), dart: null, flight: null, walkTo: [], phase: this.rng() * 50, wake: -1,
    };
    this.group.add(m.root);
    return d;
  }

  private arrive(id: number) {
    const landAt = this.world.waterPoint(id, this.rng);
    if (!landAt) return;
    const white = this.rng() < 0.15;
    const mother = this.make(white ? 'white' : 'hen', null);
    const ducks = [mother];
    if (!white && this.rng() < 0.5) ducks.push(this.make('drake', null));
    // The grown-ups glide in low over the trees to the middle of the pond.
    const from = this.world.woods(landAt.x + (this.rng() - 0.5) * 30, landAt.y + (this.rng() - 0.5) * 30);
    for (const [i, d] of ducks.entries()) {
      const start = new THREE.Vector3(from.x + i * 0.8, this.world.heightAt(from.x, from.y) + 6, from.y + i * 0.5);
      const end = new THREE.Vector3(landAt.x + i * 0.5, 0, landAt.y - i * 0.4);
      d.mode = 'fly';
      d.flight = { from: start, to: end, t: -i * 0.4, dur: lerp(4, 5, this.rng()) };
      d.pos.set(start.x, start.z);
      d.root.visible = false;
    }
    // The ducklings come in on foot, in a line, from the edge of the woods to the bank.
    const n = 3 + Math.floor(this.rng() * 4);
    const bank = this.world.bank(landAt.x, landAt.y);
    const edge = this.world.woods(bank?.x ?? landAt.x, bank?.y ?? landAt.y);
    let ahead: Duck = mother;
    for (let i = 0; i < n; i++) {
      const c = this.make(white ? 'whiteChick' : 'chick', ahead);
      c.mode = 'walk';
      c.pos.set(edge.x - i * 0.12, edge.y - i * 0.12);
      if (bank) c.walkTo = [bank.clone(), this.toWater(bank, landAt)];
      else c.walkTo = [landAt.clone()];
      ducks.push(c);
      ahead = c;
    }
    this.families.push({ body: id, ducks, mother, target: landAt.clone(), phase: 'arriving', t: 0, stay: lerp(150, 300, this.rng()), bankAt: null });
  }

  /** The first bit of open water from a bank spot toward the pond. */
  private toWater(from: THREE.Vector2, toward: THREE.Vector2): THREE.Vector2 {
    const d = toward.clone().sub(from);
    const len = d.length();
    d.divideScalar(Math.max(len, 1e-6));
    for (let s = 0.2; s < len; s += 0.15) {
      const p = from.clone().addScaledVector(d, s);
      if (this.world.swimmable(p.x, p.y)) return p.addScaledVector(d, 0.25);
    }
    return toward.clone();
  }

  /** Digging or building beside them: they paddle calmly to the far side. */
  disturb(x: number, z: number) {
    for (const f of this.families) {
      if (f.phase !== 'pond' || f.mother.pos.distanceTo(new THREE.Vector2(x, z)) > 2.2) continue;
      for (let k = 0; k < 8; k++) {
        const p = this.world.waterPoint(f.body, this.rng);
        if (p && p.distanceTo(new THREE.Vector2(x, z)) > 3) {
          f.target = p;
          break;
        }
      }
      for (const d of f.ducks) if (d.act !== 'dive') d.act = 'none';
    }
  }

  /** A tap: the nearest duck quacks softly (and the ducklings peep back). */
  tap(x: number, z: number): boolean {
    let best: Duck | null = null;
    let bestD = 0.6;
    for (const d of this.all) {
      if (d.mode === 'fly' || d.mode === 'gone') continue;
      const dist = d.pos.distanceTo(new THREE.Vector2(x, z));
      if (dist < bestD) {
        bestD = dist;
        best = d;
      }
    }
    if (!best) return false;
    const at = best.root.position.clone();
    this.world.quack(at, best.chick);
    if (!best.chick) {
      const fam = this.families.find((f) => f.ducks.includes(best!));
      const chicks = fam?.ducks.filter((d) => d.chick) ?? [];
      chicks.slice(0, 3).forEach((c, i) => setTimeout(() => this.world.quack(c.root.position.clone(), true), 350 + i * 180));
    }
    best.act = 'none';
    best.head.rotation.x = -0.3;
    return true;
  }

  /** How lively they are: dozing at night, perky in the rain (set from the time and weather). */
  activity = 1;

  update(dt: number) {
    this.time += dt;
    // Now and then, a family finds a big enough pond that hasn't got one.
    this.check -= dt;
    if (this.check <= 0) {
      this.check = lerp(20, 45, this.rng());
      const free = this.world.ponds().filter((p) => p.cells >= MIN_POND_CELLS && !this.families.some((f) => f.body === p.id));
      if (free.length && this.activity > 0.5 && this.rng() < 0.6) this.arrive(free[Math.floor(this.rng() * free.length)].id);
    }
    // The odd soft quack when you're close by.
    this.ambient -= dt;
    if (this.ambient <= 0) {
      // Chattier in the rain (ducks love it); quiet while they sleep at night.
      this.ambient = lerp(18, 40, this.rng()) / Math.max(0.3, this.activity);
      const cam = this.world.camera();
      const near = this.all.filter((d) => d.mode === 'swim' && d.root.position.distanceTo(cam) < 14);
      if (near.length && this.activity >= 0.4) this.world.quack(near[0].root.position.clone(), near[0].chick);
    }
    for (let i = this.families.length - 1; i >= 0; i--) {
      const f = this.families[i];
      this.family(f, dt);
      if (f.ducks.every((d) => d.mode === 'gone')) {
        for (const d of f.ducks) this.group.remove(d.root);
        this.families.splice(i, 1);
      }
    }
  }

  private family(f: Family, dt: number) {
    const pondGone = !this.world.ponds().some((p) => p.id === f.body);
    f.stay -= dt;
    f.t -= dt;
    const m = f.mother;
    if (f.phase === 'arriving') {
      if (f.ducks.every((d) => d.mode === 'swim')) {
        f.phase = 'pond';
        f.t = lerp(40, 90, this.rng());
      }
    } else if (f.phase === 'pond') {
      if (pondGone || f.stay <= 0) this.leave(f);
      else if (m.pos.distanceTo(f.target) < 0.4 || !this.world.swimmable(f.target.x, f.target.y)) f.target = this.world.waterPoint(f.body, this.rng) ?? f.target;
      // Time for a sit on the bank?
      if (f.phase === 'pond' && f.t <= 0) {
        const bank = this.rng() < 0.6 ? this.world.bank(m.pos.x, m.pos.y) : null;
        if (bank) {
          f.phase = 'bank';
          f.bankAt = bank;
          f.t = lerp(15, 30, this.rng());
          for (const d of f.ducks) {
            if (d.mode !== 'swim') continue;
            const spot = bank.clone().add(new THREE.Vector2((this.rng() - 0.5) * 0.7, (this.rng() - 0.5) * 0.7));
            d.walkTo = [spot];
            d.mode = 'walk';
            d.act = 'none';
          }
        } else f.t = lerp(40, 90, this.rng());
      }
    } else if (f.phase === 'bank') {
      if (f.t <= 0 || pondGone) {
        // Back down to the water (and a plop), or home if the visit's over.
        if (pondGone || f.stay <= 0) this.leave(f);
        else {
          f.phase = 'arriving';
          const water = this.world.waterPoint(f.body, this.rng) ?? f.target;
          f.target = water;
          for (const d of f.ducks) if (d.mode === 'walk') d.walkTo = [this.toWater(d.pos, water)];
        }
      }
    }
    for (const d of f.ducks) this.duck(d, f, dt);
  }

  private leave(f: Family) {
    f.phase = 'leaving';
    const m = f.mother;
    const home = this.world.woods(m.pos.x, m.pos.y);
    for (const d of f.ducks) {
      if (d.mode === 'gone') continue;
      if (d.chick) {
        // Ducklings walk home: up the bank (unless already on it), then off to the trees.
        const bank = d.mode === 'swim' ? this.world.bank(d.pos.x, d.pos.y) : null;
        d.mode = 'walk';
        d.act = 'none';
        d.walkTo = [...(bank ? [bank] : []), home.clone().add(new THREE.Vector2((this.rng() - 0.5) * 0.4, (this.rng() - 0.5) * 0.4))];
      } else {
        // Grown-ups run along the water and lift off, low over the trees.
        const from = new THREE.Vector3(d.pos.x, d.y, d.pos.y);
        const to = new THREE.Vector3(home.x + (this.rng() - 0.5) * 6, this.world.heightAt(home.x, home.y) + 7, home.y + (this.rng() - 0.5) * 6);
        to.addScaledVector(to.clone().sub(from).setY(0).normalize(), 10);
        d.mode = 'fly';
        d.flight = { from, to, t: -lerp(4, 8, this.rng()), dur: lerp(4, 5, this.rng()) }; // after the ducklings are on their way
        d.act = 'none';
        this.world.splash(d.pos.x, d.y, d.pos.y, 6, 0.6);
      }
    }
  }

  private duck(d: Duck, f: Family, dt: number) {
    const t = this.time + d.phase;
    if (d.mode === 'gone') return;
    if (d.mode === 'fly') {
      this.fly(d, f, dt);
      return;
    }
    if (d.mode === 'walk') {
      this.walk(d, f, dt);
      return;
    }
    // --- Swimming ---
    let goal: THREE.Vector2;
    // Asleep at night: barely drifting.
    let speed = (d.chick ? 0.4 : 0.28) * Math.min(1, Math.max(0.2, this.activity));
    if (d.chick && d.ahead) {
      // Keep station a little behind the one ahead (huddled close when mother dozes).
      const a = d.ahead;
      const back = d.ahead.act === 'doze' || f.mother.act === 'doze' ? 0.12 : 0.24;
      goal = a.pos.clone().add(new THREE.Vector2(-Math.sin(a.yaw), -Math.cos(a.yaw)).multiplyScalar(back));
      if (f.mother.act === 'doze') goal.lerp(f.mother.pos, 0.6);
      const gap = d.pos.distanceTo(goal);
      speed = Math.min(0.9, 0.12 + gap * 1.4); // falling behind: hurry
      if (d.dart) {
        goal = d.dart;
        speed = 0.9;
        if (d.pos.distanceTo(d.dart) < 0.08) d.dart = null;
      }
    } else if (!d.chick && d !== f.mother) {
      goal = f.mother.pos.clone().add(new THREE.Vector2(0.5 * Math.cos(t * 0.1), 0.5 * Math.sin(t * 0.1)));
      speed = Math.min(0.4, 0.1 + d.pos.distanceTo(goal) * 0.4);
    } else goal = f.target;

    // Little behaviours.
    d.nextAct -= dt;
    if (d.act !== 'none') {
      d.actT += dt;
      if (d.actT >= d.actDur) d.act = 'none';
    } else if (d.nextAct <= 0 && f.phase === 'pond') {
      d.nextAct = lerp(4, 12, this.rng());
      const r = this.rng();
      const pick = (act: Act, a: number, b: number) => {
        d.act = act;
        d.actT = 0;
        d.actDur = lerp(a, b, this.rng());
      };
      if (d.chick) {
        if (r < 0.25) pick('dive', 0.7, 0.9);
        else if (r < 0.5) {
          d.dart = d.pos.clone().add(new THREE.Vector2((this.rng() - 0.5) * 0.9, (this.rng() - 0.5) * 0.9));
          if (!this.world.swimmable(d.dart.x, d.dart.y)) d.dart = null;
          else pick('chase', 0.8, 1.2);
        }
      } else {
        const near = this.world.reedsNear(d.pos.x, d.pos.y, 0.8);
        if (r < 0.28) pick('dabble', 2, 4);
        else if (r < 0.48) pick('preen', 2, 4);
        else if (r < 0.58) {
          pick('flap', 1.0, 1.2);
          this.world.splash(d.pos.x, d.y, d.pos.y, 8, 0.5);
        } else if (r < 0.75) pick('drift', 4, 8);
        else if (r < 0.88 && (near || d === f.mother)) pick('doze', 8, 16);
      }
    }
    // Paddle toward the goal (unless busy); the breeze nudges everyone.
    const busy = d.act === 'dabble' || d.act === 'doze' || d.act === 'preen' || d.act === 'drift';
    const to = goal.clone().sub(d.pos);
    const dist = to.length();
    const want = new THREE.Vector2();
    if (!d.chick) speed = Math.min(speed, hullSpeed(figure('duck', 'waterline')));
    if (!busy && dist > 0.05) want.copy(to).divideScalar(dist).multiplyScalar(Math.min(speed, dist * 1.5));
    want.addScaledVector(this.world.wind(), d.act === 'drift' ? 0.06 : 0.02);
    d.vel.lerp(want, 1 - Math.exp(-dt * (d.chick ? 4 : 2)));
    const next = d.pos.clone().addScaledVector(d.vel, dt);
    if (this.world.swimmable(next.x, next.y)) d.pos.copy(next);
    else {
      d.vel.multiplyScalar(0.3);
      if (d === f.mother) f.target = this.world.waterPoint(f.body, this.rng) ?? f.target; // steer round
    }
    const sp = d.vel.length();
    if (sp > 0.03) {
      let dy = Math.atan2(d.vel.x, d.vel.y) - d.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      d.yaw += dy * Math.min(1, dt * (d.chick ? 6 : 3));
    }
    const level = this.world.level(d.pos.x, d.pos.y);
    if (level !== null) d.y = level;
    // A soft V of wake behind it while it's paddling along.
    if (sp > 0.06) {
      if (d.wake < 0) d.wake = this.wakeSlot++ % 8;
      this.world.wake(d.wake, d.pos.x, d.pos.y, d.yaw, Math.min(1, sp * 2.5) * (d.chick ? 0.5 : 1));
    } else if (d.wake >= 0) {
      this.world.wake(d.wake, 0, 0, 0, 0);
      d.wake = -1;
    }
    this.poseSwim(d, t, sp);
  }

  private poseSwim(d: Duck, t: number, sp: number) {
    let pitch = 0;
    let sink = 0;
    let headX = Math.sin(t * (TAU * (d.chick ? figure('duck', 'paddleChick') : figure('duck', 'paddleChick') / 3))) * 0.06 * Math.min(1, sp * 4); // a little nod as it paddles
    let headY = 0;
    let wingOpen = 0;
    let roll = Math.sin(t * 1.3) * 0.04;
    const k = d.act === 'none' ? 0 : Math.min(1, d.actT / 0.35, (d.actDur - d.actT) / 0.35);
    switch (d.act) {
      case 'dabble': // tail up, head down under the water
        pitch = 1.45 * k;
        sink = 0.02 * k;
        headX = 0.5 * k;
        break;
      case 'preen':
        headX = -0.2 * k;
        headY = (2.4 + Math.sin(t * 6) * 0.25) * k * (Math.sin(d.phase) > 0 ? 1 : -1);
        break;
      case 'flap': // rise up and beat the wings, then shake
        pitch = -0.7 * k;
        wingOpen = k;
        roll = Math.sin(t * 30) * 0.08 * k;
        break;
      case 'doze':
        headX = 0.15 * k;
        headY = 2.6 * k; // tucked back into the feathers
        sink = -0.005 * k;
        break;
      case 'dive': {
        const p = d.actT / d.actDur;
        sink = Math.sin(p * Math.PI) * 0.1; // bob under… and pop up
        pitch = 0.6 * Math.sin(p * Math.PI);
        break;
      }
    }
    d.root.visible = true;
    d.root.position.set(d.pos.x, d.y - sink * d.root.scale.y + Math.sin(t * 2.1) * 0.004, d.pos.y);
    d.root.rotation.set(0, d.yaw, 0);
    d.body.rotation.set(pitch, 0, roll, 'YXZ');
    d.head.rotation.set(headX, headY, 0, 'YXZ');
    this.wings(d, wingOpen, 0.3 + Math.sin(t * 28) * 0.8);
  }

  /** `spread` 0 folded along the back … 1 held out to the sides; `beat` lifts them (radians). */
  private wings(d: Duck, spread: number, beat = 0) {
    if (!d.wings.length) return;
    const fold = 1 - spread;
    foldWing(d.wings[0], -1, fold, beat * spread);
    foldWing(d.wings[1], 1, fold, beat * spread);
  }

  private walk(d: Duck, f: Family, dt: number) {
    const t = this.time + d.phase;
    const target = d.walkTo[0];
    if (!target) {
      // Arrived: sitting in the grass (or, on the way home, slipped into the trees).
      if (f.phase === 'leaving') {
        d.mode = 'gone';
        d.root.visible = false;
        return;
      }
      d.act = 'sit';
      d.root.position.set(d.pos.x, this.world.heightAt(d.pos.x, d.pos.y) + 0.035 * d.root.scale.y, d.pos.y);
      d.body.rotation.set(0, 0, 0);
      d.head.rotation.set(0.1, Math.sin(t * 0.5 + d.phase) * 0.6, 0, 'YXZ');
      return;
    }
    const to = target.clone().sub(d.pos);
    const dist = to.length();
    const speed = d.chick ? 0.32 : 0.22;
    const step = Math.min(dist, speed * dt);
    if (dist > 1e-4) d.pos.addScaledVector(to.divideScalar(dist), step);
    if (dist > 0.02) {
      let dy = Math.atan2(target.x - d.pos.x + 1e-6, target.y - d.pos.y) - d.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      d.yaw += dy * Math.min(1, dt * 6);
    }
    // Reached a point: the last one by the water means plop in.
    if (dist < 0.03) {
      d.walkTo.shift();
      if (!d.walkTo.length && this.world.swimmable(d.pos.x, d.pos.y)) {
        d.mode = 'swim';
        d.act = 'none';
        d.y = this.world.level(d.pos.x, d.pos.y) ?? d.y;
        this.world.splash(d.pos.x, d.y, d.pos.y, d.chick ? 3 : 6, d.chick ? 0.3 : 0.5);
      }
    }
    // A waddle: rocking side to side, bobbing a touch, standing up a little out of the water.
    const level = this.world.level(d.pos.x, d.pos.y);
    const ground = this.world.heightAt(d.pos.x, d.pos.y);
    const y = level !== null && level > ground ? level : ground + 0.03 * d.root.scale.y;
    const w = t * (d.chick ? 16 : 10);
    d.root.visible = true;
    d.root.position.set(d.pos.x, y + Math.abs(Math.sin(w)) * 0.012, d.pos.y);
    d.root.rotation.set(0, d.yaw, 0);
    d.body.rotation.set(-0.15, 0, Math.sin(w) * 0.16, 'YXZ');
    d.head.rotation.set(Math.sin(w * 2) * 0.08, 0, 0, 'YXZ');
    this.wings(d, 0);
    if (d.wake >= 0) {
      this.world.wake(d.wake, 0, 0, 0, 0);
      d.wake = -1;
    }
  }

  private fly(d: Duck, f: Family, dt: number) {
    const fl = d.flight!;
    fl.t += dt;
    if (fl.t < 0) {
      // Waiting its turn (on the water before take-off): just bob.
      this.poseSwim(d, this.time + d.phase, 0);
      return;
    }
    const u = Math.min(1, fl.t / fl.dur);
    const arriving = f.phase !== 'leaving';
    // Arriving: a long shallow glide down onto the water. Leaving: a run along the water and up.
    const e = arriving ? 1 - (1 - u) ** 2 : u * u;
    const p = new THREE.Vector3().lerpVectors(fl.from, fl.to, e);
    const startY = fl.from.y;
    const endY = arriving ? (this.world.level(fl.to.x, fl.to.z) ?? 0) : fl.to.y;
    p.y = lerp(startY, endY, arriving ? Math.min(1, e * 1.1) : e);
    d.pos.set(p.x, p.z);
    d.yaw = Math.atan2(fl.to.x - fl.from.x, fl.to.z - fl.from.z);
    d.root.visible = true;
    d.root.position.copy(p);
    d.root.rotation.set(0, d.yaw, 0);
    d.body.rotation.set(arriving && u > 0.85 ? -0.5 : -0.1, 0, 0, 'YXZ');
    d.head.rotation.set(0.25, 0, 0, 'YXZ');
    // Steady beats; wings held out to glide in at the end, feet down.
    const beat = arriving && u > 0.8 ? 0.35 : 0.1 + Math.sin(this.time * WINGBEAT + d.phase) * 0.75;
    this.wings(d, 1, beat);
    if (u >= 1) {
      d.flight = null;
      if (arriving) {
        d.mode = 'swim';
        d.y = endY;
        this.world.splash(p.x, endY, p.z, 10, 0.7);
      } else {
        d.mode = 'gone';
        d.root.visible = false;
      }
    }
  }
}
