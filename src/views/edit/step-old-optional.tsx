import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";

import { ConfirmButton } from "@/components/confirm-button";
import type { Character } from "@/lib/character";
import { finishEditing, optionalPart } from "@/lib/character-editor";

import { OptionalCards, OptionalLead } from "../new/step-optional";
import type { StepProps } from "./editor-props";

/** The part of a veteran's old sheet that is theirs to change. */
export function StepOldOptional({
  state,
  dispatch,
  original,
}: StepProps & {
  /** The Game Master's version; null for a character that has none. */
  original: Character | null;
}) {
  const { character } = state;
  const same =
    !original ||
    JSON.stringify(optionalPart(character)) ===
      JSON.stringify(optionalPart(original));

  return (
    <div className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-5xl">
      <OptionalLead />
      {original && (
        <ConfirmButton
          variant="outline"
          className="h-11 self-center text-base"
          disabled={same}
          question="Przywrócić wartości z karty Zew&nbsp;Cthulhu?"
          note="Twoje zmiany w uzbrojeniu, historii, dobytku i ekwipunku znikną."
          yes="Tak, przywróć"
          onConfirm={() =>
            dispatch({ type: "field", patch: optionalPart(original) })
          }
        >
          <ArrowCounterClockwiseIcon data-icon="inline-start" weight="bold" />
          Przywróć z karty Zew&nbsp;Cthulhu
        </ConfirmButton>
      )}
      <OptionalCards
        value={character}
        card={finishEditing(state)}
        onChange={({ weapons, ...patch }) =>
          dispatch({
            type: "field",
            patch: {
              ...patch,
              ...(weapons && {
                weapons: weapons.map((w) => ({ ...w, skill: w.skill ?? 0 })),
              }),
            },
          })
        }
      />
    </div>
  );
}
