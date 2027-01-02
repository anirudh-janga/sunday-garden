#!/usr/bin/env bash
# Run with the candidate as cwd and an isolated baseline worktree supplied by the caller.
set -euo pipefail
baseline=$(realpath "${1:?pass a disposable baseline checkout}")
output=$(realpath -m "${2:?pass an evidence output directory}")
shared_motion=${SUNFLOWER_SHARED_MOTION:-0}
mkdir -p "$output"

node tools/check-plan.mjs sunflower-motion > "$output/plan.json"
node_modules/.bin/esbuild tools/perf/sunflower-motion.test.ts --bundle --platform=node --outfile="$output/motion-tests.cjs"
node --test "$output/motion-tests.cjs" | tee "$output/motion-tests.txt"
rm "$output/motion-tests.cjs"

bundle_shapes() {
  node_modules/.bin/esbuild tools/perf/shapebudget.ts --bundle --platform=node --outfile="$1"
}
(cd "$baseline" && bundle_shapes "$output/base-shapes.cjs")
bundle_shapes "$output/head-shapes.cjs"
IDS=sunflower,daisy JSON="$output/base-shapes.json" node "$output/base-shapes.cjs"
IDS=sunflower,daisy BEFORE="$output/base-shapes.json" JSON="$output/head-shapes.json" node "$output/head-shapes.cjs"
rm "$output/"{base,head}-shapes.cjs

node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4183 --strictPort > "$output/head-preview.log" 2>&1 &
head_pid=$!
(cd "$baseline" && exec node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4184 --strictPort) > "$output/base-preview.log" 2>&1 &
base_pid=$!
trap 'kill "$head_pid" "$base_pid" 2>/dev/null || true' EXIT
for port in 4183 4184; do
  for attempt in {1..30}; do
    if curl --fail --silent --max-time 2 --output /dev/null "http://127.0.0.1:$port/catalogue.html"; then break; fi
    sleep 1
  done
  curl --fail --silent --max-time 2 --output /dev/null "http://127.0.0.1:$port/catalogue.html"
done

# Measure both production revisions before adding the identical capture probe to the base.
for side in base head; do
  port=4183
  if [[ "$side" == base ]]; then port=4184; fi
  IDS=sunflower,daisy PORT=$port JSON="$output/$side-browser.json" node tools/perf/cost.cjs
done
node tools/perf/cost-compare.cjs "$output/base-shapes.json" "$output/head-shapes.json" \
  "$output/base-browser.json" "$output/head-browser.json" "$output/cost.json"

if [[ "$shared_motion" != 1 ]]; then
  cp src/catalogue/{gust,page}.ts "$baseline/src/catalogue/"
  npm --prefix "$baseline" run build > "$output/base-probe-build.log" 2>&1
fi
for side in base head; do
  port=4183
  comparison=0
  if [[ "$side" == base ]]; then port=4184; comparison=$((1 - shared_motion)); fi
  for far in 0 1; do
    zoom=1
    if [[ "$far" == 1 ]]; then zoom=1.6; fi
    ID=sunflower FAR=$far ZOOM=$zoom TURN=45 PORT=$port GUST_BASELINE=$comparison \
      SHOTS="$output/$side-sunflower-$far" node tools/perf/gust.cjs > "$output/$side-sunflower-$far.log"
  done
  PORT=$port SHOTS="$output/$side-daisy" node tools/perf/gust.cjs > "$output/$side-daisy.log"
done
for pose in rest rise peak release settle; do
  cmp "$output/base-daisy/daisy-$pose-1.png" "$output/head-daisy/daisy-$pose-1.png"
done
node --input-type=commonjs - "$output" "$shared_motion" <<'JS'
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const root = process.argv[2];
const sharedMotion = process.argv[3] === '1';
const phases = path => JSON.parse(readFileSync(`${root}/${path}/settings.json`, 'utf8')).samples[0];
assert.deepEqual(phases('head-daisy'), phases('base-daisy'), 'Daisy landmarks changed');
const summary = ({ phase, seconds, wind, delayedEnvelope, rootDrift, attachmentGap, displacement, neckTravel }) =>
  ({ phase, seconds, wind, delayedEnvelope, rootDrift, attachmentGap, displacement, neckTravel });
for (const far of [0, 1]) {
  const base = phases(`base-sunflower-${far}`);
  const head = phases(`head-sunflower-${far}`);
  const upperDrift = Math.max(...head.map((pose, i) => Math.hypot(
    ...pose.upperStem.map((value, axis) => value - base[i].upperStem[axis]))));
  assert(upperDrift < 1e-6, 'Upper stem motion changed');
  console.log(JSON.stringify({ far, upperDrift, base: base.map(summary), head: head.map(summary) }));
  if (sharedMotion) {
    const sharedTrace = ({ delayedEnvelope, rootDrift, neckTravel }) => ({ delayedEnvelope, rootDrift, neckTravel });
    assert.deepEqual(head.map(sharedTrace), base.map(sharedTrace), 'Shared sunflower motion changed');
  } else {
    assert(head[3].neckTravel > base[3].neckTravel + 0.008, 'Delayed response adds no follow-through');
  }
}
console.log(sharedMotion
  ? 'Unchanged daisy pixels and landmarks. Shared sunflower motion matches at near and far distances.'
  : 'Unchanged daisy pixels and landmarks. Sunflower upper stem unchanged, with added neck follow-through.');
JS

if [[ "$shared_motion" == 1 ]]; then
  for side in base head; do
    port=4183
    if [[ "$side" == base ]]; then port=4184; fi
    PORT=$port node tools/perf/walktest.cjs | tee "$output/$side-portrait-walk.txt"
  done
fi
