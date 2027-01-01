# Hybrid tea rose · F-rose-tea

[Tested base `8059318dd9a97b72248f29c545447e79203bde60`](https://github.com/anirudh-janga/sunday-garden/commit/8059318dd9a97b72248f29c545447e79203bde60) · [Tested implementation `faf3ecf4a89980638277ad7c8b8da66727dcc393`](https://github.com/anirudh-janga/sunday-garden/commit/faf3ecf4a89980638277ad7c8b8da66727dcc393) · [Draft PR #105](https://github.com/anirudh-janga/sunday-garden/pull/105)

The [CC0 reference by 余世文](https://www.inaturalist.org/observations/414823182) shows a tightly overlapping centre above broader outer petals. The baseline had more angular radial rims and a blunter centre. Reverse anatomy and depth are inferred. In a non-blind comparison the candidate reads as taller in front and backlight, and the guard rims read as a more continuous shape from underneath. The close petal edges remain faceted and the red palette is strongly saturated. At the doorway and during portrait building, red and pink roses read below the white lily and above the controls.

## Matched capture index

Node 22.24.0, Playwright 1.62.1, Chromium 151.0.7922.34 and ANGLE SwiftShader software rendering. Catalogue summer, 420 × 760 seed 17 and 390 × 844 seed 41, device scale factor 1. Deterministic stills are at 0.8 s. The garden pairs use the same 390 × 844 portrait viewport, fixed framing and synthetic bed, with a live simulation clock. [Base settings](base/frames.json) · [Candidate settings](candidate/frames.json)

| View | Base | Candidate |
| --- | --- | --- |
| Studio front | [Frame](base/front.png) | [Frame](candidate/front.png) |
| Side | [Frame](base/side.png) | [Frame](candidate/side.png) |
| Three-quarter | [Frame](base/quarter.png) | [Frame](candidate/quarter.png) |
| Backlit | [Frame](base/back.png) | [Frame](candidate/back.png) |
| Underside | [Frame](base/under.png) | [Frame](candidate/under.png) |
| Bud | [Frame](base/bud.png) | [Frame](candidate/bud.png) |
| Half-open | [Frame](base/half.png) | [Frame](candidate/half.png) |
| Far silhouette | [Frame](base/far.png) | [Frame](candidate/far.png) |
| Mixed bed with Madonna lily | [Frame](base/bed.png) | [Frame](candidate/bed.png) |
| Rest — 0.017 s | [Frame](base/rest.png) | [Frame](candidate/rest.png) |
| Rise — 0.517 s | [Frame](base/rise.png) | [Frame](candidate/rise.png) |
| Peak — 1.017 s | [Frame](base/peak.png) | [Frame](candidate/peak.png) |
| Release — 1.517 s | [Frame](base/release.png) | [Frame](candidate/release.png) |
| Settle — 2.517 s | [Frame](base/settle.png) | [Frame](candidate/settle.png) |
| Cottage doorway | [Frame](base/door.png) | [Frame](candidate/door.png) |
| Portrait Flowers tool | [Frame](base/build.png) | [Frame](candidate/build.png) |
| Ordered gust | [Strip](base/gust.jpg) | [Strip](candidate/gust.jpg) |

The five poses impose wind inputs 0, 0.5, 1, 0.5 and 0. The 0.80 m rose stem rule estimates 1.4 Hz, displayed at 0.8 Hz. The unchanged 1.10 m Madonna lily estimates 1.0 Hz, displayed at 0.7 Hz. The strips sample a simulated envelope. Continuous motion between frames and natural gust timing remain unverified. Both far PNGs are byte-identical.

## Checks and reproduction

1. On both pinned revisions, `node tools/check-plan.mjs F-rose-tea`, `npm ci` and `npm run build` passed on Node 22.24.0. Serve each build with `npm run preview -- --port PORT --strictPort`. Run the same candidate `node tools/perf/rose-tea-capture.cjs PORT OUTPUT` against both previews with the pinned browser. The candidate also passed 17/17 tests with `node --test tools/perf/cost.test.cjs tools/perf/evidence.test.mjs tools/perf/quick-plan.test.mjs`.
2. `blender -b -t 1 --python-exit-code 1 -P tools/blender/rose-tea.py` passed in Blender 4.3.2. The reference digest matched and the 75 mm guard study produced 14 nondegenerate triangles per petal.
3. Bundle `tools/perf/rose-tea.test.ts` with `npx --no-install esbuild tools/perf/rose-tea.test.ts --bundle --platform=node --format=esm --outfile=/tmp/rose-geometry.mjs`. Use the candidate fixture in both checkouts. Record base with `ROSE_RECORD=1 node /tmp/rose-geometry.mjs`, then rebundle on candidate and run `node /tmp/rose-geometry.mjs BASE_JSON`. The candidate verified valid geometry and shared roll hinges. It matched [base far, stem, leaf and bud fingerprints](reports/base-geometry.json) across four seasons and three variants.
4. Use `tools/perf/shapebudget.ts`, `IDS=rose-tea,madonna-lily PORT=PORT JSON=OUTPUT node tools/perf/cost.cjs` and `node tools/perf/cost-compare.cjs BASE_SHAPES HEAD_SHAPES BASE_BROWSER HEAD_BROWSER COMPARISON`. The [paired report](reports/cost.json) passed with zero failures. Rose triangles are 1,615 → 1,815 near and 240 → 240 far per variant. The Madonna lily stayed at 679 near and 150 far. Each fixture kept one draw call. Compressed catalogue bytes were 604,240 → 604,963 (+0.12%) and the decoded petal atlas stayed at 4,194,304 bytes. Ten reloads per species returned to the warmed resource counts on both revisions.
5. [Complete portrait walk/build fixture](reports/portrait-walk.txt): `PORT=4175 node tools/perf/walktest.cjs` passed all ten assertions and exited 0. The emulated test covered walking, camera drag, tap-to-walk, saved path placement, rejected sky strokes, cottage collision, and overhead return with zero position drift. Admire mode rose overhead and returned to the same spot on foot. Runtime was Node 22.24.0, Playwright 1.62.1 and Chromium 151.0.7922.34 with ANGLE SwiftShader, at 390 × 664 and device scale factor 1.

## Blind packet handoff

[Pinned input URLs and hashes, reconstruction manifest and both packet digests](reports/blind-inputs.json). The two swapped packets were regenerated with `tools/perf/evidence.mjs` from the 32 archived PNGs and credited CC0 photograph. All Git blob hashes and the reference SHA-256 matched their pinned revisions. The regenerated packets each contained 16 A/B pairs and matched both archived packet digests. The manifest now records the passing functional check. This status does not enter the packet digests.

To reproduce, write the record's `manifest` object to a scratch directory containing the pinned `base/` and `candidate/` images and the pinned photograph named `reference.jpg`. Run `node tools/perf/evidence.mjs prepare MANIFEST PACKETS`. Give each fresh reviewer one label-neutral packet and the [plan vision prompt](https://github.com/anirudh-janga/sunday-garden/blob/8059318dd9a97b72248f29c545447e79203bde60/plan.json#L30-L34). Keep the origin URLs, manifest, mapping and other verdict out of each review context. Archive both independent outputs before revealing the order, then run `node tools/perf/evidence.mjs join MANIFEST REVIEW1 REVIEW2 RESULT`.

**Handoff · 2026-12-31 20:13 PST** — `F-rose-tea` on `story/F-rose-tea`. Verified implementation `faf3ecf4a89980638277ad7c8b8da66727dcc393`, based on `8059318dd9a97b72248f29c545447e79203bde60`. The complete portrait fixture, Node 22 build, plan validation and 17 focused tests passed. Two fresh image-capable contexts were unavailable. Both visual verdicts, model versions and the mapping reveal remain pending. Physical iPhone Safari frame pacing, heat and memory remain pending. Leave PR #105 draft. Reverting the implementation restores the earlier mesh without a save migration.
