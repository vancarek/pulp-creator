import {
  ArrowCounterClockwiseIcon,
  PlusIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import type { CSSProperties } from "react";

import { Lead, LeadLine } from "@/components/lead";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ValueInput } from "@/components/value-input";
import { pointsLeft, sheetValue } from "@/lib/character-editor";
import { rowsFor, shadedRow } from "@/lib/column-stripes";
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
import { ResetPoints } from "./reset-points";
import { SpecializationDialog } from "./specialization-dialog";
import { TypeHint } from "./type-hint";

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

  // A row that has nothing left to add takes no place in the list.
  const shown = skills.filter(
    ({ add }) =>
      !add ||
      add.any ||
      add.fixed.some(
        (name) =>
          !state.extra.some((s) => s.id === specializationId(add.baseId, name)),
      ),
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
        <LeadLine bold>
          Archetyp daje Ci {ARCHETYPE_POINTS} punktów na przypisane do niego
          umiejętności.
        </LeadLine>
        <LeadLine>
          Dodajesz je do tego, co już masz na karcie.
          {given.length > 0 &&
            ` Możesz je też dać na: ${given.map((s) => s.name).join(", ")}.`}
          {!allowed && " Wybierz archetyp, żeby zobaczyć jego umiejętności."}
        </LeadLine>
        <TypeHint />
      </Lead>
      <ResetPoints
        disabled={left === ARCHETYPE_POINTS}
        onClick={() => dispatch({ type: "clear", part: "bonus" })}
      />
      <PointsLeft left={left} />
      {/* The rows reach the frame, so the card adds no room of its own. */}
      <Card className="gap-0 pb-0 [--frame:var(--navy)]">
        <SectionHeading band>Umiejętności</SectionHeading>
        <CardContent className="px-0">
          {/* On a computer, listed as the sheet lists them: down the columns,
              a line to a skill. */}
          <ul
            className="grid sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-[repeat(var(--two),auto)] sm:gap-x-1 lg:px-2 lg:py-2"
            style={{ "--two": rowsFor(shown.length, 2) } as CSSProperties}
          >
            {shown.map((skill, index) => {
              // Every other row shaded, right across the columns.
              const stripe = cn(
                index % 2 === 1 && "bg-navy/10",
                shadedRow(index, shown.length, 2)
                  ? "sm:bg-navy/10"
                  : "sm:bg-transparent",
              );
              if (skill.add) {
                const { baseId, any, fixed } = skill.add;
                const taken = (name: string) =>
                  state.extra.some(
                    (s) => s.id === specializationId(baseId, name),
                  );
                const offered = any ? SPECIALIZATIONS[baseId] : null;
                const missing = fixed.filter((name) => !taken(name));
                return (
                  <li
                    key={skill.id}
                    className={cn(
                      "flex flex-col gap-2 px-4 py-4 lg:flex-row lg:items-center lg:py-1 lg:pr-24 lg:pl-2",
                      stripe,
                    )}
                  >
                    <p className="pulp-label text-lg leading-tight lg:min-w-0 lg:flex-1 lg:text-base">
                      {skill.name}
                    </p>
                    {offered && (
                      <div className="flex flex-col lg:w-56">
                        <SpecializationDialog
                          label={offered.add}
                          title={skill.name}
                          options={options(baseId)}
                          onPick={(name) => pick(baseId, name)}
                        />
                      </div>
                    )}
                    {/* The book names this one: nothing to choose. */}
                    {missing.map((name) => (
                      <Button
                        key={name}
                        variant="outline"
                        className="w-full border-2 border-dashed border-navy text-navy lg:w-56"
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
                  className="size-12 text-xl lg:size-10 lg:text-base"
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
                  className={cn(
                    "flex flex-col gap-2.5 px-4 py-4 lg:flex-row lg:items-center lg:gap-2 lg:px-2 lg:py-1",
                    stripe,
                  )}
                >
                  <p className="flex items-baseline justify-between gap-2 lg:min-w-0 lg:flex-1 lg:justify-start">
                    <span className="pulp-label min-w-0 text-lg leading-tight lg:text-base">
                      {skill.name}
                    </span>
                    {/* Always there, if unseen: an empty one would move the
                        row when it filled. */}
                    <span
                      className={cn(
                        "pulp-label w-12 shrink-0 text-right text-lg leading-tight text-pulp-red lg:w-auto",
                        !bonus && "invisible",
                      )}
                    >
                      +{bonus}
                    </span>
                  </p>
                  {/* What the sheet says and what is added, out of 100. */}
                  <div
                    aria-hidden="true"
                    className="flex h-2 overflow-hidden rounded-full bg-navy/20 lg:hidden"
                  >
                    <span className="bg-navy" style={{ width: `${own}%` }} />
                    <span
                      className="bg-pulp-red transition-[width]"
                      style={{ width: `${bonus}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 lg:gap-1">
                    {step(-5)}
                    {step(-1)}
                    <ValueInput
                      label={`${skill.name}: wartość`}
                      value={value}
                      // Nothing to add, nothing to take back.
                      readOnly={left === 0 && bonus === 0}
                      onValue={(wanted) => set(wanted - own)}
                      className={cn(
                        "lg:h-10 lg:w-12 lg:text-xl",
                        value > base &&
                          "bg-[color-mix(in_oklab,var(--navy)_16%,var(--card))]",
                      )}
                    />
                    {step(1)}
                    {step(5)}
                  </div>
                  {/* Its room is kept, so the list doesn't jump when it shows. */}
                  <div className="flex h-7 justify-center lg:h-10 lg:w-20 lg:shrink-0 lg:items-center">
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
