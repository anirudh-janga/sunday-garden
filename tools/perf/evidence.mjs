import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const visualAxes = ['fidelity', 'silhouetteScale', 'materialsLight', 'motionAttachment', 'playReadability'];
const uiAxes = ['gestureClarity', 'touchVisibility', ...visualAxes.slice(1)];
const signature = Buffer.from('89504e470d0a1a0a', 'hex');
const digest = data => createHash('sha256').update(data).digest('hex');
const json = value => JSON.stringify(value, null, 2) + '\n';
const readJson = async path => JSON.parse(await readFile(path, 'utf8'));
const writeJson = (path, value) => writeFile(path, json(value), { flag: 'wx' });
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const key = value => typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(value);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const list = (value, choices) => choices.includes(value);

function requireValue(condition, label) {
  if (!condition) throw new Error(label);
}

function exactKeys(value, keys) {
  return object(value) && Object.keys(value).length === keys.length &&
    keys.every(name => Object.hasOwn(value, name));
}

async function readPanels(manifestPath, panels, label) {
  requireValue(object(panels) && Object.keys(panels).length > 0, `missing ${label} panels`);
  const directory = dirname(resolve(manifestPath));
  const entries = await Promise.all(Object.keys(panels).sort().map(async id => {
    const imagePath = panels[id];
    requireValue(key(id) && nonempty(imagePath) && !isAbsolute(imagePath), `invalid ${label} panel ${id}`);
    const path = resolve(directory, imagePath);
    const rel = relative(directory, path);
    requireValue(rel && rel !== '..' && !rel.startsWith('../'), `panel outside manifest directory: ${id}`);
    let contents;
    try {
      contents = await readFile(path);
    } catch {
      throw new Error(`unreadable ${label} image: ${id} (${imagePath})`);
    }
    const png = contents.length >= 33 && contents.subarray(0, 8).equals(signature) &&
      contents.readUInt32BE(8) === 13 && contents.toString('ascii', 12, 16) === 'IHDR' &&
      contents.readUInt32BE(16) > 0 && contents.readUInt32BE(20) > 0;
    const jpeg = label === 'reference' && contents.length > 4 &&
      contents.subarray(0, 3).toString('hex') === 'ffd8ff' && contents.subarray(-2).toString('hex') === 'ffd9';
    requireValue(png || jpeg, `invalid image header: ${label} ${id}`);
    return [id, { contents, extension: png ? 'png' : 'jpg', sha256: digest(contents) }];
  }));
  return Object.fromEntries(entries);
}

function hashes(panels) {
  return Object.fromEntries(Object.entries(panels).map(([id, image]) => [id, image.sha256]));
}

