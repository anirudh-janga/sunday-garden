// Bundle with esbuild --platform=node --format=esm before running.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { Vector3, type BufferGeometry } from 'three';
import tiles from '../../assets/petals/petals.json';
import { buildShape, setPlantSeason } from '../../src/world/flowers';
import { SPECIES } from '../../src/world/flowerSpecies';

function fingerprint(geometry: BufferGeometry, include = (_: number) => true) {
  const hash = createHash('sha256');
  for (const [name, attribute] of Object.entries(geometry.attributes)) {
    hash.update(name);
    const values: number[] = [];
    for (let i = 0; i < attribute.count; i++) {
      if (!include(i)) continue;
      for (let c = 0; c < attribute.itemSize; c++) values.push(attribute.getComponent(i, c));
    }
    hash.update(new Uint8Array(new Float32Array(values).buffer));
  }
  return hash.digest('hex');
}

const record = process.env.SUNFLOWER_RECORD === '1';
const summary = [];
for (const season of ['spring', 'summer', 'autumn', 'winter'] as const) {
  setPlantSeason(season);
  for (const variant of [0, 1, 2]) {
    const [near, far] = buildShape({ kind: 'flower', species: 'sunflower', variant }, SPECIES);
    const { position, normal, aInfo, aHinge, aAxis, uv } = near.attributes;
    const at = (attribute: typeof position, index: number) => new Vector3().fromBufferAttribute(attribute, index);
    const inTile = (i: number, [x, y, w, h]: number[]) =>
      uv.getX(i) >= x && uv.getX(i) <= x + w && uv.getY(i) >= y - 1e-7 && uv.getY(i) <= y + h + 1e-7;
    const isDisc = (i: number) => aInfo.getX(i) === 0 && inTile(i, tiles['sunflower-disc'].tile);
    const rayTiles = [tiles['sunflower-1'].tile, tiles['sunflower-2'].tile, tiles['sunflower-3'].tile];
    const isRay = (i: number) => aInfo.getX(i) === 1 && rayTiles.some(tile => inTile(i, tile));
    summary.push({
      season, variant, far: fingerprint(far),
      stemLeavesCalyx: fingerprint(near, i => aInfo.getX(i) === 0 && !isDisc(i)),
      nearTriangles: position.count / 3,
    });
    assert(Object.values(near.attributes).every(attribute => attribute.array.every(Number.isFinite)));
    const disc = Array.from({ length: position.count }, (_, i) => i).filter(isDisc);
    assert.equal(disc.length / 3, 70);
    const center = at(position, disc[0]);
    const face = at(normal, disc[0]);
    const depth = (i: number) => center.clone().sub(at(position, i)).dot(face);
    const rimDepth = Math.max(...disc.map(depth));
    const radius = Math.max(...disc.map(i => at(position, i).sub(center).projectOnPlane(face).length()));
    const rows = new Map<string, { pivot: Vector3; reach: number }>();
    for (let i = 0; i < position.count; i += 3) {
      if (!isRay(i)) continue;
      const pivot = at(aHinge, i);
      const axis = at(aAxis, i);
      assert(Math.abs(axis.length() - 1) < 1e-5);
      assert(aInfo.getY(i) > 0 && aInfo.getY(i) < 1.8);
      const key = [...pivot].join(',');
      const ray = rows.get(key) ?? { pivot, reach: 0 };
      for (let j = i; j < i + 3; j++) {
        assert(pivot.equals(at(aHinge, j)) && axis.equals(at(aAxis, j)));
        assert.equal(aInfo.getY(j), aInfo.getY(i));
        ray.reach = Math.max(ray.reach, at(position, j).distanceTo(pivot));
      }
      rows.set(key, ray);
    }
    assert.equal(rows.size, 34);
    if (!record) {
      assert(radius >= 0.089 && radius <= 0.091, 'Wide seed face radius');
      assert(rimDepth > 0.009 && rimDepth < 0.01, 'Shallow seed face');
      const ordered = [...rows.values()].sort((a, b) => a.pivot.dot(face) - b.pivot.dot(face));
      const outer = ordered.slice(0, 17), inner = ordered.slice(17);
      assert(Math.max(...inner.map(r => r.reach)) < Math.min(...outer.map(r => r.reach)), 'Shorter inner rays');
      assert(outer[16].pivot.clone().sub(inner[0].pivot).dot(face) < -0.0059, 'Two separated ray rows');
      assert(position.count / 3 <= 900 && far.attributes.position.count / 3 <= 250);
    }
    near.dispose();
    far.dispose();
  }
}
if (record) console.log(JSON.stringify(summary, null, 2));
else {
  const baseline = process.argv[2] ?? 'docs/evidence/F-sunflower/current-master/base-geometry.json';
  assert.deepEqual(summary, JSON.parse(readFileSync(baseline, 'utf8')), 'Far meshes, stem, leaves, calyx and costs match base');
  console.log('Sunflower: shallow seed face, 34 hinged rays, preserved geometry and triangle counts across four seasons and three variants.');
}
