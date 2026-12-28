import type { KeyValueStore } from "@maat-apps/core/storage";
import { isRecord } from "@maat-apps/core/validation";

import { type Character, parseCharacter } from "./character";
import { storage } from "./storage";

// An unfinished Pulp upgrade, kept on the device: a phone may reload the page
// after a short break, and the choices made so far must survive that.

export type EditorDraft = {
  /** The character with the choices made so far. */
  character: Character;
  /** Counted from the archetype's: the card's steps before it are negative. */
  step: number;
};

const key = (slug: string) => `editor-draft:${slug}`;

/**
 * What the draft was made from: it lapses once that changes. Read the way the
 * store reads it, as the same sheet just edited has its fields in another order.
 */
const basis = (character: Character) =>
  JSON.stringify({
    ...(parseCharacter(character) ?? character),
    portrait: null,
    updatedAt: "",
  });

export function createEditorDrafts(storage: KeyValueStore) {
  return {
    async load(from: Character): Promise<EditorDraft | null> {
      const stored = await storage.get<unknown>(key(from.slug));
      if (!isRecord(stored) || stored.basis !== basis(from)) return null;
      const character = parseCharacter(stored.character);
      if (!character || typeof stored.step !== "number") return null;
      // The portrait is changed on the sheet, not here.
      return {
        character: { ...character, portrait: from.portrait },
        step: stored.step,
      };
    },
    save(from: Character, draft: EditorDraft): Promise<void> {
      return storage.set(key(from.slug), { basis: basis(from), ...draft });
    },
    clear(slug: string): Promise<void> {
      return storage.delete(key(slug));
    },
  };
}

export const editorDrafts = createEditorDrafts(storage);
