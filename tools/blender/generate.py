"""Bake one traced daisy ray in Blender's background Python process."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import struct
import sys
import zlib

import bpy
from mathutils.bvhtree import BVHTree

SIZE = (128, 64)
PADDING = 8
SOURCE_ROWS = 96
SOURCE_COLUMNS = 24
PIN = (4, 3, 2)


def interpolate(rows, t):
    for (a, top, bottom), (b, next_top, next_bottom) in zip(rows, rows[1:]):
        if t <= b:
            f = (t - a) / (b - a)
            return (top + f * (next_top - top), bottom + f * (next_bottom - bottom))
    return rows[-1][1:]


def relief(t, cross):
    # Raised ribs catch soft light. The last 18% of each side rolls down as a bevel.
    edge = max(0.0, (abs(cross) - 0.82) / 0.18)
    shape = math.sin(math.pi * t) ** 0.65
    return shape * (0.0012 * (1 - cross * cross)
                    + 0.00010 * math.cos(10 * cross + t * 2)
                    - 0.00055 * edge * edge)


def mesh(rows, length, stations, columns):
    points, faces = [], []
    for t in stations[:-1]:
        low, high = interpolate(rows, t)
        for index in range(columns + 1):
            f = index / columns
            across = low + f * (high - low)
            points.append((length * t, across, relief(t, f * 2 - 1)))
    points.append((length, rows[-1][1], 0.0))
    stride = columns + 1
    for row in range(len(stations) - 2):
        for index in range(columns):
            a = row * stride + index
            b = a + stride
            faces.extend(((a, b, b + 1), (a, b + 1, a + 1)))
    last_row = (len(stations) - 2) * stride
    for index in range(columns):
        faces.append((last_row + index, len(points) - 1, last_row + index + 1))
    return points, faces


def png(path, width, height, channels, pixels):
    def chunk(kind, data):
        return (struct.pack('>I', len(data)) + kind + data
                + struct.pack('>I', zlib.crc32(kind + data)))

    stride = width * channels
    scanlines = b''.join(b'\0' + pixels[i:i + stride] for i in range(0, len(pixels), stride))
    header = struct.pack('>2I5B', width, height, 8, {1: 0, 3: 2, 4: 6}[channels], 0, 0, 0)
    path.write_bytes(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', header)
                     + chunk(b'IDAT', zlib.compress(scanlines, 9)) + chunk(b'IEND', b''))


def quantize(unit):
    return round(255 * min(1, max(0, unit)))


def write_json(path, value):
    path.write_text(json.dumps(value, separators=(',', ':'), allow_nan=False) + '\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--reference', type=Path, required=True)
    parser.add_argument('--credits', type=Path, default=Path('references/pictures.json'))
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
    if bpy.app.version != PIN:
        parser.error(f'Expected Blender {PIN}, got {bpy.app.version}')
    fixture = json.loads(Path(__file__).with_name('daisy.json').read_text())
    if hashlib.sha256(args.reference.read_bytes()).hexdigest() != fixture['source']['sha256']:
        parser.error('Reference bytes differ from the credited tracing source')
    credit = json.loads(args.credits.read_text())['daisy']
    source_credit = fixture['source']
    if (source_credit['credit'] != credit['by'] or credit['licence'] != 'CC BY 4.0'
            or source_credit['license'] != 'https://creativecommons.org/licenses/by/4.0/'
            or source_credit['observation'] != f"https://www.inaturalist.org/observations/{credit['page']}"
            or source_credit['photo'] != f"https://www.inaturalist.org/photos/{Path(credit['photo']).stem}"):
        parser.error('Fixture attribution differs from the repository daisy credits')
    length = fixture['lengthMeters']
    raw = fixture['tracePixels']
    origin_x, top, bottom = raw[0]
    origin_y = (top + bottom) / 2
    scale = length / (raw[-1][0] - origin_x)
    rows = [((x - origin_x) * scale / length, (origin_y - bottom) * scale,
             (origin_y - top) * scale) for x, top, bottom in raw]

    # Blender-space +X runs along the ray, +Z faces up. The hidden base midpoint is local zero.
    bpy.context.scene.unit_settings.system = 'METRIC'
    bpy.context.scene.unit_settings.scale_length = 1
    source_positions, source_faces = mesh(rows, length, [i / SOURCE_ROWS for i in range(SOURCE_ROWS + 1)], SOURCE_COLUMNS)
    source = BVHTree.FromPolygons(source_positions, source_faces, all_triangles=True)
    positions, faces = mesh(rows, length, [row[0] for row in rows], 2)
    width, height = SIZE
    low_y = min(row[1] for row in rows)
    high_y = max(row[2] for row in rows)
    # One square texel scale in both axes keeps the texture proportional.
    meters_per_pixel = max(length / (width - 2 * PADDING),
                           (high_y - low_y) / (height - 2 * PADDING))
    left_x = (length - width * meters_per_pixel) / 2
    bottom_y = (high_y + low_y - height * meters_per_pixel) / 2

    def contains(x, y):
        if not 0 <= x <= length:
            return False
        low, high = interpolate(rows, x / length)
        return low <= y <= high

    color, normal, opacity = bytearray(), bytearray(), bytearray()
    for row in range(height):
        for col in range(width):
            x = left_x + (col + 0.5) * meters_per_pixel
            y = bottom_y + (height - row - 0.5) * meters_per_pixel
            alpha = sum(contains(x + dx * meters_per_pixel, y + dy * meters_per_pixel)
                        for dx in (-0.375, -0.125, 0.125, 0.375)
                        for dy in (-0.375, -0.125, 0.125, 0.375)) / 16
            # Extend nearest relief and color past the UV edge. Opacity alone cuts the outline,
            # so filtering across its edge does not pull in black RGB or an unrelated normal.
            point, n, _, _ = source.ray_cast((x, y, 0.1), (0, 0, -1))
            if point is None:
                point, n, _, _ = source.find_nearest((x, y, 0))
            t = min(1, max(0, point.x / length))
            low, high = interpolate(rows, t)
            cross = (2 * point.y - low - high) / max(1e-6, high - low)
            tint = 0.018 * math.sin(15 * cross + 2 * t) * math.sin(math.pi * t)
            color.extend((quantize(0.99 - 0.08 * (1 - t) ** 4 + tint),
                          quantize(0.975 - 0.10 * (1 - t) ** 4 + tint),
                          quantize(0.92 - 0.19 * (1 - t) ** 4 + tint)))
            normal.extend(quantize(0.5 + 0.5 * component) for component in n)
            opacity.append(quantize(alpha))

    args.out.mkdir(parents=True, exist_ok=True)
    png(args.out / 'color.png', width, height, 3, color)
    png(args.out / 'normal.png', width, height, 3, normal)
    png(args.out / 'opacity.png', width, height, 1, opacity)

    def rounded(values):
        return [round(value, 8) if abs(value) >= 5e-9 else 0 for value in values]

    # Convert right-handed Z-up to right-handed Y-up. UV v stays bottom-up for Three.js textures.
    write_json(args.out / 'ray.json', {
        'units': 'm', 'stemPivot': [0, 0, 0],
        'rayPivot': [0, 0, 0], 'rayAttachmentFromStem': [0.02, 0.28, 0],
        'positions': [rounded((x, 0, -y)) for x, y, _ in positions],
        'uv': [rounded(((x - left_x) / (width * meters_per_pixel),
                        (y - bottom_y) / (height * meters_per_pixel))) for x, y, _ in positions],
        'triangles': faces,
        'source': fixture['source'],
    })
    print(f'Baked {len(source_faces)} CPU relief triangles into {len(faces)} export triangles and {width}x{height} maps')


if __name__ == '__main__':
    main()
