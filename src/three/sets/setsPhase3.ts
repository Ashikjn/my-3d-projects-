import * as THREE from 'three';
import { createGenerator } from '../../models/generator';
import { animateCharacterRig, buildCharacterRig } from '../characters';
import {
  addContactShadow,
  addDenseCityBackdrop,
  addProperRoad,
  flatMat,
  toonMat,
} from '../materials';
import { _dummy, type SetController } from './types';

export function buildBiogasDigesterDome(): SetController {
  const root = new THREE.Group();
  const skyColor = new THREE.Color('#1B4965');

  const ground = new THREE.Mesh(new THREE.BoxGeometry(16, 0.4, 8), toonMat('#245E7D'));
  ground.position.set(0, -0.2, 0);
  root.add(ground);

  const outerShell = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 28, 18, 0, Math.PI, 0, Math.PI * 0.52),
    toonMat('#2A9D8F', { side: THREE.DoubleSide }),
  );
  outerShell.rotation.y = Math.PI;
  outerShell.position.y = 0.05;
  root.add(outerShell);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.14, 10, 28),
    toonMat('#FFD166'),
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.08;
  root.add(rim);

  const sludge = new THREE.Mesh(
    new THREE.CylinderGeometry(3.05, 3.05, 1.05, 24),
    toonMat('#6B442A'),
  );
  sludge.position.y = 0.52;
  root.add(sludge);

  const goggleBact: THREE.Group[] = [];
  for (let i = 0; i < 9; i++) {
    const b = new THREE.Group();
    const pill = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.16, 0.22, 6, 10),
      toonMat('#5CFFBA'),
    );
    const strap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.175, 0.08, 12),
      flatMat('#1D3557'),
    );
    strap.position.y = 0.08;
    const lensL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 10), flatMat('#72DDF7'));
    lensL.rotation.x = Math.PI / 2;
    lensL.position.set(-0.07, 0.08, 0.16);
    const lensR = lensL.clone();
    lensR.position.x = 0.07;
    b.add(pill, strap, lensL, lensR);

    const ang = (i / 9) * Math.PI * 2;
    const r = 0.8 + (i % 3) * 0.65;
    b.position.set(Math.cos(ang) * r, 0.95, Math.sin(ang) * r * 0.65);
    root.add(b);
    goggleBact.push(b);
  }

  const gasPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.34, 1.4, 14),
    toonMat('#FFD166'),
  );
  gasPipe.position.set(0, 3.6, 0);
  root.add(gasPipe);

  const gasCount = 65;
  const gasInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.16, 10, 8),
    flatMat('#5CFFBA'),
    gasCount,
  );
  gasInst.frustumCulled = false;
  root.add(gasInst);

  return {
    root,
    skyColor,
    update: (localTime) => {
      goggleBact.forEach((b, idx) => {
        b.position.y = 0.95 + Math.sin(localTime * 5 + idx) * 0.15;
        b.rotation.y = localTime * 1.4 + idx;
        b.rotation.z = Math.sin(localTime * 4 + idx) * 0.18;
      });

      for (let i = 0; i < gasCount; i++) {
        const phase = (localTime * 0.48 + i / gasCount) % 1;
        const maxR = (1 - phase) * 2.2 + 0.15;
        const ang = i * 2.1 + localTime * 1.2;
        _dummy.position.set(
          Math.cos(ang) * maxR * 0.7,
          0.95 + phase * 3.1,
          Math.sin(ang) * maxR * 0.45,
        );
        _dummy.scale.setScalar(0.55 + Math.sin(phase * Math.PI) * 0.75);
        _dummy.updateMatrix();
        gasInst.setMatrixAt(i, _dummy.matrix);
      }
      gasInst.instanceMatrix.needsUpdate = true;
    },
  };
}

