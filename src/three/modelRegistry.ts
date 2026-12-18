import * as THREE from 'three';

type ModelModule = {
  default?: THREE.Object3D | (() => THREE.Object3D) | (new () => THREE.Object3D);
  [key: string]: unknown;
};

const modelModules = import.meta.glob('../models/*.ts', { eager: true }) as Record<
  string,
  ModelModule
>;

function normalizeKey(raw: string): string {
  return raw
    .replace(/^.*models\//, '')
    .replace(/\.ts$/, '')
    .toLowerCase();
}

export function instantiateCustomModel(
  overridePathOrId: string,
): THREE.Object3D | null {
  const targetKey = normalizeKey(overridePathOrId);
  for (const [path, mod] of Object.entries(modelModules)) {
    const modKey = normalizeKey(path);
    if (modKey === targetKey || modKey.includes(targetKey)) {
      if (typeof mod.default === 'function') {
        try {
          const instance = (mod.default as () => THREE.Object3D)();
          if (instance && (instance as THREE.Object3D).isObject3D) {
            return instance;
          }
        } catch {
          const Cls = mod.default as new () => THREE.Object3D;
          return new Cls();
        }
      } else if (mod.default && (mod.default as THREE.Object3D).isObject3D) {
        return (mod.default as THREE.Object3D).clone(true);
      }

      for (const [name, fn] of Object.entries(mod)) {
        if (
          typeof fn === 'function' &&
          (/^(create|build)/i.test(name) || name.toLowerCase() === targetKey)
        ) {
          const obj = (fn as () => THREE.Object3D)();
          if (obj && obj.isObject3D) return obj;
        }
      }
    }
  }
  return null;
}
