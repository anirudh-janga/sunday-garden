// Bundle with esbuild --platform=node before running, as for shapebudget.ts.
import assert from 'node:assert/strict';
import { type BufferGeometry, Ray, Triangle, Vector3 } from 'three';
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

// The shader hashes these coordinates to vary or drop individual petals.
function petalSeeds(geometry: BufferGeometry) {
  const { aHinge, aAxis, aInfo } = geometry.attributes;
  const seeds = new Set<string>();
  for (let i = 0; i < aInfo.count; i++) {
    if (aInfo.getX(i) > 0) {
      seeds.add([aHinge.getX(i), aHinge.getZ(i), aAxis.getX(i), aAxis.getZ(i)].join(','));
    }
  }
  return [...seeds];
}

setPlantSeason('summer');
for (const variant of [0, 1, 2]) {
  const [near, far] = buildShape({ kind: 'flower', species: 'pansy', variant }, SPECIES);
  const { position, aInfo } = near.attributes;
  assert.equal(far.attributes.position.count / 3, 101);
  assert.ok(position.count / 3 <= 900);
  const closeSeeds = petalSeeds(near);
  const distantSeeds = petalSeeds(far);
  assert.equal(closeSeeds.length, 4 * 5);
  assert.equal(distantSeeds.length, 3 * 5);
  assert.deepEqual(closeSeeds.slice(0, distantSeeds.length), distantSeeds,
    'Shared heads must keep the same seeded petals at both distances');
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
