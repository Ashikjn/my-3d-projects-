import * as THREE from 'three';

export interface SetController {
  root: THREE.Group;
  skyColor: THREE.Color;
  fogColor?: THREE.Color;
  fogNear?: number;
  fogFar?: number;
  update: (localTime: number, localProgress: number, globalTime: number) => void;
}

export const _dummy = new THREE.Object3D();
export const _color = new THREE.Color();
