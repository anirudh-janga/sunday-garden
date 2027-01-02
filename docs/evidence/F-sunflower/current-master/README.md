# F-sunflower on current master

- Control: `ec33d024970b5b2e3da5e2511ff484b4c8dd6b50`.
- Reconciled game implementation: `c1a80fbef7c33e52a8a3621540a58f9ba39dead0`.
- The current-master control uses the shared sunflower neck and head response. The archived refinement report continues to describe its original revisions.

## Checks

- `node tools/check-plan.mjs F-sunflower` passed.
- Node 22 lockfile installs, base and candidate builds, and the focused Chromium catalogue capture passed in [GitHub Actions](https://github.com/anirudh-janga/sunday-garden/actions/runs/53234264970).
- 20 focused checks passed locally with Node 24.24.0 and the lock-identical dependency installation. These include delayed wind input, root and attachment attributes at both distances, flower geometry, cost tooling, evidence tooling and fixture selection.
- With the same test bundled in the control checkout, `SUNFLOWER_RECORD=1 node /tmp/sg-sunflower.mjs` generated [the refreshed geometry control](base-geometry.json). The candidate matched its far meshes, stem, leaf and calyx fingerprints across three variants in all four seasons. Sunflower stayed at 788 near and 89 far triangles per variant. The daisy control stayed at 758 near and 79 far triangles per variant.
- Blender 4.3.2 verified a 0.0900 m radius, 0.0100 m crown and 70 seed-face triangles.

## Pinned Chromium rerun

[Focused GitHub Actions run](https://github.com/anirudh-janga/sunday-garden/actions/runs/53246484590) passed at PR head `5847a6fe3586108fa9d7586c1ea2d5c07d26bdd7`. Actions tested merge checkout `202bb3ad9ceeaa9c0ae3a1928fb70102d2676a9b` against its master parent above. The [workflow archive](https://github.com/anirudh-janga/sunday-garden/actions/runs/53246484590/artifacts/18445141624) contains five-pose strips, settings, browser counters and portrait logs. GitHub retains the archive for 14 days.

| Check | Observed |
| --- | --- |
| Shared gust with pinned Chromium 151.0.7922.34 and SwiftShader | Passed. Both revisions retained the delayed response at near and far distances. The root stayed fixed and measured attachment distance varied by less than 0.001 mm through each sequence. |
| Follow-through and recovery | Passed. Peak head travel was 54.28 mm. Relative neck travel was 27.53 mm at release and 0.235 mm after settling. The upper stem trace matched between revisions. [Recorded samples](gust-traces.json). |
| Unchanged daisy control | Passed. All five screenshot pairs matched byte-for-byte, and the landmark samples matched. |
| Portrait walk and build | Passed all 10 assertions on each revision in the Playwright iPhone 14 profile. The fixture checks touch walking, drawing a path, avoiding sky strokes and returning to the same place after overhead and admire views. [Base log](portrait-base.txt) and [candidate log](portrait-candidate.txt). |
| Geometry and browser resource budget | Passed both sunflower and daisy fixture comparisons. Each revision sampled six frames and ran ten reloads per fixture. The sunflower remained at 788 near and 89 far triangles per variant. The archive contains `sunflower-motion/cost.json` and the two raw browser reports. |

The sunflower strips are `sunflower-motion/{base,head}-sunflower-{0,1}/contact-sheet.png` within the archive. The fixture uses seed 17, turn 45°, and near and far views. Rest, rise, peak, release and settle are sampled at 0.017, 0.517, 1.017, 1.867 and 3.517 seconds, respectively.

## Draft blocker

The pinned Chromium rerun generated the current strips. The workspace went offline before those files could be opened for two fresh, swapped image reviews. Visual motion and attachment scores remain pending. Physical iPhone Safari validation remains pending.
