/**
 * FlatCast 3D - Standalone Portable Three.js Character & Animation Rig
 *
 * Self-contained module with:
 * - Complete seamless SkinnedMesh base body (modesty swim shorts & bare feet with toes)
 * - Separate, removable SkinnedMesh clothing layers (Shirt, Belt, Pants, Shoes)
 * - Full 59-bone standard humanoid THREE.Skeleton (spine, limbs, 10 fingers, 10 toes)
 * - 4 original wardrobe styles + procedural CanvasTexture garment rendering
 * - 11 AnimationClips (idle, walk, run, squat, climb, swim, wave, explain, sit, celebrate, turnaround)
 * - 6 facial expressions, automatic blinking, lip-sync talking & articulated hand gestures
 * - Flat Vector Toon cel-shading + Soft 3D clay mode + vector outlines
 *
 * Usage in any Three.js / AI animation / video rendering project:
 *   import { createFlatCastCharacter } from './flatcast-character';
 *
 *   const character = createFlatCastCharacter(renderer);
 *   scene.add(character.root);
 *   character.play('squat');
 *   character.setLayerVisibility({ showPants: false, showBelt: false });
 *   // Pose any standard bone directly via character.bones['LeftUpperLeg'] or character.skeleton
 *
 *   // Inside your animation or MP4 frame render loop:
 *   character.update(deltaSeconds);
 *   // Or for deterministic frame-by-frame video export at exact time t:
 *   character.setTime(timeSeconds, 1 / 30);
 */

import * as THREE from 'three';


// --- Types & Presets ---

export type AnimationClipId =
  | 'idle'
  | 'walk'
  | 'run'
  | 'squat'
  | 'climb'
  | 'swim'
  | 'wave'
  | 'explain'
  | 'sit'
  | 'celebrate'
  | 'turnaround';

export type ExpressionId =
  | 'smile'
  | 'grin'
  | 'surprised'
  | 'sad'
  | 'whistle'
  | 'masked';

export type HandGestureId =
  | 'relaxed'
  | 'open'
  | 'point'
  | 'thumbsUp'
  | 'peace'
  | 'ok';

export type CharacterArchetypeId =
  | 'classic'
  | 'engineer'
  | 'construction'
  | 'woman'
  | 'boy'
  | 'girl'
  | 'old-man'
  | 'npc'
  | 'village-man';

export type HairStyleId =
  | 'curly-crop'
  | 'neat-part'
  | 'short-buzz'
  | 'long-wavy'
  | 'boy-fringe'
  | 'girl-pigtails'
  | 'elder-balding'
  | 'npc-swept';

export type FacialHairId = 'none' | 'goatee' | 'elder-beard' | 'mustache';

export type OutfitStyleId =
  | 'colorblock-hoodie'
  | 'varsity-jacket'
  | 'overshirt-tee'
  | 'studio-crewneck'
  | 'engineer-jacket'
  | 'construction-vest'
  | 'woman-blazer'
  | 'girl-overalls'
  | 'elder-cardigan'
  | 'village-panjabi';

export type EyewearId = 'none' | 'round' | 'square';

export type HeadwearId =
  | 'none'
  | 'beanie'
  | 'hardhat-yellow'
  | 'hardhat-white'
  | 'cap';

export type ShadingMode = 'toon' | 'clay';

export type BackdropId =
  | 'studio-light'
  | 'warm-sand'
  | 'slate-dark'
  | 'chroma-green'
  | 'chroma-blue';

export type CameraPresetId =
  | 'hero'
  | 'front'
  | 'side'
  | 'back'
  | 'portrait'
  | 'orbit';

export type VideoAspectId = '16:9' | '9:16' | '1:1' | '720p';

export interface WardrobeConfig {
  characterId: CharacterArchetypeId;
  hairStyle: HairStyleId;
  facialHair: FacialHairId;
  hasEyelashes: boolean;
  outfitStyle: OutfitStyleId;
  showShirt: boolean;
  showBelt: boolean;
  showPants: boolean;
  showShoes: boolean;
  topColor: string;
  topAccentColor: string;
  pantsColor: string;
  beltColor: string;
  shoeColor: string;
  skinColor: string;
  hairColor: string;
  eyewear: EyewearId;
  headwear: HeadwearId;
  hasWatch: boolean;
  shadingMode: ShadingMode;
  showOutline: boolean;
}

export type StudioMode = 'character' | 'world' | 'cow-calf';

export type CattleSex = 'cow' | 'bull';

export type CowCoatId =
  | 'holstein'
  | 'desi-brown'
  | 'brahman-white'
  | 'golden-jersey'
  | 'belted'
  | 'red-angus'
  | 'black-angus'
  | 'hereford';

export type CowAnimationId =
  | 'idle'
  | 'graze'
  | 'walk'
  | 'run'
  | 'moo'
  | 'nuzzle'
  | 'turnaround';

export interface CowConfig {
  sex: CattleSex;
  coat: CowCoatId;
  calfCoat: CowCoatId;
  showCalf: boolean;
  hasHorns: boolean;
  showPasture: boolean;
  shadingMode: ShadingMode;
  showOutline: boolean;
  animation: CowAnimationId;
}

export interface CattlePresetDefinition {
  id: string;
  label: string;
  sex: CattleSex;
  coat: CowCoatId;
  calfCoat: CowCoatId;
  showCalf: boolean;
  hasHorns: boolean;
}

export type WorldGroupId =
  | 'old_dhaka_alley'
  | 'dhaka_brick_drain'
  | 'village_backyard_cutaway'
  | 'polluted_riverbank'
  | 'underground_pumping_station'
  | 'treatment_plant_inlet'
  | 'treatment_plant_tanks'
  | 'treatment_plant_outflow'
  | 'biogas_digester_dome'
  | 'generator_to_bedroom'
  | 'bangladeshi_wheat_field'
  | 'dining_table'
  | 'hallway_to_bathroom';

export type WorldAnchorId =
  | 'window_2nd_floor'
  | 'alley_center_to_rickshaw'
  | 'outhouse_front'
  | 'drain_sidewalk'
  | 'river_ghat'
  | 'pump_control_platform'
  | 'inlet_catwalk'
  | 'bedroom_bed'
  | 'field_foreground'
  | 'dining_chair'
  | 'dining_to_bathroom_door';

export type WorldShotId =
  | 'overview'
  | 'old-dhaka'
  | 'village-outhouse'
  | 'river-pump'
  | 'treatment-plant'
  | 'biogas-bedroom'
  | 'wheat-dining';

export interface StudioState {
  mode: StudioMode;
  worldShot: WorldShotId;
  worldAnchor: WorldAnchorId;
  visibleWorldGroups: Record<WorldGroupId, boolean>;
  animation: AnimationClipId;
  isPlaying: boolean;
  playbackSpeed: number;
  expression: ExpressionId;
  talking: boolean;
  rightHand: HandGestureId;
  leftHand: HandGestureId;
  backdrop: BackdropId;
  cameraPreset: CameraPresetId;
  wardrobe: WardrobeConfig;
  cow: CowConfig;
}

export interface VideoExportSettings {
  aspect: VideoAspectId;
  fps: 30 | 60;
  durationSec: number;
  cameraMotion: 'static' | 'slow-orbit' | 'push-in';
}

export interface ExportProgressState {
  isExporting: boolean;
  phase: 'idle' | 'rendering' | 'muxing' | 'done' | 'error';
  progress: number;
  currentFrame: number;
  totalFrames: number;
  message: string;
  formatLabel: 'MP4' | 'WEBM';
}

export interface CharacterPresetDefinition {
  id: CharacterArchetypeId;
  label: string;
  rootScale: [number, number, number];
  headScale: number;
  defaultExpression: ExpressionId;
  wardrobe: WardrobeConfig;
}

export const DEFAULT_WARDROBE: WardrobeConfig = {
  characterId: 'classic',
  hairStyle: 'curly-crop',
  facialHair: 'none',
  hasEyelashes: false,
  outfitStyle: 'colorblock-hoodie',
  showShirt: true,
  showBelt: true,
  showPants: true,
  showShoes: true,
  topColor: '#1E6F6B',
  topAccentColor: '#F3EDE2',
  pantsColor: '#273142',
  beltColor: '#1A2130',
  shoeColor: '#D96B43',
  skinColor: '#F48971',
  hairColor: '#1D273B',
  eyewear: 'round',
  headwear: 'none',
  hasWatch: true,
  shadingMode: 'toon',
  showOutline: true,
};

export const CHARACTER_PRESETS: CharacterPresetDefinition[] = [
  {
    id: 'classic',
    label: 'Original',
    rootScale: [1.0, 1.0, 1.0],
    headScale: 1.0,
    defaultExpression: 'smile',
    wardrobe: { ...DEFAULT_WARDROBE },
  },
  {
    id: 'engineer',
    label: 'Engineer',
    rootScale: [1.01, 1.01, 1.01],
    headScale: 0.99,
    defaultExpression: 'smile',
    wardrobe: {
      ...DEFAULT_WARDROBE,
      characterId: 'engineer',
      hairStyle: 'neat-part',
      facialHair: 'none',
      hasEyelashes: false,
      outfitStyle: 'engineer-jacket',
      topColor: '#1D4ED8',
      topAccentColor: '#F8FAFC',
      pantsColor: '#334155',
      beltColor: '#1E293B',
      shoeColor: '#334155',
      skinColor: '#F19279',
      hairColor: '#2B211D',
      eyewear: 'square',
      headwear: 'hardhat-white',
      hasWatch: true,
    },
  },
  {
    id: 'construction',
    label: 'Worker',
    rootScale: [1.05, 1.0, 1.05],
    headScale: 1.0,
    defaultExpression: 'grin',
    wardrobe: {
      ...DEFAULT_WARDROBE,
      characterId: 'construction',
      hairStyle: 'short-buzz',
      facialHair: 'goatee',
      hasEyelashes: false,
      outfitStyle: 'construction-vest',
      topColor: '#F97316',
      topAccentColor: '#1E293B',
      pantsColor: '#3B4A3E',
      beltColor: '#4A3222',
      shoeColor: '#92400E',
      skinColor: '#EB886B',
      hairColor: '#231D1A',
      eyewear: 'none',
      headwear: 'hardhat-yellow',
      hasWatch: false,
    },
  },
  {
    id: 'woman',
    label: 'Woman',
    rootScale: [0.92, 0.96, 0.90],
    headScale: 0.98,
    defaultExpression: 'smile',
    wardrobe: {
      ...DEFAULT_WARDROBE,
      characterId: 'woman',
      hairStyle: 'long-wavy',
      facialHair: 'none',
      hasEyelashes: true,
      outfitStyle: 'woman-blazer',
      topColor: '#C85A3B',
      topAccentColor: '#FAF5F0',
      pantsColor: '#1E293B',
      beltColor: '#4A3222',
      shoeColor: '#E06D53',
      skinColor: '#F6967E',
      hairColor: '#3B231A',
      eyewear: 'none',
      headwear: 'none',
      hasWatch: true,
    },
  },
  {
    id: 'boy',
    label: 'Boy',
    rootScale: [0.76, 0.72, 0.76],
    headScale: 1.2,
    defaultExpression: 'grin',
    wardrobe: {
      ...DEFAULT_WARDROBE,
      characterId: 'boy',
      hairStyle: 'boy-fringe',
      facialHair: 'none',
      hasEyelashes: false,
      outfitStyle: 'varsity-jacket',
      topColor: '#2563EB',
      topAccentColor: '#F8FAFC',
      pantsColor: '#29487D',
      beltColor: '#1A2130',
      shoeColor: '#EF4444',
      skinColor: '#F79880',
      hairColor: '#3E2723',
      eyewear: 'none',
      headwear: 'none',
      hasWatch: false,
    },
  },
  {
    id: 'girl',
    label: 'Girl',
    rootScale: [0.74, 0.70, 0.74],
    headScale: 1.22,
    defaultExpression: 'smile',
    wardrobe: {
      ...DEFAULT_WARDROBE,
      characterId: 'girl',
      hairStyle: 'girl-pigtails',
      facialHair: 'none',
      hasEyelashes: true,
      outfitStyle: 'girl-overalls',
      topColor: '#EC4899',
      topAccentColor: '#29487D',
      pantsColor: '#29487D',
      beltColor: '#1E293B',
      shoeColor: '#F43F5E',
      skinColor: '#F89B84',
      hairColor: '#4A2C20',
      eyewear: 'none',
      headwear: 'none',
      hasWatch: false,
    },
  },
  {
    id: 'old-man',
    label: 'Old Man',
    rootScale: [0.97, 0.94, 0.98],
    headScale: 1.03,
    defaultExpression: 'smile',
    wardrobe: {
      ...DEFAULT_WARDROBE,
      characterId: 'old-man',
      hairStyle: 'elder-balding',
      facialHair: 'elder-beard',
      hasEyelashes: false,
      outfitStyle: 'elder-cardigan',
      topColor: '#64748B',
      topAccentColor: '#F3EDE2',
      pantsColor: '#7C6D5E',
      beltColor: '#4A3222',
      shoeColor: '#5C4033',
      skinColor: '#F0917B',
      hairColor: '#E2E8F0',
      eyewear: 'round',
      headwear: 'none',
      hasWatch: true,
    },
  },
  {
    id: 'npc',
    label: 'NPC',
    rootScale: [0.99, 0.99, 0.99],
    headScale: 1.0,
    defaultExpression: 'smile',
    wardrobe: {
      ...DEFAULT_WARDROBE,
      characterId: 'npc',
      hairStyle: 'npc-swept',
      facialHair: 'none',
      hasEyelashes: false,
      outfitStyle: 'overshirt-tee',
      topColor: '#D97706',
      topAccentColor: '#F8FAFC',
      pantsColor: '#334155',
      beltColor: '#1E293B',
      shoeColor: '#475569',
      skinColor: '#E88B72',
      hairColor: '#2D3748',
      eyewear: 'none',
      headwear: 'cap',
      hasWatch: false,
    },
  },
  {
    id: 'village-man',
    label: 'Village Man',
    rootScale: [0.99, 0.99, 0.99],
    headScale: 1.0,
    defaultExpression: 'smile',
    wardrobe: {
      ...DEFAULT_WARDROBE,
      characterId: 'village-man',
      hairStyle: 'neat-part',
      facialHair: 'mustache',
      hasEyelashes: false,
      outfitStyle: 'village-panjabi',
      showBelt: false,
      topColor: '#F5F0E3',
      topAccentColor: '#1E6F6B',
      pantsColor: '#1E4E6E',
      beltColor: '#1E4E6E',
      shoeColor: '#6B442A',
      skinColor: '#C68256',
      hairColor: '#1C222D',
      eyewear: 'none',
      headwear: 'none',
      hasWatch: false,
    },
  },
];

export const OUTFIT_PRESETS: Array<{
  id: string;
  label: string;
  patch: Partial<WardrobeConfig>;
}> = [
  {
    id: 'sage-hoodie',
    label: 'Sage Colorblock',
    patch: {
      outfitStyle: 'colorblock-hoodie',
      showShirt: true,
      showBelt: true,
      showPants: true,
      showShoes: true,
      topColor: '#1E6F6B',
      topAccentColor: '#F3EDE2',
      pantsColor: '#273142',
      beltColor: '#1A2130',
      shoeColor: '#D96B43',
    },
  },
  {
    id: 'cobalt-varsity',
    label: 'Cobalt Varsity',
    patch: {
      outfitStyle: 'varsity-jacket',
      showShirt: true,
      showBelt: true,
      showPants: true,
      showShoes: true,
      topColor: '#29487D',
      topAccentColor: '#F5F2EB',
      pantsColor: '#B89F80',
      beltColor: '#4A3222',
      shoeColor: '#29487D',
    },
  },
  {
    id: 'terracotta-overshirt',
    label: 'Terracotta Layer',
    patch: {
      outfitStyle: 'overshirt-tee',
      showShirt: true,
      showBelt: true,
      showPants: true,
      showShoes: true,
      topColor: '#C85A3B',
      topAccentColor: '#F8FAFC',
      pantsColor: '#3B4A3E',
      beltColor: '#3B281B',
      shoeColor: '#4B5563',
    },
  },
  {
    id: 'swim-base',
    label: 'Swim / Base Body',
    patch: {
      showShirt: false,
      showBelt: false,
      showPants: false,
      showShoes: false,
      eyewear: 'none',
      headwear: 'none',
    },
  },
];

export const VIDEO_DIMENSIONS: Record<
  VideoAspectId,
  { width: number; height: number; label: string; tag: string }
> = {
  '16:9': { width: 1920, height: 1080, label: '1920 × 1080', tag: '16:9 Full HD' },
  '9:16': { width: 1080, height: 1920, label: '1080 × 1920', tag: '9:16 Reels / Shorts' },
  '1:1': { width: 1080, height: 1080, label: '1080 × 1080', tag: '1:1 Square' },
  '720p': { width: 1280, height: 720, label: '1280 × 720', tag: '16:9 Fast Render' },
};

export const ANIMATION_OPTIONS: Array<{
  id: AnimationClipId;
  label: string;
  duration: number;
}> = [
  { id: 'idle', label: 'Idle Breathe', duration: 3.0 },
  { id: 'walk', label: 'Walk Cycle', duration: 1.0 },
  { id: 'run', label: 'Run Jog', duration: 0.65 },
  { id: 'squat', label: 'Deep Squat', duration: 2.2 },
  { id: 'climb', label: 'Climb Ladder', duration: 1.6 },
  { id: 'swim', label: 'Freestyle Swim', duration: 1.8 },
  { id: 'wave', label: 'Wave Greet', duration: 2.4 },
  { id: 'explain', label: 'Explain Talk', duration: 3.6 },
  { id: 'sit', label: 'Sit Pose', duration: 3.0 },
  { id: 'celebrate', label: 'Celebrate', duration: 1.6 },
  { id: 'turnaround', label: '360° Turn', duration: 4.0 },
];

export const EXPRESSION_OPTIONS: Array<{ id: ExpressionId; label: string }> = [
  { id: 'smile', label: 'Smile' },
  { id: 'grin', label: 'Big Grin' },
  { id: 'surprised', label: 'Surprised' },
  { id: 'sad', label: 'Worried' },
  { id: 'whistle', label: 'Whistle' },
  { id: 'masked', label: 'Masked' },
];

export const HAND_GESTURE_OPTIONS: Array<{ id: HandGestureId; label: string }> = [
  { id: 'relaxed', label: 'Relaxed' },
  { id: 'open', label: 'Open Wave' },
  { id: 'point', label: 'Point' },
  { id: 'thumbsUp', label: 'Thumbs Up' },
  { id: 'peace', label: 'Peace' },
  { id: 'ok', label: 'OK' },
];

export const ALL_WORLD_GROUPS_VISIBLE: Record<WorldGroupId, boolean> = {
  old_dhaka_alley: true,
  dhaka_brick_drain: true,
  village_backyard_cutaway: true,
  polluted_riverbank: true,
  underground_pumping_station: true,
  treatment_plant_inlet: true,
  treatment_plant_tanks: true,
  treatment_plant_outflow: true,
  biogas_digester_dome: true,
  generator_to_bedroom: true,
  bangladeshi_wheat_field: true,
  dining_table: true,
  hallway_to_bathroom: true,
};

export const WORLD_GROUP_OPTIONS: Array<{ id: WorldGroupId; label: string }> = [
  { id: 'old_dhaka_alley', label: 'old_dhaka_alley' },
  { id: 'dhaka_brick_drain', label: 'dhaka_brick_drain' },
  { id: 'village_backyard_cutaway', label: 'village_backyard_cutaway' },
  { id: 'polluted_riverbank', label: 'polluted_riverbank' },
  { id: 'underground_pumping_station', label: 'underground_pumping_station' },
  { id: 'treatment_plant_inlet', label: 'treatment_plant_inlet' },
  { id: 'treatment_plant_tanks', label: 'treatment_plant_tanks' },
  { id: 'treatment_plant_outflow', label: 'treatment_plant_outflow' },
  { id: 'biogas_digester_dome', label: 'biogas_digester_dome' },
  { id: 'generator_to_bedroom', label: 'generator_to_bedroom' },
  { id: 'bangladeshi_wheat_field', label: 'bangladeshi_wheat_field' },
  { id: 'dining_table', label: 'dining_table' },
  { id: 'hallway_to_bathroom', label: 'hallway_to_bathroom' },
];

export const WORLD_ANCHOR_OPTIONS: Array<{ id: WorldAnchorId; label: string }> = [
  { id: 'alley_center_to_rickshaw', label: 'Alley / Rickshaw' },
  { id: 'window_2nd_floor', label: '2nd Floor Window' },
  { id: 'drain_sidewalk', label: 'Drain Sidewalk' },
  { id: 'outhouse_front', label: 'Village Outhouse' },
  { id: 'river_ghat', label: 'River Ghat' },
  { id: 'pump_control_platform', label: 'Pump Control Panel' },
  { id: 'inlet_catwalk', label: 'Inlet Catwalk' },
  { id: 'bedroom_bed', label: 'Bedroom Bed' },
  { id: 'field_foreground', label: 'Wheat Field' },
  { id: 'dining_chair', label: 'Dining Table' },
  { id: 'dining_to_bathroom_door', label: 'Bathroom Door' },
];

