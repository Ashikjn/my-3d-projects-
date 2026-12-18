import { buildCharacterRig } from '../three/characters';

export function createCharacterA() {
  return buildCharacterRig('char_a').group;
}

export default createCharacterA;
