import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** A sheet line: small bold label, then the handwritten-in value. */
export function LabeledValue({
  label,
  children,
  large = false,
}: {
  label: string;
  children: ReactNode;
  /** The investigator's own particulars, read at arm's length. */
  large?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col border-b border-navy/60 pb-1">
      <dt className={cn("pulp-label text-navy", large ? "text-lg" : "text-sm")}>
        {label}
      </dt>
      <dd className={cn("truncate font-bold", large && "text-2xl")}>
        {children || "—"}
      </dd>
    </div>
  );
}
