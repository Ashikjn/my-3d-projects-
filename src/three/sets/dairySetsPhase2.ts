import * as THREE from 'three';
import type { CowAssetLibrary } from '../../models/cowModels';
import {
  createBambooFence,
  createBananaTree,
  createFarmerActor,
  createMilkBucket,
  createMilkCan,
  createSignCard,
  createVillageHut,
} from '../../models/dairyActors';
import { createVetActor } from '../../models/dairyActors';
import {
  addContactShadow,
  flatMat,
  toonMat,
} from '../materials';
import {
  addDetailedGrassField,
  addRiceFieldAndVillageHorizon,
  addVariedSkyAndClouds,
} from './ruralEnvironment';
import { _color, _dummy, type SetController } from './types';

/**
 * Scene 4: vet_care_zone (shot_4a, shot_4b)
 */
export function buildVetCareZone(
  shotId: 'shot_4a' | 'shot_4b',
  cowsLib: CowAssetLibrary,
): SetController {
  const root = new THREE.Group();
  root.name = `vet_care_zone_${shotId}`;
  const isQuarantine = shotId === 'shot_4b';

  const sky = addVariedSkyAndClouds(root, isQuarantine ? 'misty' : 'breezy', isQuarantine ? 54 : 51);
  addRiceFieldAndVillageHorizon(root, {
    season: isQuarantine ? 'cool' : 'emerald',
    innerColor: '#EAE2D3',
    innerRadius: 5.5,
    seed: isQuarantine ? 59 : 53,
    clusterCount: 7,
  });
  const grass = addDetailedGrassField(root, {
    count: 460,
    radiusMin: 4.1,
    radiusMax: 18.5,
    seed: isQuarantine ? 406 : 401,
    scaleMin: 0.75,
    scaleMax: 1.5,
    excludeCircles: [{ x: 0, z: 0.6, r: 3.4 }],
    wildflowers: 40,
  });

  const fence = createBambooFence(13, 9);
  fence.position.set(0, 0, -4.6);
  root.add(fence);

  const vet = createVetActor(1.18);
  root.add(vet.root);

  let shieldDome: THREE.Mesh | null = null;
  let shieldRing: THREE.Mesh | null = null;
  let farmer: ReturnType<typeof createFarmerActor> | null = null;
  let cow1: ReturnType<CowAssetLibrary['createCowInstance']>;
  let cow2: ReturnType<CowAssetLibrary['createCowInstance']> | null = null;

  if (!isQuarantine) {
    // shot_4a: Vaccines, deworming, premix & glowing emerald Health Shield Dome!
    cow1 = cowsLib.createCowInstance('holstein', 1.1);
    cow1.root.position.set(-1.3, 0, -0.35);
    cow1.root.rotation.y = 0.35;
    root.add(cow1.root);

    cow2 = cowsLib.createCowInstance('jersey', 1.08);
    cow2.root.position.set(1.45, 0, -0.2);
    cow2.root.rotation.y = -0.35;
    root.add(cow2.root);

    // Vet supply table with vaccine icebox, vials, syringe, DCP mineral jar
    const table = new THREE.Group();
    table.position.set(0, 0, 2.25);
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.14, 1.0), toonMat('#F8FAFC'));
    top.position.y = 0.85;
    for (const lx of [-1.05, 1.05]) {
      for (const lz of [-0.36, 0.36]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 0.1), toonMat('#334155'));
        leg.position.set(lx, 0.425, lz);
        table.add(leg);
      }
    }
    const iceBox = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.46, 0.48), toonMat('#2563EB'));
    iceBox.position.set(-0.78, 1.15, 0);
    const iceLid = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.52), toonMat('#F8FAFC'));
    iceLid.position.set(-0.78, 1.4, 0);
    const vial1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.28, 12), toonMat('#6BCB77'));
    vial1.position.set(-0.15, 1.06, 0.1);
    const vial2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.28, 12), toonMat('#E07A3F'));
    vial2.position.set(0.1, 1.06, -0.08);
    const dcpJar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.42, 14), toonMat('#F2C94C'));
    dcpJar.position.set(0.72, 1.13, 0);
    table.add(top, iceBox, iceLid, vial1, vial2, dcpJar);
    root.add(table);
    addContactShadow(root, 1.35, 0, 0.018, 2.25, 0.22);

    // Translucent emerald Health Shield Dome around cows!
    shieldDome = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.54),
      flatMat('#6BCB77', {
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    shieldDome.position.set(0.05, 0, -0.2);
    shieldRing = new THREE.Mesh(
      new THREE.RingGeometry(3.05, 3.28, 36),
      flatMat('#6BCB77', { transparent: true, opacity: 0.8, polygonOffset: true }),
    );
    shieldRing.rotation.x = -Math.PI / 2;
    shieldRing.position.set(0.05, 0.04, -0.2);
    root.add(shieldDome, shieldRing);

    const card = createSignCard({
      width: 3.1,
      height: 1.15,
      bgHex: '#0F2E1E',
      borderHex: '#6BCB77',
      accentHex: '#6BCB77',
      title: 'টিকা ও কৃমির ওষুধ',
      subtitle: 'FMD · LSD · ৬ মাস পরপর',
      textColor: '#FFFFFF',
      subColor: '#A8E6CF',
    });
    card.position.set(0, 3.85, -0.1);
    root.add(card);

    vet.root.position.set(-2.9, 0, 1.4);
    vet.root.rotation.y = 0.82;
    addContactShadow(root, 0.48, -2.9, 0.018, 1.4, 0.24);

    farmer = createFarmerActor(1.16);
    farmer.root.position.set(2.9, 0, 1.4);
    farmer.root.rotation.y = -0.82;
    root.add(farmer.root);
    addContactShadow(root, 0.48, 2.9, 0.018, 1.4, 0.24);
  } else {
    // shot_4b: Split view with Quarantine Isolation Pen + Recovering Cow under mosquito net
    cow1 = cowsLib.createCowInstance('sick', 1.04);
    cow1.root.position.set(2.1, 0, 0.25);
    cow1.root.rotation.y = -0.65;
    root.add(cow1.root);

    // Wooden quarantine isolation pen
    const penMat = toonMat('#C85A3B');
    const penGroup = new THREE.Group();
    penGroup.position.set(2.1, 0, 0.25);
    const pBack = createBambooFence(3.8, 5);
    pBack.position.set(0, 0, -1.75);
    const pLeft = createBambooFence(3.5, 4);
    pLeft.rotation.y = Math.PI / 2;
    pLeft.position.set(-1.9, 0, 0);
    const pRight = createBambooFence(3.5, 4);
    pRight.rotation.y = Math.PI / 2;
    pRight.position.set(1.9, 0, 0);
    penGroup.add(pBack, pLeft, pRight);

    // Draped translucent white mosquito net canopy above recovering cow
    const net = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 2.05, 2.35, 14, 1, true),
      flatMat('#FFFFFF', { transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }),
    );
    net.position.set(0, 1.25, 0);
    const netTop = new THREE.Mesh(
      new THREE.ConeGeometry(1.48, 0.55, 14),
      flatMat('#FFFFFF', { transparent: true, opacity: 0.42, depthWrite: false }),
    );
    netTop.position.set(0, 2.7, 0);
    const redCross = createSignCard({
      width: 2.3,
      height: 0.85,
      bgHex: '#3B1D1D',
      borderHex: '#D94E41',
      title: 'আইসোলেশন পেন',
      subtitle: 'অসুস্থ গরু আলাদা রাখুন',
      textColor: '#FFFFFF',
      subColor: '#FFD166',
    });
    redCross.position.set(0, 3.45, 0.1);
    const postMat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.9, 0.12), penMat);
    postMat.position.set(-1.75, 1.45, 1.6);
    penGroup.add(net, netTop, redCross, postMat);
    root.add(penGroup);

    // Distant healthy main shed on left
    const distantShed = createVillageHut(0.95);
    distantShed.position.set(-4.6, 0, -5.8);
    root.add(distantShed);

    vet.root.position.set(-1.55, 0, 1.6);
    vet.root.rotation.y = 0.95;
    addContactShadow(root, 0.48, -1.55, 0.018, 1.6, 0.24);
  }

  return {
    root,
    skyColor: sky.skyColor,
    fogColor: sky.fogColor,
    fogNear: 52,
    fogFar: 165,
    update(localTime, _localProgress, globalTime) {
      sky.update(globalTime);
      grass.update(globalTime);
      if (!isQuarantine) {
        cow1.update(globalTime, 'idle', 0);
        if (cow2) cow2.update(globalTime, 'idle', 1.1);
        vet.setPose('explain', globalTime, 'smile', false, 'relaxed', 'point');
        if (farmer) farmer.setPose('idle', globalTime, 'smile', false, 'relaxed', 'relaxed');
        if (shieldDome && shieldRing) {
          const pop = Math.min(1, localTime / 0.55);
          const s = 0.35 + 0.65 * (1 - Math.pow(1 - pop, 3)) + Math.sin(globalTime * 3.2) * 0.025;
          shieldDome.scale.setScalar(s);
          shieldRing.scale.setScalar(s);
        }
      } else {
        cow1.update(globalTime, 'rest', 0);
        vet.setPose('explain', globalTime, 'sad', true, 'relaxed', 'point');
      }
    },
  };
}

