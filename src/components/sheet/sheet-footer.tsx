import { ArrowLeftIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { Link } from "react-router";

import { routes } from "@/app/routes";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * What can be done with the sheet, and the way back. On a phone a bar at the
 * foot (its browser has its own way back); on a computer one line above the
 * sheet.
 */
export function SheetFooter({
  children,
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "sticky bottom-0 z-10 full-bleed -mb-[calc(2rem+env(safe-area-inset-bottom))] flex flex-wrap items-center gap-2 border-t-[5px] border-pulp-red bg-chrome py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:justify-end print:hidden",
        // Nothing but the way back: no bar on a phone.
        !children && "max-sm:hidden",
        className,
      )}
    >
      <BackLink />
      {children}
    </div>
  );
}

/** The same line for a computer, where it opens the sheet: buttons on paper. */
export function SheetToolbar({ children }: { children?: ReactNode }) {
  return (
    <div className="hidden items-center justify-end gap-2 lg:flex print:hidden">
      <Link
        to={routes.investigators}
        className={buttonVariants({ className: "mr-auto h-12 px-5" })}
      >
        <ArrowLeftIcon weight="bold" aria-hidden="true" />
        Wróć
      </Link>
      {children}
    </div>
  );
}

function BackLink() {
  return (
    <Link
      to={routes.investigators}
      className="pulp-label inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-md text-lg text-chrome-foreground uppercase outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring max-sm:hidden sm:mr-auto"
    >
      <ArrowLeftIcon weight="bold" className="size-6" aria-hidden="true" />
      Wróć
    </Link>
  );
}
