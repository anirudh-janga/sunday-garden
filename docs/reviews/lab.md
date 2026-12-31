# Lab review

**Open pending independent browser replay.** [Wave diff](https://github.com/anirudh-janga/sunday-garden/compare/cbe9861ef28c8fd251ee3bcd2d19a387fd4935d2...13d1d6c62e9fce5b511145681b815273d9d755b7) from the pre-lab garden through #99. All eight implementation stories merged into master. [Plan adjustment](https://github.com/anirudh-janga/sunday-garden/pull/97) added the two regression checks.

| Story | Evidence and finding |
| --- | --- |
| [capture](https://github.com/anirudh-janga/sunday-garden/pull/91) | Both studio and afternoon PNG pairs match byte for byte. |
| [blender](https://github.com/anirudh-janga/sunday-garden/pull/92) | Two independent Blender 4.3.2 bakes matched exactly. The 74 mm ray has 30 triangles and the four files total 8,857 bytes. Keep it offline. |
| [gust](https://github.com/anirudh-janga/sunday-garden/pull/93) | All three strip hashes match the atlas replay, including the deliberately disconnected head. |
| [evidence](https://github.com/anirudh-janga/sunday-garden/pull/94) | Two archived blind reviews spotted the gap in both orders. This calibrates rejection only. |
| [cost](https://github.com/anirudh-janga/sunday-garden/pull/95) | 230 species × three variants built locally. Legacy overruns remain visible. |
| [quick](https://github.com/anirudh-janga/sunday-garden/pull/96) | Selection tests cover shared files, siblings and missing dependencies. The workflow has read-only contents access. |
| [capture-atlases](https://github.com/anirudh-janga/sunday-garden/pull/98) | [Cold loads](../evidence/capture-atlases/results.json) for both daisy and shasta rose from 601,543 to 602,840 compressed bytes and from 602,765 to 604,050 encoded bytes. One call each. Near/far stayed 594/79 and 812/156 across variants. Ten reloads each. |
| [walk-fixture](https://github.com/anirudh-janga/sunday-garden/pull/99) | [Portrait runs](../evidence/walk-fixture/results.json) on master moved 0.422 and 0.421 m after tapping. Suppressed pad input failed at zero after 2.516 simulated seconds. |

## Scope and limits

The plan checker covers 325 catalogue IDs once. Local build and 17 tests passed on Node 24. The catalogue waits for visible materials through a weak map. The game still loads sheets at shader setup. Gust inspection loads only on request. No new game assets, save formats, controls, accessibility markup or separate worker implementation. The walking observer requires the worker. Main-thread fallback and physical Safari timing remain unmeasured. SwiftShader cannot establish phone performance.
