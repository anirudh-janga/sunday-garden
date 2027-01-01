"""Scaled sunflower face study. Run with Blender 4.3.2 from the repository root."""
import hashlib
from math import cos, sin, tau
from pathlib import Path

import bpy

assert bpy.app.version == (4, 3, 2)
# Sandy Wolkenberg, CC BY 4.0, iNaturalist observation 310670887.
reference = Path("references/pictures/sunflower.jpg")
assert hashlib.sha256(reference.read_bytes()).hexdigest() == (
    "c87260208fb472d0b884dc2e1a0d4224ce88967762efa7aea1e94f12fb491110"
)
# The photo gives a broad face but does not measure its depth. Model a 90 mm
# radius and a 10 mm crown over the ray bases. Match the existing atlas mesh.
radius, depth, sides, rings = 0.09, 0.01, 14, 3
vertices = [(0, 0, depth)]
for ring in range(1, rings + 1):
    pitch = ring * 1.5 / rings
    for side in range(sides):
        angle = tau * side / sides
        vertices.append((cos(angle) * radius * sin(pitch),
                         sin(angle) * radius * sin(pitch), depth * cos(pitch)))
faces = []
for i in range(sides):
    j = (i + 1) % sides
    faces.append((0, 1 + i, 1 + j))
    for ring in range(rings - 1):
        offset = 1 + ring * sides
        a, b = offset + i, offset + j
        faces.extend(((a, a + sides, b + sides), (a, b + sides, b)))
study = bpy.data.meshes.new("Sunflower seed face")
study.from_pydata(vertices, [], faces)
study.update()
assert not study.validate()
assert len(study.polygons) == 70
assert all(p.normal.z > 0 for p in study.polygons)
assert max(z for x, y, z in vertices) - min(z for x, y, z in vertices) < 0.0095
print(f"Sunflower seed face: radius {radius:.4f} m, crown {depth:.4f} m, {len(faces)} triangles")
