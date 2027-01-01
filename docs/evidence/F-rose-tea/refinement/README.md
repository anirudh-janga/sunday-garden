# F-rose-tea refinement

[Comparison base `8059318`](https://github.com/anirudh-janga/sunday-garden/commit/8059318dd9a97b72248f29c545447e79203bde60) · [Previous branch head `2e3a768`](https://github.com/anirudh-janga/sunday-garden/commit/2e3a7682d6a82882b989885f80fe2ef40e599798) · [Refined source `dd669c4`](https://github.com/anirudh-janga/sunday-garden/commit/dd669c4d1cf0e5768596112bbcddb6da22df355a) · [Draft PR #105](https://github.com/anirudh-janga/sunday-garden/pull/105)

The previous [packet 2 verdict](../reports/visual-review-2-fresh.json) preferred the baseline's layering and the drop of its outer petals in the side view. The [earlier candidate side view](../candidate/side.png) shows a taller, dark inner face next to a broad, shallow rim. The refinement distributes the guard petal's existing triangles along a curved, lower lip and widens the spiral's inner petals so neighbouring edges wrap across one another. It keeps the same seeded draws, guard hinges, textures, colours and distant code path. The [reference photograph](reference.jpg) is by 余世文, CC0. Its single view leaves the exact side and reverse anatomy uncertain. [Original observation](https://www.inaturalist.org/observations/414823182)

## Paired captures

Fresh captures use the existing `rose-tea-capture.cjs` against both pinned builds. Baseline capture began before the source edit. Node 22.24.0, Playwright 1.62.1, Chromium 151.0.7922.34 and ANGLE SwiftShader at device scale 1. The summer catalogue stills use 0.8 s, 420 × 760 with seed 17 or 390 × 844 with seed 41. Camera, light, stage and step values are in the [baseline settings](base/frames.json) and [refined settings](candidate/frames.json). Doorway and Flowers tool use the same synthetic bed and framing at 390 × 844 with a live clock. Small position or interface differences in those two pairs can come from timing.

| View | Master | Refined |
| --- | --- | --- |
| Front | [PNG](base/front.png) | [PNG](candidate/front.png) |
| Side | [PNG](base/side.png) | [PNG](candidate/side.png) |
| Three-quarter | [PNG](base/quarter.png) | [PNG](candidate/quarter.png) |
| Backlit | [PNG](base/back.png) | [PNG](candidate/back.png) |
| Underside | [PNG](base/under.png) | [PNG](candidate/under.png) |
| Tight stage | [PNG](base/bud.png) | [PNG](candidate/bud.png) |
| Half open | [PNG](base/half.png) | [PNG](candidate/half.png) |
| Far | [PNG](base/far.png) | [PNG](candidate/far.png) |
| Mixed bed with Madonna lily | [PNG](base/bed.png) | [PNG](candidate/bed.png) |
| Rest (0.017 s) | [PNG](base/rest.png) | [PNG](candidate/rest.png) |
| Rise (0.517 s) | [PNG](base/rise.png) | [PNG](candidate/rise.png) |
| Peak (1.017 s) | [PNG](base/peak.png) | [PNG](candidate/peak.png) |
| Release (1.517 s) | [PNG](base/release.png) | [PNG](candidate/release.png) |
| Settle (2.517 s) | [PNG](base/settle.png) | [PNG](candidate/settle.png) |
| Cottage doorway | [PNG](base/door.png) | [PNG](candidate/door.png) |
| Portrait Flowers tool | [PNG](base/build.png) | [PNG](candidate/build.png) |
| Ordered gust | [Strip](base/gust.jpg) | [Strip](candidate/gust.jpg) |

In the side pair, look at the lower foreground flower, where the outer lip rolls down below the crown. The new rim still has visible contour facets in close-up. Above the peak of the lower leaves, the open heads stay seated on their calyxes at the sampled poses. The five poses use wind inputs 0, 0.5, 1, 0.5 and 0. They cannot establish continuous motion or natural timing. The far PNGs are byte-identical.

## Verification

- Node 22.24.0 `npm ci` and `npm run build` passed for both trees. `node tools/check-plan.mjs F-rose-tea` and [17 focused tests](reports/focused.txt) passed for the refinement.
- The existing `tools/perf/rose-tea.test.ts` fixture passed across four seasons and three variants. It checks nondegenerate triangles, normalized normals, common guard hinges and the baseline fingerprints for the far mesh, stems, leaves and closed buds. The catalogue tight- and half-stage views also exercise the existing bloom animation on the refined geometry.
- The [paired browser and geometry costs](reports/cost.json) passed for `rose-tea,madonna-lily`, across near and far for all three variants. Rose near geometry counts 1,615 triangles on master and 1,815 after refinement, the same as the earlier candidate. Far stays at 240. Madonna lily stays at 679 near and 150 far. Fixture draw calls stay at one, decoded petal atlas bytes stay at 4,194,304, and all ten reloads per species returned to warmed counts. Compressed catalogue route bytes were 604,240 → 605,001 (+0.13%).
- The [portrait walk/build log](reports/portrait-walk-checkpoint.txt) records 7 of 10 passing assertions at this checkpoint. The full run has yet to be verified.
- Use the [original reproduction commands](../README.md#checks-and-reproduction) for the deterministic catalogue, budget, cost and portrait runs. Preview bound to `127.0.0.1` in this environment.

## Blind review handoff

Two freshly swapped packets were prepared from the 32 PNGs above and the credited photograph. Rebuild them with `node tools/perf/evidence.mjs prepare docs/evidence/F-rose-tea/refinement/manifest.json OUTPUT`. Match the two [packet digests](reports/blind-inputs.json), then give one packet to each independent image-capable reviewer. Share the label-neutral images and prompt only. Record both verdicts before revealing the mapping. The isolated review runner stopped before model invocation with a read-only filesystem error. Both fresh verdicts remain pending and the prior candidate's reports do not score this revision.

Physical iPhone Safari frame pacing, heat and memory remain pending. The captures and cost results use SwiftShader. To restore the earlier candidate, revert the single refined source commit. The refinement has no save migration.
