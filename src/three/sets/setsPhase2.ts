import * as THREE from 'three';
import { animateCharacterRig, buildCharacterRig } from '../characters';
import {
  addContactShadow,
  addDenseCityBackdrop,
  addProperRoad,
  flatMat,
  toonMat,
} from '../materials';
import { _color, _dummy, type SetController } from './types';

function buildPlantTree(x: number, y: number, z: number, scale = 1, pine = false): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.14, 1.15, 7),
    toonMat('#7F4F24'),
  );
  trunk.position.y = 0.56;
  g.add(trunk);
  if (pine) {
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.4, 7), toonMat('#2B9348'));
    c1.position.y = 1.45;
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.2, 7), toonMat('#38B000'));
    c2.position.y = 2.08;
    const c3 = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.9, 7), toonMat('#55A630'));
    c3.position.y = 2.62;
    g.add(c1, c2, c3);
  } else {
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), toonMat('#40C057'));
    crown.position.y = 1.55;
    const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), toonMat('#69DB7C'));
    tuft.position.set(0.32, 1.35, 0.15);
    g.add(crown, tuft);
  }
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Reusable cream-and-cyan industrial water treatment warehouse inspired by the
 * isometric purification plant reference image.
 */
function buildPlantWarehouse(scale = 1): THREE.Group {
  const wh = new THREE.Group();
  const wallMat = toonMat('#EAE3D5');
  const sideMat = toonMat('#D8CFC0');
  const roofMat = toonMat('#26B5F0');
  const roofTrimMat = toonMat('#189AD3');
  const doorMat = toonMat('#C2C8D0');

  // Main body
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.55, 3.6), wallMat);
  body.position.y = 1.275;
  wh.add(body);

  // Twin pitched cyan corrugated roof halves
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.16, 3.9), roofMat);
  roofL.position.set(-1.18, 2.95, 0);
  roofL.rotation.z = 0.34;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.16, 3.9), roofTrimMat);
  roofR.position.set(1.18, 2.95, 0);
  roofR.rotation.z = -0.34;
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 3.95), flatMat('#59CEFA'));
  ridge.position.set(0, 3.42, 0);
  wh.add(roofL, roofR, ridge);

  // Triangular gable end wall
  const gableGeo = new THREE.ConeGeometry(2.4, 1.05, 4);
  gableGeo.rotateY(Math.PI / 4);
  gableGeo.scale(1.42, 0.9, 1.05);
  const gable = new THREE.Mesh(gableGeo, sideMat);
  gable.position.set(0, 2.86, 0);
  wh.add(gable);

  // Bright skylights on front roof slope
  for (const sx of [-1.0, 0.4]) {
    const sky = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.72), flatMat('#CFF4FC'));
    sky.position.set(sx + 0.18, 3.04, 1.15);
    sky.rotation.z = sx < 0 ? 0.34 : -0.34;
    wh.add(sky);
  }

  // Twin roll-up garage doors on front face
  for (const dx of [-1.15, 1.15]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.68, 0.1), toonMat('#8E98A4'));
    frame.position.set(dx, 0.84, 1.81);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.56, 0.12), doorMat);
    door.position.set(dx, 0.78, 1.82);
    wh.add(frame, door);
    // Subtle shutter slats
    for (let s = 0; s < 5; s++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.03, 0.14), flatMat('#9CA3AF'));
      slat.position.set(dx, 0.25 + s * 0.28, 1.83);
      wh.add(slat);
    }
  }

  // Side ribbon windows
  for (const wz of [-0.9, 0.45]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.95), flatMat('#72DDF7'));
    win.position.set(2.42, 1.65, wz);
    wh.add(win);
  }

  // Dark-blue chemical drums beside doors
  const drumMat = toonMat('#24476B');
  const ringMat = toonMat('#94A3B8');
  for (const [bx, bz] of [
    [-2.15, 2.2],
    [-1.78, 2.45],
    [-2.15, 2.68],
    [2.1, 2.3],
  ]) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.54, 12), drumMat);
    drum.position.set(bx, 0.27, bz);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 12), ringMat);
    band.position.set(bx, 0.36, bz);
    wh.add(drum, band);
  }

  wh.scale.setScalar(scale);
  return wh;
}

/**
 * Reusable twin tall beige/white cylindrical storage silos with exterior ladders
 * and curved dark transfer pipes matching the isometric treatment plant reference.
 */
