import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** The lines beside a title; none where it leaves room only for a sliver. */
function SpeedLines({ end = false }: { end?: boolean }) {
  return (
    <span aria-hidden="true" className="@container flex-1">
      <span
        className={cn(
          "pulp-rule hidden @min-[1rem]:block",
          end && "pulp-rule-end",
        )}
      />
    </span>
  );
}

/** A section title as on the sheet: speed lines either side of slab small caps. */
export function SectionHeading({
  children,
  className,
  titleClassName,
  as: Tag = "h2",
  band = false,
  edit,
}: {
  children: ReactNode;
  className?: string;
  titleClassName?: string;
  as?: "h1" | "h2" | "h3";
  /** As a card's own header: a band across its top, tinted with its frame. */
  band?: boolean;
  /** An `EditLink`, in the band's top right corner. */
  edit?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "pulp-band flex items-center gap-3 print:break-after-avoid",
        band &&
          "pulp-marble -mt-4 bg-[color-mix(in_oklab,var(--frame)_22%,var(--card))] px-4 py-3",
        // As much room on the left, so the title stays in the middle; a phone
        // has none to spare.
        edit && "relative gap-2 pr-12 sm:pl-12 print:px-4",
        className,
      )}
    >
      <SpeedLines />
      <Tag
        className={cn(
          "pulp-title text-center text-2xl leading-none sm:text-3xl",
          titleClassName,
        )}
      >
        {children}
      </Tag>
      <SpeedLines end />
      {edit}
    </div>
  );
}
