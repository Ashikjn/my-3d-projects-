import * as THREE from 'three';
import {
  addContactShadow,
  flatMat,
  getToonGradientMap,
  toonMat,
} from '../three/materials';
import {
  createFlatCastCharacter,
  type AnimationClipId,
  type ExpressionId,
  type FlatCastCharacterController,
  type HandGestureId,
} from './villageManRig';

export interface AnimatedActor {
  root: THREE.Group;
  controller: FlatCastCharacterController;
  setPose: (
    anim: AnimationClipId,
    timeSec: number,
    expr?: ExpressionId,
    talking?: boolean,
    leftHand?: HandGestureId,
    rightHand?: HandGestureId,
  ) => void;
  dispose: () => void;
}

export function createFarmerActor(scale = 1.0): AnimatedActor {
  const controller = createFlatCastCharacter(4, {
    animation: 'explain',
    expression: 'grin',
    talking: true,
    wardrobe: {
      characterId: 'village-man',
      hairStyle: 'neat-part',
      facialHair: 'mustache',
      hasEyelashes: false,
      outfitStyle: 'village-panjabi',
      showShirt: true,
      showBelt: false,
      showPants: true,
      showShoes: true,
      topColor: '#F7F1E3',
      topAccentColor: '#1E6F6B',
      pantsColor: '#1E4E6E',
      beltColor: '#1E4E6E',
      shoeColor: '#6B442A',
      skinColor: '#C68256',
      hairColor: '#1C222D',
      eyewear: 'none',
      headwear: 'none',
      hasWatch: false,
      shadingMode: 'toon',
      showOutline: false,
    },
  });
  controller.root.scale.multiplyScalar(scale);

  return {
    root: controller.root,
    controller,
    setPose: (
      anim,
      timeSec,
      expr = 'smile',
      talking = false,
      leftHand = 'relaxed',
      rightHand = 'open',
    ) => {
      controller.play(anim, 0);
      controller.setExpression(expr);
      controller.setTalking(talking);
      controller.setHandGestures(leftHand, rightHand);
      controller.setTime(timeSec, 1 / 30);
    },
    dispose: () => controller.dispose(),
  };
}

export function createVetActor(scale = 1.0): AnimatedActor {
  const controller = createFlatCastCharacter(4, {
    animation: 'explain',
    expression: 'smile',
    talking: false,
    wardrobe: {
      characterId: 'engineer',
      hairStyle: 'neat-part',
      facialHair: 'none',
      hasEyelashes: false,
      outfitStyle: 'engineer-jacket',
      showShirt: true,
      showBelt: true,
      showPants: true,
      showShoes: true,
      topColor: '#F4F7FA',
      topAccentColor: '#0D9488',
      pantsColor: '#1E293B',
      beltColor: '#1E293B',
      shoeColor: '#334155',
      skinColor: '#E89272',
      hairColor: '#23201E',
      eyewear: 'round',
      headwear: 'none',
      hasWatch: true,
      shadingMode: 'toon',
      showOutline: false,
    },
  });
  controller.root.scale.multiplyScalar(scale);

  return {
    root: controller.root,
    controller,
    setPose: (
      anim,
      timeSec,
      expr = 'smile',
      talking = false,
      leftHand = 'relaxed',
      rightHand = 'point',
    ) => {
      controller.play(anim, 0);
      controller.setExpression(expr);
      controller.setTalking(talking);
      controller.setHandGestures(leftHand, rightHand);
      controller.setTime(timeSec, 1 / 30);
    },
    dispose: () => controller.dispose(),
  };
}

/**
 * Generates a crisp flat-vector Bangla/numeric sign board plane using CanvasTexture.
 */
export function createSignCard(opts: {
  width?: number;
  height?: number;
  bgHex: string;
  accentHex?: string;
  title: string;
  subtitle?: string;
  textColor?: string;
  subColor?: string;
  borderHex?: string;
}): THREE.Group {
  const w = opts.width ?? 2.2;
  const h = opts.height ?? 1.05;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = Math.max(180, Math.round((h / w) * 512));
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = opts.bgHex;
  ctx.beginPath();
  ctx.roundRect(12, 12, canvas.width - 24, canvas.height - 24, 34);
  ctx.fill();

  if (opts.borderHex) {
    ctx.strokeStyle = opts.borderHex;
    ctx.lineWidth = 10;
    ctx.stroke();
  }

  if (opts.accentHex) {
    ctx.fillStyle = opts.accentHex;
    ctx.beginPath();
    ctx.roundRect(30, 30, canvas.width - 60, 18, 9);
    ctx.fill();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = opts.textColor ?? '#FFFFFF';
  const titleY = opts.subtitle ? canvas.height * 0.44 : canvas.height * 0.52;
  ctx.font = '700 64px "Hind Siliguri", "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(opts.title, canvas.width / 2, titleY, canvas.width - 64);

  if (opts.subtitle) {
    ctx.fillStyle = opts.subColor ?? '#F2C94C';
    ctx.font = '700 40px "Hind Siliguri", "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(opts.subtitle, canvas.width / 2, canvas.height * 0.76, canvas.width - 64);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const group = new THREE.Group();
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true }),
  );
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.08, h - 0.08, 0.08),
    toonMat(opts.bgHex),
  );
  backing.position.z = -0.05;
  group.add(backing, face);
  return group;
}

