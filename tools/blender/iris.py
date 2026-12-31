"""Validate and export the reduced study. Run with Blender 4.3.2, from the repo root."""
import hashlib
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from generate import PIN

assert bpy.app.version == PIN
# Joey Bom, CC BY 4.0, iNaturalist observation 248313081. The photo gives
# the broad upright crown, tight claws, raised shoulders and rolled falls.
# Depth and physical scale are estimates from one view. Coordinates are in mm.
photo = Path('references/pictures/iris.jpg')
assert hashlib.sha256(photo.read_bytes()).hexdigest() == 'ae78762e7bc2cd5bc44586fcbbcc48b091f2df962df46c9a34bec263b593c527'
profiles = {
    'Standard': [(0, 0, 5, 0), (12, 22, 12, 2), (25, 43, 23, 5), (34, 64, 32, 8),
                 (30, 81, 34, 9), (19, 93, 27, 7), (5, 97, 16, 4), (-6, 95, 0, 0)],
    'Fall': [(0, 0, 5, 0), (13, 13, 8, 1), (26, 23, 13, 2), (43, 26, 20, 3),
             (60, 20, 28, 5), (71, 6, 30, 6), (76, -14, 26, 5), (79, -32, 14, 3),
             (80, -38, 0, 0)],
}
across = (-1, -.42, 0, .42, 1)
for name, rows in profiles.items():
    vertices = [(r / 1000, w * width / 1000, (y + cup * w * w) / 1000)
                for r, y, width, cup in rows[:-1] for w in across]
    vertices.append((rows[-1][0] / 1000, 0, rows[-1][1] / 1000))
    faces = []
    for row in range(len(rows) - 1):
        for col in range(4):
            a = 5 * row + col
            if row == len(rows) - 2:
                faces.append((a, len(vertices) - 1, a + 1))
            else:
                faces.extend(((a, a + 5, a + 1), (a + 1, a + 5, a + 6)))
    study = bpy.data.meshes.new(name)
    study.from_pydata(vertices, [], faces)
    assert not study.validate()
    assert all(face.area > 0 for face in study.polygons)
    print(f'{name} ({len(faces)} triangles):')
    for row in rows:
        print('  [' + ', '.join(f'{value / 1000:g}' for value in row) + '],')
