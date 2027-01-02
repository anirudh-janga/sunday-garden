// Run from the repo root against Vite preview. ID selects one PLAN.md entry.
// SEED fixes gust noise and random model variation; STEP and STEPS set the simulation time. WIND locks the wind envelope.
// TURN is relative to the fitted view, PITCH is above the horizon, both in degrees.
// ZOOM multiplies fitted camera distance, so values below one move closer.
// TEST_BLANK=1 hides the subject to exercise the visibility check.
const assert = require('node:assert/strict');
const { mkdir, readFile, writeFile } = require('node:fs/promises');
const path = require('node:path');
const { launch, openCatalogue, inspectEntry } = require('./catalogue.cjs');

const env = process.env;
const gust = env.GUST === '1';
const { captureGust, limits, makeContactSheet, verifyGust } = require('./gust.cjs');
const number = (key, fallback, min, max, integer = false) => {
  const value = Number(env[key] ?? fallback);
  assert(Number.isFinite(value) && value >= min && value <= max && (!integer || Number.isInteger(value)),
    `${key} must be ${integer ? 'an integer' : 'a number'} in [${min}, ${max}]`);
  return value;
};

function comparePngs(page, images) {
  return page.evaluate(async ([a, b]) => {
    async function decode(base64) {
      const blob = await (await fetch(`data:image/png;base64,${base64}`)).blob();
      const image = await createImageBitmap(blob);
      const context = new OffscreenCanvas(image.width, image.height).getContext('2d');
      context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, image.width, image.height);
    }
    const [first, second] = await Promise.all([decode(a), decode(b)]);
    if (first.width !== second.width || first.height !== second.height) throw Error('Capture sizes differ');
    let differentPixels = 0;
    let maxChannelDelta = 0;
    for (let i = 0; i < first.data.length; i += 4) {
      let delta = 0;
      for (let c = 0; c < 4; c++) delta = Math.max(delta, Math.abs(first.data[i + c] - second.data[i + c]));
      if (delta) differentPixels++;
      maxChannelDelta = Math.max(maxChannelDelta, delta);
    }
    return { differentPixels, maxChannelDelta, totalPixels: first.width * first.height, allowedChannelDelta: 0 };
  }, images.map(image => image.toString('base64')));
}

async function main() {
  const id = env.ID ?? 'daisy';
  const plan = await readFile(path.join(__dirname, '../../PLAN.md'), 'utf8');
  const planIds = [...plan.matchAll(/^- \*\*.*?\*\* \(`([^`]+)`\)/gm)].map((match) => match[1]);
  assert(planIds.includes(id), `Unknown PLAN.md ID: ${id}`);
  assert.equal(new Set(planIds).size, planIds.length, 'Duplicate PLAN.md IDs');
  const viewport = { width: number('W', 420, 200, 999, true), height: number('H', 760, 200, 1400, true) };
  const settings = {
    id,
    light: env.LIGHT ?? 'studio',
    season: env.SEASON ?? 'summer',
    look: number('LOOK', 0, 0, 100, true),
    plant: number('PLANT', 0, 0, 2, true),
    bloom: number('BLOOM', 1, 0, 1),
    far: env.FAR === '1',
    seed: number('SEED', 17, 0, 0xffffffff, true),
    fixedStep: number('STEP', 1 / 60, 0.001, 0.2),
    steps: number('STEPS', 48, 1, 3000, true),
    turn: number('TURN', 0, -360, 360),
    pitch: env.PITCH === undefined ? null : number('PITCH', 0, -28, 88),
    zoom: number('ZOOM', 1, 0.01, 6),
    windEnvelope: number('WIND', 0.55, 0, 1),
    blank: env.TEST_BLANK === '1',
  };
  assert(['spring', 'summer', 'autumn'].includes(settings.season), 'Unknown season');
  if (gust) {
    assert((id === 'sunflower' || (id === 'daisy' && !settings.far)) && settings.bloom === 1,
      'Gust capture requires a fully open sunflower or a near, fully open daisy');
    settings.baseline = env.GUST_BASELINE === '1';
    assert(env.STEPS === undefined && env.WIND === undefined, 'Gust capture supplies its own steps and wind envelope');
    delete settings.steps;
    delete settings.windEnvelope;
    settings.detach = env.TEST_DETACHED === '1';
  }
  const output = env.SHOTS ?? (gust ? 'artifacts/gust' : 'artifacts/capture');
  const started = performance.now();
  const browser = await launch();
  try {
    const images = [];
    const renders = [];
    const gustFrames = [];
    let comparison;
    for (let repeat = 1; repeat <= 2; repeat++) {
      const { page, errors, ids } = await openCatalogue(browser, {
        viewport, clean: true, query: `still&captureSeed=${settings.seed}${gust ? '&gust' : ''}`,
      });
      assert.deepEqual([...ids].sort(), [...planIds].sort(), 'Catalogue and PLAN.md IDs differ');
      const series = gust ? await captureGust(page, settings, inspectEntry) : null;
      const result = series?.initial ?? await inspectEntry(page, { id, look: settings.look, zoom: settings.zoom, settings });
      if (typeof result === 'string') throw Error(result);
      assert(result.visibleFraction >= 0.002, `Blank or near-blank frame for ${id} (${result.visibleFraction * 100}% visible)`);
      assert.match(result.renderer, /SwiftShader/i);
      if (series) {
        gustFrames.push(series.samples);
        images.push(...series.images);
      } else images.push(await page.screenshot({ caret: 'hide' }));
      assert.deepEqual(errors, [], 'Browser errors');
      renders.push(result);
      if (repeat === 2) {
        comparison = gust
          ? await Promise.all(gustFrames[0].map((_, i) => comparePngs(page, [images[i], images[i + series.samples.length]])))
          : await comparePngs(page, images);
      }
      await page.context().close();
    }
    await mkdir(output, { recursive: true });
    const record = {
      ...settings,
      viewport,
      deviceScaleFactor: 1,
      ...(gust ? { samples: gustFrames, units: 'meters', limits } : { seconds: settings.fixedStep * settings.steps }),
      node: process.version,
      chromium: browser.version(),
      playwright: require('playwright/package.json').version,
      renders,
      comparison,
      elapsedSeconds: (performance.now() - started) / 1000,
    };
    await Promise.all([
      ...images.map((image, index) => {
        const suffix = gust ? `${gustFrames.flat()[index].phase}-${Math.floor(index / gustFrames[0].length) + 1}` : index + 1;
        return writeFile(path.join(output, `${id}-${suffix}.png`), image);
      }),
      writeFile(path.join(output, 'settings.json'), JSON.stringify(record, null, 2) + '\n'),
    ]);
    console.log(JSON.stringify(record, null, 2));
    if (gust) {
      makeContactSheet(output);
      verifyGust(gustFrames[0], settings);
      assert.deepEqual(gustFrames[1], gustFrames[0], 'Repeated gust samples differ');
      assert(comparison.every(result => result.maxChannelDelta === 0), 'Repeated gust captures failed the pixel tolerance');
    } else assert.equal(comparison.maxChannelDelta, 0, 'Repeated captures failed the pixel tolerance');
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
