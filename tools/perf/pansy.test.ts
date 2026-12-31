// Bundle with esbuild --platform=node before running, as for shapebudget.ts.
import assert from 'node:assert/strict';
import { Ray, Triangle, Vector3 } from 'three';
import { buildShape, setPlantSeason } from '../../src/world/flowers';
import { SPECIES } from '../../src/world/flowerSpecies';

function crosses(a: Triangle, b: Triangle) {
  const edges = [a.a, a.b, a.c, a.a];
  return edges.slice(0, 3).some((p, i) => {
    const delta = edges[i + 1].clone().sub(p);
    const length = delta.length();
    const hit = new Ray(p, delta.normalize()).intersectTriangle(b.a, b.b, b.c, false, new Vector3());
    return hit && hit.distanceTo(p) <= length;
  });
}

setPlantSeason('summer');
for (const variant of [0, 1, 2]) {
  const [near, far] = buildShape({ kind: 'flower', species: 'pansy', variant }, SPECIES);
  const { position, aInfo } = near.attributes;
  assert.equal(far.attributes.position.count / 3, 101);
  assert.ok(position.count / 3 <= 900);
  const vertex = (i: number) => new Vector3().fromBufferAttribute(position, i);
  const triangles = Array.from({ length: position.count / 3 }, (_, i) =>
    new Triangle(vertex(i * 3), vertex(i * 3 + 1), vertex(i * 3 + 2)));
  assert.ok(triangles.every(t => t.getArea() > 0));
  // Each stem precedes a run of photographed petals, then the golden eye.
  const petal = (i: number) => aInfo.getX(i * 3) > 0;
  let heads = 0;
  for (let i = 1; i < triangles.length; i++) {
    if (!petal(i) || petal(i - 1)) continue;
    const neck = triangles.slice(i - 6, i);
    while (i < triangles.length && petal(i)) i++;
    const eye = triangles.slice(i, i + 7);
    assert.ok(neck.some(a => eye.some(b => crosses(a, b) || crosses(b, a))),
      'Eye must reach the stem independently of the folding lip');
    heads++;
  }
  assert.equal(heads, 4);
  near.dispose();
  far.dispose();
}
