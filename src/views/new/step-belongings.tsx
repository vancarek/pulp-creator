import { Lead } from "@/components/lead";
import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";

import { AreaField, TextField } from "./fields";
import type { DraftStepProps } from "./step-props";

export function StepBelongings({ draft, dispatch }: DraftStepProps) {
  const set = (patch: Partial<typeof draft>) =>
    dispatch({ type: "patch", patch });

  return (
    <div className="flex flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-5xl">
      <Lead>
        Dobytek i ekwipunek są <b>opcjonalne</b>.
      </Lead>
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2">
        <Card className="[--frame:var(--navy)]">
          <SectionHeading band>Gotówka i Dobytek</SectionHeading>
          <CardContent className="flex flex-col gap-3">
            <TextField
              label="Poziom wydatków"
              value={draft.spendingLevel}
              onValue={(spendingLevel) => set({ spendingLevel })}
            />
            <TextField
              label="Gotówka"
              value={draft.cash}
              onValue={(cash) => set({ cash })}
            />
            <AreaField
              label="Dobytek"
              value={draft.assets}
              onValue={(assets) => set({ assets })}
            />
          </CardContent>
        </Card>
        <Card className="[--frame:var(--navy)]">
          <SectionHeading band>Ekwipunek</SectionHeading>
          <CardContent>
            <AreaField
              label="Co masz przy sobie?"
              className="lg:min-h-64"
              value={draft.equipment}
              onValue={(equipment) => set({ equipment })}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