function buildTwinSilos(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = toonMat('#F0EADF');
  const rimMat = toonMat('#D5CCB8');
  const pipeMat = toonMat('#2B3A4A');
  const ladderMat = flatMat('#334155');

  const siloXs = [-1.18, 1.18];
  siloXs.forEach((sx, idx) => {
    const h = idx === 0 ? 4.2 : 4.55;
    const silo = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, h, 24), bodyMat);
    silo.position.set(sx, h * 0.5, 0);
    const cap = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.09, 8, 24), rimMat);
    cap.rotation.x = Math.PI / 2;
    cap.position.set(sx, h, 0);
    const topRecess = new THREE.Mesh(new THREE.CircleGeometry(0.86, 20), toonMat('#CFC6B4'));
    topRecess.rotation.x = -Math.PI / 2;
    topRecess.position.set(sx, h - 0.05, 0);
    g.add(silo, cap, topRecess);

    // Exterior metal ladder
    for (const side of [-0.14, 0.14]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.035, h - 0.2, 0.04), ladderMat);
      rail.position.set(sx + side, h * 0.5, 0.99);
      g.add(rail);
    }
    for (let r = 0; r < 10; r++) {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.03, 0.03), ladderMat);
      rung.position.set(sx, 0.4 + r * ((h - 0.6) / 10), 1.0);
      g.add(rung);
    }

    // Dark-blue vertical transfer pipe along left rim of each silo
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx - 0.85, h - 0.2, 0.45),
      new THREE.Vector3(sx - 1.15, h + 0.18, 0.45),
      new THREE.Vector3(sx - 1.15, 0.35, 0.45),
    ]);
    const pipe = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.075, 8, false), pipeMat);
    g.add(pipe);
  });

  g.scale.setScalar(scale);
  return g;
}

/**
 * Reusable overhead steel bridge walkway + white railings + access steps across a clarifier basin.
 */
function buildClarifierBridge(width: number, y: number): THREE.Group {
  const b = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, 0.72), toonMat('#243447'));
  deck.position.set(0, y, 0);
  b.add(deck);

  const railMat = flatMat('#F4F6F8');
  for (const side of [-0.34, 0.34]) {
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.04, 0.04), railMat);
    topRail.position.set(0, y + 0.42, side);
    b.add(topRail);
    const postCount = 6;
    for (let i = 0; i < postCount; i++) {
      const px = -width * 0.48 + i * ((width * 0.96) / (postCount - 1));
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.42, 0.035), railMat);
      post.position.set(px, y + 0.21, side);
      b.add(post);
    }
  }

  // Short access stairs at right end
  for (let s = 0; s < 4; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.68), toonMat('#334155'));
    step.position.set(width * 0.5 + 0.14 + s * 0.2, y - 0.12 - s * 0.18, 0);
    b.add(step);
  }
  return b;
}

/**
 * Isometric underground pumping station cutaway matching reference 6346023_25008.jpg:
 * cream tiled room, 3 parallel cobalt-blue centrifugal pumps with white shafts & yellow valves,
 * bold blue suction/discharge manifolds + vertical riser pipe, concrete stairs & mezzanine
 * walkway with handrail, 4 electrical control cabinets, and interactive green button.
 */