export interface WorldShotPreset {
  id: WorldShotId;
  label: string;
  anchor: WorldAnchorId;
  recommendedCharacter: CharacterArchetypeId;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export const WORLD_SHOT_PRESETS: WorldShotPreset[] = [
  {
    id: 'overview',
    label: 'Full World',
    anchor: 'alley_center_to_rickshaw',
    recommendedCharacter: 'classic',
    cameraPos: [4, 34, 60],
    cameraTarget: [2, 1.5, 1.5],
  },
  {
    id: 'old-dhaka',
    label: '1. Old Dhaka',
    anchor: 'alley_center_to_rickshaw',
    recommendedCharacter: 'npc',
    cameraPos: [-19, 4.8, 10.5],
    cameraTarget: [-19, 2.3, -3.5],
  },
  {
    id: 'village-outhouse',
    label: '2. Village',
    anchor: 'outhouse_front',
    recommendedCharacter: 'boy',
    cameraPos: [-36.5, 3.0, 11.2],
    cameraTarget: [-37.5, 0.8, -1.0],
  },
  {
    id: 'river-pump',
    label: '3. River & Pump',
    anchor: 'pump_control_platform',
    recommendedCharacter: 'engineer',
    cameraPos: [-2.2, 2.4, 18.0],
    cameraTarget: [-1.5, -1.0, 6.2],
  },
  {
    id: 'treatment-plant',
    label: '4. Treatment',
    anchor: 'inlet_catwalk',
    recommendedCharacter: 'construction',
    cameraPos: [17.5, 5.6, 20.5],
    cameraTarget: [17.5, 1.1, 6.2],
  },
  {
    id: 'biogas-bedroom',
    label: '5. Biogas & Room',
    anchor: 'bedroom_bed',
    recommendedCharacter: 'girl',
    cameraPos: [18.5, 3.8, 7.0],
    cameraTarget: [18.5, 1.0, -6.0],
  },
  {
    id: 'wheat-dining',
    label: '6. Wheat & Home',
    anchor: 'dining_chair',
    recommendedCharacter: 'woman',
    cameraPos: [34.5, 4.2, 8.2],
    cameraTarget: [34.5, 1.1, -5.8],
  },
];

export const DEFAULT_COW_CONFIG: CowConfig = {
  sex: 'cow',
  coat: 'holstein',
  calfCoat: 'holstein',
  showCalf: true,
  hasHorns: true,
  showPasture: true,
  shadingMode: 'toon',
  showOutline: true,
  animation: 'idle',
};

export const COW_COAT_OPTIONS: Array<{
  id: CowCoatId;
  label: string;
  baseHex: string;
  spotHex: string;
}> = [
  { id: 'holstein', label: 'Holstein', baseHex: '#F7F5F0', spotHex: '#1F2937' },
  { id: 'desi-brown', label: 'Desi Sahiwal', baseHex: '#C27446', spotHex: '#F1E2CE' },
  { id: 'brahman-white', label: 'White Brahman', baseHex: '#F2F3F0', spotHex: '#94A3B8' },
  { id: 'golden-jersey', label: 'Golden Jersey', baseHex: '#D8A262', spotHex: '#7A4A28' },
  { id: 'belted', label: 'Belted Cocoa', baseHex: '#4A332A', spotHex: '#F5F2EB' },
  { id: 'red-angus', label: 'Red Angus', baseHex: '#9D3F2A', spotHex: '#6E2618' },
  { id: 'black-angus', label: 'Black Angus', baseHex: '#252932', spotHex: '#11151D' },
  { id: 'hereford', label: 'Hereford', baseHex: '#9E4229', spotHex: '#F7F5F0' },
];

export const CATTLE_PRESETS: CattlePresetDefinition[] = [
  {
    id: 'holstein-cow',
    label: 'Holstein Cow',
    sex: 'cow',
    coat: 'holstein',
    calfCoat: 'holstein',
    showCalf: true,
    hasHorns: true,
  },
  {
    id: 'desi-cow',
    label: 'Desi Cow',
    sex: 'cow',
    coat: 'desi-brown',
    calfCoat: 'desi-brown',
    showCalf: true,
    hasHorns: true,
  },
  {
    id: 'brahman-bull',
    label: 'Brahman Bull',
    sex: 'bull',
    coat: 'brahman-white',
    calfCoat: 'brahman-white',
    showCalf: false,
    hasHorns: true,
  },
  {
    id: 'red-angus-bull',
    label: 'Red Angus Bull',
    sex: 'bull',
    coat: 'red-angus',
    calfCoat: 'red-angus',
    showCalf: false,
    hasHorns: false,
  },
  {
    id: 'black-angus-bull',
    label: 'Black Angus Bull',
    sex: 'bull',
    coat: 'black-angus',
    calfCoat: 'black-angus',
    showCalf: false,
    hasHorns: true,
  },
  {
    id: 'hereford-bull',
    label: 'Hereford Bull',
    sex: 'bull',
    coat: 'hereford',
    calfCoat: 'hereford',
    showCalf: false,
    hasHorns: true,
  },
  {
    id: 'jersey-cow',
    label: 'Jersey Cow',
    sex: 'cow',
    coat: 'golden-jersey',
    calfCoat: 'golden-jersey',
    showCalf: true,
    hasHorns: true,
  },
  {
    id: 'belted-cow',
    label: 'Belted Cow',
    sex: 'cow',
    coat: 'belted',
    calfCoat: 'belted',
    showCalf: true,
    hasHorns: true,
  },
];

export const COW_ANIMATION_OPTIONS: Array<{
  id: CowAnimationId;
  label: string;
  duration: number;
}> = [
  { id: 'idle', label: 'Idle Breathe', duration: 3.2 },
  { id: 'graze', label: 'Graze Grass', duration: 3.6 },
  { id: 'walk', label: 'Walk Gait', duration: 1.4 },
  { id: 'run', label: 'Playful Trot', duration: 0.85 },
  { id: 'moo', label: 'Head-Up Moo', duration: 2.8 },
  { id: 'nuzzle', label: 'Nuzzle Calf', duration: 3.4 },
  { id: 'turnaround', label: '360° Turn', duration: 4.5 },
];

// --- Materials & Procedural Garment Texture ---

function createToonGradientTexture(): THREE.DataTexture {
  // 4-step flat-vector cel shading ramp: soft shadow, midtone, bright flat fill, subtle rim
  const data = new Uint8Array([152, 206, 242, 255]);
  const tex = new THREE.DataTexture(data, 4, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function createCheekBlushTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
  grad.addColorStop(0, 'rgba(225, 75, 65, 0.42)');
  grad.addColorStop(0.65, 'rgba(225, 75, 65, 0.16)');
  grad.addColorStop(1, 'rgba(225, 75, 65, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFabricWeaveRoughnessTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#d4d4d4';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#c0c0c0';
  for (let y = 0; y < 128; y += 4) {
    ctx.fillRect(0, y, 128, 1);
  }
  for (let x = 0; x < 128; x += 4) {
    ctx.fillRect(x, 0, 1, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.needsUpdate = true;
  return tex;
}

export interface MaterialSlot {
  toon: THREE.MeshToonMaterial;
  clay: THREE.MeshStandardMaterial;
  meshes: THREE.Mesh[];
}

export class CharacterMaterialLibrary {
  public readonly gradientMap: THREE.DataTexture;
  public readonly cheekTexture: THREE.CanvasTexture;
  public readonly weaveTexture: THREE.CanvasTexture;
  public readonly shirtTexture: THREE.CanvasTexture;
  public readonly pantsTexture: THREE.CanvasTexture;
  public readonly gamchaTexture: THREE.CanvasTexture;
  private readonly shirtCanvas: HTMLCanvasElement;
  private readonly shirtCtx: CanvasRenderingContext2D;
  private readonly pantsCanvas: HTMLCanvasElement;
  private readonly pantsCtx: CanvasRenderingContext2D;

  public readonly skin: MaterialSlot;
  public readonly skinShadow: MaterialSlot;
  public readonly swimShorts: MaterialSlot;
  public readonly hair: MaterialSlot;
  public readonly shirt: MaterialSlot;
  public readonly topPrimary: MaterialSlot;
  public readonly topAccent: MaterialSlot;
  public readonly pants: MaterialSlot;
  public readonly belt: MaterialSlot;
  public readonly shoeAccent: MaterialSlot;
  public readonly shoeSole: MaterialSlot;
  public readonly darkFeature: MaterialSlot;
  public readonly whiteFeature: MaterialSlot;
  public readonly tongue: MaterialSlot;
  public readonly hardHatYellow: MaterialSlot;
  public readonly hardHatWhite: MaterialSlot;
  public readonly capAccent: MaterialSlot;
  public readonly hairTie: MaterialSlot;
  public readonly gamcha: MaterialSlot;
  public readonly metalTrim: THREE.MeshStandardMaterial;
  public readonly lensMaterial: THREE.MeshPhysicalMaterial;
  public readonly frameMaterial: THREE.MeshStandardMaterial;
  public readonly outlineMaterial: THREE.MeshBasicMaterial;
  public readonly skinnedOutlineMaterial: THREE.MeshBasicMaterial;
  public readonly cheekMaterial: THREE.MeshBasicMaterial;

  private readonly allSlots: MaterialSlot[] = [];
  private currentMode: ShadingMode = 'toon';

  constructor(initial: WardrobeConfig, maxAnisotropy: number) {
    this.gradientMap = createToonGradientTexture();
    this.cheekTexture = createCheekBlushTexture();
    this.cheekTexture.anisotropy = maxAnisotropy;
    this.weaveTexture = createFabricWeaveRoughnessTexture();
    this.weaveTexture.anisotropy = maxAnisotropy;

    this.shirtCanvas = document.createElement('canvas');
    this.shirtCanvas.width = 1024;
    this.shirtCanvas.height = 1024;
    this.shirtCtx = this.shirtCanvas.getContext('2d')!;
    this.shirtTexture = new THREE.CanvasTexture(this.shirtCanvas);
    this.shirtTexture.colorSpace = THREE.SRGBColorSpace;
    this.shirtTexture.anisotropy = maxAnisotropy;
    this.shirtTexture.wrapS = THREE.RepeatWrapping;
    this.shirtTexture.wrapT = THREE.ClampToEdgeWrapping;

    this.pantsCanvas = document.createElement('canvas');
    this.pantsCanvas.width = 512;
    this.pantsCanvas.height = 512;
    this.pantsCtx = this.pantsCanvas.getContext('2d')!;
    this.pantsTexture = new THREE.CanvasTexture(this.pantsCanvas);
    this.pantsTexture.colorSpace = THREE.SRGBColorSpace;
    this.pantsTexture.anisotropy = maxAnisotropy;
    this.pantsTexture.wrapS = THREE.RepeatWrapping;
    this.pantsTexture.wrapT = THREE.ClampToEdgeWrapping;

    this.gamchaTexture = this.createGamchaTexture(maxAnisotropy);

    this.skin = this.makeSlot(initial.skinColor, 0.72, 0.0, false);
    this.skinShadow = this.makeSlot(this.shadeHex(initial.skinColor, -0.14), 0.76, 0.0, false);
    this.swimShorts = this.makeSlot('#24476E', 0.82, 0.0, true);
    this.hair = this.makeSlot(initial.hairColor, 0.85, 0.02, false);
    this.shirt = this.makeTexturedSlot(this.shirtTexture, 0.86, 0.0);
    this.topPrimary = this.makeSlot(initial.topColor, 0.86, 0.0, true);
    this.topAccent = this.makeSlot(initial.topAccentColor, 0.84, 0.0, true);
    this.pants = this.makeTexturedSlot(this.pantsTexture, 0.9, 0.0);
    this.belt = this.makeSlot(initial.beltColor, 0.45, 0.12, false);
    this.shoeAccent = this.makeSlot(initial.shoeColor, 0.58, 0.04, false);
    this.shoeSole = this.makeSlot('#F6F5F0', 0.62, 0.0, false);
    this.darkFeature = this.makeSlot('#1A2130', 0.45, 0.05, false);
    this.whiteFeature = this.makeSlot('#FFFFFF', 0.35, 0.0, false);
    this.tongue = this.makeSlot('#E25B5B', 0.5, 0.0, false);
    this.hardHatYellow = this.makeSlot('#FACC15', 0.28, 0.06, false);
    this.hardHatWhite = this.makeSlot('#F8FAFC', 0.26, 0.06, false);
    this.capAccent = this.makeSlot('#2563EB', 0.8, 0.0, true);
    this.hairTie = this.makeSlot('#F43F5E', 0.55, 0.0, false);
    this.gamcha = this.makeTexturedSlot(this.gamchaTexture, 0.88, 0.0);

    this.metalTrim = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#D4AF37'),
      roughness: 0.24,
      metalness: 0.86,
    });

    this.frameMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1E2430'),
      roughness: 0.28,
      metalness: 0.35,
    });

    this.lensMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#E8F4F8'),
      roughness: 0.08,
      metalness: 0.0,
      transparent: true,
      opacity: 0.28,
      clearcoat: 1.0,
    });

