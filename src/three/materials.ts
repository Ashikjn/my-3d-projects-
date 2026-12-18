import * as THREE from 'three';

let sharedGradientMap: THREE.DataTexture | null = null;
let sharedShadowTexture: THREE.CanvasTexture | null = null;

export function getToonGradientMap(): THREE.DataTexture {
  if (!sharedGradientMap) {
    // Luminous 2-tone flat vector cel shading (bright 80% shadow -> 100% pure vibrant hue)
    const tones = new Uint8Array([204, 255]);
    const tex = new THREE.DataTexture(tones, 2, 1, THREE.RedFormat);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    sharedGradientMap = tex;
  }
  return sharedGradientMap;
}

export function getContactShadowTexture(): THREE.CanvasTexture {
  if (!sharedShadowTexture) {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    grad.addColorStop(0, 'rgba(15, 22, 32, 0.85)');
    grad.addColorStop(0.65, 'rgba(15, 22, 32, 0.35)');
    grad.addColorStop(1, 'rgba(15, 22, 32, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    sharedShadowTexture = tex;
  }
  return sharedShadowTexture;
}

export interface ToonMatOptions {
  transparent?: boolean;
  opacity?: number;
  side?: THREE.Side;
  polygonOffset?: boolean;
  emissive?: THREE.ColorRepresentation;
  emissiveIntensity?: number;
  depthWrite?: boolean;
}

export function toonMat(
  color: THREE.ColorRepresentation,
  opts: ToonMatOptions = {},
): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: getToonGradientMap(),
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide,
    polygonOffset: opts.polygonOffset ?? false,
    polygonOffsetFactor: opts.polygonOffset ? -1 : 0,
    polygonOffsetUnits: opts.polygonOffset ? -1 : 0,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    depthWrite: opts.depthWrite ?? true,
  });
}

export function flatMat(
  color: THREE.ColorRepresentation,
  opts: {
    transparent?: boolean;
    opacity?: number;
    side?: THREE.Side;
    polygonOffset?: boolean;
    depthWrite?: boolean;
  } = {},
): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide,
    polygonOffset: opts.polygonOffset ?? false,
    polygonOffsetFactor: opts.polygonOffset ? -1 : 0,
    polygonOffsetUnits: opts.polygonOffset ? -1 : 0,
    depthWrite: opts.depthWrite ?? true,
  });
}

export function addContactShadow(
  parent: THREE.Object3D,
  radius = 0.55,
  x = 0,
  y = 0.018,
  z = 0,
  opacity = 0.22,
): THREE.Mesh {
  const geo = new THREE.CircleGeometry(radius, 24);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const disc = new THREE.Mesh(geo, mat);
  disc.position.set(x, y, z);
  parent.add(disc);
  return disc;
}

/**
 * Adds puffy 3D flat-vector clouds + optional sun disc + distant rolling backdrop hills
 * so outdoor shots feel vibrant, lush, and deeply layered.
 */
