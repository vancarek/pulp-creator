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
import { coreNames } from "@/lib/rules/core-names";
import { cn } from "@/lib/utils";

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
      {/* The whole screen, sliding up from the foot of it. */}
      <DialogContent className="top-0 left-0 h-dvh max-h-none w-full max-w-none translate-x-0 translate-y-0 gap-0 rounded-none border-0 p-0 transition-transform duration-300 data-ending-style:translate-y-full data-starting-style:translate-y-full motion-reduce:transition-none">
        <div className="relative flex flex-col items-center gap-3 bg-navy px-16 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-5 text-center">
          <DialogTitle className="pulp-halo font-display text-4xl leading-none font-black text-balance text-navy uppercase italic [--halo:var(--card)]">
            {archetype.name}
          </DialogTitle>
          <p className="pulp-label rounded-xl bg-navy px-3 py-1 text-chrome-foreground uppercase ring-4 ring-card">
            {coreNames(archetype)}
          </p>
          <DialogClose
            render={
              <Button
                size="icon"
                aria-label="Zamknij szczegóły"
                className="absolute top-[calc(0.75rem+env(safe-area-inset-top))] right-3 bg-card text-navy hover:bg-pulp-red hover:text-chrome-foreground"
              />
            }
          >
            <XIcon weight="bold" />
          </DialogClose>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
          <p className="text-lg leading-snug font-medium">
            {archetype.description}
          </p>
          <ArchetypeFacts archetype={archetype} />
        </div>
        <div className="border-t-[5px] border-pulp-red bg-chrome px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
          <DialogClose
            render={
              <Button
                variant="outline"
                className="h-12 w-full border-2 border-chrome-foreground bg-transparent text-lg text-chrome-foreground hover:bg-white/10 hover:text-chrome-foreground"
              />
            }
          >
            Zamknij
          </DialogClose>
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
  className,
}: {
  archetype: ArchetypeDef;
  selected: boolean;
  onSelect: () => void;
  className?: string;
}) {
  return selected ? (
    <p
      className={cn(
        "pulp-label flex h-12 items-center justify-center gap-2 rounded-lg bg-navy text-xl text-chrome-foreground uppercase",
        className,
      )}
    >
      <CheckCircleIcon aria-hidden weight="fill" className="size-6" />
      Wybrany
    </p>
  ) : (
    <Button
      variant="accent"
      className={cn("h-12 w-full text-xl", className)}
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
          Ten archetyp ma dwie cechy do wyboru: główną wskażesz w następnym
          kroku.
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
