import { ArrowLeftIcon } from "@phosphor-icons/react";
import { Link } from "react-router";

import { cn } from "@/lib/utils";

export function BackLink({
  to,
  label,
  atBottom = false,
}: {
  to: string;
  label: string;
  /** On a phone, pin it to the bottom of the screen, by the thumb. */
  atBottom?: boolean;
}) {
  return (
    <Link
      to={to}
      className={cn(
        "pulp-label inline-flex min-h-11 w-fit items-center gap-2 rounded-md text-navy uppercase outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 print:hidden",
        atBottom &&
          "max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-10 max-sm:box-content max-sm:w-auto max-sm:justify-center max-sm:rounded-none max-sm:border-t-[5px] max-sm:border-pulp-red max-sm:bg-chrome max-sm:py-1 max-sm:pb-[calc(0.25rem+env(safe-area-inset-bottom))] max-sm:text-lg max-sm:text-chrome-foreground",
      )}
    >
      <ArrowLeftIcon weight="bold" className="size-5" />
      {label}
    </Link>
  );
}
