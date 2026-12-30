# Blind image evidence

Use Node 22 and two independent, image-capable model reviews in fresh contexts. Follow the capture and vision rules in [plan.json](../../plan.json). Keep camera, scale, seed, light, season, resolution and time fixed within each A/B pair. Use ordered, timed strips for motion and gesture sequences for touch when relevant. Keep an unchanged neighbour in the frame. Archive the original images, capture settings and licensed reference credits with the tested commits. Use public-safe captures.

## Prepare

Create a manifest alongside the capture files. The example uses placeholders for full tested commits. Use an image on each side for every panel ID. Comparison panels are PNG and must match dimensions by ID. Reference panels accept PNG or JPEG.

```json
{
  "id": "F-daisy",
  "subject": "Daisy in the garden",
  "base": {
    "sha": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "panels": {"front": "before/front.png", "strip": "before/strip.png"}
  },
  "candidate": {
    "sha": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "panels": {"front": "after/front.png", "strip": "after/strip.png"}
  },
  "reference": {"front": "reference/daisy.jpg"},
  "axes": {
    "fidelity": "required",
    "silhouetteScale": "required",
    "materialsLight": "required",
    "motionAttachment": "required",
    "playReadability": "required"
  },
  "checks": {"numeric": "pending", "functional": "pending"},
  "savings": []
}
```

For a UI fixture, set `"fixture": "ui"` and replace the `fidelity` axis with `gestureClarity` and `touchVisibility`. Use `inapplicable` only when the trait genuinely does not apply to the scoped fixture, and record why in the companion evidence. If a required trait is unobservable, the reviewer uses `unknown` and the visual gate remains blocked. A still cannot establish motion continuity.

```sh
node tools/perf/evidence.mjs prepare path/to/manifest.json path/to/new-packets
```

Give each reviewer only their numbered packet, including the images and neutral capture context. Use the same reference and reference credits for both reviewers. Keep the manifest, input filenames, commit roles, check outcomes, the other packet and the other verdict private until both verdicts are captured. Use panel IDs and image metadata that do not identify either version. Packet numbers are stable for the same manifest and image bytes. The second packet swaps A/B while preserving panel IDs and reference hashes.

## Review and join

Use the vision prompt in the plan with the axes from the packet. Ask the reviewer to identify visible features by panel and by location. Each axis in `scoresA` and `scoresB` takes an integer from 0 to 3, `unknown`, or the manifest's `inapplicable` value. A score of 0 means broken, 1 means a major issue, 2 means acceptable and 3 means convincing. Preserve the blind response and attach its actual model/version, unique review and context IDs, and exact packet digest. Record image-read success only when every supplied image was available to the model. Use `kind: "mock"` for test data. Distinct IDs record independent contexts. They cannot authenticate a review, so keep the original inputs and returned verdicts.

Each review has this shape. Populate scores, observations and defects from the real blind response.

```text
reviewId, contextId, model, version: nonempty strings
kind: "vision" | "mock"
inputDigest: packet.json inputDigest
imagesReadable: boolean
scoresA, scoresB: maps with one score per configured axis
observations: [{side: "A" | "B", panel, location, detail}]
defects: [{side: "A" | "B", critical: boolean, detail}]
preferred: "A" | "B" | "tie"
confidence: "high" | "medium" | "low"
uncertain: boolean
improvement (when preferring one side): {axis, panel, location, detail}
```

Run the numeric and functional checks for the tested commits and update `checks` to `pass`, `fail` or `pending`. For a visual tie, record a lower-is-better measurement in `savings` with `metric`, `unit`, nonnegative numeric `base` and `candidate` values, and an `evidence` path or URL for the measurement log. Apply the plan's cost limits to all metrics in the numeric checks.

```sh
node tools/perf/evidence.mjs join path/to/manifest.json first.json second.json new-results.json
node --test tools/perf/evidence.test.mjs
```

Join accepts the reviews in either order. It validates their shapes, independent IDs and bindings before producing a report with the role mapping. A pass requires both checks, two readable and certain vision reviews, no critical candidate defect or axis regression, and candidate scores of at least 2 on every required axis. Both reviewers must prefer the candidate with a located improvement or find equal appearance with measured savings. Review disagreement, mock reviews and unresolved required axes block visual evidence. Use targeted images or checks and a new blind review to resolve uncertainty.

The output conforms to [evidence.schema.json](evidence.schema.json). Exit code 0 means the gate passed. Exit code 1 writes a blocked result so the reasons can be archived. Exit code 2 reports invalid inputs or an I/O error. Use fresh output paths. Keep the packets, reviews, reference credits, manifest, checks and result together in the story evidence. Software-rendered evidence supports visual comparison and relative costs. Real-device checks require separate device traces.
