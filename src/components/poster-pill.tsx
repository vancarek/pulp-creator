import { cn } from "@/lib/utils";

/**
 * The pill on a poster card. When `asked`, its word rolls up and the follow-up
 * question rolls in from below.
 */
export function PosterPill({
  action,
  followUp,
  asked,
  className,
}: {
  action: string;
  followUp?: string;
  asked: boolean;
  className?: string;
}) {
  const line =
    "col-start-1 row-start-1 motion-safe:transition motion-safe:duration-300";
  return (
    <span
      aria-live="polite"
      className={cn(
        "pulp-label mt-1 grid overflow-hidden rounded-full bg-[var(--frame)] px-5 py-1.5 text-chrome-foreground uppercase ring-4 ring-transparent group-hover:ring-[var(--other)] group-focus-visible:ring-[var(--other)] group-active:ring-[var(--other)]",
        className,
      )}
    >
      <span
        aria-hidden={asked}
        className={cn(line, asked && "-translate-y-full opacity-0")}
      >
        {action}
      </span>
      {followUp && (
        <span
          aria-hidden={!asked}
          className={cn(line, !asked && "translate-y-full opacity-0")}
        >
          {followUp}
        </span>
      )}
    </span>
  );
}
