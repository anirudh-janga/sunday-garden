---
name: sunday-garden-pr
description: Write or review every Sunday Garden GitHub pull request description, including visual comparisons, reproducible checks, and honest limits for a first-time reader.
---

# Write for someone opening this game for the first time

Read AGENTS.md, the story and its shared recipe in plan.json, the base-to-head diff, and the actual test outputs. Verify that links open at the tested revision. Never infer success from a script existing. Discuss one observable improvement per PR.

Use a title like "[F-daisy] Keep daisy petals attached when the wind changes". Explain any technical word on first use. Describe the experience before naming files. For internal work say who benefits and show a concrete failure or task made easier. Replace all bracketed text below. Delete irrelevant rows. Write “not run” with the reason and remaining risk when evidence is missing.

## What someone will notice

[One sentence introducing Sunday Garden as a browser game where you grow a garden. Give the starting view, the exact gesture or action and the visible outcome. State explicitly if players see no change.]

## Why this matters

[What happened before, how to reproduce it, why it mattered, and why this fix helps. Link the story and reference. Identify assumptions.]

## What changed

[Two to four plain-language bullets. Explain each changed part, its purpose, what stays the same and any tradeoff. Include migration and compatibility when relevant.]

## Proof

[Link to durable, accessible evidence on GitHub for the tested commit. No local paths or temporary session URLs. Give both commit IDs, device or software renderer, viewport, seed, light and time. For visual work use the table. Describe what to look at in captions and alt text. Use a link to licensed source material when redistribution is restricted.]

| View or gesture | Before | After | What to look for |
| --- | --- | --- | --- |
| [same camera] | [image] | [image] | [specific area and difference] |

[For movement, link the time-ordered sheet. Record the image review model, independent verdicts, disputed observations, corrections and remaining uncertainty. For invisible changes show actual input and expected versus observed output instead. Include costs before and after in the same units. Separate simulated results from device results.]

## Checks anyone can repeat

1. [Open this link or run these commands from the repo root, with prerequisites.]
2. [Do this exact action.]
3. [Expect this outcome. Include one case that should be unaffected.]

| Check and exact command | Expected | Observed | Result and evidence |
| --- | --- | --- | --- |
| [test] | [specific] | [actual] | [pass, fail or not run and link] |

## Remaining risks and recovery

[Name untested conditions and any follow-up story. Explain how to undo just this change and verify recovery without losing gardens.]

Before publishing, read the first two sections as a newcomer. Remove unexplained abbreviations, unsupported claims and placeholders. Recheck the latest head and refresh proof after fixes. Exclude credentials, personal saves and private screenshots. Missing required proof keeps the PR open.
