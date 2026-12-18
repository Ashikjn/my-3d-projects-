import * as THREE from 'three';
import { createRickshaw } from '../../models/rickshaw';
import { animateCharacterRig, buildCharacterRig } from '../characters';
import {
  addContactShadow,
  addDenseCityBackdrop,
  addProperRoad,
  flatMat,
  toonMat,
} from '../materials';
import { _dummy, type SetController } from './types';

function buildCartoonPoop(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const poopMat = toonMat('#7B4E2D');
  const radii = [0.26, 0.2, 0.13, 0.06];
  const heights = [0.14, 0.12, 0.1, 0.11];
  let y = 0.07;
  radii.forEach((r, idx) => {
    const mesh = new THREE.Mesh(
      idx === radii.length - 1
        ? new THREE.ConeGeometry(r, heights[idx] * 1.4, 12)
        : new THREE.SphereGeometry(r, 14, 10),
      poopMat,
    );
    mesh.scale.set(1, 0.65, 1);
    mesh.position.y = y;
    g.add(mesh);
    y += heights[idx] * 0.95;
  });
  g.scale.setScalar(scale);
  return g;
}

export function buildOldDhakaAlley(shotId: string): SetController {
  const root = new THREE.Group();
  const isFlood = shotId === 'shot_1b';
  const skyColor = new THREE.Color(isFlood ? '#74C0FC' : '#70C1FF');

  const clouds = addDenseCityBackdrop(root, {
    baseY: 0,
    zOffset: -13.5,
    spanX: 84,
    sunColor: '#FFE066',
    cloudY: 8.6,
    sunPos: [5.5, 9.8, -28],
    skylineTint: 'day',
    showTrees: true,
  });
  const cloudBaseX = clouds.map((c) => c.position.x);

  // Proper multi-lane Old Dhaka asphalt road with curbs, zebra crossing, manholes, and streetlamps
  addProperRoad(root, {
    width: 48,
    depth: 7.4,
    y: 0,
    z: 1.5,
    sidewalkDepth: 2.6,
    addSidewalks: true,
    addCurbs: true,
    addLaneDashes: true,
    addZebraCrossing: true,
    zebraX: 3.1,
    addManholes: true,
    addStreetlamps: true,
    lampSpacing: 9.2,
  });

  // Old Dhaka Vibrant Terracotta, Marigold & Coral Buildings
  const buildFacade = (
    xPos: number,
    zPos: number,
    color: string,
    trimColor: string,
    awningColor: string,
    height: number,
  ) => {
    const b = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(4.4, height, 3.2), toonMat(color));
    body.position.y = height / 2;
    b.add(body);

    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(4.7, 0.3, 3.45),
      toonMat('#FFF3D6'),
    );
    cornice.position.y = height + 0.15;
    b.add(cornice);

    const band = new THREE.Mesh(
      new THREE.BoxGeometry(4.52, 0.18, 3.3),
      toonMat(trimColor),
    );
    band.position.y = height * 0.52;
    b.add(band);

    // Colorful street awning + potted plants on sidewalk
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.12, 0.95),
      toonMat(awningColor),
    );
    awning.position.set(0, 1.9, 1.95);
    awning.rotation.x = 0.28;
    b.add(awning);

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.3, 10), toonMat('#E07A3F'));
    pot.position.set(-1.6, 0.35, 1.9);
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), toonMat('#38D399'));
    bush.position.set(-1.6, 0.62, 1.9);
    b.add(pot, bush);

    b.position.set(xPos, 0, zPos);
    return b;
  };

  // Dense Old Dhaka row buildings lining both sides of the alley hero block
  root.add(buildFacade(0, -4.6, '#FF7A59', '#FFD166', '#06D6A0', 6.4));
  root.add(buildFacade(-4.8, -4.8, '#FFD166', '#FF6B6B', '#3A86FF', 5.8));
  root.add(buildFacade(4.8, -4.8, '#FF9F68', '#06D6A0', '#FF3B5C', 6.1));
  root.add(buildFacade(-9.6, -4.9, '#5FA8D3', '#FFD166', '#FF6B6B', 7.2));
  root.add(buildFacade(9.6, -4.9, '#74C69D', '#FFF8E7', '#F4A261', 6.8));
  root.add(buildFacade(-14.4, -5.0, '#E76F51', '#FFD166', '#2A9D8F', 6.3));
  root.add(buildFacade(14.4, -5.0, '#F4A261', '#264653', '#06D6A0', 7.6));

  // Overhead utility wires stretching across the street corridor
  const wireMat = flatMat('#1D3557');
  for (const wy of [4.8, 5.15]) {
    const wire = new THREE.Mesh(new THREE.BoxGeometry(36, 0.035, 0.035), wireMat);
    wire.position.set(0, wy, -2.1);
    root.add(wire);
  }

  const makeWindow = (x: number, y: number, z: number, shutterHex = '#06D6A0') => {
    const winGroup = new THREE.Group();
    winGroup.position.set(x, y, z);

    const cavity = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 1.45, 0.25),
      flatMat('#1D3557'),
    );
    winGroup.add(cavity);

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 1.62, 0.18),
      toonMat('#FFF8E7'),
    );
    frame.position.z = -0.05;
    winGroup.add(frame);

    const sill = new THREE.Mesh(
      new THREE.BoxGeometry(1.65, 0.14, 0.35),
      toonMat('#FFF8E7'),
    );
    sill.position.set(0, -0.78, 0.12);
    winGroup.add(sill);

    const shutterMat = toonMat(shutterHex);
    const leftPivot = new THREE.Group();
    leftPivot.position.set(-0.68, 0, 0.14);
    const leftShutter = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.38, 0.08), shutterMat);
    leftShutter.position.x = 0.32;
    leftPivot.add(leftShutter);

    const rightPivot = new THREE.Group();
    rightPivot.position.set(0.68, 0, 0.14);
    const rightShutter = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.38, 0.08), shutterMat);
    rightShutter.position.x = -0.32;
    rightPivot.add(rightShutter);

    winGroup.add(leftPivot, rightPivot);
    root.add(winGroup);
    return { winGroup, leftPivot, rightPivot };
  };

  const heroWin = makeWindow(0, 3.25, -3.0, '#06D6A0');

  if (!isFlood) {
    const charA = buildCharacterRig('char_a');
    charA.group.position.set(0, 2.35, -2.92);
    charA.group.scale.setScalar(0.88);
    root.add(charA.group);

    const poop = buildCartoonPoop(1.15);
    poop.position.set(0.1, 3.2, -2.15);
    root.add(poop);

    const splatRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.72, 0.06, 16),
      toonMat('#7B4E2D'),
    );
    splatRing.position.set(0.1, 0.03, -0.9);
    splatRing.scale.setScalar(0.001);
    root.add(splatRing);

    const splashDrops = new THREE.Group();
    for (let i = 0; i < 8; i++) {
      const drop = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 8, 8),
        toonMat('#8B5A2B'),
      );
      splashDrops.add(drop);
    }
    splashDrops.position.set(0.1, 0.1, -0.9);
    splashDrops.visible = false;
    root.add(splashDrops);

    return {
      root,
      skyColor,
      update: (localTime, localProgress) => {
        clouds.forEach((c, idx) => {
          c.position.x = cloudBaseX[idx] + Math.sin(localTime * 0.25 + idx) * 0.45;
        });

        const openT = Math.min(1, Math.max(0, (localProgress - 0.02) / 0.12));
        const easeOpen = 1 - Math.pow(1 - openT, 3);
        heroWin.leftPivot.rotation.y = -easeOpen * 2.1;
        heroWin.rightPivot.rotation.y = easeOpen * 2.1;

        animateCharacterRig(charA, 'lean_window_casual', 'smug_smile', localTime, localProgress);

        // Synced to manifest v2.0.0: whoosh_pop @ 0.18, splat @ 0.48
        if (localProgress < 0.18) {
          poop.visible = false;
          splatRing.scale.setScalar(0.001);
          splashDrops.visible = false;
        } else if (localProgress < 0.48) {
          poop.visible = true;
          const fallP = (localProgress - 0.18) / 0.3;
          const y = 3.2 - fallP * fallP * 3.05;
          const z = -2.15 + fallP * 1.25;
          poop.position.set(0.1, Math.max(0.15, y), z);
          poop.scale.set(0.95, 1.25, 0.95);
          poop.rotation.z = fallP * 0.35;
          splatRing.scale.setScalar(0.001);
          splashDrops.visible = false;
        } else {
          const splatAge = (localProgress - 0.48) * 5.87;
          poop.visible = true;
          poop.position.set(0.1, 0.12, -0.9);
          const squash = Math.max(0.55, 1 - Math.min(1, splatAge * 5) * 0.45);
          poop.scale.set(1.38, squash, 1.38);

          const ringGrow = Math.min(1.3, 0.3 + splatAge * 4.8);
          splatRing.scale.set(ringGrow, 1, ringGrow);

          if (splatAge < 0.75) {
            splashDrops.visible = true;
            splashDrops.children.forEach((d, idx) => {
              const ang = (idx / 8) * Math.PI * 2;
              const dist = splatAge * 1.9;
              const dy = splatAge * 2.6 - splatAge * splatAge * 5.2;
              d.position.set(Math.cos(ang) * dist, Math.max(0, dy), Math.sin(ang) * dist);
            });
          } else {
            splashDrops.visible = false;
          }
        }
      },
    };
  }

  // Shot 1b: Neighborhood Sludge Flood + Colorful Rickshaw
  const extraWins = [
    makeWindow(-4.8, 3.1, -3.15, '#3A86FF'),
    makeWindow(4.8, 3.2, -3.15, '#FF3B5C'),
    makeWindow(-4.8, 1.5, -3.15, '#06D6A0'),
    makeWindow(4.8, 1.6, -3.15, '#FFD166'),
  ];
  [heroWin, ...extraWins].forEach((w) => {
    w.leftPivot.rotation.y = -2.1;
    w.rightPivot.rotation.y = 2.1;
  });

  const sludgeGeo = new THREE.PlaneGeometry(42, 10, 24, 12);
  sludgeGeo.rotateX(-Math.PI / 2);
  const sludgePos = sludgeGeo.attributes.position;
  const baseY = new Float32Array(sludgePos.count);
  for (let i = 0; i < sludgePos.count; i++) baseY[i] = sludgePos.getY(i);

  const sludgeWave = new THREE.Mesh(
    sludgeGeo,
    toonMat('#7D5A3C', { transparent: true, opacity: 0.92 }),
  );
  sludgeWave.position.set(0, 0.15, 1.2);
  root.add(sludgeWave);

  const rainPoops: THREE.Group[] = [];
  const winCoords = [
    [-4.8, 3.1, -2.5],
    [0, 3.25, -2.4],
    [4.8, 3.2, -2.5],
    [-4.8, 1.5, -2.5],
    [4.8, 1.6, -2.5],
  ];
  for (let i = 0; i < 10; i++) {
    const p = buildCartoonPoop(0.65);
    const w = winCoords[i % winCoords.length];
    p.position.set(w[0] + (i % 2 === 0 ? -0.2 : 0.2), w[1], w[2]);
    root.add(p);
    rainPoops.push(p);
  }

  const rickshaw = createRickshaw();
  rickshaw.rotation.y = Math.PI / 2;
  rickshaw.position.set(-4.5, 0.15, 1.3);
  root.add(rickshaw);

  const charB = buildCharacterRig('char_b');
  charB.group.position.set(0.8, 0.12, 1.6);
  root.add(charB.group);

  return {
    root,
    skyColor,
    update: (localTime, localProgress) => {
      const floodSurge = Math.max(0, (localProgress - 0.15) / 0.85);
      const riseY = 0.08 + Math.min(0.92, floodSurge * 1.05);
      sludgeWave.position.y = riseY;
      for (let i = 0; i < sludgePos.count; i++) {
        const px = sludgePos.getX(i);
        const pz = sludgePos.getZ(i);
        sludgePos.setY(
          i,
          baseY[i] +
            Math.sin(px * 1.1 + localTime * 5.2) * 0.14 +
            Math.cos(pz * 1.3 + localTime * 4.0) * 0.1,
        );
      }
      sludgePos.needsUpdate = true;
      sludgeGeo.computeVertexNormals();

      rainPoops.forEach((p, i) => {
        const w = winCoords[i % winCoords.length];
        const phase = (localTime * 1.35 + i * 0.37) % 1;
        p.position.set(w[0], w[1] - phase * phase * 2.8, w[2] + phase * 1.8);
      });

      const rx = -5.5 + localProgress * 7.8;
      rickshaw.position.set(rx, riseY - 0.1, 1.4);
      rickshaw.rotation.z = Math.sin(localTime * 6) * 0.04;
      rickshaw.userData.wheels.forEach((wh) => {
        wh.rotation.x = localTime * 6.5;
      });

      // Jump boing synced @ localProgress = 0.55
      if (localProgress < 0.55) {
        charB.group.position.set(1.2 - (localProgress / 0.55) * 1.0, riseY * 0.7, 1.8);
      } else {
        const jumpP = Math.min(1, (localProgress - 0.55) / 0.14);
        const arc = Math.sin(jumpP * Math.PI) * 1.45;
        const targetX = rx - 0.5;
        charB.group.position.set(
          THREE.MathUtils.lerp(0.2, targetX, jumpP),
          riseY + 0.65 + arc,
          1.4,
        );
      }

      animateCharacterRig(charB, 'shock_jump_climb', 'panic_scream', localTime, localProgress);
    },
  };
}

