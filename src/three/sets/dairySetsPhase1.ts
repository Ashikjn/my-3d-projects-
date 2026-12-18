import * as THREE from 'three';
import type { CowAssetLibrary } from '../../models/cowModels';
import {
  createBambooFence,
  createBananaTree,
  createFarmerActor,
  createFeedSack,
  createMilkBucket,
  createSignCard,
  createVillageHut,
} from '../../models/dairyActors';
import {
  addContactShadow,
  flatMat,
  getToonGradientMap,
  toonMat,
} from '../materials';
import {
  addDetailedGrassField,
  addRiceFieldAndVillageHorizon,
  addVariedSkyAndClouds,
  createNapierClumpGeometry,
} from './ruralEnvironment';
import { _color, _dummy, type SetController } from './types';

/**
 * Scene 1: village_courtyard (shot_1a, shot_1b)
 */
export function buildVillageCourtyard(
  shotId: 'shot_1a' | 'shot_1b',
  cowsLib: CowAssetLibrary,
): SetController {
  const root = new THREE.Group();
  root.name = `village_courtyard_${shotId}`;
  const isUpgrade = shotId === 'shot_1b';

  const sky = addVariedSkyAndClouds(root, isUpgrade ? 'breezy' : 'morning', isUpgrade ? 12 : 7);
  addRiceFieldAndVillageHorizon(root, {
    season: isUpgrade ? 'emerald' : 'mixed',
    innerColor: isUpgrade ? '#80BC5E' : '#C8A57A',
    innerRadius: isUpgrade ? 6.9 : 5.4,
    seed: isUpgrade ? 21 : 11,
    clusterCount: 7,
  });
  const grass = addDetailedGrassField(root, {
    count: isUpgrade ? 540 : 480,
    radiusMin: isUpgrade ? 1.0 : 2.8,
    radiusMax: 18.5,
    seed: isUpgrade ? 105 : 101,
    scaleMin: 0.72,
    scaleMax: 1.48,
    excludeCircles: isUpgrade
      ? [{ x: 0, z: 0.55, r: 0.85 }]
      : [{ x: 0, z: 0.35, r: 3.1 }],
    wildflowers: isUpgrade ? 64 : 38,
  });

  // Pasture tufts from the uploaded cow glTF EXT_mesh_gpu_instancing
  const pasture = cowsLib.createPasturePatch(1.65);
  pasture.position.set(0, 0.01, -0.4);
  root.add(pasture);

  // Bamboo fence enclosing courtyard background
  const fence = createBambooFence(12.8, 9);
  fence.position.set(0, 0, -4.6);
  root.add(fence);

  // Classic village mud/tin hut tucked behind left side
  const hut = createVillageHut(0.92);
  hut.position.set(-4.8, 0, -7.2);
  hut.rotation.y = 0.32;
  root.add(hut);

  // Banana trees framing sides
  const treePositions: [number, number, number][] = [
    [-4.6, -2.8, 1.05],
    [4.4, -3.1, 0.96],
    [5.8, -5.6, 1.18],
    [-6.2, -5.0, 1.1],
  ];
  for (const [tx, tz, sc] of treePositions) {
    const t = createBananaTree(sc);
    t.position.set(tx, 0, tz);
    root.add(t);
  }

  // Tie posts for cows
  const postMat = toonMat('#9E753E');
  for (const px of [-2.4, 2.4]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 1.25, 8),
      postMat,
    );
    post.position.set(px, 0.625, 1.2);
    root.add(post);
    addContactShadow(root, 0.25, px, 0.018, 1.2, 0.22);
  }

  // Cows: prominently showcase the exact uploaded Holstein Friesian model right from frame 1!
  const cowLeft = cowsLib.createCowInstance('holstein', isUpgrade ? 1.16 : 1.04);
  cowLeft.root.position.set(-2.05, 0, 0.15);
  cowLeft.root.rotation.y = 0.62;
  root.add(cowLeft.root);

  const cowRight = cowsLib.createCowInstance(isUpgrade ? 'jersey' : 'holstein', isUpgrade ? 1.12 : 1.0);
  cowRight.root.position.set(2.05, 0, 0.2);
  cowRight.root.rotation.y = -0.68;
  root.add(cowRight.root);

  // Uploaded village-man farmer actor standing proudly in center
  const farmer = createFarmerActor(1.18);
  farmer.root.position.set(0, 0, 0.55);
  farmer.root.rotation.y = 0;
  root.add(farmer.root);
  addContactShadow(root, 0.52, 0, 0.018, 0.55, 0.24);

  // Floating sign card
  const badge = isUpgrade
    ? createSignCard({
        width: 2.9,
        height: 1.18,
        bgHex: '#0F172A',
        accentHex: '#72DDF7',
        borderHex: '#72DDF7',
        title: '১৫–২০ লিটার দুধ',
        subtitle: 'প্রতিদিন প্রতি গাভী',
        textColor: '#FFFFFF',
        subColor: '#F2C94C',
      })
    : createSignCard({
        width: 2.95,
        height: 1.22,
        bgHex: '#152230',
        accentHex: '#F2C94C',
        borderHex: '#E07A3F',
        title: '২ → ১৫ গরু',
        subtitle: 'সঠিক হিসাব = বড় লাভ',
        textColor: '#F2C94C',
        subColor: '#A8E6CF',
      });
  badge.position.set(0, 3.65, 0.2);
  root.add(badge);

  // Buckets for upgraded shot_1b
  const bucketL = createMilkBucket(1.15);
  const bucketR = createMilkBucket(1.15);
  bucketL.position.set(-1.35, 0, 1.55);
  bucketR.position.set(1.35, 0, 1.55);
  bucketL.visible = isUpgrade;
  bucketR.visible = isUpgrade;
  root.add(bucketL, bucketR);

  // Splash droplets for milk pouring beat in shot_1b
  const milkDrops = new THREE.Group();
  const dropGeo = new THREE.SphereGeometry(0.055, 8, 8);
  const dropMat = flatMat('#FFFDF7');
  const dropMeshes: THREE.Mesh[] = [];
  if (isUpgrade) {
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(dropGeo, dropMat);
      milkDrops.add(m);
      dropMeshes.push(m);
    }
  }
  root.add(milkDrops);

  return {
    root,
    skyColor: sky.skyColor,
    fogColor: sky.fogColor,
    fogNear: 52,
    fogFar: 165,
    update(localTime, localProgress, globalTime) {
      sky.update(globalTime);
      grass.update(globalTime);

      const pop = Math.min(1, localTime / 0.45);
      const popScale = 0.8 + 0.2 * Math.sin(pop * Math.PI * 0.5) + (pop < 1 ? Math.sin(pop * Math.PI) * 0.14 : 0);
      if (isUpgrade) {
        cowLeft.root.scale.setScalar(1.16 * popScale);
        cowRight.root.scale.setScalar(1.12 * popScale);
        cowLeft.update(globalTime, 'happy', 0);
        cowRight.update(globalTime, 'moo', 1.4);
        farmer.setPose('wave', globalTime, 'grin', true, 'relaxed', 'open');
        const bucketBounce = Math.min(1, Math.max(0, (localProgress - 0.35) / 0.25));
        bucketL.scale.setScalar(1.15 * (0.65 + 0.35 * bucketBounce));
        bucketR.scale.setScalar(1.15 * (0.65 + 0.35 * bucketBounce));

        dropMeshes.forEach((d, i) => {
          const cyc = (globalTime * 2.4 + i * 0.17) % 1;
          const side = i % 2 === 0 ? -1.35 : 1.35;
          d.position.set(
            side + Math.sin(i * 3.1) * 0.16 * cyc,
            0.35 + Math.sin(cyc * Math.PI) * 0.65,
            1.55 + Math.cos(i * 2.7) * 0.16 * cyc,
          );
          d.scale.setScalar(0.5 + (1 - cyc) * 0.7);
        });
      } else {
        cowLeft.update(globalTime, 'graze', 0.2);
        cowRight.update(globalTime, 'moo', 2.0);
        farmer.setPose('explain', globalTime, 'grin', true, 'open', 'point');
      }

      badge.position.y = 3.6 + Math.sin(globalTime * 2.4) * 0.14;
      badge.scale.setScalar(0.95 + Math.sin(Math.min(1, localTime / 0.5) * Math.PI * 0.5) * 0.05);
    },
  };
}

