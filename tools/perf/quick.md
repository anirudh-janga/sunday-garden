# Focused pull request checks

The [workflow](../../.github/workflows/quick.yml) compares the pull request's test merge with its target branch base. It checks the plan and the local files required by the capture, cost, gust and evidence stories before installing dependencies. Each revision uses Node 22 and `npm ci` with an npm download cache keyed to the two lockfiles. Each pull request has at most one running job. Capture uses one Chromium browser and one page at a time.

The selector maps changed paths to exact asset IDs in [plan.json](../../plan.json). An exact `[F-…]` or `[A-…]` title puts that asset first when the PR touches a module shared by several assets. An isolated change adds a neighboring catalogue entry outside the affected set. A shared source change includes representative flower, cottage and bird fixtures, with a maximum of six affected or smoke entries plus a sibling. The selection records shared paths, exact mapped IDs and any mapped IDs omitted by the cap. Full shared-rendering checks remain part of the plan's wave and release reviews.

Each fixture gets a base and head PNG and adjacent `settings.json`. The recipe uses one seed and a 420 × 760 CSS pixel viewport. The cottage uses soft overcast light and a closer view. The settings record the camera, scene time, renderer, visibility and checked revision. The run also saves the selection, build timings and preview logs. An absent catalogue entry, browser error, blank frame, wrong renderer or missing lab dependency fails the job. Model review, save and interaction testing, and hardware timing use their own checks.

## Local reproduction

Build each revision from its own lockfile and run the previews in separate terminals. Use port 4173 for the head and 4174 for the base.

```sh
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

From the head checkout, with `BASE_REF` set to the base revision, run:

```sh
npx --no-install playwright install chromium
node tools/check-plan.mjs
node --test tools/perf/quick-plan.test.mjs tools/perf/cost.test.cjs tools/perf/evidence.test.mjs
node tools/perf/quick-plan.mjs --base "$BASE_REF" --head HEAD > /tmp/quick-selection.json
node tools/perf/quick-capture.cjs /tmp/quick-selection.json /tmp/quick-evidence
```

To reproduce the isolated selection on one checkout, use `--path src/world/flag.ts` in place of the Git refs and run capture with `QUICK_BASE_PORT=4173`. This exercises the `flag` and `birdhouse` pair against the same build and leaves the two revision fields empty. Use `--path src/render/wind.ts` to exercise shared expansion. To time a second run, keep the previews and npm and browser caches available and run capture into a fresh output directory. `run.json` reports elapsed capture time including browser launch and shutdown.