export function buildGeneratorToBedroom(): SetController {
  const root = new THREE.Group();
  const skyColor = new THREE.Color('#7ED6FF');

  addDenseCityBackdrop(root, {
    baseY: 0,
    zOffset: -15.5,
    spanX: 96,
    sunColor: '#FFE066',
    cloudY: 8.8,
    skylineTint: 'day',
    showTrees: true,
  });

  // Proper paved urban road stretching from the biogas generator right past the bedroom
  addProperRoad(root, {
    width: 64,
    depth: 5.4,
    y: 0,
    z: 4.1,
    sidewalkDepth: 2.2,
    addSidewalks: true,
    addCurbs: true,
    addLaneDashes: true,
    addZebraCrossing: true,
    zebraX: -0.6,
    addManholes: true,
    addStreetlamps: true,
    lampSpacing: 10,
  });

  const pad = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.3, 4.4), toonMat('#748CAB'));
  pad.position.set(-4.5, 0.15, -0.2);
  root.add(pad);

  const groundBacking = new THREE.Mesh(
    new THREE.BoxGeometry(64, 0.25, 16),
    toonMat('#51CF66'),
  );
  groundBacking.position.set(0, -0.14, -7.8);
  root.add(groundBacking);

  const generator = createGenerator();
  generator.position.set(-4.5, 0.3, 0);
  generator.rotation.y = 0.35;
  root.add(generator);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.6, 10), toonMat('#1D3557'));
  pole.position.set(-2.5, 1.8, -0.8);
  root.add(pole);

  const wireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.1, 1.1, 0),
    new THREE.Vector3(-2.5, 3.4, -0.8),
    new THREE.Vector3(0.5, 2.75, -0.4),
    new THREE.Vector3(2.8, 2.6, -1.2),
    new THREE.Vector3(3.4, 1.25, -0.9),
  ]);
  const wire = new THREE.Mesh(
    new THREE.TubeGeometry(wireCurve, 36, 0.055, 8, false),
    flatMat('#FFD166'),
  );
  root.add(wire);

  const sparks: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), flatMat('#FFF7AE'));
    root.add(s);
    sparks.push(s);
  }

  const room = new THREE.Group();
  room.position.set(4.0, 0, 0);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.3, 4.8), toonMat('#F4C07A'));
  floor.position.y = 0.15;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.2, 0.25), toonMat('#A8F0DF'));
  backWall.position.set(0, 2.25, -2.25);
  room.add(floor, backWall);

  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.55, 1.8), toonMat('#2A9D8F'));
  bedFrame.position.set(0.3, 0.55, -0.5);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.28, 1.68), toonMat('#FFF8E7'));
  mattress.position.set(0.3, 0.92, -0.5);
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.3, 1.72), toonMat('#FF6B6B'));
  blanket.position.set(-0.32, 0.94, -0.5);
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.22, 1.1), toonMat('#FFD166'));
  pillow.position.set(1.2, 1.12, -0.5);
  room.add(bedFrame, mattress, blanket, pillow);

  const fan = new THREE.Group();
  fan.position.set(0.2, 3.8, -0.3);
  const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 12), toonMat('#1D3557'));
  fan.add(fanHub);
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.04, 0.22), toonMat('#FFD166'));
    blade.rotation.y = (i * Math.PI * 2) / 3;
    blade.position.set(
      Math.cos((i * Math.PI * 2) / 3) * 0.55,
      0,
      -Math.sin((i * Math.PI * 2) / 3) * 0.55,
    );
    fan.add(blade);
  }
  room.add(fan);

  const charA = buildCharacterRig('char_a');
  charA.group.position.set(0.4, 0.85, -0.4);
  charA.group.rotation.y = -0.7;
  room.add(charA.group);

  const battery = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.52, 0.08),
    flatMat('#38E54D'),
  );
  battery.position.set(0.15, 2.3, 0.2);
  room.add(battery);

  root.add(room);

  return {
    root,
    skyColor,
    update: (localTime, localProgress) => {
      generator.userData.flywheel.rotation.x = localTime * 12;
      generator.position.y = 0.3 + Math.sin(localTime * 35) * 0.02;

      sparks.forEach((s, idx) => {
        const t = (localTime * 0.95 + idx / sparks.length) % 1;
        s.position.copy(wireCurve.getPointAt(t));
      });

      fan.rotation.y = localTime * 11;
      battery.position.y = 2.25 + Math.sin(localTime * 4) * 0.08;
      animateCharacterRig(charA, 'lounge_scroll_phone', 'relaxed_smile', localTime, localProgress);
    },
  };
}

