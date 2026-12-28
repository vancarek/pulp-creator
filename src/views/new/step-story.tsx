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
    <div className="flex flex-col gap-4">
      <Lead>
        Historia jest <b>opcjonalna</b>: wypełnij, ile chcesz.
      </Lead>
      <Card>
        <SectionHeading band>Historia Bohatera</SectionHeading>
        <CardContent className="flex flex-col gap-3">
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
