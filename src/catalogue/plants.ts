import * as THREE from 'three';
import { createRng } from '../core/random';
import { LEAF_TINTS } from '../game/flowerBrush';
import { addWind } from '../render/wind';
import { SPECIES, type FlowerSpecies } from '../world/flowerSpecies';
import { Flowers, LEAF_KINDS, type LeafKind } from '../world/flowers';
import { cloverGeometry, daisyGeometry } from '../world/edgePlants';
import { lawnFlower, meadowFlowers, mushrooms, woodFern } from '../world/studies/small';
import { FERN_TONE, MUSHROOM_CAPS } from '../world/forestFloor';
import { SEASONAL } from '../world/meadow';
import { PondPlants } from '../world/pondPlants';
import { REGIONS } from '../world/regions';
import { PALETTES, type Season } from '../world/season';
import { DRIFT, leafGeometry } from '../world/seasonFx';
import { oneTree, type TreeKind } from '../world/trees';
import { Vines, type VineKind } from '../world/vines';
import type { Ask, Entry, Made } from './entry';
import { Plot, settled } from './plot';

/** How big a flower is planted (see `FLOWER_SCALE` in the flower brush). */
const PLANTED = 1.2;
const OFF = 0.004;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** The far-off shape of everything that has one. */
function useFar(object: THREE.Object3D, far: boolean) {
  object.traverse((o) => {
    const lod = o.userData.lod as { near: THREE.BufferGeometry; far: THREE.BufferGeometry } | undefined;
    if (lod) (o as THREE.Mesh).geometry = far ? lod.far : lod.near;
  });
}

function flower(sp: FlowerSpecies, ask: Ask): Made {
  const flowers = new Flowers(SPECIES, () => {});
  const [petal, edge] = sp.colors[ask.look].split('|').map((c) => new THREE.Color(c));
  const wet = sp.zone === 'deep' || sp.zone === 'shallow';
  const plot = wet ? new Plot(ask, 1.8) : null;
  const y = plot ? plot.level - 0.004 : 0;
  // (Just off the middle: a plant's place decides its leanings, and at dead centre it is always past its best.)
  flowers.plant(sp, ask.plant, OFF, y, 0, 0.4, PLANTED, -60, sp.form.kind === 'foliage' ? 1 : ask.bloom, petal, edge ?? petal);
  useFar(flowers.group, ask.far);
  const object = new THREE.Group().add(flowers.group);
  if (plot) object.add(plot.group);
  const tall = sp.height[1] * PLANTED;
  const wide = Math.max(0.12, tall * 0.55, wet ? 0.35 : 0);
  return {
    object,
    ground: wet,
    box: wet ? new THREE.Box3(V(-wide, y, -wide), V(wide, y + tall, wide)) : undefined,
    update: (dt) => {
      flowers.update(dt);
      plot?.update(dt);
    },
    light: (l) => plot?.light(l),
  };
}

const flowersIn = (region: string, name: string): Entry[] =>
  SPECIES.filter((sp) => sp.region === region).map((sp) => ({
    id: sp.id,
    name: sp.name,
    group: 'Flowers',
    shelf: name,
    about: `${sp.latin}. ${sp.native}.`,
    looks: sp.colors.map((c) => c),
    blooms: sp.form.kind !== 'foliage',
    far: true,
    seasonal: true,
    make: (ask) => flower(sp, ask),
  }));

const LEAF_NAMES: Record<LeafKind, string> = { clump: 'Leafy clump', grass: 'Grass tuft', fern: 'Bed fern', hosta: 'Hosta leaves', silver: 'Silver leaves', box: 'Clipped box' };

const leaves: Entry[] = LEAF_KINDS.map((kind) => ({
  id: `leaf-${kind}`,
  name: LEAF_NAMES[kind],
  group: 'Greenery',
  shelf: 'Woven into beds',
  looks: LEAF_TINTS[kind],
  far: true,
  seasonal: true,
  make: (ask) => {
    const flowers = new Flowers(SPECIES, () => {});
    flowers.plantLeaf(kind, 0, 0, 0, 0.5, 1.2, -60, new THREE.Color(LEAF_TINTS[kind][ask.look]));
    useFar(flowers.group, ask.far);
    return { object: flowers.group, update: (dt) => flowers.update(dt) };
  },
}));

const CLIMBERS: [VineKind, string][] = [['rose', 'Climbing rose'], ['clematis', 'Clematis'], ['honeysuckle', 'Honeysuckle'], ['ivy', 'Ivy'], ['wisteria', 'Wisteria']];

