import * as THREE from 'three';
import { flatMat, getToonGradientMap, toonMat } from '../materials';
import { _color, _dummy } from './types';

export type SkyMood =
  | 'morning'
  | 'midday'
  | 'breezy'
  | 'golden'
  | 'misty'
  | 'dusk_biogas'
  | 'finale';

export type FieldSeason = 'emerald' | 'harvest' | 'mixed' | 'lush' | 'cool';

interface SkyPalette {
  zenith: string;
  midHigh: string;
  midLow: string;
  horizon: string;
  fog: string;
  sunCore: string;
  sunHalo: string;
  sunPos: [number, number, number];
  sunRadius: number;
  cloudPrimary: string;
  cloudSecondary: string;
  cloudShadow: string;
  cirrusColor: string;
  birds: boolean;
}

const SKY_PALETTES: Record<SkyMood, SkyPalette> = {
  morning: {
    zenith: '#4A9EE6',
    midHigh: '#79C0F7',
    midLow: '#B8E2FC',
    horizon: '#FFF0CE',
    fog: '#DDF1F6',
    sunCore: '#FFF3B0',
    sunHalo: '#FFD670',
    sunPos: [14, 15, -62],
    sunRadius: 4.4,
    cloudPrimary: '#FFFDF7',
    cloudSecondary: '#FFEED9',
    cloudShadow: '#D7E6F5',
    cirrusColor: '#FFFFFF',
    birds: true,
  },
  midday: {
    zenith: '#2E8FE0',
    midHigh: '#5DB5F5',
    midLow: '#9DD5FC',
    horizon: '#DDF3FF',
    fog: '#C5ECFF',
    sunCore: '#FFF7C2',
    sunHalo: '#FFE066',
    sunPos: [-16, 26, -64],
    sunRadius: 4.1,
    cloudPrimary: '#FFFFFF',
    cloudSecondary: '#F2F9FF',
    cloudShadow: '#CBE3F7',
    cirrusColor: '#F5FBFF',
    birds: false,
  },
  breezy: {
    zenith: '#3A9DE0',
    midHigh: '#6AC4F7',
    midLow: '#AEE4FB',
    horizon: '#E6F7F2',
    fog: '#CCF0F2',
    sunCore: '#FFF5B8',
    sunHalo: '#FFE27A',
    sunPos: [-22, 19, -62],
    sunRadius: 4.0,
    cloudPrimary: '#FFFFFF',
    cloudSecondary: '#EBF8FC',
    cloudShadow: '#C2DFF0',
    cirrusColor: '#F2FBFF',
    birds: true,
  },
  golden: {
    zenith: '#4F84C4',
    midHigh: '#8AA7D6',
    midLow: '#F5C491',
    horizon: '#FFE4A8',
    fog: '#F5DEC0',
    sunCore: '#FFF4C2',
    sunHalo: '#FFBE6B',
    sunPos: [20, 11.5, -64],
    sunRadius: 5.2,
    cloudPrimary: '#FFF7E8',
    cloudSecondary: '#FFE2BC',
    cloudShadow: '#E6B8A2',
    cirrusColor: '#FFEAD1',
    birds: true,
  },
  misty: {
    zenith: '#64A9D4',
    midHigh: '#8FC4E3',
    midLow: '#C3E1F0',
    horizon: '#E8F3F5',
    fog: '#D4E9F0',
    sunCore: '#FFFCE0',
    sunHalo: '#E6F2D9',
    sunPos: [10, 20, -64],
    sunRadius: 4.8,
    cloudPrimary: '#F7FBFD',
    cloudSecondary: '#E6F1F7',
    cloudShadow: '#C7DAE6',
    cirrusColor: '#F0F7FA',
    birds: false,
  },
  dusk_biogas: {
    zenith: '#264E7A',
    midHigh: '#4674A6',
    midLow: '#799DC2',
    horizon: '#E3B998',
    fog: '#89A8C4',
    sunCore: '#FFE09E',
    sunHalo: '#F5A978',
    sunPos: [-18, 12.5, -64],
    sunRadius: 4.6,
    cloudPrimary: '#F2DFD3',
    cloudSecondary: '#D6C4CF',
    cloudShadow: '#8899B8',
    cirrusColor: '#FCE8D5',
    birds: false,
  },
  finale: {
    zenith: '#2F95E6',
    midHigh: '#63BDF7',
    midLow: '#AEE1FA',
    horizon: '#FFF0C2',
    fog: '#D5EEFA',
    sunCore: '#FFF6B8',
    sunHalo: '#FFD166',
    sunPos: [22, 22, -68],
    sunRadius: 5.0,
    cloudPrimary: '#FFFFFF',
    cloudSecondary: '#FFF4DE',
    cloudShadow: '#CEE2F5',
    cirrusColor: '#FFFFFF',
    birds: true,
  },
};

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const skyTextureCache = new Map<SkyMood, THREE.CanvasTexture>();
const cropTextureCache = new Map<string, THREE.CanvasTexture>();

function getSkyGradientTexture(mood: SkyMood): THREE.CanvasTexture {
  const cached = skyTextureCache.get(mood);
  if (cached) return cached;

  const p = SKY_PALETTES[mood];
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  // Sphere UV: top = y=0 (zenith), equator = y=256 (horizon)
  grad.addColorStop(0.0, p.zenith);
  grad.addColorStop(0.24, p.midHigh);
  grad.addColorStop(0.41, p.midLow);
  grad.addColorStop(0.505, p.horizon);
  grad.addColorStop(0.58, p.fog);
  grad.addColorStop(1.0, p.fog);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);

  // Subtle flat-vector atmospheric sky ribbon near horizon
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(0, 224, 64, 14);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(0, 198, 64, 10);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  skyTextureCache.set(mood, tex);
  return tex;
}