export function buildUndergroundPumpingStation(): SetController {
  const root = new THREE.Group();
  const skyColor = new THREE.Color('#6EC6FF');

  addDenseCityBackdrop(root, {
    baseY: 2.85,
    zOffset: -15.5,
    spanX: 88,
    sunColor: '#FFE066',
    cloudY: 10.6,
    skylineTint: 'day',
    showTrees: true,
  });

  // Proper surface-level asphalt street above the underground cutaway
  addProperRoad(root, {
    width: 44,
    depth: 4.8,
    y: 2.85,
    z: -2.2,
    sidewalkDepth: 1.4,
    addSidewalks: true,
    addCurbs: true,
    addLaneDashes: true,
    addZebraCrossing: true,
    zebraX: -2.6,
    addManholes: true,
    addStreetlamps: true,
    lampSpacing: 9.0,
  });

  // Soil foundation slab underneath the cutaway chamber
  const foundation = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 0.58, 7.6),
    toonMat('#8B5A3C'),
  );
  foundation.position.set(0, -4.15, 0.2);
  root.add(foundation);

  // Cream tiled concrete chamber floor
  const chamberFloor = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 0.28, 7.4),
    toonMat('#EAE0C8'),
  );
  chamberFloor.position.set(0, -3.72, 0.2);
  root.add(chamberFloor);

  // Subtle floor tile grid lines
  const gridMat = flatMat('#D8CCA8', { polygonOffset: true });
  for (let gx = -4; gx <= 4; gx++) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.015, 7.2), gridMat);
    line.position.set(gx * 1.15, -3.575, 0.2);
    root.add(line);
  }
  for (let gz = -2; gz <= 2; gz++) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.015, 0.03), gridMat);
    line.position.set(0, -3.575, gz * 1.2 + 0.2);
    root.add(line);
  }

  // Thick cream concrete cutaway walls (back + left side)
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 6.2, 0.45),
    toonMat('#F2E9D8'),
  );
  backWall.position.set(0, -0.62, -3.3);
  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 6.2, 7.2),
    toonMat('#E3D8C1'),
  );
  leftWall.position.set(-5.5, -0.62, 0.2);
  root.add(backWall, leftWall);

  // Bold cobalt-blue suction & discharge manifold pipes along back wall
  const pipeBlueMat = toonMat('#2D67B2');
  const pipeDarkBlue = toonMat('#1E4E8C');
  const flangeMat = toonMat('#173B6A');
  const valveYellowMat = toonMat('#FFD166');
  const shaftWhiteMat = toonMat('#F4F6F8');

  // Lower suction manifold
  const suctionPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 9.8, 18),
    pipeDarkBlue,
  );
  suctionPipe.rotation.z = Math.PI / 2;
  suctionPipe.position.set(-0.6, -2.35, -2.65);
  root.add(suctionPipe);

  // Upper discharge manifold
  const dischargePipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 9.4, 18),
    pipeBlueMat,
  );
  dischargePipe.rotation.z = Math.PI / 2;
  dischargePipe.position.set(-0.85, 0.35, -2.65);
  root.add(dischargePipe);

  // Vertical riser lifting sewage straight back up to the street level
  const liftRiser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 6.4, 18),
    pipeBlueMat,
  );
  liftRiser.position.set(3.45, -0.35, -2.45);
  root.add(liftRiser);

  // 3 parallel cobalt-blue centrifugal pumps on raised cream plinths
  const pumpXs = [-3.4, -1.0, 1.4];
  let heroImpeller: THREE.Group | null = null;

  pumpXs.forEach((px, idx) => {
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 0.32, 3.1),
      toonMat('#DDD2BA'),
    );
    plinth.position.set(px, -3.42, -0.05);
    root.add(plinth);

    // Pump baseplate
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.14, 2.75),
      pipeBlueMat,
    );
    base.position.set(px, -3.2, -0.05);
    root.add(base);

    // Volute pump casing
    const volute = new THREE.Mesh(
      new THREE.CylinderGeometry(0.54, 0.54, 0.62, 20),
      pipeBlueMat,
    );
    volute.rotation.z = Math.PI / 2;
    volute.position.set(px, -2.65, -0.65);
    root.add(volute);

    // White coupling shaft connecting volute to electric motor
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.9, 14),
      shaftWhiteMat,
    );
    shaft.rotation.x = Math.PI / 2;
    shaft.position.set(px, -2.68, 0.05);
    root.add(shaft);

    // Blue cylindrical electric motor
    const motor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.85, 16),
      pipeDarkBlue,
    );
    motor.rotation.x = Math.PI / 2;
    motor.position.set(px, -2.68, 0.82);
    root.add(motor);

    // Suction branch from back manifold to volute
    const sucBranch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 1.85, 14),
      pipeDarkBlue,
    );
    sucBranch.rotation.x = Math.PI / 2;
    sucBranch.position.set(px, -2.42, -1.72);
    root.add(sucBranch);

    // Vertical discharge riser + bright flange + yellow handwheel valve
    const disBranch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 2.95, 14),
      pipeBlueMat,
    );
    disBranch.position.set(px, -1.15, -0.65);
    const topElbow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 2.15, 14),
      pipeBlueMat,
    );
    topElbow.rotation.x = Math.PI / 2;
    topElbow.position.set(px, 0.35, -1.65);
    const flange = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.12, 16),
      flangeMat,
    );
    flange.position.set(px, -1.88, -0.65);

    const valveWheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.045, 8, 18),
      valveYellowMat,
    );
    valveWheel.position.set(px, -1.88, -0.22);
    const valveStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.38, 8),
      valveYellowMat,
    );
    valveStem.rotation.x = Math.PI / 2;
    valveStem.position.set(px, -1.88, -0.44);

    root.add(disBranch, topElbow, flange, valveWheel, valveStem);

    // Add spinning white impeller visual on the right-most hero pump
    if (idx === 2) {
      const imp = new THREE.Group();
      imp.position.set(px + 0.34, -2.65, -0.65);
      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12),
        valveYellowMat,
      );
      hub.rotation.z = Math.PI / 2;
      imp.add(hub);
      for (let b = 0; b < 6; b++) {
        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.42, 0.11),
          shaftWhiteMat,
        );
        blade.rotation.x = (b * Math.PI) / 3;
        imp.add(blade);
      }
      root.add(imp);
      heroImpeller = imp;
    }
  });

  // Glowing golden upward lift chevrons beside vertical riser pipe
  const chevrons: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const ch = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.36, 3),
      flatMat('#FFD166'),
    );
    ch.position.set(4.15, -2.6 + i * 1.45, -2.1);
    root.add(ch);
    chevrons.push(ch);
  }

  // Right-side upper mezzanine control platform + staircase + 4 electrical cabinets
  const mezz = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.32, 6.2),
    toonMat('#E8DEC8'),
  );
  mezz.position.set(4.35, -0.65, -0.25);
  root.add(mezz);

  // Concrete stair steps rising up to the mezzanine along front-right edge
  for (let s = 0; s < 7; s++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.38, 0.56),
      toonMat('#DDD2BA'),
    );
    step.position.set(4.35, -3.4 + s * 0.41, 3.05 - s * 0.34);
    root.add(step);
  }

  // Steel mezzanine safety handrail
  const railMat = flatMat('#6C7A89');
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 5.1), railMat);
  railTop.position.set(3.15, 0.18, -0.7);
  const railMid = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 5.1), railMat);
  railMid.position.set(3.15, -0.18, -0.7);
  root.add(railTop, railMid);
  for (let p = 0; p < 5; p++) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, 0.06), railMat);
    post.position.set(3.15, -0.2, -3.0 + p * 1.15);
    root.add(post);
  }

  // 4 crisp electrical control cabinets standing on blue legs (per reference 6346023_25008.jpg)
  const cabZ = [-2.55, -1.4, -0.25, 0.9];
  let greenBtn: THREE.Mesh | null = null;
  cabZ.forEach((cz, idx) => {
    const cab = new THREE.Group();
    cab.position.set(4.85, -0.49, cz);
    for (const ls of [-0.24, 0.24]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.12), pipeBlueMat);
      leg.position.set(0, 0.275, ls);
      cab.add(leg);
    }
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.38, 0.82), toonMat('#ECEEF2'));
    box.position.set(0, 1.18, 0);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.58), flatMat('#C5CCD6'));
    panel.position.set(-0.26, 1.25, 0);
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.08, 0.08),
      flatMat(idx === 2 ? '#38E54D' : '#FFD166'),
    );
    led.position.set(-0.27, 1.62, 0.16);
    cab.add(box, panel, led);
    root.add(cab);

    if (idx === 2) {
      greenBtn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.16, 0.12, 14),
        flatMat('#38E54D'),
      );
      greenBtn.rotation.z = Math.PI / 2;
      greenBtn.position.set(4.56, 0.58, cz);
      root.add(greenBtn);
    }
  });

  // Animated sewage spheres rising inside the vertical blue riser
  const partCount = 34;
  const partInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.18, 8, 8),
    flatMat('#72DDF7'),
    partCount,
  );
  partInst.frustumCulled = false;
  root.add(partInst);

  // Engineer standing cleanly on mezzanine pressing the big green control button
  const engineer = buildCharacterRig('char_engineer');
  engineer.group.position.set(3.85, -0.49, -0.25);
  engineer.group.rotation.y = Math.PI / 2;
  addContactShadow(root, 0.4, 3.85, -0.48, -0.25, 0.24);
  root.add(engineer.group);

  return {
    root,
    skyColor,
    update: (localTime, localProgress) => {
      const pumpActive = localProgress >= 0.72;
      const speed = pumpActive ? 1.35 : 0.42;
      if (heroImpeller) {
        heroImpeller.rotation.x = -localTime * (pumpActive ? 9.5 : 2.0);
      }

      chevrons.forEach((ch, idx) => {
        const pulse = (localTime * (pumpActive ? 2.6 : 0.7) + idx * 0.25) % 1;
        ch.position.y = -2.8 + pulse * 5.6;
      });

      if (greenBtn) {
        const pressDip =
          localProgress > 0.67 && localProgress < 0.76
            ? Math.sin(((localProgress - 0.67) / 0.09) * Math.PI) * 0.08
            : 0;
        greenBtn.position.x = 4.56 + pressDip;
      }

      for (let i = 0; i < partCount; i++) {
        const t = (localTime * speed * 0.55 + i / partCount) % 1;
        _dummy.position.set(
          3.45 + Math.sin(localTime * 6 + i) * 0.14,
          -3.0 + t * 5.8,
          -1.92,
        );
        _dummy.scale.setScalar(0.75 + (i % 3) * 0.2);
        _dummy.updateMatrix();
        partInst.setMatrixAt(i, _dummy.matrix);
      }
      partInst.instanceMatrix.needsUpdate = true;

      animateCharacterRig(engineer, 'press_big_green_button', 'confident_nod', localTime, localProgress);
    },
  };
}

