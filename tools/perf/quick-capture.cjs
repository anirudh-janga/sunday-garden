// Render a focused base/head comparison using one SwiftShader browser.
const assert = require('node:assert/strict');
const { mkdir, readFile, writeFile } = require('node:fs/promises');
const path = require('node:path');
const { launch, openCatalogue, inspectEntry } = require('./catalogue.cjs');

const viewport = { width: 420, height: 760 };
const defaults = {
  light: 'studio', season: 'summer', look: 0, plant: 0, bloom: 1, far: false,
  seed: 17, fixedStep: 1 / 60, steps: 48, turn: 0, pitch: null, zoom: 1, windEnvelope: 0.55,
};
const settingsFor = id => ({
  ...defaults, id,
  ...(id === 'cottage' ? { light: 'overcast', turn: -20, zoom: 0.8 } : {}),
});

async function main() {
  const [selectionFile, output] = process.argv.slice(2);
  assert(selectionFile && output, 'Usage: node tools/perf/quick-capture.cjs <selection.json> <output directory>');
  const selection = JSON.parse(await readFile(selectionFile, 'utf8'));
  assert(selection.fixtures.length >= 2 && selection.fixtures.length <= 7, 'Expected 2–7 focused fixtures');
  const ids = selection.fixtures.map(fixture => fixture.id);
  assert(ids.every(id => /^[a-z0-9-]+$/.test(id)), 'Invalid catalogue fixture ID');
  assert.equal(new Set(ids).size, ids.length, 'Duplicate focused fixture ID');

  const started = performance.now();
  const records = [];
  const browser = await launch();
  try {
    for (const [side, value] of [
      ['base', process.env.QUICK_BASE_PORT ?? '4174'],
      ['head', process.env.QUICK_HEAD_PORT ?? '4173'],
    ]) {
      const port = Number(value);
      assert(Number.isInteger(port) && port >= 1 && port <= 65535, `Invalid ${side} preview port`);
      for (const fixture of selection.fixtures) {
        const { id } = fixture;
        const settings = settingsFor(id);
        const directory = path.join(output, id, side);
        const { page, errors, ids: available } = await openCatalogue(browser, {
          viewport, clean: true, port, host: '127.0.0.1', query: `still&captureSeed=${settings.seed}`,
        });
        try {
          assert(available.includes(id), `Missing ${side} catalogue dependency for ${fixture.story}: ${id}`);
          await page.evaluate(() => globalThis.prepareCatalogueCapture());
          const render = await inspectEntry(page, { id, look: settings.look, zoom: settings.zoom, settings });
          assert(typeof render !== 'string', render);
          await mkdir(directory, { recursive: true });
          await page.screenshot({ path: path.join(directory, 'frame.png'), caret: 'hide' });
          const record = {
            side, commit: selection[side], fixture, ...settings, viewport, deviceScaleFactor: 1,
            seconds: settings.steps * settings.fixedStep,
            node: process.version, playwright: require('playwright/package.json').version,
            chromium: browser.version(), render, errors,
          };
          await writeFile(path.join(directory, 'settings.json'), JSON.stringify(record, null, 2) + '\n');
          assert(render.visibleFraction >= 0.002, `Blank or near-blank ${side} frame for ${id}`);
          assert.match(render.renderer, /SwiftShader/i);
          assert.deepEqual(errors, [], `Browser errors in ${side} ${id}`);
          records.push({ id, side, visibleFraction: render.visibleFraction });
        } finally {
          await page.context().close();
        }
      }
    }
  } finally {
    await browser.close();
  }
  const report = { ...selection, records, elapsedSeconds: (performance.now() - started) / 1000 };
  await writeFile(path.join(output, 'run.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