const vines: Entry[] = CLIMBERS.map(([kind, name]) => ({
  id: `vine-${kind}`,
  name,
  group: 'Greenery',
  shelf: 'Climbers',
  about: 'Grown up a bare post and along a rail, so the whole plant can be seen.',
  looks: ['One', 'Two', 'Three'],
  seasonal: true,
  make: ({ look, season }) => {
    const v = new Vines(season);
    const path = [V(-0.75, 0, 0), V(-0.75, 0.4, 0), V(-0.75, 0.85, 0), V(-0.7, 1.05, 0), V(-0.3, 1.1, 0), V(0.2, 1.08, 0), V(0.8, 1.1, 0)];
    const flat = kind === 'ivy' || kind === 'wisteria';
    settled(() => v.climb(path, { kind, owner: 1, seed: 40 + look * 31, ...(flat ? { face: V(0, 0, 1) } : { wrap: 0.045 }) }));
    return { object: v.group, update: (dt) => v.update(dt) };
  },
}));

const treeLooks = (kind: TreeKind, n: number) => Array.from({ length: n }, (_, i) => `${kind === 'bush' ? 'Bush' : 'Tree'} ${i + 1}`);
const tree = (kind: TreeKind, name: string, n: number, about: string): Entry => ({
  id: `tree-${kind}`,
  name,
  group: 'Greenery',
  shelf: 'The woods',
  about,
  looks: treeLooks(kind, n),
  far: kind !== 'bush',
  seasonal: true,
  make: ({ look, season, far }) => {
    const tones = kind === 'pine' ? PALETTES[season].pine : PALETTES[season].canopy;
    return { object: oneTree(kind, 60 + look * 17, tones[look % tones.length], far ? 'far' : 'near') };
  },
});

/** A still, small geometry, given the wind it has in the garden. */
function sprig(geo: THREE.BufferGeometry, tint: string, height: string | null, sway: number, scale: number): Made {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: !!geo.attributes.color, side: THREE.DoubleSide });
  if (height) addWind(mat, height, undefined, sway);
  const mesh = new THREE.InstancedMesh(geo, mat, 1);
  mesh.setMatrixAt(0, new THREE.Matrix4().makeScale(scale, scale, scale));
  mesh.setColorAt(0, new THREE.Color(tint));
  mesh.castShadow = mesh.receiveShadow = true;
  return { object: mesh };
}

const MEADOW = (Object.keys(SEASONAL) as Season[]).flatMap((season) => SEASONAL[season].flatMap(([kind, colours], k) => colours.map((colour) => ({ season, kind, colour, k }))));
const KIND_NAMES = { disc: 'Meadow daisies', cup: 'Meadow cups', bell: 'Meadow bells', spray: 'Meadow sprays' } as const;

const wild: Entry[] = [
  ...(Object.keys(KIND_NAMES) as (keyof typeof KIND_NAMES)[]).map((kind): Entry => {
    const all = MEADOW.filter((m) => m.kind === kind);
    return {
      id: `meadow-${kind}`,
      name: KIND_NAMES[kind],
      group: 'Greenery',
      shelf: 'The meadow',
      looks: all.map((m) => `${m.season} ${m.colour}`),
      make: ({ look }) => sprig(meadowFlowers(createRng(90 + all[look].k), kind), all[look].colour, 'clamp(position.y * 4.0, 0.0, 1.0)', 0.6, 1.8),
    };
  }),
  {
    id: 'meadow-speck',
    name: 'Lawn speckles',
    group: 'Greenery',
    shelf: 'The meadow',
    about: 'The tiniest wild flowers, scattered over the grass in their hundreds.',
    looks: PALETTES.summer.wildflowers,
    make: ({ look }) => sprig(lawnFlower(), PALETTES.summer.wildflowers[look], null, 0, 0.045),
  },
  { id: 'clover', name: 'Path clover', group: 'Greenery', shelf: 'The meadow', make: () => sprig(cloverGeometry(3), '#ffffff', 'clamp(position.y * 4.0, 0.0, 1.0)', 0.9, 1.1) },
  {
    id: 'path-daisy',
    name: 'Path daisies',
    group: 'Greenery',
    shelf: 'The meadow',
    looks: PALETTES.summer.wildflowers,
    make: ({ look }) => sprig(daisyGeometry(9), `#${new THREE.Color(PALETTES.summer.wildflowers[look]).lerp(new THREE.Color('#ffffff'), 0.45).getHexString()}`, 'clamp(position.y * 4.0, 0.0, 1.0)', 0.9, 1.1),
  },
  {
    id: 'wood-fern',
    name: 'Wood fern',
    group: 'Greenery',
    shelf: 'The woods',
    looks: ['One', 'Two', 'Three'],
    seasonal: true,
    make: ({ look, season }) => sprig(woodFern(createRng(77 + look), new THREE.Color(FERN_TONE[season])), '#ffffff', 'clamp(position.y * 2.5, 0.0, 1.0)', 0.5, 1),
  },
  {
    id: 'mushrooms',
    name: 'Mushrooms',
    group: 'Greenery',
    shelf: 'The woods',
    looks: MUSHROOM_CAPS,
    make: ({ look }) => sprig(mushrooms(createRng(120 + look), new THREE.Color(MUSHROOM_CAPS[look])), '#ffffff', null, 0, 1.1),
  },
];

