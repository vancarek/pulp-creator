import { DropIcon, HourglassIcon, type Icon } from "@phosphor-icons/react";

import { routes } from "@/app/routes";
import { ChoiceList, ChoiceView } from "@/components/choice-view";
import { NAVY_FRAME, PosterCard, RED_FRAME } from "@/components/poster-card";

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
    <ChoiceView
      title="Kim jesteś?"
      prompt="Wybierz swoją drogę."
      about={[
        "Masz już postać z kampanii Zew Cthulhu albo stworzoną na tej stronie?",
        "Pod „Weteran lat 20.” już na Ciebie czeka.",
        "Tworzysz nową postać od zera? Wybierz „Świeża krew”.",
      ]}
    >
      <ChoiceList>
        {PATHS.map((path) => (
          <li key={path.to}>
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
      </ChoiceList>
    </ChoiceView>
  );
}