export function buildVillageBackyardCutaway(): SetController {
  const root = new THREE.Group();
  const skyColor = new THREE.Color('#6EC6FF');

  addDenseCityBackdrop(root, {
    baseY: 0.2,
    zOffset: -18.5,
    spanX: 80,
    sunColor: '#FFE066',
    cloudY: 8.2,
    sunPos: [-5.4, 9.2, -30],
    skylineTint: 'golden',
    showTrees: true,
    includeRoadStrip: true,
  });

  // Lush Emerald Yard
  const grass = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.34, 8),
    toonMat('#43C667'),
  );
  grass.position.set(0, 0.17, -1.2);
  root.add(grass);

  // Underground cutaway soil strata
  const soil = new THREE.Mesh(
    new THREE.BoxGeometry(16, 4.2, 6),
    toonMat('#8D5B4C'),
  );
  soil.position.set(0, -2.1, -0.8);
  root.add(soil);

  const midStrata = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 1.4),
    toonMat('#6E4335', { polygonOffset: true }),
  );
  midStrata.position.set(0, -1.9, 2.21);
  const deepStrata = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 1.4),
    toonMat('#4A2C22', { polygonOffset: true }),
  );
  deepStrata.position.set(0, -3.4, 2.22);
  root.add(midStrata, deepStrata);

  const pitChamber = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.35, 3.0, 20, 1, false, 0, Math.PI),
    toonMat('#3B2A1E', { side: THREE.BackSide }),
  );
  pitChamber.rotation.y = Math.PI;
  pitChamber.position.set(-0.6, -1.5, 2.0);
  root.add(pitChamber);

  const pitRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.12, 8, 24),
    toonMat('#FFD166'),
  );
  pitRim.rotation.x = Math.PI / 2;
  pitRim.position.set(-0.6, 0.28, 1.6);
  root.add(pitRim);

  const pitSludge = new THREE.Mesh(
    new THREE.CylinderGeometry(1.38, 1.32, 3.0, 20),
    toonMat('#7B4E2D'),
  );
  pitSludge.position.set(-0.6, -2.6, 1.75);
  root.add(pitSludge);

  const overflowPuddle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 0.08, 20),
    toonMat('#7B4E2D'),
  );
  overflowPuddle.position.set(-0.6, 0.34, 1.6);
  root.add(overflowPuddle);

  // Golden Bamboo Outhouse + Colorful Tin Roof
  const outhouse = new THREE.Group();
  outhouse.position.set(-0.6, 0.3, -0.35);
  const walls = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.35, 1.55), toonMat('#F4A261'));
  walls.position.y = 1.18;
  outhouse.add(walls);

  for (let i = -3; i <= 3; i++) {
    const slat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 2.36, 8),
      toonMat('#E76F51'),
    );
    slat.position.set(i * 0.24, 1.18, 0.78);
    outhouse.add(slat);
  }
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.85, 0.08), toonMat('#2A9D8F'));
  door.position.set(0, 0.95, 0.8);
  outhouse.add(door);

  const tinRoof = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 1.9), toonMat('#FF595E'));
  tinRoof.position.set(0, 2.45, 0);
  tinRoof.rotation.x = 0.12;
  outhouse.add(tinRoof);
  root.add(outhouse);

  const makeBananaTree = (x: number, z: number, scale: number) => {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.18, 2.6, 10),
      toonMat('#7AE582'),
    );
    trunk.position.y = 1.3;
    tree.add(trunk);
    for (let i = 0; i < 6; i++) {
      const leaf = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.05, 0.44),
        toonMat(i % 2 === 0 ? '#40C057' : '#69DB7C'),
      );
      const ang = (i / 6) * Math.PI * 2;
      leaf.position.set(Math.cos(ang) * 0.72, 2.55, Math.sin(ang) * 0.72);
      leaf.rotation.y = -ang;
      leaf.rotation.z = -0.35;
      tree.add(leaf);
    }
    tree.position.set(x, 0.3, z);
    tree.scale.setScalar(scale);
    root.add(tree);
  };
  makeBananaTree(-3.2, -1.6, 1.15);
  makeBananaTree(3.1, -1.8, 1.0);

  const bubbles = new THREE.Group();
  for (let i = 0; i < 10; i++) {
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 10, 8),
      toonMat('#A46E44'),
    );
    bubbles.add(b);
  }
  root.add(bubbles);

  const charA = buildCharacterRig('char_a');
  charA.group.position.set(1.65, 0.32, 0.7);
  charA.group.rotation.y = -0.35;
  root.add(charA.group);

  return {
    root,
    skyColor,
    update: (localTime, localProgress) => {
      // Pit fills until overflow slosh SFX @ localProgress = 0.52
      const fillP = Math.min(1, localProgress / 0.52);
      pitSludge.position.y = -2.6 + fillP * 1.4;

      if (localProgress >= 0.52) {
        const overP = Math.min(1, (localProgress - 0.52) / 0.44);
        const radiusScale = 1 + overP * 22;
        overflowPuddle.visible = true;
        overflowPuddle.scale.set(radiusScale, 1, radiusScale);
        outhouse.rotation.z = Math.sin(localTime * 16) * 0.03 * overP;
      } else {
        overflowPuddle.visible = false;
        outhouse.rotation.z = 0;
      }

      bubbles.children.forEach((b, i) => {
        const phase = (localTime * 1.4 + i * 0.21) % 1;
        const ang = i * 1.3;
        b.position.set(
          -0.6 + Math.cos(ang) * 0.85,
          -1.0 + fillP * 1.3 + Math.sin(phase * Math.PI) * 0.45,
          1.75 + Math.sin(ang) * 0.4,
        );
        b.scale.setScalar(0.5 + Math.sin(phase * Math.PI) * 0.9);
      });

      animateCharacterRig(charA, 'proud_pose_to_panic', 'proud_to_shocked', localTime, localProgress);
    },
  };
}