/**
 * Scene 2: modern_cow_shed (shot_2a, shot_2b)
 */
export function buildModernCowShed(
  shotId: 'shot_2a' | 'shot_2b',
  cowsLib: CowAssetLibrary,
): SetController {
  const root = new THREE.Group();
  root.name = `modern_cow_shed_${shotId}`;
  const isInterior = shotId === 'shot_2b';

  const sky = addVariedSkyAndClouds(root, isInterior ? 'breezy' : 'midday', isInterior ? 28 : 22);
  addRiceFieldAndVillageHorizon(root, {
    season: isInterior ? 'mixed' : 'lush',
    seed: isInterior ? 34 : 29,
    clusterCount: 7,
  });
  const grass = addDetailedGrassField(root, {
    count: 500,
    radiusMin: 3.8,
    radiusMax: 19.5,
    seed: isInterior ? 208 : 204,
    scaleMin: 0.78,
    scaleMax: 1.56,
    excludeRects: [{ minX: -5.6, maxX: 5.6, minZ: -3.9, maxZ: 3.9 }],
    wildflowers: 44,
  });

  // Shed concrete foundation slab (slightly sloped/grooved non-slip floor)
  const floorGroup = new THREE.Group();
  const concreteSlab = new THREE.Mesh(
    new THREE.BoxGeometry(10.6, 0.28, 7.2),
    toonMat('#B8C0C8'),
  );
  concreteSlab.position.y = 0.14;
  floorGroup.add(concreteSlab);

  // Non-slip diagonal cement grip grooves on floor
  const grooveGeo = new THREE.BoxGeometry(9.8, 0.025, 0.1);
  const grooveMat = toonMat('#8C96A0', { polygonOffset: true });
  for (let gz = -2.2; gz <= 2.4; gz += 0.55) {
    const strip = new THREE.Mesh(grooveGeo, grooveMat);
    strip.position.set(0, 0.29, gz);
    floorGroup.add(strip);
  }

  // Rear drainage gutter running along back edge with animated blue flush water
  const gutterBase = new THREE.Mesh(
    new THREE.BoxGeometry(10.4, 0.12, 0.72),
    toonMat('#4F5D6B'),
  );
  gutterBase.position.set(0, 0.24, -2.95);
  const gutterWater = new THREE.Mesh(
    new THREE.BoxGeometry(10.2, 0.08, 0.46),
    flatMat('#5CA9E6', { transparent: true, opacity: 0.85, polygonOffset: true }),
  );
  gutterWater.position.set(0, 0.30, -2.95);
  floorGroup.add(gutterBase, gutterWater);
  root.add(floorGroup);

  // Waist-high terracotta brick side walls + open airflow upper section
  const brickMat = toonMat('#D98A6C');
  const capMat = toonMat('#EFE5CF');
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.4, 1.15, 0.32), brickMat);
  backWall.position.set(0, 0.85, -3.4);
  const backCap = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.12, 0.42), capMat);
  backCap.position.set(0, 1.46, -3.4);
  root.add(backWall, backCap);

  // Steel pillars supporting high ventilated tin roof
  const pillarMat = toonMat('#263849');
  const pillarPositions: [number, number][] = [
    [-4.8, -3.2],
    [0, -3.2],
    [4.8, -3.2],
    [-4.8, 3.2],
    [4.8, 3.2],
  ];
  for (const [px, pz] of pillarPositions) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.4, 0.24), pillarMat);
    p.position.set(px, 2.48, pz);
    root.add(p);
  }

  // High pitched tin roof panels with OPEN center ridge gap so heat escapes upward!
  const tinMat1 = toonMat('#7E96A8');
  const tinMat2 = toonMat('#6A8294');
  const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.16, 4.1), tinMat1);
  roofLeft.position.set(0, 5.05, -2.15);
  roofLeft.rotation.x = 0.28;
  const roofRight = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.16, 4.1), tinMat2);
  roofRight.position.set(0, 5.05, 2.15);
  roofRight.rotation.x = -0.28;
  // Cutaway higher ridge monitor cap
  const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.12, 1.65), toonMat('#E07A3F'));
  ridgeCap.position.set(0, 6.08, 0);
  root.add(roofLeft, roofRight, ridgeCap);

  // Spinning ceiling fans hanging inside shed
  const fans: THREE.Group[] = [];
  for (const fx of [-2.4, 2.4]) {
    const fan = new THREE.Group();
    fan.position.set(fx, 4.35, -0.1);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 8), pillarMat);
    rod.position.y = 0.45;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 12), toonMat('#F2C94C'));
    const bladeGroup = new THREE.Group();
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.04, 0.18), toonMat('#F8FAFC'));
      blade.rotation.y = (b / 3) * Math.PI * 2;
      blade.position.set(
        Math.cos((b / 3) * Math.PI * 2) * 0.58,
        0,
        Math.sin((b / 3) * Math.PI * 2) * 0.58,
      );
      bladeGroup.add(blade);
    }
    fan.add(rod, hub, bladeGroup);
    root.add(fan);
    fans.push(bladeGroup);
  }

  // Dual Cement Feed-Water Chari along front edge
  const chariGroup = new THREE.Group();
  chariGroup.position.set(0, 0.28, 1.75);
  const chariWallMat = toonMat('#9FAAB5');
  const chariRimMat = toonMat('#EFE5CF');

  // Left side: chopped green fodder trough
  const fodderTrough = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.68, 1.25), chariWallMat);
  fodderTrough.position.set(-2.25, 0.34, 0);
  const fodderRim = new THREE.Mesh(new THREE.BoxGeometry(4.32, 0.08, 1.35), chariRimMat);
  fodderRim.position.set(-2.25, 0.68, 0);
  const fodderPile = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.28, 0.95), toonMat('#6B9954'));
  fodderPile.position.set(-2.25, 0.72, 0);
  // Chopped green grass tufts on top
  const chopInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.18, 0.12, 0.08),
    toonMat('#FFFFFF'),
    65,
  );
  const grassCols = ['#51CF66', '#6B9954', '#87B36D', '#40C057'];
  for (let i = 0; i < 65; i++) {
    _dummy.position.set(
      -2.25 + ((i * 37) % 100 - 50) * 0.036,
      0.86 + (i % 3) * 0.04,
      ((i * 53) % 100 - 50) * 0.008,
    );
    _dummy.rotation.set(i * 0.5, i * 1.1, i * 0.3);
    _dummy.scale.setScalar(0.8 + (i % 4) * 0.15);
    _dummy.updateMatrix();
    chopInst.setMatrixAt(i, _dummy.matrix);
    _color.set(grassCols[i % grassCols.length]);
    chopInst.setColorAt(i, _color);
  }
  chopInst.instanceMatrix.needsUpdate = true;
  if (chopInst.instanceColor) chopInst.instanceColor.needsUpdate = true;
  chopInst.computeBoundingSphere();
  chariGroup.add(fodderTrough, fodderRim, fodderPile, chopInst);

  // Right side: sparkling clean 24h water trough
  const waterTrough = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.68, 1.25), chariWallMat);
  waterTrough.position.set(2.25, 0.34, 0);
  const waterRim = new THREE.Mesh(new THREE.BoxGeometry(4.32, 0.08, 1.35), chariRimMat);
  waterRim.position.set(2.25, 0.68, 0);
  const waterSurface = new THREE.Mesh(
    new THREE.BoxGeometry(3.88, 0.12, 0.98),
    flatMat('#72DDF7', { polygonOffset: true }),
  );
  waterSurface.position.set(2.25, 0.66, 0);
  // Subtle water ripple rings
  const rippleMat = flatMat('#FFFFFF', { transparent: true, opacity: 0.72, polygonOffset: true });
  const ripples: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.23, 20), rippleMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(1.2 + i * 1.05, 0.735, 0);
    chariGroup.add(ring);
    ripples.push(ring);
  }
  chariGroup.add(waterTrough, waterRim, waterSurface);
  root.add(chariGroup);

  // Labels on dual chari in shot_2b
  const foodTag = createSignCard({
    width: 1.75,
    height: 0.62,
    bgHex: '#2B5D3A',
    borderHex: '#87B36D',
    title: 'তাজা খাবার',
  });
  foodTag.position.set(-2.25, 1.65, 2.35);
  const waterTag = createSignCard({
    width: 1.75,
    height: 0.62,
    bgHex: '#0E4E75',
    borderHex: '#72DDF7',
    title: '২৪ ঘণ্টা পানি',
  });
  waterTag.position.set(2.25, 1.65, 2.35);
  foodTag.visible = isInterior;
  waterTag.visible = isInterior;
  root.add(foodTag, waterTag);

  // Holstein & Jersey cows standing on slab facing the chari
  const cow1 = cowsLib.createCowInstance('holstein', 1.12);
  cow1.root.position.set(-2.15, 0.28, -0.35);
  cow1.root.rotation.y = 0.08;
  root.add(cow1.root);

  const cow2 = cowsLib.createCowInstance('jersey', 1.1);
  cow2.root.position.set(2.15, 0.28, -0.35);
  cow2.root.rotation.y = -0.08;
  root.add(cow2.root);

  // Rising warm heat-escape arrows (shot_2a)
  const heatArrows: THREE.Group[] = [];
  if (!isInterior) {
    const arrowMat = flatMat('#E07A3F');
    for (const ax of [-2.8, -0.9, 0.9, 2.8]) {
      const ag = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 0.08), arrowMat);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.45, 4), arrowMat);
      tip.position.y = 0.65;
      ag.add(shaft, tip);
      ag.position.set(ax, 4.6, 0.2);
      root.add(ag);
      heatArrows.push(ag);
    }
  }

  // Cool cyan breeze ribbons
  const breezeLines: THREE.Mesh[] = [];
  const breezeMat = flatMat('#72DDF7', { transparent: true, opacity: 0.72 });
  for (let i = 0; i < 6; i++) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.09, 0.08), breezeMat);
    line.position.set(-4.5 + i * 1.6, 2.2 + (i % 3) * 0.68, -0.8 + (i % 2) * 1.4);
    root.add(line);
    breezeLines.push(line);
  }

  // Farmer at shed entrance for shot_2a
  const farmer = !isInterior ? createFarmerActor(1.16) : null;
  if (farmer) {
    farmer.root.position.set(-4.2, 0.28, 1.35);
    farmer.root.rotation.y = 0.72;
    root.add(farmer.root);
    addContactShadow(root, 0.5, -4.2, 0.3, 1.35, 0.24);
  }

  return {
    root,
    skyColor: sky.skyColor,
    fogColor: sky.fogColor,
    fogNear: 52,
    fogFar: 165,
    update(_localTime, _localProgress, globalTime) {
      sky.update(globalTime);
      grass.update(globalTime);
      fans.forEach((f, idx) => {
        f.rotation.y = globalTime * (8.5 + idx * 0.6);
      });
      heatArrows.forEach((ag, idx) => {
        const cyc = (globalTime * 0.85 + idx * 0.24) % 1;
        ag.position.y = 4.2 + cyc * 2.4;
        ag.scale.setScalar(0.7 + Math.sin(cyc * Math.PI) * 0.45);
      });
      breezeLines.forEach((b, idx) => {
        const cyc = (globalTime * 0.65 + idx * 0.21) % 1;
        b.position.x = -5.2 + cyc * 10.4;
      });
      ripples.forEach((r, idx) => {
        const cyc = (globalTime * 0.9 + idx * 0.33) % 1;
        r.scale.setScalar(0.6 + cyc * 1.8);
      });
      cow1.update(globalTime, isInterior ? 'graze' : 'idle', 0);
      cow2.update(globalTime, isInterior ? 'graze' : 'moo', 1.2);
      if (farmer) {
        farmer.setPose('explain', globalTime, 'smile', true, 'relaxed', 'open');
      }
    },
  };
}