/**
 * Isometric wastewater treatment plant inlet campus inspired by uploaded references:
 * lush green grounds, brown access paths, cream intake channel with bar screen catching trash,
 * cream warehouse with cyan corrugated roof & roll-up doors, twin blue pressure filters & silos.
 */
export function buildTreatmentPlantInlet(): SetController {
  const root = new THREE.Group();
  const skyColor = new THREE.Color('#7BE0FF');

  addDenseCityBackdrop(root, {
    baseY: 0,
    zOffset: -18.5,
    spanX: 88,
    sunColor: '#FFE066',
    cloudY: 9.2,
    skylineTint: 'cool',
    showTrees: true,
    includeRoadStrip: true,
  });

  // Lush lime-green treatment plant campus ground
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(24, 0.36, 18), toonMat('#76C858'));
  lawn.position.set(0, -0.18, -1.0);
  root.add(lawn);

  // Warm brown access paths across the campus
  const pathMat = toonMat('#9E6B4B', { polygonOffset: true });
  const pathMain = new THREE.Mesh(new THREE.BoxGeometry(18, 0.04, 1.4), pathMat);
  pathMain.position.set(0, 0.015, 2.75);
  const pathCross = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 8.5), pathMat);
  pathCross.position.set(-1.6, 0.015, -1.2);
  root.add(pathMain, pathCross);

  // Hero cream warehouse with bright cyan corrugated roof & twin roll-up doors
  const warehouse = buildPlantWarehouse(0.95);
  warehouse.position.set(2.8, 0, -4.4);
  root.add(warehouse);

  // Twin tall white cylindrical storage silos behind the warehouse
  const silos = buildTwinSilos(0.88);
  silos.position.set(-2.9, 0, -5.2);
  root.add(silos);

  // Twin vertical blue pressure filter vessels (matching reference 6346020_25005.jpg)
  const filterGroup = new THREE.Group();
  filterGroup.position.set(-5.6, 0, -1.4);
  for (const fx of [-0.65, 0.65]) {
    const vessel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 2.4, 18),
      toonMat('#2563EB'),
    );
    vessel.position.set(fx, 1.35, 0);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      toonMat('#2563EB'),
    );
    dome.position.set(fx, 2.55, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.45, 0.24), toonMat('#334155'));
    leg.position.set(fx, 0.22, 0);
    filterGroup.add(vessel, dome, leg);
  }
  const fWalk = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.55), flatMat('#F4F6F8'));
  fWalk.position.set(0, 1.85, 0.65);
  filterGroup.add(fWalk);
  root.add(filterGroup);

  // Decorative campus pine & round trees
  [
    [-7.8, 0, -4.8, 1.1, true],
    [-6.2, 0, 2.6, 0.9, false],
    [6.6, 0, -3.4, 1.15, true],
    [7.4, 0, 2.4, 0.95, true],
  ].forEach(([tx, ty, tz, sc, pine]) => {
    root.add(buildPlantTree(tx as number, ty as number, tz as number, sc as number, pine as boolean));
  });

  // Hero foreground cream concrete intake channel with steel bar screen
  const channel = new THREE.Group();
  channel.position.set(0, 0, 1.35);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.3, 3.2), toonMat('#E8E1D3'));
  floor.position.set(0, 0.15, 0);
  const wallB = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.45, 0.32), toonMat('#F0E9DC'));
  wallB.position.set(0, 0.72, -1.55);
  const wallF = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 0.72, 0.26),
    toonMat('#EAE3D5', { transparent: true, opacity: 0.42 }),
  );
  wallF.position.set(0, 0.52, 1.55);
  channel.add(floor, wallB, wallF);

  const screenGroup = new THREE.Group();
  screenGroup.position.set(0.55, 0.9, 0);
  screenGroup.rotation.z = -0.32;
  const barMat = toonMat('#1D3557');
  for (let i = -6; i <= 6; i++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 2.25, 8), barMat);
    bar.position.z = i * 0.22;
    screenGroup.add(bar);
  }
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 3.15), toonMat('#FFD166'));
  topBeam.position.y = 1.1;
  screenGroup.add(topBeam);
  channel.add(screenGroup);

  root.add(channel);

  const flowCount = 60;
  const flowInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.55, 0.14, 0.36),
    toonMat('#2CC5F6'),
    flowCount,
  );
  flowInst.frustumCulled = false;
  root.add(flowInst);

  // Vivid polythene bags & bright chips packets stopping against the steel bar screen
  const trashItems: THREE.Mesh[] = [];
  const trashColors = ['#FFD32A', '#FF4757', '#3742FA', '#06D6A0', '#FFFFFF'];
  for (let i = 0; i < 12; i++) {
    const isChips = i % 2 === 0;
    const mesh = new THREE.Mesh(
      isChips ? new THREE.BoxGeometry(0.38, 0.52, 0.14) : new THREE.DodecahedronGeometry(0.24, 0),
      toonMat(trashColors[i % trashColors.length]),
    );
    mesh.position.set(-4.2 + (i % 4) * 0.9, 0.55 + (i % 3) * 0.25, 0.5 + (i % 5) * 0.38);
    root.add(mesh);
    trashItems.push(mesh);
  }

  // Engineer inspection catwalk
  const catwalk = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.16, 3.8), toonMat('#FF7B38'));
  catwalk.position.set(1.2, 1.85, 1.35);
  root.add(catwalk);

  const engineer = buildCharacterRig('char_engineer');
  engineer.group.position.set(1.2, 1.94, 0.55);
  engineer.group.rotation.y = -0.3;
  root.add(engineer.group);

  return {
    root,
    skyColor,
    update: (localTime, localProgress) => {
      for (let i = 0; i < flowCount; i++) {
        const t = (localTime * 0.55 + i / flowCount) % 1;
        _dummy.position.set(
          -4.9 + t * 9.8,
          0.44 + Math.sin(localTime * 5 + i) * 0.06,
          1.35 + ((i % 5) - 2) * 0.52,
        );
        _dummy.scale.setScalar(0.85);
        _dummy.updateMatrix();
        flowInst.setMatrixAt(i, _dummy.matrix);
      }
      flowInst.instanceMatrix.needsUpdate = true;

      trashItems.forEach((m, idx) => {
        const drift = Math.min(1, localProgress * 1.4 + idx * 0.05);
        const startX = -4.2 + (idx % 3) * 0.85;
        const stopX = 0.05 - (idx % 3) * 0.2;
        m.position.x = THREE.MathUtils.lerp(startX, stopX, drift);
        m.position.y = 0.62 + Math.sin(localTime * 4 + idx) * 0.09;
        m.rotation.x = Math.sin(localTime * 3 + idx) * 0.3;
        m.rotation.z = Math.cos(localTime * 2.5 + idx) * 0.25;
      });

      animateCharacterRig(engineer, 'check_clipboard', 'focused', localTime, localProgress);
    },
  };
}

