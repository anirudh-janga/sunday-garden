# Sunflower motion checks

Base source for the measured shapes matches master at `d854e81c7c941bfa2409d1fe6b850b456de61092` for the wind and flower implementation. Checks ran with Node 24.24.0 against the warm lockfile installation. The browser evidence runner in the pull request uses Node 22 and installs from the lockfile.

| Command | Observed |
| --- | --- |
| `node tools/check-plan.mjs sunflower-motion` | Exited 0 and printed the exact pilot story. |
| `npm run build` | TypeScript and Vite completed. Vite reported its existing chunk size warning. |
| `node --test tools/perf/quick-plan.test.mjs tools/perf/cost.test.cjs tools/perf/evidence.test.mjs` | 17 passed. |
| `node_modules/.bin/esbuild tools/perf/sunflower-motion.test.ts --bundle --platform=node --outfile=/tmp/sg-motion-tests.cjs && node --test /tmp/sg-motion-tests.cjs` | 2 passed. The delayed input persisted after release and recovered. The sunflower root and the terminal ring and bloom had the expected tags across near and far details for three variants. Daisy carried no sunflower tags. |
| Bundle `tools/perf/shapebudget.ts` with esbuild and run `IDS=sunflower,daisy ALL=1 JSON=... node ...` on base and head | Identical reports. Sunflower variants each used 788 near and 89 far triangles. Daisy variants each used 758 near and 79 far. |

The local Playwright browser install returned HTTP 403 for Chrome for Testing 151.0.7922.34. The installed Chromium launcher has no executable at `/usr/lib/chromium/chromium`. The pinned Chromium workflow later completed those checks. See the [browser measurements and independent image reviews](browser-checks.md). Physical iPhone Safari measurements are pending. The lag and recovery settings are a drawn-motion estimate.
