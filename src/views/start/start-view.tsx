import {
  ArrowRightIcon,
  MagnifyingGlassIcon,
  SparkleIcon,
  type Icon,
} from "@phosphor-icons/react";
import { Link } from "react-router";

import { routes } from "@/app/routes";
import { SectionHeading } from "@/components/section-heading";
import { cn } from "@/lib/utils";

type Path = {
  to: string;
  year: string;
  title: string;
  text: string;
  Icon: Icon;
  /** The card's colour, as the sheet frames its sections. */
  frame: string;
};

// The app's first question: convert a character from the 1920s, or start fresh.
const PATHS: Path[] = [
  {
    to: routes.investigators,
    year: "1920",
    title: "Weteran lat 20.",
    text: "Przenoszę swoją postać do Pulp.",
    Icon: MagnifyingGlassIcon,
    frame: "[--frame:var(--pulp-red)]",
  },
  {
    to: routes.newCharacter,
    year: "1937",
    title: "Świeża krew",
    text: "Tworzę nową postać od zera.",
    Icon: SparkleIcon,
    frame: "[--frame:var(--navy)]",
  },
];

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
                "group flex w-full flex-col overflow-hidden rounded-xl border-2 border-[var(--frame)] bg-card text-center shadow-[6px_6px_0_var(--frame)] transition outline-none hover:-translate-y-1 hover:shadow-[8px_10px_0_var(--frame)] focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-0.5 active:shadow-[2px_2px_0_var(--frame)]",
                path.frame,
              )}
            >
              <span className="bg-[var(--frame)] py-0.5 font-display text-lg font-bold tracking-[0.3em] text-chrome-foreground italic">
                {path.year}
              </span>
              {/* A second, inner frame and the sheet's sunburst behind the badge. */}
              <span className="m-1.5 flex flex-1 flex-col items-center gap-1.5 overflow-hidden rounded-lg border border-[var(--frame)] bg-[repeating-conic-gradient(from_0deg_at_50%_2.75rem,var(--rays)_0deg_6deg,transparent_6deg_14deg)] px-2 py-3">
                <span className="grid size-16 place-items-center rounded-full border-4 border-double border-[var(--frame)] bg-popover text-[var(--frame)] transition-transform group-hover:scale-110 group-hover:-rotate-6">
                  <path.Icon
                    weight="duotone"
                    className="size-9"
                    aria-hidden="true"
                  />
                </span>
                <h2 className="pulp-heading text-3xl leading-none whitespace-nowrap">
                  {path.title}
                </h2>
                <span className="rounded bg-card px-2 text-lg whitespace-nowrap">
                  {path.text}
                </span>
                <span className="pulp-label mt-1 inline-flex items-center gap-2 rounded-full bg-[var(--frame)] px-5 py-1.5 text-chrome-foreground uppercase">
                  Wybieram
                  <ArrowRightIcon
                    weight="bold"
                    className="transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
