import { CheckIcon, PlusIcon } from "@phosphor-icons/react";

import { SectionHeading } from "@/components/section-heading";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TALENT_CHOICES } from "@/lib/rules/talent-choices";
import { TALENT_CATEGORIES, TALENTS } from "@/lib/rules/talents";
import { WEIRD_SCIENCE_TALENTS } from "@/lib/rules/weird-science";
import { cn } from "@/lib/utils";

import { SpecializationDialog } from "./specialization-dialog";
import { WeirdScienceDialog } from "./weird-science-dialog";

/** The four tables on tabs; a talent is picked by touching its row. */
export function TalentTabs({
  chosen,
  full,
  onToggle,
  choices,
  onChoose,
}: {
  chosen: string[];
  /** Both places are taken. */
  full: boolean;
  onToggle: (id: string) => void;
  /** What was picked along with a talent, by its id. */
  choices: Record<string, string>;
  onChoose: (id: string, choice: string) => void;
}) {
  return (
    <Tabs defaultValue={TALENT_CATEGORIES[0].id} className="gap-3">
      <TabsList className="grid h-auto w-full grid-cols-4 gap-1 border-0 bg-transparent p-0">
        {TALENT_CATEGORIES.map((category) => (
          <TabsTrigger
            key={category.id}
            value={category.id}
            className="h-11 rounded-lg border-2 border-navy px-0 text-base text-navy data-active:bg-navy data-active:text-chrome-foreground"
          >
            {category.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {TALENT_CATEGORIES.map((category) => (
        <TabsContent key={category.id} value={category.id}>
          {/* The rows reach the frame, so the card adds no room of its own. */}
          <Card className="gap-0 pb-0 [--frame:var(--navy)]">
            <SectionHeading band>
              {`Talenty ${category.label.toLowerCase()}`}
            </SectionHeading>
            <ul>
              {TALENTS.filter((t) => t.category === category.id).map((t) => {
                const picked = chosen.includes(t.id);
                const extra = picked ? TALENT_CHOICES[t.id] : undefined;
                return (
                  <li key={t.id} className="even:bg-navy/10">
                    <button
                      type="button"
                      aria-label={`Talent ${t.name}`}
                      aria-describedby={`talent-${t.id}`}
                      aria-pressed={picked}
                      disabled={!picked && full}
                      onClick={() => onToggle(t.id)}
                      className={cn(
                        "flex w-full items-center gap-3 px-4 py-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset disabled:opacity-45",
                        picked && "bg-navy text-chrome-foreground",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-10 shrink-0 place-items-center rounded-full border-4 border-double font-display text-lg font-bold tabular-nums",
                          picked ? "border-card" : "border-navy text-navy",
                        )}
                      >
                        {t.roll}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="pulp-label text-xl leading-tight">
                          {t.name}
                        </span>
                        <span
                          id={`talent-${t.id}`}
                          className="text-base leading-snug font-medium"
                        >
                          {t.summary}
                        </span>
                      </span>
                      {picked ? (
                        <CheckIcon
                          aria-hidden
                          weight="bold"
                          className="size-6 shrink-0"
                        />
                      ) : (
                        <PlusIcon
                          aria-hidden
                          weight="bold"
                          className="size-6 shrink-0 text-pulp-red"
                        />
                      )}
                    </button>
                    {WEIRD_SCIENCE_TALENTS.includes(t.id) && (
                      <div className="flex justify-center pb-1">
                        <WeirdScienceDialog />
                      </div>
                    )}
                    {extra && (
                      <div className="flex flex-col gap-2 px-4 py-3">
                        {choices[t.id] && (
                          <p className="pulp-label text-lg leading-tight">
                            {extra.title}: {choices[t.id]}
                          </p>
                        )}
                        <SpecializationDialog
                          label={choices[t.id] ? "Zmień" : extra.add}
                          title={extra.title}
                          options={extra.options}
                          typed={false}
                          onPick={(choice) => onChoose(t.id, choice)}
                        />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>
        </TabsContent>
      ))}
    </Tabs>
  );
}