export function addVibrantBackdrop(
  parent: THREE.Group,
  opts: {
    sunColor?: string;
    hillColor?: string;
    hillColor2?: string;
    cloudColor?: string;
    cloudY?: number;
    sunPos?: [number, number, number];
    showHills?: boolean;
  } = {},
): THREE.Group[] {
  const clouds: THREE.Group[] = [];
  const cloudColor = opts.cloudColor ?? '#FFFFFF';
  const cloudMat = flatMat(cloudColor);
  const cloudY = opts.cloudY ?? 6.2;

  const cloudPositions: [number, number, number, number][] = [
    [-4.8, cloudY + 0.5, -10.5, 1.05],
    [0.6, cloudY + 1.3, -11.5, 0.85],
    [4.6, cloudY + 0.2, -10.2, 1.15],
  ];

  for (const [cx, cy, cz, sc] of cloudPositions) {
    const cg = new THREE.Group();
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 10), cloudMat);
    const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), cloudMat);
    c2.position.set(-0.55, -0.1, 0);
    const c3 = new THREE.Mesh(new THREE.SphereGeometry(0.52, 12, 10), cloudMat);
    c3.position.set(0.55, -0.08, 0);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.48, 0.6), cloudMat);
    base.position.y = -0.25;
    cg.add(c1, c2, c3, base);
    cg.position.set(cx, cy, cz);
    cg.scale.set(sc, sc * 0.85, sc * 0.5);
    parent.add(cg);
    clouds.push(cg);
  }

  if (opts.sunColor) {
    const [sx, sy, sz] = opts.sunPos ?? [3.2, 6.8, -12.0];
    const sunHalo = new THREE.Mesh(
      new THREE.CircleGeometry(1.85, 28),
      flatMat(opts.sunColor, { transparent: true, opacity: 0.32 }),
    );
    sunHalo.position.set(sx, sy, sz - 0.1);
    const sunCore = new THREE.Mesh(
      new THREE.CircleGeometry(1.15, 28),
      flatMat(opts.sunColor),
    );
    sunCore.position.set(sx, sy, sz);
    parent.add(sunHalo, sunCore);
  }

  if (opts.showHills !== false) {
    const hillMat1 = flatMat(opts.hillColor ?? '#55C271');
    const hillMat2 = flatMat(opts.hillColor2 ?? '#3AA863');
    const h1 = new THREE.Mesh(new THREE.CircleGeometry(7.2, 24, 0, Math.PI), hillMat1);
    h1.position.set(-4.5, -0.4, -10.8);
    const h2 = new THREE.Mesh(new THREE.CircleGeometry(8.5, 24, 0, Math.PI), hillMat2);
    h2.position.set(4.2, -0.6, -11.4);
    parent.add(h1, h2);
  }

  return clouds;
}

let sharedWindowTextures: Map<string, THREE.CanvasTexture> | null = null;
let sharedRoadTexture: THREE.CanvasTexture | null = null;

