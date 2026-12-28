import { TAU, birdBeat, butterflyBeat, drawnTurn, figure, songbirdBeat, swing } from '../core/movement';
import * as THREE from 'three';
import { createRng } from '../core/random';
import { KINDS as BEES, buildBee } from '../world/bees';
import { COATS, WHITE, buildBunny } from '../world/bunnies';
import { Butterflies, KINDS as BUTTERFLIES } from '../world/butterflies';
import { KINDS as DRAGONFLIES, build as buildDragonfly } from '../world/dragonflies';
import { buildDuck, type Look } from '../world/ducks';
import { Fish, VARIETIES } from '../world/fish';
import { FLOCK_COLORS, FlyingBirds, SONGBIRD_COLORS } from '../world/flyingBirds';
import { KINDS as HUMMINGBIRDS, build as buildHummingbird } from '../world/hummingbirds';
import { foldWing } from '../world/loft';
import { NightMagic } from '../world/nightMagic';
import { KINDS as BIRDS, buildBird } from '../world/perchingBirds';
import { Splash } from '../world/splash';
import type { Entry } from './entry';
import { Plot } from './plot';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const slug = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, '-');
const cast = <T extends THREE.Object3D>(o: T): T => {
  o.traverse((m) => (m.castShadow = true));
  return o;
};
const entry = (shelf: string, e: Omit<Entry, 'group' | 'shelf'>): Entry => ({ group: 'Creatures', shelf, ...e });

const butterflies = BUTTERFLIES.map((k, i) =>
  entry('Butterflies', {
    id: `butterfly-${slug(k.name)}`,
    name: cap(k.name),
    about: `Seen in ${k.seasons.join(' and ')}.`,
    looks: ['Wings open', 'Fluttering', 'Wings closed', 'Sipping'],
    pitch: 0.95,
    make: ({ look }) => {
      const b = new Butterflies(k.seasons[0], { beds: () => [], meadow: () => null, meadowCount: () => 0, stone: () => null, mud: () => null, edge: () => V(0, 0, 0), wind: () => new THREE.Vector2() });
      const [open, amp, speed] = [[0.08, 0, 1], [0.3, swing(figure('butterfly', 'stroke')), drawnTurn(butterflyBeat(k.name))], [1.38, 0, 1], [0.75, 0.55, 1.3]][look];
      b.pose(i, V(0, 0.16, 0), k.size, open, amp, speed);
      const r = 0.032 * 3.6 * k.size;
      return { object: b.group, box: new THREE.Box3(V(-r, 0.16 - r * 0.3, -r), V(r, 0.16 + r * 0.5, r)), update: (dt) => b.beat(dt) };
    },
  }),
);

/** Something with a pair (or two) of beating wings, at rest or on the wing. */
const flier = (shelf: string, id: string, name: string, make: () => { group: THREE.Group; wings: THREE.Object3D[] }, beat: (wings: THREE.Object3D[], t: number) => void, fold?: (wings: THREE.Object3D[]) => void): Entry =>
  entry(shelf, {
    id,
    name: cap(name),
    looks: ['At rest', 'On the wing'],
    pitch: 0.55,
    make: ({ look }) => {
      const { group, wings } = make();
      group.position.y = 0.14;
      fold?.(wings);
      if (look) wings.forEach((w) => (w.rotation.y = Math.abs(w.rotation.y) > 3 ? Math.PI : Math.abs(w.rotation.y) > 1 ? 0 : w.rotation.y));
      let t = 0;
      return {
        object: cast(new THREE.Group().add(group)),
        update: (dt) => {
          t += dt;
          if (look) beat(wings, t);
        },
      };
    },
  });

/** (A bee's second wing is the first turned round; the others are mirrored.) */
const flap = (beat: number, stroke: number, behind = 0) => (wings: THREE.Object3D[], t: number) => wings.forEach((w, i) => (w.rotation.z = (w.scale.x < 0 ? -1 : 1) * Math.sin(t * drawnTurn(beat) - (i > 1 ? (behind * TAU) / 360 : 0)) * swing(stroke)));
/** Wings folded back along the body, as when it perches. */
const folded = (wings: THREE.Object3D[], turn: number, drop: number, lift = 0) => {
  wings[0].rotation.set(0, -turn, drop - lift);
  wings[1].rotation.set(0, turn, lift - drop);
};

const DUCKS: [Look, string][] = [['drake', 'Drake'], ['hen', 'Hen'], ['white', 'White duck'], ['chick', 'Duckling'], ['whiteChick', 'White duckling']];

const ducks = DUCKS.map(([look, name]) =>
  entry('Ducks', {
    id: `duck-${slug(look)}`,
    name,
    looks: look.toLowerCase().includes('chick') ? ['On land', 'Swimming'] : ['On land', 'Swimming', 'Wings open'],
    make: (ask) => {
      const d = buildDuck(look, createRng(3));
      cast(d.root);
      const object = new THREE.Group().add(d.root);
      const plot = ask.look === 1 ? new Plot(ask, 2) : null;
      if (plot) {
        object.add(plot.group);
        d.root.position.y = plot.level;
      }
      const size = new THREE.Box3().setFromObject(d.root);
      const wide = ask.look === 2;
      let t = 0;
      return {
        object,
        ground: !!plot,
        box: plot ? size : undefined,
        update: (dt) => {
          t += dt;
          if (wide) folded(d.wings, 0, 0, 0.25 + Math.sin(t * drawnTurn(birdBeat(figure('duck', 'mass'), figure('duck', 'span'), figure('duck', 'aspect')))) * 0.6);
          else d.wings.forEach((w, i) => foldWing(w, i ? 1 : -1, 1));
          d.head.rotation.y = Math.sin(t * 0.7) * 0.4;
          plot?.update(dt);
        },
        light: (l) => plot?.light(l),
      };
    },
  }),
);

