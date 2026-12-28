import { ArrowLeftIcon } from "@phosphor-icons/react";
import { Link } from "react-router";

/**
 * The way back, on a computer only: a phone's browser has its own, by gesture
 * or button.
 */
export function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="pulp-label inline-flex min-h-11 w-fit items-center gap-2 rounded-md text-lg text-navy uppercase outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 max-sm:hidden print:hidden"
    >
      <ArrowLeftIcon weight="bold" className="size-6" aria-hidden="true" />
      {label}
    </Link>
  );
}
