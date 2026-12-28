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

/** A weapon's values, in the order of HEADERS after its name. */
function weaponValues(weapon: Weapon) {
  return [
    weapon.skill,
    half(weapon.skill),
    fifth(weapon.skill),
    weapon.damage,
    weapon.range,
    weapon.attacks,
    weapon.ammo,
    weapon.malfunction,
  ];
}

function CombatStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center justify-end gap-1">
      <span className="pulp-label text-center text-sm leading-tight text-navy italic">
        {label}
      </span>
      <span className="grid min-h-14 w-full place-items-center rounded-3xl border-2 border-[var(--frame)] px-3 font-display text-3xl font-bold">
        {value}
      </span>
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
  const { weapons } = character;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1fr_auto]">
      <Card className="min-w-0 [--frame:var(--navy)]">
        <SectionHeading band>Uzbrojenie</SectionHeading>
        {weapons.length > 0 && (
          <>
            {/* Nine columns don't fit a phone: there each weapon is its own block. */}
            <CardContent className="flex flex-col gap-3 sm:hidden print:hidden">
              {weapons.map((weapon) => (
                <div key={weapon.name + weapon.damage}>
                  <h3 className="pulp-label border-b border-navy/70 text-lg">
                    {weapon.name}
                  </h3>
                  <dl className="grid grid-cols-3 gap-x-2 gap-y-1 pt-1 tabular-nums">
                    {weaponValues(weapon).map((value, i) => (
                      <div key={HEADERS[i + 1]}>
                        <dt className="pulp-label text-sm text-navy italic">
                          {HEADERS[i + 1]}
                        </dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </CardContent>
            <CardContent className="overflow-x-auto max-sm:hidden print:block">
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
                      {weaponValues(weapon).map((value, i) => (
                        <td key={HEADERS[i + 1]}>{value}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </>
        )}
        {weapons.length === 0 && (
          <p className="pulp-label px-4 text-center text-xl text-navy">
            Uzbrojenie uzupełnimy na sesji.
          </p>
        )}
      </Card>
      <Card className="lg:w-52">
        <SectionHeading band>Walka</SectionHeading>
        <CardContent className="grid grid-cols-2 items-stretch gap-2 lg:grid-cols-1">
          {/* The long name has a row to itself. */}
          <div className="col-span-2 lg:col-span-1">
            <CombatStat
              label="Modyfikator Obrażeń"
              value={derived.damageBonus}
            />
          </div>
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
