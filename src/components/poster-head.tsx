import { Sunburst } from "@/components/sunburst";
import { cn } from "@/lib/utils";

/**
 * The top of a poster panel: a title and a pill over a sunburst. Needs
 * `posterPanel` around it. Spans only, so it can sit inside a button.
 */
export function PosterHead({
  picked,
  title,
  pill,
  as: Title = "span",
}: {
  picked: boolean;
  title: string;
  pill?: string;
  as?: "h2" | "h3" | "span";
}) {
  return (
    <span
      className={cn(
        "relative isolate flex flex-col items-center gap-3 overflow-hidden px-3 py-4",
        picked && "bg-[var(--other)]",
      )}
    >
      <Sunburst
        x="50%"
        y="50%"
        className={
          picked
            ? "fill-[var(--frame)]"
            : "fill-[color-mix(in_oklab,var(--frame)_14%,transparent)]"
        }
      />
      <Title
        className={cn(
          "pulp-heading pulp-halo block text-4xl leading-none text-balance text-[var(--frame)]",
          picked && "[--halo:var(--card)]",
        )}
      >
        {title}
      </Title>
      {pill && (
        <span className="pulp-label rounded-xl bg-navy px-3 py-1 text-chrome-foreground uppercase">
          {pill}
        </span>
      )}
    </span>
  );
}
