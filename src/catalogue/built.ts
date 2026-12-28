import * as THREE from 'three';
import { BridgeBuilder } from '../game/bridgeBuilder';
import { FenceBuilder } from '../game/fenceBuilder';
import { PathBuilder } from '../game/pathBuilder';
import { Boulders, SHAPES as BOULDERS } from '../world/boulders';
import { Cottage } from '../world/cottage';
import { EdgePlants } from '../world/edgePlants';
import { Fences, type FenceStyle } from '../world/fences';
import { NightMagic, type NightLight } from '../world/nightMagic';
import { Props, type PropKind } from '../world/props';
import { PALETTES } from '../world/season';
import { SHAPES as STONES, Stones, type StoneKind } from '../world/stones';
import { Vines } from '../world/vines';
import type { Wildflowers } from '../world/wildflowers';
import type { Entry } from './entry';
import { Plot, settled } from './plot';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const flat = () => 0;
/** The builders clear wild flowers out of their way; there are none here. */
const NO_FLOWERS = { clearNear() {} } as unknown as Wildflowers;
const entry = (shelf: string, e: Omit<Entry, 'group' | 'shelf'>): Entry => ({ group: 'Built things', shelf, ...e });
const numbered = (n: number) => Array.from({ length: n }, (_, i) => String(i + 1));

const cottage = (id: string, name: string, about: string, climbers: boolean) =>
  entry('Buildings', {
    id,
    name,
    about,
    seasonal: true,
    pitch: 0.22,
    make: ({ season, wind }) => {
      const house = new Cottage(V(0, 0, 0), -0.18, 20261055, season);
      const object = new THREE.Group().add(house.group, house.smokePoints);
      const night = new NightMagic((out: NightLight[]) => house.nightLights(out), flat, () => null);
      object.add(night.group);
      const vines = new Vines(season);
      object.add(vines.group);
      if (climbers) settled(() => house.vinePaths().forEach((v) => vines.climb(v.points, { kind: v.kind, owner: -1, seed: v.seed, face: v.face })));
      house.group.updateMatrixWorld(true);
      for (let i = 0; i < 60; i++) house.update(0.1, wind); // (its smoke already rising)
      const box = new THREE.Box3().setFromObject(house.group);
      return {
        object,
        box,
        update: (dt) => {
          house.update(dt, wind);
          night.update(dt);
          vines.update(dt);
        },
        light: (l) => {
          house.setNight(l.night);
          night.setNight(l.night, l.night);
        },
      };
    },
  });

const PROPS: [PropKind, string, number, number?][] = [['gazebo', 'Gazebo', 3], ['bench', 'Bench', 4], ['lantern', 'Lantern', 3, 0.95], ['birdhouse', 'Birdhouse', 5], ['flag', 'Flag', 3], ['chimes', 'Wind chimes', 1]];

const props = PROPS.map(([kind, name, n, time]) =>
  entry(kind === 'gazebo' ? 'Buildings' : 'Decorations', {
    id: kind,
    name,
    looks: numbered(n),
    time,
    make: ({ look, wind }) => {
      const all = new Props(() => {});
      all.wind = wind;
      const p = all.pick(kind, look);
      all.move(p, 0, 0, 0, 0);
      settled(() => {
        all.drop(p);
        all.update(0.1);
        all.update(8);
      });
      const night = new NightMagic((out: NightLight[]) => all.nightLights(out), flat, () => null);
      const object = new THREE.Group().add(all.group, night.group);
      all.group.updateMatrixWorld(true);
      return {
        object,
        box: new THREE.Box3().setFromObject(all.group),
        update: (dt) => {
          all.update(dt);
          night.update(dt);
        },
        light: (l) => {
          all.setNight(l.night);
          night.setNight(l.night, l.night);
        },
      };
    },
  }),
);

const FENCES: [FenceStyle, string][] = [['picket', 'Picket fence'], ['rustic', 'Rustic fence'], ['hedge', 'Hedge'], ['wall', 'Dry stone wall'], ['boxEdge', 'Box edging'], ['stoneEdge', 'Stone edging'], ['brickEdge', 'Brick edging'], ['willowEdge', 'Willow edging'], ['picketEdge', 'Little picket edging']];

const fences = FENCES.map(([style, name]) =>
  entry('Fences and edgings', {
    id: `fence-${slug(style)}`,
    name,
    looks: ['A run', 'Round a bend', 'Across a path', 'With climbers'].slice(0, ['picket', 'rustic', 'wall'].includes(style) ? 4 : 3),
    seasonal: style === 'picket' || style === 'rustic' || style === 'wall',
    make: ({ look, season }) => {
      const parts = new Fences(() => {});
      const vines = new Vines(season);
      const away = look === 2 ? (x: number) => Math.abs(x) : () => 99;
      const build = new FenceBuilder(parts, NO_FLOWERS, flat, away, () => false, look === 3 ? vines : null);
      build.style = style;
      const half = style.endsWith('Edge') ? 1.2 : 2;
      settled(() => {
        build.begin(V(-half, 0, 0));
        const n = 40;
        for (let i = 1; i <= n; i++) {
          const t = i / n;
          if (look === 1) build.extend(V(-half * Math.cos(t * Math.PI), 0, -half * Math.sin(t * Math.PI)));
          else build.extend(V(-half + 2 * half * t, 0, 0));
        }
        build.end();
        parts.update(0.1);
        parts.update(20);
      });
      return {
        object: new THREE.Group().add(parts.group, vines.group),
        update: (dt) => {
          parts.update(dt);
          vines.update(dt);
        },
      };
    },
  }),
);
function slug(s: string) {
  return s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
}

