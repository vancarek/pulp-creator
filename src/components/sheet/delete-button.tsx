import { TrashIcon } from "@phosphor-icons/react";

import { ConfirmButton } from "@/components/confirm-button";

/** Deletes a hero made on this device, once the player has said yes. */
export function DeleteButton({
  name,
  onDelete,
}: {
  name: string;
  onDelete: () => void;
}) {
  return (
    <ConfirmButton
      className="h-12 px-5 print:hidden"
      question={`Usunąć postać ${name}?`}
      note="Zniknie z tej przeglądarki i nie da się jej przywrócić."
      yes="Tak, usuń"
      onConfirm={onDelete}
    >
      <TrashIcon data-icon="inline-start" weight="bold" />
      Usuń
    </ConfirmButton>
  );
}
