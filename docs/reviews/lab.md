# Lab review

**Passed. No additional follow-up IDs.** [Wave diff](https://github.com/anirudh-janga/sunday-garden/compare/cbe9861ef28c8fd251ee3bcd2d19a387fd4935d2...13d1d6c62e9fce5b511145681b815273d9d755b7) from the pre-lab garden through #99. All eight implementation stories merged into master. [Plan adjustment](https://github.com/anirudh-janga/sunday-garden/pull/97) added the two regression checks.

| Story | Evidence and finding |
| --- | --- |
| [capture](https://github.com/anirudh-janga/sunday-garden/pull/91) | Both studio and afternoon PNG pairs match byte for byte. |
| [blender](https://github.com/anirudh-janga/sunday-garden/pull/92) | Two independent Blender 4.3.2 bakes matched exactly. The 74 mm ray has 30 triangles and the four files total 8,857 bytes. Keep it offline. |
| [gust](https://github.com/anirudh-janga/sunday-garden/pull/93) | All three strip hashes match the atlas replay, including the deliberately disconnected head. |
| [evidence](https://github.com/anirudh-janga/sunday-garden/pull/94) | Two archived blind reviews spotted the gap in both orders. This calibrates rejection only. |
| [cost](https://github.com/anirudh-janga/sunday-garden/pull/95) | All 690 variants across 230 species produced identical near and far counts against pre-lab using the same shape runner. Seven over-cap counts remain unchanged. |
| [quick](https://github.com/anirudh-janga/sunday-garden/pull/96) | Selection tests cover shared files, siblings and missing dependencies. The workflow has read-only contents access. |
| [capture-atlases](https://github.com/anirudh-janga/sunday-garden/pull/98) | [Cold loads](../evidence/capture-atlases/results.json) for both daisy and shasta rose from 601,543 to 602,840 compressed bytes and from 602,765 to 604,050 encoded bytes. One call each. Near/far stayed 594/79 and 812/156 across variants. Ten reloads each. |
| [walk-fixture](https://github.com/anirudh-janga/sunday-garden/pull/99) | [Portrait runs](../evidence/walk-fixture/results.json) on master moved 0.422 and 0.421 m after tapping. Suppressed pad input failed at zero after 2.516 simulated seconds. |

## Independent replay

[Node 22 build, tests, browser results and artifacts](https://github.com/anirudh-janga/sunday-garden/actions/runs/52903953940) on [739ece2](https://github.com/anirudh-janga/sunday-garden/commit/739ece22f3015a43ef0c37129b0dff4c88f35702) used the same game and test files as master at 13d1d6c. The temporary replay step was removed after it passed.

- Chromium 151.0.7922.34 with SwiftShader opened 325 entries with zero failures. The capture runner checked live IDs against PLAN.md and repeated the studio daisy and gust at 420 × 760, seed 17. A delayed cottage sheet held the first draw. A forced 404 failed that capture and left daisy usable. Both flowers completed six samples and ten reloads each. The archived textures total 4,260,864 decoded bytes per fixture before mipmaps, unchanged.
- The independent portrait worker run measured 0.420 m on the pad and 0.507 m after tapping. Building made one path with no yaw change. The sky gesture added nothing. The cottage blocked approach. The rise took 27.554 wall seconds and the return drift was 0 m. Admire and return passed. These checks observe simulation progress instead of assuming a fast renderer.
- The [studio strip](../evidence/gust/clear/contact-sheet.png) shows the daisy bending gently with the root fixed. Peak displacement was 10.36 mm and residual displacement 0.19 mm. Rechecking both archived series passed, and the detached series failed. Reversing the archived verdicts reproduced the rejection report byte for byte. The [afternoon petals](../evidence/capture/afternoon/daisy-1.png) have lower contrast than studio. The [cottage](../evidence/quick/cottage.png) retains warm windows and uneven roof tiles. These are isolated views. No player-facing art or interaction change required a new blind preference decision.
- The capture and quick paths share the catalogue inspector. Cost uses a separate draw loop for renderer counters. Gust disposes the probe, geometry, material and render target. No release or new save migration is included.

## Scope and limits

The plan checker covers 325 catalogue IDs once. Local build and 17 tests passed on Node 24. The catalogue waits for visible materials through a weak map. The game still loads sheets at shader setup. Gust inspection loads only on request. No new game assets, save formats, controls, accessibility markup or separate worker implementation. The walking observer requires the worker. Main-thread fallback and physical Safari timing remain unmeasured. SwiftShader cannot establish phone performance.
