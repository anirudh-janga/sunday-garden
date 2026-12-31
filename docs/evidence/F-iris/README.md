# Iris · F-iris

[Joey Bom’s photograph](https://www.inaturalist.org/observations/248313081) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) shows overlapping rounded standards above three falls with pale hairs. The base iris had a narrow angular crown and gold grains that appeared detached from the falls. The new standards curve inward and the beards share the falls’ pivots. The [Blender 4.3.2 study](../../../tools/blender/iris.py) gives the scaled contours. Hidden depth and scale are estimates from one reference view.

[Base a2573b7](https://github.com/anirudh-janga/sunday-garden/commit/a2573b7b227fe0a66aeae1f4acc63c2a771be0a7) · [Tested game source c061a8f](https://github.com/anirudh-janga/sunday-garden/commit/c061a8f70b1ca1779a9065549aa3f45a7962d60f) · [Focused check passed](https://github.com/anirudh-janga/sunday-garden/actions/runs/53046518698)

## Archived pairs

SwiftShader · Chromium 158.0.8127.0 · Playwright 1.62.1 · Node 22.24.0. Summer, planted scale 1.2, look 0, 48 steps of 1/60 s, wind envelope 0.55. The local pinned Chromium download returned HTTP 403. GitHub’s standard focused workflow passed separately.

| View | Settings | Before | After |
| --- | --- | --- | --- |
| Studio front | 420 × 760, seed 17, variant 0, 0° turn, 10° pitch | [Base](base/front.png) | [Candidate](candidate/front.png) |
| Side | 420 × 760, seed 17, variant 0, side light, 85° turn, 6° pitch | [Base](base/side.png) | [Candidate](candidate/side.png) |
| Studio three-quarter | 420 × 760, seed 17, variant 0, 38° turn, 17° pitch | [Base](base/quarter.png) | [Candidate](candidate/quarter.png) |
| Underside | 420 × 760, seed 17, variant 0, overcast, −38° turn, −23° pitch | [Base](base/under.png) | [Candidate](candidate/under.png) |
| Backlit | 420 × 760, seed 17, variant 0, back light, 25° turn, 10° pitch | [Base](base/back.png) | [Candidate](candidate/back.png) |
| Bud | 420 × 760, seed 17, variant 1, opening 0.12, studio front | [Base](base/bud.png) | [Candidate](candidate/bud.png) |
| Far | 390 × 844, seed 41, variant 1, 3.4 m camera distance, studio front | [Base](base/far.png) | [Candidate](candidate/far.png) |

The far captures are pixel-identical. Side light shows the tips meeting at the top and a gap below. The three-quarter frame shows separate falls with visible bristles and varied violet vein texture. The author also inspected the matched doorway views at 390 × 844, with a synthetic bed of irises and Madonna lilies in live ambient light at debugging tier 7. Both versions reached the portrait planting-tool capture. Those files, the candidate’s motion strip, the half-open candidate, the candidate mixed bed, and the machine-readable camera and cost reports still need archiving. The workspace disconnected during evidence transfer.

[Base half-open](base/half.png) · [Base mixed bed](base/bed.png) · [Base ordered gust](base/gust.png). The motion strip labels rest, rise, peak, release and settle with time and wind values. It uses the unchanged Madonna lily as the nearby plant. The 0.70 m iris stem rule estimates 1.6 Hz, displayed at 0.8 Hz. Madonna lily is estimated at 1.0 Hz for 1.10 m, displayed at 0.7 Hz. These estimates and a forced capture are not measurements of natural wind response. The geometry test verifies all beard hairs share the local fall’s closing angle, pivot and axis.

## Verified checks

- Node 22: `npm ci`, `npm run build` and `node tools/check-plan.mjs F-iris` passed.
- `blender -b -t 1 --python-exit-code 1 -P tools/blender/iris.py` passed at Blender 4.3.2.
- `npx --no-install esbuild tools/perf/iris.test.ts --bundle --platform=node --format=esm --outfile=/tmp/sg-iris.mjs && node /tmp/sg-iris.mjs` passed across three variants and seasons. On base it failed as expected, with zero hinged beard groups where three were required.
- The base and candidate geometry reports matched byte for byte for complete far meshes, stem and leaf geometry, and seeded pivots. Shape budgets measured 175 → 493 near and 55 → 55 far triangles in all iris variants. Madonna lily stayed at 679 near and 150 far.
- The cost, evidence and selection tool tests passed all 17 cases. Full local cost comparison and the portrait walk test lack verified final results after the workspace disconnected.

## Resume from the draft

Recover the existing paired files from `artifacts/iris/base` and `artifacts/iris/final` if still available. Otherwise recreate the pinned base and tested game revision with [the capture runner](../../../tools/perf/iris-capture.cjs). Record the exact renderer in both sets and rerun missing checks. Prepare two fresh blind packets with swapped A/B order using `tools/perf/evidence.mjs`. This session had no independent review contexts, so there are no model versions, scores or verdicts to report. The author’s observations above are not blind reviews. Physical iPhone pacing, heat and memory are pending.

Reverting F-iris restores the former iris geometry. Saved gardens require no migration.
