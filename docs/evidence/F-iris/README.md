# Iris · F-iris

[Joey Bom’s photograph](https://www.inaturalist.org/observations/248313081) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) shows overlapping rounded standards above three falls with pale hairs. The base iris had a narrow angular crown and gold grains that appeared detached from the falls. The new standards curve inward and the beards share the falls’ pivots. The [Blender 4.3.2 study](../../../tools/blender/iris.py) gives the scaled contours. Hidden depth and scale are estimates from one reference view.

[Base a2573b7](https://github.com/anirudh-janga/sunday-garden/commit/a2573b7b227fe0a66aeae1f4acc63c2a771be0a7) · [Tested game source c061a8f](https://github.com/anirudh-janga/sunday-garden/commit/c061a8f70b1ca1779a9065549aa3f45a7962d60f) · [Focused check passed](https://github.com/anirudh-janga/sunday-garden/actions/runs/53046518698)

## Archived pairs

Software rendering with SwiftShader, Playwright 1.62.1, and Node 22.24.0. The original close and distant frames used Chromium 158.0.8127.0. The recovery used Playwright’s pinned Chromium headless shell 151.0.7922.34 from Chrome for Testing after the Playwright download endpoint returned HTTP 403. The existing studio, growth-stage, distant, and baseline mixed-bed stills matched their regenerated counterparts byte for byte. The catalogue fixture uses summer, look 0, and 48 steps of 1/60 s with a 0.55 wind envelope except for the gust sequence.

| View | Settings | Before | After |
| --- | --- | --- | --- |
| Studio front | 420 × 760, seed 17, variant 0, 0° turn, 10° pitch | [Base](base/front.png) | [Candidate](candidate/front.png) |
| Side | 420 × 760, seed 17, variant 0, side light, 85° turn, 6° pitch | [Base](base/side.png) | [Candidate](candidate/side.png) |
| Studio three-quarter | 420 × 760, seed 17, variant 0, 38° turn, 17° pitch | [Base](base/quarter.png) | [Candidate](candidate/quarter.png) |
| Underside | 420 × 760, seed 17, variant 0, overcast, −38° turn, −23° pitch | [Base](base/under.png) | [Candidate](candidate/under.png) |
| Backlit | 420 × 760, seed 17, variant 0, back light, 25° turn, 10° pitch | [Base](base/back.png) | [Candidate](candidate/back.png) |
| Bud | 420 × 760, seed 17, variant 1, opening 0.12, studio front | [Base](base/bud.png) | [Candidate](candidate/bud.png) |
| Half-open | 420 × 760, seed 17, variant 2, opening 0.5, studio front | [Base](base/half.png) | [Candidate](candidate/half.png) |
| Far | 390 × 844, seed 41, variant 1, 3.4 m camera distance, studio front | [Base](base/far.png) | [Candidate](candidate/far.png) |
| Mixed bed | 390 × 844, seed 41, variant 2, overcast, Madonna lily at left | [Base](base/bed.png) | [Candidate](candidate/bed.png) |
| Gust | 420 × 760 source frames, seed 17, timed samples with a Madonna lily at left | [Base](base/gust-pinned.png) | [Candidate](candidate/gust-pinned.png) |
| Cottage doorway | 390 × 844, summer, quality tier 7, live garden clock, synthetic bed | [Base](base/door.png) | [Candidate](candidate/door.png) |
| Portrait planting tool | Same bed and camera as doorway, Flowers tool open | [Base](base/build.png) | [Candidate](candidate/build.png) |

The [base camera and render report](base/frames.json) and [candidate report](candidate/frames.json) record the fixture positions, light, viewport, settings and visible-pixel checks. The doorway and tool views use a fixed starting position, pitch and planting layout. Ambient time and wind follow the live game clock, so these comparisons support play-distance and UI inspection without a pixel-difference claim. The far catalogue images are byte-identical between revisions.

At three-quarter distance, the pale hairs follow the curved falls and replace the isolated angular flecks. Side light makes the crown and the gaps below it easier to separate. Petal tips still show some faceting at studio distance. The overcast bed and five gust poses retain the thinner bristles and distinct silhouette beside the taller lily, whose top is partly cropped. The strips label time and wind at rest, rise, peak, release and settle. The 0.70 m iris stem rule estimates 1.6 Hz, displayed at 0.8 Hz. The 1.10 m Madonna lily is estimated at 1.0 Hz, displayed at 0.7 Hz. These are estimates and forced pose samples. The geometry test verifies the local fall’s closing angle, pivot and axis are shared with every beard hair. Continuous motion between samples and measured natural wind remain unverified.

From the doorway, the lower, rounded irises are readable beside the taller, cream lilies in the hazy garden light. The purple, blue and gold looks remain distinct, and the warmer veins read close without adding bright specks at the doorway. In portrait build the active Flowers tray is below the heads. The live ambience, tutorial hint and crop of the nearest leaves slightly limit direct image matching. These views apply the [December 29 garden feedback](https://github.com/anirudh-janga/sunday-garden/blob/a2573b7b227fe0a66aeae1f4acc63c2a771be0a7/plan.json) to the iris itself.

## Verified checks

- Node 22: `npm ci`, `npm run build` and `node tools/check-plan.mjs F-iris` passed.
- `blender -b -t 1 --python-exit-code 1 -P tools/blender/iris.py` passed at Blender 4.3.2.
- `npx --no-install esbuild tools/perf/iris.test.ts --bundle --platform=node --format=esm --outfile=/tmp/sg-iris.mjs && node /tmp/sg-iris.mjs` passed across three variants and seasons. On base it failed as expected, with zero hinged beard groups where three were required.
- The base and candidate geometry reports matched byte for byte for complete far meshes, stem and leaf geometry, and seeded pivots. Shape budgets measured 175 → 493 near and 55 → 55 far triangles in all iris variants. Madonna lily stayed at 679 near and 150 far.
- `node --test tools/perf/cost.test.cjs tools/perf/evidence.test.mjs tools/perf/quick-plan.test.mjs` passed all 17 cases.
- `PORT=4183 node tools/perf/walktest.cjs` passed on the candidate with pinned Chromium and SwiftShader in portrait touch emulation. It checked doorway start, pad movement, drag-to-look, tap-to-walk, one saved path stroke without camera rotation, rejection of a sky stroke, cottage collision, and the rise, return and admire camera transitions. See the [portrait walk and build log](reports/portrait-walk.txt). Its wall times are software-runner timings.

- Two independent image-capable reviews inspected the swapped A/B packets. [Packet 1](reports/visual-review-1.json) preferred A, and [packet 2](reports/visual-review-2-fresh.json) preferred B. Both preferred labels were revealed as the candidate after the verdicts were recorded. `visual-review-2-fresh.json` is the authoritative isolated packet 2 verdict.
- Both reviews rated the candidate acceptable (2) or convincing (3) on all five axes: fidelity, silhouette and scale, materials and light, attachment in the sampled gust poses, and readability in play. Reviewers noted faceted petal rims, gaps between overlapping petals, and a more uniform violet crown than in the reference photo.

## Paired rendering cost

The [paired cost report](reports/cost.json) passed for `iris,madonna-lily` with zero failures. Each asset ran three variants at both detail levels, with ten scene unload and reload cycles per revision. Loaded resource counts stayed at 3 geometries, 10 textures and 6 programs. Clearing the fixture returned to 2 geometries, 10 textures and 6 programs on both revisions and every cycle.

| Metric | Base | Candidate |
| --- | ---: | ---: |
| Iris near triangles, each variant | 175 | 493 |
| Iris far triangles, each variant | 55 | 55 |
| Lily near / far triangles, each variant | 679 / 150 | 679 / 150 |
| Fixture / frame draw calls at both detail levels | 1 / 8 | 1 / 8 |
| Decoded base-level fixture textures, bytes | 4,260,864 | 4,260,864 |
| Compressed route bytes per fixture | 603,405 | 604,240 |
| Encoded route bytes per fixture | 604,649 | 605,469 |

The route includes a shared flower code chunk. Both fixtures see the same 835-byte compressed increase (0.14%). For each built revision, bundle `tools/perf/shapebudget.ts` with `npx --no-install esbuild tools/perf/shapebudget.ts --bundle --platform=node --outfile=/tmp/iris-shapes.cjs`. Run `IDS=iris,madonna-lily JSON=<shape-report> node /tmp/iris-shapes.cjs`, then `IDS=iris,madonna-lily PORT=<preview-port> JSON=<browser-report> node tools/perf/cost.cjs`. Compare with `node tools/perf/cost-compare.cjs <base-shapes> <candidate-shapes> <base-browser> <candidate-browser> <comparison>`. The previews used ports 4184 and 4183 respectively for cost, and 4174 and 4173 respectively for `node tools/perf/iris-capture.cjs <preview-port> <output>` from `9e0cef6`. The tested runtime and fixture files are identical to `c061a8f`.

## Remaining gates

Two swapped A/B packets were prepared using [the evidence runner](../../../tools/perf/evidence.mjs). The [packet inputs and digests](reports/blind-inputs.json) bind each of the twelve pairs and the credited iris photograph. To reproduce the packets, copy this evidence directory to scratch, copy `references/pictures/iris.jpg` to `reference/iris.jpg` inside that scratch copy, and run `node tools/perf/evidence.mjs prepare <scratch-copy>/blind-manifest.json <new-packet-directory>` from the repo root. Physical iPhone Safari frame pacing, heat and memory remain pending. SwiftShader renders, software-runner timings and portrait touch emulation provide software evidence only.

Reverting F-iris restores the former iris geometry. Saved gardens require no migration.
