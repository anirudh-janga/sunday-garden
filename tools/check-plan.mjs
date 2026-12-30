// Run from repository root using Node 22. No dependencies or GPU needed.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const read = path => readFileSync(path, 'utf8');
const { waves, ...rules } = JSON.parse(read('plan.json'));
const catalogue = new Map();
let prefix;
for (const line of read('PLAN.md').split('\n')) {
  if (line.startsWith('## ')) prefix = line.startsWith('## Flowers:') ? 'F-' : 'A-';
  const match = line.match(/^- \*\*.*?\*\* \(\x60([^\x60]+)\x60\)/);
  if (!match) continue;
  const key = prefix + match[1];
  assert(!catalogue.has(key), 'Duplicate catalogue ID ' + key);
  catalogue.set(key, line);
}
assert(catalogue.size, 'No catalogue entries found');
const all = new Map();
const waveIds = new Set();
const remaining = new Set(catalogue.keys());
for (const [i, wave] of waves.entries()) {
  assert(wave.id && !waveIds.has(wave.id), 'Invalid wave ' + wave.id);
  waveIds.add(wave.id);
  assert.equal(wave.stories.at(-1)?.id, 'review-' + wave.id, 'Missing final audit');
  for (const story of wave.stories) {
    const { id, size, file, target, task, accept, needs = [] } = story;
    assert(id && !all.has(id), 'Duplicate or missing story ' + id);
    assert(['S','M'].includes(size), 'Invalid size ' + id);
    for (const dep of needs) assert(all.has(dep), id + ' requires earlier ' + dep);
    if (/^[FA]-/.test(id)) {
      assert(remaining.delete(id), 'Unknown object ' + id);
      assert(file?.startsWith('src/') && target, 'Incomplete asset ' + id);
      if (id.startsWith('A-')) {
        assert(![...remaining].some(x => x.startsWith('F-')), 'Finish flowers first');
      }
    } else assert(task && accept, 'Missing task or acceptance ' + id);
    if (wave.id === 'world') assert.equal(remaining.size, 0, 'Finish catalogue first');
    all.set(id, { wave: wave.id, title: wave.title, previousAudit: i ? waves[i-1].stories.at(-1).id : null, story });
  }
}
assert.equal(remaining.size, 0, 'Missing ' + [...remaining].join(', '));
const key = process.argv[2];
if (key) {
  assert(all.has(key), 'Unknown story ' + key);
  const entry = all.get(key);
  const section = catalogue.get(key);
  const reference = section && read('PLAN.md').split(section)[1].split('\n').slice(1,4);
  const review = key.startsWith('review-') ? waves.find(w => w.id === entry.wave).stories.slice(0,-1).map(s => s.id) : undefined;
  console.log(JSON.stringify({ ...entry, section, reference, review, ...rules }, null, 2));
} else {
  console.log(waves.length + ' waves, ' + all.size + ' stories, ' + catalogue.size + ' catalogue entries covered once');
}
