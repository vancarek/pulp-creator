import { useParams } from "react-router";

import { useAsync } from "@/hooks/use-async";
import { characterStore } from "@/lib/character-store";
import { editorDrafts } from "@/lib/editor-draft";

import { CharacterEditor } from "./character-editor";

export function EditView() {
  const { slug = "" } = useParams();
  // Read together: the editor starts from an unfinished draft when there is one.
  const character = useAsync(async () => {
    const found = await characterStore.get(slug);
    return (
      found && {
        character: found,
        draft: await editorDrafts.load(found),
      }
    );
  }, [slug]);

  if (character.status === "loading") return <p>Wczytywanie…</p>;
  if (character.status === "error") {
    return <p className="text-destructive">{character.error}</p>;
  }
  if (!character.data) return <p>Nie ma postaci „{slug}”.</p>;

  return <CharacterEditor key={slug} {...character.data} />;
}
