import { SendSheet } from "@/components/send-sheet";
import { finishEditing } from "@/lib/character-editor";

import type { StepProps } from "./editor-props";

export function StepSend({ state }: StepProps) {
  return <SendSheet character={finishEditing(state)} />;
}