async function loadStudy(path) {
  const manifest = await readJson(path);
  requireValue(object(manifest) && key(manifest.id) && nonempty(manifest.subject), 'invalid study identity');
  const axes = manifest.fixture === 'ui' ? uiAxes : visualAxes;
  requireValue(manifest.fixture === undefined || manifest.fixture === 'ui', 'invalid fixture kind');
  requireValue(exactKeys(manifest.axes, axes) && axes.every(axis =>
    list(manifest.axes[axis], ['required', 'inapplicable'])) &&
    axes.some(axis => manifest.axes[axis] === 'required'), 'invalid axis applicability');
  requireValue(exactKeys(manifest.checks, ['numeric', 'functional']) &&
    Object.values(manifest.checks).every(check => list(check, ['pass', 'fail', 'pending'])), 'invalid checks');
  const savings = manifest.savings ?? [];
  const validCost = value => Number.isFinite(value) && value >= 0;
  requireValue(Array.isArray(savings) && savings.every(row => object(row) &&
    [row.metric, row.unit, row.evidence].every(nonempty) && validCost(row.base) && validCost(row.candidate)),
  'invalid savings measurements');
  for (const side of ['base', 'candidate']) {
    requireValue(object(manifest[side]) && typeof manifest[side].sha === 'string' &&
      /^[0-9a-f]{40}$/.test(manifest[side].sha), `invalid ${side} commit SHA`);
  }
  const [base, candidate, reference] = await Promise.all([
    readPanels(path, manifest.base.panels, 'base'),
    readPanels(path, manifest.candidate.panels, 'candidate'),
    readPanels(path, manifest.reference, 'reference'),
  ]);
  requireValue(exactKeys(candidate, Object.keys(base)), 'base and candidate must use the same panel IDs');
  const differentPanel = Object.keys(base).find(id => base[id].sha256 !== candidate[id].sha256);
  for (const id of Object.keys(base)) {
    requireValue(base[id].contents.subarray(16, 24).equals(candidate[id].contents.subarray(16, 24)),
      `panel dimensions differ: ${id}`);
  }

  const orders = [{ A: 'base', B: 'candidate' }, { A: 'candidate', B: 'base' }];
  const images = { base, candidate, reference };
  // Sort by image hash so packet numbering does not identify base or candidate.
  const packetOrder = differentPanel && base[differentPanel].sha256 > candidate[differentPanel].sha256
    ? orders.toReversed() : orders;
  const packets = packetOrder.map((mapping, index) => {
    const panels = { A: hashes(images[mapping.A]), B: hashes(images[mapping.B]), reference: hashes(reference) };
    const applicability = Object.fromEntries(axes.map(axis => [axis, manifest.axes[axis]]));
    const input = { schemaVersion: 1, packetNumber: index + 1, subject: manifest.subject, axes: applicability, panels };
    return { mapping, packet: { ...input, inputDigest: digest(json(input)) } };
  });
  return { manifest, axes, savings, images, packets };
}

export async function prepare(manifestPath, destination) {
  const study = await loadStudy(manifestPath);
  await mkdir(destination);
  for (const [index, { mapping, packet }] of study.packets.entries()) {
    const directory = join(destination, `review-${index + 1}`);
    await mkdir(directory);
    for (const [side, panels] of Object.entries({
      A: study.images[mapping.A], B: study.images[mapping.B], reference: study.images.reference,
    })) {
      for (const [panel, image] of Object.entries(panels)) {
        await writeFile(join(directory, `${side}-${panel}.${image.extension}`), image.contents, { flag: 'wx' });
      }
    }
    await writeJson(join(directory, 'packet.json'), packet);
  }
}

function validateReview(review, study, packet) {
  requireValue(object(review) && ['reviewId', 'contextId', 'model', 'version'].every(name => nonempty(review[name])) &&
    list(review.kind, ['vision', 'mock']) && typeof review.imagesReadable === 'boolean' &&
    list(review.preferred, ['A', 'B', 'tie']) && list(review.confidence, ['high', 'medium', 'low']) &&
    typeof review.uncertain === 'boolean', 'invalid review metadata');
  for (const side of ['A', 'B']) {
    const scores = review[`scores${side}`];
    requireValue(exactKeys(scores, study.axes) && study.axes.every(axis =>
      study.manifest.axes[axis] === 'inapplicable' ? scores[axis] === 'inapplicable' :
        scores[axis] === 'unknown' || list(scores[axis], [0, 1, 2, 3])), `invalid scores for ${side}`);
  }
  const located = (row, side) => object(row) && key(row.panel) &&
    Object.hasOwn(packet.panels[side], row.panel) && nonempty(row.location) && nonempty(row.detail);
  requireValue(Array.isArray(review.observations) && review.observations.every(row =>
    object(row) && list(row.side, ['A', 'B']) && located(row, row.side)), 'invalid observations');
  requireValue(Array.isArray(review.defects) && review.defects.every(row =>
    object(row) && list(row.side, ['A', 'B']) && typeof row.critical === 'boolean' && nonempty(row.detail)),
  'invalid defects');
  if (review.improvement !== undefined) {
    requireValue(review.preferred !== 'tie' && located(review.improvement, review.preferred) &&
      Object.hasOwn(study.manifest.axes, review.improvement.axis) &&
      study.manifest.axes[review.improvement.axis] === 'required', 'invalid improvement');
  }
}

