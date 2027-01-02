// Run against a built preview. The browser override is for local SwiftShader development.
const assert = require('node:assert/strict');
const { mkdir, readFile, writeFile } = require('node:fs/promises');
const path = require('node:path');
const { chromium, devices } = require('playwright');
const { launch, openCatalogue, inspectEntry } = require('./catalogue.cjs');

const [port, output] = process.argv.slice(2);
assert(Number(port) && output, 'Usage: node tools/perf/sunflower-capture.cjs PORT output');
const primary = { width: 420, height: 760 };
const portrait = { width: 390, height: 844 };
const frames = {
  front: {}, side: { turn: 85, pitch: 6, light: 'side' },
  quarter: { turn: 38, pitch: 17 },
  under: { turn: -38, pitch: -23, light: 'overcast' },
  back: { turn: 25, light: 'back' },
  bud: { bloom: 0.12, plant: 1 }, half: { bloom: 0.5, plant: 2 },
  far: { far: true, seed: 41, plant: 1, distance: 3.4, target: 0.42 },
  bed: { seed: 41, plant: 2, distance: 3.2, target: 0.77, centreX: -0.14, light: 'overcast' },
  motion: { pitch: 8, distance: 3.08, target: 0.77, centreX: -0.12, steps: 1, windEnvelope: 0 },
};
const gust = [
  { phase: 'rest', step: 1, wind: 0 },
  { phase: 'rise', step: 31, wind: 0.5 },
  { phase: 'peak', step: 61, wind: 1 },
  { phase: 'release', step: 91, wind: 0.5 },
  { phase: 'settle', step: 151, wind: 0 },
];

async function catalogueFrames(browser, previous) {
  const result = {};
  const selected = process.env.SUNFLOWER_PANELS?.split(',');
  if (selected) assert(selected.every(panel => Object.hasOwn(frames, panel)), 'Unknown SUNFLOWER_PANELS entry');
  for (const [panel, options] of Object.entries(frames)) {
    if (selected && !selected.includes(panel)) {
      assert(previous?.[panel], 'Missing preserved panel: ' + panel);
      result[panel] = previous[panel];
      continue;
    }
    const { distance = 1.58, target = 1.11, centreX = 0.004, ...settings } = {
      id: 'sunflower', seed: 17, light: 'studio', season: 'summer', plant: 0, bloom: 1,
      far: false, turn: 0, pitch: 10, fixedStep: 1 / 60, steps: 48, windEnvelope: 0.55,
      ...options,
    };
    const viewport = settings.seed === 41 ? portrait : primary;
    const { page, errors } = await openCatalogue(browser, {
      clean: true, viewport, port, host: '127.0.0.1', query: 'still&captureSeed=' + settings.seed,
    });
    try {
      const neighbour = ['motion', 'bed'].includes(panel);
      await page.evaluate(({ distance, target, centreX, neighbour }) => {
        const { stage, ENTRIES } = catalogue;
        const home = stage.home.bind(stage);
        stage.home = () => {
          home();
          stage.distance = distance;
          stage.target.set(centreX, target, 0);
        };
        if (neighbour) {
          const sunflower = ENTRIES.find(entry => entry.id === 'sunflower');
          const lily = ENTRIES.find(entry => entry.id === 'madonna-lily');
          const make = sunflower.make.bind(sunflower);
          sunflower.make = ask => {
            const main = make(ask);
            const sibling = lily.make({ ...ask, plant: 1, look: 0 });
            sibling.object.position.set(-0.35, 0, 0.08);
            main.object.add(sibling.object);
            const update = main.update;
            main.update = (dt, camera) => {
              update?.(dt, camera);
              sibling.update?.(dt, camera);
            };
            return main;
          };
        }
      }, { distance, target, centreX, neighbour });
      const render = await inspectEntry(page, { id: 'sunflower', look: 0, zoom: 1, settings });
      assert(render.visibleFraction >= 0.002, JSON.stringify(render));
      assert.match(render.renderer, /SwiftShader/i);
      result[panel] = { viewport, distance, target, centreX, neighbour, settings, render };
      if (panel === 'motion') {
        for (const [i, current] of gust.entries()) {
          await page.evaluate(({ previous, current }) => {
            const { stage } = catalogue;
            const steps = current.step - previous.step;
            for (let step = 1; step <= steps; step++) {
              stage.step(1 / 60, previous.wind + (current.wind - previous.wind) * step / steps);
            }
            stage.draw();
          }, { previous: gust[i - 1] ?? current, current });
          await page.screenshot({ path: path.join(output, current.phase + '.png') });
        }
      } else {
        await page.screenshot({ path: path.join(output, panel + '.png') });
      }
      assert.deepEqual(errors, []);
    } finally {
      await page.context().close();
    }
  }
  return { frames: result, gust: gust.map(sample => ({ ...sample, seconds: sample.step / 60 })) };
}

