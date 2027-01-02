# Sunflower gust evidence

[Focused garden checks run 53179849356](https://github.com/anirudh-janga/sunday-garden/actions/runs/53179849356) · [Original workflow archive](https://github.com/anirudh-janga/sunday-garden/actions/runs/53179849356/artifacts/18418495825)

The base was `d854e81c7c941bfa2409d1fe6b850b456de61092`. The candidate branch was `8e0892022ce26508053566e7266b8900f86eb2a3`; the run rendered the PR merge checkout `bac0bff3b3b5a9f8c5afb04c78622126c72fa1c0`. The downloaded ZIP matched the published SHA-256 digest `4ec40ebe5d0666833417b2244116ba8ebadab3777523afd106fd438089850c6e`. The workflow retains the ZIP for 14 days. The strips and verdicts below are checked in with this report.

## Captures

Playwright 1.62.1, Chromium 151.0.7922.34, and ANGLE Vulkan SwiftShader. Both revisions used seed 17, summer, studio light, 420 × 760 at scale factor 1, a fully open flower of variant 0, and a fixed 1/60 s simulation step. Sunflower yaw was 45° with zoom 1 near and 1.6 far. Both sides had the same capture probe. Cost measurements were taken on both production builds before applying that probe to the baseline.

| View | Before | After | What to look for |
| --- | --- | --- | --- |
| Sunflower, near | [Five gust poses](before-near.png) | [Five gust poses](after-near.png) | Compare the disk and neck at Peak and Release. Follow the stem to its planted tip across all five panels. |
| Sunflower, far | [Five gust poses](before-far.png) | [Five gust poses](after-far.png) | Compare the crown offsets at Peak and Release and the return near Rest at Settle. |
| Daisy, near | [Five gust poses](daisy-control.png) | [Same poses](daisy-control.png) | All five corresponding frame files matched byte for byte. The captured position samples matched as well. |

## Movement measurements

Values below come from the artifact’s `sunflower-motion/{base,head}-sunflower-{0,1}/settings.json` files. Distances are converted from world meters to millimeters. Neck travel measures the change in the end-of-stem offset relative to the upper stem. At the shown precision, near and far returned the same distances. The upper-stem position had zero base-to-candidate difference at all five samples.

| Pose | Time (s) | Wind input | Candidate delayed response | Neck travel, before → after (mm) | Head travel from rest, before → after (mm) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Rest | 0.017 | 0 | 0 | 0 → 0 | 0 → 0 |
| Rise | 0.517 | 0.5 | 0.228 | 0 → 0.394 | 19.522 → 19.916 |
| Peak | 1.017 | 1 | 0.655 | 0 → 27.949 | 26.333 → 54.282 |
| Release | 1.867 | 0 | 0.354 | 0 → 27.534 | 0.955 → 28.489 |
| Settle | 3.517 | 0 | 0.0046 | 0 → 0.235 | 0.351 → 0.127 |

The candidate root stayed fixed at all samples, and baseline root drift was below 0.00002 mm. The distance between the sampled terminal stem ring and the base of the flower head was 23.602 mm at all samples to the precision shown, consistent with the resting offset between those landmarks. The runner checked repeated captures, scene visibility, root drift, attachment and recovery, daisy frame and position equality, and at least 8 mm of added neck travel at Release. The two focused motion tests passed. The standard catalogue comparison captured seven fixtures in 18.03 s, recorded in `run.json`.

## Relative renderer costs

The artifact’s `sunflower-motion/cost.json` reports unchanged values for all three variants at both detail levels unless a delta is shown.

| Measurement | Before | After |
| --- | ---: | ---: |
| Sunflower triangles per instance, near / far | 788 / 89 | 788 / 89 |
| Daisy triangles per instance, near / far | 758 / 79 | 758 / 79 |
| Draw calls per fixture / total calls per frame, both species and details | 1 / 8 | 1 / 8 |
| Sunflower total frame triangles, near / far | 864 / 165 | 864 / 165 |
| Daisy total frame triangles, near / far | 834 / 155 | 834 / 155 |
| Decoded bytes for the three sampled textures, before mipmaps | 4,260,864 | 4,260,864 |
| Compressed route bytes, both species | 605,001 | 605,691 (+690, +0.114%) |
| Loaded geometry / texture / program counts | 3 / 10 / 6 | 3 / 10 / 6 |
| Cleared geometry / texture / program counts over 10 reloads | 2 / 10 / 6 | 2 / 10 / 6 |
| Renderer errors reported by the cost probe | 0 | 0 |

The shared petal atlas (4,194,304 bytes), wind texture (65,536 bytes), and lighting lookup texture (1,024 bytes) had the same dimensions and decoded sizes.

## Independent image reviews

[Reviewer 1 verdict](review-1.json) · [Reviewer 2 verdict](review-2.json)

Two separate Codex GPT-6 sessions inspected the original artifact PNGs in fresh contexts. The exact serving revision was unavailable. Each session received the same prompt and five images. The near and far strips were labeled A and B, with order reversed for the second session. Both received the same daisy control. The reviewers had no branch or implementation context and returned their verdicts before the mapping was revealed.

| Review | A | B | Preferred | Confidence |
| --- | --- | --- | --- | --- |
| 1 | Before | After | B (after) | Moderate |
| 2 | After | Before | A (after) | Medium |

Both scored the candidate 3 for visible motion and attachment and 2 for silhouette and scale, materials and soft light, and readability at the supplied play distance. Both called out more visible motion at Peak and a head offset still evident at Release, followed by return toward the Rest position at Settle. Both saw angular leaves and a coarser far crown in both versions. Neither identified a critical defect or a candidate regression. The ordered stills support the relative pose comparison. Absolute botanical fidelity, motion between sampled frames, and readability in a populated garden remain unverified.

The response is a drawn-motion estimate. Physical iPhone Safari frame timing, heat, and memory are pending.
