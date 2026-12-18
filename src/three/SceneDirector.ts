import * as THREE from 'three';
import { CowAssetLibrary } from '../models/cowModels';
import { BASE_CAMERA_FOV } from '../timelineResolver';
import type { ActiveShotState } from '../types/manifest';
import { disposeObject3D } from './materials';
import {
  buildFodderFarmStation,
  buildModernCowShed,
  buildVillageCourtyard,
} from './sets/dairySetsPhase1';
import {
  buildBreedingAndBiogas,
  buildCommercial15CowFarm,
  buildVetCareZone,
} from './sets/dairySetsPhase2';
import type { SetController } from './sets/types';

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export class SceneDirector {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly isSoftwareGl: boolean;

  private readonly sunLight: THREE.DirectionalLight;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly cowLibrary = new CowAssetLibrary();
  private readonly envControllers = new Map<string, SetController>();
  private readonly _lookAtVec = new THREE.Vector3();
  private built = false;

  constructor(canvas: HTMLCanvasElement, width = 1080, height = 1920) {
    this.isSoftwareGl = detectSoftwareWebGL();
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    this.renderer.setSize(width, height, false);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#78CBFF');

    this.camera = new THREE.PerspectiveCamera(
      BASE_CAMERA_FOV,
      width / height,
      0.1,
      260,
    );

    this.scene.fog = new THREE.Fog('#BFE8FF', 52, 165);

    // Bright flat-vector daylight 3-point rig
    this.hemiLight = new THREE.HemisphereLight(0xfff9ee, 0x6f9662, 1.38);
    this.hemiLight.position.set(0, 22, 0);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff4dd, 1.55);
    this.sunLight.position.set(10, 18, 14);
    this.scene.add(this.sunLight);

    this.rimLight = new THREE.DirectionalLight(0xb2f2e0, 0.72);
    this.rimLight.position.set(-10, 8, -10);
    this.scene.add(this.rimLight);
  }

  public async loadAssets(): Promise<void> {
    if (this.built) return;
    try {
      await this.cowLibrary.load('/assets/aistudio/all_cow_models_4f648041.json');
      if (!this.cowLibrary.isLoaded()) {
        console.warn('Cow glTF loaded but adult_holstein_cow node was not found.');
      }
    } catch (err) {
      console.error('Failed to load uploaded cow model glTF:', err);
    }
    this.buildAllDairySets();
    this.built = true;
  }

  private buildAllDairySets() {
    const entries: [string, SetController][] = [
      ['shot_1a', buildVillageCourtyard('shot_1a', this.cowLibrary)],
      ['shot_1b', buildVillageCourtyard('shot_1b', this.cowLibrary)],
      ['shot_2a', buildModernCowShed('shot_2a', this.cowLibrary)],
      ['shot_2b', buildModernCowShed('shot_2b', this.cowLibrary)],
      ['shot_3a', buildFodderFarmStation('shot_3a')],
      ['shot_3b', buildFodderFarmStation('shot_3b')],
      ['shot_4a', buildVetCareZone('shot_4a', this.cowLibrary)],
      ['shot_4b', buildVetCareZone('shot_4b', this.cowLibrary)],
      ['shot_5a', buildBreedingAndBiogas('shot_5a', this.cowLibrary)],
      ['shot_5b', buildBreedingAndBiogas('shot_5b', this.cowLibrary)],
      ['shot_5c', buildBreedingAndBiogas('shot_5c', this.cowLibrary)],
      ['shot_6', buildCommercial15CowFarm(this.cowLibrary)],
    ];

    for (const [shotId, ctrl] of entries) {
      ctrl.root.visible = false;
      this.scene.add(ctrl.root);
      this.envControllers.set(shotId, ctrl);
    }
  }

  public resize(width: number, height: number) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  public async warmupShaders(): Promise<void> {
    if (this.isSoftwareGl) return;
    this.envControllers.forEach((c) => {
      c.root.visible = true;
    });
    if (typeof this.renderer.compileAsync === 'function') {
      await this.renderer.compileAsync(this.scene, this.camera);
    } else {
      this.renderer.compile(this.scene, this.camera);
    }
    this.envControllers.forEach((c) => {
      c.root.visible = false;
    });
  }

  public applyState(state: ActiveShotState) {
    const { shot } = state;

    let activeController: SetController | undefined;
    for (const [id, ctrl] of this.envControllers.entries()) {
      const match = id === shot.id;
      ctrl.root.visible = match;
      if (match) activeController = ctrl;
    }

    if (activeController) {
      this.scene.background = activeController.skyColor;
      if (this.scene.fog instanceof THREE.Fog) {
        this.scene.fog.color.copy(
          activeController.fogColor ?? activeController.skyColor,
        );
        this.scene.fog.near = activeController.fogNear ?? 52;
        this.scene.fog.far = activeController.fogFar ?? 165;
      }
      activeController.update(
        state.localTime,
        state.localProgress,
        state.globalTime,
      );
    }

    if (Math.abs(this.camera.fov - state.cameraFov) > 0.01) {
      this.camera.fov = state.cameraFov;
      this.camera.updateProjectionMatrix();
    }

    this.camera.position.set(
      state.cameraPos[0],
      state.cameraPos[1],
      state.cameraPos[2],
    );
    this._lookAtVec.set(
      state.cameraLookAt[0],
      state.cameraLookAt[1],
      state.cameraLookAt[2],
    );
    this.camera.lookAt(this._lookAtVec);

    this.renderer.render(this.scene, this.camera);
  }

  public dispose() {
    for (const ctrl of this.envControllers.values()) {
      this.scene.remove(ctrl.root);
      disposeObject3D(ctrl.root);
    }
    this.envControllers.clear();
    this.cowLibrary.dispose();
    this.renderer.dispose();
  }
}
