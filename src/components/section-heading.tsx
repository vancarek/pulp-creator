import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** A section title as on the sheet: speed lines either side of slab small caps. */
export function SectionHeading({
  children,
  className,
  titleClassName,
  as: Tag = "h2",
  band = false,
}: {
  children: ReactNode;
  className?: string;
  titleClassName?: string;
  as?: "h1" | "h2" | "h3";
  /** As a card's own header: a band across its top, tinted with its frame. */
  band?: boolean;
}) {
  return (
    <div
      className={cn(
        "pulp-band flex items-center gap-3",
        band &&
          "pulp-marble -mt-4 bg-[color-mix(in_oklab,var(--frame)_22%,var(--card))] px-4 py-3",
        className,
      )}
    >
      <span aria-hidden="true" className="pulp-rule flex-1" />
      <Tag
        className={cn(
          "pulp-title text-center text-2xl leading-none sm:text-3xl",
          titleClassName,
        )}
      >
        {children}
      </Tag>
      <span aria-hidden="true" className="pulp-rule flex-1" />
    </div>
  );
}
