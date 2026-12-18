import * as THREE from 'three';
import { addContactShadow, flatMat, toonMat } from '../three/materials';

export interface RickshawModel extends THREE.Group {
  userData: {
    wheels: THREE.Object3D[];
  };
}

export function createRickshaw(): RickshawModel {
  const root = new THREE.Group() as RickshawModel;
  root.name = 'model_rickshaw';
  const wheels: THREE.Object3D[] = [];

  addContactShadow(root, 1.35, 0, 0.02, 0, 0.22);

  const frameMat = toonMat('#1D3557');
  const canopyMat = toonMat('#FF3B5C');
  const canopyTrimMat = toonMat('#FFD166');
  const seatMat = toonMat('#06D6A0');
  const tireMat = toonMat('#1E242B');
  const rimMat = toonMat('#FFF8E7');

  const makeWheel = (x: number, y: number, z: number, r = 0.42) => {
    const w = new THREE.Group();
    w.position.set(x, y, z);

    const tire = new THREE.Mesh(new THREE.TorusGeometry(r, 0.055, 8, 24), tireMat);
    tire.rotation.y = Math.PI / 2;
    w.add(tire);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.85, 0.024, 6, 24), canopyTrimMat);
    rim.rotation.y = Math.PI / 2;
    w.add(rim);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.12, 10),
      canopyMat,
    );
    hub.rotation.z = Math.PI / 2;
    w.add(hub);

    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, r * 1.7, 6),
        rimMat,
      );
      spoke.rotation.x = (i * Math.PI) / 6;
      w.add(spoke);
    }

    wheels.push(w);
    root.add(w);
  };

  makeWheel(-0.62, 0.45, -0.55, 0.43);
  makeWheel(0.62, 0.45, -0.55, 0.43);
  makeWheel(0, 0.4, 0.95, 0.38);

  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.32, 10), frameMat);
  axle.rotation.z = Math.PI / 2;
  axle.position.set(0, 0.45, -0.55);
  root.add(axle);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.12, 1.05), frameMat);
  deck.position.set(0, 0.54, -0.45);
  root.add(deck);

  const cabinBack = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.66, 0.1), canopyMat);
  cabinBack.position.set(0, 0.92, -0.95);
  root.add(cabinBack);

  const artPanel = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.44, 0.04), flatMat('#FFD166'));
  artPanel.position.set(0, 0.92, -1.0);
  root.add(artPanel);

  // Decorative bright turquoise flower disc on rear art panel
  const flower = new THREE.Mesh(new THREE.CircleGeometry(0.16, 12), flatMat('#06D6A0'));
  flower.position.set(0, 0.92, -1.03);
  flower.rotation.y = Math.PI;
  root.add(flower);

  const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.2, 0.58), seatMat);
  seatCushion.position.set(0, 0.72, -0.6);
  root.add(seatCushion);

  const hood = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.62, 1.08, 16, 1, false, 0, Math.PI),
    canopyMat,
  );
  hood.rotation.z = Math.PI / 2;
  hood.rotation.y = Math.PI / 2;
  hood.position.set(0, 1.38, -0.55);
  root.add(hood);

  const hoodTrim = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.09, 0.14),
    canopyTrimMat,
  );
  hoodTrim.position.set(0, 1.38, 0.05);
  root.add(hoodTrim);

  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.15, 10), frameMat);
  spine.rotation.x = Math.PI / 2.2;
  spine.position.set(0, 0.62, 0.42);
  root.add(spine);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.92, 10), frameMat);
  stem.rotation.x = -0.22;
  stem.position.set(0, 0.85, 0.86);
  root.add(stem);

  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.76, 10), rimMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 1.3, 0.78);
  root.add(handlebar);

  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), canopyTrimMat);
  bell.position.set(0.24, 1.35, 0.78);
  root.add(bell);

  root.userData = { wheels };
  return root;
}

export default createRickshaw;