export async function evaluate(manifestPath, reviews) {
  const study = await loadStudy(manifestPath);
  requireValue(Array.isArray(reviews) && reviews.length === 2 && reviews.every(object), 'two reviews required');
  requireValue(reviews[0].reviewId !== reviews[1].reviewId && reviews[0].contextId !== reviews[1].contextId,
    'distinct review IDs and fresh contexts required');
  const matched = study.packets.map(({ packet, mapping }) => {
    const review = reviews.find(item => item.inputDigest === packet.inputDigest);
    requireValue(review, 'missing review bound to one swapped packet');
    validateReview(review, study, packet);
    return { packet, mapping, review };
  });

  const blockers = [];
  for (const [check, status] of Object.entries(study.manifest.checks)) {
    if (status !== 'pass') blockers.push(`${check} checks: ${status}`);
  }
  const preferences = [];
  for (const { mapping, review } of matched) {
    const block = reason => blockers.push(`${review.reviewId}: ${reason}`);
    const candidate = mapping.A === 'candidate' ? 'A' : 'B';
    const base = candidate === 'A' ? 'B' : 'A';
    const preferred = review.preferred === 'tie' ? 'tie' : mapping[review.preferred];
    preferences.push(preferred);
    if (review.kind !== 'vision') block('mock review cannot serve as visual proof');
    if (!review.imagesReadable) block('images were not readable');
    if (review.uncertain || review.confidence === 'low') block('uncertain verdict requires fresh review');
    if (review.defects.some(defect => defect.side === candidate && defect.critical)) block('critical candidate defect');
    if (preferred === 'base') block('reviewer preferred base');
    if (preferred === 'candidate' && !review.improvement) block('no specific visible improvement');
    for (const side of ['A', 'B']) {
      if (!review.observations.some(row => row.side === side)) block(`no located observation for ${side}`);
    }

    for (const axis of study.axes) {
      if (study.manifest.axes[axis] === 'inapplicable') continue;
      const before = review[`scores${base}`][axis];
      const after = review[`scores${candidate}`][axis];
      if (before === 'unknown' || after === 'unknown') {
        block(`unknown required axis: ${axis}`);
        continue;
      }
      if (after < 2) block(`candidate below acceptance: ${axis}`);
      if (after < before) block(`visual regression: ${axis}`);
      if (preferred === 'tie' && before !== after) block(`tie conflicts with axis scores: ${axis}`);
    }
  }
  if (preferences[0] !== preferences[1]) blockers.push('reviewers disagree after reveal');
  if (preferences.every(preferred => preferred === 'tie') &&
      !study.savings.some(row => row.candidate < row.base)) {
    blockers.push('visual tie requires measured savings');
  }

  return {
    schemaVersion: 1,
    id: study.manifest.id,
    subject: study.manifest.subject,
    commits: { base: study.manifest.base.sha, candidate: study.manifest.candidate.sha },
    checks: study.manifest.checks,
    savings: study.savings,
    reviewPackets: matched,
    status: blockers.length ? 'blocked' : 'pass',
    blockers,
  };
}

async function main([command, manifestPath, ...args]) {
  if (command === 'prepare' && manifestPath && args.length === 1) {
    await prepare(manifestPath, args[0]);
  } else if (command === 'join' && manifestPath && args.length === 3) {
    const reviews = await Promise.all(args.slice(0, 2).map(readJson));
    const report = await evaluate(manifestPath, reviews);
    await writeJson(args[2], report);
    if (report.status === 'blocked') process.exitCode = 1;
  } else {
    throw new Error('usage: evidence.mjs prepare manifest.json packets-dir | evidence.mjs join manifest.json review-1.json review-2.json results.json');
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(error => {
    console.error(error.message);
    process.exitCode = 2;
  });
}
