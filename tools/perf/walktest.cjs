// Plays in portrait SwiftShader against a running Vite preview (PORT defaults to 4173).
// WALKTEST_SUPPRESS_PAD=1 drops the pad's pointermove for a negative control.
const { chromium, devices } = require('playwright');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const { setTimeout: delay } = require('node:timers/promises');

// A 1.5 s camera rise can take over 45 s on SwiftShader. Keep a separate stall limit.
const WALL_MS = 120000;
const distance = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
const ahead = (a, b) => (b.x - a.x) * -Math.sin(a.yaw) + (b.z - a.z) * -Math.cos(a.yaw);
const check = (what, ok, evidence) => {
  console.log(ok ? 'ok  ' : 'BAD ', what, JSON.stringify(evidence));
  if (!ok) throw new Error(what);
};

async function bounded(work, timeout, onTimeout) {
  let timer;
  try {
    return await Promise.race([
      work(),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(onTimeout())), timeout);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

async function run(browser) {
  const page = await browser.newPage({ ...devices['iPhone 14'], deviceScaleFactor: 1 });
  page.setDefaultTimeout(WALL_MS);
  const errors = [];
  page.on('pageerror', (error) => { errors.push(error.message); });
  await page.addInitScript(() => localStorage.clear());
  await page.goto(`http://localhost:${process.env.PORT || 4173}/?debug&q=0&season=summer`, { timeout: 60000 });
  await page.waitForFunction(() => !document.getElementById('loader'), null, { timeout: 60000 });
  const worker = page.workers()[0];
  if (!worker) throw new Error('The rendering worker is missing');

  // Count the real simulation time passed to the rig, without stepping or changing the clock.
  await bounded(() => worker.evaluate(() => {
    const walker = rig.walker;
    const update = rig.update;
    const step = walker.step;
    const goTo = walker.goTo;
    const sample = globalThis.walkFixture = { sim: 0, collision: null, taps: 0, tapTarget: null };
    rig.update = function (dt) {
      update.call(this, dt);
      sample.sim += dt;
    };
    walker.step = function (dx, dz) {
      const collision = sample.collision;
      const { x, z } = this.pos;
      const towardHouse = collision && cottage.contains(x + dx, z + dz, 0.35);
      const moved = step.call(this, dx, dz);
      if (collision) {
        if (towardHouse && !cottage.contains(this.pos.x, this.pos.z, 0.35)) collision.blocked++;
        if (cottage.contains(this.pos.x, this.pos.z, 0.3)) collision.entered = true;
      }
      return moved;
    };
    walker.goTo = function (x, z) {
      goTo.call(this, x, z);
      sample.taps++;
      sample.tapTarget = { x, z };
    };
    sample.read = () => ({
      sim: sample.sim, x: walker.pos.x, z: walker.pos.z, yaw: walker.yaw,
      y: camera.position.y, fov: camera.fov, walking: rig.walking, transition: rig.change.k,
      house: cottage.contains(walker.pos.x, walker.pos.z, 0.3),
      speed: walker.vel.length(), push: walker.push.length(), spin: Math.abs(walker.spinYaw),
      taps: sample.taps, tapTarget: sample.tapTarget, collision: sample.collision,
    });
  }), WALL_MS, () => 'Timed out installing the simulation observer');

  const now = () => worker.evaluate(() => walkFixture.read());
  async function waitFor(label, start, ready, simBudget = Infinity) {
    const began = performance.now();
    let state = start;
    let expired = false;
    const timeout = `${label}: wall timeout after ${WALL_MS} ms`;
    const outcome = await bounded(async () => {
      while (!expired) {
        state = await now();
        if (ready(state)) return 'complete';
        if (state.sim - start.sim >= simBudget) return 'simulation budget';
        await delay(50);
      }
    }, WALL_MS, () => {
      expired = true;
      return `${timeout}, last state ${JSON.stringify(state)}`;
    });
    return {
      state,
      evidence: {
        outcome, wallMs: Math.round(performance.now() - began),
        simSeconds: +(state.sim - start.sim).toFixed(3), state,
      },
    };
  }

  const touch = (selector, type, x, y) => page.dispatchEvent(selector, type, {
    clientX: x, clientY: y, pointerId: 5, isPrimary: true, pointerType: 'touch',
    button: 0, buttons: type === 'pointerup' ? 0 : 1, bubbles: true,
  });
  // A gesture is sent as one page task so automation delays cannot make a tap longer than 450 ms.
  const gesture = (points) => page.locator('#world').evaluate((el, points) => {
    const send = (type, [clientX, clientY]) => el.dispatchEvent(new PointerEvent(type, {
      clientX, clientY, pointerId: 5, isPrimary: true, pointerType: 'touch',
      button: 0, buttons: type === 'pointerup' ? 0 : 1, bubbles: true,
    }));
    send('pointerdown', points[0]);
    for (const point of points.slice(1)) send('pointermove', point);
    send('pointerup', points.at(-1));
  }, points);
  // This request is queued after all stroke events. The reply follows any saves they generated.
  const flushStroke = () => bounded(
    () => page.evaluate(() => window.link.ask('w.pointer', 'walk-fixture-barrier', {})),
    WALL_MS, () => 'Timed out waiting for the worker to handle the stroke',
  );

  const a = await bounded(now, WALL_MS, () => 'Timed out reading the starting position');
  check('starts on foot at the house', a.walking && !a.house && Math.hypot(a.x - 1, a.z + 17.4) < 5, a);
  const pad = await page.locator('.walk-pad').boundingBox();
  const px = pad.x + pad.width / 2;
  const py = pad.y + pad.height / 2;
  const push = async (label, start, ready, budget) => {
    await touch('.walk-pad', 'pointerdown', px, py);
    try {
      await touch('.walk-pad', 'pointermove', px, py - 40);
      return await waitFor(label, start, ready, budget);
    } finally {
      await touch('.walk-pad', 'pointerup', px, py - 40);
    }
  };
  if (process.env.WALKTEST_SUPPRESS_PAD === '1') {
    await page.locator('.walk-pad').evaluate((el) => {
      el.addEventListener('pointermove', (event) => event.stopImmediatePropagation(), { capture: true });
    });
    console.log('negative control: pad pointermove suppressed');
  }

  const b = await push('pad movement', a, (state) => ahead(a, state) > 0.4, 2.5);
  const padMetres = ahead(a, b.state);
  check('the pad walks ahead', padMetres > 0.4, { metres: padMetres, ...b.evidence });

  await gesture([[200, 300], [240, 300], [280, 300], [300, 300]]);
  const c = await waitFor('drag and settle', b.state, (state) => (
    state.yaw > b.state.yaw + 0.05 && state.push === 0 && state.speed <= 0.01 && state.spin <= 0.001
  ), 2.5);
  check('dragging right turns the view left', c.evidence.outcome === 'complete', {
    radians: c.state.yaw - b.state.yaw, ...c.evidence,
  });

  await gesture([[195, 470]]);
  const d = await waitFor('tap movement', c.state, (state) => (
    state.taps > c.state.taps && distance(c.state, state) > 0.4
  ), 3.5);
  const tapMetres = distance(c.state, d.state);
  check('a tap strolls there', d.state.taps > c.state.taps && tapMetres > 0.4, { metres: tapMetres, ...d.evidence });

  await page.click('[data-tool=path]');
  await flushStroke();
  const e0 = await bounded(now, WALL_MS, () => 'Timed out reading the position before building');
  await gesture([[90, 330], [140, 340], [190, 350], [240, 345], [290, 335]]);
  await flushStroke();
  const e = await bounded(now, WALL_MS, () => 'Timed out reading the position after building');
  const strokes = () => bounded(() => page.evaluate(() => window.store.actions.length), WALL_MS, () => 'Timed out reading the saved strokes');
  const n = await strokes();
  check('a path is laid from where you stand', n === 1 && Math.abs(e.yaw - e0.yaw) < 1e-6, { strokes: n, yawChange: e.yaw - e0.yaw });
  await gesture([[200, 60], [220, 62]]);
  await flushStroke();
  const skyStrokes = await strokes();
  check('the sky takes no stroke', skyStrokes === 1, { strokes: skyStrokes });

  const f0 = await bounded(() => worker.evaluate(() => {
    rig.walker.stand(0.2, -12.6, 0);
    walkFixture.collision = { blocked: 0, entered: false };
    return walkFixture.read();
  }), WALL_MS, () => 'Timed out setting up the cottage approach');
  const f = await push('cottage approach', f0, (state) => state.collision.blocked >= 3, 5);
  const collisionMetres = ahead(f0, f.state);
  check('the house stops you', collisionMetres > 0 && f.state.collision.blocked >= 3 && !f.state.collision.entered && !f.state.house, {
    metres: collisionMetres, ...f.evidence,
  });

  const view = async (label, action, walking) => {
    const before = await bounded(now, WALL_MS, () => `Timed out reading the view before ${label}`);
    await action();
    return waitFor(label, before, (state) => state.walking === walking && state.transition === 1, 2.5);
  };
  const toggleView = () => page.click('.view-toggle');
  const g = await view('rise above', toggleView, false);
  check('the button goes above', g.evidence.outcome === 'complete' && g.state.y > 15 && Math.abs(g.state.fov - 30) < 0.01, g.evidence);
  if (process.env.OUT) await page.screenshot({ path: path.join(process.env.OUT, 'above.png') });
  const h = await view('return to foot', toggleView, true);
  const returnMetres = distance(g.state, h.state);
  check('and back down to where you stood', h.evidence.outcome === 'complete' && returnMetres < 0.05 && h.state.y < 4, {
    metres: returnMetres, ...h.evidence,
  });

  const i = await view('enter admire', () => page.click('.admire-toggle'), false);
  const j = await view('exit admire', () => page.mouse.click(200, 300), true);
  check('admiring drifts above and comes back', i.evidence.outcome === 'complete' && j.evidence.outcome === 'complete', { above: i.evidence, returned: j.evidence });
  if (errors.length) throw new Error(`Page errors: ${errors.join(', ')}`);
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    await run(browser);
    console.log('all right');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.log('FAILED', error.message);
  process.exit(1);
});
