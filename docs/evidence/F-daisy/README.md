# Common daisy · F-daisy

[Base 3ba52ee](https://github.com/anirudh-janga/sunday-garden/commit/3ba52ee8d42acea3e860169200fac06c63cf1b98) · [Tested 53c8f40](https://github.com/anirudh-janga/sunday-garden/commit/53c8f40412ff520c0abab161bb675fd52a1ee43c) · [Capture commands and temporary runner](https://github.com/anirudh-janga/sunday-garden/blob/53c8f40412ff520c0abab161bb675fd52a1ee43c/.github/workflows/quick.yml) · [Paired run](https://github.com/anirudh-janga/sunday-garden/actions/runs/52914467587)

## Botanical study

[Bellis perennis photograph](../../../references/pictures/daisy.jpg) by Gianni Del Bufalo bygdb, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [original](https://www.inaturalist.org/photos/253681618). The white rays in the original game came to sharp points with gaps between aligned pairs. Long green sepals extended through the gaps. The reference has broader, overlapping tips and a tightly packed centre. Rear depth and the green cup are modelling estimates from the oblique view. No independent side photograph was available in the study.

Two Blender 4.3.2 runs following the [generator instructions](../../../tools/blender/README.md) matched byte for byte. The near model uses sections 0, 4, 6, 7 and 8 of the [74 mm trace](../blender/ray.json), normalized by length, widened and bent with seeded variation. Both rows keep their original photo strips and the yellow disc. A six-section trial lowered the automatic detail setting and made the basal leaves angular. Removing one section restored the leaves. All attributes of the last 120 near triangles match the old leaf geometry across all three variants.

## Views and motion

Studio, side, underside, backlight, bud and half-open views at 420 × 760 use seed 17. The distant view and mixed bed with pansies at 390 × 844 use seed 41. Each side has the camera and light in frames.json. Camera transforms matched across each pair. The far PNG was identical. The doorway and flower tool images show a synthetic bed at the starting position, with the camera angled down. These 390 × 844 worker views provide play context only. Ambient animation there is live. Use the matched studio strips for motion.

[Base gust](base/gust.png) · [Revised gust](candidate/gust.png) · [Sample positions](candidate/gust.json)

No licensed footage accompanied the reference. The movement.json stem-rule estimate is 3.2 Hz at 0.34 m, displayed at 1.0 Hz. The taller Shasta daisy uses the same bending rule at 1.8 Hz estimated and 0.8 Hz displayed. The synthetic gust measures response, not frequency. Planted stem span was 375 mm at rest. In both versions the head moved 10.36 mm at peak (2.76% of span) and 0.19 mm remained 1.5 seconds later. Root drift stayed under 0.001 mm. The maximum stem-to-calyx landmark distance increased from 3.58 to 6.15 mm, below the 8 mm limit. The new cup surrounds the join.

## Cost and review

[Cost comparison](comparison.json) covers all three variants, both distances and ten reloads per flower. Near triangles rose from 594 to 758 and far stayed at 79. Shasta stayed at 812 and 156. Each uses one fixture call. Decoded texture bytes stayed at 4,260,864 before mipmaps. Cold compressed bytes rose from 602,840 to 603,067 and encoded bytes from 604,050 to 604,272. SwiftShader measurements do not establish phone speed or thermal behavior.

The manifest uses repository-relative paths. Replay from the repository root with Node 22. Packet generation needs a new output directory. Fresh reviews must use separate contexts and opposite orders.

```sh
d=docs/evidence/F-daisy
tmp=$(mktemp -d)
cp "$d/manifest.json" "$tmp/manifest.json"
m=$(mktemp ./daisy.XXXXXX)
cp "$tmp/manifest.json" "$m"
node tools/perf/evidence.mjs prepare "$m" "$tmp/packets"
node tools/perf/evidence.mjs join "$m" "$d/verdict1.json" "$d/verdict2.json" "$tmp/results.json"
cmp "$d/results.json" "$tmp/results.json"
rm "$m"
```
