import { PlusIcon, TrashIcon } from "@phosphor-icons/react";

import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FIELD_VALUE } from "@/lib/field-value";
import { findSkill, SKILLS } from "@/lib/rules/skills";
import { skillValue } from "@/lib/sheet-skills";
import { cn } from "@/lib/utils";

import { TextField } from "./fields";
import type { FormWeapon, OptionalProps } from "./step-optional";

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

const BLANK: FormWeapon = {
  name: "",
  skillId: "walka-wrecz",
  damage: "",
  range: "",
  attacks: "",
  ammo: "",
  malfunction: "",
};

export function WeaponsCard({ value, card, onChange }: OptionalProps) {
  const { weapons } = value;
  const set = (weapons: FormWeapon[]) => onChange({ weapons });
  // Also the sheet's own: "Walka Wręcz (Boks)".
  const own = card.skills.filter(({ id }) => {
    const base = findSkill(id)?.id;
    return base !== id && WEAPON_SKILLS.some((s) => s.id === base);
  });
  const skills = [
    ...WEAPON_SKILLS,
    ...own.map((s) => ({ id: s.id, name: s.label ?? s.id })),
  ];

  return (
    <Card id="uzbrojenie" className="scroll-mt-20 [--frame:var(--navy)]">
      <SectionHeading band>Uzbrojenie</SectionHeading>
      <CardContent className="flex flex-col gap-4">
        {weapons.map((weapon, index) => {
          const change = (patch: Partial<FormWeapon>) =>
            set(weapons.map((w, i) => (i === index ? { ...w, ...patch } : w)));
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
                  value={weapon.skillId ?? ""}
                  onChange={(e) => change({ skillId: e.target.value })}
                >
                  {!weapon.skillId && (
                    <option value="">Jak na karcie: {weapon.skill}</option>
                  )}
                  {skills.map((s) => (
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
                onClick={() => set(weapons.filter((_, i) => i !== index))}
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
          onClick={() => set([...weapons, BLANK])}
        >
          <PlusIcon data-icon="inline-start" weight="bold" />
          Dodaj broń
        </Button>
      </CardContent>
    </Card>
  );
}
