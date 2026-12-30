"""Validate and compare two independent bakes; uses only Python's standard library."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import struct
import zlib


def read_png(path, color_type):
    png = path.read_bytes()
    assert png[:8] == b'\x89PNG\r\n\x1a\n'
    size, kind = struct.unpack('>I4s', png[8:16])
    assert (size, kind) == (13, b'IHDR')
    assert struct.unpack('>2I5B', png[16:29]) == (128, 64, 8, color_type, 0, 0, 0)
    count, kind = struct.unpack('>I4s', png[33:41])
    assert kind == b'IDAT'
    channels = {0: 1, 2: 3}[color_type]
    scanlines = zlib.decompress(png[41:41 + count])
    stride = 128 * channels + 1
    assert len(scanlines) == stride * 64
    assert all(scanlines[i] == 0 for i in range(0, len(scanlines), stride))
    return b''.join(scanlines[i + 1:i + stride] for i in range(0, len(scanlines), stride))


def verify(folder):
    mesh = json.loads((folder / 'ray.json').read_text())
    traced = json.loads(Path(__file__).with_name('daisy.json').read_text())
    assert mesh['source'] == traced['source']
    assert mesh['units'] == 'm'
    assert mesh['stemPivot'] == mesh['rayPivot'] == mesh['positions'][1] == [0, 0, 0]
    assert mesh['rayAttachmentFromStem'] == [0.02, 0.28, 0]
    positions, triangles, uv = mesh['positions'], mesh['triangles'], mesh['uv']
    assert len(positions) == len(uv) == 25 and len(triangles) == 30
    assert all(y == 0 for _, y, _ in positions)
    length = max(p[0] for p in positions) - min(p[0] for p in positions)
    width = max(p[2] for p in positions) - min(p[2] for p in positions)
    assert math.isclose(length, 0.074, abs_tol=1e-8)
    assert math.isclose(width, 0.014504, abs_tol=1e-8)
    for a, b, c in triangles:
        assert all(type(index) is int and 0 <= index < len(positions) for index in (a, b, c)), 'Invalid triangle index'
        x, _, z = positions[a]
        bx, _, bz = positions[b]
        cx, _, cz = positions[c]
        assert (bz - z) * (cx - x) - (bx - x) * (cz - z) > 0
    assert all(8 / 128 <= u <= 120 / 128 and 8 / 64 <= v <= 56 / 64 for u, v in uv)
    x_center = (min(p[0] for p in positions) + max(p[0] for p in positions)) / 2
    z_center = (min(p[2] for p in positions) + max(p[2] for p in positions)) / 2
    meters_per_pixel = max(length / (128 - 16), width / (64 - 16))
    for (x, _, z), (u, v) in zip(positions, uv):
        assert math.isclose(u, 0.5 + (x - x_center) / (128 * meters_per_pixel), abs_tol=1e-6), 'Invalid U mapping'
        assert math.isclose(v, 0.5 - (z - z_center) / (64 * meters_per_pixel), abs_tol=1e-6), 'Invalid V mapping'
    color = read_png(folder / 'color.png', 2)
    normal = read_png(folder / 'normal.png', 2)
    alpha = read_png(folder / 'opacity.png', 0)
    assert min(color) > 120 and len(set(color)) > 20
    assert min(alpha) == 0 and max(alpha) == 255
    assert sum(0 < value < 255 for value in alpha) > 50
    assert all(not alpha[y * 128 + x] for y in range(64) for x in range(128)
               if x < 8 or x >= 120 or y < 8 or y >= 56)
    blue = []
    for i in range(len(alpha)):
        n = [value / 127.5 - 1 for value in normal[3 * i:3 * i + 3]]
        assert abs(math.hypot(*n) - 1) <= 0.008 and n[2] > 0
        if alpha[i]:
            blue.append(normal[3 * i + 2])
    assert min(blue) < 250 and max(blue) == 255
    sizes = {name: (folder / name).stat().st_size for name in ('ray.json', 'color.png', 'normal.png', 'opacity.png')}
    assert sum(sizes.values()) <= 20000
    print(json.dumps({'lengthMeters': length, 'widthMeters': width, 'vertices': len(positions),
                      'triangles': len(triangles), 'partialAlphaPixels': sum(0 < a < 255 for a in alpha),
                      'normalBlueVisibleRange': [min(blue), max(blue)], 'bytes': sizes,
                      'totalBytes': sum(sizes.values())}, indent=2))
    return sizes


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('first', type=Path)
    parser.add_argument('second', type=Path)
    args = parser.parse_args()
    for name in verify(args.first):
        first = (args.first / name).read_bytes()
        assert first == (args.second / name).read_bytes(), f'{name} differs between bakes'
        print(f'{hashlib.sha256(first).hexdigest()}  {name}')
    print('All four files matched byte for byte.')
