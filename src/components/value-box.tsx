import { cn } from "@/lib/utils";
import { VALUE_BOX } from "@/lib/value-box";

/** A value's box on the sheet: just the full value. */
export function ValueBox({
  value,
  size = "md",
  className,
}: {
  value: number;
  size?: "md" | "lg";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-grid place-items-center",
        VALUE_BOX[size],
        className,
      )}
    >
      {value}
    </span>
  );
}
