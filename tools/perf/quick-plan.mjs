// Select bounded catalogue coverage from the planned asset IDs and a PR's changed paths.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

const dependencyFiles = {
  capture: ['tools/perf/capture.cjs', 'tools/perf/catalogue.cjs'],
  cost: ['tools/perf/cost.cjs', 'tools/perf/cost-compare.cjs', 'tools/perf/shapebudget.ts'],
  gust: ['tools/perf/gust.cjs', 'src/catalogue/gust.ts'],
  evidence: ['tools/perf/evidence.mjs', 'tools/perf/evidence.schema.json'],
};
const representatives = ['F-daisy', 'A-cottage', 'A-bird-robin'];
const maxAffected = 6;
const isAsset = story => /^[FA]-/.test(story.id);
const runtimePath = /^(?:src\/|assets\/|public\/|index\.html$|catalogue\.html$|package(?:-lock)?\.json$|vite\.config\.|tsconfig\.json$)/;
const knownShared = new Map([
  ['src/world/studies/small.ts', ['F-bluebell', 'A-path-daisy']],
  ['src/world/chimes.ts', ['A-chimes', 'A-cottage']],
]);

export function verifyDependencies(plan, hasFile, label) {
  const stories = plan.waves.flatMap(wave => wave.stories);
  const quick = stories.find(story => story.id === 'quick');
  assert(quick, 'Missing quick story in ' + label);
  for (const [id, files] of Object.entries(dependencyFiles)) {
    // Capture is an indirect dependency through gust, cost and evidence.
    assert(stories.some(story => story.id === id) && (id === 'capture' || quick.needs?.includes(id)),
      `Missing quick dependency "${id}" in ${label} plan`);
    for (const file of files) {
      assert(hasFile(file), `Missing quick dependency "${id}" in ${label}: ${file}`);
    }
  }
}

export function select(plan, paths, title = '') {
  const groups = plan.waves.map(wave => wave.stories.filter(isAsset));
  const assets = new Map(groups.flat().map(story => [story.id, story]));
  const declared = title.match(/^\[([FA]-[a-z0-9-]+)\](?:\s|$)/)?.[1];
  if (declared) assert(assets.has(declared), `Unknown asset story in PR title: ${declared}`);

  const affected = new Set();
  const sharedPaths = [];
  for (const file of paths) {
    const mapped = [...assets.values()]
      .filter(asset => asset.file.endsWith('/') ? file.startsWith(asset.file) : file === asset.file)
      .map(asset => asset.id);
    for (const id of [...mapped, ...(knownShared.get(file) ?? [])]) {
      assert(assets.has(id), `Shared fixture "${id}" is missing from plan.json`);
      affected.add(id);
    }
    if (knownShared.has(file) || mapped.length > 1 || (!mapped.length && runtimePath.test(file))) {
      sharedPaths.push(file);
    }
  }

  if (declared) affected.add(declared);
  const required = new Set(declared ? [declared] : []);
  // Keep all IDs from isolated changes ahead of any shared-module sampling.
  for (const file of paths) {
    const exact = [...assets.values()].filter(asset => asset.file === file);
    if (exact.length === 1 && !knownShared.has(file)) required.add(exact[0].id);
  }
  assert(required.size <= maxAffected, `Quick capture supports at most ${maxAffected} isolated IDs per PR`);
  const chosen = new Set(required);
  if (sharedPaths.length) {
    for (const id of representatives) {
      assert(assets.has(id), `Shared fixture "${id}" is missing from plan.json`);
      if (chosen.size < maxAffected) chosen.add(id);
    }
  }
  for (const id of affected) if (chosen.size < maxAffected) chosen.add(id);
  if (!chosen.size) chosen.add('F-daisy');

  const primary = chosen.values().next().value;
  const family = groups.find(group => group.some(story => story.id === primary));
  const offset = family.findIndex(story => story.id === primary);
  const neighbors = [...family.slice(0, offset).reverse(), ...family.slice(offset + 1), ...assets.values()];
  const sibling = neighbors.find(story => !chosen.has(story.id) && !affected.has(story.id));
  assert(sibling, `No sibling fixture available for ${primary}`);
  return {
    paths,
    sharedPaths,
    affected: [...affected],
    sampledOut: [...affected].filter(id => !chosen.has(id)),
    fixtures: [...[...chosen].map(story => ({ story, role: affected.has(story) ? 'affected' : 'smoke' })),
      { story: sibling.id, role: sharedPaths.length ? 'sibling' : 'unchanged-sibling' }]
      .map(({ story, role }) => ({ story, id: story.slice(2), role })),
  };
}

function main() {
  const { values } = parseArgs({
    options: {
      base: { type: 'string' }, head: { type: 'string' },
      path: { type: 'string', multiple: true }, title: { type: 'string', default: '' },
    },
  });
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  const readPlan = ref => JSON.parse(ref ? git('show', `${ref}:plan.json`) : readFileSync('plan.json', 'utf8'));
  const resolve = ref => git('rev-parse', '--verify', '--end-of-options', `${ref}^{commit}`).trim();
  assert.equal(Boolean(values.base), Boolean(values.head), 'Supply both --base and --head, or neither');
  assert(!values.path || !values.base, 'Use --path for a working-tree fixture or --base and --head for a Git diff');
  const base = values.base ? resolve(values.base) : null;
  const head = values.head ? resolve(values.head) : null;
  const plan = readPlan(head);
  verifyDependencies(plan, head ? file => git('ls-tree', head, '--', file).trim() : existsSync, 'head');
  if (base) verifyDependencies(readPlan(base), file => git('ls-tree', base, '--', file).trim(), 'base');
  const paths = base
    ? git('diff', '--name-only', '--no-renames', '-z', base, head, '--').split('\0').filter(Boolean)
    : values.path ?? [];
  console.log(JSON.stringify({ base, head, ...select(plan, paths, values.title) }, null, 2));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