function getCropRowTexture(baseHex: string, stripeHex: string): THREE.CanvasTexture {
  const key = `${baseHex}_${stripeHex}`;
  const cached = cropTextureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = stripeHex;
  for (let y = 0; y < 256; y += 16) {
    ctx.fillRect(0, y, 256, 7);
  }

  // Subtle tonal patches so flat rice fields look richly textured
  ctx.fillStyle = 'rgba(255, 255, 220, 0.08)';
  for (let i = 0; i < 18; i++) {
    const x = (i * 67) % 240;
    const y = (i * 43) % 240;
    ctx.fillRect(x, y, 26, 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  cropTextureCache.set(key, tex);
  return tex;
}

type CloudKind = 'cumulus' | 'wide_fair' | 'cirrus' | 'distant_bank';

function buildCloudCluster(
  kind: CloudKind,
  primaryHex: string,
  shadowHex: string,
  cirrusHex: string,
): THREE.Group {
  const g = new THREE.Group();
  const topMat = flatMat(primaryHex);
  const shMat = flatMat(shadowHex);

  if (kind === 'cumulus') {
    const puffs: [number, number, number, number][] = [
      [-1.5, -0.1, 0, 0.92],
      [-0.65, 0.35, 0.1, 1.15],
      [0.35, 0.65, 0, 1.35],
      [1.25, 0.15, -0.05, 1.05],
      [1.95, -0.18, 0, 0.78],
    ];
    for (const [x, y, z, r] of puffs) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), topMat);
      m.position.set(x, y, z);
      g.add(m);
    }
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.72, 1.05), shMat);
    base.position.set(0.18, -0.52, -0.05);
    g.add(base);
  } else if (kind === 'wide_fair') {
    const puffs: [number, number, number, number][] = [
      [-2.3, -0.15, 0, 0.72],
      [-1.3, 0.18, 0.05, 0.95],
      [-0.1, 0.28, 0, 1.08],
      [1.05, 0.12, -0.04, 0.92],
      [2.15, -0.14, 0, 0.72],
    ];
    for (const [x, y, z, r] of puffs) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), topMat);
      m.scale.set(1.22, 0.76, 0.65);
      m.position.set(x, y, z);
      g.add(m);
    }
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.44, 0.8), shMat);
    base.position.set(-0.05, -0.4, -0.05);
    g.add(base);
  } else if (kind === 'cirrus') {
    const wispMat = flatMat(cirrusHex, { transparent: true, opacity: 0.72 });
    const s1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 3.8, 4, 8), wispMat);
    s1.rotation.z = Math.PI / 2;
    s1.scale.set(1, 1, 0.3);
    const s2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 2.6, 4, 8), wispMat);
    s2.rotation.z = Math.PI / 2 - 0.05;
    s2.position.set(1.25, 0.28, -0.1);
    s2.scale.set(1, 1, 0.3);
    const s3 = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 1.8, 4, 8), wispMat);
    s3.rotation.z = Math.PI / 2 + 0.04;
    s3.position.set(-1.35, -0.22, 0.05);
    s3.scale.set(1, 1, 0.3);
    g.add(s1, s2, s3);
  } else {
    // distant_bank: low flat atmospheric horizon ribbon cloud
    const bankMat = flatMat(primaryHex, { transparent: true, opacity: 0.82 });
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.56, 0.5), bankMat);
    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 8), bankMat);
    b2.scale.set(2.2, 0.65, 0.5);
    b2.position.set(-1.4, 0.35, 0);
    const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.72, 10, 8), bankMat);
    b3.scale.set(1.9, 0.6, 0.5);
    b3.position.set(1.6, 0.28, 0);
    g.add(b1, b2, b3);
  }

  return g;
}

export interface SkyController {
  skyColor: THREE.Color;
  fogColor: THREE.Color;
  update: (globalTime: number) => void;
}

interface CloudTrack {
  group: THREE.Group;
  baseX: number;
  baseY: number;
  speed: number;
  span: number;
  bobAmp: number;
  phase: number;
}

/**
 * Adds a smooth gradient sky dome, layered halo sun, diverse cloud formations,
 * and optional distant flying village birds tailored per shot mood.
 */
