import {
  ArrowCounterClockwiseIcon,
  PlusIcon,
  TrashIcon,
} from "@phosphor-icons/react";

import { Lead } from "@/components/lead";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ValueBox } from "@/components/value-box";
import { pointsLeft, sheetValue } from "@/lib/character-editor";
import { ARCHETYPE_POINTS, specializationId } from "@/lib/conversion";
import { findArchetype } from "@/lib/rules/archetypes";
import { findSkill, skillBase, SKILLS } from "@/lib/rules/skills";
import {
  PLAIN_FOR_ALL,
  specializationChoices,
  SPECIALIZATIONS,
} from "@/lib/rules/specializations";
import { cn } from "@/lib/utils";

import type { StepProps } from "./editor-props";
import { PointsLeft } from "./points-left";
import { SpecializationDialog } from "./specialization-dialog";

export function StepBonus({ state, dispatch }: StepProps) {
  const archetype = findArchetype(state.character.archetypeId);
  const left = pointsLeft(state);
  // The archetype's own skills; a specialization counts as its base skill.
  const allowed = archetype?.skills.length ? new Set(archetype.skills) : null;
  const { talentIds } = state.character;
  // A talent may bring a skill of its own: one of its kind, no more.
  const given = SKILLS.filter((s) => s.talent && talentIds.includes(s.talent));
  for (const skill of given) allowed?.add(skill.id);
  const choices = [
    ...(archetype ? specializationChoices(archetype) : []),
    ...given
      .filter((skill) => !state.extra.some((s) => s.id.startsWith(skill.id)))
      .map((skill) => ({ baseId: skill.id, any: true, fixed: [] })),
  ];
  const { characteristics } = state.character;
  const total = (id: string) => sheetValue(state, id) + (state.bonus[id] ?? 0);

  /** What the list offers: the usual names and whatever the card has. */
  function options(baseId: string) {
    const skill = findSkill(baseId)?.name ?? baseId;
    const own = state.extra
      .filter((s) => findSkill(s.id)?.id === baseId)
      .map((s) => ({
        id: s.id,
        name: (s.label ?? s.id).replace(`${skill} (`, "").replace(/\)$/, ""),
      }));
    const usual = SPECIALIZATIONS[baseId].names.map((name) => ({
      id: specializationId(baseId, name),
      name,
    }));
    return [
      ...usual,
      ...own.filter((s) => !usual.some((u) => u.id === s.id)),
    ].map(({ id, name }) => ({
      id,
      name,
      value: own.some((s) => s.id === id) ? total(id) : null,
    }));
  }

  function pick(baseId: string, name: string) {
    const id = specializationId(baseId, name);
    if (!state.extra.some((s) => s.id === id)) {
      addSpecialization(baseId, name);
      return;
    }
    // There already: show it, once the list is out of the way.
    setTimeout(() => {
      document
        .getElementById(`skill-${id}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 350);
  }

  const rows = [
    ...SKILLS.filter(
      // A bare "Nauka" is not a skill to raise, unless the card has it so.
      (s) =>
        (!allowed && !s.talent) ||
        !s.specialization ||
        s.id === PLAIN_FOR_ALL ||
        state.values[s.id] !== undefined ||
        state.bonus[s.id],
    ).map((s) => ({ id: s.id, name: s.name })),
    ...state.extra.map((s) => ({ id: s.id, name: s.label ?? s.id })),
  ]
    .filter((s) => !allowed || allowed.has(findSkill(s.id)?.id ?? s.id))
    .map((s) => ({ ...s, group: findSkill(s.id)?.name ?? s.name, add: null }));
  // After a skill's specializations, the way to another one.
  const adders = choices.map((add) => {
    const name = findSkill(add.baseId)?.name ?? add.baseId;
    return { id: `add-${add.baseId}`, name, group: name, add };
  });
  const skills = [...rows, ...adders].sort(
    (a, b) =>
      a.group.localeCompare(b.group, "pl") ||
      Number(!!a.add) - Number(!!b.add) ||
      a.name.localeCompare(b.name, "pl"),
  );

  function addSpecialization(baseId: string, name: string) {
    const def = findSkill(baseId);
    if (!def) return;
    const value = skillBase(def, characteristics);
    dispatch({ type: "addSpecialization", baseId, name, value });
  }

  return (
    <div className="flex flex-col gap-4">
      <Lead>
        Archetyp daje Ci <b>{ARCHETYPE_POINTS} punktów</b> na przypisane do
        niego umiejętności. Dodajesz je do tego, co już masz na karcie.
        {given.length > 0 &&
          ` Możesz je też dać na: ${given.map((s) => s.name).join(", ")}.`}
        {!allowed && " Wybierz archetyp, żeby zobaczyć jego umiejętności."}
      </Lead>
      <PointsLeft left={left} />
      {/* Every skill's points at once; in sight even with nothing to take back. */}
      <Button
        variant="outline"
        className="h-11 self-center text-base"
        disabled={left === ARCHETYPE_POINTS}
        onClick={() => dispatch({ type: "clear", part: "bonus" })}
      >
        <ArrowCounterClockwiseIcon data-icon="inline-start" weight="bold" />
        Resetuj punkty
      </Button>
      {/* The rows reach the frame, so the card adds no room of its own. */}
      <Card className="gap-0 pb-0 [--frame:var(--navy)]">
        <SectionHeading band>Umiejętności</SectionHeading>
        <CardContent className="px-0">
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((skill) => {
              if (skill.add) {
                const { baseId, any, fixed } = skill.add;
                const taken = (name: string) =>
                  state.extra.some(
                    (s) => s.id === specializationId(baseId, name),
                  );
                const offered = any ? SPECIALIZATIONS[baseId] : null;
                const missing = fixed.filter((name) => !taken(name));
                if (!any && !missing.length) return null;
                return (
                  <li
                    key={skill.id}
                    className="flex flex-col gap-2 px-4 py-4 even:bg-navy/10"
                  >
                    <p className="pulp-label text-lg leading-tight">
                      {skill.name}
                    </p>
                    {offered && (
                      <SpecializationDialog
                        label={offered.add}
                        title={skill.name}
                        options={options(baseId)}
                        onPick={(name) => pick(baseId, name)}
                      />
                    )}
                    {/* The book names this one: nothing to choose. */}
                    {missing.map((name) => (
                      <Button
                        key={name}
                        variant="outline"
                        className="w-full border-2 border-dashed border-navy text-navy"
                        onClick={() => addSpecialization(baseId, name)}
                      >
                        <PlusIcon data-icon="inline-start" weight="bold" />
                        Dodaj: {name}
                      </Button>
                    ))}
                  </li>
                );
              }
              const bonus = state.bonus[skill.id] ?? 0;
              const def = findSkill(skill.id);
              const base = def
                ? skillBase(def, state.character.characteristics)
                : 0;
              const own = sheetValue(state, skill.id);
              const value = own + bonus;
              const set = (points: number) =>
                dispatch({ type: "bonus", id: skill.id, points });
              const step = (by: number) => (
                <Button
                  variant={by > 0 ? "accent" : "outline"}
                  size="icon"
                  className="size-12 text-xl"
                  aria-label={`${skill.name}: ${by > 0 ? "dodaj" : "odejmij"} ${Math.abs(by)}`}
                  disabled={by > 0 ? left === 0 : bonus === 0}
                  onClick={() => set(bonus + by)}
                >
                  {by > 0 ? `+${by}` : `−${-by}`}
                </Button>
              );
              return (
                <li
                  key={skill.id}
                  id={`skill-${skill.id}`}
                  className="flex flex-col gap-2.5 px-4 py-4 even:bg-navy/10"
                >
                  <p className="flex items-baseline justify-between gap-2">
                    <span className="pulp-label min-w-0 text-lg leading-tight">
                      {skill.name}
                    </span>
                    {/* Always there, if unseen: an empty one would move the
                        row when it filled. */}
                    <span
                      className={cn(
                        "pulp-label w-12 shrink-0 text-right text-lg leading-tight text-pulp-red",
                        !bonus && "invisible",
                      )}
                    >
                      +{bonus}
                    </span>
                  </p>
                  {/* What the sheet says and what is added, out of 100. */}
                  <div
                    aria-hidden="true"
                    className="flex h-2 overflow-hidden rounded-full bg-navy/20"
                  >
                    <span className="bg-navy" style={{ width: `${own}%` }} />
                    <span
                      className="bg-pulp-red transition-[width]"
                      style={{ width: `${bonus}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    {step(-5)}
                    {step(-1)}
                    <ValueBox
                      value={value}
                      size="lg"
                      className={cn(
                        value > base &&
                          "bg-[color-mix(in_oklab,var(--navy)_16%,var(--card))]",
                      )}
                    />
                    {step(1)}
                    {step(5)}
                  </div>
                  {/* Its room is kept, so the list doesn't jump when it shows. */}
                  <div className="flex h-7 justify-center">
                    {/* One added here and not raised can go again. */}
                    {!bonus &&
                      value === base &&
                      state.extra.some((s) => s.id === skill.id) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`${skill.name}: usuń`}
                          onClick={() =>
                            dispatch({
                              type: "removeSpecialization",
                              id: skill.id,
                            })
                          }
                        >
                          <TrashIcon data-icon="inline-start" weight="bold" />
                          Usuń
                        </Button>
                      )}
                    {bonus > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`${skill.name}: reset`}
                        onClick={() => set(0)}
                      >
                        <ArrowCounterClockwiseIcon
                          data-icon="inline-start"
                          weight="bold"
                        />
                        Reset
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
