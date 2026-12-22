import { DEMO_CHARACTERS } from "./demo-characters";

// The keeper's characters: one JSON file per character in src/data/characters/.
const files = import.meta.glob<unknown>("../data/characters/*.json", {
  import: "default",
  eager: true,
});

/** Raw files, for the store to parse; keyed by path so tests can check the names. */
export const BUNDLED_FILES: Record<string, unknown> = files;

const real = Object.values(files);

/**
 * What the list shows: the keeper's characters, or the sample while there are
 * none yet. The sample stays reachable by its link either way (`HIDDEN`).
 */
export const BUNDLED_CHARACTERS: unknown[] = real.length
  ? real
  : DEMO_CHARACTERS;
export const HIDDEN_CHARACTERS: unknown[] = real.length ? DEMO_CHARACTERS : [];
