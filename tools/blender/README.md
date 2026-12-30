# Daisy ray study

This offline fixture uses one ray from the photograph of *Bellis perennis* by Gianni Del Bufalo bygdb, licensed CC BY 4.0. The trace follows the ray extending right from the disc around y=280 in the 640×640 reference. The ray's base is partly hidden, so the trace extends the visible edges back to their attachment. The bake uses a newly painted warm white with faint lengthwise ribs. The photograph supplies the outline.

[Original photograph](https://www.inaturalist.org/photos/253681618) · [Observation](https://www.inaturalist.org/observations/147426559) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

## Reproduce

Use **Blender 4.3.2**. From the repository root, with the credited local source at `references/pictures/daisy.jpg`, run these commands. Set `--reference` to the exact file location if the reference is stored elsewhere. The script checks the reference hash, attribution in `references/pictures.json` and Blender version. Use `--credits` to point to the repository credits from a different working directory. It uses Blender's CPU BVH to sample the relief surface, with no display or GPU required.

```bash
first=$(mktemp -d)
second=$(mktemp -d)
blender -b --factory-startup --python-exit-code 1 -P tools/blender/generate.py -- --reference references/pictures/daisy.jpg --out "$first"
blender -b --factory-startup --python-exit-code 1 -P tools/blender/generate.py -- --reference references/pictures/daisy.jpg --out "$second"
python3 tools/blender/verify.py "$first" "$second"
```

The reduced ray is 74 mm long and 14.504 mm wide, with 25 vertices and 30 triangles. The stem pivot is at ground level. The ray mesh has its own origin at the midpoint of its attachment. The exported translation places that origin 20 mm radially from the stem axis and 280 mm above the ground, within the daisy height of 0.22–0.34 m in PLAN.md. The hidden base, metre scale and study height are modelling choices. The length matches the existing outer daisy rays. The 4,584-triangle bevel and rib relief is used only for the bake. Using the study mesh for all 34 rays in the current bloom would cost 1,020 triangles before the rest of the plant, so use the bake or contour with simpler geometry for a whole flower.

The 128×64 maps share a UV layout with at least eight transparent texels around the silhouette. Four-by-four subpixel sampling gives fractional coverage on the edge. Color and normals extend into the transparent region so that texture filtering can sample them there. The verifier checks dimensions, both pivots and the attachment transform, triangle indices and winding, UV alignment and padding, partial alpha, forward unit normals and a 20 KB cap for the four output files. The repeat tolerance is exact byte equality on the pinned build.

## Three.js data

`ray.json` holds indexed positions in metres, UVs and triangle indices. The positions already use Three.js axes (+X along the ray, +Y up, +Z toward decreasing texture V). Flatten the arrays into the `position` and `uv` attributes of a `BufferGeometry`, set the index from `triangles`, and compute vertex normals. Apply `rayAttachmentFromStem` as the translation from the ground-level stem pivot to the ray pivot. To place another ray around the flower head, rotate the translation and mesh about the Y axis by the same azimuth. The petal builder can bend each ray about its local attachment before placing it. The maps can also be packed into the existing petal atlas once a fixture is chosen for the game.

Use `color.png` as sRGB color and `normal.png` and `opacity.png` as linear data. The normal map uses tangent space with +V as green. The split opacity map may be packed into the color alpha channel or used as a separate `alphaMap`. Exported UVs use a bottom-left origin, as with Three.js's default PNG texture upload via `TextureLoader`. The existing petal atlas uploads canvas rows into a `DataTexture` with its first row at V=0. When copying the tile into those rows, keep the padded border and convert local V to `1 - v` before mapping it to the tile's atlas rectangle. If a normal map uses that same UV conversion, invert its green channel to match the reversed V axis. No reference photograph, Blender file, generator or generated mesh is included in the game bundle.

The [evidence directory](../../docs/evidence/blender/) contains the baked maps, reduced mesh and verification output from two clean runs.
