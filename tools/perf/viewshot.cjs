// Pictures of the player's garden from several places at several times of day, to judge the look.
//   OUT=dir SEASON=summer TIMES=0.55,1 VIEWS=0,1 node tools/perf/viewshot.cjs   (needs `vite preview` on PORT, 4173)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const link = fs.readFileSync(path.join(__dirname, 'garden-link.txt'), 'utf8').trim();
const e = process.env;
const VIEWS = [[1, 1.2, -15.9, 0, 16], [0, 0.3, -8, 0.5, 9], [0, 0.5, -4, 0, 40], [2, 0.3, -9, -0.6, 4]]; // target x y z, azimuth, distance
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: Number(e.DPR || 1) });
  page.on('pageerror', (x) => console.log('pageerror', x.message));
  await page.addInitScript(() => localStorage.clear());
  await page.goto(`http://localhost:${e.PORT || 4173}/?debug&above&q=${e.Q || 0}&season=${e.SEASON || 'summer'}${link.slice(link.indexOf('#'))}`, { timeout: 600000 });
  await page.waitForFunction(() => !document.getElementById('loader'), null, { timeout: 600000 });
  await page.evaluate(() => { const v = { clientX: 5, clientY: 5, pointerId: 9, isPrimary: true, pointerType: 'touch', button: 0, buttons: 1, deltaY: 0, timeStamp: performance.now() }; window.world.pointer('pointerdown', v); window.world.pointer('pointerup', v); });
  const w = page.workers()[0];
  await w.evaluate(() => { rebuildInstantly(); flowers.update(30); });
  await page.evaluate(() => document.querySelectorAll('body > *:not(canvas)').forEach((x) => (x.style.display = 'none')));
  await page.waitForTimeout(3000);
  for (const t of (e.TIMES || '0.55').split(',')) {
    await page.evaluate((p) => window.world.setTime(p), Number(t));
    for (const v of (e.VIEWS || '0,1').split(',')) {
      await w.evaluate(([x, y, z, a, d]) => { rig.distance = d; rig.azimuth = a; rig.target.set(x, y, z); rig.update(0); }, VIEWS[v]);
      await page.waitForTimeout(Number(e.SETTLE || 1500));
      await page.screenshot({ path: path.join(e.OUT || '.', `view-${t}-${v}.png`), timeout: 180000 });
    }
  }
  await browser.close();
})();