/** A pond plant, on water. */
const afloat = (id: string, name: string, looks: string[], box: THREE.Box3, add: (p: PondPlants, y: number, look: number) => void): Entry => ({
  id,
  name,
  group: 'Greenery',
  shelf: 'The pond',
  looks,
  seasonal: true,
  make: (ask) => {
    const plot = new Plot(ask, 1.8);
    const plants = new PondPlants(ask.season);
    settled(() => {
      add(plants, plot.level, ask.look);
      plants.update(5);
    });
    return {
      object: new THREE.Group().add(plot.group, plants.group),
      ground: true,
      box: box.clone().translate(V(0, plot.level, 0)),
      update: (dt) => {
        plants.update(dt);
        plot.update(dt);
      },
      light: (l) => plot.light(l),
    };
  },
});
const LILIES = ['#fbf7f1', '#f4bfd0', '#f8dbe1'];

const pond: Entry[] = [
  afloat('lily-pad', 'Lily pad', ['One', 'Two', 'Three'], new THREE.Box3(V(-0.24, 0, -0.24), V(0.24, 0.06, 0.24)), (p, y, k) => p.pad(0, y + 0.004, 0, 0.22, 0, k)),
  afloat('pond-lily', 'Pond lily', LILIES, new THREE.Box3(V(-0.24, 0, -0.24), V(0.24, 0.12, 0.24)), (p, y, k) => {
    p.pad(0, y + 0.004, 0, 0.22, 0);
    p.lily(0, y + 0.015, 0, 0.1, LILIES[k], 0);
  }),
  afloat('reeds', 'Reeds', ['With a bulrush', 'Leaves alone', 'Bulrushes'], new THREE.Box3(V(-0.3, 0, -0.3), V(0.3, 1.1, 0.3)), (p, y, k) => p.reed(0, y - 0.05, 0, 1.1, 0, k)),
];

const DRIFTING: [Season, string][] = [['spring', 'Blossom petal'], ['summer', 'Drifting seed'], ['autumn', 'Falling leaf']];
const drifting: Entry[] = DRIFTING.map(([season, name]) => ({
  id: `drift-${season}`,
  name,
  group: 'Greenery',
  shelf: 'In the air',
  about: `Blown across the garden in ${season}.`,
  looks: DRIFT[season].colors,
  pitch: 0.6,
  make: ({ look }) => {
    const { size, colors } = DRIFT[season];
    const one = new THREE.Mesh(leafGeometry(season), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: true, color: colors[look] }));
    one.scale.setScalar(size[1] * 2.2);
    one.position.y = size[1] * 2.5;
    one.castShadow = one.receiveShadow = true;
    let t = 0;
    return {
      object: new THREE.Group().add(one),
      update: (dt) => {
        t += dt;
        one.rotation.set(Math.sin(t * 0.8) * 0.5, t * 0.5, Math.sin(t * 1.1) * 0.4);
      },
    };
  },
}));

export const PLANTS: Entry[] = [
  ...REGIONS.flatMap((r) => flowersIn(r.key, r.name)),
  ...leaves,
  ...vines,
  tree('broadleaf', 'Broadleaf tree', 6, 'The round-headed trees that make up most of the wood.'),
  tree('birch', 'Birch', 3, 'Pale trunks here and there among the others.'),
  tree('pine', 'Fir', 4, 'Dark evergreens, the same all year.'),
  tree('bush', 'Bush', 4, 'The soft fringe where the meadow meets the trees.'),
  ...wild,
  ...pond,
  ...drifting,
];

