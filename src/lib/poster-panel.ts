import { cn } from "@/lib/utils";

/** The frame and tint of a poster panel: red and loud once picked. */
export const posterPanel = (picked: boolean) =>
  cn(
    "overflow-hidden rounded-xl border-[5px] border-[var(--frame)] bg-[color-mix(in_oklab,var(--frame)_10%,var(--card))] text-center",
    picked
      ? "[--frame:var(--pulp-red)] [--other:var(--navy)]"
      : "[--frame:var(--navy)] [--other:var(--pulp-red)]",
  );
