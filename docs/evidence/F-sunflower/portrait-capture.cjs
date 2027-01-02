// Evidence-only wrapper around the published sunflower fixture. From repo root:
// node docs/evidence/F-sunflower/portrait-capture.cjs PORT OUTPUT
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const filename = require.resolve('../../../tools/perf/sunflower-capture.cjs');
const published = fs.readFileSync(filename, 'utf8');

// Queue frames in the world worker while preserving the published game bundle,
// normal input path and authored render loop. Boot and UI stay on real time.
function fixedWorldClock() {
  let seed = 41;
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  let queued = [];
  let time;
  globalThis.requestAnimationFrame = callback => queued.push(callback);
  globalThis.sunflowerEvidenceAdvance = count => {
    time ??= performance.now() + 1000;
    for (let i = 0; i < count; i++) {
      const callbacks = queued;
      queued = [];
      for (const callback of callbacks) callback(time);
      time += 1000 / 60;
    }
    if (!queued.length) throw new Error('The world did not queue a render frame');
  };
}

const install = `
    await page.route(/\\/assets\\/worker-[^/]+\\.js$/, async route => {
      const response = await route.fetch();
      await route.fulfill({ response, body: ${JSON.stringify('(' + fixedWorldClock.toString() + ')();\n')}
        + await response.text() });
    });
`;
const goto = "    await page.goto('http://127.0.0.1:' + port";
const settle = '    await page.waitForTimeout(3500);';
assert.equal(published.split(goto).length, 2);
assert.equal(published.split(settle).length, 3);
const source = published.replace(goto, install + goto).replaceAll(settle,
  '    await worker.evaluate(() => sunflowerEvidenceAdvance(8));');
const fixture = new Module(filename, module);
fixture.filename = filename;
fixture.paths = Module._nodeModulePaths(path.dirname(filename));
fixture._compile(source.replace("clock: 'live'", "clock: '8 manual 1/60 s frames per state', seed: 41"), filename);
