import { Lead } from "@/components/lead";
import { PortraitUpload } from "@/components/sheet/portrait-upload";
import { Card } from "@/components/ui/card";
import { toEditorState } from "@/lib/new-character";
import { ARCHETYPES } from "@/lib/rules/archetypes";

import { SpecializationDialog } from "../edit/specialization-dialog";
import { TextField } from "./fields";
import type { DraftStepProps } from "./step-props";

// The archetype comes later, so every occupation any of them names is offered.
const OCCUPATIONS = [...new Set(ARCHETYPES.flatMap((a) => a.occupations))].sort(
  (a, b) => a.localeCompare(b, "pl"),
);

export function StepIdentity({ draft, dispatch }: DraftStepProps) {
  const set = (patch: Partial<typeof draft>) =>
    dispatch({ type: "patch", patch });

  return (
    <div className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-5xl">
      <Lead>
        Zacznij od góry karty: <b>kim jesteś</b> w 1937 roku.
      </Lead>
      <Card className="gap-0 overflow-hidden py-0">
        <div className="bg-chrome py-1 text-center font-display text-xl font-bold tracking-[0.3em] text-chrome-foreground italic">
          1937
        </div>
        {/* On a computer the face stands beside the particulars. */}
        <div className="lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="flex flex-col items-center gap-2 bg-pulp-red p-4 lg:justify-center">
            <PortraitUpload
              character={toEditorState(draft).character}
              onChange={async (portrait) => set({ portrait })}
            />
            <p className="pulp-label text-card">Portret (opcjonalnie)</p>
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
              label="Wiek"
              inputMode="numeric"
              value={draft.age || ""}
              onValue={(age) =>
                set({ age: Number(age.replace(/\D/g, "").slice(0, 3)) })
              }
            />
            <TextField
              label="Płeć"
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
