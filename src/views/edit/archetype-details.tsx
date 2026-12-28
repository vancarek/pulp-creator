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

/** Everything about an archetype, asked for from its poster. */
export function DetailsDialog({ archetype }: { archetype: ArchetypeDef }) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="link"
            className="pulp-label text-base text-navy uppercase underline"
            aria-label={`Szczegóły: ${archetype.name}`}
          />
        }
      >
        Szczegóły
      </DialogTrigger>
      {/* A phone gives it the whole screen, a computer a window. */}
      <DialogContent className="top-0 left-0 h-dvh max-h-none w-full max-w-none translate-x-0 translate-y-0 gap-0 rounded-none border-0 p-0 transition-transform duration-300 data-ending-style:translate-y-full data-starting-style:translate-y-full motion-reduce:transition-none lg:top-1/2 lg:left-1/2 lg:h-auto lg:max-h-[85dvh] lg:max-w-2xl lg:-translate-x-1/2 lg:-translate-y-1/2 lg:overflow-hidden lg:rounded-xl lg:data-ending-style:-translate-y-1/2 lg:data-ending-style:opacity-0 lg:data-starting-style:-translate-y-1/2 lg:data-starting-style:opacity-0">
        <div className="relative flex flex-col items-start gap-3 bg-navy pt-[calc(1.25rem+env(safe-area-inset-top))] pr-16 pb-5 pl-4">
          <DialogTitle className="pulp-halo font-display text-4xl leading-none font-black text-balance text-navy uppercase italic [--halo:var(--card)]">
            {archetype.name}
          </DialogTitle>
          <p className="pulp-label rounded-xl bg-navy px-3 py-1 text-chrome-foreground uppercase ring-4 ring-card">
            {coreNames(archetype)}
          </p>
          <DialogClose
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label="Zamknij szczegóły"
                className="absolute top-[calc(0.75rem+env(safe-area-inset-top))] right-2 text-card hover:bg-transparent hover:text-pulp-red"
              />
            }
          >
            <XIcon weight="bold" className="size-7" />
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
            render={<Button variant="accent" className="h-12 w-full text-lg" />}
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
