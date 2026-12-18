import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { getToonGradientMap, toonMat } from '../three/materials';

export type CowVariant =
  | 'holstein'
  | 'jersey'
  | 'deshi'
  | 'qurbani_bull'
  | 'sick';

export type CowAnimMode = 'idle' | 'graze' | 'moo' | 'walk' | 'happy' | 'rest';

export interface AnimatedCow {
  root: THREE.Group;
  body: THREE.Object3D | null;
  head: THREE.Object3D | null;
  tail: THREE.Object3D | null;
  legs: THREE.Object3D[];
  baseBodyY: number;
  update: (timeSec: number, mode?: CowAnimMode, phaseOffset?: number) => void;
}

interface GltfJson {
  extensionsUsed?: string[];
  extensionsRequired?: string[];
  buffers?: { uri?: string; byteLength: number }[];
  bufferViews?: {
    buffer: number;
    byteOffset?: number;
    byteLength: number;
    byteStride?: number;
  }[];
  accessors?: {
    bufferView: number;
    byteOffset?: number;
    componentType: number;
    count: number;
    type: string;
  }[];
  nodes?: {
    name?: string;
    mesh?: number;
    extensions?: {
      EXT_mesh_gpu_instancing?: {
        attributes: Record<string, number>;
      };
    };
  }[];
}

function decodeBase64DataUri(uri: string): Uint8Array {
  const commaIdx = uri.indexOf(',');
  const b64 = commaIdx >= 0 ? uri.slice(commaIdx + 1) : uri;
  const binStr = atob(b64);
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }
  return bytes;
}

function readFloatAccessor(
  gltf: GltfJson,
  bufferBytes: Uint8Array,
  accessorIdx: number,
  components: number,
): Float32Array {
  const acc = gltf.accessors?.[accessorIdx];
  if (!acc || !gltf.bufferViews) return new Float32Array(0);
  const bv = gltf.bufferViews[acc.bufferView];
  const byteOffset = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const view = new DataView(
    bufferBytes.buffer,
    bufferBytes.byteOffset + byteOffset,
    acc.count * components * 4,
  );
  const out = new Float32Array(acc.count * components);
  for (let i = 0; i < out.length; i++) {
    out[i] = view.getFloat32(i * 4, true);
  }
  return out;
}

