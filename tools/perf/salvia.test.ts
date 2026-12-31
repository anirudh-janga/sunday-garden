// Bundle with esbuild --platform=node, as for shapebudget.ts.
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { buildShape, setPlantSeason } from '../../src/world/flowers';
import { SPECIES } from '../../src/world/flowerSpecies';

setPlantSeason('summer');
for (const variant of [0, 1, 2]) {
  const [near, far] = buildShape({ kind: 'flower', species: 'salvia', variant }, SPECIES);
  assert.equal(near.attributes.position.count / 3, 820);
  assert.equal(far.attributes.position.count / 3, 198);
  const { position, aInfo, aHinge } = near.attributes;
  let whorlFlowers = 0;
  let lips = 0;
  for (let i = 6; i < position.count; i += 6) {
    if (aInfo.getX(i) <= 0 || aInfo.getX(i - 6) > 0) continue;
    const throat = new Vector3().fromBufferAttribute(position, i - 6);
    whorlFlowers++;
    for (let j = i; j < position.count && aInfo.getX(j) > 0; j += 6) {
      for (const offset of [0, 3]) {
        assert.ok(throat.distanceTo(new Vector3().fromBufferAttribute(position, j + offset)) < 1e-6,
          `Variant ${variant}, vertex ${j + offset}: petal triangle base should meet the bract`);
      }
      for (let offset = 0; offset < 6; offset++) {
        assert.ok(throat.distanceTo(new Vector3().fromBufferAttribute(aHinge, j + offset)) < 1e-6,
          `Variant ${variant}, vertex ${j + offset}: petal hinge should meet the bract`);
      }
      lips++;
    }
  }
  assert.equal(whorlFlowers, 100);
  assert.equal(lips, 190);
  near.dispose();
  far.dispose();
}
