import { TrashIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/** Deletes a hero made on this device, once the player has said yes. */
export function DeleteButton({
  name,
  onDelete,
}: {
  name: string;
  onDelete: () => void;
}) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            className="h-12 border-pulp-red px-5 text-pulp-red print:hidden"
          />
        }
      >
        <TrashIcon data-icon="inline-start" weight="bold" />
        Usuń
      </DialogTrigger>
      <DialogContent className="max-w-md gap-4 p-6 text-center">
        <DialogTitle className="pulp-label text-2xl text-pulp-red">
          Usunąć postać {name}?
        </DialogTitle>
        <p className="text-lg leading-tight">
          Zniknie z tej przeglądarki i nie da się jej przywrócić.
        </p>
        <div className="flex justify-center gap-2">
          <DialogClose
            render={<Button variant="outline" className="h-11 text-base" />}
          >
            Nie
          </DialogClose>
          <Button
            variant="accent"
            className="h-11 text-base"
            onClick={onDelete}
          >
            Tak, usuń
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
