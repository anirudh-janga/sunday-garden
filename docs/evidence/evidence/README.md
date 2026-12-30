# Regression calibration for the evidence runner

The expected result is **blocked**. Both inputs come from the same commit. The [normal gust](../gust/clear/contact-sheet.png) is the baseline. The [detached test](../gust/negative/contact-sheet.png) deliberately moves the flower head away from its stalk. The [negative measurements](../gust/negative/settings.json) show a 92.6 mm gap at rest against an 8 mm limit. The numeric check fails even if a reviewer misses the break. The functional check covers generation and comparison of the two test sequences.

Both strips use the studio camera, a 420 × 760 viewport, seed 17, summer and the same five wind samples. See [control settings](../gust/clear/settings.json). The [reference photograph](../../../references/pictures/daisy.jpg) is by Gianni Del Bufalo bygdb, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [original](https://www.inaturalist.org/photos/253681618). These isolated catalogue strips cannot evaluate readability at play distance. No garden view, gameplay change or real-device measurement is being approved here.

Two fresh GPT-6.2-sol contexts independently inspected the reference and both ordered strips, one packet per context. Each was asked to score the applicable axes, locate visible differences, flag critical defects and avoid inferring motion between frames. They preferred B then A. Both identified the gap at every sampled pose. The [report](results.json) preserves packet hashes, original scores, observations, role mappings and rejection reasons.

## Reproduce from the repository root with Node 22

The manifest uses repository-relative filenames. For the replay, stage it at the root in a temporary file. The verdicts are the archived responses for these exact images. Changes to the packets require fresh reviews.

```sh
d=docs/evidence/evidence
manifest=$(mktemp ./calibration.XXXXXX)
out=$(mktemp -d)
cp "$d/calibration.json" "$manifest"
node tools/perf/evidence.mjs prepare "$manifest" "$out/packets"
node tools/perf/evidence.mjs join "$manifest" "$d/verdict2.json" "$d/verdict1.json" "$out/result.json" || test "$?" -eq 1
cmp "$d/results.json" "$out/result.json"
rm "$manifest"
```

Reversing the verdict arguments must reproduce the same report byte for byte. The separate synthetic tests in [evidence.test.mjs](../../../tools/perf/evidence.test.mjs) exercise decision logic only.
