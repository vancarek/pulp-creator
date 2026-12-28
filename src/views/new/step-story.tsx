import { Lead } from "@/components/lead";
import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import type { Draft } from "@/lib/new-character";

import { AreaField } from "./fields";
import type { DraftStepProps } from "./step-props";

const FIELDS: [keyof Draft["backstory"], string][] = [
  ["past", "Co robisz od 1921 roku?"],
  ["description", "Opis postaci"],
  ["ideology", "Ideologia/Przekonania"],
  ["significantPeople", "Ważne osoby"],
  ["meaningfulLocations", "Znaczące miejsca"],
  ["treasuredPossessions", "Rzeczy osobiste"],
  ["traits", "Przymioty"],
  ["injuries", "Urazy/Blizny"],
  ["phobias", "Fobie/Manie"],
  ["arcaneTomes", "Tajemne księgi, zaklęcia i artefakty"],
  ["encounters", "Spotkania z dziwnymi istotami"],
];

export function StepStory({ draft, dispatch }: DraftStepProps) {
  return (
    <div className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-5xl">
      <Lead>
        Historia jest <b>opcjonalna</b>: wypełnij, ile chcesz.
      </Lead>
      <Card>
        <SectionHeading band>Historia Bohatera</SectionHeading>
        {/* Two columns, as on the sheet; the new hero's own question first. */}
        <CardContent className="grid gap-3 md:grid-cols-2 md:[&>:first-child]:col-span-2">
          {FIELDS.map(([field, label]) => (
            <AreaField
              key={field}
              label={label}
              value={draft.backstory[field]}
              onValue={(value) =>
                dispatch({
                  type: "patch",
                  patch: {
                    backstory: { ...draft.backstory, [field]: value },
                  },
                })
              }
            />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