    this.outlineMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#151C2C'),
      side: THREE.BackSide,
    });

    this.skinnedOutlineMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#151C2C'),
      side: THREE.BackSide,
    });
    this.skinnedOutlineMaterial.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        transformed += normalize( normal ) * 0.0055;`
      );
    };

    this.cheekMaterial = new THREE.MeshBasicMaterial({
      map: this.cheekTexture,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    this.applyWardrobe(initial);
  }

  private createGamchaTexture(maxAniso: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    // Classic Bangladeshi red-and-cream checkered cotton gamcha
    ctx.fillStyle = '#C83E37';
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = '#F7EFE0';
    for (let i = 0; i < 256; i += 32) {
      ctx.fillRect(i, 0, 12, 256);
      ctx.fillRect(0, i, 256, 12);
    }
    ctx.fillStyle = '#2B5D4A';
    for (let i = 16; i < 256; i += 64) {
      ctx.fillRect(i, 0, 4, 256);
      ctx.fillRect(0, i, 256, 4);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 4);
    tex.anisotropy = Math.max(1, maxAniso);
    tex.needsUpdate = true;
    return tex;
  }

  private shadeHex(hex: string, amount: number): string {
    const c = new THREE.Color(hex);
    c.offsetHSL(0, 0.04, amount);
    return `#${c.getHexString()}`;
  }

  private makeSlot(
    hex: string,
    roughness: number,
    metalness: number,
    useWeave: boolean
  ): MaterialSlot {
    const color = new THREE.Color(hex);
    const toon = new THREE.MeshToonMaterial({
      color,
      gradientMap: this.gradientMap,
    });
    const clay = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      roughnessMap: useWeave ? this.weaveTexture : null,
    });
    const slot: MaterialSlot = { toon, clay, meshes: [] };
    this.allSlots.push(slot);
    return slot;
  }

  private makeTexturedSlot(
    map: THREE.Texture,
    roughness: number,
    metalness: number
  ): MaterialSlot {
    const toon = new THREE.MeshToonMaterial({
      color: new THREE.Color('#FFFFFF'),
      map,
      gradientMap: this.gradientMap,
    });
    const clay = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFFFFF'),
      map,
      roughness,
      metalness,
      roughnessMap: this.weaveTexture,
    });
    const slot: MaterialSlot = { toon, clay, meshes: [] };
    this.allSlots.push(slot);
    return slot;
  }

  public bind(mesh: THREE.Mesh, slot: MaterialSlot): THREE.Mesh {
    if (!slot.meshes.includes(mesh)) {
      slot.meshes.push(mesh);
    }
    mesh.material = this.currentMode === 'toon' ? slot.toon : slot.clay;
    return mesh;
  }

  public reassignMeshSlot(mesh: THREE.Mesh, oldSlot: MaterialSlot, newSlot: MaterialSlot): void {
    const idx = oldSlot.meshes.indexOf(mesh);
    if (idx !== -1) oldSlot.meshes.splice(idx, 1);
    this.bind(mesh, newSlot);
  }

  private paintShirtTexture(cfg: WardrobeConfig): void {
    const ctx = this.shirtCtx;
    const W = 1024;
    const H = 1024;
    const cx = W / 2;

    // Full canvas maps cleanly to the removable shirt (y = 0.915..1.35)
    ctx.fillStyle = cfg.topColor;
    ctx.fillRect(0, 0, W, H);

    if (cfg.outfitStyle === 'colorblock-hoodie') {
      ctx.fillStyle = cfg.topAccentColor;
      ctx.fillRect(0, 0, W, 310);

      // Ribbed waist hem
      ctx.fillStyle = cfg.topAccentColor;
      ctx.fillRect(0, H - 70, W, 70);

      // Clean kangaroo pocket
      ctx.fillStyle = cfg.topAccentColor;
      ctx.beginPath();
      ctx.roundRect(cx - 115, H - 290, 230, 175, 24);
      ctx.fill();
      ctx.strokeStyle = 'rgba(21, 28, 44, 0.22)';
      ctx.lineWidth = 6;
      ctx.stroke();

      // Hoodie drawstrings
      ctx.strokeStyle = cfg.topAccentColor;
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * 42, 85);
        ctx.lineTo(cx + s * 48, 375);
        ctx.stroke();

        ctx.fillStyle = '#D4AF37';
        ctx.fillRect(cx + s * 48 - 7, 370, 14, 34);
      }
    } else if (cfg.outfitStyle === 'varsity-jacket') {
      ctx.fillStyle = cfg.topAccentColor;
      ctx.fillRect(0, H - 72, W, 72);
      ctx.fillStyle = cfg.topColor;
      ctx.fillRect(0, H - 44, W, 14);

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(cx - 64, 0);
      ctx.lineTo(cx + 64, 0);
      ctx.lineTo(cx + 22, 185);
      ctx.lineTo(cx - 22, 185);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = cfg.topAccentColor;
      ctx.fillRect(cx - 22, 175, 44, H - 247);

      ctx.fillStyle = '#FFFFFF';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(cx, 240 + i * 165, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(21, 28, 44, 0.25)';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
    } else if (cfg.outfitStyle === 'overshirt-tee') {
      ctx.fillStyle = cfg.topAccentColor;
      ctx.fillRect(cx - 92, 0, 184, H);

      ctx.strokeStyle = 'rgba(21, 28, 44, 0.18)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, 16, 62, 0.15, Math.PI - 0.15);
      ctx.stroke();

      for (const s of [-1, 1]) {
        ctx.fillStyle = this.shadeHex(cfg.topColor, -0.05);
        ctx.beginPath();
        ctx.moveTo(cx + s * 92, 0);
        ctx.lineTo(cx + s * 150, 105);
        ctx.lineTo(cx + s * 92, 195);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.roundRect(cx + s * 160 - 52, 300, 104, 140, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(21, 28, 44, 0.2)';
        ctx.lineWidth = 5;
        ctx.stroke();
      }
    } else if (cfg.outfitStyle === 'studio-crewneck') {
      ctx.fillStyle = cfg.topAccentColor;
      ctx.fillRect(0, H - 70, W, 70);
      ctx.fillRect(0, 0, W, 82);

      ctx.beginPath();
      ctx.roundRect(cx + 88, 300, 96, 132, 14);
      ctx.fill();
    } else if (cfg.outfitStyle === 'engineer-jacket') {
      // Crisp collar + open white inner tee triangle
      ctx.fillStyle = cfg.topAccentColor;
      ctx.beginPath();
      ctx.moveTo(cx - 88, 0);
      ctx.lineTo(cx + 88, 0);
      ctx.lineTo(cx + 38, 225);
      ctx.lineTo(cx - 38, 225);
      ctx.closePath();
      ctx.fill();

      // Center jacket zip placket
      ctx.fillStyle = this.shadeHex(cfg.topColor, -0.1);
      ctx.fillRect(cx - 12, 215, 24, H - 215);

      // Lanyard & ID badge on wearer's right chest
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(cx - 82, 0);
      ctx.lineTo(cx - 110, 320);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(cx - 148, 315, 76, 108, 10);
      ctx.fill();
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#0D9488';
      ctx.fillRect(cx - 134, 336, 48, 30);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(cx - 134, 380, 48, 8);
      ctx.fillRect(cx - 134, 398, 34, 8);

      // Pocket + scale pen details on wearer's left chest
      ctx.fillStyle = this.shadeHex(cfg.topColor, -0.06);
      ctx.beginPath();
      ctx.roundRect(cx + 76, 280, 108, 130, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(21, 28, 44, 0.25)';
      ctx.lineWidth = 5;
      ctx.stroke();
      // Pen & ruler clips
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(cx + 100, 220, 12, 66);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(cx + 124, 210, 14, 76);

      // Lower jacket hem
      ctx.fillStyle = this.shadeHex(cfg.topColor, -0.08);
      ctx.fillRect(0, H - 56, W, 56);
    } else if (cfg.outfitStyle === 'construction-vest') {
      // Under-tee sleeves/shoulder top band in topAccentColor (charcoal/dark work tee)
      ctx.fillStyle = cfg.topAccentColor;
      ctx.fillRect(0, 0, W, 95);
      // Center V-neck under-tee opening
      ctx.beginPath();
      ctx.moveTo(cx - 95, 0);
      ctx.lineTo(cx + 95, 0);
      ctx.lineTo(cx + 42, 235);
      ctx.lineTo(cx - 42, 235);
      ctx.closePath();
      ctx.fill();

      // Side under-arm dark tee panels so vest looks like a distinct sleeveless vest
      ctx.fillRect(0, 0, 195, H);
      ctx.fillRect(W - 195, 0, 195, H);

      // Neon-lime + silver reflective safety strips across chest & torso
      for (const bandY of [470, 740]) {
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(195, bandY - 22, W - 390, 68);
        ctx.fillStyle = '#F1F5F9';
        ctx.fillRect(195, bandY - 8, W - 390, 40);
      }

      // Vertical shoulder reflective strips
      for (const sx of [cx - 175, cx + 125]) {
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(sx, 75, 50, 395);
        ctx.fillStyle = '#F1F5F9';
        ctx.fillRect(sx + 10, 75, 30, 395);
      }

      // Front heavy-duty zipper
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(cx - 10, 230, 20, H - 230);

      // Utility lower pockets
      for (const px of [cx - 180, cx + 65]) {
        ctx.fillStyle = this.shadeHex(cfg.topColor, -0.07);
        ctx.beginPath();
        ctx.roundRect(px, 600, 115, 110, 10);
        ctx.fill();
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
        ctx.lineWidth = 5;
        ctx.stroke();
      }
    } else if (cfg.outfitStyle === 'woman-blazer') {
      // Crisp scoop-neck cream blouse underneath blazer
      ctx.fillStyle = cfg.topAccentColor;
      ctx.beginPath();
      ctx.moveTo(cx - 110, 0);
      ctx.lineTo(cx + 110, 0);
      ctx.lineTo(cx + 68, 420);
      ctx.lineTo(cx - 68, 420);
      ctx.closePath();
      ctx.fill();

      // Tailored blazer lapels
      for (const s of [-1, 1]) {
        ctx.fillStyle = this.shadeHex(cfg.topColor, 0.06);
        ctx.beginPath();
        ctx.moveTo(cx + s * 110, 0);
        ctx.lineTo(cx + s * 165, 165);
        ctx.lineTo(cx + s * 64, 410);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(21, 28, 44, 0.16)';
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      // Clean blazer center line + 2 gold buttons
      ctx.strokeStyle = 'rgba(21, 28, 44, 0.22)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, 415);
      ctx.lineTo(cx, H);
      ctx.stroke();

      ctx.fillStyle = '#D4AF37';
      for (const by of [530, 690]) {
        ctx.beginPath();
        ctx.arc(cx + 22, by, 14, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cfg.outfitStyle === 'girl-overalls') {
      // Overall denim bib + shoulder straps in topAccentColor over bright topColor shirt
      ctx.fillStyle = cfg.topAccentColor;
      // Front bib
      ctx.beginPath();
      ctx.roundRect(cx - 155, 290, 310, H - 290, 18);
      ctx.fill();
      // Left & right overall straps
      ctx.fillRect(cx - 155, 0, 56, 320);
      ctx.fillRect(cx + 99, 0, 56, 320);

      // Cute chest pocket on bib
      ctx.fillStyle = this.shadeHex(cfg.topAccentColor, 0.06);
      ctx.beginPath();
      ctx.roundRect(cx - 72, 370, 144, 130, 16);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 5;
      ctx.stroke();

      // Brass overall strap buttons
      ctx.fillStyle = '#FBBF24';
      for (const bx of [cx - 127, cx + 127]) {
        ctx.beginPath();
        ctx.arc(bx, 318, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cfg.outfitStyle === 'elder-cardigan') {
      // Crisp collared under-shirt + subtle vest/cardigan V-opening
      ctx.fillStyle = cfg.topAccentColor;
      ctx.beginPath();
      ctx.moveTo(cx - 96, 0);
      ctx.lineTo(cx + 96, 0);
      ctx.lineTo(cx + 46, 330);
      ctx.lineTo(cx, 415);
      ctx.lineTo(cx - 46, 330);
      ctx.closePath();
      ctx.fill();

      // Knit cardigan ribbed border & buttons
      ctx.fillStyle = this.shadeHex(cfg.topColor, -0.07);
      ctx.fillRect(cx - 20, 405, 40, H - 405);
      ctx.fillRect(0, H - 64, W, 64);

      ctx.fillStyle = '#4A3222';
      for (const by of [470, 600, 730, 860]) {
        ctx.beginPath();
        ctx.arc(cx, by, 13, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cozy patch pockets
      for (const px of [cx - 200, cx + 82]) {
        ctx.fillStyle = this.shadeHex(cfg.topColor, -0.04);
        ctx.beginPath();
        ctx.roundRect(px, 660, 118, 135, 16);
        ctx.fill();
        ctx.strokeStyle = 'rgba(21, 28, 44, 0.16)';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
    } else if (cfg.outfitStyle === 'village-panjabi') {
      // Classic Bangladeshi cotton Panjabi / Kurta with embroidered mandarin collar & placket
      ctx.fillStyle = cfg.topAccentColor;
      ctx.fillRect(0, 0, W, 62);
      ctx.fillStyle = this.shadeHex(cfg.topAccentColor, 0.12);
      ctx.fillRect(cx - 26, 0, 52, 420);

      // Subtle traditional trim lines beside placket
      ctx.strokeStyle = cfg.topAccentColor;
      ctx.lineWidth = 6;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * 36, 40);
        ctx.lineTo(cx + s * 36, 430);
        ctx.stroke();
      }
      // Small wooden kurta buttons
      ctx.fillStyle = '#5C3A21';
      for (const by of [145, 225, 305, 385]) {
        ctx.beginPath();
        ctx.arc(cx, by, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      // Clean bottom woven hem stripe
      ctx.fillStyle = cfg.topAccentColor;
      ctx.fillRect(0, H - 46, W, 18);
      // Soft cotton pocket detail on wearer's left chest
      ctx.strokeStyle = 'rgba(30, 111, 107, 0.32)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(cx + 88, 305, 104, 126, 12);
      ctx.stroke();
    }

    this.shirtTexture.needsUpdate = true;
  }

  private paintPantsTexture(cfg: WardrobeConfig): void {
    const ctx = this.pantsCtx;
    const W = 512;
    const H = 512;
    const cx = W / 2;

    // Upper portion (y 0..256) maps to pelvis/hips; lower portion (y 256..512) maps to trouser legs
    ctx.fillStyle = cfg.pantsColor;
    ctx.fillRect(0, 0, W, H);

    if (cfg.outfitStyle === 'village-panjabi') {
      // Authentic Bangladeshi checkered lungi weave (balanced across full wrap skirt v = 0..1)
      ctx.fillStyle = this.shadeHex(cfg.pantsColor, 0.14);
      for (let x = 0; x < W; x += 64) {
        ctx.fillRect(x, 0, 22, H);
      }
      ctx.fillStyle = this.shadeHex(cfg.pantsColor, -0.1);
      for (let y = 0; y < H; y += 64) {
        ctx.fillRect(0, y, W, 18);
      }
      // Fine cream woven cross-stripes
      ctx.fillStyle = 'rgba(247, 239, 224, 0.8)';
      for (let x = 0; x < W; x += 64) {
        ctx.fillRect(x + 28, 0, 5, H);
      }
      for (let y = 0; y < H; y += 64) {
        ctx.fillRect(0, y + 26, W, 4);
      }
      // Subtle crimson accent threads
      ctx.fillStyle = 'rgba(200, 62, 55, 0.72)';
      for (let y = 48; y < H; y += 128) {
        ctx.fillRect(0, y, W, 3);
      }
      // Rolled waist tuck band (top of canvas = v ~ 1.0)
      ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
      ctx.fillRect(0, 0, W, 24);
      // Iconic clean lower ankle border (bottom of canvas = v ~ 0.0)
      ctx.fillStyle = '#15364E';
      ctx.fillRect(0, H - 52, W, 52);
      ctx.fillStyle = '#F7EFE0';
      ctx.fillRect(0, H - 40, W, 10);
      ctx.fillStyle = '#C83E37';
      ctx.fillRect(0, H - 22, W, 9);
      this.pantsTexture.needsUpdate = true;
      return;
    }

    // Waistband seam + belt loops on upper pants
    ctx.fillStyle = this.shadeHex(cfg.pantsColor, -0.06);
    ctx.fillRect(0, 0, W, 56);

    ctx.fillStyle = this.shadeHex(cfg.pantsColor, 0.05);
    for (const lx of [cx - 95, cx + 95, 48, W - 48]) {
      ctx.fillRect(lx - 6, 4, 12, 52);
    }

    // Front pocket curve stitching
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 56, 60);
      ctx.quadraticCurveTo(cx + s * 68, 125, cx + s * 102, 142);
      ctx.stroke();
    }

    // Fly stitch line
    ctx.beginPath();
    ctx.moveTo(cx, 56);
    ctx.lineTo(cx, 150);
    ctx.stroke();

    // Subtle rolled cuff line at bottom of leg region
    ctx.fillStyle = this.shadeHex(cfg.pantsColor, 0.08);
    ctx.fillRect(0, H - 36, W, 36);

    this.pantsTexture.needsUpdate = true;
  }

  public applyWardrobe(cfg: WardrobeConfig): void {
    this.setSlotColor(this.skin, cfg.skinColor);
    this.setSlotColor(this.skinShadow, this.shadeHex(cfg.skinColor, -0.14));
    this.setSlotColor(this.hair, cfg.hairColor);
    this.setSlotColor(this.topPrimary, cfg.topColor);
    this.setSlotColor(this.topAccent, cfg.topAccentColor);
    this.setSlotColor(this.belt, cfg.beltColor);
    this.setSlotColor(this.shoeAccent, cfg.shoeColor);

    this.paintShirtTexture(cfg);
    this.paintPantsTexture(cfg);

    if (this.currentMode !== cfg.shadingMode) {
      this.currentMode = cfg.shadingMode;
      for (const slot of this.allSlots) {
        const mat = this.currentMode === 'toon' ? slot.toon : slot.clay;
        for (const mesh of slot.meshes) {
          mesh.material = mat;
        }
      }
    }
  }

  private setSlotColor(slot: MaterialSlot, hex: string): void {
    slot.toon.color.set(hex);
    slot.clay.color.set(hex);
  }

  public dispose(): void {
    this.gradientMap.dispose();
    this.cheekTexture.dispose();
    this.weaveTexture.dispose();
    this.shirtTexture.dispose();
    this.pantsTexture.dispose();
    this.gamchaTexture.dispose();
    for (const slot of this.allSlots) {
      slot.toon.dispose();
      slot.clay.dispose();
    }
    this.metalTrim.dispose();
    this.frameMaterial.dispose();
    this.lensMaterial.dispose();
    this.outlineMaterial.dispose();
    this.skinnedOutlineMaterial.dispose();
    this.cheekMaterial.dispose();
  }
}

// --- Articulated Flat-Vector Character Rig ---

interface FingerChain {
  proximal: THREE.Bone;
  intermediate: THREE.Bone | null;
  distal: THREE.Bone;
}

interface HandBoneRig {
  side: 1 | -1;
  thumb: FingerChain;
  index: FingerChain;
  middle: FingerChain;
  ring: FingerChain;
  pinky: FingerChain;
  currentCurl: [number, number, number, number, number];
  targetCurl: [number, number, number, number, number];
}

const HAND_POSE_TARGETS: Record<HandGestureId, [number, number, number, number, number]> = {
  relaxed: [0.32, 0.36, 0.44, 0.5, 0.56],
  open: [0.06, 0.03, 0.03, 0.05, 0.07],
  point: [0.85, 0.03, 1.25, 1.32, 1.36],
  thumbsUp: [0.02, 1.3, 1.35, 1.35, 1.35],
  peace: [0.9, 0.03, 0.03, 1.32, 1.36],
  ok: [0.75, 0.92, 0.08, 0.08, 0.1],
};

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const cr = Math.min(r, hw, hh);
  s.moveTo(-hw + cr, -hh);
  s.lineTo(hw - cr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  s.lineTo(hw, hh - cr);
  s.quadraticCurveTo(hw, hh, hw - cr, hh);
  s.lineTo(-hw + cr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  s.lineTo(-hw, -hh + cr);
  s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  return s;
}

function createExtrudedRoundedBox(
  w: number,
  h: number,
  d: number,
  r: number,
  bevel = 0.008
): THREE.ExtrudeGeometry {
  const shape = createRoundedRectShape(w, h, r);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.004, d - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.center();
  return geo;
}

function createSneakerFootGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.044, -0.056);
  s.quadraticCurveTo(-0.05, 0.02, -0.042, 0.098);
  s.quadraticCurveTo(-0.034, 0.152, 0.0, 0.156);
  s.quadraticCurveTo(0.034, 0.152, 0.042, 0.098);
  s.quadraticCurveTo(0.05, 0.02, 0.044, -0.056);
  s.quadraticCurveTo(0.0, -0.072, -0.044, -0.056);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.rotateX(Math.PI / 2);
  return geo;
}

/**
 * Accumulates multiple watertight skinned sub-meshes into one BufferGeometry
 * with material groups, exact bone indices/weights, and computed vertex normals.
 */
class SkinnedGeometryBuilder {
  private positions: number[] = [];
  private uvs: number[] = [];
  private skinIndices: number[] = [];
  private skinWeights: number[] = [];
  private indicesByMat: Map<number, number[]> = new Map();

  private pushIndex(matIdx: number, a: number, b: number, c: number): void {
    let arr = this.indicesByMat.get(matIdx);
    if (!arr) {
      arr = [];
      this.indicesByMat.set(matIdx, arr);
    }
    arr.push(a, b, c);
  }

  public addLatheStrip(params: {
    rings: Array<{
      y: number;
      rx: number;
      rz: number;
      cx?: number;
      cz?: number;
      v: number;
      bones: [number, number, number, number];
      weights: [number, number, number, number];
    }>;
    radialSegments: number;
    matIdxPerSegment?: (segIdx: number) => number;
    defaultMatIdx?: number;
  }): void {
    const { rings, radialSegments, matIdxPerSegment, defaultMatIdx = 0 } = params;
    const baseVertex = this.positions.length / 3;
    const stride = radialSegments + 1;

    for (let j = 0; j < rings.length; j++) {
      const ring = rings[j];
      const cx = ring.cx ?? 0;
      const cz = ring.cz ?? 0;
      for (let i = 0; i <= radialSegments; i++) {
        const u = i / radialSegments;
        const theta = (u - 0.5) * Math.PI * 2;
        const x = cx + Math.sin(theta) * ring.rx;
        const z = cz + Math.cos(theta) * ring.rz;

        this.positions.push(x, ring.y, z);
        this.uvs.push(u, ring.v);
        this.skinIndices.push(...ring.bones);
        this.skinWeights.push(...ring.weights);
      }
    }

    for (let j = 0; j < rings.length - 1; j++) {
      const matIdx = matIdxPerSegment ? matIdxPerSegment(j) : defaultMatIdx;
      for (let i = 0; i < radialSegments; i++) {
        const v00 = baseVertex + j * stride + i;
        const v01 = baseVertex + j * stride + (i + 1);
        const v10 = baseVertex + (j + 1) * stride + i;
        const v11 = baseVertex + (j + 1) * stride + (i + 1);
        this.pushIndex(matIdx, v00, v01, v11);
        this.pushIndex(matIdx, v00, v11, v10);
      }
    }
  }

  public addStaticGeometryWeighted(
    geo: THREE.BufferGeometry,
    boneIndex: number,
    matIdx: number,
    offset?: [number, number, number],
    scale?: [number, number, number]
  ): void {
    const nonIdx = geo.index ? geo.toNonIndexed() : geo;
    const posAttr = nonIdx.getAttribute('position');
    const uvAttr = nonIdx.getAttribute('uv');
    const baseVertex = this.positions.length / 3;
    const [ox, oy, oz] = offset ?? [0, 0, 0];
    const [sx, sy, sz] = scale ?? [1, 1, 1];

    for (let i = 0; i < posAttr.count; i++) {
      this.positions.push(
        posAttr.getX(i) * sx + ox,
        posAttr.getY(i) * sy + oy,
        posAttr.getZ(i) * sz + oz
      );
      if (uvAttr) {
        this.uvs.push(uvAttr.getX(i), uvAttr.getY(i));
      } else {
        this.uvs.push(0.5, 0.5);
      }
      this.skinIndices.push(boneIndex, 0, 0, 0);
      this.skinWeights.push(1, 0, 0, 0);
    }

    for (let i = 0; i < posAttr.count; i += 3) {
      this.pushIndex(matIdx, baseVertex + i, baseVertex + i + 1, baseVertex + i + 2);
    }
    if (nonIdx !== geo) nonIdx.dispose();
  }

  public build(): THREE.BufferGeometry {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uvs, 2));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.skinIndices, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.skinWeights, 4));

    const mergedIndices: number[] = [];
    const sortedMatKeys = Array.from(this.indicesByMat.keys()).sort((a, b) => a - b);
    for (const matIdx of sortedMatKeys) {
      const list = this.indicesByMat.get(matIdx)!;
      const start = mergedIndices.length;
      for (let k = 0; k < list.length; k++) {
        mergedIndices.push(list[k]);
      }
      geo.addGroup(start, list.length, matIdx);
    }

    geo.setIndex(mergedIndices);
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    return geo;
  }
}

export class CharacterRig {
  public readonly root: THREE.Group;
  public readonly skeleton: THREE.Skeleton;
  public readonly bones: Record<string, THREE.Bone> = {};

  // Primary named bones for quick access & AnimationMixer compatibility
  public readonly pelvis: THREE.Bone;
  public readonly spine: THREE.Bone;
  public readonly chest: THREE.Bone;
  public readonly neck: THREE.Bone;
  public readonly head: THREE.Bone;

  public readonly leftShoulder: THREE.Bone;
  public readonly leftUpperArm: THREE.Bone;
  public readonly leftForearm: THREE.Bone;
  public readonly leftHand: THREE.Bone;

  public readonly rightShoulder: THREE.Bone;
  public readonly rightUpperArm: THREE.Bone;
  public readonly rightForearm: THREE.Bone;
  public readonly rightHand: THREE.Bone;

  public readonly leftHip: THREE.Bone;
  public readonly leftShin: THREE.Bone;
  public readonly leftFoot: THREE.Bone;
  public readonly leftToes: THREE.Bone;

  public readonly rightHip: THREE.Bone;
  public readonly rightShin: THREE.Bone;
  public readonly rightFoot: THREE.Bone;
  public readonly rightToes: THREE.Bone;

  public readonly studioStool: THREE.Group;

  private readonly mats: CharacterMaterialLibrary;
  private readonly baseBodyMesh: THREE.SkinnedMesh;
  private readonly baseBodyOutline: THREE.SkinnedMesh;
  private readonly shirtMesh: THREE.SkinnedMesh;
  private readonly shirtOutline: THREE.SkinnedMesh;
  private readonly pantsMesh: THREE.SkinnedMesh;
  private readonly pantsOutline: THREE.SkinnedMesh;
  private readonly lungiMesh: THREE.SkinnedMesh;
  private readonly lungiOutline: THREE.SkinnedMesh;
  private readonly beltMesh: THREE.SkinnedMesh;
  private readonly beltOutline: THREE.SkinnedMesh;
  private readonly leftShoeGroup: THREE.Group;
  private readonly rightShoeGroup: THREE.Group;
  private readonly hoodCollarGroup: THREE.Group;
  private readonly gamchaGroup: THREE.Group;
  private readonly lungiKnotGroup: THREE.Group;

  private readonly outlineObjects: THREE.Object3D[] = [];
  private readonly geometriesToDispose: THREE.BufferGeometry[] = [];
  private readonly eyewearGroups: Record<Exclude<EyewearId, 'none'>, THREE.Group> = {} as Record<
    Exclude<EyewearId, 'none'>,
    THREE.Group
  >;
  private readonly headwearGroups: Record<Exclude<HeadwearId, 'none'>, THREE.Group> = {} as Record<
    Exclude<HeadwearId, 'none'>,
    THREE.Group
  >;
  private readonly hairGroups: Record<HairStyleId, THREE.Group> = {} as Record<
    HairStyleId,
    THREE.Group
  >;
  private readonly hairTopTuckGroups: THREE.Group[] = [];
  private readonly facialHairGroups: Record<Exclude<FacialHairId, 'none'>, THREE.Group> =
    {} as Record<Exclude<FacialHairId, 'none'>, THREE.Group>;
  private readonly eyelashGroup: THREE.Group;
  private readonly watchGroup: THREE.Group;

  // Facial parts
  private readonly leftEyeLid: THREE.Mesh;
  private readonly rightEyeLid: THREE.Mesh;
  private readonly leftBrow: THREE.Mesh;
  private readonly rightBrow: THREE.Mesh;
  private readonly mouthSmile: THREE.Group;
  private readonly mouthGrin: THREE.Group;
  private readonly mouthSurprised: THREE.Mesh;
  private readonly mouthSad: THREE.Mesh;
  private readonly mouthWhistle: THREE.Mesh;
  private readonly maskGroup: THREE.Group;
  private readonly mouthAnchor: THREE.Group;

  private readonly leftHandRig: HandBoneRig;
  private readonly rightHandRig: HandBoneRig;

  private currentExpression: ExpressionId = 'smile';
  private blinkAmount = 0;

  // Bone index lookup for skinning
  private readonly boneList: THREE.Bone[] = [];
  private readonly boneIndexMap: Map<string, number> = new Map();

  constructor(mats: CharacterMaterialLibrary) {
    this.mats = mats;
    this.root = new THREE.Group();
    this.root.name = 'root';

    // 1. Build Full Standard Human Skeleton (59 Bones: Core + Limbs + 28 Fingers + 12 Toes)
    this.pelvis = this.createBone('Hips', this.root, [0, 0.86, 0]);
    this.spine = this.createBone('Spine', this.pelvis, [0, 0.06, 0]);
    this.chest = this.createBone('Chest', this.spine, [0, 0.16, 0]);
    this.neck = this.createBone('Neck', this.chest, [0, 0.27, 0]);
    this.head = this.createBone('Head', this.neck, [0, 0.09, 0]);

    // Left Arm + 14 Finger Bones
    this.leftShoulder = this.createBone('LeftShoulder', this.chest, [0.11, 0.21, 0]);
    this.leftUpperArm = this.createBone('LeftUpperArm', this.leftShoulder, [0.095, 0, 0]);
    this.leftForearm = this.createBone('LeftLowerArm', this.leftUpperArm, [0, -0.245, 0]);
    this.leftHand = this.createBone('LeftHand', this.leftForearm, [0, -0.23, 0]);
    this.leftHandRig = this.createHandBones(this.leftHand, 'Left', 1);

    // Right Arm + 14 Finger Bones
    this.rightShoulder = this.createBone('RightShoulder', this.chest, [-0.11, 0.21, 0]);
    this.rightUpperArm = this.createBone('RightUpperArm', this.rightShoulder, [-0.095, 0, 0]);
    this.rightForearm = this.createBone('RightLowerArm', this.rightUpperArm, [0, -0.245, 0]);
    this.rightHand = this.createBone('RightHand', this.rightForearm, [0, -0.23, 0]);
    this.rightHandRig = this.createHandBones(this.rightHand, 'Right', -1);

    // Left Leg + Foot + Toes (6 toe bones)
    this.leftHip = this.createBone('LeftUpperLeg', this.pelvis, [0.095, -0.04, 0]);
    this.leftShin = this.createBone('LeftLowerLeg', this.leftHip, [0, -0.37, 0]);
    this.leftFoot = this.createBone('LeftFoot', this.leftShin, [0, -0.36, 0]);
    this.leftToes = this.createBone('LeftToes', this.leftFoot, [0, -0.068, 0.092]);
    this.createToeBones(this.leftToes, 'Left', 1);

    // Right Leg + Foot + Toes (6 toe bones)
    this.rightHip = this.createBone('RightUpperLeg', this.pelvis, [-0.095, -0.04, 0]);
    this.rightShin = this.createBone('RightLowerLeg', this.rightHip, [0, -0.37, 0]);
    this.rightFoot = this.createBone('RightFoot', this.rightShin, [0, -0.36, 0]);
    this.rightToes = this.createBone('RightToes', this.rightFoot, [0, -0.068, 0.092]);
    this.createToeBones(this.rightToes, 'Right', -1);

    this.root.updateMatrixWorld(true);
    this.skeleton = new THREE.Skeleton(this.boneList);

    // 2. Build Complete Watertight Base Body SkinnedMesh (with modesty swim shorts & bare feet + toes)
    const baseBodyGeo = this.trackGeo(this.buildBaseBodyGeometry());
    this.baseBodyMesh = new THREE.SkinnedMesh(baseBodyGeo, [
      this.mats.skin.toon,
      this.mats.swimShorts.toon,
    ]);
    this.baseBodyMesh.name = 'BaseBody';
    this.baseBodyMesh.castShadow = true;
    this.baseBodyMesh.receiveShadow = true;
    this.baseBodyMesh.frustumCulled = false;
    this.baseBodyMesh.bind(this.skeleton);
    this.root.add(this.baseBodyMesh);

    this.baseBodyOutline = new THREE.SkinnedMesh(baseBodyGeo, this.mats.skinnedOutlineMaterial);
    this.baseBodyOutline.name = 'BaseBody_Outline';
    this.baseBodyOutline.frustumCulled = false;
    this.baseBodyOutline.bind(this.skeleton);
    this.root.add(this.baseBodyOutline);
    this.outlineObjects.push(this.baseBodyOutline);

    // 3. Build Removable Pants SkinnedMesh (exact shared weights + radial clearance +0.010)
    const pantsGeo = this.trackGeo(this.buildPantsGeometry());
    this.pantsMesh = new THREE.SkinnedMesh(pantsGeo, this.mats.pants.toon);
    this.pantsMesh.name = 'Layer_Pants';
    this.mats.bind(this.pantsMesh, this.mats.pants);
    this.pantsMesh.castShadow = true;
    this.pantsMesh.receiveShadow = true;
    this.pantsMesh.frustumCulled = false;
    this.pantsMesh.bind(this.skeleton);
    this.root.add(this.pantsMesh);

    this.pantsOutline = new THREE.SkinnedMesh(pantsGeo, this.mats.skinnedOutlineMaterial);
    this.pantsOutline.name = 'Layer_Pants_Outline';
    this.pantsOutline.frustumCulled = false;
    this.pantsOutline.bind(this.skeleton);
    this.root.add(this.pantsOutline);
    this.outlineObjects.push(this.pantsOutline);

    // 3b. Build Removable Single-Tube Wrapped Bangladeshi Lungi SkinnedMesh
    const lungiGeo = this.trackGeo(this.buildLungiGeometry());
    this.lungiMesh = new THREE.SkinnedMesh(lungiGeo, this.mats.pants.toon);
    this.lungiMesh.name = 'Layer_Lungi';
    this.mats.bind(this.lungiMesh, this.mats.pants);
    this.lungiMesh.castShadow = true;
    this.lungiMesh.receiveShadow = true;
    this.lungiMesh.frustumCulled = false;
    this.lungiMesh.bind(this.skeleton);
    this.lungiMesh.visible = false;
    this.root.add(this.lungiMesh);

    this.lungiOutline = new THREE.SkinnedMesh(lungiGeo, this.mats.skinnedOutlineMaterial);
    this.lungiOutline.name = 'Layer_Lungi_Outline';
    this.lungiOutline.frustumCulled = false;
    this.lungiOutline.bind(this.skeleton);
    this.lungiOutline.visible = false;
    this.root.add(this.lungiOutline);
    this.outlineObjects.push(this.lungiOutline);

    // 4. Build Removable Belt SkinnedMesh (contoured waist band + buckle at +0.014 clearance)
    const beltGeo = this.trackGeo(this.buildBeltGeometry());
    this.beltMesh = new THREE.SkinnedMesh(beltGeo, [
      this.mats.belt.toon,
      this.mats.metalTrim,
    ]);
    this.beltMesh.name = 'Layer_Belt';
    this.beltMesh.castShadow = true;
    this.beltMesh.receiveShadow = true;
    this.beltMesh.frustumCulled = false;
    this.beltMesh.bind(this.skeleton);
    this.root.add(this.beltMesh);

    this.beltOutline = new THREE.SkinnedMesh(beltGeo, this.mats.skinnedOutlineMaterial);
    this.beltOutline.name = 'Layer_Belt_Outline';
    this.beltOutline.frustumCulled = false;
    this.beltOutline.bind(this.skeleton);
    this.root.add(this.beltOutline);
    this.outlineObjects.push(this.beltOutline);

    // 5. Build Removable Shirt SkinnedMesh (tucked waist + chest + long sleeves at +0.015/+0.009 clearance)
    const shirtGeo = this.trackGeo(this.buildShirtGeometry());
    this.shirtMesh = new THREE.SkinnedMesh(shirtGeo, this.mats.shirt.toon);
    this.shirtMesh.name = 'Layer_Shirt';
    this.mats.bind(this.shirtMesh, this.mats.shirt);
    this.shirtMesh.castShadow = true;
    this.shirtMesh.receiveShadow = true;
    this.shirtMesh.frustumCulled = false;
    this.shirtMesh.bind(this.skeleton);
    this.root.add(this.shirtMesh);

    this.shirtOutline = new THREE.SkinnedMesh(shirtGeo, this.mats.skinnedOutlineMaterial);
    this.shirtOutline.name = 'Layer_Shirt_Outline';
    this.shirtOutline.frustumCulled = false;
    this.shirtOutline.bind(this.skeleton);
    this.root.add(this.shirtOutline);
    this.outlineObjects.push(this.shirtOutline);

    // Optional Hood Collar around neck top (attached cleanly to Chest above shirt neckline)
    this.hoodCollarGroup = new THREE.Group();
    const hoodGeo = this.trackGeo(new THREE.TorusGeometry(0.088, 0.03, 12, 22, Math.PI * 1.35));
    const hood = this.addPart(this.hoodCollarGroup, hoodGeo, this.mats.topPrimary, true, 1.045);
    hood.position.set(0, 0.268, -0.022);
    hood.rotation.set(Math.PI * 0.45, 0, Math.PI * 0.82);
    this.chest.add(this.hoodCollarGroup);

    // Optional Bangladeshi checkered Gamcha shoulder scarf (attached to Chest for natural motion)
    this.gamchaGroup = this.buildGamchaScarf();
    this.chest.add(this.gamchaGroup);

    // Optional folded Lungi waist knot (attached to Hips when wearing village-panjabi)
    this.lungiKnotGroup = this.buildLungiWaistKnot();
    this.pelvis.add(this.lungiKnotGroup);

    // 6. Build Head, Face, Hairstyles, Eyewear, Headwear & Facial Hair on Head bone
    const facial = this.buildHeadAndFace();
    this.leftEyeLid = facial.leftEyeLid;
    this.rightEyeLid = facial.rightEyeLid;
    this.leftBrow = facial.leftBrow;
    this.rightBrow = facial.rightBrow;
    this.mouthSmile = facial.mouthSmile;
    this.mouthGrin = facial.mouthGrin;
    this.mouthSurprised = facial.mouthSurprised;
    this.mouthSad = facial.mouthSad;
    this.mouthWhistle = facial.mouthWhistle;
    this.maskGroup = facial.maskGroup;
    this.mouthAnchor = facial.mouthAnchor;
    this.eyelashGroup = facial.eyelashGroup;

    // 7. Removable Wristwatch on LeftLowerArm
    this.watchGroup = this.buildWristWatch();
    this.leftForearm.add(this.watchGroup);

    // 8. Removable Sneakers on LeftFoot & RightFoot
    this.leftShoeGroup = this.buildShoeGroup();
    this.leftFoot.add(this.leftShoeGroup);
    this.rightShoeGroup = this.buildShoeGroup();
    this.rightFoot.add(this.rightShoeGroup);

    // 9. Studio Stool for Sit Pose
    this.studioStool = this.buildStudioStool();
    this.studioStool.visible = false;
    this.root.add(this.studioStool);

    this.setExpression('smile');
  }

  private createBone(name: string, parent: THREE.Object3D, pos: [number, number, number]): THREE.Bone {
    const bone = new THREE.Bone();
    bone.name = name;
    bone.position.set(pos[0], pos[1], pos[2]);
    parent.add(bone);
    const idx = this.boneList.length;
    this.boneList.push(bone);
    this.boneIndexMap.set(name, idx);
    this.bones[name] = bone;
    return bone;
  }

  private bIdx(name: string): number {
    return this.boneIndexMap.get(name) ?? 0;
  }

  private createHandBones(handBone: THREE.Bone, prefix: 'Left' | 'Right', side: 1 | -1): HandBoneRig {
    const make3 = (finger: string, zOff: number, len: number): FingerChain => {
      const proximal = this.createBone(`${prefix}${finger}Proximal`, handBone, [0, -0.052, zOff]);
      const intermediate = this.createBone(`${prefix}${finger}Intermediate`, proximal, [
        0,
        -len * 0.45,
        0,
      ]);
      const distal = this.createBone(`${prefix}${finger}Distal`, intermediate, [0, -len * 0.35, 0]);
      return { proximal, intermediate, distal };
    };

    const thumbProx = this.createBone(`${prefix}ThumbProximal`, handBone, [
      side * -0.006,
      -0.022,
      0.026,
    ]);
    thumbProx.rotation.x = -0.52;
    thumbProx.rotation.z = side * -0.22;
    const thumbDist = this.createBone(`${prefix}ThumbDistal`, thumbProx, [0, -0.018, 0]);

    return {
      side,
      thumb: { proximal: thumbProx, intermediate: null, distal: thumbDist },
      index: make3('Index', 0.018, 0.042),
      middle: make3('Middle', 0.006, 0.046),
      ring: make3('Ring', -0.006, 0.042),
      pinky: make3('Little', -0.018, 0.034),
      currentCurl: [...HAND_POSE_TARGETS.relaxed],
      targetCurl: [...HAND_POSE_TARGETS.relaxed],
    };
  }

  private createToeBones(toesBone: THREE.Bone, prefix: 'Left' | 'Right', side: 1 | -1): void {
    // Inner big toe -> outer pinky toe
    const offsets: Array<[string, number]> = [
      ['BigToe', -side * 0.023],
      ['IndexToe', -side * 0.009],
      ['MiddleToe', side * 0.004],
      ['RingToe', side * 0.016],
      ['LittleToe', side * 0.026],
    ];
    for (const [toeName, xOff] of offsets) {
      this.createBone(`${prefix}${toeName}`, toesBone, [xOff, 0, 0.002]);
    }
  }

  private trackGeo<T extends THREE.BufferGeometry>(g: T): T {
    this.geometriesToDispose.push(g);
    return g;
  }

  private addPart(
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    slot: MaterialSlot,
    withOutline = true,
    outlineScale = 1.04
  ): THREE.Mesh {
    this.trackGeo(geo);
    const mesh = new THREE.Mesh(geo);
    this.mats.bind(mesh, slot);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);

    if (withOutline) {
      const outline = new THREE.Mesh(geo, this.mats.outlineMaterial);
      outline.scale.setScalar(outlineScale);
      outline.castShadow = false;
      outline.receiveShadow = false;
      mesh.add(outline);
      this.outlineObjects.push(outline);
    }
    return mesh;
  }

  // Shared torso weighting helper so BaseBody, Pants, Belt, and Shirt deform 100% identically!
  private torsoWeights(y: number): {
    bones: [number, number, number, number];
    weights: [number, number, number, number];
  } {
    const bHips = this.bIdx('Hips');
    const bSpine = this.bIdx('Spine');
    const bChest = this.bIdx('Chest');
    const bNeck = this.bIdx('Neck');

    if (y <= 0.87) {
      return { bones: [bHips, bSpine, bChest, bNeck], weights: [1, 0, 0, 0] };
    } else if (y < 0.98) {
      const t = smoothstep(0.87, 0.98, y);
      return { bones: [bHips, bSpine, bChest, bNeck], weights: [1 - t, t, 0, 0] };
    } else if (y < 1.12) {
      const t = smoothstep(0.98, 1.12, y);
      return { bones: [bHips, bSpine, bChest, bNeck], weights: [0, 1 - t, t, 0] };
    } else if (y < 1.335) {
      return { bones: [bHips, bSpine, bChest, bNeck], weights: [0, 0, 1, 0] };
    } else {
      const t = smoothstep(1.335, 1.375, y);
      return { bones: [bHips, bSpine, bChest, bNeck], weights: [0, 0, 1 - t, t] };
    }
  }

  private legWeights(
    y: number,
    hipBone: number,
    kneeBone: number,
    ankleBone: number
  ): {
    bones: [number, number, number, number];
    weights: [number, number, number, number];
  } {
    const bHips = this.bIdx('Hips');
    if (y >= 0.78) {
      const t = smoothstep(0.78, 0.84, y);
      return { bones: [hipBone, bHips, kneeBone, ankleBone], weights: [1 - t * 0.45, t * 0.45, 0, 0] };
    } else if (y > 0.50) {
      return { bones: [hipBone, kneeBone, ankleBone, bHips], weights: [1, 0, 0, 0] };
    } else if (y > 0.40) {
      const t = smoothstep(0.50, 0.40, y);
      return { bones: [hipBone, kneeBone, ankleBone, bHips], weights: [1 - t, t, 0, 0] };
    } else if (y > 0.13) {
      return { bones: [hipBone, kneeBone, ankleBone, bHips], weights: [0, 1, 0, 0] };
    } else {
      const t = smoothstep(0.13, 0.08, y);
      return { bones: [hipBone, kneeBone, ankleBone, bHips], weights: [0, 1 - t, t, 0] };
    }
  }

  private armWeights(
    y: number,
    chestBone: number,
    shoulderBone: number,
    upperBone: number,
    foreBone: number,
    handBone: number
  ): {
    bones: [number, number, number, number];
    weights: [number, number, number, number];
  } {
    if (y >= 1.295) {
      const t = smoothstep(1.295, 1.335, y);
      return { bones: [upperBone, shoulderBone, chestBone, foreBone], weights: [1 - t * 0.5, t * 0.3, t * 0.2, 0] };
    } else if (y >= 1.255) {
      const t = smoothstep(1.255, 1.295, y);
      return { bones: [upperBone, shoulderBone, chestBone, foreBone], weights: [1 - t * 0.15, t * 0.15, 0, 0] };
    } else if (y > 1.095) {
      return { bones: [upperBone, foreBone, handBone, chestBone], weights: [1, 0, 0, 0] };
    } else if (y > 0.995) {
      const t = smoothstep(1.095, 0.995, y);
      return { bones: [upperBone, foreBone, handBone, chestBone], weights: [1 - t, t, 0, 0] };
    } else if (y > 0.85) {
      return { bones: [upperBone, foreBone, handBone, chestBone], weights: [0, 1, 0, 0] };
    } else {
      const t = smoothstep(0.85, 0.815, y);
      return { bones: [upperBone, foreBone, handBone, chestBone], weights: [0, 1 - t, t, 0] };
    }
  }

  private readonly torsoProfile: Array<[number, number]> = [
    [0.001, 0.78],
    [0.095, 0.788],
    [0.142, 0.818],
    [0.154, 0.86],
    [0.155, 0.905],
    [0.152, 0.942], // waist line
    [0.154, 0.99],
    [0.162, 1.05],
    [0.170, 1.11],
    [0.179, 1.18],
    [0.184, 1.25],
    [0.166, 1.305],
    [0.084, 1.34],
    [0.056, 1.355],
  ];

  private buildBaseBodyGeometry(): THREE.BufferGeometry {
    const builder = new SkinnedGeometryBuilder();
    const MAT_SKIN = 0;
    const MAT_SHORTS = 1;

    // 1. Torso + Neck (seamless up into Head)
    const torsoRings = [
      ...this.torsoProfile.map(([r, y]) => ({
        y,
        rx: r * 1.10,
        rz: r * 0.70,
        v: (y - 0.78) / 0.67,
        ...this.torsoWeights(y),
      })),
      {
        y: 1.44,
        rx: 0.051,
        rz: 0.048,
        v: 0.98,
        bones: [this.bIdx('Neck'), this.bIdx('Head'), 0, 0] as [number, number, number, number],
        weights: [0.4, 0.6, 0, 0] as [number, number, number, number],
      },
      {
        y: 1.46,
        rx: 0.001,
        rz: 0.001,
        v: 1.0,
        bones: [this.bIdx('Head'), 0, 0, 0] as [number, number, number, number],
        weights: [1, 0, 0, 0] as [number, number, number, number],
      },
    ];
    builder.addLatheStrip({
      rings: torsoRings,
      radialSegments: 32,
      // y <= 0.905 (rings 0..4) are modesty swim shorts; above that is skin!
      matIdxPerSegment: (seg) => (seg < 4 ? MAT_SHORTS : MAT_SKIN),
    });

    // 2. Left & Right Seamless Legs + Bare Feet + 5 Articulated Toes
    const legSpecs: Array<{ side: 1 | -1; prefix: 'Left' | 'Right' }> = [
      { side: 1, prefix: 'Left' },
      { side: -1, prefix: 'Right' },
    ];

    for (const { side, prefix } of legSpecs) {
      const cx = side * 0.095;
      const hipB = this.bIdx(`${prefix}UpperLeg`);
      const kneeB = this.bIdx(`${prefix}LowerLeg`);
      const footB = this.bIdx(`${prefix}Foot`);
      const toesB = this.bIdx(`${prefix}Toes`);

      // Leg rings from ankle (y=0.075) up to hip ball inside pelvis (y=0.845)
      const legHeights: Array<[number, number]> = [
        [0.036, 0.075],
        [0.038, 0.11],
        [0.041, 0.16],
        [0.045, 0.24],
        [0.049, 0.34],
        [0.050, 0.41],
        [0.051, 0.45], // knee
        [0.052, 0.49],
        [0.056, 0.58],
        [0.061, 0.68],
        [0.063, 0.72], // swim shorts hem
        [0.064, 0.78],
        [0.062, 0.825],
        [0.001, 0.845],
      ];

      const legRings = legHeights.map(([r, y]) => ({
        y,
        rx: r,
        rz: r,
        cx,
        v: (y - 0.075) / 0.77,
        ...this.legWeights(y, hipB, kneeB, footB),
      }));

      builder.addLatheStrip({
        rings: legRings,
        radialSegments: 20,
        // Top segments (y >= 0.72, indices >= 10) are modesty swim shorts matching pelvis!
        matIdxPerSegment: (seg) => (seg >= 10 ? MAT_SHORTS : MAT_SKIN),
      });

      // Bare Foot Arch (y = 0.0..0.078, z = -0.046..+0.095)
      const footGeo = createExtrudedRoundedBox(0.074, 0.042, 0.138, 0.022, 0.008);
      builder.addStaticGeometryWeighted(footGeo, footB, MAT_SKIN, [cx, 0.021, 0.024]);
      footGeo.dispose();

      // Heel dome bridging ankle to sole
      const ankleCapGeo = new THREE.SphereGeometry(0.037, 14, 10);
      builder.addStaticGeometryWeighted(ankleCapGeo, footB, MAT_SKIN, [cx, 0.055, 0.002]);
      ankleCapGeo.dispose();

      // Forefoot bridge to toe base
      const ballGeo = new THREE.SphereGeometry(0.036, 12, 10);
      builder.addStaticGeometryWeighted(ballGeo, toesB, MAT_SKIN, [cx, 0.02, 0.088], [1.02, 0.56, 0.8]);
      ballGeo.dispose();

      // 5 Articulated Toes (Big Toe inner -> Little Toe outer)
      const toeDefs: Array<[string, number, number, number]> = [
        ['BigToe', -side * 0.023, 0.0095, 0.034],
        ['IndexToe', -side * 0.009, 0.0072, 0.032],
        ['MiddleToe', side * 0.004, 0.0068, 0.029],
        ['RingToe', side * 0.016, 0.0063, 0.025],
        ['LittleToe', side * 0.026, 0.0057, 0.020],
      ];

      for (const [toeName, xOff, rad, len] of toeDefs) {
        const toeBoneIdx = this.bIdx(`${prefix}${toeName}`);
        const toeGeo = new THREE.CapsuleGeometry(rad, len * 0.55, 4, 8);
        toeGeo.rotateX(Math.PI / 2);
        builder.addStaticGeometryWeighted(
          toeGeo,
          toeBoneIdx,
          MAT_SKIN,
          [cx + xOff, rad + 0.001, 0.095 + len * 0.45]
        );
        toeGeo.dispose();
      }
    }

    // 3. Left & Right Seamless Arms + Hands + 5 Articulated Fingers
    const armSpecs: Array<{ side: 1 | -1; prefix: 'Left' | 'Right'; handRig: HandBoneRig }> = [
      { side: 1, prefix: 'Left', handRig: this.leftHandRig },
      { side: -1, prefix: 'Right', handRig: this.rightHandRig },
    ];

    for (const { side, prefix, handRig } of armSpecs) {
      const cx = side * 0.205;
      const chestB = this.bIdx('Chest');
      const shB = this.bIdx(`${prefix}Shoulder`);
      const upB = this.bIdx(`${prefix}UpperArm`);
      const foB = this.bIdx(`${prefix}LowerArm`);
      const haB = this.bIdx(`${prefix}Hand`);

      const armHeights: Array<[number, number]> = [
        [0.022, 0.815], // wrist
        [0.027, 0.86],
        [0.032, 0.94],
        [0.035, 1.01],
        [0.036, 1.045], // elbow
        [0.037, 1.08],
        [0.041, 1.18],
        [0.043, 1.26],
        [0.042, 1.29], // shoulder pivot
        [0.034, 1.32],
        [0.001, 1.335],
      ];

      const armRings = armHeights.map(([r, y]) => ({
        y,
        rx: r,
        rz: r,
        cx,
        v: (y - 0.815) / 0.52,
        ...this.armWeights(y, chestB, shB, upB, foB, haB),
      }));

      builder.addLatheStrip({
        rings: armRings,
        radialSegments: 16,
        defaultMatIdx: MAT_SKIN,
      });

      // Palm weighted to Hand bone
      const palmGeo = createExtrudedRoundedBox(0.03, 0.056, 0.05, 0.01, 0.004);
      builder.addStaticGeometryWeighted(palmGeo, haB, MAT_SKIN, [cx, 0.815 - 0.028, 0.003]);
      palmGeo.dispose();

      // Fingers weighted to real finger bones
      const fingerSpecs: Array<{
        chain: FingerChain;
        zOff: number;
        len: number;
        rad: number;
        isThumb?: boolean;
      }> = [
        { chain: handRig.index, zOff: 0.018, len: 0.042, rad: 0.0074 },
        { chain: handRig.middle, zOff: 0.006, len: 0.046, rad: 0.0074 },
        { chain: handRig.ring, zOff: -0.006, len: 0.042, rad: 0.0071 },
        { chain: handRig.pinky, zOff: -0.018, len: 0.034, rad: 0.0065 },
        { chain: handRig.thumb, zOff: 0.026, len: 0.034, rad: 0.008, isThumb: true },
      ];

      for (const f of fingerSpecs) {
        if (f.isThumb) {
          const pIdx = this.bIdx(f.chain.proximal.name);
          const dIdx = this.bIdx(f.chain.distal.name);
          const g1 = new THREE.CapsuleGeometry(f.rad, f.len * 0.45, 4, 8);
          g1.rotateX(-0.52);
          g1.rotateZ(side * -0.22);
          builder.addStaticGeometryWeighted(g1, pIdx, MAT_SKIN, [
            cx + side * -0.006,
            0.815 - 0.032,
            0.032,
          ]);
          g1.dispose();

          const g2 = new THREE.CapsuleGeometry(f.rad * 0.86, f.len * 0.35, 4, 8);
          g2.rotateX(-0.52);
          g2.rotateZ(side * -0.22);
          builder.addStaticGeometryWeighted(g2, dIdx, MAT_SKIN, [
            cx + side * -0.01,
            0.815 - 0.046,
            0.041,
          ]);
          g2.dispose();
        } else {
          const pIdx = this.bIdx(f.chain.proximal.name);
          const mIdx = this.bIdx(f.chain.intermediate!.name);
          const dIdx = this.bIdx(f.chain.distal.name);

          const y0 = 0.815 - 0.052;
          const s1 = f.len * 0.45;
          const s2 = f.len * 0.35;
          const s3 = f.len * 0.28;

          const g1 = new THREE.CapsuleGeometry(f.rad, s1 * 0.7, 4, 8);
          builder.addStaticGeometryWeighted(g1, pIdx, MAT_SKIN, [cx, y0 - s1 * 0.5, f.zOff]);
          g1.dispose();

          const g2 = new THREE.CapsuleGeometry(f.rad * 0.92, s2 * 0.7, 4, 8);
          builder.addStaticGeometryWeighted(g2, mIdx, MAT_SKIN, [cx, y0 - s1 - s2 * 0.5, f.zOff]);
          g2.dispose();

          const g3 = new THREE.CapsuleGeometry(f.rad * 0.84, s3 * 0.7, 4, 8);
          builder.addStaticGeometryWeighted(g3, dIdx, MAT_SKIN, [
            cx,
            y0 - s1 - s2 - s3 * 0.5,
            f.zOff,
          ]);
          g3.dispose();
        }
      }
    }

    return builder.build();
  }

  private buildPantsGeometry(): THREE.BufferGeometry {
    const builder = new SkinnedGeometryBuilder();
    const PAD = 0.010; // Radial clearance outside BaseBody (+0.000) and outside tucked shirt (+0.005)

    // 1. Pants pelvis / waistband (y = 0.78..0.942), mapped to upper half of pantsTexture (v = 0.5..1.0)
    const pelvisProfile = this.torsoProfile.filter(([, y]) => y <= 0.945);
    const pelvisRings = [
      ...pelvisProfile.map(([r, y]) => ({
        y,
        rx: (r + PAD) * 1.10,
        rz: (r + PAD) * 0.70,
        v: 0.5 + ((y - 0.78) / 0.162) * 0.5,
        ...this.torsoWeights(y),
      })),
      // Clean inward waistband top lip (so if shirt is removed, pants top rim looks finished!)
      {
        y: 0.942,
        rx: (0.152 + 0.002) * 1.10,
        rz: (0.152 + 0.002) * 0.70,
        v: 1.0,
        ...this.torsoWeights(0.942),
      },
    ];
    builder.addLatheStrip({ rings: pelvisRings, radialSegments: 32, defaultMatIdx: 0 });

    // 2. Pants Left & Right trouser legs (y = 0.155 rolled cuff up to hip y = 0.845), mapped to lower half (v = 0.0..0.5)
    for (const [side, prefix] of [
      [1, 'Left'] as const,
      [-1, 'Right'] as const,
    ]) {
      const cx = side * 0.095;
      const hipB = this.bIdx(`${prefix}UpperLeg`);
      const kneeB = this.bIdx(`${prefix}LowerLeg`);
      const footB = this.bIdx(`${prefix}Foot`);

      const legHeights: Array<[number, number]> = [
        [0.041 + 0.002, 0.155], // rolled cuff inner bottom lip
        [0.041 + PAD + 0.005, 0.155], // outer rolled cuff edge
        [0.041 + PAD + 0.005, 0.178], // cuff top
        [0.042 + PAD, 0.182],
        [0.045 + PAD, 0.24],
        [0.049 + PAD, 0.34],
        [0.050 + PAD, 0.41],
        [0.051 + PAD, 0.45], // knee
        [0.052 + PAD, 0.49],
        [0.056 + PAD, 0.58],
        [0.061 + PAD, 0.68],
        [0.064 + PAD, 0.78],
        [0.062 + PAD, 0.825],
        [0.001, 0.845],
      ];

      const legRings = legHeights.map(([r, y]) => ({
        y,
        rx: r,
        rz: r,
        cx,
        v: ((y - 0.155) / 0.69) * 0.5,
        ...this.legWeights(y, hipB, kneeB, footB),
      }));

      builder.addLatheStrip({ rings: legRings, radialSegments: 20, defaultMatIdx: 0 });
    }

    return builder.build();
  }

  private buildLungiGeometry(): THREE.BufferGeometry {
    // Authentic single-tube wrapped Bangladeshi lungi: wraps BOTH legs as one smooth flared skirt
    const positions: number[] = [];
    const uvs: number[] = [];
    const skinIndices: number[] = [];
    const skinWeights: number[] = [];
    const indices: number[] = [];

    const hipsB = this.bIdx('Hips');
    const spineB = this.bIdx('Spine');
    const lHipB = this.bIdx('LeftUpperLeg');
    const lKneeB = this.bIdx('LeftLowerLeg');
    const rHipB = this.bIdx('RightUpperLeg');
    const rKneeB = this.bIdx('RightLowerLeg');

    // Rings from ankle hem inner lip (y = 0.168) up to folded waist rim (y = 0.946)
    const levels: Array<{ y: number; rx: number; rz: number; v: number; pleat: number }> = [
      { y: 0.168, rx: 0.162, rz: 0.106, v: 0.0, pleat: 0.015 }, // tucked inner hem lip
      { y: 0.168, rx: 0.184, rz: 0.126, v: 0.02, pleat: 0.032 }, // outer bottom hem
      { y: 0.24, rx: 0.186, rz: 0.128, v: 0.12, pleat: 0.034 },
      { y: 0.36, rx: 0.188, rz: 0.130, v: 0.27, pleat: 0.032 },
      { y: 0.48, rx: 0.190, rz: 0.132, v: 0.43, pleat: 0.028 }, // knee region
      { y: 0.62, rx: 0.192, rz: 0.132, v: 0.61, pleat: 0.022 },
      { y: 0.76, rx: 0.192, rz: 0.130, v: 0.78, pleat: 0.014 }, // hips
      { y: 0.86, rx: 0.186, rz: 0.122, v: 0.90, pleat: 0.008 },
      { y: 0.935, rx: 0.179, rz: 0.116, v: 0.98, pleat: 0.003 }, // folded waist edge
      { y: 0.946, rx: 0.168, rz: 0.108, v: 1.0, pleat: 0.0 }, // inward waist top rim
    ];

    const radialSegments = 40;
    const stride = radialSegments + 1;

    for (let j = 0; j < levels.length; j++) {
      const lv = levels[j];
      for (let i = 0; i <= radialSegments; i++) {
        const u = i / radialSegments;
        const theta = (u - 0.5) * Math.PI * 2;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);

        // Soft organic vertical drape pleats + subtle front-center overlap fold
        const drapeWave = 1.0 + Math.cos(theta * 5.0) * lv.pleat * 0.65;
        const frontOverlap =
          cosT > 0.45 && sinT > -0.15 && sinT < 0.35
            ? Math.sin(((sinT + 0.15) / 0.5) * Math.PI) * 0.014 * (1 - lv.v * 0.4)
            : 0;

        const x = sinT * lv.rx * drapeWave;
        const z = cosT * (lv.rz * drapeWave + frontOverlap);

        positions.push(x, lv.y, z);
        uvs.push(u, lv.v);

        // Blend weights cleanly so waist hugs hips/spine and skirt moves smoothly with both legs
        const lowerBlend = 1.0 - smoothstep(0.68, 0.88, lv.y); // 0 at waist, 1 below hips
        const kneeBlend = 1.0 - smoothstep(0.32, 0.58, lv.y); // 0 at thighs, 1 at shins/ankles

        if (lowerBlend <= 0.001) {
          const spW = smoothstep(0.84, 0.94, lv.y);
          skinIndices.push(hipsB, spineB, 0, 0);
          skinWeights.push(1 - spW, spW, 0, 0);
        } else {
          // Left side (x > 0) tracks left leg, right side (x < 0) tracks right leg, center shares 50/50
          const sideT = smoothstep(-0.08, 0.08, x); // 0 = right, 0.5 = center, 1 = left
          const wLeft = lowerBlend * sideT;
          const wRight = lowerBlend * (1 - sideT);
          const wHips = Math.max(0, 1 - lowerBlend);

          const bL = kneeBlend > 0.5 ? lKneeB : lHipB;
          const bR = kneeBlend > 0.5 ? rKneeB : rHipB;

          const sum = wHips + wLeft + wRight;
          skinIndices.push(hipsB, bL, bR, 0);
          skinWeights.push(wHips / sum, wLeft / sum, wRight / sum, 0);
        }
      }
    }

    for (let j = 0; j < levels.length - 1; j++) {
      for (let i = 0; i < radialSegments; i++) {
        const v00 = j * stride + i;
        const v01 = j * stride + (i + 1);
        const v10 = (j + 1) * stride + i;
        const v11 = (j + 1) * stride + (i + 1);
        indices.push(v00, v01, v11);
        indices.push(v00, v11, v10);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    return geo;
  }

  private buildBeltGeometry(): THREE.BufferGeometry {
    const builder = new SkinnedGeometryBuilder();
    const PAD = 0.014; // Sits cleanly outside pants (+0.010) and tucked shirt (+0.005)
    const r = 0.153;

    const beltRings = [
      { y: 0.906, rx: (r + 0.006) * 1.10, rz: (r + 0.006) * 0.70, v: 0, ...this.torsoWeights(0.906) },
      { y: 0.908, rx: (r + PAD) * 1.10, rz: (r + PAD) * 0.70, v: 0.1, ...this.torsoWeights(0.908) },
      { y: 0.940, rx: (r + PAD) * 1.10, rz: (r + PAD) * 0.70, v: 0.9, ...this.torsoWeights(0.94) },
      { y: 0.942, rx: (r + 0.006) * 1.10, rz: (r + 0.006) * 0.70, v: 1.0, ...this.torsoWeights(0.942) },
    ];
    builder.addLatheStrip({ rings: beltRings, radialSegments: 32, defaultMatIdx: 0 });

    // Metallic buckle centered at front waist (+Z)
    const buckleGeo = createExtrudedRoundedBox(0.05, 0.036, 0.014, 0.006, 0.003);
    builder.addStaticGeometryWeighted(buckleGeo, this.bIdx('Spine'), 1, [
      0,
      0.924,
      (r + PAD + 0.003) * 0.70,
    ]);
    buckleGeo.dispose();

    return builder.build();
  }

  private buildShirtGeometry(): THREE.BufferGeometry {
    const builder = new SkinnedGeometryBuilder();

    // 1. Shirt Torso (y = 0.915..1.348): tucked lower hem (+0.005) inside belt/pants, flaring smoothly (+0.015) above belt!
    const shirtTorsoHeights: Array<[number, number, number]> = [
      // [baseR, y, pad]
      [0.153, 0.918, 0.004], // tucked bottom edge inside pants (+0.010) & belt (+0.014)
      [0.152, 0.942, 0.005],
      [0.153, 0.955, 0.014], // smooth flare just above waistband/belt
      [0.154, 0.99, 0.015],
      [0.162, 1.05, 0.015],
      [0.170, 1.11, 0.015],
      [0.179, 1.18, 0.015],
      [0.184, 1.25, 0.015],
      [0.166, 1.305, 0.014],
      [0.084, 1.34, 0.011],
      [0.058, 1.346, 0.004], // collar lip returning cleanly to neck
    ];

    const torsoRings = shirtTorsoHeights.map(([r, y, pad]) => ({
      y,
      rx: (r + pad) * 1.10,
      rz: (r + pad) * 0.70,
      v: (y - 0.918) / (1.346 - 0.918),
      ...this.torsoWeights(y),
    }));
    builder.addLatheStrip({ rings: torsoRings, radialSegments: 32, defaultMatIdx: 0 });

    // 2. Shirt Sleeves (y = 0.845 cuff up to shoulder cap y = 1.335) at +0.009 clearance over base arms
    const SLEEVE_PAD = 0.009;
    for (const [side, prefix] of [
      [1, 'Left'] as const,
      [-1, 'Right'] as const,
    ]) {
      const cx = side * 0.205;
      const chestB = this.bIdx('Chest');
      const shB = this.bIdx(`${prefix}Shoulder`);
      const upB = this.bIdx(`${prefix}UpperArm`);
      const foB = this.bIdx(`${prefix}LowerArm`);
      const haB = this.bIdx(`${prefix}Hand`);

      const sleeveHeights: Array<[number, number]> = [
        [0.026 + 0.002, 0.845], // sleeve cuff inner lip
        [0.027 + SLEEVE_PAD, 0.845],
        [0.027 + SLEEVE_PAD, 0.865],
        [0.032 + SLEEVE_PAD, 0.94],
        [0.035 + SLEEVE_PAD, 1.01],
        [0.036 + SLEEVE_PAD, 1.045],
        [0.037 + SLEEVE_PAD, 1.08],
        [0.041 + SLEEVE_PAD, 1.18],
        [0.043 + SLEEVE_PAD, 1.26],
        [0.042 + SLEEVE_PAD, 1.29],
        [0.034 + SLEEVE_PAD, 1.32],
        [0.001, 1.34],
      ];

      const sleeveRings = sleeveHeights.map(([r, y]) => ({
        y,
        rx: r,
        rz: r,
        cx,
        // Map bottom of sleeve to lower hem accent band of shirtTexture for crisp ribbed cuffs!
        v: y <= 0.87 ? 0.03 : 0.45,
        ...this.armWeights(y, chestB, shB, upB, foB, haB),
      }));
      builder.addLatheStrip({ rings: sleeveRings, radialSegments: 16, defaultMatIdx: 0 });
    }

    return builder.build();
  }

  private buildHeadAndFace() {
    const headGeo = this.trackGeo(new THREE.SphereGeometry(0.145, 28, 24));
    headGeo.scale(0.96, 1.08, 0.94);
    const headMesh = this.addPart(this.head, headGeo, this.mats.skin, true, 1.032);
    headMesh.position.set(0, 0.145, 0);

    for (const side of [-1, 1]) {
      const earGeo = this.trackGeo(new THREE.SphereGeometry(0.032, 14, 12));
      earGeo.scale(0.55, 1.15, 0.72);
      const ear = this.addPart(this.head, earGeo, this.mats.skinShadow, true, 1.05);
      ear.position.set(side * 0.142, 0.135, -0.005);
    }

    const noseGeo = this.trackGeo(new THREE.CapsuleGeometry(0.014, 0.016, 6, 10));
    const nose = this.addPart(this.head, noseGeo, this.mats.skinShadow, false);
    nose.position.set(0, 0.135, 0.142);
    nose.rotation.x = -0.18;

    for (const side of [-1, 1]) {
      const cheekGeo = this.trackGeo(new THREE.PlaneGeometry(0.055, 0.042));
      const cheek = new THREE.Mesh(cheekGeo, this.mats.cheekMaterial);
      cheek.position.set(side * 0.078, 0.11, 0.12);
      cheek.rotation.y = side * 0.42;
      this.head.add(cheek);
    }

    const eyeGeo = this.trackGeo(new THREE.SphereGeometry(0.016, 14, 12));
    eyeGeo.scale(0.95, 1.25, 0.65);

    const catchlightGeo = this.trackGeo(new THREE.SphereGeometry(0.005, 8, 8));
    const lidGeo = this.trackGeo(
      new THREE.SphereGeometry(0.0185, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55)
    );
    lidGeo.scale(1.0, 1.15, 0.72);

    const leftEye = this.addPart(this.head, eyeGeo, this.mats.darkFeature, false);
    leftEye.position.set(0.048, 0.155, 0.126);
    const leftHighlight = this.addPart(leftEye, catchlightGeo, this.mats.whiteFeature, false);
    leftHighlight.position.set(0.005, 0.006, 0.012);

    const rightEye = this.addPart(this.head, eyeGeo, this.mats.darkFeature, false);
    rightEye.position.set(-0.048, 0.155, 0.126);
    const rightHighlight = this.addPart(rightEye, catchlightGeo, this.mats.whiteFeature, false);
    rightHighlight.position.set(0.005, 0.006, 0.012);

    const leftEyeLid = this.addPart(this.head, lidGeo, this.mats.skin, false);
    leftEyeLid.position.set(0.048, 0.157, 0.126);
    leftEyeLid.rotation.x = -Math.PI * 0.45;

    const rightEyeLid = this.addPart(this.head, lidGeo, this.mats.skin, false);
    rightEyeLid.position.set(-0.048, 0.157, 0.126);
    rightEyeLid.rotation.x = -Math.PI * 0.45;

    const browGeo = this.trackGeo(createExtrudedRoundedBox(0.036, 0.01, 0.012, 0.004, 0.002));
    const leftBrow = this.addPart(this.head, browGeo, this.mats.hair, false);
    leftBrow.position.set(0.049, 0.188, 0.125);
    leftBrow.rotation.y = 0.2;

    const rightBrow = this.addPart(this.head, browGeo, this.mats.hair, false);
    rightBrow.position.set(-0.049, 0.188, 0.125);
    rightBrow.rotation.y = -0.2;

    const mouthAnchor = new THREE.Group();
    mouthAnchor.position.set(0, 0.092, 0.132);
    this.head.add(mouthAnchor);

    const mouthSmile = new THREE.Group();
    const smileShape = new THREE.Shape();
    smileShape.moveTo(-0.036, 0.004);
    smileShape.quadraticCurveTo(0, -0.004, 0.036, 0.004);
    smileShape.quadraticCurveTo(0.028, -0.026, 0, -0.028);
    smileShape.quadraticCurveTo(-0.028, -0.026, -0.036, 0.004);
    const smileGeo = this.trackGeo(
      new THREE.ExtrudeGeometry(smileShape, { depth: 0.01, bevelEnabled: false, curveSegments: 12 })
    );
    const smileMesh = this.addPart(mouthSmile, smileGeo, this.mats.whiteFeature, false);
    smileMesh.position.set(0, 0.006, 0);
    mouthAnchor.add(mouthSmile);

    const mouthGrin = new THREE.Group();
    const grinCavityGeo = this.trackGeo(
      new THREE.ExtrudeGeometry(smileShape, { depth: 0.01, bevelEnabled: false, curveSegments: 12 })
    );
    grinCavityGeo.scale(1.12, 1.35, 1);
    const grinCavity = this.addPart(mouthGrin, grinCavityGeo, this.mats.darkFeature, false);
    grinCavity.position.set(0, 0.008, 0);

    const teethGeo = this.trackGeo(createExtrudedRoundedBox(0.056, 0.011, 0.012, 0.003, 0.001));
    const teeth = this.addPart(mouthGrin, teethGeo, this.mats.whiteFeature, false);
    teeth.position.set(0, 0.008, 0.006);

    const tongueGeo = this.trackGeo(new THREE.SphereGeometry(0.014, 10, 8));
    tongueGeo.scale(1.2, 0.7, 0.6);
    const tongue = this.addPart(mouthGrin, tongueGeo, this.mats.tongue, false);
    tongue.position.set(0, -0.016, 0.007);
    mouthAnchor.add(mouthGrin);

    const surpGeo = this.trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.014, 16));
    surpGeo.rotateX(Math.PI / 2);
    surpGeo.scale(0.95, 1.25, 1);
    const mouthSurprised = this.addPart(mouthAnchor, surpGeo, this.mats.darkFeature, false);
    mouthSurprised.position.set(0, -0.002, 0.002);

    const sadShape = new THREE.Shape();
    sadShape.moveTo(-0.028, -0.014);
    sadShape.quadraticCurveTo(0, 0.012, 0.028, -0.014);
    sadShape.quadraticCurveTo(0, 0.002, -0.028, -0.014);
    const sadGeo = this.trackGeo(
      new THREE.ExtrudeGeometry(sadShape, { depth: 0.01, bevelEnabled: false, curveSegments: 12 })
    );
    const mouthSad = this.addPart(mouthAnchor, sadGeo, this.mats.darkFeature, false);
    mouthSad.position.set(0, 0.0, 0.002);

    const whistleGeo = this.trackGeo(new THREE.TorusGeometry(0.009, 0.004, 8, 16));
    const mouthWhistle = this.addPart(mouthAnchor, whistleGeo, this.mats.darkFeature, false);
    mouthWhistle.position.set(0, -0.002, 0.006);

    const maskGroup = new THREE.Group();
    const maskGeo = this.trackGeo(createExtrudedRoundedBox(0.148, 0.095, 0.042, 0.024, 0.008));
    const maskMain = this.addPart(maskGroup, maskGeo, this.mats.whiteFeature, true, 1.035);
    maskMain.position.set(0, 0.095, 0.125);
    for (const side of [-1, 1]) {
      const loopGeo = this.trackGeo(new THREE.BoxGeometry(0.095, 0.007, 0.007));
      const loop = this.addPart(maskGroup, loopGeo, this.mats.whiteFeature, false);
      loop.position.set(side * 0.105, 0.11, 0.07);
      loop.rotation.y = side * 1.1;
      loop.rotation.z = side * 0.2;
    }
    this.head.add(maskGroup);

    // Delicate curved eyelashes (for Woman & Girl archetypes)
    const eyelashGroup = new THREE.Group();
    const lashGeo = this.trackGeo(new THREE.TorusGeometry(0.018, 0.0026, 6, 12, Math.PI * 0.72));
    for (const side of [-1, 1]) {
      const lash = this.addPart(eyelashGroup, lashGeo, this.mats.darkFeature, false);
      lash.position.set(side * 0.049, 0.163, 0.129);
      lash.rotation.set(0.18, side * 0.16, Math.PI * 0.14);
      const wingGeo = this.trackGeo(new THREE.BoxGeometry(0.011, 0.003, 0.004));
      const wing = this.addPart(eyelashGroup, wingGeo, this.mats.darkFeature, false);
      wing.position.set(side * 0.066, 0.167, 0.126);
      wing.rotation.z = side * 0.38;
    }
    this.head.add(eyelashGroup);

    // 8 Character Hairstyles
    this.hairGroups['curly-crop'] = this.buildHairCurlyCrop();
    this.hairGroups['neat-part'] = this.buildHairNeatPart();
    this.hairGroups['short-buzz'] = this.buildHairShortBuzz();
    this.hairGroups['long-wavy'] = this.buildHairLongWavy();
    this.hairGroups['boy-fringe'] = this.buildHairBoyFringe();
    this.hairGroups['girl-pigtails'] = this.buildHairGirlPigtails();
    this.hairGroups['elder-balding'] = this.buildHairElderBalding();
    this.hairGroups['npc-swept'] = this.buildHairNpcSwept();
    (Object.values(this.hairGroups) as THREE.Group[]).forEach((hg) => this.head.add(hg));

    // Facial Hair options
    this.facialHairGroups.goatee = this.buildFacialGoatee();
    this.facialHairGroups['elder-beard'] = this.buildFacialElderBeard();
    this.facialHairGroups.mustache = this.buildFacialMustache();
    this.head.add(this.facialHairGroups.goatee);
    this.head.add(this.facialHairGroups['elder-beard']);
    this.head.add(this.facialHairGroups.mustache);

    // Eyewear
    this.eyewearGroups.round = this.buildGlasses('round');
    this.eyewearGroups.square = this.buildGlasses('square');
    this.head.add(this.eyewearGroups.round);
    this.head.add(this.eyewearGroups.square);

    // Headwear options
    this.headwearGroups.beanie = this.buildBeanie();
    this.headwearGroups['hardhat-yellow'] = this.buildHardHat(this.mats.hardHatYellow, false);
    this.headwearGroups['hardhat-white'] = this.buildHardHat(this.mats.hardHatWhite, true);
    this.headwearGroups.cap = this.buildCommuterCap();
    (Object.values(this.headwearGroups) as THREE.Group[]).forEach((hw) => this.head.add(hw));

    return {
      leftEyeLid,
      rightEyeLid,
      leftBrow,
      rightBrow,
      mouthSmile,
      mouthGrin,
      mouthSurprised,
      mouthSad,
      mouthWhistle,
      maskGroup,
      mouthAnchor,
      eyelashGroup,
    };
  }

  private buildHairCurlyCrop(): THREE.Group {
    const group = new THREE.Group();
    const hairCapGeo = this.trackGeo(
      new THREE.SphereGeometry(0.148, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62)
    );
    hairCapGeo.scale(0.98, 1.06, 0.98);
    const hairCap = this.addPart(group, hairCapGeo, this.mats.hair, true, 1.03);
    hairCap.position.set(0, 0.16, -0.014);
    hairCap.rotation.x = -0.26;

    const topPuffs = new THREE.Group();
    group.add(topPuffs);
    this.hairTopTuckGroups.push(topPuffs);

    const topCoords: Array<[number, number, number, number]> = [
      [0, 0.285, 0.045, 0.056],
      [-0.058, 0.278, 0.052, 0.05],
      [0.058, 0.278, 0.052, 0.05],
      [-0.105, 0.252, 0.032, 0.046],
      [0.105, 0.252, 0.032, 0.046],
      [0, 0.255, 0.095, 0.048],
      [-0.052, 0.245, 0.092, 0.044],
      [0.052, 0.245, 0.092, 0.044],
      [0, 0.305, -0.015, 0.06],
      [-0.065, 0.295, -0.018, 0.052],
      [0.065, 0.295, -0.018, 0.052],
      [-0.118, 0.235, -0.02, 0.046],
      [0.118, 0.235, -0.02, 0.046],
      [0, 0.28, -0.08, 0.058],
      [-0.062, 0.268, -0.078, 0.052],
      [0.062, 0.268, -0.078, 0.052],
    ];
    for (const [cx, cy, cz, cr] of topCoords) {
      const puffGeo = this.trackGeo(new THREE.IcosahedronGeometry(cr, 1));
      const puff = this.addPart(topPuffs, puffGeo, this.mats.hair, false);
      puff.position.set(cx, cy, cz);
    }

    const backCoords: Array<[number, number, number, number]> = [
      [0, 0.215, -0.115, 0.055],
      [-0.065, 0.205, -0.105, 0.048],
      [0.065, 0.205, -0.105, 0.048],
      [-0.115, 0.19, -0.065, 0.042],
      [0.115, 0.19, -0.065, 0.042],
      [0, 0.155, -0.122, 0.048],
      [-0.058, 0.152, -0.112, 0.042],
      [0.058, 0.152, -0.112, 0.042],
    ];
    for (const [cx, cy, cz, cr] of backCoords) {
      const puffGeo = this.trackGeo(new THREE.IcosahedronGeometry(cr, 1));
      const puff = this.addPart(group, puffGeo, this.mats.hair, false);
      puff.position.set(cx, cy, cz);
    }
    return group;
  }

  private buildHairNeatPart(): THREE.Group {
    const group = new THREE.Group();
    const capGeo = this.trackGeo(
      new THREE.SphereGeometry(0.146, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.62)
    );
    capGeo.scale(0.98, 1.07, 0.97);
    const cap = this.addPart(group, capGeo, this.mats.hair, true, 1.03);
    cap.position.set(0, 0.158, -0.014);
    cap.rotation.x = -0.25;

    const topWave = new THREE.Group();
    group.add(topWave);
    this.hairTopTuckGroups.push(topWave);
    const quiffGeo = this.trackGeo(new THREE.SphereGeometry(0.088, 16, 12));
    quiffGeo.scale(1.25, 0.58, 1.05);
    const quiff = this.addPart(topWave, quiffGeo, this.mats.hair, true, 1.035);
    quiff.position.set(-0.022, 0.252, 0.055);
    quiff.rotation.set(0.22, 0.18, 0.14);

    for (const side of [-1, 1]) {
      const sbGeo = this.trackGeo(createExtrudedRoundedBox(0.016, 0.065, 0.026, 0.006, 0.002));
      const sb = this.addPart(group, sbGeo, this.mats.hair, false);
      sb.position.set(side * 0.132, 0.16, 0.032);
    }
    return group;
  }

  private buildHairShortBuzz(): THREE.Group {
    const group = new THREE.Group();
    const capGeo = this.trackGeo(
      new THREE.SphereGeometry(0.144, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.62)
    );
    capGeo.scale(0.97, 1.05, 0.96);
    const cap = this.addPart(group, capGeo, this.mats.hair, true, 1.028);
    cap.position.set(0, 0.155, -0.012);
    cap.rotation.x = -0.24;

    const backGeo = this.trackGeo(new THREE.CylinderGeometry(0.125, 0.112, 0.09, 18, 1, false, Math.PI * 0.65, Math.PI * 0.7));
    const back = this.addPart(group, backGeo, this.mats.hair, false);
    back.position.set(0, 0.125, -0.022);
    return group;
  }

  private buildHairLongWavy(): THREE.Group {
    const group = new THREE.Group();
    const crownGeo = this.trackGeo(
      new THREE.SphereGeometry(0.151, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.64)
    );
    crownGeo.scale(0.99, 1.08, 0.99);
    const crown = this.addPart(group, crownGeo, this.mats.hair, true, 1.03);
    crown.position.set(0, 0.162, -0.012);
    crown.rotation.x = -0.22;

    // Side-swept bangs framing forehead
    for (const [side, rx, ry] of [
      [-1, 0.25, -0.22],
      [1, 0.28, 0.3],
    ] as const) {
      const bangGeo = this.trackGeo(new THREE.SphereGeometry(0.068, 14, 12));
      bangGeo.scale(1.18, 0.62, 0.85);
      const bang = this.addPart(group, bangGeo, this.mats.hair, false);
      bang.position.set(side * 0.062, 0.238, 0.088);
      bang.rotation.set(rx, ry, -side * 0.36);
    }

    // Flowing back hair sheet neatly clearing neck & upper back
    const backSheetGeo = this.trackGeo(
      new THREE.CylinderGeometry(0.145, 0.162, 0.265, 20, 4, false, Math.PI * 0.56, Math.PI * 0.88)
    );
    const backSheet = this.addPart(group, backSheetGeo, this.mats.hair, true, 1.03);
    backSheet.position.set(0, 0.055, -0.032);
    backSheet.rotation.x = 0.09;

    // Soft shoulder curls framing sides of face
    for (const side of [-1, 1]) {
      const lockGeo = this.trackGeo(new THREE.CapsuleGeometry(0.036, 0.17, 6, 12));
      const lock = this.addPart(group, lockGeo, this.mats.hair, true, 1.04);
      lock.position.set(side * 0.132, 0.075, -0.035);
      lock.rotation.set(0.08, 0, side * -0.14);
    }
    return group;
  }

  private buildHairBoyFringe(): THREE.Group {
    const group = new THREE.Group();
    const capGeo = this.trackGeo(
      new THREE.SphereGeometry(0.147, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.64)
    );
    capGeo.scale(0.98, 1.07, 0.98);
    const cap = this.addPart(group, capGeo, this.mats.hair, true, 1.03);
    cap.position.set(0, 0.16, -0.012);
    cap.rotation.x = -0.25;

    const fringeGroup = new THREE.Group();
    group.add(fringeGroup);
    this.hairTopTuckGroups.push(fringeGroup);

    const spikes: Array<[number, number, number, number, number, number]> = [
      [0, 0.255, 0.105, 0.048, 0.35, 0.1],
      [-0.055, 0.242, 0.098, 0.042, 0.3, -0.3],
      [0.055, 0.244, 0.096, 0.044, 0.32, 0.25],
      [0.015, 0.305, 0.02, 0.052, -0.15, -0.2],
      [-0.045, 0.295, -0.02, 0.048, -0.2, 0.2],
    ];
    for (const [x, y, z, r, rx, rz] of spikes) {
      const tuftGeo = this.trackGeo(new THREE.ConeGeometry(r, r * 2.1, 10));
      const tuft = this.addPart(fringeGroup, tuftGeo, this.mats.hair, false);
      tuft.position.set(x, y, z);
      tuft.rotation.set(rx + 0.65, 0, rz);
    }
    return group;
  }

  private buildHairGirlPigtails(): THREE.Group {
    const group = new THREE.Group();
    const capGeo = this.trackGeo(
      new THREE.SphereGeometry(0.148, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.64)
    );
    capGeo.scale(0.99, 1.07, 0.99);
    const cap = this.addPart(group, capGeo, this.mats.hair, true, 1.03);
    cap.position.set(0, 0.16, -0.01);
    cap.rotation.x = -0.22;

    // Front rounded bangs
    for (const sx of [-0.048, 0, 0.048]) {
      const bangGeo = this.trackGeo(new THREE.SphereGeometry(0.05, 12, 10));
      bangGeo.scale(1.05, 0.68, 0.85);
      const bang = this.addPart(group, bangGeo, this.mats.hair, false);
      bang.position.set(sx, 0.238, 0.095);
    }

    // Twin cheerful side pigtails + colorful hair ties
    for (const side of [-1, 1]) {
      const tieGeo = this.trackGeo(new THREE.TorusGeometry(0.028, 0.009, 8, 16));
      const tie = this.addPart(group, tieGeo, this.mats.hairTie, false);
      tie.position.set(side * 0.148, 0.205, -0.022);
      tie.rotation.y = Math.PI / 2;

      const tailGeo = this.trackGeo(new THREE.CapsuleGeometry(0.042, 0.115, 6, 12));
      tailGeo.scale(0.95, 1.0, 0.95);
      const tail = this.addPart(group, tailGeo, this.mats.hair, true, 1.04);
      tail.position.set(side * 0.188, 0.145, -0.028);
      tail.rotation.z = side * 0.42;

      const tipGeo = this.trackGeo(new THREE.SphereGeometry(0.046, 12, 10));
      const tip = this.addPart(group, tipGeo, this.mats.hair, false);
      tip.position.set(side * 0.215, 0.075, -0.03);
    }
    return group;
  }

  private buildHairElderBalding(): THREE.Group {
    const group = new THREE.Group();
    // Classic horseshoe fringe around temples & back, keeping smooth bald crown!
    const ringCoords: Array<[number, number, number, number]> = [
      [-0.132, 0.175, 0.01, 0.034],
      [0.132, 0.175, 0.01, 0.034],
      [-0.135, 0.165, -0.04, 0.038],
      [0.135, 0.165, -0.04, 0.038],
      [-0.105, 0.16, -0.09, 0.042],
      [0.105, 0.16, -0.09, 0.042],
      [-0.055, 0.162, -0.118, 0.044],
      [0.055, 0.162, -0.118, 0.044],
      [0, 0.164, -0.125, 0.046],
      [0, 0.12, -0.122, 0.04],
      [-0.055, 0.118, -0.11, 0.036],
      [0.055, 0.118, -0.11, 0.036],
    ];
    for (const [x, y, z, r] of ringCoords) {
      const puffGeo = this.trackGeo(new THREE.SphereGeometry(r, 12, 10));
      const puff = this.addPart(group, puffGeo, this.mats.hair, true, 1.04);
      puff.position.set(x, y, z);
    }
    return group;
  }

  private buildHairNpcSwept(): THREE.Group {
    const group = new THREE.Group();
    const capGeo = this.trackGeo(
      new THREE.SphereGeometry(0.146, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.62)
    );
    capGeo.scale(0.98, 1.06, 0.98);
    const cap = this.addPart(group, capGeo, this.mats.hair, true, 1.03);
    cap.position.set(0, 0.158, -0.012);
    cap.rotation.x = -0.25;

    const waveGroup = new THREE.Group();
    group.add(waveGroup);
    this.hairTopTuckGroups.push(waveGroup);
    const sweepGeo = this.trackGeo(new THREE.SphereGeometry(0.082, 14, 12));
    sweepGeo.scale(1.32, 0.56, 1.02);
    const sweep = this.addPart(waveGroup, sweepGeo, this.mats.hair, true, 1.035);
    sweep.position.set(0.015, 0.25, 0.06);
    sweep.rotation.set(0.24, -0.16, -0.12);
    return group;
  }

  private buildFacialGoatee(): THREE.Group {
    const group = new THREE.Group();
    const chinGeo = this.trackGeo(createExtrudedRoundedBox(0.056, 0.044, 0.034, 0.016, 0.005));
    const chin = this.addPart(group, chinGeo, this.mats.hair, false);
    chin.position.set(0, 0.048, 0.122);
    chin.rotation.x = 0.28;

    for (const side of [-1, 1]) {
      const stacheGeo = this.trackGeo(new THREE.CapsuleGeometry(0.009, 0.022, 4, 8));
      const stache = this.addPart(group, stacheGeo, this.mats.hair, false);
      stache.position.set(side * 0.02, 0.104, 0.138);
      stache.rotation.z = side * 1.15;
    }
    return group;
  }

  private buildFacialElderBeard(): THREE.Group {
    const group = new THREE.Group();
    // Expressive walrus mustache below nose, cleanly above mouth!
    for (const side of [-1, 1]) {
      const stacheGeo = this.trackGeo(new THREE.CapsuleGeometry(0.015, 0.034, 6, 10));
      const stache = this.addPart(group, stacheGeo, this.mats.hair, true, 1.04);
      stache.position.set(side * 0.026, 0.108, 0.14);
      stache.rotation.set(0.15, side * -0.12, side * 1.24);
    }
    // Rounded warm beard hugging chin
    const beardGeo = this.trackGeo(new THREE.SphereGeometry(0.072, 16, 14));
    beardGeo.scale(1.02, 0.92, 0.78);
    const beard = this.addPart(group, beardGeo, this.mats.hair, true, 1.035);
    beard.position.set(0, 0.048, 0.105);
    return group;
  }

  private buildFacialMustache(): THREE.Group {
    const group = new THREE.Group();
    for (const side of [-1, 1]) {
      const stacheGeo = this.trackGeo(new THREE.CapsuleGeometry(0.012, 0.032, 6, 10));
      const stache = this.addPart(group, stacheGeo, this.mats.hair, true, 1.04);
      stache.position.set(side * 0.023, 0.108, 0.141);
      stache.rotation.set(0.14, side * -0.1, side * 1.3);
    }
    return group;
  }

  private buildGamchaScarf(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'Accessory_Gamcha';

    // Draped over left shoulder (+X), curving gently down front chest & upper back
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.088, 0.06, 0.128),
      new THREE.Vector3(0.095, 0.215, 0.108),
      new THREE.Vector3(0.096, 0.268, 0.005),
      new THREE.Vector3(0.092, 0.21, -0.098),
      new THREE.Vector3(0.084, 0.04, -0.118),
    ]);
    const tubeGeo = this.trackGeo(new THREE.TubeGeometry(curve, 18, 0.036, 8, false));
    tubeGeo.scale(1.12, 1.0, 0.56);
    this.addPart(group, tubeGeo, this.mats.gamcha, true, 1.04);

    // Subtle fringed ends resting cleanly over chest & back
    for (const [fz, fx] of [
      [0.072, 0.098],
      [-0.068, 0.094],
    ]) {
      const endGeo = this.trackGeo(new THREE.BoxGeometry(0.078, 0.026, 0.014));
      const endTrim = this.addPart(group, endGeo, this.mats.whiteFeature, false);
      endTrim.position.set(fx, 0.035, fz);
    }

    group.visible = false;
    return group;
  }

  private buildLungiWaistKnot(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'Accessory_Lungi_Fold';
    // Subtle flat-vector folded front wrap tuck (like real knotted cloth, not a belt!)
    const foldGeo = this.trackGeo(createExtrudedRoundedBox(0.088, 0.042, 0.026, 0.014, 0.004));
    const fold = this.addPart(group, foldGeo, this.mats.pants, true, 1.03);
    fold.position.set(0.022, 0.068, 0.118);
    fold.rotation.set(0.12, 0.1, -0.18);

    const flapGeo = this.trackGeo(createExtrudedRoundedBox(0.052, 0.095, 0.018, 0.012, 0.003));
    const flap = this.addPart(group, flapGeo, this.mats.pants, true, 1.035);
    flap.position.set(0.032, 0.024, 0.122);
    flap.rotation.set(0.08, 0.08, -0.1);

    group.visible = false;
    return group;
  }

  private buildBeanie(): THREE.Group {
    const beanieGroup = new THREE.Group();
    const beanieDomeGeo = this.trackGeo(
      new THREE.SphereGeometry(0.158, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56)
    );
    beanieDomeGeo.scale(0.98, 1.12, 0.98);
    const beanieDome = this.addPart(beanieGroup, beanieDomeGeo, this.mats.topAccent, true, 1.03);
    beanieDome.position.set(0, 0.195, -0.01);
    beanieDome.rotation.x = -0.2;

    const beanieCuffGeo = this.trackGeo(new THREE.TorusGeometry(0.152, 0.024, 10, 26));
    beanieCuffGeo.scale(0.98, 0.98, 1.15);
    const beanieCuff = this.addPart(beanieGroup, beanieCuffGeo, this.mats.topPrimary, false);
    beanieCuff.position.set(0, 0.215, -0.008);
    beanieCuff.rotation.x = Math.PI / 2 - 0.2;
    return beanieGroup;
  }

  private buildHardHat(slot: MaterialSlot, withGoggles: boolean): THREE.Group {
    const group = new THREE.Group();
    group.position.set(0, 0.205, -0.006);
    group.rotation.x = -0.14;

    // Protective shell dome
    const domeGeo = this.trackGeo(
      new THREE.SphereGeometry(0.164, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.54)
    );
    domeGeo.scale(0.98, 0.96, 1.06);
    this.addPart(group, domeGeo, slot, true, 1.032);

    // Center structural crown ridge
    const ridgeGeo = this.trackGeo(createExtrudedRoundedBox(0.036, 0.055, 0.24, 0.012, 0.004));
    const ridge = this.addPart(group, ridgeGeo, slot, true, 1.04);
    ridge.position.set(0, 0.132, 0.004);

    // Lower rim band + front safety visor brim
    const rimGeo = this.trackGeo(new THREE.TorusGeometry(0.162, 0.014, 10, 28));
    rimGeo.scale(0.98, 1.06, 1.0);
    const rim = this.addPart(group, rimGeo, slot, false);
    rim.rotation.x = Math.PI / 2;

    const brimGeo = this.trackGeo(
      new THREE.CylinderGeometry(0.162, 0.185, 0.012, 20, 1, false, -Math.PI * 0.36, Math.PI * 0.72)
    );
    const brim = this.addPart(group, brimGeo, slot, true, 1.035);
    brim.position.set(0, 0.004, 0.052);
    brim.rotation.x = 0.08;

    if (withGoggles) {
      // Clipped engineer safety goggles resting neatly above visor
      const strapGeo = this.trackGeo(new THREE.TorusGeometry(0.165, 0.008, 8, 28));
      const strap = this.addPart(group, strapGeo, this.mats.darkFeature, false);
      strap.position.set(0, 0.038, 0);
      strap.rotation.x = Math.PI / 2;

      const goggleFrameGeo = this.trackGeo(createExtrudedRoundedBox(0.138, 0.044, 0.026, 0.014, 0.004));
      const goggleFrame = this.addPart(group, goggleFrameGeo, this.mats.darkFeature, false);
      goggleFrame.position.set(0, 0.042, 0.168);

      const goggleLensGeo = this.trackGeo(createExtrudedRoundedBox(0.118, 0.03, 0.012, 0.01, 0.002));
      const goggleLens = new THREE.Mesh(goggleLensGeo, this.mats.lensMaterial);
      goggleLens.position.set(0, 0.042, 0.178);
      group.add(goggleLens);
    }
    return group;
  }

  private buildCommuterCap(): THREE.Group {
    const group = new THREE.Group();
    group.position.set(0, 0.208, -0.008);
    group.rotation.x = -0.15;

    const domeGeo = this.trackGeo(
      new THREE.SphereGeometry(0.154, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.54)
    );
    domeGeo.scale(0.98, 0.94, 1.02);
    this.addPart(group, domeGeo, this.mats.capAccent, true, 1.032);

    const btnGeo = this.trackGeo(new THREE.SphereGeometry(0.014, 10, 8));
    const btn = this.addPart(group, btnGeo, this.mats.topPrimary, false);
    btn.position.set(0, 0.146, 0);

    const billGeo = this.trackGeo(
      new THREE.CylinderGeometry(0.152, 0.176, 0.01, 20, 1, false, -Math.PI * 0.34, Math.PI * 0.68)
    );
    const bill = this.addPart(group, billGeo, this.mats.topPrimary, true, 1.035);
    bill.position.set(0, 0.002, 0.068);
    bill.rotation.x = 0.06;
    return group;
  }

  private buildGlasses(style: 'round' | 'square'): THREE.Group {
    const group = new THREE.Group();
    group.position.set(0, 0.154, 0.145);

    const rimGeo =
      style === 'round'
        ? this.trackGeo(new THREE.TorusGeometry(0.029, 0.0042, 8, 24))
        : this.trackGeo(new THREE.TorusGeometry(0.028, 0.0042, 6, 4));

    const lensGeo =
      style === 'round'
        ? this.trackGeo(new THREE.CircleGeometry(0.027, 20))
        : this.trackGeo(new THREE.PlaneGeometry(0.038, 0.034));

    for (const side of [-1, 1]) {
      const rim = new THREE.Mesh(rimGeo, this.mats.frameMaterial);
      rim.position.set(side * 0.048, 0, 0);
      if (style === 'square') rim.rotation.z = Math.PI / 4;
      group.add(rim);

      const lens = new THREE.Mesh(lensGeo, this.mats.lensMaterial);
      lens.position.set(side * 0.048, 0, -0.001);
      group.add(lens);

      const armGeo = this.trackGeo(new THREE.BoxGeometry(0.005, 0.005, 0.125));
      const arm = new THREE.Mesh(armGeo, this.mats.frameMaterial);
      arm.position.set(side * 0.08, 0.003, -0.064);
      group.add(arm);
    }

    const bridgeGeo = this.trackGeo(new THREE.CylinderGeometry(0.0035, 0.0035, 0.036, 8));
    bridgeGeo.rotateZ(Math.PI / 2);
    const bridge = new THREE.Mesh(bridgeGeo, this.mats.frameMaterial);
    bridge.position.set(0, 0.004, 0);
    group.add(bridge);

    return group;
  }

  private buildWristWatch(): THREE.Group {
    const group = new THREE.Group();
    group.position.set(0, -0.214, 0);

    const strapGeo = this.trackGeo(new THREE.CylinderGeometry(0.026, 0.026, 0.016, 14));
    this.addPart(group, strapGeo, this.mats.darkFeature, false);

    const faceGeo = this.trackGeo(new THREE.CylinderGeometry(0.013, 0.013, 0.008, 14));
    faceGeo.rotateZ(Math.PI / 2);
    const bezel = new THREE.Mesh(faceGeo, this.mats.metalTrim);
    bezel.position.set(0.025, 0, 0.004);
    group.add(bezel);

    return group;
  }

  private buildShoeGroup(): THREE.Group {
    const shoeGroup = new THREE.Group();

    const soleGeo = this.trackGeo(createSneakerFootGeometry());
    const sole = this.addPart(shoeGroup, soleGeo, this.mats.shoeSole, true, 1.045);
    sole.position.set(0, -0.054, 0.026);

    const upperGeo = this.trackGeo(createExtrudedRoundedBox(0.084, 0.054, 0.184, 0.028, 0.008));
    const upper = this.addPart(shoeGroup, upperGeo, this.mats.shoeAccent, true, 1.04);
    upper.position.set(0, -0.036, 0.038);

    const toeGeo = this.trackGeo(new THREE.SphereGeometry(0.043, 16, 12));
    toeGeo.scale(0.98, 0.72, 1.32);
    const toe = this.addPart(shoeGroup, toeGeo, this.mats.shoeSole, false);
    toe.position.set(0, -0.041, 0.11);

    const tongueGeo = this.trackGeo(createExtrudedRoundedBox(0.048, 0.038, 0.022, 0.008, 0.003));
    const tongue = this.addPart(shoeGroup, tongueGeo, this.mats.shoeSole, false);
    tongue.position.set(0, -0.005, 0.048);
    tongue.rotation.x = -0.45;

    for (let i = 0; i < 2; i++) {
      const laceGeo = this.trackGeo(new THREE.BoxGeometry(0.044, 0.006, 0.008));
      const lace = this.addPart(shoeGroup, laceGeo, this.mats.whiteFeature, false);
      lace.position.set(0, -0.012 - i * 0.007, 0.072 + i * 0.018);
    }

    const heelGeo = this.trackGeo(createExtrudedRoundedBox(0.06, 0.038, 0.02, 0.01, 0.003));
    const heel = this.addPart(shoeGroup, heelGeo, this.mats.shoeSole, false);
    heel.position.set(0, -0.025, -0.055);

    return shoeGroup;
  }

  private buildStudioStool(): THREE.Group {
    const stool = new THREE.Group();
    const seatGeo = this.trackGeo(new THREE.CylinderGeometry(0.22, 0.21, 0.045, 24));
    const seat = this.addPart(stool, seatGeo, this.mats.darkFeature, true, 1.03);
    seat.position.set(0, 0.45, -0.04);

    const stemGeo = this.trackGeo(new THREE.CylinderGeometry(0.024, 0.028, 0.42, 14));
    const stem = this.addPart(stool, stemGeo, this.mats.topAccent, false);
    stem.position.set(0, 0.225, -0.04);

    const baseGeo = this.trackGeo(new THREE.CylinderGeometry(0.18, 0.2, 0.024, 24));
    const base = this.addPart(stool, baseGeo, this.mats.darkFeature, true, 1.03);
    base.position.set(0, 0.012, -0.04);
    return stool;
  }

  public applyWardrobe(cfg: WardrobeConfig): void {
    this.mats.applyWardrobe(cfg);

    // Apply character archetype proportions (keeps feet grounded at y = 0)
    const preset = CHARACTER_PRESETS.find((p) => p.id === cfg.characterId) ?? CHARACTER_PRESETS[0];
    this.root.scale.set(...preset.rootScale);
    this.head.scale.setScalar(preset.headScale);

    // Sync multi-material slots on SkinnedMeshes
    const isClay = cfg.shadingMode === 'clay';
    this.baseBodyMesh.material = isClay
      ? [this.mats.skin.clay, this.mats.swimShorts.clay]
      : [this.mats.skin.toon, this.mats.swimShorts.toon];
    this.beltMesh.material = isClay
      ? [this.mats.belt.clay, this.mats.metalTrim]
      : [this.mats.belt.toon, this.mats.metalTrim];

    // Independent removable layers!
    const wearLungi = cfg.showPants && cfg.outfitStyle === 'village-panjabi';
    const wearTrousers = cfg.showPants && cfg.outfitStyle !== 'village-panjabi';

    this.shirtMesh.visible = cfg.showShirt;
    this.shirtOutline.visible = cfg.showShirt && cfg.showOutline;
    this.hoodCollarGroup.visible = cfg.showShirt && cfg.outfitStyle === 'colorblock-hoodie';
    this.gamchaGroup.visible = cfg.showShirt && cfg.outfitStyle === 'village-panjabi';

    this.pantsMesh.visible = wearTrousers;
    this.pantsOutline.visible = wearTrousers && cfg.showOutline;

    this.lungiMesh.visible = wearLungi;
    this.lungiOutline.visible = wearLungi && cfg.showOutline;
    this.lungiKnotGroup.visible = wearLungi;

    this.beltMesh.visible = cfg.showBelt;
    this.beltOutline.visible = cfg.showBelt && cfg.showOutline;

    this.leftShoeGroup.visible = cfg.showShoes;
    this.rightShoeGroup.visible = cfg.showShoes;

    // Hairstyles, facial hair, eyelashes, eyewear & headwear
    (Object.keys(this.hairGroups) as HairStyleId[]).forEach((style) => {
      this.hairGroups[style].visible = cfg.hairStyle === style;
    });
    const hasHat = cfg.headwear !== 'none';
    for (const topGroup of this.hairTopTuckGroups) {
      topGroup.visible = !hasHat;
    }

    this.facialHairGroups.goatee.visible = cfg.facialHair === 'goatee';
    this.facialHairGroups['elder-beard'].visible = cfg.facialHair === 'elder-beard';
    this.facialHairGroups.mustache.visible = cfg.facialHair === 'mustache';
    this.eyelashGroup.visible = cfg.hasEyelashes;

    this.eyewearGroups.round.visible = cfg.eyewear === 'round';
    this.eyewearGroups.square.visible = cfg.eyewear === 'square';
    this.headwearGroups.beanie.visible = cfg.headwear === 'beanie';
    this.headwearGroups['hardhat-yellow'].visible = cfg.headwear === 'hardhat-yellow';
    this.headwearGroups['hardhat-white'].visible = cfg.headwear === 'hardhat-white';
    this.headwearGroups.cap.visible = cfg.headwear === 'cap';
    this.watchGroup.visible = cfg.hasWatch;

    for (const obj of this.outlineObjects) {
      if (obj === this.shirtOutline) obj.visible = cfg.showShirt && cfg.showOutline;
      else if (obj === this.pantsOutline) obj.visible = wearTrousers && cfg.showOutline;
      else if (obj === this.lungiOutline) obj.visible = wearLungi && cfg.showOutline;
      else if (obj === this.beltOutline) obj.visible = cfg.showBelt && cfg.showOutline;
      else obj.visible = cfg.showOutline;
    }
  }

  public setExpression(expr: ExpressionId): void {
    this.currentExpression = expr;
    this.mouthSmile.visible = expr === 'smile';
    this.mouthGrin.visible = expr === 'grin';
    this.mouthSurprised.visible = expr === 'surprised';
    this.mouthSad.visible = expr === 'sad';
    this.mouthWhistle.visible = expr === 'whistle';
    this.maskGroup.visible = expr === 'masked';

    if (expr === 'sad') {
      this.leftBrow.position.y = 0.184;
      this.rightBrow.position.y = 0.184;
      this.leftBrow.rotation.z = -0.26;
      this.rightBrow.rotation.z = 0.26;
    } else if (expr === 'surprised') {
      this.leftBrow.position.y = 0.198;
      this.rightBrow.position.y = 0.198;
      this.leftBrow.rotation.z = 0.1;
      this.rightBrow.rotation.z = -0.1;
    } else if (expr === 'grin') {
      this.leftBrow.position.y = 0.194;
      this.rightBrow.position.y = 0.194;
      this.leftBrow.rotation.z = 0.08;
      this.rightBrow.rotation.z = -0.08;
    } else {
      this.leftBrow.position.y = 0.188;
      this.rightBrow.position.y = 0.188;
      this.leftBrow.rotation.z = 0.04;
      this.rightBrow.rotation.z = -0.04;
    }
  }

  public setHandGestures(left: HandGestureId, right: HandGestureId): void {
    this.leftHandRig.targetCurl = [...HAND_POSE_TARGETS[left]];
    this.rightHandRig.targetCurl = [...HAND_POSE_TARGETS[right]];
  }

  public setStoolVisible(visible: boolean): void {
    this.studioStool.visible = visible;
  }

  public updateProcedural(elapsedSec: number, dt: number, isTalking: boolean): void {
    const cycle = elapsedSec % 3.2;
    if (cycle > 3.04) {
      const p = (cycle - 3.04) / 0.16;
      this.blinkAmount = Math.sin(p * Math.PI);
    } else {
      this.blinkAmount = 0;
    }

    const lidRot = -Math.PI * 0.45 + this.blinkAmount * Math.PI * 0.46;
    this.leftEyeLid.rotation.x = lidRot;
    this.rightEyeLid.rotation.x = lidRot;

    if (isTalking && this.currentExpression !== 'masked') {
      const talkWave =
        Math.abs(Math.sin(elapsedSec * 11.5)) * 0.65 +
        Math.abs(Math.sin(elapsedSec * 18.2)) * 0.35;
      if (this.currentExpression === 'smile') {
        this.mouthSmile.visible = talkWave < 0.35;
        this.mouthGrin.visible = talkWave >= 0.35;
      }
      this.mouthAnchor.scale.set(1, 0.72 + talkWave * 0.55, 1);
    } else {
      this.setExpression(this.currentExpression);
      this.mouthAnchor.scale.set(1, 1, 1);
    }

    const dampFactor = 1 - Math.exp(-14 * Math.max(dt, 0.016));
    this.applyFingerBoneDamp(this.leftHandRig, dampFactor);
    this.applyFingerBoneDamp(this.rightHandRig, dampFactor);
  }

  public snapHandGestures(): void {
    this.applyFingerBoneDamp(this.leftHandRig, 1);
    this.applyFingerBoneDamp(this.rightHandRig, 1);
  }

  private applyFingerBoneDamp(hand: HandBoneRig, alpha: number): void {
    const chains = [hand.thumb, hand.index, hand.middle, hand.ring, hand.pinky];
    const side = hand.side;
    for (let i = 0; i < 5; i++) {
      hand.currentCurl[i] += (hand.targetCurl[i] - hand.currentCurl[i]) * alpha;
      const c = hand.currentCurl[i];
      const chain = chains[i];
      if (i === 0) {
        chain.proximal.rotation.z = -side * (0.2 + c * 0.78);
        chain.distal.rotation.z = -side * c * 0.72;
      } else {
        chain.proximal.rotation.z = -side * c;
        if (chain.intermediate) chain.intermediate.rotation.z = -side * c * 0.85;
        chain.distal.rotation.z = -side * c * 0.65;
      }
    }
  }

  public dispose(): void {
    this.skeleton.dispose();
    for (const g of this.geometriesToDispose) {
      g.dispose();
    }
  }
}

