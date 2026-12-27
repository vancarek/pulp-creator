import { ArrowLeftIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { Link } from "react-router";

import { routes } from "@/app/routes";
import { cn } from "@/lib/utils";

/**
 * The sheet's bottom bar: what can be done with the sheet, and on a computer the
 * way back (a phone's browser has its own).
 */
export function SheetFooter({ children }: { children?: ReactNode }) {
  return (
    <div
      className={cn(
        "sticky bottom-0 z-10 -mx-4 -mb-[calc(2rem+env(safe-area-inset-bottom))] flex flex-wrap items-center gap-2 border-t-[5px] border-pulp-red bg-chrome px-3 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:justify-end print:hidden",
        // Nothing but the way back: no bar on a phone.
        !children && "max-sm:hidden",
      )}
    >
      <Link
        to={routes.investigators}
        className="pulp-label inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-md text-lg text-chrome-foreground uppercase outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring max-sm:hidden sm:mr-auto"
      >
        <ArrowLeftIcon weight="bold" className="size-6" aria-hidden="true" />
        Wróć
      </Link>
      {children}
    </div>
  );
}
