// Looks one bloom of each plant in the face, in the catalogue. IDS=pansy,lily OUT=<folder> [LOOK=1] [LIGHT=studio] [WIDE=3.4] [PORT=4173]
const { chromium } = require('playwright');
const path = require('path');
const e = process.env;
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 440, height: 440 } });
  page.on('pageerror', (x) => console.log('pageerror', x.message.slice(0, 300)));
  await page.goto(`http://localhost:${e.PORT || 4173}/catalogue.html?still`);
  await page.waitForFunction(() => globalThis.catalogue, null, { timeout: 60000 });
  await page.addStyleTag({ content: '#title,#corner,#controls,#light{display:none!important}' });
  if (e.LIGHT) await page.evaluate((l) => catalogue.light(l), e.LIGHT);
  await page.evaluate((id) => catalogue.choose(id, 0), e.IDS.split(',')[0]);
  await page.waitForTimeout(3500);
  for (const id of e.IDS.split(',')) {
    await page.evaluate(async ({ id, look, wide }) => {
      const { stage, choose } = catalogue;
      choose(id, look);
      for (let i = 0; i < 4; i++) stage.step(0.2);
      let mesh;
      stage.made.object.traverse((o) => { if (o.isInstancedMesh && o.count && o.visible && o.geometry.attributes.aInfo && !String(o.userData.species).startsWith('leaf')) mesh ??= o; });
      const { position: p, normal: n, aInfo: a, aHinge: h } = mesh.geometry.attributes;
      const V = stage.camera.position.constructor;
      const M = stage.camera.matrixWorld.clone();
      mesh.getMatrixAt(0, M);
      // The bloom whose petals face the most forward and up.
      const heads = [];
      for (let i = 0; i < p.count; i++) {
        if (a.getX(i) < 0.5) continue;
        const at = new V(h.getX(i), h.getY(i), h.getZ(i));
        let c = heads.find((k) => k.o.distanceTo(at) < 0.03);
        if (!c) heads.push((c = { o: at.clone(), n: new V(), c: new V(), k: 0, r: 0 }));
        c.n.add(new V(n.getX(i), n.getY(i), n.getZ(i)));
        c.c.add(new V(p.getX(i), p.getY(i), p.getZ(i)));
        c.k++;
        c.r = Math.max(c.r, at.distanceTo(new V(p.getX(i), p.getY(i), p.getZ(i))));
      }
      const most = Math.max(...heads.map((k) => k.r));
      const big = heads.filter((k) => k.r > most * 0.7).sort((x, y) => y.o.y - x.o.y)[0];
      const c = big.c.multiplyScalar(1 / big.k).applyMatrix4(M);
      const nn = big.n.transformDirection(M);
      const size = big.r * new V().setFromMatrixColumn(M, 0).length();
      stage.target.copy(c);
      stage.azimuth = Math.atan2(nn.x, nn.z) + 0.25;
      stage.pitch = Math.max(0.15, Math.asin(Math.min(0.99, nn.y)) - 0.25);
      stage.distance = size * wide * 1.9;
      stage.step(0.01);
      stage.draw();
    }, { id, look: +(e.LOOK || 0), wide: +(e.WIDE || 2.6) }).catch((x) => console.log(id, x.message.slice(0, 300)));
    await page.screenshot({ path: path.join(e.OUT, `${id}.png`) });
  }
  await browser.close();
})();
