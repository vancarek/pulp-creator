import { useState } from "react";

import { Lead, LeadLine } from "@/components/lead";
import { PortraitUpload } from "@/components/sheet/portrait-upload";
import { Sunburst } from "@/components/sunburst";
import { Card } from "@/components/ui/card";
import { toEditorState } from "@/lib/new-character";

import { SelectField, TextField } from "./fields";
import { OccupationDialog } from "./occupation-dialog";
import type { DraftStepProps } from "./step-props";

const SEXES = ["Mężczyzna", "Kobieta"];

/**
 * The age in whole years. What is typed stays as it is until the field is left:
 * dropping the dot of "12.5" on the way would make it 125.
 */
function AgeField({
  age,
  onAge,
}: {
  age: number;
  onAge: (age: number) => void;
}) {
  const [typed, setTyped] = useState<string | null>(null);
  return (
    <TextField
      label="Wiek"
      inputMode="numeric"
      value={typed ?? (age || "")}
      onValue={(text) => {
        const kept = text.replace(/[^\d.,-]/g, "").replace(/^(\d{3})\d+/, "$1");
        setTyped(kept);
        onAge(Number(/^\d*/.exec(kept)![0]));
      }}
      onBlur={() => setTyped(null)}
    />
  );
}

export function StepIdentity({ draft, dispatch }: DraftStepProps) {
  const set = (patch: Partial<typeof draft>) =>
    dispatch({ type: "patch", patch });

  return (
    <div className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-5xl">
      <Lead>
        <LeadLine>
          Jest rok 1937. Świat pędzi ku katastrofie, a w mroku budzi się coś
          znacznie starszego niż wojna.
        </LeadLine>
        <LeadLine bold>Kim jesteś, zanim wciągnie cię ta historia?</LeadLine>
      </Lead>
      <Card className="gap-0 overflow-hidden py-0">
        <div className="bg-chrome py-1 text-center font-display text-xl font-bold tracking-[0.3em] text-chrome-foreground italic">
          1937
        </div>
        {/* On a computer the face stands beside the particulars. */}
        <div className="lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          {/* The "Nowy bohater" card's hover look, always on behind the face. */}
          <div className="relative isolate flex flex-col items-center overflow-hidden bg-navy p-4 lg:justify-center">
            <Sunburst x="50%" y="50%" className="fill-pulp-red" />
            <PortraitUpload
              optional
              character={toEditorState(draft).character}
              onChange={async (portrait) => set({ portrait })}
            />
          </div>
          <div className="grid grid-cols-2 content-start gap-3 p-4">
            <div className="col-span-2">
              <TextField
                label="Imię i nazwisko"
                value={draft.name}
                onValue={(name) => set({ name })}
              />
            </div>
            <div className="col-span-2 flex flex-col gap-1">
              <span className="pulp-label text-lg leading-tight">Profesja</span>
              <OccupationDialog
                value={draft.occupation}
                warning={
                  Object.values(draft.work).some(Boolean)
                    ? "Zmiana profesji cofnie rozdane punkty zawodowe."
                    : undefined
                }
                onPick={(occupation) => set({ occupation })}
              />
            </div>
            <AgeField age={draft.age} onAge={(age) => set({ age })} />
            <SelectField
              label="Płeć"
              placeholder="Wybierz"
              options={SEXES}
              value={draft.sex}
              onValue={(sex) => set({ sex })}
            />
            <div className="col-span-2">
              <TextField
                label="Miejsce zamieszkania"
                value={draft.residence}
                onValue={(residence) => set({ residence })}
              />
            </div>
            <div className="col-span-2">
              <TextField
                label="Miejsce urodzenia"
                value={draft.birthplace}
                onValue={(birthplace) => set({ birthplace })}
              />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