export function buildBangladeshiWheatField(): SetController {
  const root = new THREE.Group();
  const skyColor = new THREE.Color('#87E0FF');

  addDenseCityBackdrop(root, {
    baseY: 0,
    zOffset: -19.5,
    spanX: 88,
    sunColor: '#FFE066',
    cloudY: 9.0,
    sunPos: [5.2, 9.6, -32],
    skylineTint: 'golden',
    showTrees: true,
    includeRoadStrip: true,
  });

  const ground = new THREE.Mesh(new THREE.BoxGeometry(48, 0.5, 22), toonMat('#55A630'));
  ground.position.set(0, -0.25, 0);
  root.add(ground);

  for (let i = -4; i <= 4; i++) {
    const row = new THREE.Mesh(new THREE.BoxGeometry(16, 0.14, 0.45), toonMat('#8D5B4C'));
    row.position.set(0, 0.05, i * 1.15);
    root.add(row);
  }

  const cakes: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const cake = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.26, 0.1, 12),
      toonMat('#A46E44'),
    );
    root.add(cake);
    cakes.push(cake);
  }

  const wheatCount = 160;
  const stalkGeo = new THREE.ConeGeometry(0.085, 1.48, 6);
  stalkGeo.translate(0, 0.74, 0);
  const wheatInst = new THREE.InstancedMesh(stalkGeo, toonMat('#FFC837'), wheatCount);
  wheatInst.frustumCulled = false;
  root.add(wheatInst);

  const farmer = buildCharacterRig('char_farmer');
  farmer.group.position.set(-1.5, 0.0, 2.2);
  farmer.group.rotation.y = 0.45;
  root.add(farmer.group);

  return {
    root,
    skyColor,
    update: (localTime, localProgress) => {
      cakes.forEach((cake, idx) => {
        const phase = (localTime * 0.75 + idx * 0.18) % 1;
        cake.position.set(
          THREE.MathUtils.lerp(-1.2, 2.6 - (idx % 4) * 1.1, phase),
          0.12 + Math.sin(phase * Math.PI) * 1.85,
          THREE.MathUtils.lerp(2.0, -2.5 + (idx % 5) * 1.0, phase),
        );
        cake.rotation.x = phase * 5;
      });

      const growth = Math.min(1.18, 0.18 + Math.pow(localProgress, 0.72) * 1.08);
      for (let i = 0; i < wheatCount; i++) {
        const col = i % 16;
        const row = Math.floor(i / 16);
        const x = -5.5 + col * 0.74 + (row % 2) * 0.3;
        const z = -4.2 + row * 0.78;
        const sway = Math.sin(localTime * 2.8 + x * 0.6 + z * 0.4) * 0.14;
        _dummy.position.set(x, 0.05, z);
        _dummy.rotation.set(sway * 0.5, 0, sway);
        _dummy.scale.set(1, growth * (0.85 + (i % 4) * 0.1), 1);
        _dummy.updateMatrix();
        wheatInst.setMatrixAt(i, _dummy.matrix);
      }
      wheatInst.instanceMatrix.needsUpdate = true;

      animateCharacterRig(farmer, 'toss_fertilizer_cakes', 'happy_smile', localTime, localProgress);
    },
  };
}

export function buildDiningTable(): SetController {
  const root = new THREE.Group();
  const skyColor = new THREE.Color('#FFE5B4');

  const floor = new THREE.Mesh(new THREE.BoxGeometry(12, 0.3, 10), toonMat('#F4C07A'));
  floor.position.y = -0.15;
  const wall = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 0.3), toonMat('#FFF3D6'));
  wall.position.set(0, 2.85, -3.2);
  root.add(floor, wall);

  // Sunny window in background wall revealing a vibrant city skyline silhouette
  const winPane = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.0), flatMat('#87E0FF'));
  winPane.position.set(-2.2, 2.6, -3.02);
  root.add(winPane);
  const winFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.14, 0.12),
    toonMat('#D4813B'),
  );
  winFrame.position.set(-2.2, 1.56, -2.98);
  root.add(winFrame);
  [
    [-2.9, 2.15, 0.42, 0.9, '#FF8A65'],
    [-2.42, 2.35, 0.46, 1.3, '#5FA8D3'],
    [-1.92, 2.08, 0.44, 0.78, '#FFD166'],
    [-1.45, 2.28, 0.48, 1.15, '#74C69D'],
  ].forEach(([bx, by, bw, bh, bc]) => {
    const silhouette = new THREE.Mesh(
      new THREE.PlaneGeometry(bw as number, bh as number),
      flatMat(bc as string, { polygonOffset: true }),
    );
    silhouette.position.set(bx as number, by as number, -3.0);
    root.add(silhouette);
  });

  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 1.8), toonMat('#D4813B'));
  tableTop.position.set(0, 1.05, 0.4);
  root.add(tableTop);
  for (const lx of [-1.1, 1.1]) {
    for (const lz of [-0.35, 1.15]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 1.05, 8), toonMat('#A65A2A'));
      leg.position.set(lx, 0.52, lz);
      root.add(leg);
    }
  }

  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.08, 20), toonMat('#FFFFFF'));
  plate.position.set(0, 1.16, 0.45);
  root.add(plate);

  for (let i = 0; i < 3; i++) {
    const paratha = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.38, 0.055, 16),
      toonMat('#FFB347'),
    );
    paratha.position.set((i - 1) * 0.04, 1.22 + i * 0.055, 0.45);
    root.add(paratha);
  }

  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.24, 14), toonMat('#FF6F3C'));
  cup.position.set(0.75, 1.24, 0.35);
  root.add(cup);

  const steams: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      flatMat('#FFFFFF', { transparent: true, opacity: 0.72 }),
    );
    root.add(s);
    steams.push(s);
  }

  const charA = buildCharacterRig('char_a');
  charA.group.position.set(0, 0.32, -0.55);
  root.add(charA.group);

  return {
    root,
    skyColor,
    update: (localTime, localProgress) => {
      steams.forEach((s, idx) => {
        const phase = (localTime * 0.6 + idx * 0.2) % 1;
        const baseX = idx < 3 ? 0 : 0.75;
        s.position.set(
          baseX + Math.sin(localTime * 3 + idx) * 0.08,
          1.45 + phase * 0.65,
          0.4,
        );
        s.scale.setScalar(0.5 + Math.sin(phase * Math.PI) * 0.8);
      });
      animateCharacterRig(charA, 'eat_paratha_joyfully', 'starry_eyes_yum', localTime, localProgress);
    },
  };
}

