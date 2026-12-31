// Run against the built catalogue preview, with PORT overriding 4173 when needed.
const assert = require('node:assert/strict');
const { launch, openCatalogue, inspectEntry } = require('./catalogue.cjs');

const viewport = { width: 420, height: 760 };
const query = 'still&captureSeed=17#daisy';
const sheets = /\/(?:petals|surfaces-[12])(?:-[^/]+)?\.webp$/;
const stoneAndWood = /\/surfaces-1(?:-[^/]+)?\.webp$/;
const sample = { id: 'cottage', look: 0 };
const paths = (page) => {
  const result = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (sheets.test(pathname)) result.push(pathname);
  });
  return result;
};

async function delayedSheet(browser) {
  const { page, errors } = await openCatalogue(browser, { viewport, query });
  const requested = paths(page);
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  try {
    const pendingRequest = page.waitForRequest(request => stoneAndWood.test(new URL(request.url()).pathname));
    await page.route(stoneAndWood, async route => {
      await gate;
      await route.continue();
    });
    await page.evaluate(() => {
      const { stage } = catalogue;
      const draw = stage.draw.bind(stage);
      globalThis.captureSurfaceWidths = [];
      stage.draw = () => {
        draw();
        const widths = new Set();
        stage.made.object.traverseVisible(object => {
          if (!object.material) return;
          const width = stage.renderer.properties.get(object.material).uniforms?.uSurface?.value.image.width;
          if (width) widths.add(width);
        });
        globalThis.captureSurfaceWidths.push([...widths]);
      };
    });
    const render = inspectEntry(page, sample);
    // Install handlers for both promises before checking the held request.
    const first = await Promise.race([pendingRequest, render]);
    assert.equal(typeof first.url, 'function', 'Capture drew without requesting the cottage texture');
    assert.deepEqual(await page.evaluate(() => globalThis.captureSurfaceWidths), [], 'Drew while the required sheet was held');
    release();
    const result = await render;
    assert(result.visibleFraction >= 0.002, 'Cottage first draw was blank or nearly blank');
    const [firstDraw] = await page.evaluate(() => globalThis.captureSurfaceWidths);
    assert(firstDraw.length > 0 && firstDraw.every(width => width > 1), 'First draw used a placeholder surface');
    assert.equal(requested.length, 1, 'Cottage requested extra atlas sheets');
    assert.match(requested[0], stoneAndWood);
    assert.deepEqual(errors, []);
    console.log('Cottage selection held its first draw until the required sheet decoded.');
  } finally {
    release();
    await page.context().close();
  }
}

async function missingSheet(browser) {
  const { page } = await openCatalogue(browser, { viewport, query });
  const requested = paths(page);
  try {
    await page.route(stoneAndWood, route => route.fulfill({ status: 404 }));
    await assert.rejects(inspectEntry(page, sample), /Texture could not load \(404\): .*surfaces-1/);
    assert.equal(requested.length, 1, 'Cottage requested extra atlas sheets');
    assert.match(requested[0], stoneAndWood);
    const daisy = await inspectEntry(page, { id: 'daisy', look: 0 });
    assert(daisy.visibleFraction >= 0.002, 'Daisy could not draw after a required sheet failed on the cottage');
    assert.equal(requested.length, 2);
    assert.match(requested[1], /\/petals(?:-[^/]+)?\.webp$/);
    console.log('Missing cottage sheet rejected capture with its URL and status. Daisy then drew with its petal sheet.');
  } finally {
    await page.context().close();
  }
}

async function main() {
  const browser = await launch();
  try {
    await delayedSheet(browser);
    await missingSheet(browser);
  } finally {
    await browser.close();
  }
}
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
