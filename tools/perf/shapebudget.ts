// Bundle with esbuild for Node. JSON=path writes all per-ID measurements in the selected scope.
import { readFileSync, writeFileSync } from 'node:fs';
import { buildShape, setPlantSeason } from '../../src/world/flowers';
import { SPECIES } from '../../src/world/flowerSpecies';
import { ORIGINS } from '../../src/world/flowerOrigins';
import type { BufferGeometry } from 'three';

function triangles(geometry: BufferGeometry) {
  const positions = geometry.getAttribute('position');
  const count = (geometry.index?.count ?? positions.count) / 3;
  if (!Number.isInteger(count) || count <= 0) throw new Error('invalid triangle count');
  for (const value of positions.array) {
    if (!Number.isFinite(value)) throw new Error('nonfinite position');
  }
  if (geometry.index) {
    for (const value of geometry.index.array) {
      if (value >= positions.count) throw new Error('triangle index outside the geometry');
    }
  }
  return count;
}

setPlantSeason('summer');
const requested = process.env.IDS?.split(',');
const species = SPECIES.filter(sp => !requested || requested.includes(sp.id));
if (!species.length || (requested && species.length !== requested.length)) throw new Error('IDS must name distinct flower species');
const t0 = Date.now();
const assets = Object.fromEntries(species.map(sp => {
  const bush = sp.form.kind === 'rose' || sp.form.kind === 'bush';
  const caps = bush ? { near: 2000, far: 400 } : { near: 900, far: 250 };
  // The foliage and aquatic entries reuse the existing leaf and pad shapes.
  const legacy = !!ORIGINS[sp.id] || sp.form.kind === 'foliage' || sp.form.kind === 'aquatic';
  const variants = [0, 1, 2].map(variant => {
    const [near, far] = buildShape({ kind: 'flower', species: sp.id, variant }, SPECIES);
    try {
      return { variant, near: triangles(near), far: triangles(far) };
    } finally {
      near.dispose();
      far.dispose();
    }
  });
  return [sp.id, { caps, legacy, variants }] as const;
}));

const report = { schema: 1, assets };
if (process.env.JSON) writeFileSync(process.env.JSON, JSON.stringify(report, null, 2) + '\n');
const before = process.env.BEFORE && JSON.parse(readFileSync(process.env.BEFORE, 'utf8')) as typeof report | undefined;
if (before && before.schema !== report.schema) throw new Error('Incompatible shape baseline');
let failures = 0;
for (const [id, asset] of Object.entries(assets)) {
  for (const sample of asset.variants) {
    const oldAsset = before && before.assets[id];
    const old = oldAsset && oldAsset.variants[sample.variant];
    for (const lod of ['near', 'far'] as const) {
      const cap = asset.caps[lod];
      const previous = old?.[lod];
      const limit = asset.legacy && (!before || oldAsset?.legacy)
        ? Math.max(cap, previous ?? Infinity) : cap;
      const count = sample[lod];
      const fail = count > limit || (oldAsset && (!old || !Number.isInteger(previous)));
      if (fail) failures++;
      if (fail || count > cap || process.env.ALL) {
        console.log(`${fail ? 'FAIL' : count > cap ? 'note' : 'ok'} ${id} v${sample.variant} ${lod} ${count} (cap ${cap}${previous === undefined ? '' : `, before ${previous}`})`);
      }
    }
  }
}
console.log(`${species.length} species, ${species.length * 3} shapes built in ${Date.now() - t0} ms`);
process.exitCode = failures ? 1 : 0;
