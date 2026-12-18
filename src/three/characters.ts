import * as THREE from 'three';
import { addContactShadow, flatMat, toonMat } from './materials';

export type CharacterSlot = 'char_a' | 'char_b' | 'char_engineer' | 'char_farmer';

export interface CharacterRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  mouth: THREE.Mesh;
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  headMat: THREE.MeshToonMaterial;
  baseSkinColor: THREE.Color;
  sickTintColor: THREE.Color;
  gamchaMesh?: THREE.Mesh;
  clipboardMesh?: THREE.Group;
  waterGlass?: THREE.Group;
  phoneMesh?: THREE.Group;
  parathaHand?: THREE.Group;
  sweatGroup?: THREE.Group;
  dizzyStars?: THREE.Group;
}

export function buildCharacterRig(slot: CharacterSlot): CharacterRig {
  const group = new THREE.Group();
  group.name = `character_${slot}`;

  addContactShadow(group, 0.48, 0, 0.015, 0, 0.24);

  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const palette = {
    char_a: {
      skin: '#F0B48A',
      shirt: '#FF6B4A',
      pants: '#1D3557',
      hair: '#1D252E',
      shoe: '#1B222A',
    },
    char_b: {
      skin: '#E6A377',
      shirt: '#3A86FF',
      pants: '#06D6A0',
      hair: '#222831',
      shoe: '#1B222A',
    },
    char_engineer: {
      skin: '#ECA87C',
      shirt: '#FFD166',
      pants: '#1D3557',
      hair: '#1D252E',
      shoe: '#2B2B2B',
    },
    char_farmer: {
      skin: '#DC956A',
      shirt: '#FFF8E7',
      pants: '#2A9D8F',
      hair: '#1E242B',
      shoe: '#5C4033',
    },
  }[slot];

  const baseSkinColor = new THREE.Color(palette.skin);
  const sickTintColor = new THREE.Color('#95E06C');
  const headMat = toonMat(palette.skin);
  const shirtMat = toonMat(palette.shirt);
  const pantsMat = toonMat(palette.pants);
  const hairMat = toonMat(palette.hair);
  const shoeMat = toonMat(palette.shoe);

  const makeLeg = (xOffset: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOffset, 0.72, 0);

    const upper = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.11, 0.44, 6, 12),
      pantsMat,
    );
    upper.position.y = -0.3;
    legPivot.add(upper);

    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.12, 0.3),
      shoeMat,
    );
    shoe.position.set(0, -0.64, 0.05);
    legPivot.add(shoe);

    return legPivot;
  };

  const leftLeg = makeLeg(-0.15);
  const rightLeg = makeLeg(0.15);
  bodyPivot.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.27, 0.68, 16),
    shirtMat,
  );
  torso.position.y = 1.05;
  bodyPivot.add(torso);

  if (slot === 'char_engineer') {
    const vest = new THREE.Mesh(
      new THREE.CylinderGeometry(0.255, 0.28, 0.52, 16),
      toonMat('#FF6B35'),
    );
    vest.position.y = 1.04;
    bodyPivot.add(vest);
    const stripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.265, 0.265, 0.07, 16),
      flatMat('#FFF7AE'),
    );
    stripe.position.y = 1.0;
    bodyPivot.add(stripe);
  } else if (slot === 'char_farmer') {
    const gamcha = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.52, 0.32),
      toonMat('#FF3B5C'),
    );
    gamcha.position.set(-0.2, 1.15, 0.02);
    gamcha.rotation.z = 0.08;
    bodyPivot.add(gamcha);
  }

  const makeArm = (xOffset: number) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(xOffset, 1.32, 0);

    const sleeve = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.085, 0.24, 6, 10),
      shirtMat,
    );
    sleeve.position.y = -0.15;
    armPivot.add(sleeve);

    const forearm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.07, 0.26, 6, 10),
      headMat,
    );
    forearm.position.y = -0.37;
    armPivot.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), headMat);
    hand.position.y = -0.54;
    armPivot.add(hand);

    return armPivot;
  };

  const leftArm = makeArm(-0.32);
  const rightArm = makeArm(0.32);
  bodyPivot.add(leftArm, rightArm);

  const head = new THREE.Group();
  head.position.set(0, 1.44, 0);
  bodyPivot.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.14, 12), headMat);
  neck.position.y = 0.04;
  head.add(neck);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 16), headMat);
  cranium.scale.set(1.0, 1.08, 0.96);
  cranium.position.y = 0.3;
  head.add(cranium);

  const earGeo = new THREE.SphereGeometry(0.065, 8, 8);
  const earL = new THREE.Mesh(earGeo, headMat);
  earL.position.set(-0.27, 0.28, 0);
  const earR = new THREE.Mesh(earGeo, headMat);
  earR.position.set(0.27, 0.28, 0);
  head.add(earL, earR);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.295, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat,
  );
  hairCap.position.set(0, 0.33, -0.02);
  hairCap.rotation.x = -0.18;
  head.add(hairCap);

  if (slot === 'char_engineer') {
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.33, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      toonMat('#FFD166'),
    );
    helmet.position.set(0, 0.38, 0);
    head.add(helmet);
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.04, 18),
      toonMat('#FFB703'),
    );
    brim.position.set(0, 0.39, 0.06);
    head.add(brim);
  } else if (slot === 'char_farmer') {
    const mathal = new THREE.Mesh(
      new THREE.ConeGeometry(0.46, 0.24, 16),
      toonMat('#FFD166'),
    );
    mathal.position.set(0, 0.55, 0);
    head.add(mathal);
  }

  const eyeWhiteGeo = new THREE.SphereGeometry(0.055, 10, 10);
  const eyeWhiteMat = flatMat('#FFFFFF');
  const pupilGeo = new THREE.SphereGeometry(0.032, 8, 8);
  const pupilMat = flatMat('#161B22');

  const makeEye = (x: number) => {
    const eyeGroup = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
    eyeGroup.position.set(x, 0.32, 0.24);
    eyeGroup.scale.set(1, 1.15, 0.5);
    const pupil = new THREE.Mesh(pupilGeo, pupilMat);
    pupil.position.set(0, 0, 0.035);
    eyeGroup.add(pupil);
    return eyeGroup;
  };

  const leftEye = makeEye(-0.1);
  const rightEye = makeEye(0.1);
  head.add(leftEye, rightEye);

  const browGeo = new THREE.BoxGeometry(0.11, 0.028, 0.03);
  const leftBrow = new THREE.Mesh(browGeo, hairMat);
  leftBrow.position.set(-0.1, 0.41, 0.26);
  const rightBrow = new THREE.Mesh(browGeo, hairMat);
  rightBrow.position.set(0.1, 0.41, 0.26);
  head.add(leftBrow, rightBrow);

  const mouth = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 10, 8),
    flatMat('#2A1A1F'),
  );
  mouth.scale.set(1.3, 0.45, 0.5);
  mouth.position.set(0, 0.18, 0.255);
  head.add(mouth);

  const gamchaMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.24, 0.06),
    toonMat('#FF3B5C'),
  );
  gamchaMesh.position.set(0, -0.56, 0.06);
  gamchaMesh.visible = false;
  rightArm.add(gamchaMesh);

  const clipboardMesh = new THREE.Group();
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.36, 0.03),
    toonMat('#E07A3F'),
  );
  const paper = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.28, 0.035),
    flatMat('#FFFFFF'),
  );
  paper.position.y = -0.01;
  clipboardMesh.add(board, paper);
  clipboardMesh.position.set(0, -0.52, 0.16);
  clipboardMesh.rotation.x = -0.9;
  clipboardMesh.visible = false;
  leftArm.add(clipboardMesh);

  const waterGlass = new THREE.Group();
  const glassCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.06, 0.18, 12),
    toonMat('#7AE582', { transparent: true, opacity: 0.85 }),
  );
  waterGlass.add(glassCyl);
  waterGlass.position.set(0, -0.55, 0.1);
  waterGlass.visible = false;
  rightArm.add(waterGlass);

  const phoneMesh = new THREE.Group();
  const phoneBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.24, 0.02),
    toonMat('#1D3557'),
  );
  const phoneScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.12, 0.2),
    flatMat('#4CC9F0'),
  );
  phoneScreen.position.z = 0.012;
  phoneMesh.add(phoneBody, phoneScreen);
  phoneMesh.position.set(0, -0.54, 0.08);
  phoneMesh.rotation.x = -0.7;
  phoneMesh.visible = false;
  rightArm.add(phoneMesh);

  const parathaHand = new THREE.Group();
  const parathaPiece = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.03, 12),
    toonMat('#FFB347'),
  );
  parathaPiece.rotation.x = Math.PI / 2;
  parathaHand.add(parathaPiece);
  parathaHand.position.set(0, -0.55, 0.08);
  parathaHand.visible = false;
  rightArm.add(parathaHand);

  const sweatGroup = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const drop = new THREE.Mesh(
      new THREE.ConeGeometry(0.032, 0.09, 8),
      flatMat('#4CC9F0'),
    );
    drop.position.set((i - 1) * 0.22, 0.45, 0.16);
    drop.rotation.z = (i - 1) * -0.5;
    sweatGroup.add(drop);
  }
  sweatGroup.visible = false;
  head.add(sweatGroup);

  const dizzyStars = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.06, 0),
      flatMat('#FFD166'),
    );
    const angle = (i / 4) * Math.PI * 2;
    star.position.set(Math.cos(angle) * 0.36, 0.65, Math.sin(angle) * 0.36);
    dizzyStars.add(star);
  }
  dizzyStars.visible = false;
  head.add(dizzyStars);

  return {
    group,
    bodyPivot,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    mouth,
    leftEye,
    rightEye,
    leftBrow,
    rightBrow,
    headMat,
    baseSkinColor,
    sickTintColor,
    gamchaMesh,
    clipboardMesh,
    waterGlass,
    phoneMesh,
    parathaHand,
    sweatGroup,
    dizzyStars,
  };
}

