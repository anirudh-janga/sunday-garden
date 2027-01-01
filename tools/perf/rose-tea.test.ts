// Bundle with esbuild --platform=node --format=esm before running.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { Triangle, Vector3, type BufferGeometry } from 'three';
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

const record = process.env.ROSE_RECORD === '1';
const summary = [];
for (const season of ['spring', 'summer', 'autumn', 'winter'] as const) {
  setPlantSeason(season);
  for (const variant of [0, 1, 2]) {
    const [near, far] = buildShape({ kind: 'flower', species: 'rose-tea', variant }, SPECIES);
    const { position, normal, aInfo, aHinge, aAxis, uv } = near.attributes;
    const stable = (i: number) => aInfo.getX(i) === 0 || uv.getX(i) < 0;
    summary.push({ season, variant, far: fingerprint(far), stemLeavesAndBuds: fingerprint(near, stable) });
    const rolled = new Map<string, number>();
    const vector = (attribute: typeof position, index: number) => new Vector3().fromBufferAttribute(attribute, index);
    for (let i = 0; i < position.count; i += 3) {
      const triangle = new Triangle(vector(position, i), vector(position, i + 1), vector(position, i + 2));
      assert(triangle.getArea() > 1e-13, `${season} v${variant}: degenerate triangle ${i / 3}`);
      for (let j = i; j < i + 3; j++) {
        assert(Math.abs(vector(normal, j).length() - 1) < 1e-5, 'Invalid surface normal');
      }
      if (stable(i) || aInfo.getY(i) < 1.24 || aInfo.getY(i) > 1.26) continue;
      const hinge = vector(aHinge, i);
      const axis = vector(aAxis, i);
      assert(Math.abs(axis.length() - 1) < 1e-5);
      for (let j = i + 1; j < i + 3; j++) {
        assert(hinge.equals(vector(aHinge, j)));
        assert(axis.equals(vector(aAxis, j)));
        assert.equal(aInfo.getY(i), aInfo.getY(j));
      }
      const key = [...hinge, ...axis].join(',');
      rolled.set(key, (rolled.get(key) ?? 0) + 1);
    }
    if (!record) {
      if (season === 'summer') assert.equal(rolled.size, 25, 'Five hinged outer petals on each of five open heads');
      for (const count of rolled.values()) assert.equal(count, 14, 'Complete rolled outer surface');
      assert(position.count / 3 <= 2000 && far.attributes.position.count / 3 <= 400);
    }
    near.dispose();
    far.dispose();
  }
}

if (record) console.log(JSON.stringify(summary, null, 2));
else {
  const baseline = process.argv[2] ?? 'docs/evidence/F-rose-tea/reports/base-geometry.json';
  assert.deepEqual(summary, JSON.parse(readFileSync(baseline, 'utf8')), 'Far meshes, stems, leaves and buds match base');
  console.log('Hybrid tea rose geometry and preserved parts passed across four seasons and three variants.');
}
