import { XIcon } from "@phosphor-icons/react";

import { TalentList } from "@/components/talent-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
        size="sm"
        variant={picked ? "default" : "outline"}
        aria-pressed={picked}
        aria-label={`Talent ${talent.name}`}
        disabled={!picked && full}
        onClick={() => dispatch({ type: "talent", id: talent.id })}
      >
        {picked ? "Wybrany" : "Wybierz"}
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted-foreground">
        Bohater Pulp ma {TALENT_SLOTS} talenty.
        {archetype && ` ${archetype.name}: ${archetype.talents}.`}
      </p>
      <div
        className="sticky top-[calc(13rem+5px+env(safe-area-inset-top))] z-[5] flex flex-wrap items-center gap-2 rounded-lg border-2 border-navy bg-card px-4 py-2 shadow-[3px_3px_0_var(--navy)] sm:top-[calc(14rem+5px+env(safe-area-inset-top))]"
        aria-live="polite"
      >
        <span className="pulp-label text-navy uppercase">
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
      <Card>
        <CardContent className="flex flex-col gap-1">
          <h2 className="pulp-heading text-xl">Punkty Wytrzymałości</h2>
          <p className="font-display text-2xl font-bold">
            {pulpHp(character.characteristics)}{" "}
            <span className="text-base font-normal text-muted-foreground">
              (w Zewie {cocHp(character.characteristics)})
            </span>
          </p>
          <p className="text-sm text-muted-foreground">
            W Pulp liczone jako (KON+BC)/5, przeliczają się same.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