/**
 * Scene 3: fodder_farm_station (shot_3a, shot_3b)
 */
export function buildFodderFarmStation(
  shotId: 'shot_3a' | 'shot_3b',
): SetController {
  const root = new THREE.Group();
  root.name = `fodder_farm_station_${shotId}`;
  const isMixStation = shotId === 'shot_3b';

  const sky = addVariedSkyAndClouds(root, isMixStation ? 'midday' : 'golden', isMixStation ? 44 : 38);
  addRiceFieldAndVillageHorizon(root, {
    season: isMixStation ? 'mixed' : 'harvest',
    innerColor: isMixStation ? '#D9BA8C' : '#589B3F',
    innerRadius: isMixStation ? 5.2 : 6.4,
    seed: isMixStation ? 47 : 41,
    clusterCount: 7,
  });
  const grass = addDetailedGrassField(root, {
    count: isMixStation ? 420 : 520,
    radiusMin: isMixStation ? 3.2 : 1.8,
    radiusMax: 18.5,
    seed: isMixStation ? 309 : 301,
    scaleMin: 0.78,
    scaleMax: 1.55,
    excludeCircles: isMixStation
      ? [{ x: -1.4, z: 1.35, r: 2.3 }, { x: 2.0, z: 1.2, r: 1.8 }]
      : [{ x: 0.2, z: 1.7, r: 2.4 }],
    wildflowers: 52,
  });

  // Lush multi-leaf arching Napier & Pakchong fodder clumps swaying in the breeze
  const grassCount = isMixStation ? 64 : 135;
  const bladeGeo = createNapierClumpGeometry();
  const grassInst = new THREE.InstancedMesh(
    bladeGeo,
    new THREE.MeshToonMaterial({
      color: '#FFFFFF',
      vertexColors: true,
      side: THREE.DoubleSide,
      gradientMap: getToonGradientMap(),
    }),
    grassCount,
  );
  grassInst.frustumCulled = false;
  const grassCols = ['#4BA850', '#63B84E', '#7BC957', '#3D9146', '#8ED362'];
  const grassMeta: { x: number; z: number; h: number; s: number; p: number }[] = [];
  const cols = isMixStation ? 16 : 15;
  for (let i = 0; i < grassCount; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = -6.4 + col * 0.88 + ((i * 19) % 5) * 0.1;
    const z = isMixStation ? -7.2 + row * 1.1 : -6.6 + row * 0.88;
    const h = 0.8 + ((i * 31) % 7) * 0.08;
    const s = 0.78 + ((i * 13) % 5) * 0.09;
    grassMeta.push({ x, z, h, s, p: i * 0.57 });
    _color.set(grassCols[i % grassCols.length]);
    grassInst.setColorAt(i, _color);
  }
  if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
  root.add(grassInst);

  // Dynamic elements
  let flywheel: THREE.Group | null = null;
  let chopParticles: THREE.InstancedMesh | null = null;
  let silageLids: THREE.Group[] = [];
  let mixStir: THREE.Mesh | null = null;

  const farmer = createFarmerActor(1.16);
  root.add(farmer.root);

  if (!isMixStation) {
    // shot_3a: Chaff cutter machine + woven fodder basket + farmer
    const machine = new THREE.Group();
    machine.position.set(-0.5, 0, 1.65);
    const stand = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.92, 1.05), toonMat('#263849'));
    stand.position.y = 0.46;
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.7, 0.82), toonMat('#E07A3F'));
    body.position.set(0.1, 1.25, 0);
    const chute = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.28, 0.56), toonMat('#F2C94C'));
    chute.position.set(-0.78, 1.22, 0);
    chute.rotation.z = 0.14;
    machine.add(stand, body, chute);

    flywheel = new THREE.Group();
    flywheel.position.set(0.35, 1.28, 0.48);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 20), toonMat('#D0DAE3'));
    const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.06, 0.05), toonMat('#1D3557'));
    const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.88, 0.05), toonMat('#1D3557'));
    flywheel.add(rim, s1, s2);
    machine.add(flywheel);
    root.add(machine);
    addContactShadow(root, 1.1, -0.5, 0.018, 1.65, 0.24);

    // Woven fodder basket catching chopped Napier grass
    const basket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.46, 0.58, 14),
      toonMat('#C79B59'),
    );
    basket.position.set(1.38, 0.29, 1.72);
    const mound = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      toonMat('#6B9954'),
    );
    mound.scale.set(1, 0.58, 1);
    mound.position.set(1.38, 0.52, 1.72);
    root.add(basket, mound);
    addContactShadow(root, 0.72, 1.38, 0.018, 1.72, 0.22);

    // Chopped green fodder spray shooting from machine into basket
    chopParticles = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.14, 0.07, 0.06),
      toonMat('#51CF66'),
      24,
    );
    root.add(chopParticles);

    const fodderTag = createSignCard({
      width: 2.8,
      height: 1.0,
      bgHex: '#1F3B27',
      borderHex: '#87B36D',
      accentHex: '#F2C94C',
      title: 'নেপিয়ার ও পাকচং ঘাস',
      subtitle: 'বেশি দুধের মূল চাবিকাঠি',
    });
    fodderTag.position.set(0, 3.65, 1.2);
    root.add(fodderTag);

    farmer.root.position.set(-2.35, 0, 1.75);
    farmer.root.rotation.y = 1.22;
    addContactShadow(root, 0.48, -2.35, 0.018, 1.75, 0.24);
  } else {
    // shot_3b: Concentrate feed sacks + molasses jug + mixing tub + 3 Blue Silage Drums (with cutaway window!)
    const s1 = createFeedSack('গমের ভুষি', '#E5C494');
    s1.position.set(-3.1, 0, 1.15);
    const s2 = createFeedSack('সরিষার খইল', '#D9A760');
    s2.position.set(-2.05, 0, 0.65);
    const s3 = createFeedSack('ভুট্টা ভাঙা', '#F2C94C');
    s3.position.set(-0.95, 0, 0.95);
    root.add(s1, s2, s3);

    // Molasses jug
    const jug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.26, 0.56, 12),
      toonMat('#5C3A21'),
    );
    jug.position.set(-0.15, 0.28, 1.75);
    const jugNeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.14, 0.18, 12),
      toonMat('#3B281B'),
    );
    jugNeck.position.set(-0.15, 0.62, 1.75);
    root.add(jug, jugNeck);
    addContactShadow(root, 0.3, -0.15, 0.018, 1.75, 0.22);

    // Galvanized metal mixing tub
    const tub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.72, 0.48, 18),
      toonMat('#B8C6D4'),
    );
    tub.position.set(-1.7, 0.24, 2.05);
    mixStir = new THREE.Mesh(
      new THREE.CircleGeometry(0.84, 18),
      toonMat('#D99B52'),
    );
    mixStir.rotation.x = -Math.PI / 2;
    mixStir.position.set(-1.7, 0.45, 2.05);
    root.add(tub, mixStir);
    addContactShadow(root, 0.92, -1.7, 0.018, 2.05, 0.22);

    // 3 Blue Silage Drums with front cutaway showing golden fermented layers!
    const drumPositions: [number, number][] = [
      [1.25, 0.95],
      [2.55, 0.55],
      [2.3, 1.9],
    ];
    drumPositions.forEach(([dx, dz], idx) => {
      const dg = new THREE.Group();
      dg.position.set(dx, 0, dz);
      const drumShell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.56, 0.56, 1.48, 20, 1, false, Math.PI * 0.25, Math.PI * 1.5),
        toonMat('#2563EB'),
      );
      drumShell.position.y = 0.74;
      const silageCore = new THREE.Mesh(
        new THREE.CylinderGeometry(0.49, 0.49, 1.32, 16),
        toonMat('#C8A94B'),
      );
      silageCore.position.y = 0.68;
      // Green fermented strata stripes visible in cutaway
      for (const sy of [0.35, 0.72, 1.08]) {
        const stripe = new THREE.Mesh(
          new THREE.CylinderGeometry(0.5, 0.5, 0.14, 16),
          toonMat('#6B9954'),
        );
        stripe.position.y = sy;
        dg.add(stripe);
      }

      // Animated sealing lid clamp
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 1.52, -0.45);
      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.58, 0.58, 0.12, 20),
        toonMat('#1D3557'),
      );
      lid.position.set(0, 0.04, 0.45);
      const clamp = new THREE.Mesh(
        new THREE.TorusGeometry(0.58, 0.035, 8, 20),
        toonMat('#F2C94C'),
      );
      clamp.rotation.x = Math.PI / 2;
      clamp.position.set(0, -0.02, 0.45);
      lidPivot.add(lid, clamp);
      dg.add(drumShell, silageCore, lidPivot);
      addContactShadow(dg, 0.64, 0, 0.018, 0, 0.24);
      root.add(dg);
      silageLids.push(lidPivot);
      if (idx === 0) {
        const tag = createSignCard({
          width: 2.15,
          height: 0.8,
          bgHex: '#1D3557',
          borderHex: '#72DDF7',
          title: 'পুষ্টিকর সাইলেজ ড্রাম',
        });
        tag.position.set(2.0, 2.75, 0.9);
        root.add(tag);
      }
    });

    farmer.root.position.set(0.35, 0, 1.55);
    farmer.root.rotation.y = 0.78;
    addContactShadow(root, 0.48, 0.35, 0.018, 1.55, 0.24);
  }

  return {
    root,
    skyColor: sky.skyColor,
    fogColor: sky.fogColor,
    fogNear: 52,
    fogFar: 165,
    update(_localTime, localProgress, globalTime) {
      sky.update(globalTime);
      grass.update(globalTime);
      grassMeta.forEach((g, i) => {
        const sway = Math.sin(globalTime * 2.2 + g.p) * 0.12;
        _dummy.position.set(g.x, 0, g.z);
        _dummy.rotation.set(sway * 0.45, g.p, sway);
        _dummy.scale.set(g.s, g.h, g.s);
        _dummy.updateMatrix();
        grassInst.setMatrixAt(i, _dummy.matrix);
      });
      grassInst.instanceMatrix.needsUpdate = true;

      if (flywheel) {
        flywheel.rotation.z = -globalTime * 9.0;
      }
      if (chopParticles) {
        for (let i = 0; i < 24; i++) {
          const cyc = (globalTime * 2.2 + i * 0.13) % 1;
          const x = 0.25 + cyc * 1.15;
          const y = 1.2 + Math.sin(cyc * Math.PI) * 0.45 - cyc * 0.55;
          const z = 1.65 + Math.sin(i * 4.2) * 0.22;
          _dummy.position.set(x, y, z);
          _dummy.rotation.set(globalTime * 6 + i, i, globalTime * 4);
          _dummy.scale.setScalar(0.8 + (1 - cyc) * 0.5);
          _dummy.updateMatrix();
          chopParticles.setMatrixAt(i, _dummy.matrix);
        }
        chopParticles.instanceMatrix.needsUpdate = true;
      }
      if (mixStir) {
        mixStir.rotation.z = globalTime * 1.6;
      }
      silageLids.forEach((lid, idx) => {
        const closeT = Math.min(1, Math.max(0, (localProgress - 0.35 - idx * 0.12) / 0.22));
        const eased = 1 - Math.pow(1 - closeT, 3);
        lid.rotation.x = -(1 - eased) * 1.15;
      });
      farmer.setPose(
        isMixStation ? 'explain' : 'walk',
        globalTime,
        'grin',
        true,
        'open',
        'point',
      );
    },
  };
}
