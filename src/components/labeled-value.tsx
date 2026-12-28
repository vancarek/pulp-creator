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
  /** The investigator's own words and particulars, read at arm's length. */
  large?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col border-b border-navy/60 pb-1 print:break-inside-avoid">
      <dt className={cn("pulp-label text-navy", large ? "text-lg" : "text-sm")}>
        {label}
      </dt>
      <dd // The large ones are read in full: a story runs to several lines.
        className={cn(
          "font-bold",
          large ? "text-2xl wrap-anywhere whitespace-pre-line" : "truncate",
        )}
      >
        {children || "—"}
      </dd>
    </div>
  );
}