export function buildDhakaBrickDrain(): SetController {
  const root = new THREE.Group();
  const skyColor = new THREE.Color('#74C7FF');

  addDenseCityBackdrop(root, {
    baseY: 0.72,
    zOffset: -15.5,
    spanX: 84,
    sunColor: '#FFE066',
    cloudY: 8.8,
    skylineTint: 'day',
    showTrees: true,
  });

  // Flanking asphalt carriageways spaced cleanly OUTSIDE the central trench (z = -1.4..+1.4)
  // Back road: z=-3.85, depth=3.2, sidewalkDepth=0.85 -> inner sidewalk ends at z = -1.40
  // Front road: z=+3.85, depth=3.2, sidewalkDepth=0.85 -> inner sidewalk ends at z = +1.40
  addProperRoad(root, {
    width: 34,
    depth: 3.2,
    y: 0.9,
    z: -3.85,
    x: -4.2,
    sidewalkDepth: 0.85,
    addSidewalks: true,
    addCurbs: true,
    addLaneDashes: true,
    addManholes: true,
    addStreetlamps: true,
    lampSpacing: 8.5,
  });
  addProperRoad(root, {
    width: 34,
    depth: 3.2,
    y: 0.9,
    z: 3.85,
    x: -4.2,
    sidewalkDepth: 0.85,
    addSidewalks: true,
    addCurbs: true,
    addLaneDashes: true,
    addManholes: false,
    addStreetlamps: false,
  });

  // Deep concrete open drainage trench walls & dark channel floor
  const trenchFloor = new THREE.Mesh(
    new THREE.BoxGeometry(20, 0.24, 2.75),
    toonMat('#2F3A45'),
  );
  trenchFloor.position.set(-3.2, 0.02, 0);
  root.add(trenchFloor);

  const wallMat = toonMat('#E5DDD0');
  const copingMat = toonMat('#FFD166');
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(20, 0.96, 0.28),
      wallMat,
    );
    wall.position.set(-3.2, 0.5, side * 1.28);
    root.add(wall);

    // Bright marigold coping seat strips where brick cover blocks lock down
    const lip = new THREE.Mesh(
      new THREE.BoxGeometry(10.6, 0.06, 0.22),
      copingMat,
    );
    lip.position.set(-1.3, 0.99, side * 1.18);
    root.add(lip);
  }

  // Stacked white concrete drainage pipes with sky-blue rims (per isometric reference)
  const makeDrainPipe = (len: number, radius = 0.28) => {
    const pg = new THREE.Group();
    const shell = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, len, 18),
      toonMat('#F2F4F8'),
    );
    shell.rotation.z = Math.PI / 2;
    const rimMat = toonMat('#5CA9E6');
    const boreMat = flatMat('#1D3557');
    for (const s of [-1, 1]) {
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(radius + 0.03, radius + 0.03, 0.14, 18),
        rimMat,
      );
      collar.rotation.z = Math.PI / 2;
      collar.position.x = s * (len * 0.5 - 0.06);
      const bore = new THREE.Mesh(
        new THREE.CircleGeometry(radius * 0.72, 16),
        boreMat,
      );
      bore.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
      bore.position.x = s * (len * 0.5 + 0.012);
      pg.add(collar, bore);
    }
    pg.add(shell);
    return pg;
  };

  // Stack of spare white/blue-rimmed pipes resting on the front curb apron
  const pipeStackCoords: [number, number, number][] = [
    [-3.6, 1.3, 2.05],
    [-3.6, 1.3, 2.62],
    [-3.6, 1.78, 2.34],
  ];
  pipeStackCoords.forEach(([px, py, pz]) => {
    const p = makeDrainPipe(2.6, 0.26);
    p.position.set(px, py, pz);
    root.add(p);
  });

  // Main horizontal outfall concrete culvert pipe connecting the trench directly to the river
  const outfallPipe = makeDrainPipe(2.8, 0.54);
  outfallPipe.position.set(6.2, 0.48, 0);
  root.add(outfallPipe);

  // Yellow hydraulic mini-excavator on far bank (per isometric reference)
  const exc = new THREE.Group();
  exc.position.set(-4.3, 1.0, -2.55);
  exc.rotation.y = -0.35;
  const trackMat = toonMat('#263238');
  for (const s of [-0.45, 0.45]) {
    const track = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 0.32), trackMat);
    track.position.set(0, 0.21, s);
    exc.add(track);
  }
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.65, 1.0), toonMat('#FFD166'));
  cabBody.position.set(-0.15, 0.72, 0);
  const cabHouse = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.72, 0.86), toonMat('#F4B400'));
  cabHouse.position.set(0.05, 1.35, 0);
  const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.9), flatMat('#1D3557'));
  cabGlass.position.set(0.24, 1.4, 0);
  const boom1 = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.22, 0.18), toonMat('#FFD166'));
  boom1.position.set(1.05, 1.45, 0);
  boom1.rotation.z = 0.58;
  const boom2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.18, 0.16), toonMat('#F4B400'));
  boom2.position.set(2.02, 1.25, 0);
  boom2.rotation.z = -0.78;
  const bucket = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.36, 0.46), toonMat('#94A3B8'));
  bucket.position.set(2.38, 0.75, 0);
  bucket.rotation.z = 0.4;
  exc.add(cabBody, cabHouse, cabGlass, boom1, boom2, bucket);
  root.add(exc);

  // Flowing sewage stream inside the unobstructed open trench
  const streamCount = 64;
  const streamGeo = new THREE.BoxGeometry(0.48, 0.18, 0.38);
  const streamMat = toonMat('#8C5832');
  const streamInst = new THREE.InstancedMesh(streamGeo, streamMat, streamCount);
  streamInst.frustumCulled = false;
  root.add(streamInst);

  // Bright vivid terracotta cover blocks dropping flush onto the trench walls
  const slabs: THREE.Group[] = [];
  const slabMat = toonMat('#F26444');
  const slabTrimMat = toonMat('#FFE5B4');
  const slabSlots: THREE.Mesh[] = [];
  const slotMat = flatMat('#FFD166', { transparent: true, opacity: 0.45 });

  for (let i = 0; i < 8; i++) {
    const xPos = -5.65 + i * 1.24;
    const sg = new THREE.Group();
    const block = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.24, 2.48), slabMat);
    const band = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.08, 2.5), slabTrimMat);
    band.position.y = -0.02;
    const notchL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.18), toonMat('#C2412A'));
    notchL.position.set(0, 0.13, -0.78);
    const notchR = notchL.clone();
    notchR.position.z = 0.78;
    sg.add(block, band, notchL, notchR);
    sg.position.set(xPos, 3.0, 0);
    root.add(sg);
    slabs.push(sg);

    // Subtle target outline strip along the trench top indicating where each slab locks in
    const slot = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.03, 2.2), slotMat);
    slot.position.set(xPos, 1.0, 0);
    root.add(slot);
    slabSlots.push(slot);
  }

  // Vivid Turquoise River Outfall on the right
  const river = new THREE.Mesh(new THREE.BoxGeometry(12, 0.65, 16), toonMat('#1FB6AA'));
  river.position.set(11.4, -0.42, 0);
  root.add(river);

  const splashRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.11, 8, 22),
    flatMat('#B2F2FF'),
  );
  splashRing.rotation.x = Math.PI / 2;
  splashRing.position.set(8.1, -0.06, 0);
  root.add(splashRing);

  const worker = buildCharacterRig('char_a');
  worker.group.position.set(2.2, 1.02, -1.85);
  addContactShadow(root, 0.42, 2.2, 1.04, -1.85, 0.24);
  root.add(worker.group);

  return {
    root,
    skyColor,
    update: (localTime, localProgress) => {
      slabs.forEach((slab, i) => {
        const startP = 0.24 + i * 0.072;
        const dropP = Math.min(1, Math.max(0, (localProgress - startP) / 0.11));
        const ease = 1 - Math.pow(1 - dropP, 3);
        slab.position.y = THREE.MathUtils.lerp(3.1, 1.12, ease);
        slab.rotation.z = (1 - ease) * 0.28;
        slabSlots[i].visible = dropP < 0.92;
      });

      for (let i = 0; i < streamCount; i++) {
        const t = (localTime * 0.85 + i / streamCount) % 1;
        const x = -9.2 + t * 17.6;
        const y =
          x > 7.2
            ? 0.44 - Math.pow((x - 7.2) * 0.85, 2)
            : 0.34 + Math.sin(localTime * 6 + i) * 0.05;
        const z = ((i % 5) - 2) * 0.38;
        _dummy.position.set(x, Math.max(-0.08, y), z);
        _dummy.rotation.set(0, 0, Math.sin(localTime * 4 + i) * 0.2);
        _dummy.scale.setScalar(0.85 + (i % 3) * 0.2);
        _dummy.updateMatrix();
        streamInst.setMatrixAt(i, _dummy.matrix);
      }
      streamInst.instanceMatrix.needsUpdate = true;

      const ringPulse = (localTime * 2.2) % 1;
      splashRing.scale.setScalar(0.5 + ringPulse * 1.65);

      animateCharacterRig(worker, 'wipe_sweat_gamcha', 'relieved_smile', localTime, localProgress);
    },
  };
}