export function addVariedSkyAndClouds(
  parent: THREE.Group,
  mood: SkyMood,
  seed = 1,
): SkyController {
  const p = SKY_PALETTES[mood];
  const rand = seededRandom(seed * 997 + mood.length * 131);

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(165, 28, 18),
    new THREE.MeshBasicMaterial({
      map: getSkyGradientTexture(mood),
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    }),
  );
  skyDome.name = `sky_dome_${mood}`;
  parent.add(skyDome);

  // Sun disc + concentric soft vector halos
  const [sx, sy, sz] = p.sunPos;
  const sunGroup = new THREE.Group();
  sunGroup.position.set(sx, sy, sz);
  const outerHalo = new THREE.Mesh(
    new THREE.CircleGeometry(p.sunRadius * 2.25, 32),
    flatMat(p.sunHalo, { transparent: true, opacity: 0.16, depthWrite: false }),
  );
  outerHalo.position.z = -0.2;
  const innerHalo = new THREE.Mesh(
    new THREE.CircleGeometry(p.sunRadius * 1.48, 32),
    flatMat(p.sunHalo, { transparent: true, opacity: 0.34, depthWrite: false }),
  );
  innerHalo.position.z = -0.1;
  const core = new THREE.Mesh(
    new THREE.CircleGeometry(p.sunRadius, 32),
    flatMat(p.sunCore, { depthWrite: false }),
  );
  (outerHalo.material as THREE.MeshBasicMaterial).fog = false;
  (innerHalo.material as THREE.MeshBasicMaterial).fog = false;
  (core.material as THREE.MeshBasicMaterial).fog = false;
  sunGroup.add(outerHalo, innerHalo, core);
  sunGroup.lookAt(0, sy * 0.45, 0);
  parent.add(sunGroup);

  // Diverse cloud tracks arranged across multiple depth bands & altitudes
  const cloudTracks: CloudTrack[] = [];
  const specs: {
    kind: CloudKind;
    x: number;
    y: number;
    z: number;
    scale: number;
    speed: number;
    tint: string;
  }[] = [
    { kind: 'cumulus', x: -24 + rand() * 5, y: 18 + rand() * 4, z: -56, scale: 2.35 + rand() * 0.5, speed: 0.62, tint: p.cloudPrimary },
    { kind: 'wide_fair', x: 2 + rand() * 6, y: 22 + rand() * 4, z: -62, scale: 2.6 + rand() * 0.55, speed: 0.44, tint: p.cloudSecondary },
    { kind: 'cumulus', x: 26 + rand() * 4, y: 16 + rand() * 3.5, z: -52, scale: 2.0 + rand() * 0.45, speed: 0.72, tint: p.cloudPrimary },
    { kind: 'cirrus', x: -12 + rand() * 10, y: 29 + rand() * 4, z: -66, scale: 2.8 + rand() * 0.8, speed: 0.28, tint: p.cloudPrimary },
    { kind: 'cirrus', x: 18 + rand() * 8, y: 27 + rand() * 4, z: -64, scale: 2.5 + rand() * 0.7, speed: 0.34, tint: p.cloudSecondary },
    { kind: 'distant_bank', x: -32 + rand() * 8, y: 8.2 + rand() * 1.4, z: -76, scale: 3.1 + rand() * 0.8, speed: 0.2, tint: p.cloudSecondary },
    { kind: 'distant_bank', x: 16 + rand() * 8, y: 9.0 + rand() * 1.5, z: -78, scale: 2.9 + rand() * 0.75, speed: 0.22, tint: p.cloudPrimary },
    { kind: 'wide_fair', x: -40 + rand() * 6, y: 14.5 + rand() * 2.5, z: -58, scale: 1.85 + rand() * 0.45, speed: 0.55, tint: p.cloudSecondary },
  ];

  // Slightly vary composition per mood
  const activeSpecs =
    mood === 'dusk_biogas'
      ? specs.slice(0, 6)
      : mood === 'misty'
        ? specs.slice(1)
        : specs;

  for (let i = 0; i < activeSpecs.length; i++) {
    const sp = activeSpecs[i];
    const cg = buildCloudCluster(sp.kind, sp.tint, p.cloudShadow, p.cirrusColor);
    cg.scale.set(sp.scale, sp.scale * (0.86 + rand() * 0.18), sp.scale * 0.55);
    cg.position.set(sp.x, sp.y, sp.z);
    // Keep clouds crisp and un-fogged against the gradient sky
    cg.traverse((obj) => {
      const m = (obj as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
      if (m) m.fog = false;
    });
    parent.add(cg);
    cloudTracks.push({
      group: cg,
      baseX: sp.x,
      baseY: sp.y,
      speed: sp.speed * (mood === 'breezy' ? 1.55 : 1.0),
      span: 108,
      bobAmp: sp.kind === 'cirrus' ? 0.08 : 0.22,
      phase: i * 1.37 + rand() * 3,
    });
  }

  // Optional tiny distant flying birds (classic rural Bangladesh skyline touch)
  const birds: { grp: THREE.Group; l: THREE.Mesh; r: THREE.Mesh; x: number; y: number; z: number; sp: number; ph: number }[] = [];
  if (p.birds) {
    const birdMat = flatMat(mood === 'golden' ? '#5C4033' : '#2C3E50');
    birdMat.fog = false;
    const wingGeo = new THREE.BoxGeometry(0.46, 0.06, 0.08);
    for (let i = 0; i < 5; i++) {
      const bg = new THREE.Group();
      const wl = new THREE.Mesh(wingGeo, birdMat);
      wl.position.x = -0.2;
      const wr = new THREE.Mesh(wingGeo, birdMat);
      wr.position.x = 0.2;
      bg.add(wl, wr);
      const bx = -14 + i * 2.1 + rand() * 1.2;
      const by = 13.5 + rand() * 4.5;
      const bz = -44 - rand() * 10;
      bg.position.set(bx, by, bz);
      bg.scale.setScalar(0.85 + rand() * 0.55);
      parent.add(bg);
      birds.push({
        grp: bg,
        l: wl,
        r: wr,
        x: bx,
        y: by,
        z: bz,
        sp: 1.6 + rand() * 0.9,
        ph: i * 1.25,
      });
    }
  }

  return {
    skyColor: new THREE.Color(p.midLow),
    fogColor: new THREE.Color(p.fog),
    update(globalTime: number) {
      for (const ct of cloudTracks) {
        const half = ct.span * 0.5;
        let x = ct.baseX + globalTime * ct.speed;
        x = ((((x + half) % ct.span) + ct.span) % ct.span) - half;
        ct.group.position.x = x;
        ct.group.position.y = ct.baseY + Math.sin(globalTime * 0.5 + ct.phase) * ct.bobAmp;
      }
      for (const b of birds) {
        const span = 64;
        const x = ((((b.x + globalTime * b.sp + span * 0.5) % span) + span) % span) - span * 0.5;
        const flap = Math.sin(globalTime * 7.5 + b.ph) * 0.52;
        b.grp.position.set(x, b.y + Math.sin(globalTime * 1.8 + b.ph) * 0.35, b.z);
        b.l.rotation.z = flap;
        b.r.rotation.z = -flap;
      }
    },
  };
}

