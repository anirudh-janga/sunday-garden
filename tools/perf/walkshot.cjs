// Pictures from on foot in the player's garden: the opening view, and others along the way.
//   OUT=dir SEASON=summer TIME=0.55 AT="start;0,-8,1.2,-0.1" UI=1 node tools/perf/walkshot.cjs   (x,z,yaw,pitch; needs `vite preview` on PORT, 4173)
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');
const link = fs.readFileSync(path.join(__dirname, 'garden-link.txt'), 'utf8').trim();
const e = process.env;
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ ...devices['iPhone 14'], deviceScaleFactor: Number(e.DPR || 1), ...(e.WIDE ? { viewport: { width: 1000, height: 620 } } : {}) });
  page.on('pageerror', (x) => console.log('pageerror', x.message));
  await page.addInitScript(() => localStorage.clear());
  await page.goto(`http://localhost:${e.PORT || 4173}/?debug&q=${e.Q || 0}&season=${e.SEASON || 'summer'}${e.EMPTY ? '' : link.slice(link.indexOf('#'))}`, { timeout: 600000 });
  await page.waitForFunction(() => !document.getElementById('loader'), null, { timeout: 600000 });
  const w = page.workers()[0];
  await w.evaluate(() => { rebuildInstantly(); flowers.update(30); });
  if (e.TIME) await page.evaluate((p) => window.world.setTime(p), Number(e.TIME));
  if (!e.UI) await page.evaluate(() => document.querySelectorAll('body > *:not(canvas)').forEach((x) => (x.style.display = 'none')));
  let n = 0;
  for (const v of (e.AT || 'start').split(';')) {
    if (v !== 'start') {
      const [x, z, yaw, pitch] = v.split(',').map(Number);
      await w.evaluate(([x, z, yaw, pitch]) => { rig.walker.stand(x, z, yaw); rig.walker.pitch = pitch; }, [x, z, yaw, pitch]);
    }
    await page.waitForTimeout(Number(e.SETTLE || 2500));
    await page.screenshot({ path: path.join(e.OUT || '.', `walk-${n++}.png`), timeout: 90000 });
    // What one frame draws (shadows aside).
    const drawn = () => w.evaluate(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const info = renderer.info;
      let most = { triangles: 0, calls: 0 };
      const was = info.reset.bind(info);
      const seen = [];
      info.reset = () => { seen.push({ triangles: info.render.triangles, calls: info.render.calls }); was(); };
      await wait(1500);
      info.reset = was;
      for (const x of seen) if (x.triangles > most.triangles) most = x;
      return most;
    });
    console.log(v, JSON.stringify(await drawn()));
    if (e.ABOVE) {
      await w.evaluate(() => rig.walk(false, true));
      await page.waitForTimeout(2500);
      console.log('from above', JSON.stringify(await drawn()));
      await w.evaluate(() => rig.walk(true, true));
    }
  }
  await browser.close();
})().catch((x) => { console.log('FAILED', String(x.message).slice(0, 200)); process.exit(1); });
