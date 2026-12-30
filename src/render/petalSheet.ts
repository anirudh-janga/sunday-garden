import * as THREE from 'three';
import { makeCanvas } from '../engine/env';

type Atlas = { value: THREE.DataTexture; ready: Promise<void> };
let sheet: Atlas | null = null;

/**
 * The sheet of petals cut from photographs (`assets/petals/petals.webp`, made by
 * `tools/petals.py`). Plain grey (every petal its plain colour) until the picture has arrived.
 */
export function petalSheet(): Atlas {
  if (sheet) return sheet;
  const finish = (data: Uint8Array | Uint8ClampedArray, size: number) => {
    const t = new THREE.DataTexture(data as Uint8Array<ArrayBuffer>, size, size, THREE.RGBAFormat);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  };
  const mine = { value: finish(new Uint8Array([188, 188, 188, 0]), 1) };
  const ready = (async () => {
    const res = await fetch(new URL('../../assets/petals/petals.webp', import.meta.url));
    if (!res.ok) throw new Error(`Texture could not load (${res.status}): ${res.url}`);
    const picture = await createImageBitmap(await res.blob());
    const n = picture.height;
    const ctx = makeCanvas(n * 2, n).getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(picture, 0, 0);
    const colours = ctx.getImageData(0, 0, n, n).data;
    const own = ctx.getImageData(n, 0, n, n).data;
    for (let i = 0; i < colours.length; i += 4) colours[i + 3] = own[i];
    mine.value.dispose();
    mine.value = finish(new Uint8Array(colours.buffer), n);
  })();
  void ready.catch(() => {});
  return (sheet = Object.assign(mine, { ready }));
}
