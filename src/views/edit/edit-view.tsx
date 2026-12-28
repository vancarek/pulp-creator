import { useParams } from "react-router";

import { useAsync } from "@/hooks/use-async";
import type { Character } from "@/lib/character";
import { characterStore } from "@/lib/character-store";
import { type EditorDraft, editorDrafts } from "@/lib/editor-draft";
import { type Draft, newDrafts } from "@/lib/new-character";

import { NewCharacterCreator } from "../new/new-character-creator";
import { CharacterEditor } from "./character-editor";

type Loaded =
  | { hero: Draft; correction: Draft }
  | {
      character: Character;
      draft: EditorDraft | null;
      original: Character | null;
    };

export function EditView() {
  const { slug = "" } = useParams();
  // Read together: the editor starts from an unfinished draft when there is one.
  const character = useAsync(async (): Promise<Loaded | null> => {
    const found = await characterStore.get(slug);
    if (!found) return null;
    // A hero made here is corrected in the creator that made them.
    const hero = await newDrafts.hero(slug);
    if (!hero) {
      return {
        character: found,
        draft: await editorDrafts.load(found),
        original: characterStore.original(slug),
      };
    }
    // The portrait may have been changed on the sheet since.
    const onSheet = (draft: Draft) => ({ ...draft, portrait: found.portrait });
    return {
      hero: onSheet(hero),
      correction: onSheet((await newDrafts.correction(slug)) ?? hero),
    };
  }, [slug]);

  if (character.status === "loading") return <p>Wczytywanie…</p>;
  if (character.status === "error") {
    return <p className="text-destructive">{character.error}</p>;
  }
  if (!character.data) return <p>Nie ma postaci „{slug}”.</p>;

  const { data } = character;
  return "hero" in data ? (
    <NewCharacterCreator key={slug} draft={data.correction} hero={data.hero} />
  ) : (
    <CharacterEditor key={slug} {...data} />
  );
}
