import { PencilSimpleIcon } from "@phosphor-icons/react";
import { Link } from "react-router";

import type { EditTarget } from "@/lib/edit-target";
import { cn } from "@/lib/utils";

/** The pencil in a section's header: to the creator's step that changes it. */
export function EditLink({
  of,
  className,
  ...edit
}: EditTarget & {
  /** The section's title, for those who can't see where the pencil is. */
  of: string;
  className?: string;
}) {
  return (
    <Link
      to="edytuj"
      state={{ edit }}
      aria-label={`Edytuj: ${of}`}
      // Larger for a finger than it looks.
      className={cn(
        "absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-[var(--frame)] outline-none after:absolute after:-inset-1 hover:bg-[var(--frame)] hover:text-card focus-visible:ring-3 focus-visible:ring-ring print:hidden",
        className,
      )}
    >
      <PencilSimpleIcon weight="bold" className="size-6" aria-hidden="true" />
    </Link>
  );
}
