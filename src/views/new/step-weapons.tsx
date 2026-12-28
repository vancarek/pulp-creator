import { PlusIcon, TrashIcon } from "@phosphor-icons/react";

import { Lead } from "@/components/lead";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FIELD_VALUE } from "@/lib/field-value";
import { type DraftWeapon, toCharacter } from "@/lib/new-character";
import { SKILLS } from "@/lib/rules/skills";
import { skillValue } from "@/lib/sheet-skills";
import { cn } from "@/lib/utils";

import { TextField } from "./fields";
import type { DraftStepProps } from "./step-props";

// What a weapon can be rolled with.
const WEAPON_SKILLS = SKILLS.filter((s) =>
  ["walka-wrecz", "bron-krotka", "bron-dluga", "bron-pm", "rzucanie"].includes(
    s.id,
  ),
);

const FIELDS = [
  ["damage", "Obrażenia"],
  ["range", "Zasięg"],
  ["attacks", "Ataki"],
  ["ammo", "Amunicja"],
  ["malfunction", "Zawodność"],
] as const;

const BLANK: DraftWeapon = {
  name: "",
  skillId: "walka-wrecz",
  damage: "",
  range: "",
  attacks: "",
  ammo: "",
  malfunction: "",
};

export function StepWeapons({ draft, dispatch }: DraftStepProps) {
  const card = toCharacter(draft);
  const set = (weapons: DraftWeapon[]) =>
    dispatch({ type: "patch", patch: { weapons } });

  return (
    <div className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-5xl">
      <Lead>
        Uzbrojenie jest <b>opcjonalne</b>: możesz je uzupełnić na sesji.
      </Lead>
      <Card className="[--frame:var(--navy)]">
        <SectionHeading band>Uzbrojenie</SectionHeading>
        <CardContent className="flex flex-col gap-4">
          {draft.weapons.map((weapon, index) => {
            const change = (patch: Partial<DraftWeapon>) =>
              set(
                draft.weapons.map((w, i) =>
                  i === index ? { ...w, ...patch } : w,
                ),
              );
            return (
              <fieldset
                // Rows have no identity of their own, and every input is held.
                key={index}
                aria-label={`Broń ${index + 1}`}
                className="grid grid-cols-2 gap-3 border-b-2 border-navy pb-4 lg:grid-cols-6"
              >
                <div className="col-span-2 lg:col-span-3">
                  <TextField
                    label="Broń"
                    value={weapon.name}
                    onValue={(name) => change({ name })}
                  />
                </div>
                <label className="col-span-2 flex flex-col gap-1 lg:col-span-3">
                  <span className="pulp-label text-lg leading-tight">
                    Umiejętność
                  </span>
                  <select
                    className={cn(
                      "h-11 w-full rounded-lg border-2 border-input bg-card px-3 text-base",
                      FIELD_VALUE,
                    )}
                    value={weapon.skillId}
                    onChange={(e) => change({ skillId: e.target.value })}
                  >
                    {WEAPON_SKILLS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}: {skillValue(card, s.id)}
                      </option>
                    ))}
                  </select>
                </label>
                {FIELDS.map(([field, label]) => (
                  <TextField
                    key={field}
                    label={label}
                    value={weapon[field]}
                    onValue={(value) => change({ [field]: value })}
                  />
                ))}
                <Button
                  variant="ghost"
                  className="self-end lg:h-11"
                  onClick={() =>
                    set(draft.weapons.filter((_, i) => i !== index))
                  }
                >
                  <TrashIcon data-icon="inline-start" weight="bold" />
                  Usuń
                </Button>
              </fieldset>
            );
          })}
          <Button
            variant="outline"
            className="h-11 w-full border-2 border-dashed border-navy text-navy"
            onClick={() => set([...draft.weapons, BLANK])}
          >
            <PlusIcon data-icon="inline-start" weight="bold" />
            Dodaj broń
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
