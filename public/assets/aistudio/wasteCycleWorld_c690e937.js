import * as THREE from 'three';

/**
 * Helper to build crisp flat-vector materials matching SRGBColorSpace + NoToneMapping
 */
function createFlatMat(hexColor, options = {}) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(hexColor),
    roughness: options.roughness ?? 0.85,
    metalness: options.metalness ?? 0.05,
    flatShading: true,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1.0,
    emissive: options.emissive ? new THREE.Color(options.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: options.emissiveIntensity ?? 0,
  });
}

/**
 * Creates a named character anchor marker centered for 9:16 framing
 */
function createAnchor(name, x, y, z, rotY = 0) {
  const anchor = new THREE.Object3D();
  anchor.name = name;
  anchor.position.set(x, y, z);
  anchor.rotation.y = rotY;
  return anchor;
}

/**
 * Easing functions for punchy documentary camera moves
 */
const EASINGS = {
  easeOutExpo: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  easeInOutExpo: (t) =>
    t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2,
  easeOutQuart: (t) => 1 - Math.pow(1 - t, 4),
  easeOutCubic: (t) => 1 - Math.pow(1 - t, 3),
  easeInOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  easeInOutQuad: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
};

/**
 * Builds the entire modular Waste Cycle 3D world with 9:16 portrait safe-zone composition
 */