function createBreedCoatTexture(
  variant: Exclude<CowVariant, 'holstein'>,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  if (variant === 'jersey') {
    ctx.fillStyle = '#D99B52';
    ctx.fillRect(0, 0, 512, 512);
    // Warm cream shoulder & flank patches
    ctx.fillStyle = '#F5DFBA';
    ctx.beginPath();
    ctx.ellipse(140, 290, 95, 68, 0.3, 0, Math.PI * 2);
    ctx.ellipse(380, 240, 110, 74, -0.25, 0, Math.PI * 2);
    ctx.fill();
    // Soft rich fawn saddle
    ctx.fillStyle = '#B87236';
    ctx.beginPath();
    ctx.ellipse(260, 150, 120, 64, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (variant === 'deshi') {
    ctx.fillStyle = '#B8693E';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#E8CEAA';
    ctx.beginPath();
    ctx.ellipse(256, 390, 190, 88, 0, 0, Math.PI * 2);
    ctx.ellipse(120, 200, 62, 46, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#914B29';
    ctx.beginPath();
    ctx.ellipse(350, 190, 92, 60, -0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (variant === 'qurbani_bull') {
    ctx.fillStyle = '#8F3223';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#F6ECE0';
    ctx.beginPath();
    ctx.ellipse(160, 260, 102, 72, 0.2, 0, Math.PI * 2);
    ctx.ellipse(390, 310, 84, 58, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6A1F14';
    ctx.beginPath();
    ctx.ellipse(260, 120, 140, 58, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // sick / recovering cow: softer muted taupe-cream
    ctx.fillStyle = '#C9C4BA';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#8A8C92';
    ctx.beginPath();
    ctx.ellipse(170, 220, 86, 62, 0.25, 0, Math.PI * 2);
    ctx.ellipse(355, 290, 96, 58, -0.18, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildMarigoldGarland(): THREE.Group {
  const garland = new THREE.Group();
  garland.name = 'marigold_garland';
  const flowerColors = ['#FF9F1C', '#FFD166', '#E76F51', '#FFBF00'];
  const count = 16;
  const flowerGeo = new THREE.DodecahedronGeometry(0.068, 0);

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const angle = (t - 0.5) * Math.PI * 1.18;
    const x = Math.sin(angle) * 0.34;
    const y = -Math.cos(angle) * 0.32 + 0.16;
    const z = 0.08 + Math.sin(t * Math.PI) * 0.14;
    const mat = toonMat(flowerColors[i % flowerColors.length]);
    const puff = new THREE.Mesh(flowerGeo, mat);
    puff.position.set(x, y, z);
    garland.add(puff);
  }
  // Small red tassel ribbon at bottom center
  const ribbonMat = toonMat('#D94E41');
  const tasselL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.18, 0.03), ribbonMat);
  tasselL.position.set(-0.04, -0.24, 0.22);
  tasselL.rotation.z = 0.22;
  const tasselR = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.18, 0.03), ribbonMat);
  tasselR.position.set(0.04, -0.24, 0.22);
  tasselR.rotation.z = -0.22;
  garland.add(tasselL, tasselR);

  return garland;
}

function convertToFlatVectorMaterials(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const srcMat = mesh.material as THREE.MeshStandardMaterial & {
      map?: THREE.Texture | null;
      color?: THREE.Color;
      transparent?: boolean;
      opacity?: number;
      alphaTest?: number;
      side?: THREE.Side;
    };
    if (!srcMat) return;

    if (srcMat.map) {
      // Preserve glTF flipY (false), wrapping, and filter settings while enforcing sRGB albedo
      srcMat.map.colorSpace = THREE.SRGBColorSpace;
      srcMat.map.needsUpdate = true;
    }

    if (srcMat.transparent || (srcMat.opacity !== undefined && srcMat.opacity < 0.92)) {
      mesh.material = new THREE.MeshBasicMaterial({
        color: srcMat.color ? srcMat.color.clone() : new THREE.Color('#FFFFFF'),
        map: srcMat.map ?? null,
        transparent: true,
        opacity: srcMat.opacity ?? 0.34,
        side: srcMat.side ?? THREE.FrontSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
    } else {
      const matColor = srcMat.map
        ? new THREE.Color('#FFFFFF')
        : srcMat.color
          ? srcMat.color.clone()
          : new THREE.Color('#FFFFFF');
      mesh.material = new THREE.MeshToonMaterial({
        color: matColor,
        map: srcMat.map ?? null,
        side: srcMat.side ?? THREE.FrontSide,
        gradientMap: getToonGradientMap(),
      });
    }
  });
}

function extractCowHandles(
  root: THREE.Group,
  isCalf: boolean,
): {
  body: THREE.Object3D | null;
  head: THREE.Object3D | null;
  tail: THREE.Object3D | null;
  legs: THREE.Object3D[];
  udder: THREE.Object3D | null;
  baseBodyY: number;
} {
  // Based on exact verified structure of all_cow_models_4f648041.json
  // adult_holstein_cow (or calf_holstein) has child[0] = shadow disc, child[1] = bodyRoot
  const body = root.children[1] ?? root.children[0] ?? null;
  let head: THREE.Object3D | null = null;
  let tail: THREE.Object3D | null = null;
  let udder: THREE.Object3D | null = null;
  const legs: THREE.Object3D[] = [];

  if (body) {
    // Identify articulated pivots by their local Z/Y offsets from glTF hierarchy
    for (const child of body.children) {
      if (child.name.includes('udder')) {
        udder = child;
        continue;
      }
      if (child.name.includes('torso')) continue;
      if (child.children.length === 0) continue;

      if (child.position.z > 0.5 && child.position.y > 0) {
        head = child;
      } else if (child.position.z < -0.5 && child.position.y > 0) {
        tail = child;
      } else if (child.position.y < 0 && Math.abs(child.position.x) > 0.1) {
        legs.push(child);
      }
    }
    // Fallback positional match for calf scaled proportions
    if (!head && body.children.length >= 6) {
      const candidates = body.children.filter((c) => c.children.length > 0 && !c.name.includes('udder'));
      if (candidates.length >= 6) {
        head = candidates[0];
        legs.length = 0;
        legs.push(candidates[1], candidates[2], candidates[3], candidates[4]);
        tail = candidates[5];
      }
    }
  }

  // Ensure calf udders stay hidden
  if (isCalf && udder) udder.visible = false;

  return {
    body,
    head,
    tail,
    legs,
    udder,
    baseBodyY: body ? body.position.y : 0.97,
  };
}

export class CowAssetLibrary {
  private adultTemplate: THREE.Group | null = null;
  private calfTemplate: THREE.Group | null = null;
  private pastureTemplate: THREE.Group | null = null;
  private grassInstancedTemplate: {
    geometry: THREE.BufferGeometry;
    material: THREE.Material;
    matrices: THREE.Matrix4[];
  } | null = null;
  private breedTextures = new Map<string, THREE.CanvasTexture>();
  private loadPromise: Promise<void> | null = null;

  public async load(
    url = '/assets/aistudio/all_cow_models_4f648041.json',
  ): Promise<void> {
    if (this.loadPromise) return this.loadPromise;

    this.loadPromise = (async () => {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Failed to fetch cow models from ${url}`);
      }
      const gltfJson = (await res.json()) as GltfJson;

      // Capture EXT_mesh_gpu_instancing transform data for pasture_grass_tufts before GLTFLoader parses
      let grassTransforms: {
        pos: Float32Array;
        rot: Float32Array;
        scl: Float32Array;
      } | null = null;

      const rawBufferUri = gltfJson.buffers?.[0]?.uri;
      if (rawBufferUri && gltfJson.nodes) {
        const bufferBytes = decodeBase64DataUri(rawBufferUri);
        const grassNode = gltfJson.nodes.find(
          (n) =>
            n.name === 'pasture_grass_tufts' &&
            n.extensions?.EXT_mesh_gpu_instancing,
        );
        const attrs = grassNode?.extensions?.EXT_mesh_gpu_instancing?.attributes;
        if (attrs && attrs.TRANSLATION !== undefined) {
          grassTransforms = {
            pos: readFloatAccessor(gltfJson, bufferBytes, attrs.TRANSLATION, 3),
            rot:
              attrs.ROTATION !== undefined
                ? readFloatAccessor(gltfJson, bufferBytes, attrs.ROTATION, 4)
                : new Float32Array(0),
            scl:
              attrs.SCALE !== undefined
                ? readFloatAccessor(gltfJson, bufferBytes, attrs.SCALE, 3)
                : new Float32Array(0),
          };
        }
      }

      // Safely remove EXT_mesh_gpu_instancing from node, extensionsUsed, and extensionsRequired
      // because we captured its exact instance matrices above and rebuild clean InstancedMeshes.
      if (gltfJson.nodes) {
        for (const node of gltfJson.nodes) {
          if (node.extensions?.EXT_mesh_gpu_instancing) {
            delete node.extensions.EXT_mesh_gpu_instancing;
            if (Object.keys(node.extensions).length === 0) {
              delete node.extensions;
            }
          }
        }
      }
      if (gltfJson.extensionsUsed) {
        gltfJson.extensionsUsed = gltfJson.extensionsUsed.filter(
          (e) => e !== 'EXT_mesh_gpu_instancing',
        );
      }
      if (gltfJson.extensionsRequired) {
        gltfJson.extensionsRequired = gltfJson.extensionsRequired.filter(
          (e) => e !== 'EXT_mesh_gpu_instancing',
        );
      }

      const loader = new GLTFLoader();
      const parsed = await new Promise<{ scene: THREE.Group }>(
        (resolve, reject) => {
          loader.parse(JSON.stringify(gltfJson), '', resolve, reject);
        },
      );

      const root = parsed.scene;
      convertToFlatVectorMaterials(root);

      const adult = root.getObjectByName('adult_holstein_cow');
      const calf = root.getObjectByName('calf_holstein');
      const pasture = root.getObjectByName('cattle_pasture_patch');

      if (adult instanceof THREE.Group) {
        adult.position.set(0, 0, 0);
        adult.quaternion.identity();
        this.adultTemplate = adult.clone(true);
      }
      if (calf instanceof THREE.Group) {
        calf.position.set(0, 0, 0);
        calf.quaternion.identity();
        // Keep calf's authentic baked 0.56 glTF scale
        this.calfTemplate = calf.clone(true);
      }
      if (pasture instanceof THREE.Group) {
        pasture.position.set(0, 0, 0);
        const grassMesh = pasture.getObjectByName('pasture_grass_tufts') as
          | THREE.Mesh
          | undefined;
        if (grassMesh && grassTransforms && grassTransforms.pos.length >= 3) {
          const count = Math.floor(grassTransforms.pos.length / 3);
          const matrices: THREE.Matrix4[] = [];
          const p = new THREE.Vector3();
          const q = new THREE.Quaternion();
          const s = new THREE.Vector3();
          for (let i = 0; i < count; i++) {
            p.set(
              grassTransforms.pos[i * 3],
              grassTransforms.pos[i * 3 + 1],
              grassTransforms.pos[i * 3 + 2],
            );
            if (grassTransforms.rot.length >= (i + 1) * 4) {
              q.set(
                grassTransforms.rot[i * 4],
                grassTransforms.rot[i * 4 + 1],
                grassTransforms.rot[i * 4 + 2],
                grassTransforms.rot[i * 4 + 3],
              );
            } else {
              q.identity();
            }
            if (grassTransforms.scl.length >= (i + 1) * 3) {
              s.set(
                grassTransforms.scl[i * 3],
                grassTransforms.scl[i * 3 + 1],
                grassTransforms.scl[i * 3 + 2],
              );
            } else {
              s.set(1, 1, 1);
            }
            const m = new THREE.Matrix4().compose(p, q, s);
            matrices.push(m);
          }
          this.grassInstancedTemplate = {
            geometry: grassMesh.geometry.clone(),
            material: grassMesh.material as THREE.Material,
            matrices,
          };
          grassMesh.parent?.remove(grassMesh);
        }
        this.pastureTemplate = pasture.clone(true);
      }
    })();

    return this.loadPromise;
  }

  private getCoatTexture(
    variant: Exclude<CowVariant, 'holstein'>,
  ): THREE.CanvasTexture {
    let tex = this.breedTextures.get(variant);
    if (!tex) {
      tex = createBreedCoatTexture(variant);
      this.breedTextures.set(variant, tex);
    }
    return tex;
  }

  private tintCowVariant(root: THREE.Group, variant: CowVariant) {
    if (variant === 'holstein') return;
    const coatTex = this.getCoatTexture(variant);
    const accentHex: Record<Exclude<CowVariant, 'holstein'>, string> = {
      jersey: '#C78A4A',
      deshi: '#A85C35',
      qurbani_bull: '#7D281B',
      sick: '#B8B4AC',
    };
    const tint = new THREE.Color(accentHex[variant]);

    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mat = mesh.material as THREE.MeshToonMaterial;
      if (!(mat instanceof THREE.MeshToonMaterial)) return;

      // Only swap textured cow coat meshes (torso, brisket, neck, head, legs) and explicit torso meshes.
      // This preserves crisp white eyes/glints, pink muzzle/ears, dark hooves/pupils, horns, and udders.
      if (mat.map) {
        const cloned = mat.clone();
        cloned.map = coatTex;
        cloned.color.set('#FFFFFF');
        cloned.needsUpdate = true;
        mesh.material = cloned;
      } else if (mesh.name.toLowerCase().includes('torso')) {
        const cloned = mat.clone();
        cloned.color.copy(tint);
        cloned.needsUpdate = true;
        mesh.material = cloned;
      }
    });
  }

  private buildFallbackCow(variant: CowVariant, scale: number): AnimatedCow {
    const root = new THREE.Group();
    const coatColor =
      variant === 'jersey'
        ? '#D99B52'
        : variant === 'deshi'
          ? '#B8693E'
          : variant === 'qurbani_bull'
            ? '#8F3223'
            : variant === 'sick'
              ? '#C9C4BA'
              : '#F7F5F0';
    const body = new THREE.Group();
    body.position.y = 0.95;
    const torso = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.36, 0.9, 6, 12),
      toonMat(coatColor),
    );
    torso.rotation.x = Math.PI / 2;
    body.add(torso);
    const head = new THREE.Group();
    head.position.set(0, 0.2, 0.65);
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.48), toonMat(coatColor));
    head.add(skull);
    body.add(head);
    const tail = new THREE.Group();
    tail.position.set(0, 0.15, -0.7);
    body.add(tail);
    root.add(body);
    root.scale.setScalar(scale);
    return {
      root,
      body,
      head,
      tail,
      legs: [],
      baseBodyY: 0.95,
      update: (t, mode = 'idle', p = 0) => {
        if (head) {
          head.rotation.x = mode === 'graze' ? 0.55 + Math.sin(t * 2 + p) * 0.08 : Math.sin(t * 1.8 + p) * 0.08;
        }
      },
    };
  }

  public createCowInstance(
    variant: CowVariant = 'holstein',
    scale = 1.0,
  ): AnimatedCow {
    if (!this.adultTemplate) return this.buildFallbackCow(variant, scale);

    const root = this.adultTemplate.clone(true);
    this.tintCowVariant(root, variant);
    const handles = extractCowHandles(root, false);

    if (variant === 'qurbani_bull') {
      // Hide udder, add muscular shoulder hump + festive marigold garland
      if (handles.udder) handles.udder.visible = false;
      if (handles.body) {
        const hump = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 14, 12),
          toonMat('#7D281B'),
        );
        hump.scale.set(0.88, 0.95, 1.15);
        hump.position.set(0, 0.36, 0.36);
        handles.body.add(hump);

        const garland = buildMarigoldGarland();
        garland.position.set(0, 0.08, 0.62);
        handles.body.add(garland);
      }
      root.scale.set(scale * 1.12, scale * 1.08, scale * 1.12);
    } else {
      root.scale.setScalar(scale);
    }

    return {
      root,
      body: handles.body,
      head: handles.head,
      tail: handles.tail,
      legs: handles.legs,
      baseBodyY: handles.baseBodyY,
      update: (timeSec, mode = 'idle', phase = 0) => {
        const t = timeSec + phase;
        if (handles.body) {
          if (mode === 'happy') {
            handles.body.position.y =
              handles.baseBodyY + Math.abs(Math.sin(t * 5.2)) * 0.06;
          } else if (mode === 'walk') {
            handles.body.position.y =
              handles.baseBodyY + Math.abs(Math.sin(t * 6.0)) * 0.04;
          } else if (mode === 'rest') {
            handles.body.position.y =
              handles.baseBodyY - 0.14 + Math.sin(t * 1.6) * 0.015;
          } else {
            handles.body.position.y =
              handles.baseBodyY + Math.sin(t * 2.1) * 0.022;
          }
        }
        if (handles.head) {
          if (mode === 'graze') {
            handles.head.rotation.x = 0.56 + Math.sin(t * 2.6) * 0.1;
            handles.head.rotation.y = Math.sin(t * 1.3) * 0.12;
          } else if (mode === 'moo') {
            handles.head.rotation.x = -0.3 + Math.sin(t * 3.8) * 0.08;
            handles.head.rotation.y = Math.sin(t * 1.5) * 0.09;
          } else if (mode === 'happy') {
            handles.head.rotation.x = Math.sin(t * 4.5) * 0.12;
            handles.head.rotation.y = Math.sin(t * 2.2) * 0.22;
          } else if (mode === 'rest') {
            handles.head.rotation.x = 0.28 + Math.sin(t * 1.2) * 0.04;
            handles.head.rotation.y = 0.14;
          } else {
            handles.head.rotation.x = Math.sin(t * 1.6) * 0.07;
            handles.head.rotation.y = Math.sin(t * 0.9) * 0.16;
          }
        }
        if (handles.tail) {
          handles.tail.rotation.z =
            mode === 'rest'
              ? Math.sin(t * 1.4) * 0.08
              : Math.sin(t * 4.8) * 0.28;
        }
        if (handles.legs.length >= 4) {
          if (mode === 'walk') {
            const amp = 0.34;
            const s = Math.sin(t * 6.0);
            handles.legs[0].rotation.x = s * amp;
            handles.legs[1].rotation.x = -s * amp;
            handles.legs[2].rotation.x = -s * amp;
            handles.legs[3].rotation.x = s * amp;
          } else if (mode === 'happy') {
            const amp = 0.14;
            const s = Math.sin(t * 5.2);
            handles.legs[0].rotation.x = s * amp;
            handles.legs[1].rotation.x = -s * amp;
            handles.legs[2].rotation.x = -s * amp;
            handles.legs[3].rotation.x = s * amp;
          } else {
            for (const leg of handles.legs) {
              leg.rotation.x = 0;
            }
          }
        }
      },
    };
  }

  public createCalfInstance(
    variant: 'holstein' | 'jersey' = 'holstein',
    scale = 1.0,
  ): AnimatedCow {
    if (!this.calfTemplate) {
      return this.buildFallbackCow(variant, scale * 0.6);
    }

    const root = this.calfTemplate.clone(true);
    this.tintCowVariant(root, variant);
    const handles = extractCowHandles(root, true);
    root.scale.setScalar(scale);

    return {
      root,
      body: handles.body,
      head: handles.head,
      tail: handles.tail,
      legs: handles.legs,
      baseBodyY: handles.baseBodyY,
      update: (timeSec, mode = 'idle', phase = 0) => {
        const t = timeSec + phase;
        if (handles.body) {
          const hop =
            mode === 'happy'
              ? Math.abs(Math.sin(t * 6.5)) * 0.08
              : Math.sin(t * 3.0) * 0.018;
          handles.body.position.y = handles.baseBodyY + hop;
        }
        if (handles.head) {
          handles.head.rotation.x =
            mode === 'graze'
              ? 0.42 + Math.sin(t * 4.2) * 0.12
              : Math.sin(t * 2.8) * 0.1;
          handles.head.rotation.y = Math.sin(t * 1.9) * 0.18;
        }
        if (handles.tail) {
          handles.tail.rotation.z = Math.sin(t * 7.2) * 0.36;
        }
      },
    };
  }

  public createPasturePatch(scale = 1.0): THREE.Group {
    const group = new THREE.Group();
    if (this.pastureTemplate) {
      group.add(this.pastureTemplate.clone(true));
    }
    if (this.grassInstancedTemplate) {
      const { geometry, material, matrices } = this.grassInstancedTemplate;
      const inst = new THREE.InstancedMesh(
        geometry,
        material,
        matrices.length,
      );
      matrices.forEach((m, i) => inst.setMatrixAt(i, m));
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      group.add(inst);
    }
    group.scale.setScalar(scale);
    return group;
  }

  public isLoaded(): boolean {
    return this.adultTemplate !== null;
  }

  public getGrassTuftGeometry(): THREE.BufferGeometry | null {
    return this.grassInstancedTemplate
      ? this.grassInstancedTemplate.geometry.clone()
      : null;
  }

  public dispose() {
    this.breedTextures.forEach((t) => t.dispose());
    this.breedTextures.clear();
  }
}
