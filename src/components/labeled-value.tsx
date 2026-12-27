import type { ReactNode } from "react";

/** A sheet line: small bold label, then the handwritten-in value. */
export function LabeledValue({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col border-b border-navy/60 pb-1">
      <dt className="pulp-label text-sm text-navy">{label}</dt>
      <dd className="truncate font-bold">{children || "—"}</dd>
    </div>
  );
}