export function buildHallwayToBathroom(): SetController {
  const root = new THREE.Group();
  const skyColor = new THREE.Color('#8EE3D4');

  const floor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.3, 14), toonMat('#F4C07A'));
  floor.position.y = -0.15;
  root.add(floor);

  const wall = new THREE.Mesh(new THREE.BoxGeometry(18, 6.2, 0.35), toonMat('#8EE3D4'));
  wall.position.set(0, 3.05, -3.5);
  root.add(wall);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 3.1, 0.42), toonMat('#1D3557'));
  frame.position.set(2.2, 1.55, -3.38);
  root.add(frame);

  const doorPivot = new THREE.Group();
  doorPivot.position.set(1.38, 0, -3.2);
  const doorSlab = new THREE.Mesh(new THREE.BoxGeometry(1.64, 2.85, 0.14), toonMat('#FF6B4A'));
  doorSlab.position.set(0.82, 1.45, 0);
  doorPivot.add(doorSlab);

  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.04), flatMat('#FFFFFF'));
  plaque.position.set(0.82, 1.95, 0.08);
  const toiletBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.18, 12), flatMat('#1D3557'));
  toiletBowl.position.set(0.82, 1.88, 0.11);
  const toiletTank = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.06), flatMat('#1D3557'));
  toiletTank.position.set(0.82, 2.04, 0.11);
  doorPivot.add(plaque, toiletBowl, toiletTank);
  root.add(doorPivot);

  const rumbleRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.055, 8, 24),
      flatMat('#FF7A00', { transparent: true, opacity: 0.9 }),
    );
    ring.position.set(-1.6, 1.0, 0.4);
    root.add(ring);
    rumbleRings.push(ring);
  }

  const charA = buildCharacterRig('char_a');
  charA.group.position.set(-1.6, 0, 0.4);
  addContactShadow(root, 0.45, -1.6, 0.02, 0.4, 0.22);
  root.add(charA.group);

  return {
    root,
    skyColor,
    update: (localTime, localProgress) => {
      // Synced to manifest v2.0.0: rumble @ 0.08, door slam @ 0.45, flush @ 0.78
      if (localProgress < 0.24) {
        charA.group.visible = true;
        charA.group.position.set(-1.6, 0, 0.4);
        charA.group.rotation.y = 0;
        rumbleRings.forEach((r, idx) => {
          r.visible = true;
          const phase = (localTime * 2.4 + idx * 0.33) % 1;
          r.position.set(-1.6, 1.0, 0.65);
          r.scale.setScalar(0.6 + phase * 1.9);
          (r.material as THREE.MeshBasicMaterial).opacity = 1 - phase;
        });
        doorPivot.rotation.y = 0;
        doorPivot.position.z = -3.2;
      } else if (localProgress < 0.45) {
        const sp = (localProgress - 0.24) / 0.21;
        charA.group.visible = true;
        rumbleRings.forEach((r) => (r.visible = false));
        charA.group.position.set(
          THREE.MathUtils.lerp(-1.6, 2.2, sp),
          0,
          THREE.MathUtils.lerp(0.4, -3.1, sp),
        );
        charA.group.rotation.y = Math.PI * 0.72;
        doorPivot.rotation.y = -Math.sin(Math.min(1, sp * 1.6) * Math.PI) * 1.45;
        doorPivot.position.z = -3.2;
      } else {
        rumbleRings.forEach((r) => (r.visible = false));
        charA.group.visible = false;
        doorPivot.rotation.y = 0;
        const rattle = localProgress >= 0.78 ? Math.sin(localTime * 36) * 0.045 : 0;
        doorPivot.position.z = -3.2 + rattle;
      }

      animateCharacterRig(charA, 'clutch_belly_sprint_door_slam', 'urgent_shock', localTime, localProgress);
    },
  };
}