export function animateCharacterRig(
  rig: CharacterRig,
  animation: string,
  expression: string,
  localTime: number,
  localProgress: number,
) {
  rig.bodyPivot.position.set(0, 0, 0);
  rig.bodyPivot.rotation.set(0, 0, 0);
  rig.head.rotation.set(0, 0, 0);
  rig.leftArm.rotation.set(0, 0, 0);
  rig.rightArm.rotation.set(0, 0, 0);
  rig.leftLeg.rotation.set(0, 0, 0);
  rig.rightLeg.rotation.set(0, 0, 0);

  if (rig.gamchaMesh) rig.gamchaMesh.visible = false;
  if (rig.clipboardMesh) rig.clipboardMesh.visible = false;
  if (rig.waterGlass) rig.waterGlass.visible = false;
  if (rig.phoneMesh) rig.phoneMesh.visible = false;
  if (rig.parathaHand) rig.parathaHand.visible = false;
  if (rig.sweatGroup) rig.sweatGroup.visible = false;
  if (rig.dizzyStars) rig.dizzyStars.visible = false;

  rig.headMat.color.copy(rig.baseSkinColor);
  rig.leftEye.scale.set(1, 1.15, 0.5);
  rig.rightEye.scale.set(1, 1.15, 0.5);
  rig.leftBrow.rotation.z = 0;
  rig.rightBrow.rotation.z = 0;
  rig.mouth.scale.set(1.2, 0.45, 0.5);

  if (
    expression === 'smug_smile' ||
    expression === 'happy_smile' ||
    expression === 'relaxed_smile'
  ) {
    rig.mouth.scale.set(1.6, 0.7, 0.5);
    rig.leftBrow.position.y = 0.42;
    rig.rightBrow.position.y = 0.42;
  } else if (
    expression === 'panic_scream' ||
    expression === 'urgent_shock'
  ) {
    rig.leftEye.scale.set(1.35, 1.45, 0.5);
    rig.rightEye.scale.set(1.35, 1.45, 0.5);
    rig.mouth.scale.set(1.4, 1.9, 0.6);
    rig.leftBrow.rotation.z = 0.35;
    rig.rightBrow.rotation.z = -0.35;
    if (rig.sweatGroup) rig.sweatGroup.visible = true;
  } else if (expression === 'proud_to_shocked') {
    if (localProgress < 0.5) {
      rig.mouth.scale.set(1.5, 0.6, 0.5);
    } else {
      rig.leftEye.scale.set(1.4, 1.5, 0.5);
      rig.rightEye.scale.set(1.4, 1.5, 0.5);
      rig.mouth.scale.set(1.3, 1.8, 0.6);
      if (rig.sweatGroup) rig.sweatGroup.visible = true;
    }
  } else if (expression === 'dizzy_green_sick') {
    const sickMix = Math.min(1, Math.max(0, (localProgress - 0.32) * 2.2));
    rig.headMat.color.copy(rig.baseSkinColor).lerp(rig.sickTintColor, sickMix);
    rig.mouth.scale.set(1.4, 1.1, 0.5);
    if (rig.dizzyStars && localProgress > 0.45) {
      rig.dizzyStars.visible = true;
      rig.dizzyStars.rotation.y = localTime * 5.0;
    }
  } else if (expression === 'starry_eyes_yum') {
    rig.leftEye.scale.set(1.35, 1.35, 0.5);
    rig.rightEye.scale.set(1.35, 1.35, 0.5);
    rig.mouth.scale.set(1.6, 1.0 + Math.abs(Math.sin(localTime * 8)) * 0.6, 0.6);
  }

  switch (animation) {
    case 'lean_window_casual': {
      rig.bodyPivot.rotation.x = 0.28 + Math.sin(localTime * 2.2) * 0.05;
      rig.rightArm.rotation.x = -0.9;
      rig.rightArm.rotation.z = -0.35 + Math.sin(localTime * 3.0) * 0.12;
      rig.leftArm.rotation.x = -0.5;
      rig.head.rotation.y = Math.sin(localTime * 1.4) * 0.2;
      break;
    }
    case 'shock_jump_climb': {
      if (localProgress < 0.55) {
        const runPhase = localTime * 14;
        rig.leftLeg.rotation.x = Math.sin(runPhase) * 0.7;
        rig.rightLeg.rotation.x = -Math.sin(runPhase) * 0.7;
        rig.leftArm.rotation.x = -2.4 + Math.sin(runPhase) * 0.3;
        rig.rightArm.rotation.x = -2.4 - Math.sin(runPhase) * 0.3;
      } else {
        rig.bodyPivot.position.y = Math.abs(Math.sin(localTime * 9)) * 0.18;
        rig.leftArm.rotation.z = 2.4 + Math.sin(localTime * 14) * 0.35;
        rig.rightArm.rotation.z = -2.4 - Math.sin(localTime * 14) * 0.35;
        rig.head.rotation.z = Math.sin(localTime * 11) * 0.15;
      }
      break;
    }
    case 'proud_pose_to_panic': {
      if (localProgress < 0.52) {
        rig.leftArm.rotation.z = 0.55;
        rig.rightArm.rotation.z = -0.55;
        rig.bodyPivot.position.y = Math.sin(localTime * 3) * 0.04;
      } else {
        rig.bodyPivot.position.y = Math.abs(Math.sin(localTime * 11)) * 0.25;
        rig.leftArm.rotation.z = 2.3 + Math.sin(localTime * 12) * 0.3;
        rig.rightArm.rotation.z = -2.3 - Math.sin(localTime * 12) * 0.3;
      }
      break;
    }
    case 'wipe_sweat_gamcha': {
      if (rig.gamchaMesh) rig.gamchaMesh.visible = true;
      rig.rightArm.rotation.x = -2.1 + Math.sin(localTime * 6) * 0.35;
      rig.rightArm.rotation.z = 0.35;
      rig.leftArm.rotation.z = 0.3;
      rig.head.rotation.y = Math.sin(localTime * 3) * 0.18;
      break;
    }
    case 'drink_water_clutch_stomach': {
      if (localProgress < 0.5) {
        if (rig.waterGlass) rig.waterGlass.visible = true;
        rig.rightArm.rotation.x = -1.9 - Math.sin(localTime * 6) * 0.2;
        rig.head.rotation.x = -0.35;
      } else {
        rig.bodyPivot.rotation.x = 0.45;
        rig.bodyPivot.rotation.z = Math.sin(localTime * 10) * 0.16;
        rig.leftArm.rotation.x = -1.1;
        rig.leftArm.rotation.z = -0.55;
        rig.rightArm.rotation.x = -1.1;
        rig.rightArm.rotation.z = 0.55;
        rig.head.rotation.z = Math.cos(localTime * 9) * 0.22;
      }
      break;
    }
    case 'press_big_green_button': {
      // Exact button press synced to hydraulic_lift_ding @ localProgress = 0.72
      const pressPhase = Math.min(1, Math.max(0, (localProgress - 0.67) / 0.09));
      const pressDip = Math.sin(pressPhase * Math.PI);
      rig.rightArm.rotation.x = -1.35 - pressDip * 0.45;
      rig.leftArm.rotation.z = 0.2;
      rig.head.rotation.x = Math.sin(localTime * 3) * 0.1;
      break;
    }
    case 'check_clipboard': {
      if (rig.clipboardMesh) rig.clipboardMesh.visible = true;
      rig.leftArm.rotation.x = -1.15;
      rig.leftArm.rotation.z = -0.25;
      rig.rightArm.rotation.x = -0.9 + Math.sin(localTime * 5) * 0.18;
      rig.head.rotation.x = 0.2 + Math.sin(localTime * 2.5) * 0.08;
      break;
    }
    case 'lounge_scroll_phone': {
      if (rig.phoneMesh) rig.phoneMesh.visible = true;
      rig.bodyPivot.rotation.x = -0.45;
      rig.leftLeg.rotation.x = -1.2;
      rig.rightLeg.rotation.x = -1.2;
      rig.rightArm.rotation.x = -1.2 + Math.sin(localTime * 4) * 0.08;
      rig.leftArm.rotation.x = -0.6;
      rig.head.rotation.x = 0.25;
      break;
    }
    case 'toss_fertilizer_cakes': {
      const cycle = (localTime * 2.2) % (Math.PI * 2);
      rig.rightArm.rotation.x = -1.6 + Math.sin(cycle) * 1.1;
      rig.leftArm.rotation.x = -0.6;
      rig.bodyPivot.rotation.y = Math.sin(cycle) * 0.25;
      break;
    }
    case 'eat_paratha_joyfully': {
      if (rig.parathaHand) rig.parathaHand.visible = true;
      rig.leftLeg.rotation.x = -1.4;
      rig.rightLeg.rotation.x = -1.4;
      rig.rightArm.rotation.x = -1.7 + Math.sin(localTime * 7) * 0.35;
      rig.rightArm.rotation.z = 0.35;
      rig.head.rotation.x = Math.sin(localTime * 7) * 0.12;
      break;
    }
    case 'clutch_belly_sprint_door_slam': {
      if (localProgress < 0.24) {
        rig.bodyPivot.rotation.x = 0.25;
        rig.leftArm.rotation.x = -1.0;
        rig.leftArm.rotation.z = -0.5;
        rig.rightArm.rotation.x = -1.0;
        rig.rightArm.rotation.z = 0.5;
      } else {
        const sprint = localTime * 20;
        rig.bodyPivot.rotation.x = 0.32;
        rig.bodyPivot.position.y = Math.abs(Math.sin(sprint)) * 0.14;
        rig.leftLeg.rotation.x = Math.sin(sprint) * 0.95;
        rig.rightLeg.rotation.x = -Math.sin(sprint) * 0.95;
        rig.leftArm.rotation.x = -1.1;
        rig.rightArm.rotation.x = -1.1;
      }
      break;
    }
  }
}