function createDistantVillageHut(
  wallHex: string,
  roofHex: string,
  roofType: 'gable' | 'hip' | 'tin_shed',
  scale = 1.0,
): THREE.Group {
  const g = new THREE.Group();
  const w = 3.8;
  const h = 1.9;
  const d = 2.6;

  // Raised mud plinth
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.65, 0.28, d + 0.65),
    toonMat('#B89A74'),
  );
  plinth.position.y = 0.14;
  g.add(plinth);

  const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toonMat(wallHex));
  wall.position.y = 0.28 + h * 0.5;
  g.add(wall);

  if (roofType === 'gable') {
    const shape = new THREE.Shape();
    shape.moveTo(-d * 0.5 - 0.55, 0);
    shape.lineTo(0, 1.55);
    shape.lineTo(d * 0.5 + 0.55, 0);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: w + 0.65, bevelEnabled: false });
    geo.translate(0, 0, -(w + 0.65) * 0.5);
    geo.rotateY(Math.PI / 2);
    const roof = new THREE.Mesh(geo, toonMat(roofHex));
    roof.position.y = 0.26 + h;
    g.add(roof);
  } else if (roofType === 'hip') {
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(2.95, 1.48, 4),
      toonMat(roofHex),
    );
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.22, 1, 0.88);
    roof.position.y = 0.28 + h + 0.72;
    g.add(roof);
  } else {
    // Classic slanted tin-roof cottage (chala ghar)
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.75, 0.16, d + 1.05),
      toonMat(roofHex),
    );
    roof.rotation.x = 0.22;
    roof.position.set(0, 0.28 + h + 0.22, 0.12);
    g.add(roof);
  }

  // Recessed doorway + two simple village windows
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.25, 0.08),
    flatMat('#543825'),
  );
  door.position.set(0, 0.28 + 0.625, d * 0.5 + 0.03);
  g.add(door);

  const winMat = flatMat('#6B8FA3');
  for (const wx of [-1.18, 1.18]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.48, 0.08), winMat);
    win.position.set(wx, 0.28 + 1.12, d * 0.5 + 0.03);
    g.add(win);
  }

  g.scale.setScalar(scale);
  return g;
}

function createDistantPalmTree(height = 5.4, tint = '#3E8A4F'): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = toonMat('#856343');
  const frondMat = toonMat(tint, { side: THREE.DoubleSide });

  const segs = 4;
  let cy = 0;
  let cx = 0;
  for (let i = 0; i < segs; i++) {
    const sh = height / segs;
    const rTop = 0.11 - i * 0.015;
    const rBot = 0.15 - i * 0.016;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, sh + 0.1, 6), trunkMat);
    const tilt = 0.06 + i * 0.03;
    seg.position.set(cx, cy + sh * 0.5, 0);
    seg.rotation.z = -tilt;
    g.add(seg);
    cy += sh;
    cx += Math.sin(tilt) * sh;
  }

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.position.set(cx, cy, 0);
    pivot.rotation.y = ang;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.25, 4), frondMat);
    frond.rotation.x = 1.28;
    frond.position.set(0, 0.12, 1.05);
    frond.scale.set(1, 1, 0.25);
    pivot.add(frond);
    g.add(pivot);
  }
  return g;
}

function createDistantCanopyTree(
  crownColor: string,
  crownColor2: string,
  scale = 1.0,
): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 2.2, 7),
    toonMat('#7D593D'),
  );
  trunk.position.y = 1.1;
  g.add(trunk);

  const m1 = toonMat(crownColor);
  const m2 = toonMat(crownColor2);
  const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.55, 1), m1);
  c1.scale.set(1.22, 0.88, 1.08);
  c1.position.set(0, 2.95, 0);
  const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 1), m2);
  c2.position.set(-1.05, 2.55, 0.3);
  const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 1), m2);
  c3.position.set(1.05, 2.6, -0.25);
  g.add(c1, c2, c3);
  g.scale.setScalar(scale);
  return g;
}

export interface RiceFieldOptions {
  season?: FieldSeason;
  innerColor?: string;
  innerRadius?: number;
  baseY?: number;
  seed?: number;
  /** Keep front foreground z > clipFrontZ clear (e.g. for underground biogas cutaway diorama). */
  clipFrontZ?: number;
  /** Distance range for village hut clusters behind the fields */
  villageMinRadius?: number;
  villageMaxRadius?: number;
  clusterCount?: number;
  showCanal?: boolean;
}

/**
 * Adds wide plain rice & crop fields stretching to the horizon (zero giant round hills),
 * divided by subtle earthen bunds (আল), irrigation water strips, and distant clusters of
 * village hut-style houses and mango/banyan/palm trees.
 */
