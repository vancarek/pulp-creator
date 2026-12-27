import { Link } from "react-router";

import { buttonVariants } from "@/components/ui/button";

/** To the upgrade's step where something still missing on the sheet is picked. */
export function UpgradeLink({
  step,
  children,
}: {
  /** The step's number, from 1. */
  step: number;
  children: string;
}) {
  return (
    <Link
      to="edytuj"
      state={{ step }}
      className={buttonVariants({
        variant: "accent",
        className: "h-11 w-full text-lg print:hidden",
      })}
    >
      {children}
    </Link>
  );
}
