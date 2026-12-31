import type { Material, Mesh, Object3D } from 'three';

type LoadAtlas = () => { ready: Promise<void> };
const loaders = new WeakMap<Material, LoadAtlas[]>();

/** Record the atlas a shader uses without starting its request during material construction. */
export function useMaterialAtlas<T extends LoadAtlas>(material: Material, load: T): T {
  const current = loaders.get(material);
  if (current) current.push(load);
  else loaders.set(material, [load]);
  return load;
}

/** Load the photographed textures for the subject before its first capture draw. */
export async function prepareMaterialAtlases(subject: Object3D) {
  const needed = new Set<LoadAtlas>();
  subject.traverseVisible((object) => {
    const { material } = object as Partial<Mesh>;
    if (!material) return;
    for (const item of Array.isArray(material) ? material : [material]) {
      if (item.visible) loaders.get(item)?.forEach((load) => needed.add(load));
    }
  });
  await Promise.all([...needed].map((load) => load().ready));
}
