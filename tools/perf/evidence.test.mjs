import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFile, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { evaluate, prepare } from './evidence.mjs';

const axes = {
  fidelity: 'required',
  silhouetteScale: 'required',
  materialsLight: 'required',
  motionAttachment: 'inapplicable',
  playReadability: 'required',
};

async function study(t, identical = false) {
  const directory = await mkdtemp(join(tmpdir(), 'garden-evidence-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await Promise.all([
    copyFile(new URL('../../docs/evidence/gust/clear/contact-sheet.png', import.meta.url), join(directory, 'clear.png')),
    copyFile(new URL('../../docs/evidence/gust/negative/contact-sheet.png', import.meta.url), join(directory, 'negative.png')),
  ]);
  const input = {
    id: 'evidence-test',
    subject: 'Daisy',
    base: { sha: 'a'.repeat(40), panels: { strip: 'clear.png' } },
    candidate: { sha: 'b'.repeat(40), panels: { strip: identical ? 'clear.png' : 'negative.png' } },
    reference: { front: 'clear.png' },
    axes,
    checks: { numeric: 'pass', functional: 'pass' },
  };
  const manifest = join(directory, 'manifest.json');
  const save = () => writeFile(manifest, JSON.stringify(input));
  await save();
  await prepare(manifest, join(directory, 'packets'));
  const packets = await Promise.all([1, 2].map(async n => {
    const folder = join(directory, 'packets', `review-${n}`);
    const packet = JSON.parse(await readFile(join(folder, 'packet.json')));
    const image = await readFile(join(folder, 'A-strip.png'));
    assert.equal(packet.panels.A.strip, createHash('sha256').update(image).digest('hex'));
    assert.deepEqual(Object.keys(packet), ['schemaVersion', 'packetNumber', 'subject', 'axes', 'panels', 'inputDigest']);
    return packet;
  }));
  const scores = { fidelity: 2, silhouetteScale: 2, materialsLight: 2, motionAttachment: 'inapplicable', playReadability: 2 };
  const reviews = packets.map((packet, index) => ({
    reviewId: `mock-${index}`,
    contextId: `test-${index}`,
    model: 'mock',
    version: 'test',
    kind: 'mock',
    imagesReadable: true,
    inputDigest: packet.inputDigest,
    scoresA: { ...scores },
    scoresB: { ...scores },
    observations: ['A', 'B'].map(side => ({ side, panel: 'strip', location: 'center', detail: 'Mock test observation' })),
    defects: [],
    preferred: 'tie',
    confidence: 'high',
    uncertain: false,
  }));
  return { directory, input, manifest, save, packets, reviews };
}

test('swaps image hashes and binds reviews in either file order', async t => {
  const { manifest, packets, reviews } = await study(t);
  assert.equal(packets[0].panels.A.strip, packets[1].panels.B.strip);
  assert.equal(packets[0].panels.B.strip, packets[1].panels.A.strip);
  const report = await evaluate(manifest, reviews.toReversed());
  assert.deepEqual(report, await evaluate(manifest, reviews));
  assert.equal(report.reviewPackets[0].mapping.A, report.reviewPackets[1].mapping.B);
  assert.equal(report.status, 'blocked');
  assert.equal(report.blockers.filter(reason => reason.includes('mock review')).length, 2);
  await assert.rejects(evaluate(manifest, [{ ...reviews[0], contextId: reviews[1].contextId }, reviews[1]]),
    /fresh contexts/);
  await assert.rejects(evaluate(manifest, [{ ...reviews[0], inputDigest: reviews[1].inputDigest }, reviews[1]]),
    /swapped packet/);
});

test('refuses missing images before producing a reveal', async t => {
  const { directory, manifest, reviews } = await study(t);
  await rm(join(directory, 'negative.png'));
  await assert.rejects(evaluate(manifest, reviews), /unreadable candidate image/);
  await assert.rejects(prepare(manifest, join(directory, 'missing')), /unreadable candidate image/);
});

test('ties require measured savings and mock scores still block', async t => {
  const { input, manifest, reviews, save } = await study(t);
  assert.match((await evaluate(manifest, reviews)).blockers.join('\n'), /tie requires measured savings/);
  input.savings = [{ metric: 'triangles', unit: 'triangles', base: 100, candidate: 90, evidence: 'mock budget log' }];
  await save();
  const report = await evaluate(manifest, reviews);
  assert.doesNotMatch(report.blockers.join('\n'), /tie requires measured savings/);
  assert.equal(report.status, 'blocked');
});

test('normalizes preferences and finds disagreement and regressions after swap', async t => {
  const { input, manifest, reviews, save } = await study(t);
  const { reviewPackets } = await evaluate(manifest, reviews);
  const first = reviewPackets[0].mapping.A === 'candidate' ? 'A' : 'B';
  const second = first === 'A' ? 'B' : 'A';
  reviews[0].preferred = first;
  reviews[0].improvement = { axis: 'fidelity', panel: 'strip', location: 'center', detail: 'Mock improvement' };
  reviews[0][`scores${first}`].materialsLight = 1;
  reviews[0][`scores${first}`].playReadability = 'unknown';
  reviews[1][`scores${second}`].silhouetteScale = 1;
  reviews[1].imagesReadable = false;
  reviews[1].uncertain = true;
  reviews[1].defects.push({ side: second, critical: true, detail: 'Mock defect' });
  input.checks.numeric = 'fail';
  await save();
  const reasons = (await evaluate(manifest, reviews)).blockers.join('\n');
  for (const reason of ['disagree after reveal', 'visual regression: materialsLight',
    'visual regression: silhouetteScale', 'unknown required axis: playReadability', 'numeric checks: fail',
    'critical candidate defect', 'images were not readable', 'uncertain verdict']) {
    assert.ok(reasons.includes(reason), reason);
  }
  assert.doesNotMatch(reasons, /motionAttachment/);
});

test('identical images still have two separate packet bindings', async t => {
  const { manifest, packets, reviews } = await study(t, true);
  assert.deepEqual(packets[0].panels, packets[1].panels);
  assert.notEqual(packets[0].inputDigest, packets[1].inputDigest);
  const { reviewPackets } = await evaluate(manifest, reviews);
  assert.equal(reviewPackets[0].mapping.A, reviewPackets[1].mapping.B);
});
