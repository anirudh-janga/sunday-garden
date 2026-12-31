// Opens every entry in the catalogue and checks that it can be seen and throws no error.
// PART=1/3 does a third of them (run three side by side). IDS="a,b" does only those.
// SHOTS=<folder> also saves a picture of each; LIGHT=studio, LOOK=1, SEASON=autumn, ZOOM=0.5, FAR=1, BLOOM=0, CLEAN=1 (no buttons), W=, H= change it.
const { chromium } = require('playwright');
const path = require('node:path');
const { PART = '1/1', IDS, SHOTS, LIGHT, SEASON, ZOOM, FAR, BLOOM, CLEAN, W = '420', H = '760', LOOK = '0', PORT = '4173' } = process.env;

function launch() {
  return chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
}

async function openCatalogue(browser, { viewport, clean, query = 'still', observe, port = PORT, host = 'localhost' }) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  observe?.(page);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text().slice(0, 300));
  });
  await page.goto(`http://${host}:${port}/catalogue.html?${query}`);
  await page.waitForFunction(() => globalThis.catalogue, null, { timeout: 60000 });
  if (clean) await page.addStyleTag({ content: '#title,#corner,#controls,#light{display:none!important}' });
  const ids = await page.evaluate(() => catalogue.ENTRIES.map((entry) => entry.id));
  return { page, errors, ids };
}

function inspectEntry(page, { id, look, zoom, settings }) {
  return page.evaluate(async ({ id, look, zoom, settings }) => {
    const { stage, choose, now } = catalogue;
    const entry = catalogue.ENTRIES.find((candidate) => candidate.id === id);
    if (!entry) return 'no such entry';
    const lit = stage.light.id;
    if (settings) {
      if (!catalogue.LIGHTS.some((light) => light.id === settings.light)) return `Unknown light: ${settings.light}`;
      if (look >= (entry.looks?.length || 1)) return `Unknown look for ${id}: ${look}`;
      catalogue.light(settings.light);
      Object.assign(now, { season: settings.season, far: settings.far, bloom: settings.bloom, plant: settings.plant });
    } else if (entry.time !== undefined) {
      catalogue.light('night');
    }
    choose(id, look);
    if (zoom) stage.zoom(zoom);
    if (settings) {
      stage.setCaptureCamera(settings.turn, settings.pitch);
      for (let i = 0; i < settings.steps; i++) stage.step(settings.fixedStep, settings.windEnvelope);
    } else {
      for (let i = 0; i < 4; i++) stage.step(0.2);
    }
    await globalThis.prepareCatalogueCapture?.();
    const gl = stage.renderer.getContext();
    const read = () => {
      stage.draw();
      const pixels = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
      gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      return pixels;
    };
    const object = stage.made.object;
    if (settings?.blank) object.visible = false;
    const visible = object.visible;
    const there = read();
    object.visible = false;
    const gone = read();
    object.visible = visible;
    stage.draw();
    let differing = 0;
    for (let i = 0; i < there.length; i += 4) {
      if (Math.abs(there[i] - gone[i]) + Math.abs(there[i + 1] - gone[i + 1]) + Math.abs(there[i + 2] - gone[i + 2]) > 24) differing++;
    }
    const visibleFraction = differing / (there.length / 4);
    if (!settings && entry.time !== undefined) catalogue.light(lit, false);
    if (!settings) return { visibleFraction };
    const extension = gl.getExtension('WEBGL_debug_renderer_info');
    return {
      visibleFraction,
      renderer: gl.getParameter(extension?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER),
      camera: {
        position: stage.camera.position.toArray(),
        quaternion: stage.camera.quaternion.toArray(),
        fov: stage.camera.fov,
      },
      lightTime: stage.light.set.time ?? 0.55,
    };
  }, { id, look, zoom, settings });
}

async function main() {
  const [part, parts] = PART.split('/').map(Number);
  const browser = await launch();
  try {
    const { page, errors, ids: all } = await openCatalogue(browser, {
      viewport: { width: Number(W), height: Number(H) }, clean: CLEAN,
    });
    await page.evaluate(({ light, season, far, bloom }) => {
      if (light) catalogue.light(light);
      if (season) catalogue.now.season = season;
      if (far) catalogue.now.far = true;
      if (bloom) catalogue.now.bloom = [0.12, 0.5, 1][bloom];
    }, { light: LIGHT, season: SEASON, far: FAR, bloom: BLOOM });
    const dup = all.filter((id, i) => all.indexOf(id) !== i);
    if (dup.length) errors.push(`listed twice: ${dup}`);
    const ids = IDS ? IDS.split(',') : all.filter((_, i) => i % parts === part - 1);
    let bad = 0;
    for (const id of ids) {
      const got = await inspectEntry(page, { id, look: Number(LOOK), zoom: Number(ZOOM) || 0 })
        .catch((error) => error.message.slice(0, 300));
      const wrong = typeof got === 'string' ? got : got.visibleFraction < 0.002
        ? `can hardly be seen (${(got.visibleFraction * 100).toFixed(2)}% of the picture)` : errors.splice(0).join(' | ');
      if (wrong) {
        bad++;
        console.log(`FAIL ${id}: ${wrong}`);
      }
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${id}.png`) });
    }
    console.log(`part ${PART}: ${ids.length} opened, ${bad} wrong`);
    process.exitCode = bad ? 1 : 0;
  } finally {
    await browser.close();
  }
}

module.exports = { launch, openCatalogue, inspectEntry };
if (require.main === module) main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
