"""
Cuts petals out of photographs and lays them flat, for `assets/petals/`.

  python3 -I tools/petals.py <folder of originals>

The originals (`<name>.jpg`, full size) aren't kept in the repo: `cuts.json` says where each comes
from. For each petal, `left` and `right` are points picked along its two edges from base to tip, in
the photograph's pixels. Out come:
  petals.webp   all the petals, unrolled onto square tiles; and, in its right half, how much a spot keeps its own
                colour (a white blotch, a yellow stripe); elsewhere the colour is how much lighter or
                darker than the petal's main colour it is (128 of 255, linear, is the same), so that a
                plant can be any of its colours.
  photo-credits.txt (in public/)   whose pictures they are.
  petals.json   where each petal's tile is, and the outline of the real petal: rows of
                [along, across] for the left edge, the middle and the right edge, in petal lengths.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageOps

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'petals')
SIZE, GRID, PAD, ROWS = 1024, 4, 8, 9
spec = json.load(open(os.path.join(HERE, 'cuts.json')))
photos = {}

def photo(name):
    if name not in photos:
        im = ImageOps.exif_transpose(Image.open(os.path.join(sys.argv[1], name + '.jpg'))).convert('RGB')
        photos[name] = (np.asarray(im, float) / 255) ** 2.2
    return photos[name]

def sample(img, x, y):
    h, w, _ = img.shape
    x, y = np.clip(x, 0, w - 1.001), np.clip(y, 0, h - 1.001)
    i, j = x.astype(int), y.astype(int)
    fx, fy = (x - i)[..., None], (y - j)[..., None]
    return (img[j, i] * (1 - fx) + img[j, i + 1] * fx) * (1 - fy) + (img[j + 1, i] * (1 - fx) + img[j + 1, i + 1] * fx) * fy

def smooth(pts, n):
    """A smooth line through the points, n of them evenly spaced along it."""
    p = np.array(pts, float)
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(1, len(q) - 2):
        for t in np.linspace(0, 1, 24, endpoint=False):
            a, b, c, d = q[i - 1:i + 3]
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    out = np.array(out + [p[-1]])
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(out, axis=0).T))]
    at = np.linspace(0, s[-1], n)
    return np.stack([np.interp(at, s, out[:, 0]), np.interp(at, s, out[:, 1])], 1)

# What is petal and what is the world behind it, by colour (red, green, blue as seen, 0 to 1).
PETAL = {
    'hibiscus': lambda r, g, b: r > 1.55 * g,
    'pansy': lambda r, g, b: g < 1.03 * np.maximum(r, b),
    'lily': lambda r, g, b: g > 0.42,
    'sunflower': lambda r, g, b: (r > 0.62) & (b < 0.6 * r),
    'daisy': lambda r, g, b: g > 0.5,
    'leaf-broad': lambda r, g, b: g > -1,
    'leaf-plain': lambda r, g, b: g > -1,
    'leaf-strap': lambda r, g, b: g > -1,
}
def is_petal(name, img, p):
    c = sample(img, p[..., 0], p[..., 1]) ** (1 / 2.2)
    return PETAL[name](c[..., 0], c[..., 1], c[..., 2])

def snap(name, img, line, base, tip):
    """Draw the edge in to where the petal really begins."""
    ln = np.hypot(*(tip - base)); mid = base + (tip - base) * 0.55
    d = mid - line; d /= np.hypot(d[:, 0], d[:, 1])[:, None] + 1e-6
    out = line.copy()
    for i in range(int(len(line) * 0.12), len(line)):
        for k in np.arange(0, 0.12, 0.004):
            q = line[i] + d[i] * k * ln
            if is_petal(name, img, q[None])[0] and is_petal(name, img, (q + d[i] * 0.02 * ln)[None])[0]:
                out[i] = q + d[i] * 0.006 * ln
                break
    # (Smoothed a little, so that no single dewdrop dents it.)
    k = np.array([1, 2, 3, 2, 1]) / 9
    pad = np.vstack([out[:1]] * 2 + [out] + [out[-1:]] * 2)
    soft = np.stack([np.convolve(pad[:, j], k, 'valid') for j in (0, 1)], 1)
    soft[0], soft[-1] = out[0], out[-1]
    return soft

def blur(a, r):
    k = np.exp(-0.5 * (np.arange(-3 * r, 3 * r + 1) / r) ** 2); k /= k.sum()
    for ax in (0, 1):
        a = np.apply_along_axis(lambda v: np.convolve(np.pad(v, 3 * r, 'edge'), k, 'valid'), ax, a)
    return a

LUM = np.array([0.2126, 0.7152, 0.0722])
srgb = lambda v: np.clip(v, 0, 1) ** (1 / 2.2)
sheet = np.zeros((SIZE, SIZE, 4))
out = {}
for name, c in spec['cuts'].items():
    img = photo(c['from'])
    for x, y, r, dx, dy in c.get('heal', []):   # a crumb on it: cover it with the leaf beside it
        yy, xx = np.mgrid[y - r:y + r, x - r:x + r]
        m = np.clip((1 - np.hypot(xx - x, yy - y) / r) * 3, 0, 1)[..., None]
        img[y - r:y + r, x - r:x + r] = img[y - r:y + r, x - r:x + r] * (1 - m) + img[y + dy - r:y + dy + r, x + dx - r:x + dx + r] * m
    tx, ty, tw = c['tile']            # column, row, how many columns wide (0.5: half a tile)
    T = SIZE // GRID
    W, H = int(T * tw), T
    iw, ih = W - 2 * PAD, H - 2 * PAD
    u = (np.arange(W) - PAD + 0.5) / iw
    v = (np.arange(H) - PAD + 0.5) / ih
    if 'round' in c:                  # the middle of a daisy, seen flat on
        cx, cy, r = c['round']
        X, Y = np.meshgrid((u * 2 - 1), (v * 2 - 1))
        rr = np.hypot(X, Y); an = np.arctan2(Y, X)
        px = sample(img, cx + r * X, cy + r * Y)
        for a0, a1, r0, r1, turn in c.get('patch', []):   # cover a visiting bee with the disc beside it
            a = np.degrees(an)
            inside = np.minimum(np.minimum((a - a0) / 6, (a1 - a) / 6), np.minimum((rr - r0) / 0.05, (r1 - rr) / 0.05))
            m = np.clip(inside, 0, 1)[..., None]
            b = an + np.radians(turn)
            px = px * (1 - m) + sample(img, cx + r * rr * np.cos(b), cy + r * rr * np.sin(b)) * m
        rgba = np.dstack([px, np.ones(px.shape[:2])])
        out[name] = {}
    else:
        n = 129
        base = np.array(c['base'], float); tip = np.array(c['tip'], float)
        L, R = smooth([*c['left'], c['tip']], n), smooth([*c['right'], c['tip']], n)
        L, R = snap(c['from'], img, L, base, tip), snap(c['from'], img, R, base, tip)
        # The middle: halfway between the edges, or for a broad blunt petal straight down its axis
        # (so that its rows fan out round the tip instead of running along it).
        M = base + (tip - base) * np.linspace(0, 1, n)[:, None] if c.get('axis') else (L + R) / 2
        # (Stop just short of the very tip, where the two edges meet and the picture would pinch.)
        f = np.clip(v, 0, 0.985) * (n - 1); i = np.minimum(f.astype(int), n - 2); g = (f - i)[:, None]
        l, r = L[i] * (1 - g) + L[i + 1] * g, R[i] * (1 - g) + R[i + 1] * g
        w = np.clip(0.5 + (u - 0.5) * c.get('inset', 0.95), 0.03, 0.97)[None, :, None]
        m = M[i] * (1 - g) + M[i + 1] * g
        P = np.where(w < 0.5, l[:, None] * (1 - 2 * w) + m[:, None] * 2 * w, m[:, None] * (2 - 2 * w) + r[:, None] * (2 * w - 1))
        px = sample(img, P[..., 0], P[..., 1])
        # Anything that still isn't petal takes the colour of the petal nearest to it in its row or column.
        ok = is_petal(c['from'], img, P); ok[: int(H * 0.2)] = True
        from_ = np.where(ok, np.arange(W)[None], -999)
        near = np.maximum.accumulate(from_, 1); far_ = np.minimum.accumulate(np.where(ok, np.arange(W)[None], 9999)[:, ::-1], 1)[:, ::-1]
        x = np.arange(W)[None]; pick = np.where(x - near <= far_ - x, near, far_); bad = (pick < 0) | (pick >= W)
        px = px[np.arange(H)[:, None], np.where(bad, x, pick)]
        for y in range(1, H):
            if bad[y].any(): px[y, bad[y]] = px[y - 1, bad[y]]
        lum = px @ LUM
        if 'main' in c: main = (np.array(c['main']) / 255.0) ** 2.2
        else: main = np.median(px[int(H * 0.45):int(H * 0.9), int(W * 0.2):int(W * 0.8)].reshape(-1, 3), 0)
        # Take out half of the light and shade of the day it was taken on; keep every vein.
        broad = blur(lum, 28)
        px = px * ((main @ LUM / broad) ** c.get('even', 0.5))[..., None]
        if 'grain' in c:   # (a noisy photograph of a leaf whose veins run its whole length: smooth along them)
            g = c['grain']; w_ = np.exp(-0.5 * (np.arange(-3 * g, 3 * g + 1) / g) ** 2); w_ /= w_.sum()
            px = np.apply_along_axis(lambda q: np.convolve(np.pad(q, 3 * g, 'edge'), w_, 'valid'), 0, px)
        lum = px @ LUM; ml = main @ LUM
        # Its own colour, where that is not simply the main colour in more or less light.
        hue = px / (px.sum(2, keepdims=True) + 1e-4) - main / main.sum()
        far = np.abs(hue).sum(2) + c.get('bright', 0) * np.maximum(0, lum / ml - 2) + c.get('dark', 0) * np.maximum(0, 0.4 - lum / ml)
        lo, hi = c.get('own', [0.25, 0.5])
        far = far * np.clip(lum / ml * 2 - 0.4, 0, 1)   # (in the dark, colour is mostly noise)
        a = np.clip((far - lo) / (hi - lo), 0, 1); a = blur(a * a * (3 - 2 * a), 1)[..., None]
        a = a * (1 - np.clip((v - c.get('plain', 2)) / 0.12, 0, 1))[:, None, None]   # (past here, no markings)
        ratio = np.clip(px / np.maximum(main, 0.02), 0, 2) * c.get('hue', 0.35) + (lum / ml)[..., None] * (1 - c.get('hue', 0.35))
        ratio = np.clip(ratio, 0.02, 2) ** c.get('veins', 1)
        if 'cap' in c: ratio = np.clip(ratio, *c['cap'])   # (no glints of dew, no dark holes)
        rgba = np.dstack([ratio * 0.5 * (1 - a) + px * a, a[..., 0]])
        ax = tip - base; ln = np.hypot(*ax); ax /= ln; nx = np.array([-ax[1], ax[0]])
        rows = []
        for q in np.linspace(0, n - 1, ROWS).round().astype(int):
            rows.append([round(float(z), 3) for z in ((L[q] - base) @ ax / ln, (L[q] - base) @ nx / ln, (M[q] - base) @ ax / ln, (M[q] - base) @ nx / ln, (R[q] - base) @ ax / ln, (R[q] - base) @ nx / ln)])
        out[name] = {'rows': rows}
    x0, y0 = int(tx * T), int(ty * T)
    sheet[y0:y0 + H, x0:x0 + W, :3] = srgb(rgba[..., :3]); sheet[y0:y0 + H, x0:x0 + W, 3] = np.clip(rgba[..., 3], 0, 1)
    out[name] = {'from': c['from'], 'tile': [round(z, 5) for z in ((x0 + PAD) / SIZE, (y0 + PAD) / SIZE, iw / SIZE, ih / SIZE)], **out[name]}
# (The mask sits beside the colours, not in an alpha channel, which a browser may multiply in as it opens the picture.)
wide = np.concatenate([sheet[..., :3], np.repeat(sheet[..., 3:], 3, 2)], 1)
Image.fromarray((wide * 255 + 0.5).astype('uint8'), 'RGB').save(os.path.join(HERE, 'petals.webp'), quality=86, method=6)
text = '{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in out.items()) + '\n}\n'
open(os.path.join(HERE, 'petals.json'), 'w').write(text)
print(len(out), 'cut;', os.path.getsize(os.path.join(HERE, 'petals.webp')) // 1024, 'KB')

pictures = json.load(open(os.path.join(HERE, '..', '..', 'references', 'pictures.json')))
DEED = {'CC0': 'https://creativecommons.org/publicdomain/zero/1.0/', 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/', 'public domain': ''}
rows = []
surfaces = json.load(open(os.path.join(HERE, '..', 'surfaces', 'cuts.json')))
for name in sorted({c['from'] for s in (spec, surfaces) for c in s['cuts'].values()}):
    p = pictures[name]
    if p['licence'] not in DEED: sys.exit(f"{name}: {p['licence']} can't be cut from")
    rows.append(f"{p['shows']}\n  by {p['by']}, {p['licence']} {DEED[p['licence']]}\n  https://www.inaturalist.org/observations/{p['page']}\n")
open(os.path.join(HERE, '..', '..', 'public', 'photo-credits.txt'), 'w').write(
    'Photographs in Sunday Garden\n\nThe plants wear petals and leaves cut from these photographs, and the stone, wood, bark, fur and feathers of the garden come from the last few. Each was cut out, laid flat, evened in light and recoloured.\n\n' + '\n'.join(rows))
