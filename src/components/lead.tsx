import type { ReactNode } from "react";

import { LEAD_TEXT } from "@/lib/lead-text";
import { cn } from "@/lib/utils";

/** What a view or a step is about, said above it. */
export function Lead({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn(LEAD_TEXT, "py-3 leading-tight", className)}>{children}</p>
  );
}

/** A sentence on a line of its own; the one that matters is bold, whole. */
export function LeadLine({
  children,
  bold = false,
}: {
  children: ReactNode;
  bold?: boolean;
}) {
  return (
    <span
      className={cn("block text-balance wrap-anywhere", bold && "font-bold")}
    >
      {children}
    </span>
  );
}
