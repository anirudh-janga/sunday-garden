const { readFileSync, writeFileSync } = require('node:fs');
const { isDeepStrictEqual } = require('node:util');

const growth = (before, after) => after - before;
const hasCounts = (record, keys) => keys.every(key => Number.isInteger(record?.[key]) && record[key] >= 0);
const frameCounts = ['calls', 'triangles', 'lines', 'points'];
const resourceCounts = ['geometries', 'textures', 'programs'];

function compare(beforeShapes, afterShapes, beforeBrowser, afterBrowser) {
  const errors = [];
  const assets = {};
  if ([beforeShapes, afterShapes, beforeBrowser, afterBrowser].some(report => report.schema !== 1)) {
    throw new Error('Incompatible cost report schema');
  }
  if (!isDeepStrictEqual(beforeBrowser.settings, afterBrowser.settings)) throw new Error('Fixture settings differ');
  const ids = new Set([...Object.keys(beforeBrowser.assets), ...Object.keys(afterBrowser.assets)]);
  if (!ids.size) throw new Error('No measured fixtures');
  for (const id of ids) {
    const reject = message => errors.push(`${id}: ${message}`);
    const before = beforeBrowser.assets[id];
    const after = afterBrowser.assets[id];
    if (!before || !after) {
      reject('Missing fixture on one revision');
      continue;
    }
    const shapeBefore = beforeShapes.assets[id] ?? null;
    const shapeAfter = afterShapes.assets[id] ?? null;
    const flower = before.samples.length === 6 || after.samples.length === 6;
    if (flower && !shapeBefore) reject('Missing baseline flower shape');
    if ((flower || shapeBefore) && !shapeAfter) reject('Missing candidate flower shape');
    if (shapeAfter) {
      if (!isDeepStrictEqual(shapeAfter.variants.map(row => row.variant), [0, 1, 2])) reject('Expected three shape variants');
      for (const sample of shapeAfter.variants) {
        for (const lod of ['near', 'far']) {
          const previous = shapeBefore?.variants[sample.variant]?.[lod];
          const cap = shapeAfter.caps[lod];
          const limit = shapeAfter.legacy && shapeBefore?.legacy ? Math.max(cap, previous ?? cap) : cap;
          const count = sample[lod];
          if (!Number.isInteger(count) || count <= 0 || count > limit) {
            reject(`variant ${sample.variant} ${lod} triangles ${count} exceed allowance ${limit} (cap ${cap}) or are invalid`);
          }
        }
      }
    }

    if (before.driver !== after.driver) reject('Renderer differs between revisions');
    const sampleKey = ({ variant, lod }) => `v${variant} ${lod}`;
    const keys = after.samples.map(sampleKey);
    if (!keys.length || new Set(keys).size !== keys.length || !isDeepStrictEqual(before.samples.map(sampleKey), keys)) reject('Rendered sample sets differ or are empty');
    if (shapeAfter && !isDeepStrictEqual(keys, ['v0 near', 'v0 far', 'v1 near', 'v1 far', 'v2 near', 'v2 far'])) reject('Expected near and far for all three variants');
    for (const [side, record] of [['before', before], ['after', after]]) {
      for (const error of record.errors) reject(`${side} browser error: ${error}`);
      for (const sample of record.samples) {
        if (!(sample.visibleFraction >= 0.002)) reject(`${side} blank fixture ${sampleKey(sample)}`);
        if (!hasCounts(sample.frame, frameCounts) || !hasCounts(sample.background, frameCounts) ||
          !hasCounts(sample, ['fixtureCalls']) || !hasCounts(sample.resourceCounts, resourceCounts)) {
          reject(`${side} missing or invalid renderer counts for ${sampleKey(sample)}`);
        }
      }
      const { warmed, reloads } = record.disposal;
      if (reloads.length !== 10) reject(`${side} expected ten scene reloads`);
      for (const cycle of [warmed, ...reloads]) {
        if (cycle?.loaded?.length !== record.samples.length ||
          ![...cycle.loaded, cycle.cleared].every(counts => hasCounts(counts, resourceCounts))) {
          reject(`${side} missing or invalid disposal counts`);
          break;
        }
      }
      reloads.forEach((cycle, index) => {
        if (!isDeepStrictEqual(cycle, warmed)) reject(`${side} resources did not return to warmed counts on reload ${index + 1}`);
      });
    }

    const render = after.samples.map((sample, index) => {
      const old = before.samples[index];
      if (!old?.frame || !old.background || !sample.frame || !sample.background) return null;
      const key = sampleKey(sample);
      if (sample.fixtureCalls > old.fixtureCalls) reject(`${key} added fixture draw calls (${old.fixtureCalls} → ${sample.fixtureCalls})`);
      if (sample.frame.calls > old.frame.calls * 1.05) reject(`${key} frame calls grew by more than 5%`);
      if (sample.lod === 'far' && !shapeAfter && sample.frame.triangles - sample.background.triangles > old.frame.triangles - old.background.triangles) {
        reject(`${key} added far triangles without a shape budget`);
      }
      return {
        variant: sample.variant, lod: sample.lod,
        fixtureCalls: growth(old.fixtureCalls, sample.fixtureCalls),
        frameCalls: growth(old.frame.calls, sample.frame.calls),
        frameTriangles: growth(old.frame.triangles, sample.frame.triangles),
      };
    });
    for (const key of ['compressedBytes', 'encodedBodySize']) {
      if (!(before.load[key] > 0 && after.load[key] > 0)) reject(`Missing fixture load bytes for ${key}`);
      else if (after.load[key] > before.load[key] * 1.05) reject(`${key} grew by more than 5%`);
    }

    const geometric = shapeAfter?.variants.map(sample => {
      const previous = shapeBefore?.variants[sample.variant];
      return {
        variant: sample.variant,
        near: previous ? growth(previous.near, sample.near) : null,
        far: previous ? growth(previous.far, sample.far) : null,
      };
    }) ?? null;
    assets[id] = {
      before: { shape: shapeBefore, browser: before },
      after: { shape: shapeAfter, browser: after },
      delta: {
        triangles: geometric,
        render,
        load: Object.fromEntries(Object.keys(after.load).map(key => [key, growth(before.load[key], after.load[key])])),
      },
    };
  }
  return { schema: 1, settings: afterBrowser.settings, assets, errors };
}

module.exports = { compare };
if (require.main === module) {
  try {
    const args = process.argv.slice(2);
    if (args.length !== 5) throw new Error('Usage: node tools/perf/cost-compare.cjs before-shapes.json after-shapes.json before-browser.json after-browser.json comparison.json');
    const [baseShapes, headShapes, baseBrowser, headBrowser, output] = args;
    const result = compare(...[baseShapes, headShapes, baseBrowser, headBrowser].map(path => JSON.parse(readFileSync(path, 'utf8'))));
    writeFileSync(output, JSON.stringify(result, null, 2) + '\n');
    result.errors.forEach(error => console.error(`FAIL ${error}`));
    console.log(`Compared ${Object.keys(result.assets).length} fixtures, ${result.errors.length} failures`);
    process.exitCode = result.errors.length ? 1 : 0;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
