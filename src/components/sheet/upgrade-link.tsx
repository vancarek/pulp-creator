import { Link } from "react-router";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** To the upgrade's step where something still missing on the sheet is picked. */
export function UpgradeLink({
  step,
  children,
  inline = false,
}: {
  /** The step's number, from 1. */
  step: number;
  children: string;
  /** In a field's place: no taller than a line, so the row keeps its height. */
  inline?: boolean;
}) {
  return (
    <Link
      to="edytuj"
      state={{ step }}
      className={buttonVariants({
        variant: "accent",
        className: cn(
          "w-full print:hidden",
          inline ? "h-6 rounded-md text-sm" : "h-11 text-lg",
        ),
      })}
    >
      {children}
    </Link>
  );
}
