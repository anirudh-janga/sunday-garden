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

- Node 22.24.0 `npm ci` and `npm run build` passed for both trees. The rerun on `17e78c95983080c25ff185ffdaa1156495101558` passed `npm ci --offline`, `npm run build`, `node tools/check-plan.mjs`, `node tools/check-plan.mjs F-rose-tea` and all 17 focused tests with `node --test tools/perf/cost.test.cjs tools/perf/evidence.test.mjs tools/perf/quick-plan.test.mjs`. [Earlier focused test log](reports/focused.txt). [Focused GitHub checks on the tested checkout](https://github.com/anirudh-janga/sunday-garden/actions/runs/53136933048) passed.
- The existing `tools/perf/rose-tea.test.ts` fixture passed across four seasons and three variants. It checks nondegenerate triangles, normalized normals, common guard hinges and the baseline fingerprints for the far mesh, stems, leaves and closed buds. The catalogue tight- and half-stage views also exercise the existing bloom animation on the refined geometry.
- The [paired browser and geometry costs](reports/cost.json) passed for `rose-tea,madonna-lily`, across near and far for all three variants. Rose near geometry counts 1,615 triangles on master and 1,815 after refinement, the same as the earlier candidate. Far stays at 240. Madonna lily stays at 679 near and 150 far. Fixture draw calls stay at one, decoded petal atlas bytes stay at 4,194,304, and all ten reloads per species returned to warmed counts. Compressed catalogue route bytes were 604,240 → 605,001 (+0.13%).
- The [complete portrait walk/build rerun](reports/portrait-walk.txt) passed 10 of 10 assertions and exited 0 in 3 min 45 s with `PORT=4175 node tools/perf/walktest.cjs`. It covered starting on foot, walking, camera drag, tap-to-walk, saved path placement, sky-stroke rejection, cottage collision, overhead rise and return, and admire mode. Both returns ended at the same position, with 0 m horizontal drift. The fixture used Playwright 1.62.1 and Chromium 151.0.7922.34 with ANGLE SwiftShader in a 390 × 664 iPhone 14 emulation at device scale 1. The [earlier 7-of-10 checkpoint](reports/portrait-walk-checkpoint.txt) remains as historical evidence.
- Use the [original reproduction commands](../README.md#checks-and-reproduction) for the deterministic catalogue, budget, cost and portrait runs. Preview bound to `127.0.0.1` in this environment.

## Blind visual gate

Both fresh, independent image-capable model reviews favored the refined rose with medium confidence. [Review 1](reports/visual-review-1.json) preferred B for its tighter side-view spiral, clearer pointed center in front and in the mixed bed, and more cohesive, hand-shaped overlap. [Review 2](reports/visual-review-2.json) preferred A for its clearer raised heart in front and in the mixed bed, continuous inner wrap, and more natural outer overlap and gentler bends. The [post-verdict reveal](reports/blind-inputs.json) maps both preferences to the refined candidate.

The two label-neutral manifests ([packet 1](reports/blind-packet-1.json), [packet 2](reports/blind-packet-2.json)) regenerated byte for byte with their original digests over the 32 PNGs and the credited photograph. To rebuild them, run `node tools/perf/evidence.mjs prepare docs/evidence/F-rose-tea/refinement/manifest.json OUTPUT` with a new output directory. Give each reviewer only their label-neutral packet and the vision prompt in `plan.json`. The visual preference gate passes on the supplied verdicts. Model names, serving versions and axis scores were unavailable, so the score-based `evidence.mjs join` result is unverified.

Both renders still show faceted rims and abrupt tips or folds. Review 1 saw broad petals flare beyond the reference's rolled-back edges, with hard-edged shadows and saturated scarlet streaks against the photograph's varied magenta and softer finish. Review 2 also saw saturated scarlet and repeated streaks, plus dark gaps between petals.

## Handoff · January 1, 2027

The December 29, 2026 feedback asks for a warm, cozy, handmade garden, with soft readable shadows, natural color and texture variation, gentle shared motion and forgiving interactions. The reviewers identified more hand-shaped petal overlap in the refinement. The sharp folds, saturated color, streaking and dark gaps remain visible limitations against that feedback. The doorway and portrait Flowers tool captures document readability at play distance.

Keep [PR #105](https://github.com/anirudh-janga/sunday-garden/pull/105) draft. Physical iPhone Safari frame pacing, heat and memory remain pending. The captures and cost results use SwiftShader. Reverting `dd669c4d1cf0e5768596112bbcddb6da22df355a` restores the earlier candidate without a save migration.