export function addRiceFieldAndVillageHorizon(
  root: THREE.Group,
  opts: RiceFieldOptions = {},
): THREE.Group {
  const season = opts.season ?? 'mixed';
  const baseY = opts.baseY ?? -0.025;
  const rand = seededRandom((opts.seed ?? 11) * 733 + 17);
  const clipFrontZ = opts.clipFrontZ;

  const envGroup = new THREE.Group();
  envGroup.name = 'rural_rice_field_horizon';

  // Season palettes for authentic Bangladesh crop plains
  const palettes: Record<FieldSeason, { base: string; stripes: [string, string][] }> = {
    emerald: {
      base: '#68B34C',
      stripes: [
        ['#5BA843', '#76C255'],
        ['#6FC04F', '#86CF5E'],
        ['#4F9A40', '#67B350'],
        ['#87C955', '#A3D966'],
      ],
    },
    harvest: {
      base: '#9CC253',
      stripes: [
        ['#DEC152', '#EDD46E'],
        ['#C9AD45', '#DFC45B'],
        ['#8EC450', '#A8D462'],
        ['#73B54B', '#8BC65A'],
      ],
    },
    mixed: {
      base: '#71B850',
      stripes: [
        ['#5FAF47', '#79C757'],
        ['#83C856', '#9DD968'],
        ['#D6BE52', '#E8D26B'],
        ['#549F44', '#6CB554'],
        ['#A2CD5A', '#BAE06E'],
      ],
    },
    lush: {
      base: '#5EA845',
      stripes: [
        ['#4D9A3D', '#66B54F'],
        ['#62B249', '#7CC85B'],
        ['#76BF51', '#92D465'],
        ['#3F8A3A', '#56A44B'],
      ],
    },
    cool: {
      base: '#61A666',
      stripes: [
        ['#579E61', '#70B576'],
        ['#6CB06B', '#87C47E'],
        ['#B3BA68', '#C9CF7E'],
        ['#4D915E', '#65A970'],
      ],
    },
  };

  const pal = palettes[season];
  const planeWidth = 220;
  const planeDepth = clipFrontZ !== undefined ? 110 : 220;
  const planeCenterZ = clipFrontZ !== undefined ? clipFrontZ - planeDepth * 0.5 : -10;

  // Main continuous flat rice plain stretching into atmospheric fog
  const mainGround = new THREE.Mesh(
    new THREE.PlaneGeometry(planeWidth, planeDepth),
    toonMat(pal.base),
  );
  mainGround.rotation.x = -Math.PI / 2;
  mainGround.position.set(0, baseY, planeCenterZ);
  envGroup.add(mainGround);

  // Subtle patchwork rectangular rice/crop plots with crisp row textures & earthen bunds
  const bundMat = toonMat('#8C7A4D', { polygonOffset: true });
  const cellW = 14.5;
  const cellD = 11.5;
  const maxCol = 5;
  const startZ = clipFrontZ !== undefined ? clipFrontZ - 6.5 : -8.5;
  const rows = 8;

  for (let r = 0; r < rows; r++) {
    const pz = startZ - r * cellD;
    for (let c = -maxCol; c <= maxCol; c++) {
      // Leave central foreground stage clear for the hero scene when not clipped
      if (clipFrontZ === undefined && Math.abs(c) <= 0 && r === 0) continue;

      const px = c * cellW + (r % 2 === 0 ? 0 : cellW * 0.32);
      const [cBase, cStripe] = pal.stripes[Math.floor(rand() * pal.stripes.length)];
      const tileMat = new THREE.MeshToonMaterial({
        map: getCropRowTexture(cBase, cStripe),
        gradientMap: getToonGradientMap(),
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const plot = new THREE.Mesh(
        new THREE.PlaneGeometry(cellW - 0.55, cellD - 0.55),
        tileMat,
      );
      plot.rotation.x = -Math.PI / 2;
      plot.position.set(px, baseY + 0.012 + (r % 2) * 0.002, pz);
      envGroup.add(plot);

      // Horizontal earthen bund (আল) separating paddy plots
      if (Math.abs(px) < 58 && pz < -5.5) {
        const bund = new THREE.Mesh(
          new THREE.BoxGeometry(cellW + 0.1, 0.06, 0.44),
          bundMat,
        );
        bund.position.set(px, baseY + 0.028, pz + cellD * 0.5);
        envGroup.add(bund);
      }
    }
  }

  // Optional flanking plain rice fields on left/right so wide pans never look bare
  if (clipFrontZ === undefined) {
    for (const side of [-1, 1]) {
      for (let r = 0; r < 3; r++) {
        const [cBase, cStripe] = pal.stripes[(r + (side > 0 ? 1 : 2)) % pal.stripes.length];
        const sideMat = new THREE.MeshToonMaterial({
          map: getCropRowTexture(cBase, cStripe),
          gradientMap: getToonGradientMap(),
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        });
        const p = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), sideMat);
        p.rotation.x = -Math.PI / 2;
        p.position.set(side * (16 + r * 3), baseY + 0.014, 4 - r * 8);
        envGroup.add(p);
      }
    }
  }

  // Subtle flat-vector irrigation canal gleaming across the mid rice plain
  if (opts.showCanal !== false) {
    const canalZ = clipFrontZ !== undefined ? clipFrontZ - 14.5 : -20.5;
    const canal = new THREE.Mesh(
      new THREE.PlaneGeometry(130, 1.85),
      flatMat('#72CBE6', { polygonOffset: true }),
    );
    canal.rotation.x = -Math.PI / 2;
    canal.position.set(0, baseY + 0.022, canalZ);
    envGroup.add(canal);

    const bankGeo = new THREE.BoxGeometry(130, 0.08, 0.42);
    for (const s of [-1, 1]) {
      const bank = new THREE.Mesh(bankGeo, bundMat);
      bank.position.set(0, baseY + 0.032, canalZ + s * 1.05);
      envGroup.add(bank);
    }
  }

  // Optional inner courtyard / earth / grass staging circle
  if (opts.innerColor && clipFrontZ === undefined) {
    const yard = new THREE.Mesh(
      new THREE.CircleGeometry(opts.innerRadius ?? 6.4, 40),
      toonMat(opts.innerColor, { polygonOffset: true }),
    );
    yard.rotation.x = -Math.PI / 2;
    yard.position.y = baseY + 0.03;
    envGroup.add(yard);
  }

  // Distant village hut-style house clusters & trees along the far horizon rim
  const minR = opts.villageMinRadius ?? 30;
  const maxR = opts.villageMaxRadius ?? 48;
  const clusterCount = opts.clusterCount ?? 7;
  const hutWalls = ['#EEDDC2', '#DFC6A2', '#E5D2B5', '#D9CBB5', '#F0E3CC'];
  const hutRoofs = ['#C96C4A', '#B5894B', '#98ADB8', '#A87C44', '#C45B3F'];
  const roofTypes: ('gable' | 'hip' | 'tin_shed')[] = ['gable', 'hip', 'tin_shed'];
  const treeColors: [string, string][] = [
    ['#3D8C4E', '#53A65C'],
    ['#4A9E52', '#64B563'],
    ['#347B46', '#4A9656'],
    ['#549E4E', '#72BA5E'],
  ];

  const startAngle = -Math.PI * 0.88;
  const endAngle = -Math.PI * 0.12;
  for (let i = 0; i < clusterCount; i++) {
    const t = clusterCount === 1 ? 0.5 : i / (clusterCount - 1);
    const angle = startAngle + t * (endAngle - startAngle) + (rand() - 0.5) * 0.08;
    const dist = minR + rand() * (maxR - minR);
    const cx = Math.cos(angle) * dist;
    const cz = Math.sin(angle) * dist;
    if (clipFrontZ !== undefined && cz > clipFrontZ - 16) continue;

    const cluster = new THREE.Group();
    cluster.position.set(cx, baseY + 0.02, cz);
    cluster.rotation.y = -angle - Math.PI * 0.5 + (rand() - 0.5) * 0.35;

    // 2 to 3 village huts per distant homestead cluster
    const hutsInCluster = 2 + (rand() > 0.55 ? 1 : 0);
    for (let h = 0; h < hutsInCluster; h++) {
      const wallHex = hutWalls[Math.floor(rand() * hutWalls.length)];
      const roofHex = hutRoofs[Math.floor(rand() * hutRoofs.length)];
      const rt = roofTypes[Math.floor(rand() * roofTypes.length)];
      const hut = createDistantVillageHut(wallHex, roofHex, rt, 0.95 + rand() * 0.42);
      hut.position.set((h - (hutsInCluster - 1) * 0.5) * 5.2, 0, (rand() - 0.5) * 2.4);
      hut.rotation.y = (rand() - 0.5) * 0.38;
      cluster.add(hut);
    }

    // Surrounding mango/banyan rounded canopy trees
    const treeCount = 3 + Math.floor(rand() * 3);
    for (let k = 0; k < treeCount; k++) {
      const [c1, c2] = treeColors[Math.floor(rand() * treeColors.length)];
      const tree = createDistantCanopyTree(c1, c2, 0.95 + rand() * 0.65);
      const tx = (k - (treeCount - 1) * 0.5) * 4.4 + (rand() - 0.5) * 2.1;
      const tz = -2.2 - rand() * 4.2 + (k % 2 === 0 ? 1.8 : 0);
      tree.position.set(tx, 0, tz);
      cluster.add(tree);
    }

    // Tall palm / coconut trees rising delicately above the village huts
    const palmCount = 1 + (rand() > 0.35 ? 1 : 0);
    for (let m = 0; m < palmCount; m++) {
      const palm = createDistantPalmTree(6.0 + rand() * 2.8, treeColors[m % treeColors.length][0]);
      palm.position.set((m === 0 ? -1 : 1) * (4.8 + rand() * 2.5), 0, -1.0 - rand() * 2.8);
      cluster.add(palm);
    }

    envGroup.add(cluster);
  }

  // Scattered low treeline bushes bridging gaps along the far village edge
  const bushGeo = new THREE.DodecahedronGeometry(1.15, 0);
  const bushCount = 46;
  const bushInst = new THREE.InstancedMesh(bushGeo, toonMat('#FFFFFF'), bushCount);
  const bushPalette = ['#3D8D4D', '#4EA35A', '#317643', '#5CAE5E'];
  for (let i = 0; i < bushCount; i++) {
    const t = i / (bushCount - 1);
    const angle = -Math.PI * 0.96 + t * Math.PI * 0.92;
    const dist = maxR + 3 + rand() * 9;
    const bx = Math.cos(angle) * dist;
    const bz = Math.sin(angle) * dist;
    const s = 1.0 + rand() * 1.45;
    _dummy.position.set(bx, baseY + s * 0.58, bz);
    _dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    _dummy.scale.set(s * 1.45, s * 0.72, s * 1.05);
    _dummy.updateMatrix();
    bushInst.setMatrixAt(i, _dummy.matrix);
    _color.set(bushPalette[i % bushPalette.length]);
    bushInst.setColorAt(i, _color);
  }
  bushInst.instanceMatrix.needsUpdate = true;
  if (bushInst.instanceColor) bushInst.instanceColor.needsUpdate = true;
  bushInst.computeBoundingSphere();
  envGroup.add(bushInst);

  root.add(envGroup);
  return envGroup;
}

