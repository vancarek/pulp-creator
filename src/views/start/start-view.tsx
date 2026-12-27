import {
  HourglassIcon,
  type Icon,
  MagnifyingGlassIcon,
} from "@phosphor-icons/react";
import { Link } from "react-router";

import { routes } from "@/app/routes";
import { SectionHeading } from "@/components/section-heading";
import { Sunburst } from "@/components/sunburst";
import { cn } from "@/lib/utils";

type Path = {
  to: string;
  year: string;
  title: string;
  /** The button's word. */
  action: string;
  Icon: Icon;
  /** The card's colour, and the other card's for the hover. */
  frame: string;
};

// The app's first question: convert a character from the 1920s, or start fresh.
const PATHS: Path[] = [
  {
    to: routes.investigators,
    year: "1920",
    title: "Weteran lat 20.",
    action: "Wracam",
    Icon: HourglassIcon,
    frame: "[--frame:var(--navy)] [--other:var(--pulp-red)]",
  },
  {
    to: routes.newCharacter,
    year: "1937",
    title: "Świeża krew",
    action: "Wkraczam",
    Icon: MagnifyingGlassIcon,
    frame: "[--frame:var(--pulp-red)] [--other:var(--navy)]",
  },
];

// The title's outline and the button's ring come with the rays, but leave only
// once the rays are back (their fade takes 400 ms).
const AFTER_RAYS =
  "motion-safe:delay-400 motion-safe:duration-200 group-hover:delay-0 group-focus-visible:delay-0 group-active:delay-0";

export function StartView() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <SectionHeading as="h1">Kim jesteś?</SectionHeading>
      <ul className="grid gap-4 sm:grid-cols-2">
        {PATHS.map((path) => (
          <li key={path.to} className="flex">
            <Link
              to={path.to}
              className={cn(
                "group flex w-full flex-col overflow-hidden rounded-xl border-2 border-[var(--frame)] bg-[color-mix(in_oklab,var(--frame)_10%,var(--card))] text-center shadow-[6px_6px_0_var(--frame)] outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                path.frame,
              )}
            >
              <span className="bg-[var(--frame)] py-0.5 font-display text-lg font-bold tracking-[0.3em] text-chrome-foreground italic">
                {path.year}
              </span>
              {/* A second, inner frame and the sheet's sunburst behind the badge. */}
              <span className="relative isolate m-1.5 flex flex-1 flex-col items-center gap-1.5 overflow-hidden rounded-lg border border-[var(--frame)] px-2 py-3 group-hover:bg-[var(--other)] group-focus-visible:bg-[var(--other)] group-active:bg-[var(--other)] motion-safe:transition-colors motion-safe:duration-400">
                <Sunburst
                  y={44}
                  className="fill-[color-mix(in_oklab,var(--frame)_14%,transparent)] group-hover:fill-[var(--frame)] group-focus-visible:fill-[var(--frame)] group-active:fill-[var(--frame)] motion-safe:transition-[fill] motion-safe:duration-400"
                />
                <span className="grid size-16 place-items-center rounded-full border-4 border-double border-[var(--frame)] bg-popover text-[var(--frame)] group-hover:border-solid group-hover:border-[var(--other)] group-hover:bg-[var(--frame)] group-hover:text-[var(--other)] group-focus-visible:border-solid group-focus-visible:border-[var(--other)] group-focus-visible:bg-[var(--frame)] group-focus-visible:text-[var(--other)] group-active:border-solid group-active:border-[var(--other)] group-active:bg-[var(--frame)] group-active:text-[var(--other)] motion-safe:transition-colors motion-safe:duration-400">
                  <path.Icon
                    weight="duotone"
                    className="size-9"
                    aria-hidden="true"
                  />
                </span>
                <h2
                  className={cn(
                    "pulp-heading text-3xl leading-none whitespace-nowrap text-[var(--frame)] [-webkit-text-stroke:6px_transparent] [paint-order:stroke_fill] [text-shadow:none] group-hover:[-webkit-text-stroke-color:var(--card)] group-focus-visible:[-webkit-text-stroke-color:var(--card)] group-active:[-webkit-text-stroke-color:var(--card)] motion-safe:transition-[-webkit-text-stroke-color]",
                    AFTER_RAYS,
                  )}
                >
                  {path.title}
                </h2>
                <span
                  className={cn(
                    "pulp-label mt-1 rounded-full bg-[var(--frame)] px-5 py-1.5 text-chrome-foreground uppercase ring-4 ring-transparent group-hover:ring-card group-focus-visible:ring-card group-active:ring-card motion-safe:transition-shadow",
                    AFTER_RAYS,
                  )}
                >
                  {path.action}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
