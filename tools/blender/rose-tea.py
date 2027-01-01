"""Validate the hybrid tea rose guard shape using Blender 4.3.2, from the repo root."""
import hashlib
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from generate import PIN

assert bpy.app.version == PIN
# 余世文, CC0, iNaturalist 414823182. The photo shows the overlap and broad rim.
# Lateral depth, absolute scale and reverse surfaces are inferred.
photo = Path('references/pictures/rose-tea.jpg')
assert hashlib.sha256(photo.read_bytes()).hexdigest() == '82c9e8f59996fc2088bbf3cc91654bd5046431aa263e63e8fb4025fa4709587f'
scale = .075
profile = [
    (0, 0, .12, 0), (.28, .24, .31, .046), (.54, .32, .48, .015),
    (.73, .26, .42, -.095), (.86, .16, 0, 0),
]
points = [
    tuple(scale * x for x in (r - .12 * width * w * w, w * width, y + curl * w * w))
    for r, y, width, curl in profile[:-1] for w in (-1, 0, 1)
]
points.append((.86 * scale, 0, .16 * scale))
faces = []
for row in range(3):
    for col in range(2):
        a = row * 3 + col
        faces.extend(((a, a + 3, a + 4), (a, a + 4, a + 1)))
faces.extend(((9, 12, 10), (10, 12, 11)))
mesh = bpy.data.meshes.new('Hybrid tea rose guard petal')
mesh.from_pydata(points, [], faces)
assert not mesh.validate()
assert len(mesh.polygons) == 14 and all(face.area > 0 for face in mesh.polygons)
assert profile[-2][3] < 0 and profile[-1][1] < profile[-2][1] < profile[-3][1]
print(f'Hybrid tea rose: {len(mesh.polygons)} triangles, {scale * 1000:g} mm head scale.')
print('TEA_GUARD:')
for row in profile:
    print('  [' + ', '.join(f'{n:g}' for n in row) + '],')
