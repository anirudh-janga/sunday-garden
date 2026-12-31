# Pansy · F-pansy

[Peter de Lange’s CC0 photograph](https://www.inaturalist.org/photos/570369523) shows two upper petals rising behind the cheeks and a solid yellow eye. The old flower repeated the cheek outline across the upper pair and left the eye to the texture. The first revision looked pinched. The revised pair uses a wider, uneven curve and the violet ends of the existing wing tile. The rear pair alone uses 0.29 brightness. See the [original crop](base/detail.png) and [revised crop](candidate/detail.png), 180 × 205 at (87, 289) from each front view. A small gold support reaches the stem when the lip folds away.

[The Blender study](../../../tools/blender/pansy.py) traces the exposed crown from the [original image](../../../references/pictures/pansy.jpg) at a nominal 55 mm. The hidden throat, rear depth and scaling are estimates from that single view. The eight sections reproduce the contour before the width and curvature adjustments. The contact test covers all twelve open heads in three variants. The earlier unsupported version failed that test.

No licensed footage accompanied the reference. The 0.24 m stem rule estimates 4.6 Hz, displayed at 1.1 Hz. Sweet violet uses the same rule at 0.10 m, with 11 Hz estimated and 1.4 Hz displayed. The strip samples a forced gust, so it cannot measure a natural frequency. The probe’s calyxBase and head fields follow the two upper petal hinges. The wingTip field tracks the first upper tip.

An earlier angle change caused a petal to disappear because the shader hashes the hinge and axis for variation. The new angles preserve all 60 original seed inputs. The test for the 45 seeds shared with distant heads failed before the correction and passes now. A local summer comparison hashed every geometry attribute and index for 230 species, three variants and both distances. Only the three near pansy meshes changed.

## Matched views and measurements

[Base 2e83701](https://github.com/anirudh-janga/sunday-garden/commit/2e8370141785c740f02eee5032e731e492dc43c0) · [Candidate e40454b](https://github.com/anirudh-janga/sunday-garden/commit/e40454b9746323e424e4606a8fe170b0d864676d) · [Paired run](https://github.com/anirudh-janga/sunday-garden/actions/runs/52999843965) · [Capture runner](https://github.com/anirudh-janga/sunday-garden/blob/e40454b9746323e424e4606a8fe170b0d864676d/.github/workflows/quick.yml)

The eight catalogue pairs share camera, light, season and time. See [base settings](base/frames.json) and [candidate settings](candidate/frames.json). Studio, side, underside, backlit, bud and half-open views use 420 × 760 and seed 17. Distance and mixed beds use 390 × 844 and seed 41. All are summer at 0.8 seconds. The 390 × 844 doorway and planting views use a synthetic garden and live animation for scale only.

[Original gust](base/gust.png) · [After](candidate/gust.png) · [Base landmarks](base/gust.json) · [Revised landmarks](candidate/gust.json) · [Full cost comparison](comparison.json)

At 60 simulation steps per second, the five samples span rest, rise, peak, release and settling. The peak occurs at step 61. The final sample is 1.5 seconds later. Distances in millimetres use the upper petal tip relative to rest. Percentages use the measured root-to-stem-tip span. The gap measures the largest separation from the stem tip to the upper hinge.

| Version | Span | Peak | Peak / span | Residual | Gap | Near triangles | Far triangles | Compressed bytes | Encoded bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| base | 233.178 | 4.974 | 2.13% | 0.119 | 1.775 | 798 | 101 | 603130 | 604332 |
| candidate | 233.178 | 5.057 | 2.17% | 0.121 | 1.775 | 826 | 101 | 603405 | 604649 |

Each variant uses one draw call for the flower. Decoded texture data totals 4,260,864 bytes before mipmaps. Ten reloads per flower passed the disposal checks. The three distant variants and sweet violet matched the baseline byte for byte. SwiftShader measures relative cost and appearance. Physical iPhone frame pacing, heat and memory remain unmeasured.

## Independent review

Two fresh blind GPT-6.3-astra reviewers inspected the reference and 24 panels in opposite orders. Both preferred the new dark violet upper petals against the lighter cheeks. The new crown still comes to a sharper point than the reference. Both noted gaps in the unchanged distant flower. The measured peak-to-rest motion was 5.057 mm with 0.121 mm residual. The largest hinge gap was 1.775 mm in both versions.

[First verdict](verdict1.json) · [Second verdict](verdict2.json) · [Order and results](results.json)

To reconstruct the blinded packets from the repository root, run these commands with Node 22. Each packet includes its copy of the credited reference, hashes and one of the two orders.

```sh
d=docs/evidence/F-pansy
m=$(mktemp ./manifest.XXXXXX)
tmp=$(mktemp -d)
cp "$d/manifest.json" "$m"
node tools/perf/evidence.mjs prepare "$m" "$tmp/packets"
node tools/perf/evidence.mjs join "$m" "$d/verdict1.json" "$d/verdict2.json" "$tmp/results.json"
cmp "$d/results.json" "$tmp/results.json"
rm "$m"
```