function getCityWindowTexture(
  wallHex: string,
  litHex: string,
  darkHex: string,
  cols: number,
  rows: number,
): THREE.CanvasTexture {
  if (!sharedWindowTextures) {
    sharedWindowTextures = new Map();
  }
  const key = `${wallHex}_${litHex}_${darkHex}_${cols}_${rows}`;
  const cached = sharedWindowTextures.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle horizontal floor cornice bands
  const padX = 16;
  const padY = 18;
  const cellW = (canvas.width - padX * 2) / cols;
  const cellH = (canvas.height - padY * 2) / rows;
  const winW = cellW * 0.56;
  const winH = cellH * 0.58;

  for (let r = 0; r < rows; r++) {
    const bandY = padY + r * cellH;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(0, bandY - 2, canvas.width, 4);

    for (let c = 0; c < cols; c++) {
      const wx = padX + c * cellW + (cellW - winW) * 0.5;
      const wy = bandY + (cellH - winH) * 0.45;
      // Deterministic pattern (no Math.random flicker across sessions)
      const hash = ((r * 37 + c * 17) ^ (cols * 13)) & 7;
      ctx.fillStyle = hash < 2 ? litHex : darkHex;
      ctx.fillRect(wx, wy, winW, winH);
      // Small bright flat window sill bar
      ctx.fillStyle = 'rgba(255, 248, 231, 0.65)';
      ctx.fillRect(wx - 2, wy + winH - 1, winW + 4, 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  sharedWindowTextures.set(key, tex);
  return tex;
}

function getAsphaltTexture(): THREE.CanvasTexture {
  if (sharedRoadTexture) return sharedRoadTexture;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#384350';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle flat-vector asphalt bands for motion speed perception
  for (let i = 0; i < 64; i++) {
    const x = (i * 53) % canvas.width;
    const y = (i * 29) % canvas.height;
    const w = 14 + (i % 4) * 6;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,32,0.08)';
    ctx.fillRect(x, y, w, 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  sharedRoadTexture = tex;
  return tex;
}

/**
 * Adds a dense, vibrant multi-layered flat-vector Dhaka-style city skyline
 * spanning wide left-to-right so even wide whip pans and FOV 60 pullbacks
 * remain rich and completely enclosed with zero void gaps.
 */
export function addDenseCityBackdrop(
  parent: THREE.Group,
  opts: {
    baseY?: number;
    zOffset?: number;
    spanX?: number;
    density?: number;
    sunColor?: string;
    cloudColor?: string;
    cloudY?: number;
    sunPos?: [number, number, number];
    showTrees?: boolean;
    skylineTint?: 'day' | 'golden' | 'mint' | 'cool';
    includeRoadStrip?: boolean;
  } = {},
): THREE.Group[] {
  const clouds = addVibrantBackdrop(parent, {
    sunColor: opts.sunColor ?? '#FFE066',
    hillColor: opts.skylineTint === 'golden' ? '#70C173' : '#51CF66',
    hillColor2: opts.skylineTint === 'cool' ? '#20A08A' : '#32A852',
    cloudColor: opts.cloudColor ?? '#FFFFFF',
    cloudY: opts.cloudY ?? 7.4,
    sunPos: opts.sunPos ?? [4.2, 8.2, -26],
    showHills: false,
  });

  // Shift clouds further back behind the dense city towers
  clouds.forEach((c, idx) => {
    c.position.z = -34 - idx * 2;
    c.scale.multiplyScalar(1.85);
    c.position.x *= 2.0;
  });

  const baseY = opts.baseY ?? 0;
  const zOffset = opts.zOffset ?? -16;
  const spanX = opts.spanX ?? 88;
  const cityGroup = new THREE.Group();
  cityGroup.name = 'dense_city_backdrop';

  const palettes: Record<string, string[]> = {
    day: ['#FF8A65', '#FFD166', '#5FA8D3', '#74C69D', '#F4A261', '#E76F51', '#A8DADC', '#F2E9E4'],
    golden: ['#F4A261', '#FFD166', '#E76F51', '#FF9F68', '#E9C46A', '#D97B66', '#F6D8AE'],
    mint: ['#64DFDF', '#80ED99', '#A8DADC', '#FFD166', '#FF9F68', '#56CFE1', '#E0FBFC'],
    cool: ['#4EA8DE', '#5E60CE', '#64DFDF', '#90E0EF', '#74C69D', '#E9ECEF'],
  };
  const colors = palettes[opts.skylineTint ?? 'day'];
  const backColors = ['#8FA9C4', '#9EB3C8', '#A8BCD1', '#88A0B8'];
  const midBackColors = ['#6D8FAF', '#7999B5', '#889EB8', '#6B88A3'];

  // Soft distant haze hills tucked behind the skyline
  const h1 = new THREE.Mesh(
    new THREE.CircleGeometry(24, 24, 0, Math.PI),
    flatMat('#8FD3B8'),
  );
  h1.position.set(-18, baseY - 1.2, zOffset - 22);
  const h2 = new THREE.Mesh(
    new THREE.CircleGeometry(28, 24, 0, Math.PI),
    flatMat('#72C2A8'),
  );
  h2.position.set(16, baseY - 1.5, zOffset - 23);
  cityGroup.add(h1, h2);

  // Layer 3: Far silhouette skyline (InstancedMesh for ultra-low draw calls)
  const farCount = Math.floor(spanX / 2.9);
  const farGeo = new THREE.BoxGeometry(1, 1, 1);
  farGeo.translate(0, 0.5, 0);
  const farInst = new THREE.InstancedMesh(
    farGeo,
    flatMat('#FFFFFF'),
    farCount,
  );
  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();

  for (let i = 0; i < farCount; i++) {
    const seed = (i * 73 + 19) % 100;
    const x = -spanX * 0.5 + i * 2.9 + ((seed % 5) - 2) * 0.35;
    const w = 2.6 + (seed % 4) * 0.7;
    const h = 6.5 + ((seed * 7) % 11);
    const d = 2.4 + (seed % 3) * 0.6;
    dummy.position.set(x, baseY, zOffset - 16 - (seed % 4) * 1.4);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    farInst.setMatrixAt(i, dummy.matrix);
    cTmp.set(backColors[i % backColors.length]);
    farInst.setColorAt(i, cTmp);
  }
  farInst.instanceMatrix.needsUpdate = true;
  if (farInst.instanceColor) farInst.instanceColor.needsUpdate = true;
  farInst.computeBoundingSphere();
  cityGroup.add(farInst);

  // Layer 2: Mid-background packed towers (InstancedMesh)
  const midCount = Math.floor(spanX / 3.1);
  const midInst = new THREE.InstancedMesh(
    farGeo,
    toonMat('#FFFFFF'),
    midCount,
  );
  for (let i = 0; i < midCount; i++) {
    const seed = (i * 41 + 31) % 100;
    const x = -spanX * 0.5 + i * 3.1 + ((seed % 3) - 1) * 0.4;
    const w = 2.8 + (seed % 3) * 0.65;
    const h = 5.0 + ((seed * 5) % 8.5);
    const d = 2.6 + (seed % 2) * 0.6;
    dummy.position.set(x, baseY, zOffset - 9.2 - (seed % 3) * 1.1);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    midInst.setMatrixAt(i, dummy.matrix);
    cTmp.set(midBackColors[i % midBackColors.length]);
    midInst.setColorAt(i, cTmp);
  }
  midInst.instanceMatrix.needsUpdate = true;
  if (midInst.instanceColor) midInst.instanceColor.needsUpdate = true;
  midInst.computeBoundingSphere();
  cityGroup.add(midInst);

  // Layer 1: Hero midground dense buildings with crisp flat-vector windows & rooftop tanks
  const heroStep = 3.8;
  const heroCount = Math.floor((spanX * 0.78) / heroStep);
  const roofTankMat = toonMat('#1D3557');
  const parapetMat = toonMat('#FFF8E7');

  // Pre-build a small pool of cached window materials
  const facadeMats = colors.map(
    (hex, idx) =>
      new THREE.MeshToonMaterial({
        map: getCityWindowTexture(
          hex,
          '#FFF3B0',
          '#1D3557',
          idx % 2 === 0 ? 3 : 4,
          idx % 3 === 0 ? 6 : 5,
        ),
        gradientMap: getToonGradientMap(),
      }),
  );

  for (let i = 0; i < heroCount; i++) {
    const seed = (i * 59 + 11) % 97;
    const w = 3.1 + (seed % 3) * 0.7;
    const h = 4.2 + ((seed * 3) % 6.2);
    const d = 2.8 + (seed % 2) * 0.5;
    const x = -((heroCount - 1) * heroStep) * 0.5 + i * heroStep + ((seed % 5) - 2) * 0.14;
    const z = zOffset - (seed % 3) * 1.35;

    const bldg = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      facadeMats[i % facadeMats.length],
    );
    bldg.position.set(x, baseY + h * 0.5, z);
    cityGroup.add(bldg);

    // Crisp roof cornice parapet
    const parapet = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.22, 0.24, d + 0.22),
      parapetMat,
    );
    parapet.position.set(x, baseY + h + 0.1, z);
    cityGroup.add(parapet);

    // Rooftop water tank / penthouse box (iconic Dhaka skyline detail)
    if (seed % 2 === 0) {
      const tank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.58, 10),
        roofTankMat,
      );
      tank.position.set(x + (seed % 3 === 0 ? -0.5 : 0.55), baseY + h + 0.5, z);
      cityGroup.add(tank);
    } else {
      const stairBox = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.36, 0.75, d * 0.42),
        toonMat(colors[(i + 2) % colors.length]),
      );
      stairBox.position.set(x - w * 0.18, baseY + h + 0.45, z);
      cityGroup.add(stairBox);
    }
  }

  // Optional roadside tree belt softening the base of the skyline
  if (opts.showTrees !== false) {
    const trunkCount = Math.floor((spanX * 0.65) / 5.5);
    const trunkInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.1, 0.14, 1.15, 7),
      toonMat('#8D5B4C'),
      trunkCount,
    );
    const crownInst = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(0.68, 0),
      toonMat('#FFFFFF'),
      trunkCount,
    );
    const treeGreens = ['#38B000', '#51CF66', '#40C057', '#2B9348'];
    for (let i = 0; i < trunkCount; i++) {
      const seed = (i * 29 + 7) % 50;
      const x = -((trunkCount - 1) * 5.5) * 0.5 + i * 5.5 + (seed % 3) * 0.45;
      const z = zOffset + 2.45 + (seed % 2) * 0.35;
      const s = 0.85 + (seed % 4) * 0.14;
      dummy.position.set(x, baseY + 0.57 * s, z);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, baseY + 1.48 * s, z);
      dummy.scale.set(s * 1.1, s * 0.95, s * 0.95);
      dummy.updateMatrix();
      crownInst.setMatrixAt(i, dummy.matrix);
      cTmp.set(treeGreens[i % treeGreens.length]);
      crownInst.setColorAt(i, cTmp);
    }
    trunkInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    crownInst.computeBoundingSphere();
    cityGroup.add(trunkInst, crownInst);
  }

  // Optional far perimeter asphalt avenue right in front of the skyline
  if (opts.includeRoadStrip) {
    addProperRoad(cityGroup, {
      width: spanX * 0.95,
      depth: 4.4,
      y: baseY,
      z: zOffset + 4.8,
      addSidewalks: true,
      addCurbs: true,
      addStreetlamps: true,
      lampSpacing: 11,
      addZebraCrossing: false,
      addManholes: false,
    });
  }

  parent.add(cityGroup);
  return clouds;
}

