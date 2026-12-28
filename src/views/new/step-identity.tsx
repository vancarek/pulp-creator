import { Lead } from "@/components/lead";
import { PortraitUpload } from "@/components/sheet/portrait-upload";
import { Sunburst } from "@/components/sunburst";
import { Card } from "@/components/ui/card";
import { toEditorState } from "@/lib/new-character";
import { ARCHETYPES } from "@/lib/rules/archetypes";

import { SpecializationDialog } from "../edit/specialization-dialog";
import { SelectField, TextField } from "./fields";
import type { DraftStepProps } from "./step-props";

// The archetype comes later, so every occupation any of them names is offered.
const OCCUPATIONS = [...new Set(ARCHETYPES.flatMap((a) => a.occupations))].sort(
  (a, b) => a.localeCompare(b, "pl"),
);

const SEXES = ["Mężczyzna", "Kobieta"];

// What's written on the card looks like the occupation picked from its button.
const VALUE =
  "font-display font-bold tracking-wide text-navy uppercase data-placeholder:text-navy";

export function StepIdentity({ draft, dispatch }: DraftStepProps) {
  const set = (patch: Partial<typeof draft>) =>
    dispatch({ type: "patch", patch });

  return (
    <div className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-5xl">
      <Lead>
        Jest rok 1937. Świat pędzi ku katastrofie, a w mroku budzi się coś
        znacznie starszego niż wojna. <b>Kim jesteś</b>, zanim wciągnie cię ta
        historia?
      </Lead>
      <Card className="gap-0 overflow-hidden py-0">
        <div className="bg-chrome py-1 text-center font-display text-xl font-bold tracking-[0.3em] text-chrome-foreground italic">
          1937
        </div>
        {/* On a computer the face stands beside the particulars. */}
        <div className="lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          {/* The "Świeża krew" card's hover look, always on behind the face. */}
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
                className={VALUE}
                label="Imię i nazwisko"
                value={draft.name}
                onValue={(name) => set({ name })}
              />
            </div>
            <div className="col-span-2 flex flex-col gap-1">
              <span className="pulp-label text-lg leading-tight">Profesja</span>
              <SpecializationDialog
                field
                label={draft.occupation || "Wybierz profesję"}
                title="Profesja"
                otherLabel="Inna profesja"
                options={OCCUPATIONS.map((name) => ({ name, value: null }))}
                onPick={(occupation) => set({ occupation })}
              />
            </div>
            <TextField
              className={VALUE}
              label="Wiek"
              inputMode="numeric"
              value={draft.age || ""}
              onValue={(age) =>
                set({ age: Number(age.replace(/\D/g, "").slice(0, 3)) })
              }
            />
            <SelectField
              className={VALUE}
              label="Płeć"
              placeholder="Wybierz"
              options={SEXES}
              value={draft.sex}
              onValue={(sex) => set({ sex })}
            />
            <div className="col-span-2">
              <TextField
                className={VALUE}
                label="Miejsce zamieszkania"
                value={draft.residence}
                onValue={(residence) => set({ residence })}
              />
            </div>
            <div className="col-span-2">
              <TextField
                className={VALUE}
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
