// Bundle with esbuild --platform=node --format=esm before running.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { type BufferGeometry, Triangle, Vector3 } from 'three';
import { buildShape, setPlantSeason } from '../../src/world/flowers';
import { SPECIES } from '../../src/world/flowerSpecies';

function fingerprint(geometry: BufferGeometry, include: (i: number) => boolean = () => true) {
  const hash = createHash('sha256');
  for (const [name, attribute] of Object.entries(geometry.attributes)) {
    hash.update(name);
    const values = new Float32Array(attribute.array.length);
    let length = 0;
    for (let i = 0; i < attribute.count; i++) {
      if (!include(i)) continue;
      for (let c = 0; c < attribute.itemSize; c++) values[length++] = attribute.getComponent(i, c);
    }
    hash.update(new Uint8Array(values.buffer, 0, 4 * length));
  }
  return hash.digest('hex');
}

const summary = [];
for (const season of ['spring', 'summer', 'autumn'] as const) {
  setPlantSeason(season);
  for (const variant of [0, 1, 2]) {
    const [near, far] = buildShape({ kind: 'flower', species: 'iris', variant }, SPECIES);
    const { position, aInfo, aHinge, aAxis, uv } = near.attributes;
    const seed = (i: number) => [...new Vector3().fromBufferAttribute(aHinge, i).toArray(),
      ...new Vector3().fromBufferAttribute(aAxis, i).toArray(), aInfo.getY(i)].join(',');
    const seeds = new Set<string>();
    for (let i = 0; i < position.count; i++) if (uv.getX(i) >= 0 && aInfo.getX(i) > 0) seeds.add(seed(i));
    const neck = aHinge.getY(96);
    summary.push({ season, variant, far: fingerprint(far),
      // Nonpetal gold grains in the original were within the bloom, above the first hinge.
      stemAndLeaves: fingerprint(near, i => aInfo.getX(i) === 0 && position.getY(i) < neck + 0.002),
      seeds: [...seeds] });
    if (!process.env.SG_IRIS_RECORD) {
      assert.equal(seeds.size, 6);
      const surface = new Map<string, Triangle[]>();
      const beard = new Map<string, Triangle[]>();
      for (let i = 0; i < position.count; i += 3) {
        const point = (j: number) => new Vector3().fromBufferAttribute(position, i + j);
        const triangle = new Triangle(point(0), point(1), point(2));
        assert(triangle.getArea() > 0, `variant ${variant}, degenerate triangle ${i / 3}`);
        if (!aInfo.getX(i)) continue;
        const group = uv.getX(i) >= 0 ? surface : beard;
        const key = seed(i);
        assert.equal(seed(i + 1), key);
        assert.equal(seed(i + 2), key);
        const list = group.get(key) ?? [];
        list.push(triangle);
        group.set(key, list);
      }
      assert.equal(surface.size, 6);
      assert.equal(beard.size, 3);
      for (const [key, hairs] of beard) {
        const fall = surface.get(key);
        assert(fall, 'Beard has no fall with the same bloom and wind transform');
        assert.equal(hairs.length, 30);
        for (const hair of hairs) {
          for (const root of [hair.a, hair.c]) {
            assert(fall.some(t => t.closestPointToPoint(root, new Vector3()).distanceTo(root) < 0.0017),
              'A beard hair starts more than 1.7 mm from its fall');
          }
        }
      }
      const crown = [...surface].filter(([key]) => !beard.has(key));
      for (const [, standard] of crown) {
        assert(standard.some(t => t.a.y > neck + .078), 'Standard does not reach into the crown');
      }
      for (const key of beard.keys()) {
        assert(surface.get(key)!.some(t => t.a.y < neck - .023), 'Fall does not turn below the throat');
      }
      assert(position.count / 3 <= 900);
    }
    near.dispose();
    far.dispose();
  }
}

if (process.env.SG_IRIS_RECORD) console.log(JSON.stringify(summary, null, 2));
else console.log('Iris standards, falls, and all 90 attached beard hairs passed across three variants and seasons.');
