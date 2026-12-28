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
  return <p className={cn(LEAD_TEXT, "py-3", className)}>{children}</p>;
}