/**
 * Isometric clarifier & aeration tank campus matching 39094625_2212...jpg:
 * lush green ground, brown paths, 2 large white circular concrete basins with bright cyan water,
 * dark-slate steel bridge walkways & stairs, twin tall silos & blue-roofed warehouse backdrop,
 * plus front cutaway windows revealing settling sludge, floating oil, O2 bubbles & bacteria.
 */
export function buildTreatmentPlantTanks(): SetController {
  const root = new THREE.Group();
  const skyColor = new THREE.Color('#7BE0FF');

  addDenseCityBackdrop(root, {
    baseY: 0,
    zOffset: -19.5,
    spanX: 88,
    sunColor: '#FFE066',
    cloudY: 9.0,
    skylineTint: 'mint',
    showTrees: true,
    includeRoadStrip: true,
  });

  // Lush lime-green campus lawn + brown access walkways
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(24, 0.36, 18), toonMat('#76C858'));
  lawn.position.set(0, -0.18, -1.0);
  root.add(lawn);

  const pathMat = toonMat('#9E6B4B', { polygonOffset: true });
  const pathH = new THREE.Mesh(new THREE.BoxGeometry(16, 0.04, 1.3), pathMat);
  pathH.position.set(0, 0.015, 2.75);
  const pathV = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.04, 9.0), pathMat);
  pathV.position.set(0, 0.015, -1.2);
  root.add(pathH, pathV);

  // Iconic background silos + blue-roofed warehouse from reference
  const warehouse = buildPlantWarehouse(0.88);
  warehouse.position.set(3.2, 0, -5.8);
  const silos = buildTwinSilos(0.88);
  silos.position.set(-2.6, 0, -6.2);
  root.add(warehouse, silos);

  [
    [-7.4, 0, -3.5, 1.05, true],
    [-6.6, 0, 2.9, 0.85, false],
    [7.2, 0, -2.5, 1.1, true],
    [6.8, 0, 2.8, 0.9, true],
  ].forEach(([tx, ty, tz, sc, pine]) => {
    root.add(buildPlantTree(tx as number, ty as number, tz as number, sc as number, pine as boolean));
  });

  // Build crisp white circular concrete clarifier basin with open front cutaway window
  const makeBasin = (x: number, waterHex: string) => {
    const g = new THREE.Group();
    g.position.set(x, 0, 0.25);

    const earthRing = new THREE.Mesh(
      new THREE.CylinderGeometry(2.65, 2.75, 0.14, 28),
      toonMat('#9E6B4B'),
    );
    earthRing.position.y = 0.07;
    g.add(earthRing);

    // Back 240° concrete shell (open front 120° so viewer sees sludge/bubbles cleanly!)
    const shell = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 2.35, 2.15, 28, 1, true, Math.PI * 0.35, Math.PI * 1.3),
      toonMat('#EAE3D5', { side: THREE.DoubleSide }),
    );
    shell.position.y = 1.22;
    g.add(shell);

    const outerRim = new THREE.Mesh(
      new THREE.TorusGeometry(2.32, 0.16, 10, 32),
      toonMat('#F2ECE0'),
    );
    outerRim.rotation.x = Math.PI / 2;
    outerRim.position.y = 2.32;
    g.add(outerRim);

    const baseDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(2.34, 2.34, 0.2, 28),
      toonMat('#D8CFC0'),
    );
    baseDisk.position.y = 0.2;
    g.add(baseDisk);

    // Translucent cyan water body + bright surface ring
    const waterBody = new THREE.Mesh(
      new THREE.CylinderGeometry(2.18, 2.18, 1.72, 26),
      toonMat(waterHex, { transparent: true, opacity: 0.46, depthWrite: false }),
    );
    waterBody.position.y = 1.18;
    waterBody.renderOrder = 2;
    g.add(waterBody);

    // Overhead dark-slate steel bridge walkway with white railings & stairs
    const bridge = buildClarifierBridge(4.75, 2.48);
    bridge.rotation.y = x < 0 ? 0.22 : -0.22;
    g.add(bridge);

    root.add(g);
    return g;
  };

  makeBasin(-2.95, '#2CC5F6');
  const sludgeLayer = new THREE.Mesh(
    new THREE.CylinderGeometry(2.14, 2.14, 0.52, 24),
    toonMat('#6B442A'),
  );
  sludgeLayer.position.set(-2.95, 0.52, 0.25);
  root.add(sludgeLayer);

  const oilLayer = new THREE.Mesh(
    new THREE.CylinderGeometry(2.14, 2.14, 0.22, 24),
    toonMat('#FFD93D'),
  );
  oilLayer.position.set(-2.95, 1.98, 0.25);
  root.add(oilLayer);

  makeBasin(2.95, '#26E0A8');

  // Connecting cobalt-blue transfer pipe between basins
  const transferPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 1.85, 12),
    toonMat('#2563EB'),
  );
  transferPipe.rotation.z = Math.PI / 2;
  transferPipe.position.set(0, 1.82, 0.25);
  root.add(transferPipe);

  // Instanced rising oxygen bubbles in right aeration basin
  const bubbleCount = 65;
  const bubbleInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.11, 8, 8),
    flatMat('#E0FBFC'),
    bubbleCount,
  );
  bubbleInst.frustumCulled = false;
  root.add(bubbleInst);

  // Instanced feasting friendly bacteria
  const bactCount = 52;
  const bactInst = new THREE.InstancedMesh(
    new THREE.CapsuleGeometry(0.085, 0.16, 4, 8),
    toonMat('#FFFFFF'),
    bactCount,
  );
  bactInst.frustumCulled = false;
  for (let i = 0; i < bactCount; i++) {
    _color.set(i % 2 === 0 ? '#06D6A0' : '#FFD166');
    bactInst.setColorAt(i, _color);
  }
  if (bactInst.instanceColor) bactInst.instanceColor.needsUpdate = true;
  root.add(bactInst);

  return {
    root,
    skyColor,
    update: (localTime, localProgress) => {
      const sep = Math.min(1, localProgress * 1.45);
      sludgeLayer.scale.y = 0.45 + sep * 0.9;
      sludgeLayer.position.y = 0.3 + sludgeLayer.scale.y * 0.26;
      oilLayer.position.y = THREE.MathUtils.lerp(1.45, 2.02, sep);

      for (let i = 0; i < bubbleCount; i++) {
        const phase = (localTime * 0.78 + i / bubbleCount) % 1;
        const angle = i * 2.3;
        const r = ((i % 7) / 7) * 1.65;
        _dummy.position.set(
          2.95 + Math.cos(angle) * r,
          0.42 + phase * 1.85,
          0.25 + Math.sin(angle) * r,
        );
        _dummy.scale.setScalar(0.6 + (i % 3) * 0.35);
        _dummy.rotation.set(0, 0, 0);
        _dummy.updateMatrix();
        bubbleInst.setMatrixAt(i, _dummy.matrix);
      }
      bubbleInst.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < bactCount; i++) {
        const ang = localTime * 1.85 + i * 0.7;
        const r = 0.45 + ((i % 9) / 9) * 1.45;
        const y = 0.65 + ((i * 0.17 + localTime * 0.25) % 1.25);
        const chomp = 1 + Math.sin(localTime * 14 + i) * 0.18;
        _dummy.position.set(2.95 + Math.cos(ang) * r, y, 0.25 + Math.sin(ang) * r);
        _dummy.rotation.set(localTime * 2 + i, ang, 0);
        _dummy.scale.set(chomp, 1 / chomp, chomp);
        _dummy.updateMatrix();
        bactInst.setMatrixAt(i, _dummy.matrix);
      }
      bactInst.instanceMatrix.needsUpdate = true;
    },
  };
}

