import { XIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { DialogClose, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/** A dialog's navy head: its title and the way out. */
export function DialogBar({
  title,
  className,
}: {
  title: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 bg-navy py-2 pr-2 pl-4",
        className,
      )}
    >
      <DialogTitle className="pulp-halo font-display text-2xl leading-none font-black text-navy uppercase italic [--halo:var(--card)]">
        {title}
      </DialogTitle>
      <DialogClose
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Zamknij"
            className="text-card hover:bg-transparent hover:text-pulp-red"
          />
        }
      >
        <XIcon weight="bold" className="size-6" />
      </DialogClose>
    </div>
  );
}
