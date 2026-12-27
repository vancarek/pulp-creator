import { Link } from "react-router";

import { routes } from "@/app/routes";
import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";

// The app's first question: convert a character from the 1920s, or start fresh.
const PATHS = [
  {
    to: routes.investigators,
    title: "Weterani lat 20.",
    text: "Mity to dla mnie nie nowość: mam postać z Zewu Cthulhu i przenoszę ją do Pulp.",
  },
  {
    to: routes.newCharacter,
    title: "Świeża krew",
    text: "Zaczynam od zera: tworzę nową postać.",
  },
];

export function StartView() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <SectionHeading as="h1">Kim jesteś?</SectionHeading>
      <ul className="grid gap-3 sm:grid-cols-2">
        {PATHS.map((path) => (
          <li key={path.to} className="flex">
            <Link
              to={path.to}
              className="flex w-full rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Card className="w-full text-center transition-transform hover:-translate-y-0.5">
                <CardContent className="flex flex-col gap-2 py-4">
                  <h2 className="pulp-heading text-3xl">{path.title}</h2>
                  <p className="text-lg text-muted-foreground">{path.text}</p>
                </CardContent>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