/**
 * Generates a detailed 7-blade curved, tapered multi-angle grass tuft BufferGeometry
 * with vertex-colored darker roots and brighter sunlit tips for crisp lineless flat-vector depth.
 */
export function createDetailedGrassTuftGeometry(
  blades = 7,
  minHeight = 0.24,
  maxHeight = 0.46,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const rand = seededRandom(4242 + blades * 17);
  let vertOffset = 0;
  const segs = 3;

  for (let b = 0; b < blades; b++) {
    const angle = (b / blades) * Math.PI * 2 + (rand() - 0.5) * 0.5;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const perpX = -sin;
    const perpZ = cos;

    const baseOffset = 0.015 + rand() * 0.05;
    const height = minHeight + rand() * (maxHeight - minHeight);
    const baseHalfW = 0.022 + rand() * 0.014;
    const arch = 0.08 + rand() * 0.14;

    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const y = height * t * (1 - t * 0.06);
      const out = baseOffset + arch * t * t;
      const halfW = baseHalfW * (1 - t * 0.92);

      // Root darker (0.64) -> tip bright sunlit (1.12)
      const shade = 0.64 + t * 0.48;

      if (s < segs) {
        const cx = cos * out;
        const cz = sin * out;
        positions.push(
          cx - perpX * halfW, y, cz - perpZ * halfW,
          cx + perpX * halfW, y, cz + perpZ * halfW,
        );
        colors.push(shade, shade, shade, shade, shade, shade);
      } else {
        // Pointed blade tip
        positions.push(cos * out, y, sin * out);
        colors.push(shade, shade, shade);
      }
    }

    for (let s = 0; s < segs - 1; s++) {
      const i0 = vertOffset + s * 2;
      const i1 = i0 + 1;
      const i2 = i0 + 2;
      const i3 = i0 + 3;
      indices.push(i0, i1, i2, i1, i3, i2);
    }
    const lastL = vertOffset + (segs - 1) * 2;
    const lastR = lastL + 1;
    const tip = lastR + 1;
    indices.push(lastL, lastR, tip);

    vertOffset += segs * 2 + 1;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a tall, lush arching multi-leaf Napier / Pakchong fodder clump geometry
 * (replaces crude 5-sided cones with graceful broad arching leaves & central stalks).
 */
export function createNapierClumpGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const rand = seededRandom(8181);
  let vertOffset = 0;
  const leaves = 9;
  const segs = 4;

  for (let l = 0; l < leaves; l++) {
    const angle = (l / leaves) * Math.PI * 2 + (rand() - 0.5) * 0.35;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const perpX = -sin;
    const perpZ = cos;

    const h = 1.45 + rand() * 0.95;
    const droop = 0.42 + rand() * 0.52;
    const maxW = 0.085 + rand() * 0.032;

    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const y = h * (t - 0.14 * t * t * t);
      const out = 0.04 + droop * t * t;
      const halfW = s < segs ? maxW * Math.sin(Math.max(0.18, (1 - t * 0.85) * Math.PI * 0.5)) : 0;
      const shade = 0.62 + t * 0.52;

      if (s < segs) {
        const cx = cos * out;
        const cz = sin * out;
        positions.push(
          cx - perpX * halfW, y, cz - perpZ * halfW,
          cx + perpX * halfW, y, cz + perpZ * halfW,
        );
        colors.push(shade, shade, shade, shade, shade, shade);
      } else {
        positions.push(cos * out, y, sin * out);
        colors.push(shade, shade, shade);
      }
    }

    for (let s = 0; s < segs - 1; s++) {
      const i0 = vertOffset + s * 2;
      indices.push(i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2);
    }
    const lastL = vertOffset + (segs - 1) * 2;
    indices.push(lastL, lastL + 1, lastL + 2);
    vertOffset += segs * 2 + 1;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export interface ExcludeRect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface ExcludeCircle {
  x: number;
  z: number;
  r: number;
}

export interface DetailedGrassOptions {
  count?: number;
  radiusMin?: number;
  radiusMax?: number;
  baseY?: number;
  seed?: number;
  scaleMin?: number;
  scaleMax?: number;
  excludeRects?: ExcludeRect[];
  excludeCircles?: ExcludeCircle[];
  zMin?: number;
  zMax?: number;
  xMin?: number;
  xMax?: number;
  wildflowers?: number;
}

export interface GrassController {
  group: THREE.Group;
  update: (globalTime: number) => void;
}

/**
 * Adds dense, multi-blade instanced grass tufts with natural green variation,
 * wildflower florets, exclusion zones (for concrete slabs/troughs), and gentle wind sway.
 */
export function addDetailedGrassField(
  root: THREE.Group,
  opts: DetailedGrassOptions = {},
): GrassController {
  const count = opts.count ?? 460;
  const rMin = opts.radiusMin ?? 0.6;
  const rMax = opts.radiusMax ?? 18.0;
  const baseY = opts.baseY ?? 0.0;
  const scaleMin = opts.scaleMin ?? 0.72;
  const scaleMax = opts.scaleMax ?? 1.52;
  const rand = seededRandom((opts.seed ?? 303) * 521 + count);

  const group = new THREE.Group();
  group.name = 'detailed_grass_field';

  const tuftGeo = createDetailedGrassTuftGeometry(7, 0.24, 0.48);
  const tuftMat = new THREE.MeshToonMaterial({
    color: '#FFFFFF',
    vertexColors: true,
    side: THREE.DoubleSide,
    gradientMap: getToonGradientMap(),
  });

  const palette = [
    '#3B8E42',
    '#4CA64D',
    '#60BC54',
    '#78C95B',
    '#91D468',
    '#2E7A3B',
  ];

  const placements: {
    x: number;
    z: number;
    sx: number;
    sy: number;
    rotY: number;
    phase: number;
  }[] = [];

  const isExcluded = (x: number, z: number): boolean => {
    if (opts.xMin !== undefined && x < opts.xMin) return true;
    if (opts.xMax !== undefined && x > opts.xMax) return true;
    if (opts.zMin !== undefined && z < opts.zMin) return true;
    if (opts.zMax !== undefined && z > opts.zMax) return true;
    if (opts.excludeRects) {
      for (const rect of opts.excludeRects) {
        if (x >= rect.minX && x <= rect.maxX && z >= rect.minZ && z <= rect.maxZ) {
          return true;
        }
      }
    }
    if (opts.excludeCircles) {
      for (const c of opts.excludeCircles) {
        const dx = x - c.x;
        const dz = z - c.z;
        if (dx * dx + dz * dz < c.r * c.r) return true;
      }
    }
    return false;
  };

  let attempts = 0;
  const maxAttempts = count * 8;
  while (placements.length < count && attempts < maxAttempts) {
    attempts++;
    // Bias slightly toward mid/foreground so hero frame reads lush and detailed
    const rad = rMin + Math.pow(rand(), 0.78) * (rMax - rMin);
    const theta = rand() * Math.PI * 2;
    const x = Math.cos(theta) * rad;
    const z = Math.sin(theta) * rad;
    if (isExcluded(x, z)) continue;

    const sx = scaleMin + rand() * (scaleMax - scaleMin);
    const sy = sx * (0.78 + rand() * 0.56);
    placements.push({
      x,
      z,
      sx,
      sy,
      rotY: rand() * Math.PI * 2,
      phase: x * 0.35 + z * 0.28 + rand() * 2.5,
    });
  }

  const grassInst = new THREE.InstancedMesh(tuftGeo, tuftMat, placements.length);
  grassInst.frustumCulled = false;

  for (let i = 0; i < placements.length; i++) {
    const pl = placements[i];
    _dummy.position.set(pl.x, baseY, pl.z);
    _dummy.rotation.set(0, pl.rotY, 0);
    _dummy.scale.set(pl.sx, pl.sy, pl.sx);
    _dummy.updateMatrix();
    grassInst.setMatrixAt(i, _dummy.matrix);
    _color.set(palette[Math.floor(rand() * palette.length)]);
    grassInst.setColorAt(i, _color);
  }
  grassInst.instanceMatrix.needsUpdate = true;
  if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
  grassInst.computeBoundingSphere();
  group.add(grassInst);

  // Subtle wildflower specks (yellow, white, soft daisy) matching glTF pasture flowers
  const flowerCount = opts.wildflowers ?? 42;
  if (flowerCount > 0 && placements.length > 10) {
    const flowerGeo = new THREE.DodecahedronGeometry(0.068, 0);
    flowerGeo.scale(1.2, 0.55, 1.2);
    const flowerInst = new THREE.InstancedMesh(
      flowerGeo,
      flatMat('#FFFFFF'),
      Math.min(flowerCount, placements.length),
    );
    const fPalette = ['#FFE066', '#FFFDF5', '#FFD166', '#F9E79F'];
    const actualCount = Math.min(flowerCount, placements.length);
    for (let i = 0; i < actualCount; i++) {
      const idx = Math.floor((i / actualCount) * placements.length);
      const pl = placements[idx];
      _dummy.position.set(
        pl.x + (rand() - 0.5) * 0.14,
        baseY + pl.sy * 0.28 + 0.04,
        pl.z + (rand() - 0.5) * 0.14,
      );
      _dummy.rotation.set(0, rand() * Math.PI, 0);
      _dummy.scale.setScalar(0.85 + rand() * 0.55);
      _dummy.updateMatrix();
      flowerInst.setMatrixAt(i, _dummy.matrix);
      _color.set(fPalette[i % fPalette.length]);
      flowerInst.setColorAt(i, _color);
    }
    flowerInst.instanceMatrix.needsUpdate = true;
    if (flowerInst.instanceColor) flowerInst.instanceColor.needsUpdate = true;
    flowerInst.computeBoundingSphere();
    group.add(flowerInst);
  }

  root.add(group);

  return {
    group,
    update(globalTime: number) {
      // Gentle travelling wind wave across grass blades
      for (let i = 0; i < placements.length; i++) {
        const pl = placements[i];
        const wave = Math.sin(globalTime * 2.1 + pl.phase) * 0.11;
        _dummy.position.set(pl.x, baseY, pl.z);
        _dummy.rotation.set(wave * 0.45, pl.rotY, wave);
        _dummy.scale.set(pl.sx, pl.sy, pl.sx);
        _dummy.updateMatrix();
        grassInst.setMatrixAt(i, _dummy.matrix);
      }
      grassInst.instanceMatrix.needsUpdate = true;
    },
  };
}
