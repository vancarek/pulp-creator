import { cn } from "@/lib/utils";

const RAYS = 24;
/** Far enough to reach the corners of any card. */
const RADIUS = 1000;

function point(turn: number) {
  const angle = turn * 2 * Math.PI;
  const x = Math.sin(angle) * RADIUS;
  const y = -Math.cos(angle) * RADIUS;
  return `${x.toFixed(1)} ${y.toFixed(1)}`;
}

// Every ray is as wide as the gap after it.
const PATH = Array.from(
  { length: RAYS },
  (_, i) => `M0 0L${point(i / RAYS)}L${point((i + 0.5) / RAYS)}Z`,
).join("");

/**
 * A sunburst behind its parent's content, centred at `x`, `y` (pixels or a percentage).
 * Drawn as SVG because a CSS conic gradient leaves jagged edges. The parent
 * needs `relative isolate overflow-hidden`; colour it with `fill-*`.
 */
export function Sunburst({
  x,
  y,
  className,
}: {
  x: number | string;
  y: number | string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 size-full",
        className,
      )}
    >
      <svg x={x} y={y} overflow="visible">
        <path d={PATH} className="pulp-spin" />
      </svg>
    </svg>
  );
}
