import { DropIcon, HourglassIcon, type Icon } from "@phosphor-icons/react";

import { routes } from "@/app/routes";
import { Lead, LeadLine } from "@/components/lead";
import { NAVY_FRAME, PosterCard, RED_FRAME } from "@/components/poster-card";
import { SectionHeading } from "@/components/section-heading";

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
    action: "Wracam!",
    Icon: HourglassIcon,
    frame: NAVY_FRAME,
  },
  {
    to: routes.newCharacter,
    year: "1937",
    title: "Świeża krew",
    action: "Wkraczam!",
    Icon: DropIcon,
    frame: RED_FRAME,
  },
];

export function StartView() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4 lg:max-w-none">
      <SectionHeading
        as="h1"
        titleClassName="text-4xl whitespace-nowrap sm:text-5xl"
      >
        Kim jesteś?
      </SectionHeading>
      <Lead className="sm:mx-auto sm:max-w-2xl lg:max-w-none">
        <LeadLine>
          Masz już postać z kampanii Zew Cthulhu albo stworzoną na tej stronie?
          Pod „Weteran lat 20.” już na Ciebie czeka.
        </LeadLine>
        <LeadLine>
          Tworzysz nową postać od zera? Wybierz „Świeża krew”.
        </LeadLine>
      </Lead>
      <ul className="grid gap-4 sm:grid-cols-2">
        {PATHS.map((path) => (
          <li key={path.to} className="flex">
            <PosterCard
              to={path.to}
              frame={path.frame}
              year={path.year}
              title={path.title}
              action={path.action}
              medallionClassName="size-16"
              medallion={
                <path.Icon
                  weight="duotone"
                  className="size-9"
                  aria-hidden="true"
                />
              }
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
