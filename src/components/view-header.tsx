import { ArrowLeftIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { Link } from "react-router";

import { SectionHeading } from "@/components/section-heading";
import { cn } from "@/lib/utils";

/** A sub-view's top: back to the sheet, then the view's title. */
export function ViewHeader({
  backTo,
  backLabel,
  backAtBottom = false,
  titleClassName,
  children,
}: {
  backTo: string;
  backLabel: string;
  /** On a phone, pin the way back to the bottom of the screen, by the thumb. */
  backAtBottom?: boolean;
  titleClassName?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      <Link
        to={backTo}
        className={cn(
          "pulp-label inline-flex min-h-11 w-fit items-center gap-2 rounded-md text-navy uppercase outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50",
          backAtBottom &&
            "max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-10 max-sm:box-content max-sm:w-auto max-sm:justify-center max-sm:rounded-none max-sm:border-t-4 max-sm:border-double max-sm:border-pulp-red max-sm:bg-chrome max-sm:py-1 max-sm:pb-[calc(0.25rem+env(safe-area-inset-bottom))] max-sm:text-lg max-sm:text-chrome-foreground",
        )}
      >
        <ArrowLeftIcon weight="bold" className="size-5" />
        {backLabel}
      </Link>
      <SectionHeading as="h1" titleClassName={titleClassName}>
        {children}
      </SectionHeading>
    </div>
  );
}