const bridge = entry('Ponds and paths', {
  id: 'bridge',
  name: 'Footbridge',
  looks: ['Short', 'Long'],
  make: (ask) => {
    const plot = new Plot(ask, ask.look ? 2.6 : 1.5);
    const parts = new Fences(() => {});
    const build = new BridgeBuilder(parts, NO_FLOWERS, plot.heightAt, () => 1, () => {});
    const half = ask.look ? 3 : 1.9;
    settled(() => {
      build.begin(V(0, 0, half));
      build.extend(V(0, 0, -half));
      build.end();
      parts.update(0.1);
      parts.update(30);
    });
    const y = plot.heightAt(0, 0);
    return {
      object: new THREE.Group().add(plot.group, parts.group),
      ground: true,
      box: new THREE.Box3(V(-0.7, y, -half), V(0.7, y + 1.5, half)),
      update: (dt) => {
        parts.update(dt);
        plot.update(dt);
      },
      light: (l) => plot.light(l),
    };
  },
});

const pond = entry('Ponds and paths', {
  id: 'pond',
  name: 'Pond',
  about: 'The water alone, with no plants or fish.',
  pitch: 0.6,
  make: (ask) => {
    const plot = new Plot(ask, 2);
    return { object: plot.group, ground: true, box: new THREE.Box3(V(-2.2, plot.level - 0.1, -2.2), V(3.2, plot.level + 0.2, 2.6)), update: (dt) => plot.update(dt), light: (l) => plot.light(l) };
  },
});

const lawn = entry('Ponds and paths', {
  id: 'lawn',
  name: 'Lawn',
  seasonal: true,
  pitch: 0.6,
  make: (ask) => {
    const plot = new Plot(ask);
    return { object: plot.group, ground: true, box: new THREE.Box3(V(-2, plot.level, -2), V(2, plot.level + 0.1, 2)), update: (dt) => plot.update(dt) };
  },
});

const path = entry('Ponds and paths', {
  id: 'path',
  name: 'Stone path',
  about: 'Stepping stones set in the lawn, with clover and daisies along the edge.',
  pitch: 0.7,
  make: (ask) => {
    const plot = new Plot(ask);
    const stones = new Stones(() => {});
    const edges = new EdgePlants(PALETTES[ask.season].wildflowers);
    const build = new PathBuilder(plot.ground, plot.paint, stones, edges, NO_FLOWERS, () => false);
    settled(() => {
      build.begin(V(-2.2, 0, 0.5));
      for (let i = 1; i <= 60; i++) build.extend(V(-2.2 + (4.4 * i) / 60, 0, 0.5 * Math.cos((i / 60) * Math.PI * 1.5)));
      build.end();
      for (let i = 0; i < 40; i++) {
        stones.update(0.25);
        edges.update(0.25);
      }
    });
    return {
      object: new THREE.Group().add(plot.group, stones.group, edges.group),
      ground: true,
      box: new THREE.Box3(V(-2.2, plot.level - 0.05, -0.7), V(2.2, plot.level + 0.15, 0.8)),
      update: (dt) => {
        stones.update(dt);
        edges.update(dt);
        plot.update(dt);
      },
    };
  },
});

const stones = (Object.keys(STONES) as StoneKind[]).map((kind) =>
  entry('Stones', {
    id: `stone-${kind}`,
    name: kind === 'step' ? 'Stepping stone' : 'Shore stone',
    looks: numbered(STONES[kind]),
    far: true,
    pitch: 0.55,
    make: ({ look, far }) => {
      const all = new Stones(() => {});
      settled(() => {
        const s = kind === 'step' ? V(1.27, 0.9, 1.27) : V(0.4, 0.36, 0.39);
        all.add(kind, 0, 0, 0, s, 0.5, 0.26, new THREE.Color(kind === 'step' ? '#c9c2b4' : '#b4aea2'), 0, 0, look);
        for (let i = 0; i < 20; i++) all.update(0.25);
      });
      all.group.traverse((o) => {
        if (far && o.userData.lod) (o as THREE.Mesh).geometry = o.userData.lod.far;
      });
      return { object: all.group, update: (dt) => all.update(dt) };
    },
  }),
);

const boulder = entry('Stones', {
  id: 'boulder',
  name: 'Boulder',
  about: 'With its moss grown in.',
  looks: numbered(BOULDERS),
  make: ({ look }) => {
    const all = new Boulders(() => {});
    settled(() => {
      all.add(0, 0, 0, 1, 0, look);
      for (let i = 0; i < 20; i++) all.update(0.25);
    });
    return { object: all.group, update: (dt) => all.update(dt) };
  },
});

export const BUILT: Entry[] = [cottage('cottage', 'The cottage', 'The house on its own, before anything climbs it.', false), cottage('cottage-climbers', 'The cottage in flower', 'With its roses, wisteria and ivy grown.', true), ...props, ...fences, bridge, path, pond, lawn, ...stones, boulder];