/**
 * Scene 5: breeding_and_biogas (shot_5a, shot_5b, shot_5c)
 */
export function buildBreedingAndBiogas(
  shotId: 'shot_5a' | 'shot_5b' | 'shot_5c',
  cowsLib: CowAssetLibrary,
): SetController {
  const root = new THREE.Group();
  root.name = `breeding_and_biogas_${shotId}`;

  const skyMood =
    shotId === 'shot_5c' ? 'dusk_biogas' : shotId === 'shot_5b' ? 'golden' : 'morning';
  const sky = addVariedSkyAndClouds(
    root,
    skyMood,
    shotId === 'shot_5c' ? 73 : shotId === 'shot_5b' ? 67 : 61,
  );

  if (shotId === 'shot_5a') {
    // AI cryo flask + 9-month flip calendar + newborn Holstein & Jersey calves + golden colostrum bucket
    addRiceFieldAndVillageHorizon(root, {
      season: 'emerald',
      innerColor: '#88C466',
      innerRadius: 6.5,
      seed: 63,
      clusterCount: 7,
    });
    const grass = addDetailedGrassField(root, {
      count: 520,
      radiusMin: 1.4,
      radiusMax: 18.5,
      seed: 501,
      scaleMin: 0.72,
      scaleMax: 1.48,
      excludeCircles: [
        { x: -2.6, z: 1.3, r: 0.7 },
        { x: 0.35, z: 1.35, r: 0.65 },
      ],
      wildflowers: 62,
    });
    const fence = createBambooFence(12.5, 9);
    fence.position.set(0, 0, -4.4);
    root.add(fence);

    // AI Liquid Nitrogen Cryo Flask with vapor puffs
    const flask = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.38, 0.92, 16),
      toonMat('#C8D4DF'),
    );
    flask.position.set(-2.6, 0.46, 1.3);
    const flaskNeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.22, 0.25, 16),
      toonMat('#2563EB'),
    );
    flaskNeck.position.set(-2.6, 1.04, 1.3);
    root.add(flask, flaskNeck);
    addContactShadow(root, 0.42, -2.6, 0.018, 1.3, 0.22);

    const vaporMat = flatMat('#E0FBFC', { transparent: true, opacity: 0.72 });
    const vapors: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const vp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), vaporMat);
      root.add(vp);
      vapors.push(vp);
    }

    // Floating 9-month flip calendar
    const calendar = createSignCard({
      width: 2.35,
      height: 1.08,
      bgHex: '#FFF8E7',
      accentHex: '#E07A3F',
      borderHex: '#E07A3F',
      title: '৯ মাস পরে',
      subtitle: 'নতুন বাছুর + শালদুধ',
      textColor: '#1E293B',
      subColor: '#1E6F6B',
    });
    calendar.position.set(0, 3.65, 0.4);
    root.add(calendar);

    // Adorable Holstein & Jersey calves!
    const calf1 = cowsLib.createCalfInstance('holstein', 1.18);
    calf1.root.position.set(-0.65, 0, 0.35);
    calf1.root.rotation.y = 0.55;
    const calf2 = cowsLib.createCalfInstance('jersey', 1.12);
    calf2.root.position.set(1.35, 0, 0.55);
    calf2.root.rotation.y = -0.58;
    root.add(calf1.root, calf2.root);

    // Golden colostrum bucket in front of calves
    const colostrum = createMilkBucket(1.18, '#F2C94C');
    colostrum.position.set(0.35, 0, 1.35);
    root.add(colostrum);

    const vet = createVetActor(1.14);
    vet.root.position.set(-3.3, 0, 0.35);
    vet.root.rotation.y = 0.72;
    const farmer = createFarmerActor(1.14);
    farmer.root.position.set(2.85, 0, 0.65);
    farmer.root.rotation.y = -0.82;
    root.add(vet.root, farmer.root);

    return {
      root,
      skyColor: sky.skyColor,
      fogColor: sky.fogColor,
      fogNear: 52,
      fogFar: 165,
      update(_localTime, _localProgress, globalTime) {
        sky.update(globalTime);
        grass.update(globalTime);
        vapors.forEach((vp, i) => {
          const cyc = (globalTime * 0.9 + i * 0.17) % 1;
          vp.position.set(
            -2.6 + Math.sin(globalTime * 3 + i) * 0.18,
            1.18 + cyc * 0.95,
            1.3 + Math.cos(globalTime * 2.5 + i) * 0.16,
          );
          vp.scale.setScalar(0.5 + cyc * 0.9);
        });
        calendar.rotation.y = Math.sin(globalTime * 1.6) * 0.14;
        calf1.update(globalTime, 'happy', 0);
        calf2.update(globalTime, 'graze', 1.3);
        vet.setPose('explain', globalTime, 'smile', false, 'relaxed', 'open');
        farmer.setPose('wave', globalTime, 'grin', true, 'relaxed', 'open');
      },
    };
  }

  if (shotId === 'shot_5b') {
    // Comparative prosperity: Qurbani Bull with marigold garland vs Grown Milking Heifer + cans
    addRiceFieldAndVillageHorizon(root, {
      season: 'harvest',
      innerColor: '#DFC08E',
      innerRadius: 5.8,
      seed: 69,
      clusterCount: 7,
    });
    const grass = addDetailedGrassField(root, {
      count: 490,
      radiusMin: 3.4,
      radiusMax: 18.5,
      seed: 511,
      scaleMin: 0.78,
      scaleMax: 1.54,
      excludeCircles: [{ x: 0, z: 0.2, r: 3.3 }],
      wildflowers: 48,
    });
    const fence = createBambooFence(13, 9);
    fence.position.set(0, 0, -4.6);
    root.add(fence);

    // Center dividing festive ribbon
    const divider = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.05, 6.2),
      flatMat('#F2C94C', { polygonOffset: true }),
    );
    divider.position.set(0, 0.02, 0.2);
    root.add(divider);

    // Left: Muscular Qurbani Bull wearing marigold garland beneath Eid Haat banner
    const bull = cowsLib.createCowInstance('qurbani_bull', 1.24);
    bull.root.position.set(-2.55, 0, 0.2);
    bull.root.rotation.y = 0.58;
    root.add(bull.root);

    const haatBanner = createSignCard({
      width: 2.55,
      height: 0.96,
      bgHex: '#8F241B',
      borderHex: '#FFD166',
      accentHex: '#FFD166',
      title: 'কোরবানির হাট',
      subtitle: 'বড় দামে বিক্রি',
      textColor: '#FFFFFF',
      subColor: '#FFD166',
    });
    haatBanner.position.set(-2.55, 3.65, -0.2);
    root.add(haatBanner);

    // Right: Grown milking heifer cow + gleaming row of aluminum milk cans
    const heifer = cowsLib.createCowInstance('holstein', 1.18);
    heifer.root.position.set(2.55, 0, -0.15);
    heifer.root.rotation.y = -0.58;
    root.add(heifer.root);

    for (let i = 0; i < 3; i++) {
      const can = createMilkCan(1.05);
      can.position.set(1.65 + i * 0.72, 0, 1.8);
      root.add(can);
    }

    const heiferBanner = createSignCard({
      width: 2.55,
      height: 0.96,
      bgHex: '#0F4C5C',
      borderHex: '#72DDF7',
      accentHex: '#72DDF7',
      title: 'নতুন দুধের গাভী',
      subtitle: 'নিয়মিত নগদ আয়',
      textColor: '#FFFFFF',
      subColor: '#A8E6CF',
    });
    heiferBanner.position.set(2.55, 3.65, -0.2);
    root.add(heiferBanner);

    const farmer = createFarmerActor(1.18);
    farmer.root.position.set(0, 0, 1.25);
    root.add(farmer.root);
    addContactShadow(root, 0.5, 0, 0.018, 1.25, 0.24);

    return {
      root,
      skyColor: sky.skyColor,
      fogColor: sky.fogColor,
      fogNear: 52,
      fogFar: 165,
      update(_localTime, _localProgress, globalTime) {
        sky.update(globalTime);
        grass.update(globalTime);
        bull.update(globalTime, 'moo', 0);
        heifer.update(globalTime, 'happy', 1.1);
        farmer.setPose('celebrate', globalTime, 'grin', true, 'open', 'open');
        haatBanner.position.y = 3.65 + Math.sin(globalTime * 2.6) * 0.1;
        heiferBanner.position.y = 3.65 + Math.cos(globalTime * 2.6) * 0.1;
      },
    };
  }

  // shot_5c: Vertical subterranean Biogas Plant Cutaway (matching Waste Cycle diorama craft!)
  // Place distant plain rice fields & village silhouettes behind the diorama cutaway block
  addRiceFieldAndVillageHorizon(root, {
    season: 'cool',
    baseY: 0.44,
    clipFrontZ: -4.2,
    seed: 75,
    villageMinRadius: 30,
    villageMaxRadius: 46,
    clusterCount: 6,
  });

  const surface = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.5, 7.6),
    toonMat('#6B9954'),
  );
  surface.position.set(0, 0.25, -0.4);
  root.add(surface);

  // Detailed grass crowning the top soil surface of the biogas cutaway diorama
  const grass = addDetailedGrassField(root, {
    count: 220,
    radiusMin: 0.5,
    radiusMax: 9.0,
    baseY: 0.5,
    xMin: -7.6,
    xMax: 7.6,
    zMin: -3.9,
    zMax: 3.1,
    seed: 522,
    scaleMin: 0.65,
    scaleMax: 1.28,
    excludeCircles: [
      { x: -3.2, z: 0.8, r: 1.35 },
      { x: 0, z: 1.85, r: 1.2 },
    ],
    wildflowers: 24,
  });

  // Earth cutaway strata block underneath y = 0
  const earthTop = new THREE.Mesh(
    new THREE.BoxGeometry(16, 1.65, 7.0),
    toonMat('#8F5E38'),
  );
  earthTop.position.set(0, -0.82, -0.6);
  const earthDeep = new THREE.Mesh(
    new THREE.BoxGeometry(16, 2.8, 7.0),
    toonMat('#5B3A24'),
  );
  earthDeep.position.set(0, -3.05, -0.6);
  root.add(earthTop, earthDeep);

  // Left surface: Dung mixing pit
  const pitWall = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.1, 0.68, 18),
    toonMat('#D98A6C'),
  );
  pitWall.position.set(-3.2, 0.8, 0.8);
  const pitMud = new THREE.Mesh(
    new THREE.CircleGeometry(0.95, 18),
    flatMat('#5C3A21'),
  );
  pitMud.rotation.x = -Math.PI / 2;
  pitMud.position.set(-3.2, 1.16, 0.8);
  root.add(pitWall, pitMud);

  // Center subterranean: Brick dome biogas digester cutaway!
  const domeShell = new THREE.Mesh(
    new THREE.SphereGeometry(2.15, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.65),
    toonMat('#D98A6C', { side: THREE.DoubleSide }),
  );
  domeShell.position.set(0, -2.55, 2.05);
  domeShell.rotation.y = Math.PI;
  // Cutaway flat chamber backing
  const slurryFill = new THREE.Mesh(
    new THREE.CircleGeometry(1.9, 24, Math.PI, Math.PI),
    flatMat('#4E3629'),
  );
  slurryFill.position.set(0, -2.3, 2.95);
  const gasSpace = new THREE.Mesh(
    new THREE.CircleGeometry(1.9, 24, 0, Math.PI),
    flatMat('#3A5A6B'),
  );
  gasSpace.position.set(0, -2.3, 2.94);
  root.add(domeShell, slurryFill, gasSpace);

  // Inlet pipe from mixing pit -> digester dome
  const inletPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 2.9, 12),
    toonMat('#3A5A6B'),
  );
  inletPipe.position.set(-2.35, -0.8, 2.3);
  inletPipe.rotation.z = -0.58;
  root.add(inletPipe);

  // Vertical gas pipe up to kitchen stove blue flame!
  const gasPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 3.0, 10),
    toonMat('#F2C94C'),
  );
  gasPipe.position.set(0, 0.2, 2.15);
  root.add(gasPipe);

  // Surface outdoor gas stove + animated bright blue methane flame!
  const stove = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.52, 0.95),
    toonMat('#263849'),
  );
  stove.position.set(0, 0.78, 1.85);
  const burner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.34, 0.12, 14),
    toonMat('#8C9EAE'),
  );
  burner.position.set(0, 1.08, 1.85);
  const flameOuter = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.82, 12),
    flatMat('#38BDF8', { transparent: true, opacity: 0.92 }),
  );
  flameOuter.position.set(0, 1.5, 1.85);
  const flameCore = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.48, 10),
    flatMat('#E0F7FF'),
  );
  flameCore.position.set(0, 1.38, 1.85);
  root.add(stove, burner, flameOuter, flameCore);

  // Right surface: organic slurry pipe feeding lush Napier grass
  const slurryPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 3.1, 12),
    toonMat('#6B9954'),
  );
  slurryPipe.position.set(2.45, -0.75, 2.25);
  slurryPipe.rotation.z = 0.6;
  root.add(slurryPipe);
  for (let i = 0; i < 6; i++) {
    const tuft = createBananaTree(0.45 + (i % 2) * 0.15);
    tuft.position.set(2.8 + i * 0.58, 0.48, 0.4 + (i % 2) * 0.8);
    root.add(tuft);
  }

  // Rising instanced cyan methane bubbles inside digester chamber & up pipe
  const bubbleCount = 26;
  const bubbles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.12, 10, 10),
    flatMat('#A8E6CF', { transparent: true, opacity: 0.88 }),
    bubbleCount,
  );
  root.add(bubbles);

  const label = createSignCard({
    width: 3.1,
    height: 1.0,
    bgHex: '#132A38',
    borderHex: '#A8E6CF',
    accentHex: '#72DDF7',
    title: 'বায়োগ্যাস ও জৈব সার',
    subtitle: 'জ্বালানি + সার = খরচ শূন্য!',
  });
  label.position.set(0, 3.1, 1.4);
  root.add(label);

  return {
    root,
    skyColor: sky.skyColor,
    fogColor: sky.fogColor,
    fogNear: 52,
    fogFar: 165,
    update(_localTime, _localProgress, globalTime) {
      sky.update(globalTime);
      grass.update(globalTime);
      const flicker = 0.9 + Math.sin(globalTime * 18) * 0.14 + Math.cos(globalTime * 27) * 0.08;
      flameOuter.scale.set(0.95 + Math.sin(globalTime * 14) * 0.08, flicker, 0.95);
      flameCore.scale.set(1, 0.9 + Math.cos(globalTime * 21) * 0.16, 1);

      for (let i = 0; i < bubbleCount; i++) {
        const cyc = (globalTime * 0.85 + i / bubbleCount) % 1;
        const bx = Math.sin(i * 5.2 + globalTime * 2) * (cyc < 0.65 ? 1.1 : 0.08);
        const by = -3.6 + cyc * 4.5;
        const bz = 2.98;
        _dummy.position.set(bx, by, bz);
        _dummy.scale.setScalar(0.55 + Math.sin(cyc * Math.PI) * 0.8);
        _dummy.updateMatrix();
        bubbles.setMatrixAt(i, _dummy.matrix);
      }
      bubbles.instanceMatrix.needsUpdate = true;
    },
  };
}

