import type { KeyValueStore } from "@maat-apps/core/storage";
import { isRecord } from "@maat-apps/core/validation";

import { BUNDLED_CHARACTERS, HIDDEN_CHARACTERS } from "./bundled-characters";
import { type Character, parseCharacter } from "./character";
import { storage } from "./storage";

/**
 * Access to the characters. The keeper's characters are bundled with the app
 * (src/data/characters); a player's edits are kept on their device, in
 * IndexedDB, as one record of slug → character, and never touch the original.
 */
export type CharacterStore = {
  list(): Promise<Character[]>;
  get(slug: string): Promise<Character | null>;
  /** The keeper's version, without this device's changes; null without one. */
  original(slug: string): Character | null;
  save(character: Character): Promise<Character>;
  /** Whether this device holds changes over a bundled character. */
  isCustomized(slug: string): Promise<boolean>;
  /** Whether the character was made on this device (no keeper's version). */
  isLocal(slug: string): Promise<boolean>;
  /**
   * Drops this device's changes, back to the keeper's version; a character made
   * here has none, so this deletes it.
   */
  reset(slug: string): Promise<void>;
};

const DRAFTS_KEY = "character-drafts";

function parseAll(values: unknown[]): Character[] {
  return values.map(parseCharacter).filter((c) => c !== null);
}

export function createCharacterStore({
  bundled,
  hidden = [],
  storage,
  now = () => new Date(),
}: {
  bundled: unknown[];
  /** Reachable by slug but left out of the list (the sample, once real characters exist). */
  hidden?: unknown[];
  storage: KeyValueStore;
  now?: () => Date;
}): CharacterStore {
  const base = parseAll(bundled);
  const unlisted = parseAll(hidden);

  async function drafts(): Promise<Map<string, Character>> {
    const stored = await storage.get<unknown>(DRAFTS_KEY);
    const values = isRecord(stored) ? Object.values(stored) : [];
    return new Map(parseAll(values).map((c) => [c.slug, c]));
  }

  async function list(): Promise<Character[]> {
    const edited = await drafts();
    const merged = base.map((c) => edited.get(c.slug) ?? c);
    for (const c of edited.values()) {
      const known = [...base, ...unlisted].some((b) => b.slug === c.slug);
      if (!known) merged.push(c);
    }
    return merged;
  }

  return {
    list,
    async get(slug) {
      const found = (await list()).find((c) => c.slug === slug);
      if (found) return found;
      const sample = unlisted.find((c) => c.slug === slug);
      return sample ? ((await drafts()).get(slug) ?? sample) : null;
    },
    original: (slug) =>
      [...base, ...unlisted].find((c) => c.slug === slug) ?? null,
    async save(character) {
      const saved = { ...character, updatedAt: now().toISOString() };
      const edited = await drafts();
      edited.set(saved.slug, saved);
      await storage.set(DRAFTS_KEY, Object.fromEntries(edited));
      return saved;
    },
    async isCustomized(slug) {
      const known = [...base, ...unlisted].some((c) => c.slug === slug);
      return known && (await drafts()).has(slug);
    },
    async isLocal(slug) {
      const known = [...base, ...unlisted].some((c) => c.slug === slug);
      return !known && (await drafts()).has(slug);
    },
    async reset(slug) {
      const edited = await drafts();
      if (edited.delete(slug)) {
        await storage.set(DRAFTS_KEY, Object.fromEntries(edited));
      }
    },
  };
}

export const characterStore: CharacterStore = createCharacterStore({
  bundled: BUNDLED_CHARACTERS,
  hidden: HIDDEN_CHARACTERS,
  storage,
});
