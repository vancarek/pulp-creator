import { Lead } from "@/components/lead";
import { XIcon } from "@phosphor-icons/react";

import { TalentList } from "@/components/talent-list";
import { Button } from "@/components/ui/button";
import { TALENT_SLOTS } from "@/lib/character-editor";
import { findArchetype } from "@/lib/rules/archetypes";
import { cocHp, pulpHp } from "@/lib/rules/derived";
import { findTalent, type TalentDef } from "@/lib/rules/talents";

import type { StepProps } from "./editor-props";

export function StepTalents({ state, dispatch }: StepProps) {
  const { character } = state;
  const chosen = character.talentIds;
  const full = chosen.length >= TALENT_SLOTS;
  const archetype = findArchetype(character.archetypeId);

  function action(talent: TalentDef) {
    const picked = chosen.includes(talent.id);
    return (
      <Button
        variant={picked ? "default" : "accent"}
        className="h-11 w-full text-lg"
        aria-pressed={picked}
        aria-label={`Talent ${talent.name}`}
        disabled={!picked && full}
        onClick={() => dispatch({ type: "talent", id: talent.id })}
      >
        {picked ? "✓ Wybrany" : "Biorę!"}
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Lead>
        {/* A talent the book requires makes the choice less than free. */}
        {!archetype?.talents.startsWith("obowiązkowo") && (
          <span className="block">
            Każdy bohater Pulp może wybrać dowolne dwa talenty.
          </span>
        )}
        {archetype && archetype.talents !== "dowolne dwa" && (
          <span className="block">
            {archetype.name}: {archetype.talents}.
          </span>
        )}
      </Lead>
      <div
        className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-[5] flex flex-wrap items-center gap-2 rounded-xl border-[5px] border-pulp-red bg-card px-4 py-2"
        aria-live="polite"
      >
        <span className="pulp-label text-xl text-navy uppercase">
          Wybrane {chosen.length}/{TALENT_SLOTS}
        </span>
        {chosen.map((id) => {
          const name = findTalent(id)?.name ?? id;
          return (
            <Button
              key={id}
              size="sm"
              variant="outline"
              aria-label={`Usuń talent ${name}`}
              onClick={() => dispatch({ type: "talent", id })}
            >
              {name}
              <XIcon data-icon="inline-end" />
            </Button>
          );
        })}
      </div>
      <TalentList action={action} />
      <div className="flex flex-col items-center gap-1 rounded-xl border-[5px] border-navy bg-card p-4 text-center">
        <h2 className="pulp-heading text-2xl">Punkty Wytrzymałości</h2>
        <p className="font-display text-4xl font-bold">
          {pulpHp(character.characteristics)}{" "}
          <span className="text-lg font-medium">
            (w Zewie {cocHp(character.characteristics)})
          </span>
        </p>
        <p className="text-lg leading-snug font-medium">
          W Pulp liczone jako (KON+BC)/5, przeliczają się same.
        </p>
      </div>
    </div>
  );
}
