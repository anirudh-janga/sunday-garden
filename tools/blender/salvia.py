"""blender -b -t 1 --python-exit-code 1 -P tools/blender/salvia.py"""
import hashlib
from pathlib import Path
import bpy

# Denis Ibaev, https://www.inaturalist.org/photos/697722756, CC BY 4.0.
# Simplify the left spike's right-facing hood, around x=24..58 y=126..150.
# The hidden throat, width and depth of the fold are estimates.
assert bpy.app.version == (4, 3, 2)
assert hashlib.sha256(Path('references/pictures/salvia.jpg').read_bytes()).hexdigest() == '7fd6aa6691c6324f2ef077974939a961ca257f884631c7f157542014baff5fdf'
bpy.context.scene.unit_settings.system = 'METRIC'
length = 0.027
hood = bpy.data.meshes.new('Salvia hood')
# Local x follows the rising tube. The two shoulders arch over the short tip.
points = [(0, 0, 0), (24, -7, 5), (34, 0, -4), (24, 7, 5)]
hood.from_pydata([(x*length/34, y*length/34, z*length/34) for x,y,z in points],
                 [], [(0, 1, 2), (0, 2, 3)])
assert not hood.validate()
_, left, tip, right = [v.co for v in hood.vertices]
width = right.y - left.y
print('length, width, station, fold, bend',
      [round(v, 4) for v in (length, width, left.x/length, 2*left.z/width, tip.z/length)])
