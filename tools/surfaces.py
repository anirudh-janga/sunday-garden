"""
Cuts surfaces (stone, wood, bark, fur, feather) out of photographs, for `assets/surfaces/`.

  python3 -I tools/surfaces.py <folder of originals>

Each patch in `cuts.json` is evened in light, joined to itself so that it repeats without a seam,
and kept only as lighter and darker (mid grey: the surface's plain colour), so that things keep the
colours the garden gives them. Three patches share a picture, one in each of its colour channels.
(`tools/petals.py` writes the credits for these photographs too.)
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageOps

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'surfaces')
N = 512
spec = json.load(open(os.path.join(HERE, 'cuts.json')))

def blur(a, r):
    """Blurred as if it repeated."""
    f = np.fft.fftfreq(N)
    k = np.exp(-2 * (np.pi * r) ** 2 * f ** 2)
    return np.fft.ifft2(np.fft.fft2(a) * k[:, None] * k[None]).real

sheets = [np.full((N, N, 3), 0.5) for _ in range(2)]
for name, c in spec['cuts'].items():
    im = ImageOps.exif_transpose(Image.open(os.path.join(sys.argv[1], c['from'] + '.jpg'))).convert('RGB')
    img = np.asarray(im, float) / 255
    t = np.radians(c.get('turn', 0)); cx, cy = c['at']; w, h = c['size']
    u, v = np.meshgrid((np.arange(N) + 0.5) / N - 0.5, (np.arange(N) + 0.5) / N - 0.5)
    x, y = u * w, v * h
    X, Y = cx + x * np.cos(t) - y * np.sin(t), cy + x * np.sin(t) + y * np.cos(t)
    if X.min() < 0 or Y.min() < 0 or X.max() > img.shape[1] - 2 or Y.max() > img.shape[0] - 2: sys.exit(f'{name}: outside the photograph')
    i, j = X.astype(int), Y.astype(int); fx, fy = (X - i)[..., None], (Y - j)[..., None]
    px = (img[j, i] * (1 - fx) + img[j, i + 1] * fx) * (1 - fy) + (img[j + 1, i] * (1 - fx) + img[j + 1, i + 1] * fx) * fy
    g = px @ np.array([0.3, 0.59, 0.11])
    g = g - blur(g, 46)
    # Its own other half laid over the seam, one direction at a time.
    for ax in (0, 1):
        s = np.abs((np.arange(N) + 0.5) / N - 0.5) * 2          # 0 in the middle, 1 at the edge
        m = np.clip((s - 0.55) / 0.4, 0, 1); m = m * m * (3 - 2 * m)
        m = m[:, None] if ax == 0 else m[None]
        g = (g * (1 - m) + np.roll(g, N // 2, ax) * m) / np.sqrt((1 - m) ** 2 + m ** 2)
    g = g - blur(g, 60)
    g = np.clip(g / (g.std() * 5), -0.5, 0.5) + 0.5
    sheets[c['sheet']][..., c['channel']] = g
for k, s in enumerate(sheets):
    p = os.path.join(HERE, f'surfaces-{k + 1}.webp')
    Image.fromarray((s * 255 + 0.5).astype('uint8'), 'RGB').save(p, quality=72, method=6)
    print(os.path.basename(p), os.path.getsize(p) // 1024, 'KB')
