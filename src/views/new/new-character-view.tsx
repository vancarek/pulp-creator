import { useAsync } from "@/hooks/use-async";
import { newDrafts } from "@/lib/new-character";

import { NewCharacterCreator } from "./new-character-creator";

export function NewCharacterView() {
  const draft = useAsync(() => newDrafts.load(), []);

  if (draft.status === "loading") return <p>Wczytywanie…</p>;
  if (draft.status === "error") {
    return <p className="text-destructive">{draft.error}</p>;
  }
  return <NewCharacterCreator draft={draft.data} />;
}
