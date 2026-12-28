import { Carousel } from "@/components/carousel";
import { Lead } from "@/components/lead";
import { SectionHeading } from "@/components/section-heading";
import { TALENT_SLOTS } from "@/lib/character-editor";
import { findArchetype } from "@/lib/rules/archetypes";
import { cocHp, pulpHp } from "@/lib/rules/derived";
import { TALENT_CATEGORIES, TALENTS } from "@/lib/rules/talents";

import type { StepProps } from "./editor-props";
import { TalentCard } from "./talent-card";
import { TalentSlots } from "./talent-slots";

export function StepTalents({ state, dispatch }: StepProps) {
  const { character } = state;
  const chosen = character.talentIds;
  const full = chosen.length >= TALENT_SLOTS;
  const archetype = findArchetype(character.archetypeId);
  const toggle = (id: string) => dispatch({ type: "talent", id });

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
      <TalentSlots chosen={chosen} onRemove={toggle} />
      {TALENT_CATEGORIES.map((category) => {
        const label = category.label.toLowerCase();
        return (
          <section key={category.id} className="flex min-w-0 flex-col gap-2">
            <SectionHeading>{`Talenty ${label}`}</SectionHeading>
            <Carousel
              items={TALENTS.filter((t) => t.category === category.id)}
              previousLabel={`Poprzedni talent: ${label}`}
              nextLabel={`Następny talent: ${label}`}
              itemClassName="max-w-xs"
              render={(talent) => (
                <TalentCard
                  talent={talent}
                  picked={chosen.includes(talent.id)}
                  full={full}
                  onToggle={() => toggle(talent.id)}
                />
              )}
            />
          </section>
        );
      })}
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
