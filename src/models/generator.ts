import * as THREE from 'three';
import { addContactShadow, flatMat, toonMat } from '../three/materials';

export interface GeneratorModel extends THREE.Group {
  userData: {
    flywheel: THREE.Object3D;
    boltBadge: THREE.Object3D;
  };
}

export function createGenerator(): GeneratorModel {
  const root = new THREE.Group() as GeneratorModel;
  root.name = 'model_biogas_generator';

  addContactShadow(root, 1.45, 0, 0.02, 0, 0.24);

  const skidMat = toonMat('#1D3557');
  const bodyMat = toonMat('#FFD166');
  const accentMat = toonMat('#00B4D8');
  const pipeMat = toonMat('#B8E0D2');

  const skid = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.22, 1.35), skidMat);
  skid.position.y = 0.11;
  root.add(skid);

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.1, 1.05), bodyMat);
  body.position.set(-0.05, 0.76, 0);
  root.add(body);

  for (let i = 0; i < 4; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.65, 1.09), accentMat);
    fin.position.set(-0.62 + i * 0.22, 0.76, 0);
    root.add(fin);
  }

  const flywheel = new THREE.Group();
  flywheel.position.set(0.92, 0.76, 0);
  const wheelDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.18, 18),
    accentMat,
  );
  wheelDrum.rotation.z = Math.PI / 2;
  flywheel.add(wheelDrum);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.74, 0.1), flatMat('#FFF8E7'));
  flywheel.add(blade);
  const blade2 = blade.clone();
  blade2.rotation.x = Math.PI / 2;
  flywheel.add(blade2);
  root.add(flywheel);

  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.72, 12), pipeMat);
  stack.position.set(-0.6, 1.62, -0.2);
  root.add(stack);

  const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.28, 16), toonMat('#06D6A0'));
  dome.position.set(0.35, 1.44, 0);
  root.add(dome);

  const boltShape = new THREE.Shape();
  boltShape.moveTo(0.05, 0.28);
  boltShape.lineTo(-0.14, 0.02);
  boltShape.lineTo(0.0, 0.02);
  boltShape.lineTo(-0.08, -0.26);
  boltShape.lineTo(0.16, 0.04);
  boltShape.lineTo(0.02, 0.04);
  boltShape.closePath();

  const boltGeo = new THREE.ExtrudeGeometry(boltShape, { depth: 0.06, bevelEnabled: false });
  boltGeo.center();
  const boltBadge = new THREE.Mesh(boltGeo, flatMat('#FFF7AE'));
  boltBadge.position.set(0.42, 0.78, 0.56);
  root.add(boltBadge);

  root.userData = { flywheel, boltBadge };
  return root;
}

export default createGenerator;
