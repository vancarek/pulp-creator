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
        "pulp-label mt-1 grid overflow-hidden rounded-full bg-[var(--frame)] px-5 py-1.5 text-chrome-foreground uppercase shadow-[0_4px_0_color-mix(in_oklab,var(--shade)_60%,black)] ring-4 ring-transparent transition-all [--shade:var(--frame)] group-hover:ring-card group-focus-visible:ring-card group-active:translate-y-1 group-active:shadow-none group-active:ring-card",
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
