# Salvia · F-salvia

[Denis Ibaev’s photograph](https://www.inaturalist.org/photos/697722756) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) shows short hooked hoods over broader lips with small wine-colored bracts. In the old flower, the two diamond-shaped lips began 6–9.52 mm ahead of the bract base and the bracts blended into the violet petals. Both lips now pivot at the bract. The upper tip turns down and the lower lip extends past it. The initial magenta accents drew attention away from the flowers, so the final study uses muted wine tones.

[The Blender study](../../../tools/blender/salvia.py) simplifies the upper-left spike in the [source photograph](../../../references/pictures/salvia.jpg) to a folded hood 27 mm long. Scale, hidden throat and depth are estimates from a single photograph. The existing mesh still uses two triangles per lip. The attachment fixture checks the two triangle bases and six pivot attributes per petal across three variants.

No licensed footage accompanied the reference. The 0.52 m stem rule estimates 2.1 Hz, displayed at 0.9 Hz. Lavender at 0.55 m uses 2.0 Hz estimated and 0.9 Hz displayed. The forced gust measures response at five points in time. It cannot establish natural frequency. The probe’s calyxBase and head fields follow the terminal bract base and bud tip.

## Matched views and measurements

[Base d3c6b00](https://github.com/anirudh-janga/sunday-garden/commit/d3c6b00d596bd94e0218324a59674f6c5178de7f) · [Candidate 7a20ecd](https://github.com/anirudh-janga/sunday-garden/commit/7a20ecdb95694db5f3a309a7de2af90657f28e8c) · [Paired run](https://github.com/anirudh-janga/sunday-garden/actions/runs/52995318690) · [Capture runner](https://github.com/anirudh-janga/sunday-garden/blob/7a20ecdb95694db5f3a309a7de2af90657f28e8c/.github/workflows/quick.yml)

The eight catalogue pairs share camera, light, season and time. See [base settings](base/frames.json) and [candidate settings](candidate/frames.json). Studio, side, underside, backlit, bud and half-open views use 420 × 760 and seed 17. Distance and mixed beds use 390 × 844 and seed 41. All are summer at 0.8 seconds. The 390 × 844 doorway and planting views use a synthetic garden and live animation for scale only.

[Original gust](base/gust.png) · [After](candidate/gust.png) · [Base landmarks](base/gust.json) · [Revised landmarks](candidate/gust.json) · [Full cost comparison](comparison.json)

At 60 simulation steps per second, the five samples span rest, rise, peak, release and settling. The peak occurs at step 61. The final sample is 1.5 seconds later. Distances in millimetres use the terminal bud tip relative to rest. Percentages use the measured root-to-stem-tip span. The gap measures the largest separation from the stem tip to the terminal bract.

| Version | Span | Peak | Peak / span | Residual | Gap | Near triangles | Far triangles | Compressed bytes | Encoded bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| base | 529.920 | 18.574 | 3.51% | 0.557 | 0.758 | 820 | 198 | 603067 | 604272 |
| candidate | 529.920 | 18.670 | 3.52% | 0.559 | 0.758 | 820 | 198 | 603130 | 604332 |

Each variant uses one draw call for the flower. Decoded texture data totals 4,260,864 bytes before mipmaps. Ten reloads per flower passed the disposal checks. The three distant variants and lavender matched the baseline byte for byte. SwiftShader measures relative cost and appearance. Physical iPhone frame pacing, heat and memory remain unmeasured.

## Independent review

Both independent GPT-6.3-astra reviewers preferred the revised salvia with medium confidence in opposite A/B orders. The burgundy buds and bracts matched the photograph more closely. Both saw continuous attachment through all five sampled poses. Angular close-up petals remain visible.

[First verdict](verdict1.json) · [Second verdict](verdict2.json) · [Order and results](results.json)

To reconstruct the blinded packets from the repository root, run these commands with Node 22. Each packet includes its copy of the credited reference, hashes and one of the two orders.

```sh
d=docs/evidence/F-salvia
m=$(mktemp ./manifest.XXXXXX)
tmp=$(mktemp -d)
cp "$d/manifest.json" "$m"
node tools/perf/evidence.mjs prepare "$m" "$tmp/packets"
node tools/perf/evidence.mjs join "$m" "$d/verdict1.json" "$d/verdict2.json" "$tmp/results.json"
cmp "$d/results.json" "$tmp/results.json"
rm "$m"
```
