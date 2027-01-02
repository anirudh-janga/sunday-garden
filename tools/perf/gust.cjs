// Uses the pinned catalogue capture runner. Run after building and starting Vite preview.
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const profile = [
  { phase: 'rest', step: 1, wind: 0 },
  { phase: 'rise', step: 31, wind: 0.5 },
  { phase: 'peak', step: 61, wind: 1 },
  { phase: 'release', step: 91, wind: 0.5 },
  { phase: 'settle', step: 151, wind: 0 },
];

const sunflowerProfile = [
  ...profile.slice(0, 3),
  { phase: 'release', step: 112, wind: 0 },
  { phase: 'settle', step: 211, wind: 0 },
];

const limits = { rootDrift: 0.0001, attachmentGap: 0.008, discToCalyx: 0.05, minimumPeak: 0.002, recoveryFraction: 0.35 };
const distance = (a, b) => Math.hypot(...a.map((value, i) => value - b[i]));

async function captureGust(page, settings, inspectEntry) {
  const initial = await inspectEntry(page, {
    id: settings.id, look: settings.look, zoom: settings.zoom,
    settings: { ...settings, steps: 1, windEnvelope: 0 },
  });
  if (typeof initial === 'string') throw Error(initial);
  assert(initial.visibleFraction >= 0.002, `Blank or near-blank ${settings.id} before gust`);
  const timings = settings.id === 'sunflower' ? sunflowerProfile : profile;
  await page.evaluate(async ({ id, detach }) => {
    globalThis.flowerLandmarks = await globalThis.prepareFlowerLandmarks(id, detach);
  }, settings);
  const samples = [];
  const images = [];
  try {
    for (const [i, timing] of timings.entries()) {
      const previous = timings[i - 1] ?? timing;
      const measured = await page.evaluate(({ dt, previous, timing }) => {
        const { stage } = globalThis.catalogue;
        const steps = timing.step - previous.step;
        for (let step = 1; step <= steps; step++) {
          stage.step(dt, previous.wind + (timing.wind - previous.wind) * step / steps);
        }
        const measured = globalThis.flowerLandmarks.sample();
        stage.draw();
        return measured;
      }, { dt: settings.fixedStep, previous, timing });
      const rest = samples[0] ?? measured;
      const offset = (from, to) => to.map((value, axis) => value - from[axis]);
      const sample = {
        ...(measured.upperStem ? {
          neckTravel: distance(offset(measured.upperStem, measured.stemTip), offset(rest.upperStem, rest.stemTip)),
        } : {}),
        ...timing,
        seconds: settings.fixedStep * timing.step,
        ...measured,
        headDisplacement: measured.head.map((value, axis) => value - rest.head[axis]),
        displacement: distance(measured.head, rest.head),
        discToCalyx: distance(measured.head, measured.calyxBase),
        rootDrift: Math.max(...measured.rootRing.map((root, j) => distance(root, rest.rootRing[j]))),
      };
      samples.push(sample);
      images.push(await page.screenshot({ caret: 'hide' }));
    }
  } finally {
    await page.evaluate(() => globalThis.flowerLandmarks.dispose());
  }
  return { initial, samples, images };
}

function verifyGust(samples, settings) {
  const [rest, rise, peak, release, settle] = samples;
  if (settings.id === 'sunflower') {
    for (const sample of samples) {
      assert(sample.rootDrift <= limits.rootDrift, `Sunflower root drifted at ${sample.phase}`);
      assert(sample.attachmentGap < 0.05 &&
        Math.abs(sample.attachmentGap - rest.attachmentGap) < 0.001,
      `Sunflower head separated from the neck at ${sample.phase}`);
    }
    if (settings.baseline) return;
    assert(rest.delayedEnvelope < 0.001 && rise.delayedEnvelope < rise.wind && peak.delayedEnvelope < peak.wind,
      'Sunflower gust input did not lag during the rise');
    assert(release.delayedEnvelope > 0.12 && settle.delayedEnvelope < 0.02,
      'Sunflower gust input did not carry through release and settle');
    assert(peak.displacement > rise.displacement && peak.displacement > 0.015,
      'Sunflower did not bend farther from rise to peak');
    assert(release.neckTravel > 0.008 && settle.neckTravel < release.neckTravel * 0.35,
      'Sunflower neck did not show follow-through and recovery');
    return;
  }
  for (const sample of samples) {
    assert(sample.attachmentGap <= limits.attachmentGap,
      `Detached daisy head at ${sample.phase} (${sample.attachmentGap.toFixed(4)} m stem-to-calyx gap)`);
    assert(sample.discToCalyx <= limits.discToCalyx,
      `Detached daisy disc at ${sample.phase} (${sample.discToCalyx.toFixed(4)} m disc-to-calyx distance)`);
    assert(sample.rootDrift <= limits.rootDrift, `Daisy root drifted at ${sample.phase} (${sample.rootDrift} m)`);
  }
  assert(peak.displacement >= limits.minimumPeak, 'Daisy did not move at peak gust');
  assert(rise.displacement < peak.displacement, 'Daisy did not bend farther from rise to peak');
  assert(release.displacement < peak.displacement, 'Daisy did not recover from peak to release');
  assert(settle.displacement <= peak.displacement * limits.recoveryFraction, 'Daisy head did not settle close to rest');
}

function makeContactSheet(output) {
  execFileSync(process.env.PYTHON ?? 'python3', [path.join(__dirname, 'gust-sheet.py'), output], { stdio: 'inherit' });
}

module.exports = { captureGust, limits, makeContactSheet, verifyGust };
if (require.main === module) {
  process.env.GUST = '1';
  require('./capture.cjs');
}