async function gardenFrames(browser) {
  const page = await browser.newPage({ ...devices['iPhone 14'], viewport: portrait, deviceScaleFactor: 1 });
  page.setDefaultTimeout(120000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto('http://127.0.0.1:' + port + '/?debug&q=7&season=summer');
    await page.waitForFunction(() => !document.getElementById('loader'), null, { timeout: 90000 });
    const worker = page.workers()[0];
    assert(worker, 'Missing garden worker');
    await worker.evaluate(() => {
      const { x, z } = rig.walker.pos;
      const a = rig.walker.yaw;
      rig.walker.pitch = -0.27;
      for (let i = 0; i < 10; i++) {
        const d = 2.0 + 0.58 * Math.floor(i / 5);
        const s = (i % 5 - 2) * 0.42;
        const X = x - d * Math.sin(a) + s * Math.cos(a);
        const Z = z - d * Math.cos(a) - s * Math.sin(a);
        const sp = flowers.species.find(p => p.id === (i % 4 === 0 ? 'madonna-lily' : 'sunflower'));
        const [c, e] = sp.colors[i % sp.colors.length].split('|');
        flowers.plant(sp, i % 3, X, flowerBrush.ground.heightAt(X, Z) - 0.01, Z,
          0.4 + i * 0.7, 1.2, -60, 1, new THREE.Color(c), new THREE.Color(e || c));
      }
      flowers.update(0.016);
    });
    await page.waitForTimeout(3500);
    await page.screenshot({ path: path.join(output, 'door.png') });
    await page.locator('[data-tool=flowers]').tap();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(3500);
    await page.screenshot({ path: path.join(output, 'build.png') });
    assert.deepEqual(errors, []);
    return { viewport: portrait, season: 'summer', quality: 7, clock: 'live', deviceScaleFactor: 1 };
  } finally {
    await page.close();
  }
}

async function main() {
  await mkdir(output, { recursive: true });
  const executablePath = process.env.SUNFLOWER_CHROMIUM;
  const browser = await (executablePath ? chromium.launch({
    executablePath, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  }) : launch());
  try {
    const file = path.join(output, 'frames.json');
    const previous = process.env.SUNFLOWER_GARDEN_ONLY === '1' || process.env.SUNFLOWER_PANELS
      ? JSON.parse(await readFile(file, 'utf8')) : undefined;
    const report = process.env.SUNFLOWER_GARDEN_ONLY === '1' ? previous : {
      node: process.version, chromium: browser.version(), playwright: require('playwright/package.json').version,
      deviceScaleFactor: 1, ...await catalogueFrames(browser, previous?.frames),
    };
    await writeFile(file, JSON.stringify(report, null, 2) + '\n');
    if (process.env.SUNFLOWER_CATALOGUE_ONLY === '1') return;
    report.garden = await gardenFrames(browser);
    await writeFile(file, JSON.stringify(report, null, 2) + '\n');
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
