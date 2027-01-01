# Hybrid tea rose · F-rose-tea

[Story and target](https://github.com/anirudh-janga/sunday-garden/blob/8059318dd9a97b72248f29c545447e79203bde60/plan.json) · [Baseline 8059318](https://github.com/anirudh-janga/sunday-garden/commit/8059318dd9a97b72248f29c545447e79203bde60)

The [reference photograph by 余世文](https://www.inaturalist.org/observations/414823182) is [CC0](https://creativecommons.org/publicdomain/zero/1.0/). It shows prominent outer petals with irregular curved rims and a narrow, overlapping center. The baseline studio image showed angular radial rims and a blunt center. The scaled study estimates hidden depth and uses no new texture. The existing pink and red choices and the petal texture remain available.

## Baseline checkpoint

Before changing the game source, the baseline passed `node tools/check-plan.mjs F-rose-tea`, `npm ci` and `npm run build` with Node 22.24.0. The catalogue captured the front, side, three-quarter, backlight, underside, bud, half-open, far and mixed bed with a Madonna lily, plus rest, rise, peak, release and settle poses. The fixture also wrote the cottage doorway and portrait Flowers tool views. The catalogue used Playwright 1.62.1, Chromium 151.0.7922.34 with SwiftShader, summer, 420 × 760 at seed 17 and 390 × 844 at seed 41. The two in-game views used a live clock, fixed camera and a synthetic bed. These are software renders.

The baseline geometry measured 1,615 near and 240 far triangles in each of three rose variants. The Madonna lily measured 679 near and 150 far in each variant. The paired cost process completed all six baseline frame samples and ten resource reloads for each species. Workspace access dropped before the artifacts could be transferred and the cost numbers could be read. The images and numeric reports must be recovered from the workspace or regenerated at the pinned baseline.

## Reproduce and finish

1. Keep the implementation on `story/F-rose-tea`. Use a pinned Node 22 and Playwright 1.62.1 Chromium, then run `node tools/check-plan.mjs F-rose-tea`, `npm ci` and `npm run build` on both revisions. Run `blender -b -t 1 --python-exit-code 1 -P tools/blender/rose-tea.py` on the candidate.
2. For each isolated build, run `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort` and `node tools/perf/rose-tea-capture.cjs 4173 <output>`. Use the same runner against both builds and persist the reports and before/after frames here. Check seed and camera settings, containment of petal roots and validity of far geometry and buds. The 0.80 m rose stem rule is estimated at 1.4 Hz and displayed at 0.8 Hz. The unchanged 1.10 m Madonna lily is estimated at 1.0 Hz and displayed at 0.7 Hz. The timed poses use an imposed gust envelope. Natural wind and motion between samples remain uncertain.
3. Copy `tools/perf/rose-tea.test.ts` into the clean base checkout before bundling the fixture in both checkouts with `npx --no-install esbuild tools/perf/rose-tea.test.ts --bundle --platform=node --format=esm --outfile=/tmp/rose-geometry.mjs`. On base, use `ROSE_RECORD=1 node /tmp/rose-geometry.mjs > /tmp/rose-base.json`. After re-bundling from candidate, run `node /tmp/rose-geometry.mjs /tmp/rose-base.json` and archive the report.
4. Use `tools/perf/shapebudget.ts`, `tools/perf/cost.cjs`, and `tools/perf/cost-compare.cjs` to compare rose and lily triangle counts, drawing calls, route and texture bytes, and repeated disposal. Run `PORT=4173 node tools/perf/walktest.cjs` against the candidate.
5. Prepare two swapped blind packets using `tools/perf/evidence.mjs` with the credited reference and exact image digests. Get two fresh independent image-capable verdicts and record model/version, verdicts and mapping. Physical iPhone Safari frame pacing, heat, and memory remain pending.

If the candidate needs to be reverted, reverting only this story restores the old rose mesh. The story introduces no save migration.
