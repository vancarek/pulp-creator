import { CheckCircleIcon, XIcon } from "@phosphor-icons/react";

import { ArchetypeFacts } from "@/components/archetype-list";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { ArchetypeDef } from "@/lib/rules/archetypes";

/** The phone's way to the details the desktop shows beside the list. */
export function DetailsDialog({ archetype }: { archetype: ArchetypeDef }) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="link"
            className="pulp-label text-base text-navy uppercase underline lg:hidden"
            aria-label={`Szczegóły: ${archetype.name}`}
          />
        }
      >
        Szczegóły
      </DialogTrigger>
      <DialogContent>
        <div className="flex items-start justify-between gap-3">
          <DialogTitle className="pulp-heading text-2xl">
            {archetype.name}
          </DialogTitle>
          <DialogClose
            render={<Button variant="ghost" size="icon" aria-label="Zamknij" />}
          >
            <XIcon weight="bold" />
          </DialogClose>
        </div>
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto">
          <p className="text-lg leading-snug font-medium">
            {archetype.description}
          </p>
          <ArchetypeFacts archetype={archetype} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Picking it, or saying it's picked. */
export function PickButton({
  archetype,
  selected,
  onSelect,
}: {
  archetype: ArchetypeDef;
  selected: boolean;
  onSelect: () => void;
}) {
  return selected ? (
    <p className="pulp-label flex h-12 items-center justify-center gap-2 rounded-lg bg-navy text-xl text-chrome-foreground uppercase">
      <CheckCircleIcon aria-hidden weight="fill" className="size-6" />
      Wybrany
    </p>
  ) : (
    <Button
      variant="accent"
      className="h-12 w-full text-xl"
      aria-label={`Wybierz: ${archetype.name}`}
      onClick={onSelect}
    >
      Wybieram!
    </Button>
  );
}

/** The description, with the note about a choice of two. */
export function Description({ archetype }: { archetype: ArchetypeDef }) {
  return (
    <>
      <p className="text-lg leading-snug font-medium">
        {archetype.description}
      </p>
      {archetype.coreOptions.length > 1 && (
        <p className="pulp-label text-navy">
          Dwie cechy do wyboru: główną wskażesz w następnym kroku.
        </p>
      )}
    </>
  );
}

/** What the list of archetypes is given. */
export type ArchetypeListProps = {
  shown: ArchetypeDef[];
  chosen: string | undefined;
  onSelect: (archetype: ArchetypeDef) => void;
};
