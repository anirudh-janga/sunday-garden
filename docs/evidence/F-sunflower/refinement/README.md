# F-sunflower ray overlap and seed rim

Mainline baseline `8059318dd9a97b72248f29c545447e79203bde60`, rejected implementation `496b95277eced719c54d81e538cd38a98b0c36ab`, starting evidence `bc0033bbe8a656b4ac55a00834682905e9bcaa15`, and tested refinement `b4889d64365d00d8a7c299d96b44bc75c0a178dd`. [Draft PR #106](https://github.com/anirudh-janga/sunday-garden/pull/106)

Both archived blind reviews preferred the baseline. They pointed to the more cohesive rays and continuous seed band. The prior candidate showed gaps near the ray bases, green slivers and an uneven or slightly domed seed rim. This refinement lengthens the inner rays from 91 to 96 mm before seeded variation, widens the shoulders of both rows, and tucks the existing florets closer to the seed surface. The nominal crown drops from 10 to 9.8 mm and the nominal face radius stays 90 mm. It keeps the same two rows of pointed rays and rough heart-shaped leaves. [Archived reviews](../README.md#blind-review-status)

The **2026-12-29** feedback calls for depth and care over throughput and a warm, cozy, handmade feel. In the close views, cottage doorway and portrait Flowers tool, look for soft light, readable shadows, varied natural colors and textures, gentle shared motion, and quiet, forgiving interactions. The angular or mechanically spaced leaves and saturated palette reported across both versions remain context for review. This patch addresses the candidate-specific ray overlap and seed rim. [Dated feedback](../../../../plan.json)

## Matched captures

Node 22.24.0, Playwright 1.62.1, Chromium 151.0.7922.34 and ANGLE SwiftShader. The summer catalogue uses seeds 17 and 41 at 420 × 760 and 390 × 844. The synthetic portrait bed uses seed 41 and eight fixed-step frames per view after boot. The 14 rerendered baseline catalogue PNGs and baseline doorway matched the archived bytes. The rerendered baseline Flowers capture differed, so the packet uses the fresh baseline frame. All 16 matched pairs are indexed in the [manifest](../refinement-manifest.json). [Baseline settings](reports/base-settings.json) · [candidate settings](reports/candidate-settings.json)

| View | Baseline | Refined |
| --- | --- | --- |
| Studio front | [Front](../captures/base/front.png) | [Front](candidate/front.png) |
| Side light | [Side](../captures/base/side.png) | [Side](candidate/side.png) |
| Three-quarter | [Quarter](../captures/base/quarter.png) | [Quarter](candidate/quarter.png) |
| Mixed bed | [Bed](../captures/base/bed.png) | [Bed](candidate/bed.png) |
| Cottage doorway | [Doorway](../captures/base/door.png) | [Doorway](candidate/door.png) |
| Portrait Flowers | [Flowers](base/build.png) | [Flowers](candidate/build.png) |
| Far silhouette | [Far](../captures/base/far.png) | [Identical PNG](../captures/base/far.png) |

The gust sequence samples rest, rise, peak, release and settle at 0.017, 0.517, 1.017, 1.517 and 2.517 s. Wind inputs are 0, 0.5, 1, 0.5 and 0. [Baseline strip](../captures/base/gust-strip.png) · [Refined rest](candidate/rest.png) · [rise](candidate/rise.png) · [peak](candidate/peak.png) · [release](candidate/release.png) · [settle](candidate/settle.png)

In the matched front frame, the count of green pixels in the head crop was 76 for the baseline, 235 for the rejected candidate and 131 for the refinement. This is a 44% drop from the rejected candidate, with green still visible. The crop uses pixel coordinates `30 <= x < 409` and `180 <= y < 510` and counts RGB pixels meeting `G >= 1.08 R`, `G >= 1.20 B` and `G - R >= 9`. This sample measures visible green under one camera and light. [Rejected candidate front](../captures/candidate/front.png)

## Rechecks

- Node 22 lockfile installs and builds passed for all three revisions. The build emitted its large-chunk advisory. [Build output](reports/builds.txt)
- Global and story plan validation, 17 cost/evidence/selection tests, the sunflower geometry fixture across four seasons and three variants, and the 70-triangle Blender reference study passed. The geometry fixture matched baseline far meshes and stem, leaf and calyx fingerprints. [Focused output](reports/focused.txt)
- Both browser cost comparisons passed for sunflower and Madonna lily, with 10 stable disposal and reload cycles per fixture. Sunflower stayed at 788 near and 89 far triangles per variant, one fixture draw call and eight frame calls per sample. Decoded texture bytes for the three referenced textures totaled 4,260,864 in each sunflower sample. The shared route totaled 604,355 compressed bytes, up 115 from the baseline and four from the rejected candidate. Encoded body size rose 122 and seven bytes respectively. [Baseline cost comparison](reports/cost-vs-baseline.json) · [Rejected candidate cost comparison](reports/cost-vs-prior.json)
- All 10 portrait walk/build assertions passed, including one path stroke, cottage collision, returning to the same spot (0 m displacement), and entering and leaving admire mode. The run used the Playwright iPhone 14 portrait profile at 390 × 664 CSS pixels, device scale 1. [Portrait output](reports/portrait-walk.txt)

## Review status

**The visual gate passed for the four scored image axes.** Both blind reviews preferred the refinement after reveal. Every scored candidate axis was at least 2, none scored below baseline, and both reviews identified specific improvements in ray overlap or grouping and disc appearance.

Scores are in fidelity / silhouette / materials / readability order.

| Review | Reveal | A scores | B scores | Blind preference | Revealed preference |
| --- | --- | --- | --- | --- | --- |
| [1](reports/blind-review-1.json) | A = baseline, B = refined | 2/2/2/3 | 2/2/2/3 | B, medium | Refined |
| [2](reports/blind-review-2.json) | A = refined, B = baseline | 2/3/2/3 | 2/2/2/3 | A, high | Refined |

Review 1 saw a cleaner transition between the rays and disc, a flatter disc, and more cohesive ray grouping in B. Gaps, green slivers, and uneven breaks remain. Both versions showed angular, faceted leaves, rigid stems, saturated greens, and hard crease shadows. Two distinct rows were not fully visible, and complete disc flatness could not be resolved.

Review 2 saw fuller ray overlap, a more cohesive silhouette, and a flatter three-quarter-view disc in A. Narrow gaps and green slivers remain, along with thin tips in side view, somewhat undersized and olive discs, angular and faceted leaves, mechanical stems, saturated greens, and hard shading. The row boundary and small disc-flatness differences were partly obscured.

The JSON reports archive the supplied verdicts from the two blind image reviews. Reviewer model names, served versions, and context identifiers were unavailable. Those two reviews scored the four image axes above. The manifest also requires motion and attachment, and the automated evidence join requires reviewer identities and all required scores. The earlier CLI launches stopped before model invocation. [Launch results](reports/blind-attempts.json)

| Packet | SHA-256 input digest |
| --- | --- |
| [1](reports/packet-1.json) | `d811b32b2aabb4ea7c6107b7796f44e4acca510f9c8055be42ed5cb06e75d912` |
| [2](reports/packet-2.json) | `6fc51d99b9c1c3267570c57545bc302db0ba99c60e5904daf80703347411f072` |

Rechecked at published head `cf2ff91279bab7787ba6c7c22d9071646f032881` with Node 22.24.0. Global and F-sunflower plan validation, `npm run build`, all 17 focused cost/evidence/selection tests, the sunflower geometry fixture, and the Blender 4.3.2 reference study passed. Vite reported its large-chunk advisory. Regenerating the two packets produced byte-identical inventories, including all 33 image hashes per packet. The Focused garden checks workflow passed on that head. [GitHub Actions run 53151706065](https://github.com/anirudh-janga/sunday-garden/actions/runs/53151706065)

## Motion and attachment review

| Review | Presentation order | Base motion / attachment | Refined motion / attachment | Preference | Confidence |
| --- | --- | --- | --- | --- | --- |
| [A](reports/motion-review-a.json) | Base, refined | 1 / 2 | 1 / 2 | Tie | Medium |
| [B](reports/motion-review-b.json) | Refined, base | 2 / 2 | 2 / 2 | Tie | Medium |
| [Targeted crop](reports/motion-review-targeted-crop.json) | Unrecorded | 1 / 2 | 1 / 2 | Tie | Medium |

Review A saw a slight down-right shift and recovery with a visible connection and no gap. Rise, peak and release were nearly indistinguishable, and the head and upper stem moved together without readable lag. Review B saw shift and recovery, a fixed lower stem, and no visible gap or large jump. Rise, peak and release still looked similar, and lag and follow-through were difficult to read.

The targeted crop review resolves the disagreement. Rise, peak and release were barely distinguishable in either sequence, and the head and upper stem moved together with no clear lag or follow-through. Both sequences fail the motion gate at 1, below the required 2. Attachment scored 2 in all three reviews.

**F-sunflower is not merge-ready.** Motion remains a blocker and PR #106 stays draft. The four-axis visual pass and the geometry, cost, build, plan and portrait checks remain valid for the tested refinement. Improving shared stalked movement requires a separately scoped follow-up.

These reviews cover sampled poses. Continuous timing and physical iPhone Safari performance remain unverified. The browser evidence used Chromium with SwiftShader software rendering.

Regenerate the two swapped review packets with `node tools/perf/evidence.mjs prepare docs/evidence/F-sunflower/refinement-manifest.json /tmp/sunflower-blind`. Serve separate built revisions for the paired captures and run the same commands described in the [capture instructions](../README.md#reproduction-and-checks). The cost reports use the original baseline and the starting evidence checkout, which has the rejected implementation's source tree for the built application.
