import type { Character } from "./character";

/**
 * Whether the investigator is a Pulp one already: the upgrade from Call of
 * Cthulhu starts with an archetype.
 */
export function isPulp(character: Character): boolean {
  return character.archetypeId !== null;
}