export interface ProperRoadOptions {
  width?: number;
  depth?: number;
  y?: number;
  z?: number;
  x?: number;
  addSidewalks?: boolean;
  addCurbs?: boolean;
  addLaneDashes?: boolean;
  addZebraCrossing?: boolean;
  zebraX?: number;
  addManholes?: boolean;
  addStreetlamps?: boolean;
  lampSpacing?: number;
  sidewalkDepth?: number;
}

/**
 * Adds a proper multi-layer urban asphalt road with crisp dashed center dividers,
 * double marigold shoulder lines, alternating yellow/black Dhaka curb blocks,
 * raised concrete sidewalks, manhole covers, zebra crossings, and streetlamps.
 */
export function addProperRoad(
  parent: THREE.Group,
  opts: ProperRoadOptions = {},
): THREE.Group {
  const width = opts.width ?? 44;
  const depth = opts.depth ?? 6.8;
  const y = opts.y ?? 0;
  const z = opts.z ?? 0;
  const x = opts.x ?? 0;
  const swDepth = opts.sidewalkDepth ?? 2.2;

  const roadGroup = new THREE.Group();
  roadGroup.name = 'proper_urban_road';
  roadGroup.position.set(x, y, z);

  // Asphalt roadbed
  const roadMat = new THREE.MeshToonMaterial({
    map: getAsphaltTexture(),
    gradientMap: getToonGradientMap(),
  });
  const asphalt = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.36, depth),
    roadMat,
  );
  asphalt.position.set(0, -0.18, 0);
  roadGroup.add(asphalt);

  // Shoulder stripes (marigold yellow)
  const shoulderMat = flatMat('#FFD166', { polygonOffset: true });
  for (const side of [-1, 1]) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.02, 0.14),
      shoulderMat,
    );
    line.position.set(0, 0.015, side * (depth * 0.5 - 0.38));
    roadGroup.add(line);
  }

  // Crisp dashed white center lane markings (InstancedMesh)
  if (opts.addLaneDashes !== false) {
    const dashStep = 2.6;
    const dashCount = Math.floor((width - 2) / dashStep);
    const dashGeo = new THREE.BoxGeometry(1.35, 0.02, 0.16);
    const dashInst = new THREE.InstancedMesh(
      dashGeo,
      flatMat('#FFFFFF', { polygonOffset: true }),
      dashCount,
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < dashCount; i++) {
      dummy.position.set(-((dashCount - 1) * dashStep) * 0.5 + i * dashStep, 0.018, 0);
      dummy.updateMatrix();
      dashInst.setMatrixAt(i, dummy.matrix);
    }
    dashInst.instanceMatrix.needsUpdate = true;
    dashInst.computeBoundingSphere();
    roadGroup.add(dashInst);
  }

  // Optional zebra crossing
  if (opts.addZebraCrossing) {
    const zx = opts.zebraX ?? 2.8;
    const barCount = Math.max(4, Math.floor((depth - 1.2) / 0.72));
    const barGeo = new THREE.BoxGeometry(2.1, 0.025, 0.36);
    const zebraInst = new THREE.InstancedMesh(
      barGeo,
      flatMat('#F8F9FA', { polygonOffset: true }),
      barCount,
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < barCount; i++) {
      dummy.position.set(zx, 0.02, -((barCount - 1) * 0.72) * 0.5 + i * 0.72);
      dummy.updateMatrix();
      zebraInst.setMatrixAt(i, dummy.matrix);
    }
    zebraInst.instanceMatrix.needsUpdate = true;
    zebraInst.computeBoundingSphere();
    roadGroup.add(zebraInst);
  }

  // Optional manhole covers
  if (opts.addManholes !== false) {
    const mhMat = toonMat('#2B3642');
    const mhRim = toonMat('#6C7A89');
    for (const mx of [-width * 0.22, width * 0.14]) {
      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.44, 0.04, 16),
        mhRim,
      );
      rim.position.set(mx, 0.02, depth * 0.2);
      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.35, 0.05, 16),
        mhMat,
      );
      lid.position.set(mx, 0.025, depth * 0.2);
      roadGroup.add(rim, lid);
    }
  }

  // Raised concrete sidewalks
  if (opts.addSidewalks !== false) {
    const swMat = toonMat('#EFE5CF');
    const swFar = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.26, swDepth),
      swMat,
    );
    swFar.position.set(0, 0.09, -(depth * 0.5 + swDepth * 0.5));
    const swNear = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.26, swDepth),
      swMat,
    );
    swNear.position.set(0, 0.09, depth * 0.5 + swDepth * 0.5);
    roadGroup.add(swFar, swNear);
  }

  // Alternating yellow & dark-slate Dhaka curb blocks along both road edges
  if (opts.addCurbs !== false) {
    const curbLen = 1.1;
    const perSide = Math.floor(width / curbLen);
    const curbGeo = new THREE.BoxGeometry(curbLen - 0.03, 0.22, 0.24);
    const curbInst = new THREE.InstancedMesh(
      curbGeo,
      toonMat('#FFFFFF'),
      perSide * 2,
    );
    const dummy = new THREE.Object3D();
    const cTmp = new THREE.Color();
    let idx = 0;
    for (const side of [-1, 1]) {
      const cz = side * (depth * 0.5 + 0.06);
      for (let i = 0; i < perSide; i++) {
        dummy.position.set(-((perSide - 1) * curbLen) * 0.5 + i * curbLen, 0.11, cz);
        dummy.updateMatrix();
        curbInst.setMatrixAt(idx, dummy.matrix);
        cTmp.set(i % 2 === 0 ? '#FFD166' : '#263849');
        curbInst.setColorAt(idx, cTmp);
        idx++;
      }
    }
    curbInst.instanceMatrix.needsUpdate = true;
    if (curbInst.instanceColor) curbInst.instanceColor.needsUpdate = true;
    curbInst.computeBoundingSphere();
    roadGroup.add(curbInst);
  }

  // Crisp flat-vector streetlamps along the far sidewalk
  if (opts.addStreetlamps) {
    const spacing = opts.lampSpacing ?? 9.5;
    const lampCount = Math.max(2, Math.floor((width - 4) / spacing));
    const poleMat = toonMat('#1D3557');
    const bulbMat = flatMat('#FFF3B0');
    const lampZ = -(depth * 0.5 + 0.45);

    for (let i = 0; i < lampCount; i++) {
      const lx = -((lampCount - 1) * spacing) * 0.5 + i * spacing;
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.09, 3.8, 8),
        poleMat,
      );
      pole.position.set(lx, 1.9, lampZ);

      const arm = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.08, 0.85),
        poleMat,
      );
      arm.position.set(lx, 3.8, lampZ + 0.35);

      const head = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.1, 0.4),
        poleMat,
      );
      head.position.set(lx, 3.74, lampZ + 0.72);

      const bulb = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.06, 0.3),
        bulbMat,
      );
      bulb.position.set(lx, 3.68, lampZ + 0.72);

      roadGroup.add(pole, arm, head, bulb);
    }
  }

  parent.add(roadGroup);
  return roadGroup;
}

export function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (const m of mats) {
        if (m) m.dispose();
      }
    }
  });
}
