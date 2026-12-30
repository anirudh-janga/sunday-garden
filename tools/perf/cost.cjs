// Use this same file and catalogue.cjs against both built revisions.
const { writeFileSync } = require('node:fs');
const { gzipSync } = require('node:zlib');
const { launch, openCatalogue } = require('./catalogue.cjs');
const { version: playwrightVersion } = require('playwright/package.json');

const { IDS, JSON: output, W = '420', H = '760', SEED = '17' } = process.env;
const settings = { width: Number(W), height: Number(H), seed: Number(SEED), light: 'studio', season: 'summer' };

async function fixture(page, id) {
  return page.evaluate(async ({ id, settings }) => {
    const { stage, choose, light, now, ENTRIES } = catalogue;
    const entry = ENTRIES.find(candidate => candidate.id === id);
    const variants = entry.group === 'Flowers' ? [0, 1, 2] : [0];
    const lods = entry.far ? ['near', 'far'] : ['near'];
    const { renderer } = stage;
    const gl = renderer.getContext();
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    const driver = gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
    if (!/swiftshader/i.test(driver)) throw new Error(`Expected SwiftShader, got ${driver}`);

    light(settings.light);
    await globalThis.prepareCatalogueCapture();
    const select = (variant, lod) => {
      Object.assign(now, { plant: variant, far: lod === 'far', season: settings.season, bloom: 1 });
      choose(id, 0);
      stage.step(1 / 60);
    };
    const draw = () => {
      renderer.info.reset();
      stage.draw();
      const { calls, triangles, lines, points } = renderer.info.render;
      return { calls, triangles, lines, points };
    };
    const memory = () => ({ ...renderer.info.memory, programs: renderer.info.programs.length });
    const pixels = () => {
      const data = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
      gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, data);
      return data;
    };
    const textures = object => {
      const unique = new Map();
      const record = (name, texture) => {
        if (!texture?.isTexture || unique.has(texture.id)) return;
        const image = texture.image;
        if (!image?.width || !image.height) return;
        unique.set(texture.id, {
          name, width: image.width, height: image.height,
          decodedBytes: image.data?.byteLength ?? null,
          mipmaps: texture.generateMipmaps || texture.mipmaps?.length > 0,
        });
      };
      object.traverse(mesh => {
        for (const material of [mesh.material, mesh.customDepthMaterial, mesh.customDistanceMaterial].flat().filter(Boolean)) {
          for (const [name, value] of Object.entries(material)) record(name, value);
          const uniforms = renderer.properties.get(material).uniforms;
          for (const [name, uniform] of Object.entries(uniforms ?? {})) record(name, uniform.value);
        }
      });
      return [...unique.values()].sort((a, b) => a.name.localeCompare(b.name) || a.width - b.width || a.height - b.height);
    };
    const validateGeometry = object => {
      object.traverse(mesh => {
        if (!mesh.geometry) return;
        const position = mesh.geometry.getAttribute('position');
        if (!position || !position.array.every(Number.isFinite)) throw new Error(`Invalid geometry in ${id}`);
        if (mesh.geometry.index?.array.some(index => index >= position.count)) throw new Error(`Index outside geometry in ${id}`);
      });
    };
    const autoReset = renderer.info.autoReset;
    renderer.info.autoReset = false;
    const samples = [];
    try {
      for (const variant of variants) {
        for (const lod of lods) {
          select(variant, lod);
          const { object } = stage.made;
          validateGeometry(object);
          const frame = draw();
          const resourceCounts = memory();
          const decodedTextures = textures(object);
          const visible = pixels();
          object.visible = false;
          const background = draw();
          const hidden = pixels();
          object.visible = true;
          let changed = 0;
          for (let i = 0; i < visible.length; i += 4) {
            if (Math.abs(visible[i] - hidden[i]) + Math.abs(visible[i + 1] - hidden[i + 1]) + Math.abs(visible[i + 2] - hidden[i + 2]) > 24) changed++;
          }
          const visibleFraction = changed / (visible.length / 4);
          samples.push({ variant, lod, frame, background, fixtureCalls: frame.calls - background.calls, resourceCounts, decodedTextures, visibleFraction });
        }
      }

      // Retain the renderer, context, stage and shared atlases. Rebuild every measured variant
      // in that same stage so context teardown cannot mask a resource leak.
      function cycle() {
        const loaded = [];
        for (const variant of variants) {
          for (const lod of lods) {
            select(variant, lod);
            draw();
            loaded.push(memory());
          }
        }
        const object = stage.made.object;
        stage.clear();
        if (stage.made !== null || object.parent) throw new Error('Stage retained the disposed fixture');
        draw();
        return { loaded, cleared: memory() };
      }
      const warmed = cycle();
      const reloads = Array.from({ length: 10 }, cycle);
      if (gl.isContextLost()) throw new Error('WebGL context lost');
      if (gl.getError() !== gl.NO_ERROR) throw new Error('WebGL error while measuring');
      return { driver, samples, disposal: { warmed, reloads } };
    } finally {
      renderer.info.autoReset = autoReset;
    }
  }, { id, settings });
}

