import type { ArchetypeDef } from "./archetypes";
import { characteristicName } from "./characteristics";

/** "Zręczność lub Wygląd". */
export const coreNames = (archetype: ArchetypeDef) =>
  archetype.coreOptions.map(characteristicName).join(" lub ");