export function buildPollutedRiverbank(): SetController {
  const root = new THREE.Group();
  const skyColor = new THREE.Color('#80DEEA');

  addDenseCityBackdrop(root, {
    baseY: 0.75,
    zOffset: -15.5,
    spanX: 84,
    sunColor: '#FFE066',
    cloudY: 8.4,
    skylineTint: 'mint',
    showTrees: true,
    includeRoadStrip: true,
  });

  // Warm sandstone ghat steps
  for (let i = 0; i < 4; i++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.35, 2.2 - i * 0.4),
      toonMat(i % 2 === 0 ? '#F4C07A' : '#E9B168'),
    );
    step.position.set(0, 0.95 - i * 0.25, -2.1 + i * 0.45);
    root.add(step);
  }

  // Rich toxic emerald-teal river
  const river = new THREE.Mesh(
    new THREE.BoxGeometry(18, 0.6, 10),
    toonMat('#1C7C7D'),
  );
  river.position.set(0, -0.25, 2.5);
  root.add(river);

  // Neon lime stink wave ribbons
  const ribbons: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.22, 0.5, 0),
      new THREE.Vector3(-0.22, 1.0, 0),
      new THREE.Vector3(0.18, 1.5, 0),
    ]);
    const rib = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 16, 0.055, 6, false),
      flatMat('#A6FF4D', { transparent: true, opacity: 0.78 }),
    );
    rib.position.set(-2.4 + i * 1.2, 0.1, 1.6 + (i % 2) * 0.6);
    root.add(rib);
    ribbons.push(rib);
  }

  // Vibrant Germ Spheres with crimson spikes
  const germs: THREE.Group[] = [];
  for (let i = 0; i < 8; i++) {
    const germ = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.18, 0),
      toonMat('#95E06C'),
    );
    germ.add(core);
    for (let s = 0; s < 4; s++) {
      const spike = new THREE.Mesh(
        new THREE.ConeGeometry(0.05, 0.16, 6),
        toonMat('#FF4D6D'),
      );
      spike.rotation.z = (s * Math.PI) / 2;
      spike.position.set(
        Math.cos((s * Math.PI) / 2) * 0.16,
        Math.sin((s * Math.PI) / 2) * 0.16,
        0,
      );
      germ.add(spike);
    }
    germ.position.set(-2.5 + i * 0.75, 0.18, 1.8 + (i % 3) * 0.5);
    root.add(germ);
    germs.push(germ);
  }

  const charB = buildCharacterRig('char_b');
  charB.group.position.set(0, 1.12, -1.6);
  addContactShadow(root, 0.45, 0, 1.13, -1.6, 0.22);
  root.add(charB.group);

  return {
    root,
    skyColor,
    update: (localTime, localProgress) => {
      ribbons.forEach((r, i) => {
        r.position.y = 0.08 + ((localTime * 0.4 + i * 0.2) % 0.8);
        r.rotation.y = Math.sin(localTime * 2.5 + i) * 0.4;
      });
      germs.forEach((g, i) => {
        g.position.y = 0.16 + Math.sin(localTime * 3.5 + i) * 0.08;
        g.rotation.y = localTime * 1.8 + i;
      });
      animateCharacterRig(charB, 'drink_water_clutch_stomach', 'dizzy_green_sick', localTime, localProgress);
    },
  };
}