// --- Keyframe Animation Clips ---

const _euler = new THREE.Euler();
const _quat = new THREE.Quaternion();

function qTrack(
  nodeName: string,
  times: number[],
  eulers: Array<[number, number, number]>,
  interpolation: THREE.InterpolationModes = THREE.InterpolateSmooth
): THREE.QuaternionKeyframeTrack {
  const values: number[] = [];
  for (const [rx, ry, rz] of eulers) {
    _euler.set(rx, ry, rz, 'XYZ');
    _quat.setFromEuler(_euler);
    values.push(_quat.x, _quat.y, _quat.z, _quat.w);
  }
  const track = new THREE.QuaternionKeyframeTrack(`${nodeName}.quaternion`, times, values);
  track.setInterpolation(interpolation);
  return track;
}

function vTrack(
  nodeName: string,
  times: number[],
  positions: Array<[number, number, number]>,
  interpolation: THREE.InterpolationModes = THREE.InterpolateSmooth
): THREE.VectorKeyframeTrack {
  const values: number[] = [];
  for (const [x, y, z] of positions) {
    values.push(x, y, z);
  }
  const track = new THREE.VectorKeyframeTrack(`${nodeName}.position`, times, values);
  track.setInterpolation(interpolation);
  return track;
}

function neutralRestTracks(times: number[]): THREE.KeyframeTrack[] {
  const zeroEulers = times.map((): [number, number, number] => [0, 0, 0]);
  const hipsPos = times.map((): [number, number, number] => [0, 0.86, 0]);
  const rootPos = times.map((): [number, number, number] => [0, 0, 0]);
  return [
    vTrack('root', times, rootPos, THREE.InterpolateLinear),
    qTrack('root', times, zeroEulers, THREE.InterpolateLinear),
    vTrack('Hips', times, hipsPos),
    qTrack('Hips', times, zeroEulers),
    qTrack('Spine', times, zeroEulers),
    qTrack('Chest', times, zeroEulers),
    qTrack('Neck', times, zeroEulers),
    qTrack('Head', times, zeroEulers),
    qTrack('LeftShoulder', times, zeroEulers),
    qTrack('LeftUpperArm', times, zeroEulers),
    qTrack('LeftLowerArm', times, zeroEulers),
    qTrack('LeftHand', times, zeroEulers),
    qTrack('RightShoulder', times, zeroEulers),
    qTrack('RightUpperArm', times, zeroEulers),
    qTrack('RightLowerArm', times, zeroEulers),
    qTrack('RightHand', times, zeroEulers),
    qTrack('LeftUpperLeg', times, zeroEulers),
    qTrack('LeftLowerLeg', times, zeroEulers),
    qTrack('LeftFoot', times, zeroEulers),
    qTrack('LeftToes', times, zeroEulers),
    qTrack('RightUpperLeg', times, zeroEulers),
    qTrack('RightLowerLeg', times, zeroEulers),
    qTrack('RightFoot', times, zeroEulers),
    qTrack('RightToes', times, zeroEulers),
  ];
}

