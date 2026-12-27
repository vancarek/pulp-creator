import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import type { Character, Weapon } from "@/lib/character";
import { type DerivedStats, fifth, half } from "@/lib/rules/derived";
import { skillValue } from "@/lib/sheet-skills";

const HEADERS = [
  "Broń",
  "Zwykły",
  "Wymagający",
  "Ekstrem.",
  "Obrażenia",
  "Zasięg",
  "Ataki",
  "Amunicja",
  "Zawodność",
];

function CombatStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border-2 border-[var(--frame)] px-3 py-1">
      <span className="pulp-label text-center text-sm text-navy italic">
        {label}
      </span>
      <span className="font-display text-2xl font-bold">{value}</span>
    </div>
  );
}

export function CombatCard({
  character,
  derived,
}: {
  character: Character;
  derived: DerivedStats;
}) {
  // Every sheet starts with the unarmed row.
  const unarmed: Weapon = {
    name: "Nieuzbrojony",
    skill: skillValue(character, "walka-wrecz"),
    damage: "1K3 + MO",
    range: "–",
    attacks: "1",
    ammo: "–",
    malfunction: "–",
  };
  const weapons = [unarmed, ...character.weapons];

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1fr_auto]">
      <Card className="min-w-0 [--frame:var(--navy)]">
        <SectionHeading className="px-4">Uzbrojenie</SectionHeading>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[40rem] border-separate border-spacing-x-2 border-spacing-y-0 text-left">
            <thead>
              <tr>
                {HEADERS.map((header) => (
                  <th
                    key={header}
                    scope="col"
                    className="pulp-label px-1 pb-1 text-sm text-navy italic"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {weapons.map((weapon) => (
                <tr
                  key={weapon.name}
                  className="*:border-b *:border-navy/70 *:px-1 *:pt-1.5"
                >
                  <th scope="row" className="pulp-label">
                    {weapon.name}
                  </th>
                  <td>{weapon.skill}</td>
                  <td>{half(weapon.skill)}</td>
                  <td>{fifth(weapon.skill)}</td>
                  <td>{weapon.damage}</td>
                  <td>{weapon.range}</td>
                  <td>{weapon.attacks}</td>
                  <td>{weapon.ammo}</td>
                  <td>{weapon.malfunction}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
      <Card className="lg:w-52">
        <SectionHeading className="px-4">Walka</SectionHeading>
        <CardContent className="grid grid-cols-3 gap-2 lg:grid-cols-1">
          <CombatStat label="Modyfikator Obrażeń" value={derived.damageBonus} />
          <CombatStat label="Krzepa" value={String(derived.build)} />
          <CombatStat
            label="Unik"
            value={String(skillValue(character, "unik"))}
          />
        </CardContent>
      </Card>
    </div>
  );
}