/**
 * Scene 6: commercial_15_cow_farm (shot_6 — Epic 15-cow commercial dairy empire finale!)
 */
export function buildCommercial15CowFarm(
  cowsLib: CowAssetLibrary,
): SetController {
  const root = new THREE.Group();
  root.name = 'commercial_15_cow_farm';

  const sky = addVariedSkyAndClouds(root, 'finale', 91);
  addRiceFieldAndVillageHorizon(root, {
    season: 'mixed',
    innerColor: '#C7B89B',
    innerRadius: 9.8,
    seed: 88,
    villageMinRadius: 34,
    villageMaxRadius: 52,
    clusterCount: 8,
  });
  const grass = addDetailedGrassField(root, {
    count: 620,
    radiusMin: 2.0,
    radiusMax: 22.5,
    seed: 601,
    scaleMin: 0.78,
    scaleMax: 1.62,
    excludeRects: [
      { minX: -8.6, maxX: 8.6, minZ: -8.0, maxZ: -1.2 },
      { minX: 8.5, maxX: 14.0, minZ: -8.5, maxZ: -3.8 },
    ],
    excludeCircles: [{ x: 0, z: 3.35, r: 1.1 }],
    wildflowers: 72,
  });

  // Pasture patches from glTF
  const p1 = cowsLib.createPasturePatch(2.2);
  p1.position.set(-4.5, 0.01, 2.5);
  const p2 = cowsLib.createPasturePatch(2.2);
  p2.position.set(4.5, 0.01, 2.5);
  root.add(p1, p2);

  // Expanded modern 15-cow commercial barn across background center
  const barn = new THREE.Group();
  barn.position.set(0, 0, -4.6);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.25, 6.2), toonMat('#B8C0C8'));
  floor.position.y = 0.125;
  const wall = new THREE.Mesh(new THREE.BoxGeometry(16.2, 1.35, 0.35), toonMat('#D98A6C'));
  wall.position.set(0, 0.85, -2.9);
  const pillarMat = toonMat('#1D3557');
  for (let px = -7.6; px <= 7.6; px += 3.8) {
    const p1p = new THREE.Mesh(new THREE.BoxGeometry(0.26, 4.6, 0.26), pillarMat);
    p1p.position.set(px, 2.4, -2.8);
    const p2p = new THREE.Mesh(new THREE.BoxGeometry(0.26, 4.6, 0.26), pillarMat);
    p2p.position.set(px, 2.4, 2.8);
    barn.add(p1p, p2p);
  }
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(17.4, 0.2, 4.1), toonMat('#C85A3B'));
  roofL.position.set(0, 5.15, -1.75);
  roofL.rotation.x = 0.28;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(17.4, 0.2, 4.1), toonMat('#B44D31'));
  roofR.position.set(0, 5.15, 1.75);
  roofR.rotation.x = -0.28;
  barn.add(floor, wall, roofL, roofR);

  // Rooftop solar panels on the commercial barn!
  const solarMat = toonMat('#1D4ED8');
  const solarFrame = toonMat('#F1F5F9');
  for (let sx = -5.6; sx <= 5.6; sx += 2.8) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 1.35), solarFrame);
    frame.position.set(sx, 5.42, 1.72);
    frame.rotation.x = -0.28;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.11, 1.2), solarMat);
    panel.position.set(sx, 5.45, 1.72);
    panel.rotation.x = -0.28;
    barn.add(frame, panel);
  }
  root.add(barn);

  // New 2-story Paka brick prosperity house on back right!
  const house = new THREE.Group();
  house.position.set(11.2, 0, -6.2);
  house.rotation.y = -0.35;
  const hBody = new THREE.Mesh(new THREE.BoxGeometry(4.8, 5.2, 3.8), toonMat('#F4E9D8'));
  hBody.position.y = 2.6;
  const hFloorBand = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.24, 4.0), toonMat('#D98A6C'));
  hFloorBand.position.y = 2.6;
  const hRoof = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.3, 4.1), toonMat('#C85A3B'));
  hRoof.position.y = 5.3;
  const winMat = flatMat('#72DDF7');
  for (const wy of [1.5, 3.9]) {
    for (const wx of [-1.25, 1.25]) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.1), winMat);
      w.position.set(wx, wy, 1.92);
      house.add(w);
    }
  }
  const hSolar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 1.4), solarMat);
  hSolar.position.set(0, 5.75, 0.4);
  hSolar.rotation.x = -0.22;
  house.add(hBody, hFloorBand, hRoof, hSolar);
  addContactShadow(house, 3.2, 0, 0.02, 0, 0.2);
  root.add(house);

  // Full 15 cows & calves herd across barn stalls & green paddock!
  const herd: { cow: ReturnType<CowAssetLibrary['createCowInstance']>; phase: number; happy: boolean }[] = [];
  const positions: { x: number; z: number; rot: number; v: 'holstein' | 'jersey' | 'deshi'; calf?: boolean }[] = [
    // Inside barn front stalls (6 cows)
    { x: -6.2, z: -3.2, rot: 0.1, v: 'holstein' },
    { x: -3.8, z: -3.1, rot: -0.08, v: 'jersey' },
    { x: -1.3, z: -3.2, rot: 0.05, v: 'holstein' },
    { x: 1.3, z: -3.1, rot: -0.06, v: 'jersey' },
    { x: 3.8, z: -3.2, rot: 0.08, v: 'holstein' },
    { x: 6.2, z: -3.1, rot: -0.1, v: 'holstein' },
    // Mid paddock (5 cows)
    { x: -5.4, z: 0.6, rot: 0.52, v: 'jersey' },
    { x: -2.8, z: 1.3, rot: 0.35, v: 'holstein' },
    { x: 2.9, z: 1.1, rot: -0.45, v: 'holstein' },
    { x: 5.5, z: 0.45, rot: -0.62, v: 'jersey' },
    { x: -7.8, z: -0.4, rot: 0.7, v: 'holstein' },
    // Foreground happy calves (4 calves -> 15 total!)
    { x: -4.2, z: 3.2, rot: 0.42, v: 'holstein', calf: true },
    { x: -1.9, z: 3.55, rot: 0.25, v: 'jersey', calf: true },
    { x: 2.0, z: 3.45, rot: -0.32, v: 'holstein', calf: true },
    { x: 4.1, z: 3.15, rot: -0.5, v: 'jersey', calf: true },
  ];

  positions.forEach((p, idx) => {
    const c = p.calf
      ? cowsLib.createCalfInstance(p.v === 'jersey' ? 'jersey' : 'holstein', 1.05)
      : cowsLib.createCowInstance(p.v, 1.02);
    c.root.position.set(p.x, p.z < -2 ? 0.25 : 0, p.z);
    c.root.rotation.y = p.rot;
    root.add(c.root);
    herd.push({ cow: c, phase: idx * 0.73, happy: idx % 3 === 0 || Boolean(p.calf) });
  });

  // Row of gleaming aluminum milk cans
  for (let i = 0; i < 6; i++) {
    const can = createMilkCan(0.96);
    can.position.set(-7.6 + i * 0.65, 0, 3.8);
    root.add(can);
  }

  // Cute flat-vector white & teal Milk Delivery Mini-Van rolling across foreground!
  const van = new THREE.Group();
  van.position.set(7.2, 0, 4.1);
  const vBody = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.65, 1.75), toonMat('#F8FAFC'));
  vBody.position.y = 1.25;
  const vStripe = new THREE.Mesh(new THREE.BoxGeometry(3.44, 0.36, 1.78), toonMat('#0D9488'));
  vStripe.position.y = 0.96;
  const vCab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.62), toonMat('#F8FAFC'));
  vCab.position.set(2.15, 1.0, 0);
  const vWin = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.56, 1.66), flatMat('#72DDF7'));
  vWin.position.set(2.18, 1.26, 0);
  const wheelMat = toonMat('#1E293B');
  for (const [wx, wz] of [[-1.1, 0.9], [1.9, 0.9], [-1.1, -0.9], [1.9, -0.9]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 14), wheelMat);
    w.rotation.x = Math.PI / 2;
    w.position.set(wx, 0.38, wz);
    van.add(w);
  }
  van.add(vBody, vStripe, vCab, vWin);
  addContactShadow(van, 2.2, 0.4, 0.02, 0, 0.24);
  root.add(van);

  // Banana trees framing perimeter
  for (const [tx, tz, sc] of [[-9.6, -2.5, 1.15], [-10.8, 1.5, 1.0], [9.8, 1.8, 1.1], [8.8, -8.5, 1.25]]) {
    const t = createBananaTree(sc);
    t.position.set(tx, 0, tz);
    root.add(t);
  }

  // Proud Farm Owner waving right in the foreground center!
  const farmer = createFarmerActor(1.22);
  farmer.root.position.set(0, 0, 3.35);
  root.add(farmer.root);
  addContactShadow(root, 0.55, 0, 0.02, 3.35, 0.26);

  // Heroic celebration banner
  const finaleBanner = createSignCard({
    width: 3.45,
    height: 1.24,
    bgHex: '#0F172A',
    accentHex: '#F2C94C',
    borderHex: '#6BCB77',
    title: '১৫টা গরুর বড় খামার!',
    subtitle: 'স্বপ্ন → বাস্তব · ৩ বছরে সফলতা',
    textColor: '#F2C94C',
    subColor: '#A8E6CF',
  });
  finaleBanner.position.set(0, 4.35, 1.8);
  root.add(finaleBanner);

  // Floating celebratory confetti sparks
  const confetti = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.14, 0.14, 0.04),
    flatMat('#FFFFFF'),
    40,
  );
  const cPalette = ['#F2C94C', '#6BCB77', '#72DDF7', '#E07A3F', '#FFFFFF'];
  for (let i = 0; i < 40; i++) {
    _color.set(cPalette[i % cPalette.length]);
    confetti.setColorAt(i, _color);
  }
  if (confetti.instanceColor) confetti.instanceColor.needsUpdate = true;
  root.add(confetti);

  return {
    root,
    skyColor: sky.skyColor,
    fogColor: sky.fogColor,
    fogNear: 56,
    fogFar: 175,
    update(_localTime, localProgress, globalTime) {
      sky.update(globalTime);
      grass.update(globalTime);
      herd.forEach(({ cow, phase, happy }) => {
        cow.update(globalTime, happy ? 'happy' : 'idle', phase);
      });
      // Milk delivery van gently glides in & stops at loading area
      const arrive = Math.min(1, localProgress / 0.65);
      const easeVan = 1 - Math.pow(1 - arrive, 3);
      van.position.x = 12.2 - easeVan * 4.8;

      farmer.setPose('celebrate', globalTime, 'grin', true, 'open', 'open');
      finaleBanner.position.y = 4.35 + Math.sin(globalTime * 2.2) * 0.12;

      for (let i = 0; i < 40; i++) {
        const cyc = (globalTime * 0.55 + i * 0.09) % 1;
        _dummy.position.set(
          Math.sin(i * 4.7) * 6.5,
          6.8 - cyc * 6.2,
          2.2 + Math.cos(i * 3.1) * 2.4,
        );
        _dummy.rotation.set(globalTime * 3 + i, globalTime * 2 + i, i);
        _dummy.scale.setScalar(0.85);
        _dummy.updateMatrix();
        confetti.setMatrixAt(i, _dummy.matrix);
      }
      confetti.instanceMatrix.needsUpdate = true;
    },
  };
}