export function buildWasteCycleWorld() {
  const worldRoot = new THREE.Group();
  worldRoot.name = 'waste_cycle_world_root';

  // Stylized Flat-Vector Lighting Rig (Rim + Soft Top + Hemisphere)
  const hemiLight = new THREE.HemisphereLight(0xfff8eb, 0x4a5568, 1.35);
  hemiLight.position.set(0, 20, 0);
  worldRoot.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff3db, 1.4);
  keyLight.position.set(8, 16, 12);
  worldRoot.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xa8e6cf, 0.75);
  rimLight.position.set(-10, 8, -10);
  worldRoot.add(rimLight);

  const envSets = {};

  // =========================================================================
  // 1. OLD DHAKA ALLEY & BRICK SEWERAGE ROAD
  // =========================================================================
  const oldDhakaAlley = new THREE.Group();
  oldDhakaAlley.name = 'old_dhaka_alley';

  const streetMat = createFlatMat('#263849');
  const terracottaMat = createFlatMat('#D98A6C');
  const agedBrickMat = createFlatMat('#B55D4C');
  const creamTrimMat = createFlatMat('#E5C494');
  const shutterMat = createFlatMat('#8FA3AD');

  const alleyRoad = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.4, 18), streetMat);
  alleyRoad.position.set(0, -0.2, 0);
  oldDhakaAlley.add(alleyRoad);

  [-3.8, 3.8].forEach((xPos, idx) => {
    const bldg = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 11, 16),
      idx === 0 ? terracottaMat : agedBrickMat
    );
    bldg.position.set(xPos, 5.5, -1);
    oldDhakaAlley.add(bldg);

    [3.5, 7.0, 10.5].forEach((yTrim) => {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.25, 16.2), creamTrimMat);
      trim.position.set(xPos, yTrim, -1);
      oldDhakaAlley.add(trim);
    });

    [2.2, 5.6, 9.0].forEach((yWin) => {
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.3, 1.1), shutterMat);
      shutter.position.set(xPos > 0 ? xPos - 1.32 : xPos + 1.32, yWin, 1.5);
      oldDhakaAlley.add(shutter);
    });
  });

  const rickshaw = new THREE.Group();
  rickshaw.name = 'rickshaw';
  rickshaw.position.set(1.1, 0, 1.8);
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.1, 8, 1, false, 0, Math.PI), createFlatMat('#E07A3F'));
  hood.rotation.z = Math.PI / 2;
  hood.position.set(0, 1.45, -0.2);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.5, 0.9), createFlatMat('#2E6F73'));
  seat.position.set(0, 0.85, -0.1);
  rickshaw.add(hood, seat);
  oldDhakaAlley.add(rickshaw);

  const sludgeWave = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 1.2, 16),
    createFlatMat('#7A5C43', { roughness: 0.4 })
  );
  sludgeWave.name = 'sludge_flood_wave';
  sludgeWave.position.set(0, -0.55, 0);
  oldDhakaAlley.add(sludgeWave);

  oldDhakaAlley.add(createAnchor('window_2nd_floor', -1.85, 3.1, 1.5, Math.PI / 2));
  oldDhakaAlley.add(createAnchor('alley_center_to_rickshaw', -0.4, 0, 2.2, 0));
  envSets['old_dhaka_alley'] = oldDhakaAlley;
  worldRoot.add(oldDhakaAlley);

  // 1B. BRICK SEWERAGE DRAIN
  const dhakaBrickDrain = new THREE.Group();
  dhakaBrickDrain.name = 'dhaka_brick_drain';
  const drainRoad = new THREE.Mesh(new THREE.BoxGeometry(12, 0.5, 10), createFlatMat('#8C9298'));
  drainRoad.position.set(0, -0.25, 0);
  const trench = new THREE.Mesh(new THREE.BoxGeometry(12, 0.55, 1.4), createFlatMat('#4A6B69'));
  trench.position.set(0, -0.2, 0.5);
  dhakaBrickDrain.add(drainRoad, trench);

  const slabGeo = new THREE.BoxGeometry(0.9, 0.16, 1.6);
  const slabMesh = new THREE.InstancedMesh(slabGeo, agedBrickMat, 12);
  slabMesh.name = 'domino_brick_slabs';
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 12; i++) {
    dummy.position.set(-5.0 + i * 0.95, 0.08, 0.5);
    dummy.updateMatrix();
    slabMesh.setMatrixAt(i, dummy.matrix);
  }
  dhakaBrickDrain.add(slabMesh);
  dhakaBrickDrain.add(createAnchor('drain_sidewalk', 0, 0, -1.2, 0));
  envSets['dhaka_brick_drain'] = dhakaBrickDrain;
  worldRoot.add(dhakaBrickDrain);

  // =========================================================================
  // 2. VILLAGE BACKYARD & OUTHOUSE CUTAWAY
  // =========================================================================
  const villageCutaway = new THREE.Group();
  villageCutaway.name = 'village_backyard_cutaway';

  const mudGround = new THREE.Mesh(new THREE.BoxGeometry(10, 0.4, 10), createFlatMat('#C4A47C'));
  mudGround.position.set(0, -0.2, 0);
  const soilCutaway = new THREE.Mesh(new THREE.BoxGeometry(6, 3.2, 3.5), createFlatMat('#5C4332'));
  soilCutaway.position.set(0, -1.8, 0);

  const outhouse = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.4, 1.8), createFlatMat('#D9B382'));
  outhouse.position.set(-1.1, 1.2, 0);
  const tinRoof = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.15, 2.1), createFlatMat('#8FA3AD'));
  tinRoof.position.set(-1.1, 2.48, 0);
  tinRoof.rotation.z = -0.12;

  const pitLiquid = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 2.2), createFlatMat('#7A5C43'));
  pitLiquid.name = 'underground_pit_overflow';
  pitLiquid.position.set(-1.1, -1.5, 0.3);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 3.2, 7), createFlatMat('#6B9954'));
  trunk.position.set(2.1, 1.6, -1.0);
  const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 0), createFlatMat('#6B9954'));
  crown.position.set(2.1, 3.2, -1.0);

  villageCutaway.add(mudGround, soilCutaway, outhouse, tinRoof, pitLiquid, trunk, crown);
  villageCutaway.add(createAnchor('outhouse_front', 0.65, 0, 0.8, -0.3));
  envSets['village_backyard_cutaway'] = villageCutaway;
  worldRoot.add(villageCutaway);

  // =========================================================================
  // 3. POLLUTED RIVERBANK & UNDERGROUND PUMPING STATION
  // =========================================================================
  const pollutedRiver = new THREE.Group();
  pollutedRiver.name = 'polluted_riverbank';
  const ghatSteps = new THREE.Mesh(new THREE.BoxGeometry(8, 1.6, 4), createFlatMat('#8C9298'));
  ghatSteps.position.set(0, 0.6, -1.8);
  const riverWater = new THREE.Mesh(new THREE.BoxGeometry(12, 0.8, 8), createFlatMat('#4A6B69'));
  riverWater.position.set(0, -0.2, 2.5);

  const germGeo = new THREE.IcosahedronGeometry(0.18, 0);
  const germs = new THREE.InstancedMesh(germGeo, createFlatMat('#A8E6CF', { emissive: '#87B36D', emissiveIntensity: 0.4 }), 18);
  for (let i = 0; i < 18; i++) {
    dummy.position.set((Math.random() - 0.5) * 5, 0.35 + Math.random() * 0.6, 1.0 + Math.random() * 2.5);
    dummy.updateMatrix();
    germs.setMatrixAt(i, dummy.matrix);
  }
  pollutedRiver.add(ghatSteps, riverWater, germs);
  pollutedRiver.add(createAnchor('river_ghat', 0, 1.4, -0.5, 0));
  envSets['polluted_riverbank'] = pollutedRiver;
  worldRoot.add(pollutedRiver);

  // 3B. UNDERGROUND PUMPING STATION
  const pumpingStation = new THREE.Group();
  pumpingStation.name = 'underground_pumping_station';
  const chamber = new THREE.Mesh(new THREE.BoxGeometry(8, 9, 4), createFlatMat('#3D444B'));
  chamber.position.set(0, -1.0, -1.5);

  const slopedPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 6, 12), createFlatMat('#5A626A'));
  slopedPipe.rotation.z = Math.PI / 2.4;
  slopedPipe.position.set(-2.0, -2.5, 0);

  const impellerPump = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.2, 12), createFlatMat('#E07A3F'));
  impellerPump.name = 'impeller_pump';
  impellerPump.rotation.x = Math.PI / 2;
  impellerPump.position.set(0.2, -2.8, 0);

  const riserPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 7.5, 12), createFlatMat('#E07A3F'));
  riserPipe.position.set(1.2, 0.8, 0);

  const catwalk = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 2.2), createFlatMat('#8C9298'));
  catwalk.position.set(-1.3, 0.2, 0.4);

  const greenBtn = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 8, 8),
    createFlatMat('#6BCB77', { emissive: '#6BCB77', emissiveIntensity: 0.8 })
  );
  greenBtn.position.set(-0.3, 1.25, 0.6);

  pumpingStation.add(chamber, slopedPipe, impellerPump, riserPipe, catwalk, greenBtn);
  pumpingStation.add(createAnchor('pump_control_platform', -1.2, 0.35, 0.4, 0.4));
  envSets['underground_pumping_station'] = pumpingStation;
  worldRoot.add(pumpingStation);

  // =========================================================================
  // 4. MODERN WASTEWATER TREATMENT PLANT (INLET, TANKS, OUTFLOW)
  // =========================================================================
  const plantInlet = new THREE.Group();
  plantInlet.name = 'treatment_plant_inlet';
  const channel = new THREE.Mesh(new THREE.BoxGeometry(6, 2.2, 8), createFlatMat('#B0B8C0'));
  channel.position.set(0, 0.5, 0);

  const barScreen = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 2.4, 0.12), createFlatMat('#3D444B'), 14);
  for (let i = 0; i < 14; i++) {
    dummy.position.set(-1.8 + i * 0.28, 1.3, 0.5);
    dummy.rotation.x = -0.35;
    dummy.updateMatrix();
    barScreen.setMatrixAt(i, dummy.matrix);
  }
  const trashPackets = new THREE.InstancedMesh(new THREE.BoxGeometry(0.35, 0.45, 0.08), createFlatMat('#F2C94C'), 20);
  for (let i = 0; i < 20; i++) {
    dummy.position.set((Math.random() - 0.5) * 3.2, 0.8 + Math.random() * 1.1, 0.1 + Math.random() * 0.4);
    dummy.rotation.set(Math.random(), Math.random(), Math.random());
    dummy.updateMatrix();
    trashPackets.setMatrixAt(i, dummy.matrix);
  }
  plantInlet.add(channel, barScreen, trashPackets);
  plantInlet.add(createAnchor('inlet_catwalk', -1.6, 1.6, -1.2, 0.5));
  envSets['treatment_plant_inlet'] = plantInlet;
  worldRoot.add(plantInlet);

  // 4B. GLASS CUTAWAY TANKS
  const plantTanks = new THREE.Group();
  plantTanks.name = 'treatment_plant_tanks';
  const glassMat = createFlatMat('#A8E6CF', { transparent: true, opacity: 0.28 });

  const tank1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.0, 2.8), glassMat);
  tank1.position.set(-2.4, 1.5, 0);
  const heavySludge = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.7, 2.6), createFlatMat('#5C4332'));
  heavySludge.position.set(-2.4, 0.4, 0);
  const floatingOil = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.25, 2.6), createFlatMat('#F2C94C'));
  floatingOil.position.set(-2.4, 2.7, 0);

  const tank2 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.0, 2.8), glassMat);
  tank2.position.set(2.4, 1.5, 0);
  const bacteriaMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.16, 8, 8),
    createFlatMat('#6BCB77', { emissive: '#6BCB77', emissiveIntensity: 0.5 }),
    30
  );
  bacteriaMesh.name = 'instanced_bacteria_feast';
  for (let i = 0; i < 30; i++) {
    dummy.position.set(1.0 + Math.random() * 2.8, 0.5 + Math.random() * 2.0, (Math.random() - 0.5) * 2.0);
    dummy.updateMatrix();
    bacteriaMesh.setMatrixAt(i, dummy.matrix);
  }
  plantTanks.add(tank1, heavySludge, floatingOil, tank2, bacteriaMesh);
  envSets['treatment_plant_tanks'] = plantTanks;
  worldRoot.add(plantTanks);

  // 4C. UV DISINFECTION & CLEAN OUTFLOW
  const plantOutflow = new THREE.Group();
  plantOutflow.name = 'treatment_plant_outflow';
  const uvTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 3.6, 8),
    createFlatMat('#9B5DE5', { emissive: '#9B5DE5', emissiveIntensity: 1.1 })
  );
  uvTube.rotation.z = Math.PI / 2;
  uvTube.position.set(0, 2.4, -0.5);

  const cleanCascade = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 1.2), createFlatMat('#72DDF7'));
  cleanCascade.position.set(0, 1.0, 0);
  const cleanRiver = new THREE.Mesh(new THREE.BoxGeometry(10, 0.6, 6), createFlatMat('#72DDF7'));
  cleanRiver.position.set(0, -0.2, 2.5);
  plantOutflow.add(uvTube, cleanCascade, cleanRiver);
  envSets['treatment_plant_outflow'] = plantOutflow;
  worldRoot.add(plantOutflow);

  // =========================================================================
  // 5. BIOGAS DIGESTER & BEDROOM POWER LOOP
  // =========================================================================
  const biogasDome = new THREE.Group();
  biogasDome.name = 'biogas_digester_dome';
  const domeMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.65),
    createFlatMat('#3A5A6B', { transparent: true, opacity: 0.55 })
  );
  domeMesh.position.set(0, 1.4, 0);
  const sludgeBase = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 1.2, 14), createFlatMat('#5C4332'));
  sludgeBase.position.set(0, 0.6, 0);
  biogasDome.add(domeMesh, sludgeBase);
  envSets['biogas_digester_dome'] = biogasDome;
  worldRoot.add(biogasDome);

  const genToBedroom = new THREE.Group();
  genToBedroom.name = 'generator_to_bedroom';
  const generator = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 1.6), createFlatMat('#F2C94C'));
  generator.position.set(-5.5, 0.9, 0);
  const genStripe = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.45, 1.65), createFlatMat('#2E6F73'));
  genStripe.position.set(-5.5, 1.2, 0);

  const bedroomWall = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4.5, 0.3), createFlatMat('#CBE6DF'));
  bedroomWall.position.set(4.5, 2.25, -1.8);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.7, 1.8), createFlatMat('#2E6F73'));
  bed.position.set(4.5, 0.35, -0.5);

  const ceilingFan = new THREE.Group();
  ceilingFan.name = 'spinning_ceiling_fan';
  ceilingFan.position.set(4.5, 4.1, -0.5);
  const blade1 = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, 0.25), createFlatMat('#E5C494'));
  const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 2.0), createFlatMat('#E5C494'));
  ceilingFan.add(blade1, blade2);

  genToBedroom.add(generator, genStripe, bedroomWall, bed, ceilingFan);
  genToBedroom.add(createAnchor('bedroom_bed', 4.5, 0.7, -0.5, 0));
  envSets['generator_to_bedroom'] = genToBedroom;
  worldRoot.add(genToBedroom);

  // =========================================================================
  // 6. WHEAT FIELD, DINING ROOM & BATHROOM LOOP
  // =========================================================================
  const wheatField = new THREE.Group();
  wheatField.name = 'bangladeshi_wheat_field';
  const soil = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 14), createFlatMat('#7A5C43'));
  soil.position.set(0, -0.25, 0);

  const stalkGeo = new THREE.ConeGeometry(0.08, 1.3, 5);
  const wheatStalks = new THREE.InstancedMesh(stalkGeo, createFlatMat('#F2C94C'), 160);
  wheatStalks.name = 'growing_wheat_stalks';
  for (let i = 0; i < 160; i++) {
    dummy.position.set((Math.random() - 0.5) * 9, 0.65, (Math.random() - 0.5) * 9);
    dummy.rotation.set(0, Math.random() * Math.PI, (Math.random() - 0.5) * 0.15);
    dummy.updateMatrix();
    wheatStalks.setMatrixAt(i, dummy.matrix);
  }
  wheatField.add(soil, wheatStalks);
  wheatField.add(createAnchor('field_foreground', 0, 0, 2.5, 0));
  envSets['bangladeshi_wheat_field'] = wheatField;
  worldRoot.add(wheatField);

  // 6B. DINING TABLE
  const diningRoom = new THREE.Group();
  diningRoom.name = 'dining_table';
  const diningWall = new THREE.Mesh(new THREE.BoxGeometry(7, 5, 0.3), createFlatMat('#EFE6D5'));
  diningWall.position.set(0, 2.5, -2.0);
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 1.6), createFlatMat('#E5C494'));
  tableTop.position.set(0, 1.0, 0.4);
  const parathaPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.12, 12), createFlatMat('#E07A3F'));
  parathaPlate.position.set(0, 1.15, 0.2);
  diningRoom.add(diningWall, tableTop, parathaPlate);
  diningRoom.add(createAnchor('dining_chair', 0, 0, -0.6, 0));
  envSets['dining_table'] = diningRoom;
  worldRoot.add(diningRoom);

  // 6C. HALLWAY TO BATHROOM
  const hallway = new THREE.Group();
  hallway.name = 'hallway_to_bathroom';
  const hallWall = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 0.3), createFlatMat('#CBE6DF'));
  hallWall.position.set(0, 2.5, -2.2);
  const bathDoor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3.0, 0.2), createFlatMat('#263849'));
  bathDoor.position.set(1.5, 1.5, -2.0);
  const doorSign = new THREE.Mesh(new THREE.CircleGeometry(0.28, 12), createFlatMat('#E07A3F'));
  doorSign.position.set(1.5, 2.2, -1.88);
  hallway.add(hallWall, bathDoor, doorSign);
  hallway.add(createAnchor('dining_to_bathroom_door', -0.5, 0, 0.5, 0.6));
  envSets['hallway_to_bathroom'] = hallway;
  worldRoot.add(hallway);

  // =========================================================================
  // RUNTIME SHOT & CAMERA UPDATER (9:16 Safe + Fast-Paced Easing)
  // =========================================================================
  function applyShotFrame(shot, localProgress, camera, elapsedSeconds) {
    Object.keys(envSets).forEach((key) => {
      envSets[key].visible = key === shot.environment.setId;
    });

    if (Math.abs(camera.aspect - 9 / 16) > 0.001) {
      camera.aspect = 9 / 16;
    }

    const easeFn = EASINGS[shot.camera.easing] || EASINGS.easeOutCubic;
    const t = easeFn(Math.min(Math.max(localProgress, 0), 1));

    const [sx, sy, sz] = shot.camera.startPos;
    const [ex, ey, ez] = shot.camera.endPos;

    camera.position.set(
      THREE.MathUtils.lerp(sx, ex, t),
      THREE.MathUtils.lerp(sy, ey, t),
      THREE.MathUtils.lerp(sz, ez, t)
    );

    if (shot.camera.motion.includes('shake') || shot.camera.motion.includes('crash')) {
      const decay = 1 - localProgress;
      camera.position.x += Math.sin(elapsedSeconds * 38) * 0.06 * decay;
      camera.position.y += Math.cos(elapsedSeconds * 44) * 0.06 * decay;
    }

    const targetFov = shot.camera.fov || 54;
    if (camera.fov !== targetFov) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }

    const [lx, ly, lz] = shot.camera.lookAt;
    camera.lookAt(lx, ly, lz);

    if (shot.environment.setId === 'old_dhaka_alley') {
      sludgeWave.position.y = THREE.MathUtils.lerp(-0.55, 0.45, t);
    }
    if (shot.environment.setId === 'village_backyard_cutaway') {
      pitLiquid.position.y = THREE.MathUtils.lerp(-1.5, -0.65, t);
    }
    if (shot.environment.setId === 'underground_pumping_station') {
      impellerPump.rotation.z = elapsedSeconds * 10;
    }
    if (shot.environment.setId === 'generator_to_bedroom') {
      ceilingFan.rotation.y = elapsedSeconds * 12;
    }
  }

  return {
    worldRoot,
    envSets,
    applyShotFrame,
    getAnchor: (name) => worldRoot.getObjectByName(name),
  };
}