const bunnies = [false, true].map((baby) =>
  entry('Bunnies', {
    id: baby ? 'bunny-baby' : 'bunny',
    name: baby ? 'Baby bunny' : 'Bunny',
    looks: [...COATS, WHITE].map((c) => c.coat),
    make: ({ look }) => {
      const b = buildBunny([...COATS, WHITE][look], baby, createRng(4));
      let t = 0;
      return {
        object: cast(new THREE.Group().add(b.root)),
        update: (dt) => {
          t += dt;
          b.head.rotation.y = Math.sin(t * 0.6) * 0.3;
          b.ears.forEach((e, i) => (e.rotation.set(-0.15 - Math.max(0, Math.sin(t * 2.3 + i * 2) - 0.92) * 6, 0, i ? -0.22 : 0.22)));
        },
      };
    },
  }),
);

const FISH = ['Golden orange koi', 'White koi with red', 'Yellow koi', 'White koi, red and black'];
const fish = VARIETIES.map((_, k) =>
  entry('Fish', {
    id: `fish-${k + 1}`,
    name: FISH[k],
    looks: ['Out of the water', 'In the pond'],
    pitch: 1,
    make: (ask) => {
      const plot = new Plot(ask, 2);
      const f = new Fish(plot.ponds, new Splash(), () => {});
      const wet = ask.look === 1;
      const at = V(0, wet ? plot.level - 0.07 : 0.12, 0);
      const object = new THREE.Group().add(f.group);
      if (wet) object.add(plot.group);
      let t = 0;
      return {
        object,
        ground: wet,
        box: new THREE.Box3(at.clone().add(V(-0.21, -0.04, -0.07)), at.clone().add(V(0.12, 0.04, 0.07))),
        update: (dt) => {
          t += dt;
          f.pose(k, at, t, 0.7);
          plot.update(dt);
        },
        light: (l) => plot.light(l),
      };
    },
  }),
);

const songbirds = BIRDS.map((k) =>
  entry('Birds', {
    id: `bird-${slug(k.name)}`,
    name: cap(k.name),
    looks: ['Perched', 'Wings open'],
    make: ({ look }) => {
      const b = buildBird(k, createRng(5));
      let t = 0;
      return {
        object: cast(new THREE.Group().add(b.group)),
        update: (dt) => {
          t += dt;
          b.head.rotation.y = Math.sin(t * 0.9) * 0.5;
          if (look) folded(b.wings, 0, 0, Math.sin(t * drawnTurn(songbirdBeat(k.name))) * 0.8);
          else b.wings.forEach((w, i) => foldWing(w, i ? 1 : -1, 1));
        },
      };
    },
  }),
);

const overhead = entry('Birds', {
  id: 'bird-overhead',
  name: 'Bird overhead',
  about: 'The songbirds and little flocks that cross high above the trees.',
  looks: [...SONGBIRD_COLORS, ...FLOCK_COLORS],
  pitch: 0.7,
  make: ({ look }) => {
    const birds = new FlyingBirds(() => 0, 60);
    const at = V(0, 0.4, 0);
    let t = 0;
    return {
      object: birds.mesh,
      box: new THREE.Box3(V(-0.7, 0.2, -0.45), V(0.7, 0.6, 0.45)),
      update: (dt) => {
        t += dt;
        birds.pose([...SONGBIRD_COLORS, ...FLOCK_COLORS][look], at, t % 4 < 2.4 ? 1 : 0.08, dt);
      },
    };
  },
});

const fireflies = entry('Insects', {
  id: 'fireflies',
  name: 'Fireflies',
  about: 'Out after dark, rising from the flowers.',
  time: 1,
  make: () => {
    const night = new NightMagic(() => {}, () => 0, (rng) => V((rng() - 0.5) * 2, 0.4, (rng() - 0.5) * 2));
    return { object: night.group, box: new THREE.Box3(V(-1.4, 0, -1.4), V(1.4, 1.5, 1.4)), update: (dt) => night.update(dt), light: (l) => night.setNight(l.night, l.night) };
  },
});

export const CREATURES: Entry[] = [
  ...butterflies,
  ...BEES.map((k) => flier('Insects', `bee-${slug(k.name)}`, k.name, () => buildBee(k), flap(figure('bee', `beat:${k.name}`), figure('bee', `stroke:${k.name}`)))),
  ...DRAGONFLIES.map((k) => flier('Insects', `dragonfly-${slug(k.name)}`, k.name, () => buildDragonfly(k), flap(figure('dragonfly', `beat:${k.name}`), figure('dragonfly', `stroke:${k.name}`), figure('dragonfly', 'phase')))),
  fireflies,
  ...songbirds,
  ...HUMMINGBIRDS.map((k) => flier('Birds', `hummingbird-${slug(k.name)}`, `${k.name} hummingbird`, () => buildHummingbird(k), flap(figure('hummingbird', 'beat'), figure('hummingbird', 'stroke')), (w) => folded(w, 1.3, 0.2))),
  overhead,
  ...ducks,
  ...bunnies,
  ...fish,
];