async function measure(browser, id) {
  const responses = [];
  const failedRequests = [];
  const { page, errors, ids } = await openCatalogue(browser, {
    viewport: { width: settings.width, height: settings.height },
    clean: true, query: `still&captureSeed=${settings.seed}#${encodeURIComponent(id)}`,
    observe: page => {
      page.on('response', response => responses.push(response));
      page.on('requestfailed', request => {
        failedRequests.push(`${request.failure().errorText} for ${new URL(request.url()).pathname}`);
      });
    },
  });
  try {
    if (!ids.includes(id)) throw new Error(`Unknown catalogue ID: ${id}`);
    const result = await fixture(page, id);
    const timing = await page.evaluate(() => Object.fromEntries(
      [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')].map(
        ({ name, encodedBodySize, transferSize }) => [name.split('#')[0], { encodedBodySize, transferSize }],
      ),
    ));
    const routes = await Promise.all(responses.map(async response => {
      const url = response.url();
      if (!timing[url]) throw new Error(`Missing load timing for ${url}`);
      if (!response.ok()) throw new Error(`HTTP ${response.status()} for ${url}`);
      const headers = response.headers();
      const data = await response.body();
      const text = /^(text\/|application\/(javascript|json))/.test(headers['content-type'] ?? '');
      return {
        path: new URL(url).pathname,
        ...timing[url],
        compressedBytes: text ? gzipSync(data, { level: 9 }).length : data.length,
      };
    }));
    routes.sort((a, b) => a.path.localeCompare(b.path));
    return {
      ...result,
      errors: [...errors, ...failedRequests],
      routes,
      load: Object.fromEntries(['encodedBodySize', 'transferSize', 'compressedBytes'].map(
        key => [key, routes.reduce((sum, route) => sum + route[key], 0)],
      )),
    };
  } finally {
    await page.context().close();
  }
}

async function main() {
  if (!IDS || !output) throw new Error('Set IDS to distinct comma-separated catalogue IDs and JSON to the output path');
  const ids = IDS.split(',');
  if (ids.some(id => !id) || new Set(ids).size !== ids.length) throw new Error('IDS must be distinct nonempty catalogue IDs');
  const browser = await launch();
  try {
    Object.assign(settings, { chromiumVersion: browser.version(), playwrightVersion });
    const assets = {};
    for (const id of ids) {
      assets[id] = await measure(browser, id);
      console.log(`Measured ${id}: ${assets[id].samples.length} frames and ${assets[id].disposal.reloads.length} reloads`);
    }
    writeFileSync(output, JSON.stringify({ schema: 1, settings, assets }, null, 2) + '\n');
  } finally {
    await browser.close();
  }
}

if (require.main === module) main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
