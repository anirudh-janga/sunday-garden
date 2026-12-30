const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, writeFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { spawnSync } = require('node:child_process');
const { compare } = require('./cost-compare.cjs');

function reports() {
  const shapes = { schema: 1, assets: { daisy: {
    caps: { near: 900, far: 250 }, legacy: true,
    variants: [0, 1, 2].map(variant => ({ variant, near: 1000, far: 249 })),
  } } };
  const memory = { geometries: 3, textures: 4, programs: 5 };
  const cycle = { loaded: Array.from({ length: 6 }, () => memory), cleared: memory };
  const browser = { schema: 1, settings: { seed: 17 }, assets: { daisy: {
    driver: 'fixture renderer', errors: [],
    samples: [0, 1, 2].flatMap(variant => ['near', 'far'].map(lod => ({
      variant, lod, visibleFraction: 0.1, frame: { calls: 10, triangles: 500, lines: 0, points: 0 },
      background: { calls: 8, triangles: 50, lines: 0, points: 0 }, fixtureCalls: 2, resourceCounts: memory,
    }))),
    disposal: { warmed: cycle, reloads: Array.from({ length: 10 }, () => structuredClone(cycle)) },
    load: { compressedBytes: 100, encodedBodySize: 200, transferSize: 300 },
  } } };
  return { shapes, browser };
}

test('unchanged existing overage passes and delta contains all variants', () => {
  const { shapes, browser } = reports();
  const result = compare(shapes, shapes, browser, browser);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.assets.daisy.delta.triangles, [
    { variant: 0, near: 0, far: 0 },
    { variant: 1, near: 0, far: 0 },
    { variant: 2, near: 0, far: 0 },
  ]);
});

test('legacy overage cannot grow and under-budget variants keep their caps', () => {
  const { shapes, browser } = reports();
  const candidate = structuredClone(shapes);
  candidate.assets.daisy.variants[1].near++;
  candidate.assets.daisy.variants[2].far = 251;
  const { errors } = compare(shapes, candidate, browser, browser);
  assert.equal(errors.length, 2);
  assert.match(errors[0], /variant 1 near triangles 1001 exceed allowance 1000/);
  assert.match(errors[1], /variant 2 far triangles 251 exceed allowance 250/);
});

test('records regressions in draw calls, bytes, visibility and disposal', () => {
  const { shapes, browser } = reports();
  const candidate = structuredClone(browser);
  const { daisy } = candidate.assets;
  daisy.samples[1].fixtureCalls++;
  daisy.samples[1].frame.calls++;
  daisy.samples[2].visibleFraction = 0;
  daisy.disposal.reloads[9].cleared.geometries++;
  daisy.load.compressedBytes = 106;
  const { errors } = compare(shapes, shapes, browser, candidate);
  assert.equal(errors.length, 5);
  assert.match(errors.join('\n'), /after blank fixture/);
  assert.match(errors.join('\n'), /reload 10/);
  assert.match(errors.join('\n'), /added fixture draw calls/);
  assert.match(errors.join('\n'), /frame calls grew/);
  assert.match(errors.join('\n'), /compressedBytes grew/);
});

test('deliberate new overrun writes evidence and gives a failing CLI status', t => {
  const { shapes, browser } = reports();
  const dir = mkdtempSync(join(tmpdir(), 'sg-cost-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  shapes.assets.daisy.legacy = false;
  for (const sample of shapes.assets.daisy.variants) sample.near = 900;
  const candidate = structuredClone(shapes);
  candidate.assets.daisy.variants[0].near = 901;
  const inputs = [shapes, candidate, browser, browser].map((report, index) => {
    const path = join(dir, `${index}.json`);
    writeFileSync(path, JSON.stringify(report));
    return path;
  });
  const output = join(dir, 'comparison.json');
  const result = spawnSync(process.execPath, [join(__dirname, 'cost-compare.cjs'), ...inputs, output], { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /variant 0 near triangles 901 exceed allowance 900/);
  assert.equal(require(output).assets.daisy.delta.triangles[0].near, 1);
});

test('requires flower shape reports on both revisions', () => {
  const { shapes, browser } = reports();
  const empty = { ...shapes, assets: {} };
  const { errors } = compare(empty, empty, browser, browser);
  assert.deepEqual(errors, ['daisy: Missing baseline flower shape', 'daisy: Missing candidate flower shape']);
});

test('rejects missing and nonfinite renderer counters', () => {
  const { shapes, browser } = reports();
  const candidate = structuredClone(browser);
  const { daisy } = candidate.assets;
  delete daisy.samples[0].frame;
  daisy.samples[1].background.triangles = Infinity;
  daisy.samples[2].resourceCounts = null;
  daisy.disposal.warmed.cleared = {};
  const { errors } = compare(shapes, shapes, browser, candidate);
  assert.equal(errors.filter(error => error.includes('invalid renderer counts')).length, 3);
  assert.ok(errors.includes('daisy: after missing or invalid disposal counts'));
});
