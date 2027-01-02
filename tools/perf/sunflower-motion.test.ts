import assert from 'node:assert/strict';
import test from 'node:test';
import { uniforms, WindField } from '../../src/render/wind';
import { SPECIES } from '../../src/world/flowerSpecies';
import { buildShape, setPlantSeason } from '../../src/world/flowers';

// Bundle with esbuild for Node as for shapebudget.ts.
test('the shared gust feeds a delayed response that persists after release', () => {
  const field = new WindField(17);
  const step = 1 / 60;
  field.update(step, 0);
  assert.equal(uniforms.uWindDelayedEnvelope.value, 0);
  for (let i = 1; i <= 60; i++) field.update(step, i / 60);
  assert.equal(uniforms.uWindEnvelope.value, 1);
  const atPeak = uniforms.uWindDelayedEnvelope.value;
  assert(atPeak > 0.6 && atPeak < 0.7);
  for (let i = 1; i <= 51; i++) field.update(step, 1 - i / 51);
  assert.equal(uniforms.uWindEnvelope.value, 0);
  const atRelease = uniforms.uWindDelayedEnvelope.value;
  assert(atRelease > 0.3 && atRelease < 0.5);
  for (let i = 0; i < 99; i++) field.update(step, 0);
  assert(uniforms.uWindDelayedEnvelope.value < 0.01);
  field.texture.dispose();
});

test('only sunflower has a pinned root and a shared neck tip and head response', () => {
  setPlantSeason('summer');
  for (const species of ['daisy', 'sunflower']) {
    for (let variant = 0; variant < 3; variant++) {
      for (const shape of buildShape({ kind: 'flower', species, variant }, SPECIES)) {
        const { position, aInfo, uv } = shape.attributes;
        const vertices = Array.from({ length: position.count }, (_, i) => i);
        const firstRay = vertices.findIndex(i => aInfo.getX(i) > 0 && uv.getX(i) >= 0);
        const root = vertices.filter(i => aInfo.getZ(i) < -1.5);
        const carried = vertices.filter(i => aInfo.getZ(i) > 1.5);
        if (species === 'sunflower') {
          assert(root.length === 9 || root.length === 12);
          assert(root.every(i => Math.abs(position.getY(i)) < 0.015));
          const ringWidth = root.length / 3 * 6;
          // At the top of the final stem segment, +2 is on every vertex of the terminal ring.
          assert.deepEqual(carried.filter(i => i < firstRay),
            vertices.slice(firstRay - ringWidth, firstRay).filter((_, i) => [1, 2, 4].includes(i % 6)));
          const disc = vertices.findIndex(i => i > firstRay && aInfo.getX(i) === 0 && uv.getX(i) >= 0);
          assert(disc > firstRay);
          assert(vertices.slice(firstRay, disc + 1).every(i => aInfo.getZ(i) > 1.5));
        } else {
          assert.deepEqual(root, []);
          assert.deepEqual(carried, []);
        }
        shape.dispose();
      }
    }
  }
});
