# F-sunflower evidence

The revised sunflower has a wider, flatter seed face and two staggered rows of pointed rays. The [base](https://github.com/anirudh-janga/sunday-garden/commit/8059318dd9a97b72248f29c545447e79203bde60) is `8059318dd9a97b72248f29c545447e79203bde60`, and the tested [implementation](https://github.com/anirudh-janga/sunday-garden/commit/496b95277eced719c54d81e538cd38a98b0c36ab) is `496b95277eced719c54d81e538cd38a98b0c36ab` (tree `8bc98a24766027ad4e10907c584f5d645f3d9dc2`). [Draft PR #106](https://github.com/anirudh-janga/sunday-garden/pull/106) records the evidence head and handoff.

## Paired captures

Node 22.24.0, Playwright 1.62.1 and Chromium 151.0.7922.34 with ANGLE SwiftShader software rendering. Catalogue viewports are 420 × 760 (seed 17) and 390 × 844 (seed 41), at device scale 1 in summer. [Base catalogue settings](reports/base-catalogue-settings.json) and [candidate catalogue settings](reports/candidate-catalogue-settings.json) record each camera, light, growth stage and wind sample. [Base portrait settings](reports/base-portrait-settings.json) and [candidate portrait settings](reports/candidate-portrait-settings.json) record the cottage fixture. The paired synthetic beds use the same seeded worker random stream, daylight and manual frame count. Browser boot and UI run on wall time. The first rendered worker frame uses the game's clamped step, and subsequent frames use 1/60 s. This captures matched state without asserting byte-identical reruns of the entire cottage scene.

| View | Base | Candidate | Inspect |
| --- | --- | --- | --- |
| Studio front | [PNG](captures/base/front.png) | [PNG](captures/candidate/front.png) | Seed face and overlapping rays |
| Side light | [PNG](captures/base/side.png) | [PNG](captures/candidate/side.png) | Face depth and rim |
| Studio three-quarter | [PNG](captures/base/quarter.png) | [PNG](captures/candidate/quarter.png) | Ray overlap and silhouette |
| Backlit | [PNG](captures/base/back.png) | [PNG](captures/candidate/back.png) | Light through the ray edges |
| Underside | [PNG](captures/base/under.png) | [PNG](captures/candidate/under.png) | Green cup and stalk attachment |
| Bud | [PNG](captures/base/bud.png) | [PNG](captures/candidate/bud.png) | First growth stage |
| Half-open | [PNG](captures/base/half.png) | [PNG](captures/candidate/half.png) | Rays unfolding |
| Far silhouette | [PNG](captures/base/far.png) | [PNG](captures/candidate/far.png) | Byte-identical distant head and stalk |
| Mixed bed | [PNG](captures/base/bed.png) | [PNG](captures/candidate/bed.png) | Sunflower on the right, unchanged Madonna lily on the left |
| Gust strip | [PNG](captures/base/gust-strip.png) | [PNG](captures/candidate/gust-strip.png) | Follow the sunflower head and its connection to the stem |
| Cottage doorway | [PNG](captures/base/door.png) | [PNG](captures/candidate/door.png) | Sunflowers at eye level beside pale lilies |
| Portrait Flowers tool | [PNG](captures/base/build.png) | [PNG](captures/candidate/build.png) | Flower heads above the planting options |

The gust strip uses the simulated movement profile from the plan (stem estimate 1.0 Hz, displayed 0.7 Hz). It samples rest at 0.017 s, rise at 0.517 s, peak at 1.017 s, release at 1.517 s, and settle at 2.517 s, with wind inputs 0, 0.5, 1, 0.5, and 0. [Base frames](captures/base) · [candidate frames](captures/candidate). Those samples show visible attachment at the captured instants. Continuous motion and botanical wind measurements remain unverified.

Reference photograph by Sandy Wolkenberg, [iNaturalist observation 310670887](https://www.inaturalist.org/observations/310670887), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The archived [reference copy](sunflower-reference.jpg) preserves the repository source bytes. Its single angle supports the width and overlap cues. The modeled depth is an estimate.

## Reproduction and checks

Install from the lockfile with `npm ci` and run `npm run build` on each pinned revision with Node 22. Serve each built `dist` via Vite preview on ports 4173 and 4174. Run the following from the evidence checkout with the pinned Playwright Chromium installed.

```sh
node tools/check-plan.mjs F-sunflower
SUNFLOWER_CATALOGUE_ONLY=1 node tools/perf/sunflower-capture.cjs 4173 /tmp/sunflower-base
SUNFLOWER_CATALOGUE_ONLY=1 node tools/perf/sunflower-capture.cjs 4174 /tmp/sunflower-candidate
SUNFLOWER_GARDEN_ONLY=1 node docs/evidence/F-sunflower/portrait-capture.cjs 4173 /tmp/sunflower-base
SUNFLOWER_GARDEN_ONLY=1 node docs/evidence/F-sunflower/portrait-capture.cjs 4174 /tmp/sunflower-candidate
blender -b -t 1 --python-exit-code 1 -P tools/blender/sunflower.py
npx --no-install esbuild tools/perf/sunflower.test.ts --bundle --platform=node --outfile=/tmp/sunflower-geometry.cjs
node /tmp/sunflower-geometry.cjs
node --test tools/perf/cost.test.cjs tools/perf/evidence.test.mjs tools/perf/quick-plan.test.mjs
PORT=4174 node tools/perf/walktest.cjs
```

The Node 22 lockfile installs and builds passed for both revisions. Plan validation and all 17 focused tests passed. Blender 4.3.2 verified the licensed photograph hash and 70-triangle study, with a 90 mm seed-face radius and 10 mm crown. The geometry fixture checked four seasons and three variants against [baseline fingerprints](reports/base-geometry.json).

The [paired cost report](reports/cost.json) has zero failures on sunflower and Madonna lily. Sunflower geometry stayed at 788 near and 89 far triangles per variant. The browser reported one fixture draw call at near and far, with unchanged frame draws and stable counts through ten disposal/reload cycles. The compressed sunflower fixture grew by 111 bytes. The full comparison commands are in [cost.md](../../../tools/perf/cost.md). Use IDs `sunflower,madonna-lily`.

The [full portrait walk/build log](reports/portrait-walk.txt) records all 10 assertions passing, including walking, path placement, cottage collision, rising overhead, returning to the same spot on foot, and entering and leaving admire mode. The fixture ended with `all right` and exit code `0`. It ran against implementation `496b95277eced719c54d81e538cd38a98b0c36ab` in the Playwright iPhone 14 portrait profile (390 × 664 CSS pixels, device scale 1) with Chromium and SwiftShader. The doorway and Flowers frames come from the separate fixed-step portrait capture.

## Blind review status

The two swapped packets can be regenerated from [blind-manifest.json](blind-manifest.json) using `node tools/perf/evidence.mjs prepare`. The [input inventory](reports/blind-inputs.json) records the digest of each packet and the original image hashes and URLs. On January 1, 2027, the [fresh retry](reports/blind-retry.json) verified all 33 archived images and both regenerated packet digests. Each isolated launch passed one packet's actual images to the CLI as attachments. Both launches stopped before model invocation with `failed to initialize in-process app-server client: Read-only file system (os error 30)`. Both verdicts, scores, served model versions and the mapping reveal remain pending. PR #106 stays in draft.

Physical iPhone Safari frame pacing, thermals and memory are pending. These browser results use SwiftShader software rendering.
