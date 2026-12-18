export interface ShotTiming {
  startSec?: number;
  endSec?: number;
  durationSec?: number;
  startNorm: number;
  endNorm: number;
  srtIndex?: number;
  srtIndices?: number[];
  srtKeywords?: string[];
}

export interface ShotSfx {
  cue: string;
  atLocalProgress?: number;
  atSec?: number;
  gain?: number;
  volume?: number;
}

export interface ShotCamera {
  type: string;
  motion: string;
  easing?: string;
  fov: number;
  startPos: [number, number, number];
  endPos: [number, number, number];
  lookAt: [number, number, number];
}

export interface ShotLighting {
  sunIntensity?: number;
  ambientColor?: string;
}

export interface ShotEnvironment {
  setId: string;
  colors: string[];
  props: string[];
}

export interface ShotCharacter {
  slot: string;
  role: string;
  anchor: string;
  animation: string;
  expression: string;
}

export interface ShotSpec {
  id: string;
  scene: number;
  label: string;
  timing: ShotTiming;
  voiceover: string;
  sfx?: ShotSfx | ShotSfx[] | null;
  camera: ShotCamera;
  lighting?: ShotLighting;
  environment: ShotEnvironment;
  characters: ShotCharacter[];
}

export interface RenderDefaults {
  width: number;
  height: number;
  aspectRatio?: number | string;
  fovDefault?: number;
  safeFrameMargin?: number;
  fps: number;
  toneMapping: string;
  colorSpace: string;
}

export interface AudioMixConfig {
  durationSec?: number;
  voiceoverGain: number;
  bgmGain: number;
  bgmVolumeDb?: number;
  bgmDuckDuringVO?: number;
  sfxMasterGain?: number;
  sfxMaxGain?: number;
  duckingEnabled?: boolean;
}

export interface SceneManifest {
  project: string;
  version: string;
  syncMode: string;
  audioDurationSec?: number;
  audioTrack?: AudioMixConfig;
  renderDefaults: RenderDefaults;
  audioMix?: AudioMixConfig;
  modelOverrides?: Record<string, string>;
  shots: ShotSpec[];
}

export interface SrtCue {
  index: number;
  startSec: number;
  endSec: number;
  text: string;
}

export interface ResolvedShot extends ShotSpec {
  resolvedStartSec: number;
  resolvedEndSec: number;
  durationSec: number;
  matchedSrtCues: SrtCue[];
}

export interface ResolvedTimeline {
  totalDurationSec: number;
  shots: ResolvedShot[];
  srtCues: SrtCue[];
}

export interface ActiveShotState {
  shot: ResolvedShot;
  shotIndex: number;
  totalDurationSec: number;
  globalTime: number;
  localTime: number;
  localProgress: number;
  easedProgress: number;
  cameraPos: [number, number, number];
  cameraLookAt: [number, number, number];
  cameraFov: number;
  activeSrtCue: SrtCue | null;
  srtProgress: number;
}

export interface SfxCue {
  id: string;
  timeSec: number;
  file: string;
  volume: number;
  shotId: string;
  playbackRate?: number;
}
