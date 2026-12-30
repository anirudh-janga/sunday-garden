import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { select, verifyDependencies } from './quick-plan.mjs';

const plan = JSON.parse(readFileSync(new URL('../../plan.json', import.meta.url)));

test('isolated flag edit selects the exact ID and one unchanged sibling', () => {
  const selection = select(plan, ['src/world/flag.ts', 'docs/flag.md']);
  assert.deepEqual(selection.sharedPaths, []);
  assert.deepEqual(selection.fixtures, [
    { story: 'A-flag', id: 'flag', role: 'affected' },
    { story: 'A-birdhouse', id: 'birdhouse', role: 'unchanged-sibling' },
  ]);
});

test('shared rendering expands an isolated selection with representative fixtures', () => {
  const path = 'src/render/wind.ts';
  const selection = select(plan, ['src/world/flag.ts', path]);
  assert.deepEqual(selection.sharedPaths, [path]);
  assert.deepEqual(selection.fixtures.map(fixture => fixture.id).slice(0, 4),
    ['flag', 'daisy', 'cottage', 'bird-robin']);
  assert.equal(selection.fixtures.at(-1).role, 'sibling');
});

test('a shared study keeps its declared exact story and lists sampled-out IDs', () => {
  const selection = select(plan, ['src/world/studies/daisies.ts'], '[F-sunflower] Soften the rays');
  assert.equal(selection.fixtures[0].id, 'sunflower');
  assert(selection.affected.includes('F-daisy'));
  assert(selection.sampledOut.length > 10);
  assert.equal(selection.fixtures.length, 7);
  assert.throws(() => select(plan, [], '[F-dais] Wrong ID'), /Unknown asset story/);
});

test('a study with several consumers expands despite one exact plan path', () => {
  const path = 'src/world/studies/small.ts';
  const selection = select(plan, [path]);
  assert.deepEqual(selection.sharedPaths, [path]);
  assert(selection.fixtures.some(fixture => fixture.id === 'path-daisy'));
});

test('cottage directory matches changes beneath its source path', () => {
  const selection = select(plan, ['src/world/cottage/face.ts']);
  assert(selection.affected.includes('A-cottage'));
  assert(selection.affected.includes('A-cottage-climbers'));
});

test('missing prerequisite names its story, missing file and revision', () => {
  assert.doesNotThrow(() => verifyDependencies(plan, existsSync, 'head'));
  assert.throws(
    () => verifyDependencies(plan, file => file !== 'tools/perf/gust.cjs' && existsSync(file), 'base'),
    /Missing quick dependency "gust" in base: tools\/perf\/gust\.cjs/,
  );
  const missing = structuredClone(plan);
  missing.waves[0].stories.find(story => story.id === 'quick').needs = ['cost', 'gust'];
  assert.throws(() => verifyDependencies(missing, existsSync, 'head'), /dependency "evidence".*head plan/);
});