/**
 * Isometric UV disinfection & clean twin-pipe river outfall inspired by reference 6346020_25005.jpg.
 */
export function buildTreatmentPlantOutflow(): SetController {
  const root = new THREE.Group();
  const skyColor = new THREE.Color('#80E5FF');

  addDenseCityBackdrop(root, {
    baseY: 0.4,
    zOffset: -18.5,
    spanX: 88,
    sunColor: '#FFE066',
    cloudY: 9.0,
    skylineTint: 'cool',
    showTrees: true,
    includeRoadStrip: true,
  });

  // Elevated green plant terrace behind the headwall
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(22, 1.5, 11), toonMat('#76C858'));
  terrace.position.set(0, 0.75, -7.2);
  root.add(terrace);

  // Plant warehouse + tall white silos crowning the riverbank background
  const warehouse = buildPlantWarehouse(0.75);
  warehouse.position.set(-3.4, 1.5, -6.2);
  const silos = buildTwinSilos(0.72);
  silos.position.set(3.4, 1.5, -6.4);
  root.add(warehouse, silos);

  [
    [-7.2, 1.5, -4.6, 0.95, true],
    [7.0, 1.5, -4.2, 1.0, true],
  ].forEach(([tx, ty, tz, sc, pine]) => {
    root.add(buildPlantTree(tx as number, ty as number, tz as number, sc as number, pine as boolean));
  });

  // Crisp concrete outfall headwall
  const headwall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.8, 1.4), toonMat('#EAE3D5'));
  headwall.position.set(0, 1.4, -2.0);
  const coping = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.24, 1.65), toonMat('#F5EFE4'));
  coping.position.set(0, 2.85, -2.0);
  root.add(headwall, coping);

  // Twin large outfall concrete/steel pipes (matching reference 6346020_25005.jpg bottom row)
  const pipeOffsets = [-1.45, 1.45];
  pipeOffsets.forEach((ox) => {
    const p = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.62, 2.1, 20),
      toonMat('#B8C2CC'),
    );
    p.rotation.x = Math.PI / 2;
    p.position.set(ox, 1.72, -1.25);
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.09, 8, 20),
      toonMat('#5CA9E6'),
    );
    rim.position.set(ox, 1.72, -0.2);
    const bore = new THREE.Mesh(new THREE.CircleGeometry(0.54, 18), flatMat('#1D3557'));
    bore.position.set(ox, 1.72, -0.19);
    root.add(p, rim, bore);
  });

  // Overhead violet UV disinfection lamp rack spanning across both outfall streams
  const uvFrame = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 0.3), toonMat('#1D3557'));
  uvFrame.position.set(0, 3.0, -0.15);
  root.add(uvFrame);
  const uvBeams: THREE.Mesh[] = [];
  for (let i = -2; i <= 2; i++) {
    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 1.9, 12),
      flatMat('#B565FF'),
    );
    lamp.rotation.x = Math.PI / 2;
    lamp.position.set(i * 1.15, 2.86, 0.55);
    root.add(lamp);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.44, 1.65, 12),
      flatMat('#E0AAFF', { transparent: true, opacity: 0.36, depthWrite: false }),
    );
    beam.position.set(i * 1.15, 1.95, 0.55);
    root.add(beam);
    uvBeams.push(beam);
  }

  // Sparkling turquoise clean river
  const cleanRiver = new THREE.Mesh(new THREE.BoxGeometry(22, 0.85, 10), toonMat('#00C8FF'));
  cleanRiver.position.set(0, -0.35, 3.1);
  root.add(cleanRiver);

  // Dual bright cascading water arcs pouring from both twin outfall pipes
  const dropCount = 80;
  const dropInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.16, 8, 8),
    flatMat('#B2F2FF'),
    dropCount,
  );
  dropInst.frustumCulled = false;
  root.add(dropInst);

  // Happy jumping fish in the purified water
  const fishList: THREE.Group[] = [];
  const fishColors = ['#FFD166', '#FF6B4A', '#38E54D'];
  for (let i = 0; i < 3; i++) {
    const fish = new THREE.Group();
    const fBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 10),
      toonMat(fishColors[i]),
    );
    fBody.scale.set(1.4, 0.85, 0.6);
    const fTail = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.28, 4),
      toonMat(fishColors[i]),
    );
    fTail.rotation.z = -Math.PI / 2;
    fTail.position.x = -0.32;
    fish.add(fBody, fTail);
    fish.position.set(-2.0 + i * 2.0, 0.0, 2.5 + (i % 2) * 0.65);
    root.add(fish);
    fishList.push(fish);
  }

  return {
    root,
    skyColor,
    update: (localTime) => {
      uvBeams.forEach((b, idx) => {
        const pulse = 0.24 + Math.abs(Math.sin(localTime * 8 + idx)) * 0.28;
        (b.material as THREE.MeshBasicMaterial).opacity = pulse;
      });

      for (let i = 0; i < dropCount; i++) {
        const pipeX = i % 2 === 0 ? -1.45 : 1.45;
        const t = (localTime * 0.95 + i / dropCount) % 1;
        const z = -0.2 + t * 2.35;
        const y = Math.max(0.06, 1.65 - Math.pow(t * 1.45, 2) * 0.85);
        _dummy.position.set(pipeX + Math.sin(i * 1.9) * 0.34, y, z);
        _dummy.scale.set(0.85, 1.15, 0.85);
        _dummy.updateMatrix();
        dropInst.setMatrixAt(i, _dummy.matrix);
      }
      dropInst.instanceMatrix.needsUpdate = true;

      fishList.forEach((f, idx) => {
        const phase = (localTime * 1.3 + idx * 0.35) % 1;
        const arc = Math.sin(phase * Math.PI);
        f.position.y = -0.08 + arc * 1.3;
        f.rotation.z = (0.5 - phase) * 1.3;
      });
    },
  };
}
