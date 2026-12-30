# Catalogue cost comparison

Use Node 22 and the lockfile in each source checkout. Copy the candidate's
`tools/perf/shapebudget.ts` to the same relative path in the baseline checkout
before bundling, so the measurement code runs against each revision's own shapes.
Build and serve both revisions on different ports. Record the two commit SHAs
and the commands used with the output. Keep the same IDs, viewport, and seed.

```sh
# In the baseline source checkout
npx --no-install esbuild tools/perf/shapebudget.ts --bundle --platform=node --outfile=/tmp/sg-before.cjs
ALL=1 JSON=/tmp/before-shapes.json node /tmp/sg-before.cjs

# In the candidate source checkout
npx --no-install esbuild tools/perf/shapebudget.ts --bundle --platform=node --outfile=/tmp/sg-after.cjs
ALL=1 BEFORE=/tmp/before-shapes.json JSON=/tmp/after-shapes.json node /tmp/sg-after.cjs
IDS=daisy,california-poppy PORT=4173 JSON=/tmp/before-browser.json node tools/perf/cost.cjs
IDS=daisy,california-poppy PORT=4174 JSON=/tmp/after-browser.json node tools/perf/cost.cjs
node tools/perf/cost-compare.cjs /tmp/before-shapes.json /tmp/after-shapes.json /tmp/before-browser.json /tmp/after-browser.json /tmp/cost.json
node --test tools/perf/cost.test.cjs
```

Choose the affected IDs and an unchanged sibling. For cumulative comparisons
reuse the same fixture scope and the wave's original baseline reports.

The shape checker builds all three variants independently and checks indexed
or non-indexed triangle counts and positional validity. Flowers have near/far
caps of 900/250 and bushes have 2,000/400. With a baseline, a legacy variant
already over budget can keep its previous count. Once it falls toward or under
the cap, compare against that improved revision for the next change.

Each browser ID has a cold page and its own network ledger. `encodedBodySize`
and `transferSize` come from Resource Timing. `compressedBytes` sums gzip-9
sizes for text bodies and the resource bytes for binary bodies. It gives a
consistent compressed-route comparison even when the preview server sends
text uncompressed. Common chunks and shared atlases appear in each fixture's
ledger. Compare fixture totals individually.

The browser uses a still catalogue, look 0, fully open blooms, summer, studio
light, SwiftShader, and a 420 × 760 viewport with seed 17 by default. It records
the Chromium and Playwright versions with the fixture settings. The render
counters cover the full postprocessed frame. Fixture calls are the visible frame
calls minus the same frame with the entire fixture hidden. The texture list
describes deduplicated texture objects referenced by the fixture's rendered
materials, with decoded base-level byte counts where typed image data is
available. `renderer.info` separately counts all live renderer resources.

The harness warms the fixture, then performs ten scene disposal and reload
cycles across its measured variants using one renderer and one WebGL context.
It compares loaded and cleared geometry, texture, and program counts with
the warmed counts. The comparison exits nonzero for failures and keeps its
before/after JSON. The deliberate overrun test checks the failing exit status.
These are software-rendered relative costs. Real-device timing remains pending.
