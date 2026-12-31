"""Run blender -b -t 1 --python-exit-code 1 -P tools/blender/pansy.py from the root."""
import hashlib
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from generate import mesh, PIN

assert bpy.app.version == PIN
# Peter de Lange, CC0, iNaturalist 570369523. Rear petal from the
# yellow eye (263, 300) up to y=114. Lower half hidden behind the wings.
photo = Path('references/pictures/pansy.jpg')
assert hashlib.sha256(photo.read_bytes()).hexdigest() == 'a392017a699bfdab8625226793fb9881238c4215033d2b91bc730f834015f04e'
length = 0.055
trace = [(300, 12), (230, 77), (207, 91),
         (184, 96), (160, 91), (137, 76), (122, 48), (114, 0)]
rows = [((300-y)/186, -width*length/372, width*length/372) for y, width in trace]
stations = [row[0] for row in rows]
vertices, faces = mesh(rows, length, stations, 2)
study = bpy.data.meshes.new('Pansy upper petal')
study.from_pydata(vertices, [], faces)
assert not study.validate()
assert len(study.polygons) == 26
for i, t in enumerate(stations):
    width = abs(study.vertices[3*i].co.y)/length
    print(f'  [{t:.3f}, {-width:.3f}, 0, {width:.3f}, {(i+bool(i))/8:g}],')