export function createMilkCan(scale = 1.0, fillColor = '#FBF9F2'): THREE.Group {
  const g = new THREE.Group();
  const steelMat = toonMat('#D0DAE3');
  const bandMat = toonMat('#8C9EAE');

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.62, 16), steelMat);
  base.position.y = 0.31;
  const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.2, 16), steelMat);
  shoulder.position.y = 0.72;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 16), bandMat);
  neck.position.y = 0.88;
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.07, 16), toonMat('#72DDF7'));
  lid.position.y = 0.96;

  // Milk level badge stripe
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.252, 0.252, 0.09, 16), toonMat(fillColor));
  band.position.y = 0.42;

  for (const s of [-1, 1]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 6, 12), bandMat);
    handle.position.set(s * 0.24, 0.64, 0);
    handle.rotation.y = Math.PI / 2;
    g.add(handle);
  }
  g.add(base, shoulder, neck, lid, band);
  addContactShadow(g, 0.35, 0, 0.015, 0, 0.22);
  g.scale.setScalar(scale);
  return g;
}

export function createMilkBucket(scale = 1.0, liquidHex = '#FFFDF7'): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.2, 0.42, 16),
    toonMat('#C8D4DF'),
  );
  body.position.y = 0.21;
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.26, 0.022, 8, 20),
    toonMat('#8B9CAD'),
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.42;
  const liquid = new THREE.Mesh(
    new THREE.CircleGeometry(0.235, 16),
    flatMat(liquidHex),
  );
  liquid.rotation.x = -Math.PI / 2;
  liquid.position.y = 0.37;
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.25, 0.014, 6, 16, Math.PI),
    toonMat('#607182'),
  );
  handle.position.y = 0.4;
  handle.rotation.x = -0.35;
  g.add(body, rim, liquid, handle);
  addContactShadow(g, 0.28, 0, 0.015, 0, 0.22);
  g.scale.setScalar(scale);
  return g;
}

export function createBananaTree(scale = 1.0): THREE.Group {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.17, 2.2, 10),
    toonMat('#6B9954'),
  );
  stem.position.y = 1.1;
  g.add(stem);

  const leafMat1 = toonMat('#51CF66', { side: THREE.DoubleSide });
  const leafMat2 = toonMat('#3AA863', { side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + 0.3;
    const leafPivot = new THREE.Group();
    leafPivot.position.y = 2.05;
    leafPivot.rotation.y = angle;
    const blade = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 1.85),
      i % 2 === 0 ? leafMat1 : leafMat2,
    );
    blade.position.set(0, 0.22, 0.85);
    blade.rotation.x = 1.08 + (i % 2) * 0.18;
    leafPivot.add(blade);
    g.add(leafPivot);
  }
  addContactShadow(g, 0.5, 0, 0.018, 0, 0.2);
  g.scale.setScalar(scale);
  return g;
}

export function createBambooFence(width = 10, posts = 7): THREE.Group {
  const g = new THREE.Group();
  const bambooMat = toonMat('#C79B59');
  const darkMat = toonMat('#9E753E');

  for (let i = 0; i < posts; i++) {
    const x = -width * 0.5 + (i / (posts - 1)) * width;
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.068, 1.15, 7),
      darkMat,
    );
    post.position.set(x, 0.575, 0);
    g.add(post);
  }
  for (const ry of [0.32, 0.66, 0.96]) {
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, width + 0.2, 7),
      bambooMat,
    );
    rail.rotation.z = Math.PI / 2;
    rail.position.y = ry;
    g.add(rail);
  }
  return g;
}

export function createFeedSack(label: string, colorHex: string): THREE.Group {
  const g = new THREE.Group();
  const sack = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.32, 0.42, 6, 12),
    toonMat(colorHex),
  );
  sack.scale.set(1.0, 1.0, 0.72);
  sack.position.y = 0.46;
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.28, 0.14, 10),
    toonMat('#D8B584'),
  );
  collar.position.y = 0.92;
  const badge = createSignCard({
    width: 0.62,
    height: 0.34,
    bgHex: '#FFF8E7',
    textColor: '#1E293B',
    title: label,
    borderHex: '#D98A6C',
  });
  badge.position.set(0, 0.5, 0.26);
  g.add(sack, collar, badge);
  addContactShadow(g, 0.38, 0, 0.016, 0, 0.22);
  return g;
}

export function createVillageHut(scale = 1.0): THREE.Group {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 2.2, 2.8),
    toonMat('#E5C494'),
  );
  wall.position.y = 1.1;
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(3.3, 1.35, 4),
    toonMat('#C85A3B'),
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 2.85;
  roof.scale.set(1.18, 1, 0.86);
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 1.48, 0.12),
    toonMat('#6B442A'),
  );
  door.position.set(0, 0.74, 1.42);
  const winMat = new THREE.MeshToonMaterial({
    color: '#72DDF7',
    gradientMap: getToonGradientMap(),
  });
  for (const wx of [-1.25, 1.25]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.6, 0.1), winMat);
    win.position.set(wx, 1.3, 1.42);
    g.add(win);
  }
  g.add(wall, roof, door);
  addContactShadow(g, 2.4, 0, 0.015, 0, 0.18);
  g.scale.setScalar(scale);
  return g;
}