function mergeClipTracks(
  name: AnimationClipId,
  duration: number,
  overrides: THREE.KeyframeTrack[]
): THREE.AnimationClip {
  const base = neutralRestTracks([0, duration]);
  const map = new Map<string, THREE.KeyframeTrack>();
  for (const t of base) map.set(t.name, t);
  for (const t of overrides) map.set(t.name, t);
  return new THREE.AnimationClip(name, duration, Array.from(map.values()));
}

export function createCharacterAnimationClips(): Record<AnimationClipId, THREE.AnimationClip> {
  // 1. IDLE BREATHE (3.0s)
  const idleT = [0, 0.75, 1.5, 2.25, 3.0];
  const idle = mergeClipTracks('idle', 3.0, [
    vTrack('Hips', idleT, [
      [0, 0.86, 0],
      [0.008, 0.856, 0],
      [0, 0.862, 0],
      [-0.008, 0.856, 0],
      [0, 0.86, 0],
    ]),
    qTrack('Spine', idleT, [
      [0.02, 0, 0],
      [0.04, 0.02, -0.02],
      [0.01, 0, 0],
      [0.04, -0.02, 0.02],
      [0.02, 0, 0],
    ]),
    qTrack('Chest', idleT, [
      [-0.02, 0, 0],
      [-0.04, -0.02, 0.015],
      [0.01, 0, 0],
      [-0.04, 0.02, -0.015],
      [-0.02, 0, 0],
    ]),
    qTrack('Head', idleT, [
      [0.01, 0.02, 0],
      [0.03, 0.05, 0.02],
      [-0.01, 0, 0],
      [0.02, -0.05, -0.02],
      [0.01, 0.02, 0],
    ]),
    qTrack('LeftUpperArm', idleT, [
      [0.04, 0, 0.12],
      [0.06, 0, 0.14],
      [0.02, 0, 0.11],
      [0.05, 0, 0.13],
      [0.04, 0, 0.12],
    ]),
    qTrack('LeftLowerArm', idleT, [
      [-0.18, 0, 0],
      [-0.22, 0, 0],
      [-0.16, 0, 0],
      [-0.21, 0, 0],
      [-0.18, 0, 0],
    ]),
    qTrack('RightUpperArm', idleT, [
      [0.04, 0, -0.12],
      [0.05, 0, -0.13],
      [0.02, 0, -0.11],
      [0.06, 0, -0.14],
      [0.04, 0, -0.12],
    ]),
    qTrack('RightLowerArm', idleT, [
      [-0.18, 0, 0],
      [-0.21, 0, 0],
      [-0.16, 0, 0],
      [-0.22, 0, 0],
      [-0.18, 0, 0],
    ]),
  ]);

  // 2. WALK CYCLE (1.0s)
  const wT = [0, 0.25, 0.5, 0.75, 1.0];
  const walk = mergeClipTracks('walk', 1.0, [
    vTrack('Hips', wT, [
      [0, 0.84, 0],
      [0, 0.885, 0],
      [0, 0.84, 0],
      [0, 0.885, 0],
      [0, 0.84, 0],
    ]),
    qTrack('Hips', wT, [
      [0.02, 0.08, -0.03],
      [0.02, 0, 0.03],
      [0.02, -0.08, 0.03],
      [0.02, 0, -0.03],
      [0.02, 0.08, -0.03],
    ]),
    qTrack('Chest', wT, [
      [0.05, -0.1, 0.02],
      [0.04, 0, 0],
      [0.05, 0.1, -0.02],
      [0.04, 0, 0],
      [0.05, -0.1, 0.02],
    ]),
    qTrack('Head', wT, [
      [-0.03, 0.04, 0],
      [-0.02, 0, 0],
      [-0.03, -0.04, 0],
      [-0.02, 0, 0],
      [-0.03, 0.04, 0],
    ]),
    qTrack('LeftUpperLeg', wT, [
      [-0.52, 0, 0],
      [0.02, 0, 0],
      [0.45, 0, 0],
      [-0.25, 0, 0],
      [-0.52, 0, 0],
    ]),
    qTrack('LeftLowerLeg', wT, [
      [0.12, 0, 0],
      [0.1, 0, 0],
      [0.42, 0, 0],
      [0.85, 0, 0],
      [0.12, 0, 0],
    ]),
    qTrack('LeftFoot', wT, [
      [-0.18, 0, 0],
      [0.0, 0, 0],
      [0.32, 0, 0],
      [-0.1, 0, 0],
      [-0.18, 0, 0],
    ]),
    qTrack('RightUpperLeg', wT, [
      [0.45, 0, 0],
      [-0.25, 0, 0],
      [-0.52, 0, 0],
      [0.02, 0, 0],
      [0.45, 0, 0],
    ]),
    qTrack('RightLowerLeg', wT, [
      [0.42, 0, 0],
      [0.85, 0, 0],
      [0.12, 0, 0],
      [0.1, 0, 0],
      [0.42, 0, 0],
    ]),
    qTrack('RightFoot', wT, [
      [0.32, 0, 0],
      [-0.1, 0, 0],
      [-0.18, 0, 0],
      [0.0, 0, 0],
      [0.32, 0, 0],
    ]),
    qTrack('LeftUpperArm', wT, [
      [0.46, 0, 0.1],
      [0.02, 0, 0.1],
      [-0.48, 0, 0.1],
      [0.02, 0, 0.1],
      [0.46, 0, 0.1],
    ]),
    qTrack('LeftLowerArm', wT, [
      [-0.22, 0, 0],
      [-0.36, 0, 0],
      [-0.56, 0, 0],
      [-0.34, 0, 0],
      [-0.22, 0, 0],
    ]),
    qTrack('RightUpperArm', wT, [
      [-0.48, 0, -0.1],
      [0.02, 0, -0.1],
      [0.46, 0, -0.1],
      [0.02, 0, -0.1],
      [-0.48, 0, -0.1],
    ]),
    qTrack('RightLowerArm', wT, [
      [-0.56, 0, 0],
      [-0.34, 0, 0],
      [-0.22, 0, 0],
      [-0.36, 0, 0],
      [-0.56, 0, 0],
    ]),
  ]);

  // 3. RUN JOG (0.65s)
  const rT = [0, 0.1625, 0.325, 0.4875, 0.65];
  const run = mergeClipTracks('run', 0.65, [
    vTrack('Hips', rT, [
      [0, 0.80, 0],
      [0, 0.90, 0],
      [0, 0.80, 0],
      [0, 0.90, 0],
      [0, 0.80, 0],
    ]),
    qTrack('Hips', rT, [
      [0.14, 0.12, 0],
      [0.12, 0, 0],
      [0.14, -0.12, 0],
      [0.12, 0, 0],
      [0.14, 0.12, 0],
    ]),
    qTrack('Chest', rT, [
      [0.16, -0.18, 0],
      [0.14, 0, 0],
      [0.16, 0.18, 0],
      [0.14, 0, 0],
      [0.16, -0.18, 0],
    ]),
    qTrack('Head', rT, [
      [-0.18, 0.05, 0],
      [-0.16, 0, 0],
      [-0.18, -0.05, 0],
      [-0.16, 0, 0],
      [-0.18, 0.05, 0],
    ]),
    qTrack('LeftUpperLeg', rT, [
      [-0.92, 0, 0],
      [-0.1, 0, 0],
      [0.72, 0, 0],
      [-0.45, 0, 0],
      [-0.92, 0, 0],
    ]),
    qTrack('LeftLowerLeg', rT, [
      [0.35, 0, 0],
      [0.2, 0, 0],
      [0.95, 0, 0],
      [1.35, 0, 0],
      [0.35, 0, 0],
    ]),
    qTrack('RightUpperLeg', rT, [
      [0.72, 0, 0],
      [-0.45, 0, 0],
      [-0.92, 0, 0],
      [-0.1, 0, 0],
      [0.72, 0, 0],
    ]),
    qTrack('RightLowerLeg', rT, [
      [0.95, 0, 0],
      [1.35, 0, 0],
      [0.35, 0, 0],
      [0.2, 0, 0],
      [0.95, 0, 0],
    ]),
    qTrack('LeftUpperArm', rT, [
      [0.72, 0, 0.14],
      [0.0, 0, 0.14],
      [-0.75, 0, 0.14],
      [0.0, 0, 0.14],
      [0.72, 0, 0.14],
    ]),
    qTrack('LeftLowerArm', rT, [
      [-1.35, 0, 0],
      [-1.45, 0, 0],
      [-1.55, 0, 0],
      [-1.45, 0, 0],
      [-1.35, 0, 0],
    ]),
    qTrack('RightUpperArm', rT, [
      [-0.75, 0, -0.14],
      [0.0, 0, -0.14],
      [0.72, 0, -0.14],
      [0.0, 0, -0.14],
      [-0.75, 0, -0.14],
    ]),
    qTrack('RightLowerArm', rT, [
      [-1.55, 0, 0],
      [-1.45, 0, 0],
      [-1.35, 0, 0],
      [-1.45, 0, 0],
      [-1.55, 0, 0],
    ]),
  ]);

  // 4. DEEP SQUAT (2.2s — stress-tests full knee/hip/waist layering without clipping)
  const sqT = [0, 0.55, 1.1, 1.65, 2.2];
  const squat = mergeClipTracks('squat', 2.2, [
    vTrack('Hips', sqT, [
      [0, 0.86, 0],
      [0, 0.65, -0.04],
      [0, 0.465, -0.08],
      [0, 0.65, -0.04],
      [0, 0.86, 0],
    ]),
    qTrack('Spine', sqT, [
      [0.02, 0, 0],
      [0.14, 0, 0],
      [0.24, 0, 0],
      [0.14, 0, 0],
      [0.02, 0, 0],
    ]),
    qTrack('Chest', sqT, [
      [0, 0, 0],
      [0.08, 0, 0],
      [0.12, 0, 0],
      [0.08, 0, 0],
      [0, 0, 0],
    ]),
    qTrack('Head', sqT, [
      [0, 0, 0],
      [-0.16, 0, 0],
      [-0.28, 0, 0],
      [-0.16, 0, 0],
      [0, 0, 0],
    ]),
    qTrack('LeftUpperLeg', sqT, [
      [0, 0.04, 0.04],
      [-0.78, 0.08, 0.14],
      [-1.32, 0.12, 0.18],
      [-0.78, 0.08, 0.14],
      [0, 0.04, 0.04],
    ]),
    qTrack('LeftLowerLeg', sqT, [
      [0, 0, 0],
      [1.35, 0, 0],
      [2.15, 0, 0],
      [1.35, 0, 0],
      [0, 0, 0],
    ]),
    qTrack('LeftFoot', sqT, [
      [0, 0, 0],
      [-0.57, 0, 0],
      [-0.83, 0, 0],
      [-0.57, 0, 0],
      [0, 0, 0],
    ]),
    qTrack('RightUpperLeg', sqT, [
      [0, -0.04, -0.04],
      [-0.78, -0.08, -0.14],
      [-1.32, -0.12, -0.18],
      [-0.78, -0.08, -0.14],
      [0, -0.04, -0.04],
    ]),
    qTrack('RightLowerLeg', sqT, [
      [0, 0, 0],
      [1.35, 0, 0],
      [2.15, 0, 0],
      [1.35, 0, 0],
      [0, 0, 0],
    ]),
    qTrack('RightFoot', sqT, [
      [0, 0, 0],
      [-0.57, 0, 0],
      [-0.83, 0, 0],
      [-0.57, 0, 0],
      [0, 0, 0],
    ]),
    qTrack('LeftUpperArm', sqT, [
      [0.04, 0, 0.12],
      [-0.65, 0, 0.08],
      [-1.22, 0, 0.06],
      [-0.65, 0, 0.08],
      [0.04, 0, 0.12],
    ]),
    qTrack('LeftLowerArm', sqT, [
      [-0.18, 0, 0],
      [-0.22, 0, 0],
      [-0.25, 0, 0],
      [-0.22, 0, 0],
      [-0.18, 0, 0],
    ]),
    qTrack('RightUpperArm', sqT, [
      [0.04, 0, -0.12],
      [-0.65, 0, -0.08],
      [-1.22, 0, -0.06],
      [-0.65, 0, -0.08],
      [0.04, 0, -0.12],
    ]),
    qTrack('RightLowerArm', sqT, [
      [-0.18, 0, 0],
      [-0.22, 0, 0],
      [-0.25, 0, 0],
      [-0.22, 0, 0],
      [-0.18, 0, 0],
    ]),
  ]);

  // 5. CLIMB LADDER (1.6s — alternating high knee drive & overhead rung pull)
  const clT = [0, 0.4, 0.8, 1.2, 1.6];
  const climb = mergeClipTracks('climb', 1.6, [
    vTrack('Hips', clT, [
      [0, 0.84, 0],
      [0, 0.90, 0],
      [0, 0.84, 0],
      [0, 0.90, 0],
      [0, 0.84, 0],
    ]),
    qTrack('Hips', clT, [
      [0.06, -0.08, 0],
      [0.04, 0, 0.03],
      [0.06, 0.08, 0],
      [0.04, 0, -0.03],
      [0.06, -0.08, 0],
    ]),
    qTrack('Chest', clT, [
      [0.05, 0.1, -0.03],
      [0.05, 0, 0],
      [0.05, -0.1, 0.03],
      [0.05, 0, 0],
      [0.05, 0.1, -0.03],
    ]),
    qTrack('Head', clT, [
      [-0.22, 0.04, 0],
      [-0.24, 0, 0],
      [-0.22, -0.04, 0],
      [-0.24, 0, 0],
      [-0.22, 0.04, 0],
    ]),
    qTrack('LeftShoulder', clT, [
      [0, 0, 0.18],
      [0, 0, 0.08],
      [0, 0, -0.04],
      [0, 0, 0.08],
      [0, 0, 0.18],
    ]),
    qTrack('LeftUpperArm', clT, [
      [-2.35, 0, 0.18],
      [-1.55, 0, 0.12],
      [-0.55, 0, 0.1],
      [-1.45, 0, 0.15],
      [-2.35, 0, 0.18],
    ]),
    qTrack('LeftLowerArm', clT, [
      [-0.45, 0, 0],
      [-1.05, 0, 0],
      [-1.35, 0, 0],
      [-0.85, 0, 0],
      [-0.45, 0, 0],
    ]),
    qTrack('RightShoulder', clT, [
      [0, 0, 0.04],
      [0, 0, -0.08],
      [0, 0, -0.18],
      [0, 0, -0.08],
      [0, 0, 0.04],
    ]),
    qTrack('RightUpperArm', clT, [
      [-0.55, 0, -0.1],
      [-1.45, 0, -0.15],
      [-2.35, 0, -0.18],
      [-1.55, 0, -0.12],
      [-0.55, 0, -0.1],
    ]),
    qTrack('RightLowerArm', clT, [
      [-1.35, 0, 0],
      [-0.85, 0, 0],
      [-0.45, 0, 0],
      [-1.05, 0, 0],
      [-1.35, 0, 0],
    ]),
    qTrack('LeftUpperLeg', clT, [
      [-0.12, 0, 0],
      [-0.75, 0, 0],
      [-1.22, 0, 0.08],
      [-0.62, 0, 0],
      [-0.12, 0, 0],
    ]),
    qTrack('LeftLowerLeg', clT, [
      [0.14, 0, 0],
      [1.05, 0, 0],
      [1.42, 0, 0],
      [0.75, 0, 0],
      [0.14, 0, 0],
    ]),
    qTrack('RightUpperLeg', clT, [
      [-1.22, 0, -0.08],
      [-0.62, 0, 0],
      [-0.12, 0, 0],
      [-0.75, 0, 0],
      [-1.22, 0, -0.08],
    ]),
    qTrack('RightLowerLeg', clT, [
      [1.42, 0, 0],
      [0.75, 0, 0],
      [0.14, 0, 0],
      [1.05, 0, 0],
      [1.42, 0, 0],
    ]),
  ]);

  // 6. FREESTYLE SWIM (1.8s — horizontal body pitch, alternating arm crawl & toe-pointed flutter kick)
  const swT = [0, 0.45, 0.9, 1.35, 1.8];
  const swim = mergeClipTracks('swim', 1.8, [
    vTrack('Hips', swT, [
      [0, 0.95, 0],
      [0, 0.96, 0],
      [0, 0.95, 0],
      [0, 0.96, 0],
      [0, 0.95, 0],
    ]),
    qTrack('Hips', swT, [
      [1.46, 0, -0.18],
      [1.46, 0, 0],
      [1.46, 0, 0.18],
      [1.46, 0, 0],
      [1.46, 0, -0.18],
    ]),
    qTrack('Chest', swT, [
      [0.08, 0, -0.22],
      [0.08, 0, 0],
      [0.08, 0, 0.22],
      [0.08, 0, 0],
      [0.08, 0, -0.22],
    ]),
    qTrack('Head', swT, [
      [-1.15, 0.0, 0.0],
      [-1.08, -0.32, 0.15],
      [-1.15, 0.0, 0.0],
      [-1.08, 0.32, -0.15],
      [-1.15, 0.0, 0.0],
    ]),
    // Freestyle arm cycle
    qTrack('LeftUpperArm', swT, [
      [-2.85, 0, 0.22],
      [-1.45, 0, 0.32],
      [-0.25, 0, 0.22],
      [-1.65, 0, 0.55],
      [-2.85, 0, 0.22],
    ]),
    qTrack('LeftLowerArm', swT, [
      [-0.18, 0, 0],
      [-0.85, 0, 0],
      [-0.25, 0, 0],
      [-1.15, 0, 0],
      [-0.18, 0, 0],
    ]),
    qTrack('RightUpperArm', swT, [
      [-0.25, 0, -0.22],
      [-1.65, 0, -0.55],
      [-2.85, 0, -0.22],
      [-1.45, 0, -0.32],
      [-0.25, 0, -0.22],
    ]),
    qTrack('RightLowerArm', swT, [
      [-0.25, 0, 0],
      [-1.15, 0, 0],
      [-0.18, 0, 0],
      [-0.85, 0, 0],
      [-0.25, 0, 0],
    ]),
    // Flutter kick + pointed feet & toes
    qTrack('LeftUpperLeg', swT, [
      [-0.22, 0, 0],
      [0.24, 0, 0],
      [-0.22, 0, 0],
      [0.24, 0, 0],
      [-0.22, 0, 0],
    ]),
    qTrack('LeftLowerLeg', swT, [
      [0.28, 0, 0],
      [0.08, 0, 0],
      [0.28, 0, 0],
      [0.08, 0, 0],
      [0.28, 0, 0],
    ]),
    qTrack('LeftFoot', swT, [
      [0.62, 0, 0],
      [0.58, 0, 0],
      [0.62, 0, 0],
      [0.58, 0, 0],
      [0.62, 0, 0],
    ]),
    qTrack('LeftToes', swT, [
      [0.35, 0, 0],
      [0.35, 0, 0],
      [0.35, 0, 0],
      [0.35, 0, 0],
      [0.35, 0, 0],
    ]),
    qTrack('RightUpperLeg', swT, [
      [0.24, 0, 0],
      [-0.22, 0, 0],
      [0.24, 0, 0],
      [-0.22, 0, 0],
      [0.24, 0, 0],
    ]),
    qTrack('RightLowerLeg', swT, [
      [0.08, 0, 0],
      [0.28, 0, 0],
      [0.08, 0, 0],
      [0.28, 0, 0],
      [0.08, 0, 0],
    ]),
    qTrack('RightFoot', swT, [
      [0.58, 0, 0],
      [0.62, 0, 0],
      [0.58, 0, 0],
      [0.62, 0, 0],
      [0.58, 0, 0],
    ]),
    qTrack('RightToes', swT, [
      [0.35, 0, 0],
      [0.35, 0, 0],
      [0.35, 0, 0],
      [0.35, 0, 0],
      [0.35, 0, 0],
    ]),
  ]);

  // 7. WAVE GREET (2.4s)
  const wavT = [0, 0.4, 0.8, 1.2, 1.6, 2.0, 2.4];
  const wave = mergeClipTracks('wave', 2.4, [
    vTrack('Hips', wavT, [
      [0, 0.86, 0],
      [0.015, 0.865, 0],
      [0.02, 0.868, 0],
      [0.01, 0.862, 0],
      [0.02, 0.868, 0],
      [0.015, 0.865, 0],
      [0, 0.86, 0],
    ]),
    qTrack('Chest', wavT, [
      [0, 0.04, 0],
      [-0.03, 0.08, 0.05],
      [-0.04, 0.06, 0.08],
      [-0.03, 0.08, 0.04],
      [-0.04, 0.06, 0.08],
      [-0.03, 0.08, 0.05],
      [0, 0.04, 0],
    ]),
    qTrack('Head', wavT, [
      [0, 0, 0],
      [-0.04, -0.08, -0.1],
      [-0.02, -0.05, -0.14],
      [-0.04, -0.08, -0.08],
      [-0.02, -0.05, -0.14],
      [-0.04, -0.08, -0.1],
      [0, 0, 0],
    ]),
    qTrack('LeftUpperArm', wavT, [
      [0.05, 0, 0.16],
      [0.08, 0, 0.2],
      [0.06, 0, 0.18],
      [0.08, 0, 0.2],
      [0.06, 0, 0.18],
      [0.08, 0, 0.2],
      [0.05, 0, 0.16],
    ]),
    qTrack('LeftLowerArm', wavT, [
      [-0.25, 0, 0],
      [-0.3, 0, 0],
      [-0.26, 0, 0],
      [-0.3, 0, 0],
      [-0.26, 0, 0],
      [-0.3, 0, 0],
      [-0.25, 0, 0],
    ]),
    qTrack('RightUpperArm', wavT, [
      [-0.2, 0, -2.15],
      [-0.25, 0.1, -2.38],
      [-0.22, 0.1, -2.25],
      [-0.25, 0.1, -2.38],
      [-0.22, 0.1, -2.25],
      [-0.25, 0.1, -2.38],
      [-0.2, 0, -2.15],
    ]),
    qTrack('RightLowerArm', wavT, [
      [-0.1, 0, -0.4],
      [-0.15, 0, 0.38],
      [-0.1, 0, -0.45],
      [-0.15, 0, 0.38],
      [-0.1, 0, -0.45],
      [-0.15, 0, 0.38],
      [-0.1, 0, -0.4],
    ]),
    qTrack('RightHand', wavT, [
      [0, Math.PI * 0.5, 0],
      [0, Math.PI * 0.5, 0.15],
      [0, Math.PI * 0.5, -0.15],
      [0, Math.PI * 0.5, 0.15],
      [0, Math.PI * 0.5, -0.15],
      [0, Math.PI * 0.5, 0.15],
      [0, Math.PI * 0.5, 0],
    ]),
  ]);

  // 8. EXPLAIN / TALK PRESENTER (3.6s)
  const expT = [0, 0.6, 1.2, 1.8, 2.4, 3.0, 3.6];
  const explain = mergeClipTracks('explain', 3.6, [
    vTrack('Hips', expT, [
      [0, 0.86, 0],
      [-0.015, 0.858, 0],
      [0, 0.862, 0],
      [0.018, 0.856, 0],
      [0.01, 0.862, 0],
      [-0.01, 0.858, 0],
      [0, 0.86, 0],
    ]),
    qTrack('Chest', expT, [
      [0.02, 0.04, 0],
      [0.05, 0.12, -0.02],
      [0.03, 0.02, 0.02],
      [0.06, -0.1, 0.03],
      [0.03, -0.05, 0],
      [0.04, 0.08, -0.02],
      [0.02, 0.04, 0],
    ]),
    qTrack('Head', expT, [
      [0.02, -0.04, 0],
      [-0.04, -0.08, 0.04],
      [0.05, 0.02, -0.03],
      [-0.02, 0.09, -0.05],
      [0.04, 0.03, 0.03],
      [-0.03, -0.06, 0.02],
      [0.02, -0.04, 0],
    ]),
    qTrack('RightUpperArm', expT, [
      [-0.25, 0.1, -0.25],
      [-0.55, 0.2, -0.42],
      [-0.38, 0.15, -0.3],
      [-0.22, 0.05, -0.18],
      [-0.45, 0.2, -0.35],
      [-0.58, 0.18, -0.45],
      [-0.25, 0.1, -0.25],
    ]),
    qTrack('RightLowerArm', expT, [
      [-1.05, 0, -0.15],
      [-1.32, 0, -0.35],
      [-1.12, 0, -0.1],
      [-0.65, 0, 0],
      [-1.2, 0, -0.22],
      [-1.35, 0, -0.3],
      [-1.05, 0, -0.15],
    ]),
    qTrack('RightHand', expT, [
      [0, 0.6, 0],
      [0, 0.9, 0.18],
      [0, 0.7, -0.1],
      [0, 0.2, 0],
      [0, 0.85, 0.12],
      [0, 0.95, 0.2],
      [0, 0.6, 0],
    ]),
    qTrack('LeftUpperArm', expT, [
      [-0.18, -0.05, 0.18],
      [-0.25, -0.1, 0.2],
      [-0.48, -0.18, 0.36],
      [-0.62, -0.2, 0.44],
      [-0.35, -0.12, 0.26],
      [-0.2, -0.08, 0.18],
      [-0.18, -0.05, 0.18],
    ]),
    qTrack('LeftLowerArm', expT, [
      [-0.55, 0, 0],
      [-0.72, 0, 0.1],
      [-1.28, 0, 0.28],
      [-1.36, 0, 0.34],
      [-0.95, 0, 0.18],
      [-0.62, 0, 0.05],
      [-0.55, 0, 0],
    ]),
    qTrack('LeftHand', expT, [
      [0, -0.2, 0],
      [0, -0.4, 0],
      [0, -0.85, -0.15],
      [0, -0.95, -0.2],
      [0, -0.6, -0.08],
      [0, -0.3, 0],
      [0, -0.2, 0],
    ]),
  ]);

  // 9. SIT POSE (3.0s)
  const sitT = [0, 1.5, 3.0];
  const sit = mergeClipTracks('sit', 3.0, [
    vTrack('Hips', sitT, [
      [0, 0.525, -0.03],
      [0, 0.525, -0.03],
      [0, 0.525, -0.03],
    ]),
    qTrack('Spine', sitT, [
      [0.06, 0, 0],
      [0.09, 0.02, 0],
      [0.06, 0, 0],
    ]),
    qTrack('Chest', sitT, [
      [-0.04, 0, 0],
      [-0.07, -0.03, 0],
      [-0.04, 0, 0],
    ]),
    qTrack('Head', sitT, [
      [0.02, 0.04, 0],
      [0.05, -0.05, 0.03],
      [0.02, 0.04, 0],
    ]),
    qTrack('LeftUpperLeg', sitT, [
      [-1.48, 0.08, 0],
      [-1.48, 0.08, 0],
      [-1.48, 0.08, 0],
    ]),
    qTrack('LeftLowerLeg', sitT, [
      [1.48, 0, 0],
      [1.48, 0, 0],
      [1.48, 0, 0],
    ]),
    qTrack('RightUpperLeg', sitT, [
      [-1.48, -0.08, 0],
      [-1.48, -0.08, 0],
      [-1.48, -0.08, 0],
    ]),
    qTrack('RightLowerLeg', sitT, [
      [1.48, 0, 0],
      [1.48, 0, 0],
      [1.48, 0, 0],
    ]),
    qTrack('LeftUpperArm', sitT, [
      [-0.22, 0, 0.16],
      [-0.26, 0, 0.18],
      [-0.22, 0, 0.16],
    ]),
    qTrack('LeftLowerArm', sitT, [
      [-0.85, 0, -0.18],
      [-0.92, 0, -0.16],
      [-0.85, 0, -0.18],
    ]),
    qTrack('RightUpperArm', sitT, [
      [-0.22, 0, -0.16],
      [-0.3, 0.05, -0.2],
      [-0.22, 0, -0.16],
    ]),
    qTrack('RightLowerArm', sitT, [
      [-0.85, 0, 0.18],
      [-1.05, 0, 0.2],
      [-0.85, 0, 0.18],
    ]),
  ]);

  // 10. CELEBRATE JUMP (1.6s)
  const celT = [0, 0.25, 0.65, 1.05, 1.32, 1.6];
  const celebrate = mergeClipTracks('celebrate', 1.6, [
    vTrack('Hips', celT, [
      [0, 0.86, 0],
      [0, 0.72, 0],
      [0, 1.18, 0],
      [0, 0.74, 0],
      [0, 0.88, 0],
      [0, 0.86, 0],
    ]),
    qTrack('Chest', celT, [
      [0, 0, 0],
      [0.22, 0, 0],
      [-0.14, 0, 0],
      [0.16, 0, 0],
      [-0.03, 0, 0],
      [0, 0, 0],
    ]),
    qTrack('Head', celT, [
      [0, 0, 0],
      [0.12, 0, 0],
      [-0.16, 0, 0.06],
      [0.1, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]),
    qTrack('LeftUpperLeg', celT, [
      [0, 0, 0],
      [-0.65, 0, 0],
      [0.15, 0, 0.12],
      [-0.55, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]),
    qTrack('LeftLowerLeg', celT, [
      [0, 0, 0],
      [1.15, 0, 0],
      [0.55, 0, 0],
      [0.95, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]),
    qTrack('RightUpperLeg', celT, [
      [0, 0, 0],
      [-0.65, 0, 0],
      [0.15, 0, -0.12],
      [-0.55, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]),
    qTrack('RightLowerLeg', celT, [
      [0, 0, 0],
      [1.15, 0, 0],
      [0.55, 0, 0],
      [0.95, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]),
    qTrack('LeftUpperArm', celT, [
      [0.05, 0, 0.14],
      [0.4, 0, 0.3],
      [-0.35, 0, 2.55],
      [0.2, 0, 0.4],
      [-0.05, 0, 0.2],
      [0.05, 0, 0.14],
    ]),
    qTrack('LeftLowerArm', celT, [
      [-0.2, 0, 0],
      [-0.6, 0, 0],
      [-0.2, 0, -0.2],
      [-0.5, 0, 0],
      [-0.2, 0, 0],
      [-0.2, 0, 0],
    ]),
    qTrack('RightUpperArm', celT, [
      [0.05, 0, -0.14],
      [0.4, 0, -0.3],
      [-0.35, 0, -2.55],
      [0.2, 0, -0.4],
      [-0.05, 0, -0.2],
      [0.05, 0, -0.14],
    ]),
    qTrack('RightLowerArm', celT, [
      [-0.2, 0, 0],
      [-0.6, 0, 0],
      [-0.2, 0, 0.2],
      [-0.5, 0, 0],
      [-0.2, 0, 0],
      [-0.2, 0, 0],
    ]),
  ]);

  // 11. 360 TURNAROUND (4.0s)
  const t360 = [0, 1.0, 2.0, 3.0, 4.0];
  const turnaround = mergeClipTracks('turnaround', 4.0, [
    qTrack(
      'root',
      t360,
      [
        [0, 0, 0],
        [0, Math.PI * 0.5, 0],
        [0, Math.PI, 0],
        [0, Math.PI * 1.5, 0],
        [0, Math.PI * 2, 0],
      ],
      THREE.InterpolateLinear
    ),
    qTrack('LeftUpperArm', [0, 2.0, 4.0], [
      [0.04, 0, 0.14],
      [0.04, 0, 0.16],
      [0.04, 0, 0.14],
    ]),
    qTrack('RightUpperArm', [0, 2.0, 4.0], [
      [0.04, 0, -0.14],
      [0.04, 0, -0.16],
      [0.04, 0, -0.14],
    ]),
    qTrack('LeftLowerArm', [0, 2.0, 4.0], [
      [-0.14, 0, 0],
      [-0.18, 0, 0],
      [-0.14, 0, 0],
    ]),
    qTrack('RightLowerArm', [0, 2.0, 4.0], [
      [-0.14, 0, 0],
      [-0.18, 0, 0],
      [-0.14, 0, 0],
    ]),
  ]);

  return {
    idle,
    walk,
    run,
    squat,
    climb,
    swim,
    wave,
    explain,
    sit,
    celebrate,
    turnaround,
  };
}

// --- Portable Factory API ---


export const SAVED_CHARACTER_STATE: StudioState = {
  "mode": "character",
  "worldShot": "old-dhaka",
  "worldAnchor": "alley_center_to_rickshaw",
  "visibleWorldGroups": {
    "old_dhaka_alley": true,
    "dhaka_brick_drain": true,
    "village_backyard_cutaway": true,
    "polluted_riverbank": true,
    "underground_pumping_station": true,
    "treatment_plant_inlet": true,
    "treatment_plant_tanks": true,
    "treatment_plant_outflow": true,
    "biogas_digester_dome": true,
    "generator_to_bedroom": true,
    "bangladeshi_wheat_field": true,
    "dining_table": true,
    "hallway_to_bathroom": true
  },
  "animation": "wave",
  "isPlaying": true,
  "playbackSpeed": 1,
  "expression": "smile",
  "talking": false,
  "rightHand": "open",
  "leftHand": "relaxed",
  "backdrop": "chroma-green",
  "cameraPreset": "hero",
  "wardrobe": {
    "characterId": "village-man",
    "hairStyle": "neat-part",
    "facialHair": "mustache",
    "hasEyelashes": false,
    "outfitStyle": "village-panjabi",
    "showShirt": true,
    "showBelt": false,
    "showPants": true,
    "showShoes": true,
    "topColor": "#F5F0E3",
    "topAccentColor": "#1E6F6B",
    "pantsColor": "#1E4E6E",
    "beltColor": "#1E4E6E",
    "shoeColor": "#6B442A",
    "skinColor": "#C68256",
    "hairColor": "#1C222D",
    "eyewear": "none",
    "headwear": "none",
    "hasWatch": false,
    "shadingMode": "toon",
    "showOutline": true
  },
  "cow": {
    "sex": "cow",
    "coat": "belted",
    "calfCoat": "belted",
    "showCalf": true,
    "hasHorns": true,
    "showPasture": true,
    "shadingMode": "toon",
    "showOutline": true,
    "animation": "idle"
  }
};

export interface FlatCastCharacterController {
  root: THREE.Group;
  rig: CharacterRig;
  skeleton: THREE.Skeleton;
  bones: Record<string, THREE.Bone>;
  materials: CharacterMaterialLibrary;
  clips: Record<AnimationClipId, THREE.AnimationClip>;
  mixer: THREE.AnimationMixer;
  play: (animationId: AnimationClipId, fadeSeconds?: number) => void;
  setExpression: (expression: ExpressionId) => void;
  setTalking: (talking: boolean) => void;
  setHandGestures: (left: HandGestureId, right: HandGestureId) => void;
  setLayerVisibility: (
    layers: Partial<Pick<WardrobeConfig, 'showShirt' | 'showBelt' | 'showPants' | 'showShoes'>>
  ) => void;
  applyWardrobe: (patch: Partial<WardrobeConfig>) => void;
  update: (deltaSec: number) => void;
  setTime: (timeSec: number, dt?: number) => void;
  dispose: () => void;
}

export function createFlatCastCharacter(
  rendererOrMaxAnisotropy: THREE.WebGLRenderer | number = 4,
  overrides: Partial<StudioState> = {}
): FlatCastCharacterController {
  const maxAniso =
    typeof rendererOrMaxAnisotropy === 'number'
      ? rendererOrMaxAnisotropy
      : rendererOrMaxAnisotropy.capabilities.getMaxAnisotropy();

  let state: StudioState = {
    ...SAVED_CHARACTER_STATE,
    ...overrides,
    wardrobe: {
      ...SAVED_CHARACTER_STATE.wardrobe,
      ...(overrides.wardrobe ?? {}),
    },
  };

  const materials = new CharacterMaterialLibrary(state.wardrobe, maxAniso);
  const rig = new CharacterRig(materials);
  const clips = createCharacterAnimationClips();
  const mixer = new THREE.AnimationMixer(rig.root);

  const actions = {} as Record<AnimationClipId, THREE.AnimationAction>;
  (Object.keys(clips) as AnimationClipId[]).forEach((id) => {
    const action = mixer.clipAction(clips[id]);
    action.loop = THREE.LoopRepeat;
    actions[id] = action;
  });

  let activeId: AnimationClipId = state.animation;
  let activeAction = actions[activeId];
  activeAction.play();

  rig.applyWardrobe(state.wardrobe);
  rig.setExpression(state.expression);
  rig.setHandGestures(state.leftHand, state.rightHand);
  rig.setStoolVisible(activeId === 'sit');
  rig.snapHandGestures();

  let elapsed = 0;

  return {
    root: rig.root,
    rig,
    skeleton: rig.skeleton,
    bones: rig.bones,
    materials,
    clips,
    mixer,
    play(animationId: AnimationClipId, fadeSeconds = 0.28) {
      if (animationId === activeId) return;
      const next = actions[animationId];
      next.reset();
      next.setEffectiveTimeScale(1);
      next.setEffectiveWeight(1);
      next.play();
      if (fadeSeconds > 0) {
        activeAction.crossFadeTo(next, fadeSeconds, false);
      } else {
        activeAction.stop();
      }
      activeAction = next;
      activeId = animationId;
      state.animation = animationId;
      rig.setStoolVisible(animationId === 'sit');
    },
    setExpression(expression: ExpressionId) {
      state.expression = expression;
      rig.setExpression(expression);
    },
    setTalking(talking: boolean) {
      state.talking = talking;
    },
    setHandGestures(left: HandGestureId, right: HandGestureId) {
      state.leftHand = left;
      state.rightHand = right;
      rig.setHandGestures(left, right);
    },
    setLayerVisibility(layers) {
      state.wardrobe = { ...state.wardrobe, ...layers };
      rig.applyWardrobe(state.wardrobe);
    },
    applyWardrobe(patch: Partial<WardrobeConfig>) {
      state.wardrobe = { ...state.wardrobe, ...patch };
      rig.applyWardrobe(state.wardrobe);
    },
    update(deltaSec: number) {
      const scaled = deltaSec * state.playbackSpeed;
      elapsed += scaled;
      mixer.update(scaled);
      rig.updateProcedural(elapsed, deltaSec, state.talking);
    },
    setTime(timeSec: number, dt = 1 / 30) {
      const scaled = timeSec * state.playbackSpeed;
      elapsed = scaled;
      mixer.setTime(scaled);
      rig.updateProcedural(scaled, dt, state.talking);
    },
    dispose() {
      rig.dispose();
      materials.dispose();
    },
  };
}
