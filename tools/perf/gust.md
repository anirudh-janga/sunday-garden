# Daisy gust capture

Build with Node 22 and run Vite preview on port 4173. The capture uses the lockfile's Playwright Chromium with SwiftShader. The contact sheet needs Python 3 with Pillow.

```sh
npm run build
npm run preview -- --port 4173 --strictPort
```

In another terminal, use the same preview process for both runs.

```sh
SHOTS=/tmp/daisy-gust node tools/perf/gust.cjs
TEST_DETACHED=1 SHOTS=/tmp/daisy-detached node tools/perf/gust.cjs
```

The second command must exit with a detached-head error. It raises the head geometry by 80 mm before instance scaling. Both runs save two sets of five frames, `settings.json` and `contact-sheet.png`. The JSON records the wind envelope, elapsed simulation time, root ring, stem tip, calyx base, disc apex and displacement from rest in meters. The sheet shows the first run in time order.

The probe reads deformed daisy vertices from the flower's vertex shader. The root is the stem's soil-level ring, the head landmark is the disc apex, and the attachment gap is the distance from the stem tip ring center to the calyx base. Root drift measures the largest movement of any root ring vertex. A passing series keeps that drift within 0.1 mm and the attachment gap within 8 mm. It also keeps the disc apex within 50 mm of the calyx base. It bends by at least 2 mm at peak, bends less on either side of peak, and settles within 35% of peak displacement. The two seeded runs must agree on both measurements and image pixels.

Use `SEED`, `PLANT`, `LOOK`, `LIGHT`, `SEASON`, `TURN`, `PITCH`, `ZOOM`, `W` and `H` to choose the fixture and view. The default gust samples are approximately 0.017, 0.517, 1.017, 1.517 and 2.517 seconds with `STEP=1/60` seconds. The forced test envelope interpolates between the five wind values. These checks cover the catalogue daisy in a synthetic gust. Device performance and real wind timing require separate observation.
