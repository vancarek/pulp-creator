import { PencilSimpleIcon } from "@phosphor-icons/react";
import { Link } from "react-router";

import { buttonVariants } from "@/components/ui/button";
import type { SheetPart } from "@/lib/edit-target";
import { cn } from "@/lib/utils";

/** To the upgrade's step where something still missing on the sheet is picked. */
export function UpgradeLink({
  part,
  children,
  inline = false,
}: {
  part: SheetPart;
  children: string;
  /** In a field's place: no taller than a line, so the row keeps its height. */
  inline?: boolean;
}) {
  return (
    <Link
      to="edytuj"
      state={{ edit: { part } }}
      className={buttonVariants({
        variant: "accent",
        className: cn(
          "w-full print:hidden",
          inline ? "h-6 rounded-md text-sm" : "h-11 text-lg",
        ),
      })}
    >
      {children}
      {inline && <PencilSimpleIcon weight="bold" aria-hidden="true" />}
    </Link>
  );
}
